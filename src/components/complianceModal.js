import { store } from '../state/store.js';

const STYLE_ID = 'first-show-compliance-modal-styles';
const MODAL_ID = 'first-show-compliance-modal';
const TRIGGER_ID = 'first-show-compliance-trigger';

export const COMPLIANCE_TABS = [
  { id: 'evidence', label: '育人证据' },
  { id: 'ai', label: 'AI 辅助声明' },
  { id: 'audio', label: '音频版权' },
  { id: 'privacy', label: '零登录隐私' },
];

const MODAL_CSS = `
.fs-compliance-trigger {
  margin-top: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 34px;
  padding: 5px 14px;
  border-radius: 999px;
  border: 1px solid var(--line, #D8CFC2);
  background: transparent;
  color: var(--ink-secondary, #4D4841);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.fs-compliance-trigger:hover {
  color: var(--ink-primary, #1B1816);
  border-color: var(--ink-primary, #1B1816);
  background: transparent;
}
.fs-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 999;
  background: rgba(27, 24, 22, 0.48);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 16px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}
.fs-modal-backdrop[data-open="true"] {
  opacity: 1;
  pointer-events: auto;
}
@media (min-width: 520px) {
  .fs-modal-backdrop {
    align-items: center;
  }
}
.fs-modal-dialog {
  width: 100%;
  max-width: 460px;
  max-height: 86dvh;
  display: flex;
  flex-direction: column;
  background: var(--bg-paper, #FAF9F6);
  color: var(--ink-primary, #1B1816);
  border: 1px solid var(--line, #DCDBD4);
  border-radius: var(--radius-lg, 20px);
  box-shadow: 0 18px 48px rgba(27, 24, 22, 0.20);
  overflow: hidden;
  transform: translateY(14px);
  transition: transform 0.22s ease;
}
.fs-modal-backdrop[data-open="true"] .fs-modal-dialog {
  transform: translateY(0);
}
.fs-modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px 12px;
  background: var(--bg-card, #FAF9F6);
  border-bottom: 1px solid var(--line, #DCDBD4);
}
.fs-modal-kicker {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--seal-red, #B03A24);
  margin-bottom: 2px;
}
.fs-modal-title {
  font-family: var(--font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 18px;
  line-height: 1.3;
  color: var(--ink-primary, #1B1816);
}
.fs-modal-close {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  margin: -6px -8px -6px 0;
  border-radius: 999px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--ink-secondary, #4D4742);
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}
.fs-modal-close:hover {
  background: var(--bg-subtle, #EDECE6);
  color: var(--ink-primary, #1B1816);
}
.fs-modal-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  padding: 10px 14px;
  background: var(--bg-card, #FAF9F6);
  border-bottom: 1px solid var(--line, #DCDBD4);
}
.fs-modal-tab {
  min-height: 44px;
  padding: 6px 4px;
  border-radius: 10px;
  border: 1px solid var(--line, #DCDBD4);
  background: var(--bg-paper, #FAF9F6);
  color: var(--ink-secondary, #4D4742);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}
.fs-modal-tab[aria-selected="true"] {
  background: var(--seal-red, #B03A24);
  border-color: var(--seal-red, #B03A24);
  color: #FAF9F6;
}
.fs-modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 18px 20px;
  font-size: 13.5px;
  line-height: 1.68;
  color: var(--ink-secondary, #4D4742);
}
.fs-modal-panel[hidden] {
  display: none;
}
.fs-modal-card {
  background: var(--bg-card, #FAF9F6);
  border: 1px solid var(--line, #DCDBD4);
  border-radius: var(--radius-md, 14px);
  padding: 14px;
  margin-bottom: 12px;
}
.fs-modal-card h4 {
  font-family: var(--font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 15px;
  color: var(--ink-primary, #1B1816);
  margin-bottom: 6px;
}
.fs-modal-list {
  padding-left: 18px;
  margin: 6px 0 0;
}
.fs-modal-list li {
  margin-bottom: 6px;
}
.fs-modal-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 10px;
}
.fs-modal-metric {
  background: var(--bg-subtle, #EDECE6);
  border-radius: 10px;
  padding: 10px 8px;
  text-align: center;
}
.fs-modal-metric strong {
  display: block;
  font-family: var(--font-serif, "Songti SC", "Noto Serif SC", Georgia, serif);
  font-size: 16px;
  color: var(--seal-red, #B03A24);
}
.fs-modal-metric span {
  font-size: 11px;
  color: var(--ink-muted, #7E818D);
}
.fs-modal-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
.fs-modal-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--seal-red-soft, rgba(176, 58, 36, 0.10));
  color: var(--seal-red, #B03A24);
  margin-bottom: 8px;
}
.fs-modal-status {
  margin-top: 8px;
  font-size: 12px;
  color: var(--olive-accent, #4E5D4B);
  min-height: 18px;
}
`;

