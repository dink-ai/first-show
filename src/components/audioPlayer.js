/* Owned by Codex (feat-routes-audio-quiz) */

const NOTE_FREQUENCIES = [261.63, 293.66, 329.63, 392, 440, 523.25, 659.25];

function formatTime(seconds) {
  const safe = Math.max(0, Math.round(Number(seconds) || 0));
  const minutes = Math.floor(safe / 60);
  return `${String(minutes).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
}

function getCues(track) {
  return track?.cues || track?.segments || track?.listeningTips || [];
}

function cueStart(cue) {
  if (typeof cue.start === 'number') return cue.start;
  const [minutes, seconds] = String(cue.time || '0:00').split(':').map(Number);
  return (minutes || 0) * 60 + (seconds || 0);
}

function cueEnd(cue, fallback) {
  if (typeof cue.end === 'number') return cue.end;
  return fallback;
}

function makeFallbackNotes(duration) {
  const length = Math.max(1, Math.ceil(duration / 2));
  return Array.from({ length }, (_, index) => ({
    time: index * 2,
    duration: 1.75,
    frequency: NOTE_FREQUENCIES[index % NOTE_FREQUENCIES.length],
  }));
}

export function createAudioPlayerElement(track = {}) {
  const cues = getCues(track);
  const duration = Math.max(
    Number(track.duration) || 0,
    ...cues.map((item, index) => cueEnd(item, cueStart(item) + (index === cues.length - 1 ? 5 : 10))),
    1,
  );
  const hasSource = Boolean(track.src || track.audioSrc || track.url);
  const source = track.src || track.audioSrc || track.url || '';

  const el = document.createElement('section');
  el.className = 'audio-player card';
  el.setAttribute('aria-label', `${track.title || '音频导览'}播放器`);
  el.innerHTML = `
    <div class="audio-player__head">
      <div>
        <span class="audio-player__eyebrow">耳朵导览</span>
        <h3 class="audio-player__title">${track.title || '音频导览'}</h3>
      </div>
      <span class="audio-player__mode" data-audio-mode>离线示范</span>
    </div>
    <div class="audio-player__controls">
      <button class="audio-player__play btn btn-primary" type="button" aria-label="播放" data-audio-play>▶</button>
      <input class="audio-player__range" type="range" min="0" max="${duration}" step="0.1" value="0" aria-label="音频进度" data-audio-range>
      <span class="audio-player__time" data-audio-time>00:00 / ${formatTime(duration)}</span>
    </div>
    <div class="audio-player__cue" data-audio-cue>准备好后，按播放开始听赏。</div>
    <audio preload="metadata" data-audio-native ${hasSource ? `src="${source}"` : ''}></audio>
  `;

  const nativeAudio = el.querySelector('[data-audio-native]');
  const playButton = el.querySelector('[data-audio-play]');
  const range = el.querySelector('[data-audio-range]');
  const timeLabel = el.querySelector('[data-audio-time]');
  const cueLabel = el.querySelector('[data-audio-cue]');
  const modeLabel = el.querySelector('[data-audio-mode]');
  let activeCue = -1;
  let fallbackMode = !hasSource;
  let fallbackContext = null;
  let fallbackGain = null;
  let fallbackStartedAt = 0;
  let fallbackOffset = 0;
  let fallbackTimer = null;
  let fallbackOscillators = [];

  const setMode = (label) => {
    modeLabel.textContent = label;
    el.classList.toggle('audio-player--fallback', fallbackMode);
  };

  const setCue = (currentTime) => {
    if (!cues.length) return;
    let nextIndex = cues.findIndex((item, index) => {
      const start = cueStart(item);
      const end = cueEnd(item, index < cues.length - 1 ? cueStart(cues[index + 1]) : duration);
      return currentTime >= start && currentTime < end;
    });
    if (nextIndex < 0 && currentTime >= cueStart(cues[cues.length - 1])) nextIndex = cues.length - 1;
    if (nextIndex === activeCue) return;
    activeCue = nextIndex;
    const current = cues[nextIndex];
    if (current) {
      cueLabel.textContent = `${current.label ? `${current.label} · ` : ''}${current.text || current.prompt || ''}`;
    }
    el.querySelectorAll('[data-audio-cue-item]').forEach((item, index) => item.classList.toggle('is-active', index === activeCue));
  };

  const updateProgress = (currentTime) => {
    const current = Math.max(0, Math.min(duration, currentTime));
    range.value = current;
    timeLabel.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
    setCue(current);
  };

  const stopFallbackSources = () => {
    fallbackOscillators.forEach((oscillator) => {
      try { oscillator.stop(); } catch { /* already stopped */ }
      try { oscillator.disconnect(); } catch { /* already disconnected */ }
    });
    fallbackOscillators = [];
  };

  const pauseFallback = () => {
    if (!fallbackContext) return;
    fallbackOffset = Math.min(duration, fallbackContext.currentTime - fallbackStartedAt + fallbackOffset);
    fallbackContext.suspend();
    clearInterval(fallbackTimer);
    fallbackTimer = null;
    stopFallbackSources();
    playButton.textContent = '▶';
    playButton.setAttribute('aria-label', '播放');
  };

  const finishFallback = () => {
    clearInterval(fallbackTimer);
    fallbackTimer = null;
    stopFallbackSources();
    fallbackOffset = 0;
    updateProgress(0);
    playButton.textContent = '▶';
    playButton.setAttribute('aria-label', '播放');
  };

  const playFallback = async () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      cueLabel.textContent = '当前浏览器暂不支持离线合成，请稍后加载音频文件。';
      return;
    }
    if (!fallbackContext) {
      fallbackContext = new AudioContextClass();
      fallbackGain = fallbackContext.createGain();
      fallbackGain.gain.value = 0.055;
      fallbackGain.connect(fallbackContext.destination);
    }
    if (fallbackContext.state === 'suspended') await fallbackContext.resume();
    const startAt = fallbackContext.currentTime;
    fallbackStartedAt = startAt;
    const notes = track.notes || makeFallbackNotes(duration);
    stopFallbackSources();
    notes.forEach((note) => {
      if (note.time + note.duration <= fallbackOffset || note.time >= duration) return;
      const relativeStart = Math.max(0, note.time - fallbackOffset);
      const oscillator = fallbackContext.createOscillator();
      const gain = fallbackContext.createGain();
      oscillator.type = note.type || 'sine';
      oscillator.frequency.value = note.frequency || NOTE_FREQUENCIES[0];
      gain.gain.setValueAtTime(0.0001, startAt + relativeStart);
      gain.gain.linearRampToValueAtTime(0.7, startAt + relativeStart + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + relativeStart + Math.max(0.08, note.duration || 1));
      oscillator.connect(gain).connect(fallbackGain);
      oscillator.start(startAt + relativeStart);
      oscillator.stop(startAt + relativeStart + Math.max(0.1, note.duration || 1));
      fallbackOscillators.push(oscillator);
    });
    playButton.textContent = 'Ⅱ';
    playButton.setAttribute('aria-label', '暂停');
    clearInterval(fallbackTimer);
    fallbackTimer = setInterval(() => {
      const current = fallbackContext.currentTime - fallbackStartedAt + fallbackOffset;
      updateProgress(current);
      if (current >= duration) finishFallback();
    }, 100);
  };

  const switchToFallback = () => {
    fallbackMode = true;
    setMode('Web Audio 示范');
    nativeAudio.removeAttribute('src');
    nativeAudio.load();
    cueLabel.textContent = 'MP3 暂不可用，已切换为离线合成示范。';
  };

  const play = () => {
    if (fallbackMode) {
      playFallback();
      return;
    }
    nativeAudio.play().catch(() => switchToFallback() || playFallback());
  };

  playButton.addEventListener('click', () => {
    if (fallbackMode) {
      if (fallbackContext?.state === 'running') pauseFallback();
      else play();
    } else if (nativeAudio.paused) {
      play();
    } else {
      nativeAudio.pause();
    }
  });

  range.addEventListener('input', () => {
    const next = Number(range.value);
    if (fallbackMode) {
      fallbackOffset = next;
      updateProgress(next);
      if (fallbackContext?.state === 'running') {
        pauseFallback();
        playFallback();
      }
    } else {
      nativeAudio.currentTime = next;
    }
  });

  nativeAudio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(nativeAudio.duration) && nativeAudio.duration > 0) {
      range.max = nativeAudio.duration;
      timeLabel.textContent = `00:00 / ${formatTime(nativeAudio.duration)}`;
    }
    fallbackMode = false;
    setMode('自录音频');
  });
  nativeAudio.addEventListener('timeupdate', () => updateProgress(nativeAudio.currentTime));
  nativeAudio.addEventListener('play', () => {
    playButton.textContent = 'Ⅱ';
    playButton.setAttribute('aria-label', '暂停');
  });
  nativeAudio.addEventListener('pause', () => {
    playButton.textContent = '▶';
    playButton.setAttribute('aria-label', '播放');
  });
  nativeAudio.addEventListener('ended', () => {
    updateProgress(0);
    playButton.textContent = '▶';
  });
  nativeAudio.addEventListener('error', switchToFallback, { once: true });

  const cueList = document.createElement('div');
  cueList.className = 'audio-player__cue-list';
  cueList.innerHTML = cues.map((item, index) => `
    <button type="button" class="audio-player__cue-item" data-audio-cue-item="${index}">
      <span>${formatTime(cueStart(item))}</span>${item.label || item.text || item.prompt || ''}
    </button>
  `).join('');
  el.append(cueList);
  cueList.querySelectorAll('[data-audio-cue-item]').forEach((button, index) => {
    button.addEventListener('click', () => {
      const next = cueStart(cues[index]);
      range.value = next;
      if (fallbackMode) {
        fallbackOffset = next;
        updateProgress(next);
      } else {
        nativeAudio.currentTime = next;
        updateProgress(next);
      }
    });
  });

  setMode(hasSource ? '加载自录音频' : 'Web Audio 示范');
  updateProgress(0);
  return el;
}
