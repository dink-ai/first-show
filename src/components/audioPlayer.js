/* Owned by Codex (feat-routes-audio-quiz) */
export function createAudioPlayerElement(track) {
  const el = document.createElement('div');
  el.className = 'card';
  el.textContent = `音频导览占位：${track?.title || '未命名音频'}`;
  return el;
}
