/* Owned by Claude (feat-ui-passport) */
import { store } from '../state/store.js';
import { ROUTES } from '../data/routes.js';

const LOOP = [
  ['测', '兴趣画像'],
  ['路', '校园路线'],
  ['学', '3分钟导览'],
  ['练', '微测验'],
  ['证', '学习护照'],
];

function sealMark() {
  return `
    <svg class="cover-seal" viewBox="0 0 100 100" role="img" aria-label="美育护照朱砂印章" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="5" width="90" height="90" rx="10" fill="none" stroke="#9E3A2B" stroke-width="5"/>
      <rect x="12" y="12" width="76" height="76" rx="6" fill="none" stroke="#9E3A2B" stroke-width="1.5"/>
      <g fill="#9E3A2B" font-family="'Songti SC','Noto Serif SC','STSong',serif" font-weight="700" font-size="30" text-anchor="middle">
        <text x="66" y="47">美</text>
        <text x="66" y="79">育</text>
        <text x="34" y="47">护</text>
        <text x="34" y="79">照</text>
      </g>
    </svg>`;
}

export function renderHomeView(container, navigate) {
  const state = store.getState();
  const profile = state.profile;
  const stamped = Object.keys(state.stamps || {}).length;
  const doneTasks = Object.values(state.completedTasks || {}).reduce(
    (n, m) => n + Object.keys(m || {}).length,
    0
  );
  const hasProgress = Boolean(profile) || stamped > 0 || doneTasks > 0;
  const today = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });

  container.innerHTML = `
    <div class="view">
      <section class="cover" aria-labelledby="cover-title">
        <div class="cover-masthead">
          <span>校园美育 · 入门护照</span>
          <span>${today}</span>
        </div>
        <span class="kicker">FIRST SHOW</span>
        <h1 class="cover-title" id="cover-title">第一场</h1>
        <p class="cover-sub">大学生校园美育入门护照</p>
        ${sealMark()}
        <p class="cover-lead">
          不是告诉你“这周有什么演出”，<br />
          而是用 <b>15 分钟</b>，带非音乐专业的你，<b>第一次听懂一场演出</b>。
        </p>
        <div class="cover-actions">
          <button class="btn btn-primary" id="start-quiz" type="button">${profile ? '重新做 8 题兴趣画像' : '开始 8 题兴趣画像'}</button>
          <button class="btn" id="go-routes" type="button">直接浏览 ${ROUTES.length} 条路线</button>
        </div>
        <div class="cover-meta">
          <span class="tag-chip plain">无需登录</span>
          <span class="tag-chip plain">进度仅存本机</span>
          <span class="tag-chip plain">非商业 · 不卖票</span>
        </div>
      </section>

      ${
        hasProgress
          ? `
      <section class="card home-status" aria-label="我的进度">
        <div class="section-title"><h2>我的进度</h2><small>LOCAL ONLY</small></div>
        <div class="stat-row">
          <div class="stat"><strong>${profile ? 1 : 0}</strong><span>兴趣画像</span></div>
          <div class="stat"><strong>${doneTasks}</strong><span>完成任务</span></div>
          <div class="stat"><strong>${stamped}/${ROUTES.length}</strong><span>护照印章</span></div>
        </div>
        <button class="btn btn-seal-outline btn-block" id="go-passport" type="button">翻开我的学习护照</button>
      </section>`
          : ''
      }

      <section aria-label="五步闭环">
        <div class="section-title"><h2>五步闭环</h2><small>测 · 路 · 学 · 练 · 证</small></div>
        <ol class="loop">
          ${LOOP.map(([ch, en]) => `<li><span class="ch">${ch}</span><span class="en">${en}</span></li>`).join('')}
        </ol>
      </section>

      <section class="card" aria-label="我们的约定">
        <div class="section-title"><h2>我们的约定</h2><small>PRINCIPLES</small></div>
        <ul class="principles">
          <li>兴趣画像只看喜好，<b>不做心理诊断</b>，也没有对错与排名。</li>
          <li>微测验答错只给提示，<b>不排名、不竞争</b>。</li>
          <li>匿名问卷，数据仅存在你的浏览器，可自行导出。</li>
          <li>内容草稿含 AI 辅助，均经团队人工审核。</li>
        </ul>
      </section>
    </div>
  `;

  container.querySelector('#start-quiz')?.addEventListener('click', () => navigate('#quiz'));
  container.querySelector('#go-routes')?.addEventListener('click', () => navigate('#routes'));
  container.querySelector('#go-passport')?.addEventListener('click', () => navigate('#passport'));
}