let activeTabId = 'evidence';
let initialized = false;
let lastFocusedEl = null;

function ensureStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = MODAL_CSS;
  document.head.appendChild(style);
}

function getLocalEvidenceSummary() {
  const report = store.exportAnonymousReport();
  const completedTotal = Object.values(report.completedTaskCounts || {}).reduce((a, b) => a + b, 0);
  const preCount = Object.keys(report.preTests || {}).length;
  const postCount = Object.keys(report.postTests || {}).length;
  const stampCount = (report.stampedRoutes || []).length;
  return {
    report,
    completedTotal,
    preCount,
    postCount,
    stampCount,
  };
}

function downloadAnonymousJson() {
  const report = store.exportAnonymousReport();
  const payload = JSON.stringify(report, null, 2);
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const link = document.createElement('a');
  link.href = url;
  link.download = `first-show-anonymous-eval-${dateStamp}.json`;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    link.remove();
    URL.revokeObjectURL(url);
  }, 1000);
  return report;
}

function renderEvidencePanelHtml() {
  const { completedTotal, preCount, postCount, stampCount } = getLocalEvidenceSummary();
  return `
    <div class="fs-modal-card">
      <span class="fs-modal-badge">测 → 路 → 学 → 练 → 证</span>
      <h4>可验证、无压力的校园美育育人证据</h4>
      <p>《第一场》专为非音乐专业大学生设计，不设排行榜、不做打分淘汰，也不做任何心理诊断；仅通过轻量自我参照指标记录“第一次听懂演出”的真实变化：</p>
      <ul class="fs-modal-list">
        <li><strong>前测 / 后测（每路线 5 题）</strong>：对比 15 分钟导览前后对声部、配器与剧场礼仪的理解变化。</li>
        <li><strong>自我效能感（每路线 3 题，1–5 分）</strong>：评估“敢走进音乐厅、能听出层次、愿意分享”的信心提升。</li>
        <li><strong>任务完成与收集册盖章</strong>：记录实际参与深度与下一步校园观演意愿。</li>
      </ul>
      <div class="fs-modal-metrics" aria-label="本机匿名学习进度概览">
        <div class="fs-modal-metric">
          <strong>${completedTotal}</strong>
          <span>已完成任务</span>
        </div>
        <div class="fs-modal-metric">
          <strong>${preCount} / ${postCount}</strong>
          <span>前测 / 后测路线</span>
        </div>
        <div class="fs-modal-metric">
          <strong>${stampCount} / 3</strong>
          <span>已点亮印章</span>
        </div>
      </div>
      <div class="fs-modal-actions">
        <button type="button" class="btn btn-primary" data-action="export-evidence">导出匿名评估 JSON</button>
      </div>
      <p class="fs-modal-status" data-status="evidence" aria-live="polite"></p>
    </div>
  `;
}

