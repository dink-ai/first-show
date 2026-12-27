/**
 * 吉祥物「小茉」全站陪伴：右下角半身头像 + 按路由切换的台词气泡。
 * 点头像回首页；气泡可关闭，切换页面后重新出现。
 * 人物形象「小茉」为 AI 辅助创作（见合规声明）。
 */

const LINES = {
  home: '完成三枚印章，开启音乐之旅♪',
  quiz: '慢慢选，没有对错',
  routes: '我陪你走完三条路径',
  learn: '我陪你走完三条路径',
  passport: '印章在这里',
  why: '这是我们的主张',
};

let rootEl = null;
let bubbleEl = null;
let bubbleDismissed = false;
let currentView = 'home';

export function initXiaomoCompanion() {
  if (rootEl) return rootEl;
  rootEl = document.createElement('div');
  rootEl.className = 'xiaomo-companion';
  rootEl.innerHTML = `
    <div class="xiaomo-bubble" role="status">
      <span class="xiaomo-bubble-text"></span>
      <button class="xiaomo-bubble-close" type="button" aria-label="关闭小茉的提示">×</button>
    </div>
    <a class="xiaomo-avatar-link" href="#home" aria-label="小茉 · 返回首页">
      <img class="xiaomo-avatar" src="assets/xiaomo-avatar.jpg" alt="小茉" width="300" height="300" />
    </a>`;
  document.body.appendChild(rootEl);
  bubbleEl = rootEl.querySelector('.xiaomo-bubble');
  rootEl.querySelector('.xiaomo-bubble-close')?.addEventListener('click', () => {
    bubbleDismissed = true;
    bubbleEl.classList.add('is-hidden');
  });
  updateXiaomoCompanion(currentView);
  return rootEl;
}

export function updateXiaomoCompanion(viewKey) {
  currentView = viewKey || 'home';
  if (!rootEl) return;
  const line = LINES[currentView] || LINES.home;
  const textEl = rootEl.querySelector('.xiaomo-bubble-text');
  if (textEl) textEl.textContent = line;
  // 每次切换页面，气泡重新出现（关闭只对当前页有效）
  bubbleDismissed = false;
  bubbleEl?.classList.remove('is-hidden');
  rootEl.dataset.view = currentView;
}
