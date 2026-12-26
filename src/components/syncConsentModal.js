import { syncClient } from '../state/sync.js';

const PREF_KEY = 'first_show_sync_pref_v1';
const STYLE_ID = 'first-show-welcome-overlay-styles';
const MODAL_ID = 'first-show-welcome-overlay';

const OVERLAY_CSS = `
.fs-welcome-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(27, 24, 22, 0.38);
  backdrop-filter: saturate(160%) blur(10px);
  -webkit-backdrop-filter: saturate(160%) blur(10px);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}
.fs-welcome-backdrop[data-open="true"] {
  opacity: 1;
  pointer-events: auto;
}
.fs-welcome-card {
  width: 100%;
  max-width: 380px;
  background: var(--bg-card, #FCFBF8);
  border: 1px solid var(--line, rgba(27, 24, 22, 0.1));
  border-top: 3px solid var(--seal-red, #A62B1F);
  border-radius: 18px;
  padding: 26px 24px 20px;
  box-shadow: 0 18px 48px rgba(27, 24, 22, 0.18);
  text-align: center;
  transform: translateY(8px) scale(0.985);
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}
.fs-welcome-backdrop[data-open="true"] .fs-welcome-card {
  transform: none;
}
.fs-welcome-seal {
  width: 42px;
  height: 42px;
  margin: 0 auto 12px;
  border-radius: 50%;
  border: 0;
  background: var(--seal-red, #B03A24);
  color: #FBF6EC;
  font-family: var(--font-serif, "Songti SC", serif);
  font-size: 20px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.fs-welcome-title {
  font-family: var(--font-serif, "Songti SC", serif);
  font-size: 22px;
  letter-spacing: 0.06em;
  color: var(--ink-primary, #1D1D1F);
  margin-bottom: 8px;
}
.fs-welcome-lead {
  font-size: 14px;
  line-height: 1.7;
  color: var(--ink-secondary, #4D4742);
  margin-bottom: 18px;
}
.fs-welcome-primary {
  width: 100%;
  min-height: 46px;
  border: 0;
  border-radius: 999px;
  background: var(--seal-red, #A62B1F);
  color: #FFFFFF;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.12s ease;
}
.fs-welcome-primary:hover {
  background: var(--seal-red-hover, #872016);
}
.fs-welcome-primary:focus { outline: none; }
.fs-welcome-primary:focus-visible {
  outline: 2px solid var(--seal-red, #A62B1F);
  outline-offset: 3px;
}
.fs-welcome-primary:active {
  transform: scale(0.985);
}
.fs-welcome-footnote {
  margin-top: 12px;
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--ink-muted, #7E818D);
}
.fs-welcome-skip {
  margin-top: 10px;
  border: 0;
  background: transparent;
  color: var(--ink-muted, #7E818D);
  font-size: 11.5px;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
  padding: 4px 8px;
  opacity: 0.8;
}
.fs-welcome-skip:hover {
  opacity: 1;
  color: var(--ink-secondary, #4D4742);
}
@media (prefers-reduced-motion: reduce) {
  .fs-welcome-backdrop,
  .fs-welcome-card,
  .fs-welcome-primary {
    transition: none !important;
  }
}
`;

function hasMadeChoice() {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(PREF_KEY) !== null;
  } catch {
    return false;
  }
}

function ensureStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = OVERLAY_CSS;
  document.head.appendChild(style);
}

function closeModal(backdrop) {
  if (!backdrop) return;
  backdrop.dataset.open = 'false';
  document.body.classList.remove('sidebar-locked');
  setTimeout(() => {
    backdrop.remove();
  }, 240);
}

/**
 * 首次进入页面时展示轻量欢迎悬浮页：
 * 主按钮一键进入并开启自愿匿名同步，次级小字支持仅本地浏览。
 */
export function initSyncConsentModal() {
  if (typeof document === 'undefined' || hasMadeChoice() || document.getElementById(MODAL_ID)) {
    return;
  }

  ensureStyles();

  const backdrop = document.createElement('div');
  backdrop.id = MODAL_ID;
  backdrop.className = 'fs-welcome-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', 'fs-welcome-title');
  backdrop.dataset.open = 'false';

  backdrop.innerHTML = `
    <div class="fs-welcome-card">
      <div class="fs-welcome-seal" aria-hidden="true">印</div>
      <h2 class="fs-welcome-title" id="fs-welcome-title">欢迎翻开《第一场》</h2>
      <p class="fs-welcome-lead">
        艺术鉴赏不再“高高在上”。<br />
        通过这本电子收集册，用 15 分钟听懂你的第一场演出。
      </p>
      <button class="fs-welcome-primary" type="button" id="fs-welcome-enter">
        开启收集册并开始体验
      </button>
      <p class="fs-welcome-footnote">
        点击进入将开启匿名学习评估同步（无登录、不含姓名学号，仅用于校园美育教研改进）。
      </p>
      <button class="fs-welcome-skip" type="button" id="fs-welcome-local-only">
        仅本地体验（不同步）
      </button>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.classList.add('sidebar-locked');

  requestAnimationFrame(() => {
    backdrop.dataset.open = 'true';
    backdrop.querySelector('#fs-welcome-enter')?.focus();
  });

  backdrop.querySelector('#fs-welcome-enter')?.addEventListener('click', () => {
    syncClient.setEnabled(true);
    closeModal(backdrop);
  });

  backdrop.querySelector('#fs-welcome-local-only')?.addEventListener('click', () => {
    syncClient.setEnabled(false);
    closeModal(backdrop);
  });
}