function renderAiPanelHtml() {
  return `
    <div class="fs-modal-card">
      <span class="fs-modal-badge">透明留痕 · 人工审核</span>
      <h4>AI 辅助开发与内容草稿声明</h4>
      <p>本项目遵循第九届全国大学生网络文化节关于数字内容创作与学术诚信的透明规范，明确界定 AI 辅助边界：</p>
      <ul class="fs-modal-list">
        <li><strong>AI 参与范围</strong>：用于静态 H5 页面代码脚手架搭建、样式调试、导览文案初稿润色及自动化自检脚本辅助编写。</li>
        <li><strong>人物形象</strong>：人物形象「小茉」为 AI 辅助创作，经团队审定后用于全站导览陪伴。</li>
        <li><strong>团队人工主导与审定</strong>：产品定位、校园非音乐生访谈、美育育人红线、3 条路线听赏提示、前后测题目及所有上线文案均由项目团队成员与指导教师逐字审校确认。</li>
        <li><strong>绝不越界</strong>：页面内不接入大模型自动评分、不做自动化心理画像，所有学习反馈均为确定性人工编审内容。</li>
      </ul>
    </div>
  `;
}

function renderAudioPanelHtml() {
  return `
    <div class="fs-modal-card">
      <span class="fs-modal-badge">仅一首 CC0 音频 · 来源可查</span>
      <h4>示范音频与音乐素材版权说明</h4>
      <p>为保障校园公益美育项目合规传播，本项目不使用未经授权的商业唱片母带音频。站内仅使用一首音频：</p>
      <ul class="fs-modal-list">
        <li><strong>《茉莉花》FM 合成器演示</strong>：作者 Trz1118，2023 年发布于 Wikimedia Commons，许可为 CC0 1.0 Universal（公有领域奉献），可复制、修改与传播，无需许可。旋律为传统民歌，属公有领域。</li>
        <li><strong>使用位置</strong>：仅用于主张页《茉莉花》案例的听辨演示（27 秒片段），文件为 <code>audio/mo-li-hua.mp3</code>。</li>
        <li><strong>其余内容</strong>：除上述一首外，站内无其他录音音频；所涉经典音乐主题仅作文字导赏，谱例与录音如后续引入，须先核对权属并在此留痕。</li>
      </ul>
    </div>
  `;
}

function renderPrivacyPanelHtml() {
  return `
    <div class="fs-modal-card">
      <span class="fs-modal-badge">0 登录 · 默认仅本机 · 自愿匿名同步</span>
      <h4>零登录与匿名同步隐私保护说明</h4>
      <p>《第一场》坚持“是学生自己的美育学习收集册”，严格遵守以下隐私与非商业红线：</p>
      <ul class="fs-modal-list">
        <li><strong>不收集任何个人身份信息（PII）</strong>：无需注册登录，不索取学号、姓名、手机号或学院信息，不接入第三方统计埋点与商业广告。</li>
        <li><strong>本机保存与首次确认匿名同步</strong>：兴趣标签、任务进度、前/后测分数与印章笔记保存在当前浏览器的 <code>localStorage</code> 中；在首次进入引导页确认开启匿名同步后，会向学校端观察台发送可统计的匿名选项、分数与完成情况，不含姓名、学号或自由文本。</li>
        <li><strong>只做群体统计，不做个人考核</strong>：学校端用于了解群体学习情况和设置活动，展示群体聚合数据；不展示姓名、学号等身份信息，少于 5 份的样本不展示。自动同步不含第 11 题、盖章感悟等自由文本。</li>
        <li><strong>非商业承诺</strong>：不卖票、不导流商业演出、不收取任何费用。</li>
      </ul>
      <div class="fs-modal-actions">
        <button type="button" class="btn btn-ghost" data-action="reset-local">清空本机进度</button>
      </div>
      <p class="fs-modal-status" data-status="privacy" aria-live="polite"></p>
    </div>
  `;
}

