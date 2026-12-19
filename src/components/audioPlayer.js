/* Owned by Codex (feat-routes-audio-quiz) */

const NOTE_FREQUENCIES = [261.63, 293.66, 329.63, 392, 440, 523.25, 659.25];
const WAVE_HEIGHTS = [5, 8, 13, 9, 17, 24, 15, 29, 19, 33, 25, 18, 28, 14, 20, 11, 15, 8, 5];

function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(safe / 60);
  return `${String(minutes).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
}

function cueStart(cue) {
  if (typeof cue.start === 'number') return cue.start;
  const [minutes, seconds] = String(cue.time || '0:00').split(':').map(Number);
  return (minutes || 0) * 60 + (seconds || 0);
}

function makeFallbackNotes(duration) {
  return Array.from({ length: Math.ceil(duration / 2) }, (_, index) => ({
    time: index * 2,
    duration: 1.75,
    frequency: NOTE_FREQUENCIES[index % NOTE_FREQUENCIES.length],
  }));
}

export function createAudioPlayerElement(track = {}, listeningTips = []) {
  const cueData = track.cues || track.segments || track.listeningTips || [];
  const duration = Math.max(
    Number(track.duration) || 0,
    ...cueData.map((cue, index) => cue.end ?? cueStart(cue) + (index === cueData.length - 1 ? 5 : 10)),
    1,
  );
  const cues = cueData.map((cue, index) => ({
    ...cue,
    start: cueStart(cue),
    end: cue.end ?? (index < cueData.length - 1 ? cueStart(cueData[index + 1]) : duration),
  }));
  const source = track.src || track.audioSrc || track.url || '';
  const title = track.title || '音频导览';

  const el = document.createElement('section');
  el.className = 'audio-player';
  el.setAttribute('aria-label', `${title}播放器`);
  el.innerHTML = `
    <div class="audio-player__head">
      <div>
        <span class="audio-player__eyebrow">耳朵导览</span>
        <h3 class="audio-player__title"></h3>
      </div>
      <span class="audio-player__mode" data-audio-mode></span>
    </div>
    <div class="audio-player__deck">
      <button class="audio-player__play btn btn-primary" type="button" aria-label="播放" data-audio-play>▶</button>
      <div class="audio-player__wave" aria-hidden="true">
        ${WAVE_HEIGHTS.map((height, index) => `
          <span style="--wave-height:${height}px;--wave-delay:-${index * 0.13}s;--wave-period:${1.5 + (index % 4) * 0.21}s"></span>
        `).join('')}
      </div>
      <span class="audio-player__time" data-audio-time></span>
    </div>
    <div class="audio-player__timeline${cues.length ? ' has-ticks' : ''}">
      <div class="audio-player__segments" data-audio-segments aria-hidden="true"></div>
      <input class="audio-player__range" type="range" min="0" max="${duration}" step="any" value="0" aria-label="音频进度" data-audio-range>
    </div>
    <p class="audio-player__notice" role="status" hidden></p>
    <audio preload="metadata" data-audio-native></audio>
  `;

  el.querySelector('.audio-player__title').textContent = title;
  const nativeAudio = el.querySelector('[data-audio-native]');
  const playButton = el.querySelector('[data-audio-play]');
  const range = el.querySelector('[data-audio-range]');
  const timeLabel = el.querySelector('[data-audio-time]');
  const modeLabel = el.querySelector('[data-audio-mode]');
  const notice = el.querySelector('.audio-player__notice');
  const segmentList = el.querySelector('[data-audio-segments]');
  const segments = (cues.length ? cues : [{ start: 0, end: duration }]).map(({ start, end }) => {
    const element = document.createElement('span');
    element.className = 'audio-player__segment';
    const bar = document.createElement('span');
    bar.className = 'audio-player__segment-bar';
    element.append(bar);
    if (cues.length) {
      const tick = document.createElement('span');
      tick.className = 'audio-player__tick';
      tick.textContent = formatTime(start);
      element.append(tick);
    }
    segmentList.append(element);
    return { element, start, end };
  });
  const cueButtons = [];

  let mediaDuration = duration;
  let position = 0;
  let activeCue = -2;
  let fallbackMode = !source;
  let wantsPlayback = false;
  let nativePlayRequest = null;
  let fallbackContext = null;
  let fallbackGain = null;
  let fallbackStartedAt = 0;
  let fallbackOffset = 0;
  let fallbackTimer = null;
  let fallbackOscillators = [];

  const setPlaying = (playing) => {
    el.classList.toggle('is-playing', playing);
    playButton.textContent = wantsPlayback ? 'Ⅱ' : '▶';
    playButton.setAttribute('aria-label', wantsPlayback ? '暂停' : '播放');
  };

  const setDuration = (total) => {
    mediaDuration = total;
    range.max = total;
    segments.forEach(({ element, start, end }) => {
      const left = Math.max(0, Math.min(start, total));
      const right = Math.max(left, Math.min(end, total));
      element.style.setProperty('--start', `${left / total * 100}%`);
      element.style.setProperty('--length', `${(right - left) / total * 100}%`);
      element.hidden = right <= left;
    });
  };

  const updateProgress = (time) => {
    position = Math.max(0, Math.min(mediaDuration, time));
    range.value = position;
    const elapsed = formatTime(position);
    const total = formatTime(mediaDuration);
    const timestamp = `${elapsed} / ${total}`;
    if (timeLabel.textContent !== timestamp) {
      timeLabel.textContent = timestamp;
      range.setAttribute('aria-valuetext', `${elapsed}，总时长 ${total}`);
    }

    const lastCue = cues.at(-1);
    let nextCue = cues.findIndex(({ start, end }) => position >= start && position < end);
    if (nextCue < 0 && lastCue && position === mediaDuration && position === lastCue.end) {
      nextCue = cues.length - 1;
    }
    segments.forEach(({ element, start, end }) => {
      const length = Math.min(end, mediaDuration) - start;
      const played = length > 0 ? Math.max(0, Math.min(1, (position - start) / length)) : 0;
      element.style.setProperty('--played', played);
    });

    if (nextCue === activeCue) return;
    segments[activeCue]?.element.classList.remove('is-active');
    activeCue = nextCue;
    segments[activeCue]?.element.classList.add('is-active');
    cueButtons.forEach(({ button, start }) => {
      const cue = cues[activeCue];
      const isCurrent = cue && start >= cue.start && start < cue.end;
      if (isCurrent) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  };

  const stopFallback = () => {
    clearInterval(fallbackTimer);
    fallbackTimer = null;
    fallbackOscillators.forEach((oscillator) => {
      try { oscillator.stop(); } catch { /* already stopped */ }
      oscillator.disconnect();
    });
    fallbackOscillators = [];
  };

  const fallbackTime = () => fallbackOffset + fallbackContext.currentTime - fallbackStartedAt;

  const startFallback = () => {
    stopFallback();
    fallbackOffset = position;
    fallbackStartedAt = fallbackContext.currentTime;
    const notes = track.notes || makeFallbackNotes(duration);
    notes.forEach((note) => {
      const start = Math.max(note.time, fallbackOffset);
      const end = Math.min(note.time + (note.duration || 1), duration);
      if (end <= start) return;

      const startAt = fallbackStartedAt + start - fallbackOffset;
      const endAt = fallbackStartedAt + end - fallbackOffset;
      const oscillator = fallbackContext.createOscillator();
      const gain = fallbackContext.createGain();
      oscillator.type = note.type || 'sine';
      oscillator.frequency.value = note.frequency || NOTE_FREQUENCIES[0];
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.linearRampToValueAtTime(0.7, startAt + Math.min(0.04, (endAt - startAt) / 2));
      gain.gain.exponentialRampToValueAtTime(0.0001, endAt);
      oscillator.connect(gain).connect(fallbackGain);
      oscillator.start(startAt);
      oscillator.stop(endAt);
      fallbackOscillators.push(oscillator);
    });
    setPlaying(true);
    fallbackTimer = setInterval(() => {
      const time = fallbackTime();
      if (time < duration) {
        updateProgress(time);
      } else {
        wantsPlayback = false;
        stopFallback();
        fallbackContext.suspend().catch(() => {});
        setPlaying(false);
        updateProgress(0);
      }
    }, 100);
  };

  const playFallback = async () => {
    try {
      if (!fallbackContext) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        fallbackContext = new AudioContextClass();
        fallbackGain = fallbackContext.createGain();
        fallbackGain.gain.value = 0.055;
        fallbackGain.connect(fallbackContext.destination);
      }
      await fallbackContext.resume();
      if (!wantsPlayback || fallbackTimer !== null) return;
      notice.hidden = true;
      startFallback();
    } catch {
      if (!wantsPlayback) return;
      wantsPlayback = false;
      stopFallback();
      setPlaying(false);
      notice.textContent = '离线示范暂时无法播放，请重试。';
      notice.hidden = false;
    }
  };

  const switchToFallback = () => {
    if (fallbackMode) return;
    fallbackMode = true;
    nativePlayRequest = null;
    nativeAudio.removeAttribute('src');
    nativeAudio.load();
    modeLabel.textContent = 'Web Audio 示范';
    setDuration(duration);
    updateProgress(position);
    if (wantsPlayback) playFallback();
  };

  const pause = () => {
    wantsPlayback = false;
    nativePlayRequest = null;
    if (fallbackMode) {
      if (fallbackTimer !== null) updateProgress(fallbackTime());
      stopFallback();
      fallbackContext?.suspend().catch(() => {});
    } else {
      nativeAudio.pause();
    }
    setPlaying(false);
  };

  // The learning view replaces the whole player on stage or route changes.
  const removalObserver = new MutationObserver(() => {
    if (el.isConnected) return;
    removalObserver.disconnect();
    pause();
    fallbackContext?.close().catch(() => {});
    fallbackContext = null;
  });

  const play = () => {
    if (wantsPlayback) return;
    if (el.isConnected) removalObserver.observe(document.body, { childList: true, subtree: true });
    wantsPlayback = true;
    setPlaying(false);
    if (fallbackMode) {
      playFallback();
    } else {
      const request = nativeAudio.play();
      nativePlayRequest = request;
      request.catch(() => {
        if (nativePlayRequest === request) switchToFallback();
      });
    }
  };

  const seek = (time) => {
    updateProgress(time);
    if (fallbackMode) {
      if (fallbackTimer !== null) startFallback();
    } else {
      nativeAudio.currentTime = position;
    }
  };

  const addCueList = (items, className, label) => {
    if (!items.length) return;
    const group = document.createElement('div');
    group.className = className;
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    group.innerHTML = `<h4 class="audio-player__list-title">${label}</h4>`;

    items.forEach((cue) => {
      const start = cueStart(cue);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'audio-player__cue-item';
      button.setAttribute('data-audio-cue-item', '');
      const timestamp = document.createElement('span');
      timestamp.className = 'audio-player__cue-time';
      timestamp.textContent = formatTime(start);
      const description = document.createElement('span');
      description.textContent = cue.text || cue.prompt || cue.label || '';
      if (cue.label && (cue.text || cue.prompt)) {
        const heading = document.createElement('strong');
        heading.textContent = cue.label;
        description.prepend(heading);
      }
      button.append(timestamp, description);
      button.addEventListener('click', () => {
        seek(start);
        play();
      });
      cueButtons.push({ button, start });
      group.append(button);
    });
    el.append(group);
  };

  addCueList(cues, 'audio-player__cue-list', '分段听赏');
  addCueList(listeningTips, 'audio-player__cue-list audio-player__tips', '听赏提示');

  playButton.addEventListener('click', () => {
    if (wantsPlayback) {
      pause();
    } else {
      if (position >= mediaDuration) seek(0);
      play();
    }
  });
  range.addEventListener('input', () => seek(Number(range.value)));

  nativeAudio.addEventListener('loadedmetadata', () => {
    if (fallbackMode) return;
    if (Number.isFinite(nativeAudio.duration) && nativeAudio.duration > 0) setDuration(nativeAudio.duration);
    updateProgress(nativeAudio.currentTime);
    modeLabel.textContent = '自录音频';
  });
  nativeAudio.addEventListener('timeupdate', () => {
    if (!fallbackMode) updateProgress(nativeAudio.currentTime);
  });
  nativeAudio.addEventListener('playing', () => {
    if (!fallbackMode && wantsPlayback) setPlaying(true);
  });
  nativeAudio.addEventListener('waiting', () => {
    if (!fallbackMode) setPlaying(false);
  });
  nativeAudio.addEventListener('pause', () => {
    if (!fallbackMode && nativeAudio.paused) {
      wantsPlayback = false;
      setPlaying(false);
    }
  });
  nativeAudio.addEventListener('ended', () => {
    wantsPlayback = false;
    setPlaying(false);
    seek(0);
  });
  nativeAudio.addEventListener('error', switchToFallback);

  setDuration(duration);
  updateProgress(0);
  modeLabel.textContent = source ? '加载自录音频' : 'Web Audio 示范';
  if (source) nativeAudio.src = source;
  return el;
}