function updateModalContent(backdrop) {
  if (!backdrop) return;
  const tabButtons = backdrop.querySelectorAll('[role="tab"]');
  const panels = backdrop.querySelectorAll('[role="tabpanel"]');

  tabButtons.forEach((btn) => {
    const isSelected = btn.dataset.tab === activeTabId;
    btn.setAttribute('aria-selected', String(isSelected));
    btn.tabIndex = isSelected ? 0 : -1;
  });

  panels.forEach((panel) => {
    const isMatch = panel.dataset.panel === activeTabId;
    panel.hidden = !isMatch;
    if (isMatch && activeTabId === 'evidence') {
      panel.innerHTML = renderEvidencePanelHtml();
    }
  });
}

function buildModalElement() {
  const existing = document.getElementById(MODAL_ID);
  if (existing) return existing;

  const backdrop = document.createElement('div');
  backdrop.id = MODAL_ID;
  backdrop.className = 'fs-modal-backdrop';
  backdrop.dataset.open = 'false';
  backdrop.setAttribute('aria-hidden', 'true');

  backdrop.innerHTML = `
    <div class="fs-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="fs-compliance-title">
      <div class="fs-modal-header">
        <div>
          <div class="fs-modal-kicker">FIRST SHOW · 项目透明与合规说明</div>
          <h3 class="fs-modal-title" id="fs-compliance-title">育人证据与合规红线</h3>
        </div>
        <button type="button" class="fs-modal-close" aria-label="关闭说明弹窗" data-action="close">&times;</button>
      </div>

      <div class="fs-modal-tabs" role="tablist" aria-label="合规说明分类">
        ${COMPLIANCE_TABS.map(
          (tab) => `
          <button
            type="button"
            class="fs-modal-tab"
            role="tab"
            id="fs-tab-${tab.id}"
            data-tab="${tab.id}"
            aria-controls="fs-panel-${tab.id}"
            aria-selected="${tab.id === activeTabId}"
          >${tab.label}</button>
        `,
        ).join('')}
      </div>

      <div class="fs-modal-body">
        <section id="fs-panel-evidence" class="fs-modal-panel" role="tabpanel" aria-labelledby="fs-tab-evidence" data-panel="evidence">
          ${renderEvidencePanelHtml()}
        </section>
        <section id="fs-panel-ai" class="fs-modal-panel" role="tabpanel" aria-labelledby="fs-tab-ai" data-panel="ai" hidden>
          ${renderAiPanelHtml()}
        </section>
        <section id="fs-panel-audio" class="fs-modal-panel" role="tabpanel" aria-labelledby="fs-tab-audio" data-panel="audio" hidden>
          ${renderAudioPanelHtml()}
        </section>
        <section id="fs-panel-privacy" class="fs-modal-panel" role="tabpanel" aria-labelledby="fs-tab-privacy" data-panel="privacy" hidden>
          ${renderPrivacyPanelHtml()}
        </section>
      </div>
    </div>
  `;

  // Backdrop click closes modal
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) {
      closeComplianceModal();
    }
  });

  // Delegated click handlers inside modal
  backdrop.addEventListener('click', (event) => {
    const closeBtn = event.target.closest('[data-action="close"]');
    if (closeBtn) {
      closeComplianceModal();
      return;
    }

    const tabBtn = event.target.closest('[role="tab"]');
    if (tabBtn && tabBtn.dataset.tab) {
      activeTabId = tabBtn.dataset.tab;
      updateModalContent(backdrop);
      return;
    }

    const exportBtn = event.target.closest('[data-action="export-evidence"]');
    if (exportBtn) {
      try {
        downloadAnonymousJson();
        const statusEl = backdrop.querySelector('[data-status="evidence"]');
        if (statusEl) {
          statusEl.textContent = '已生成匿名评估 JSON 文件（不含任何个人身份信息）。';
        }
      } catch {
        const statusEl = backdrop.querySelector('[data-status="evidence"]');
        if (statusEl) {
          statusEl.textContent = '导出失败，请检查当前浏览器的下载权限设置。';
        }
      }
      return;
    }

    const resetBtn = event.target.closest('[data-action="reset-local"]');
    if (resetBtn) {
      const ok = typeof window !== 'undefined' && typeof window.confirm === 'function'
        ? window.confirm('确定清空本机保存的所有兴趣画像、任务进度与印章记录吗？此操作不可撤销。')
        : true;
      if (ok) {
        store.resetAll();
        const statusEl = backdrop.querySelector('[data-status="privacy"]');
        if (statusEl) {
          statusEl.textContent = '已清空本机 localStorage 学习记录，刷新页面即可重新体验。';
        }
      }
    }
  });

  document.body.appendChild(backdrop);
  return backdrop;
}

function mountFooterTrigger(options = {}) {
  if (options.autoMountTrigger === false) return null;
  const existing = document.getElementById(TRIGGER_ID);
  if (existing) return existing;

  const container =
    (options.triggerContainer &&
      (typeof options.triggerContainer === 'string'
        ? document.querySelector(options.triggerContainer)
        : options.triggerContainer)) ||
    document.querySelector('.app-footer');

  if (!container) return null;

  const btn = document.createElement('button');
  btn.id = TRIGGER_ID;
  btn.type = 'button';
  btn.className = 'fs-compliance-trigger';
  btn.dataset.openCompliance = 'evidence';
  btn.textContent = options.triggerLabel || '项目说明：育人证据、AI 声明、版权与隐私';
  container.appendChild(btn);
  return btn;
}

/**
 * Open the compliance modal directly on a specific tab.
 * @param {'evidence'|'ai'|'audio'|'privacy'} [tabId='evidence']
 */
export function openComplianceModal(tabId = 'evidence') {
  if (typeof document === 'undefined') return;
  ensureStyles();
  const backdrop = buildModalElement();
  if (COMPLIANCE_TABS.some((t) => t.id === tabId)) {
    activeTabId = tabId;
  }
  updateModalContent(backdrop);

  lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  backdrop.dataset.open = 'true';
  backdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  const closeBtn = backdrop.querySelector('[data-action="close"]');
  if (closeBtn instanceof HTMLElement) {
    closeBtn.focus();
  }
}

/**
 * Close the compliance modal and restore focus.
 */
export function closeComplianceModal() {
  if (typeof document === 'undefined') return;
  const backdrop = document.getElementById(MODAL_ID);
  if (!backdrop) return;
  backdrop.dataset.open = 'false';
  backdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    lastFocusedEl.focus();
  }
}

/**
 * Initialize the compliance & transparency modal (idempotent).
 * Mounts an unobtrusive trigger in `.app-footer` and binds any `[data-open-compliance]` trigger elements.
 * @param {object} [options]
 * @param {boolean} [options.autoMountTrigger=true]
 * @param {string|HTMLElement} [options.triggerContainer]
 * @param {string} [options.triggerLabel]
 * @returns {{ open: Function, close: Function }}
 */
export function initComplianceModal(options = {}) {
  if (typeof document === 'undefined') {
    return { open: openComplianceModal, close: closeComplianceModal };
  }

  ensureStyles();
  buildModalElement();
  mountFooterTrigger(options);

  if (!initialized) {
    initialized = true;

    document.addEventListener('click', (event) => {
      const trigger = event.target?.closest?.('[data-open-compliance]');
      if (!trigger) return;
      event.preventDefault();
      const targetTab = trigger.getAttribute('data-open-compliance') || 'evidence';
      openComplianceModal(targetTab);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        const backdrop = document.getElementById(MODAL_ID);
        if (backdrop?.dataset.open === 'true') {
          closeComplianceModal();
        }
      }
    });
  }

  return {
    open: openComplianceModal,
    close: closeComplianceModal,
  };
}
