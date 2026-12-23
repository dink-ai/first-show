/* Owned by Claude (feat-ui-passport) */
import { store } from '../state/store.js';
import { ROUTES } from '../data/routes.js';

const NUMERALS = ['一', '二', '三', '四'];

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function splitTitle(title) {
  const [main, sub] = String(title).split('——');
  return { main: main || title, sub: sub || '' };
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
  const recId = profile?.recommendedRouteId || null;

  const programme = ROUTES.map((r, i) => {
    const { main, sub } = splitTitle(r.title);
    const done = Object.keys(state.completedTasks?.[r.id] || {}).length;
    const total = r.tasks?.length || 3;
    const stamp = state.stamps?.[r.id];
    const status = stamp ? '已盖章' : done > 0 ? `已学 ${done}/${total}` : recId === r.id ? '为你推荐' : esc(r.duration);
    return `
      <li>
        <a class="pg-row${stamp ? ' is-stamped' : ''}${recId === r.id ? ' is-rec' : ''}" href="#route/${esc(r.id)}">
          <span class="pg-no">${NUMERALS[i] || i + 1}</span>
          <span class="pg-body">
            <span class="pg-title">${esc(main)}</span>
            <span class="pg-sub">${esc(sub)}</span>
          </span>
          <span class="pg-leader" aria-hidden="true"></span>
          <span class="pg-status">${status}</span>
        </a>
      </li>`;
  }).join('');

  container.innerHTML = `
    <div class="view home">
      <section class="hero" aria-labelledby="cover-title">
        <div class="hero-text">
          <span class="hero-kicker">大学生校园美育入门护照 · 古典音乐新手指南</span>
          <h1 class="hero-title" id="cover-title">第一场</h1>
          <p class="hero-sub">帮零基础的你，轻松听懂并享受古典音乐</p>
          <p class="hero-lead">
            没学过乐理、没进过音乐厅也没关系。《第一场》是一本面向非艺术类同学的电子入门护照：用 15 分钟带你认清乐团舞台分工、听懂旋律与声部层次、拿捏观演礼仪，让古典音乐不再“高高在上”，把第一次进音乐厅变成真正放松的享受。
          </p>
          <div class="hero-actions">
            <button class="btn btn-primary" id="start-quiz" type="button">${profile ? '重新做观演困惑调查' : '开始 12 题观演困惑调查'}</button>
            <button class="btn" id="go-routes" type="button">直接选一条路径</button>
          </div>
          <p class="hero-note">约 3 分钟匹配适合你的起点 · 匿名 · 无需登录</p>
        </div>
      </section>

      <section class="feature-strip" aria-label="这本护照能帮你什么">
        <div class="feature-item">
          <strong>专为小白设计</strong>
          <p>不背枯燥乐理、不堆专业术语，把“看什么、听什么、何时鼓掌”拆成 3 个小任务。</p>
        </div>
        <div class="feature-item">
          <strong>立体看懂音乐厅舞台</strong>
          <p>任务内附可旋转 3D 乐团声部图，进场前先认清指挥、弦乐、木管、铜管与打击乐。</p>
        </div>
        <div class="feature-item">
          <strong>成长看得见、可盖章</strong>
          <p>学前和学后各答一次同样的 5 题，对比自己的变化，完成路径即可解锁朱砂印章。</p>
        </div>
      </section>

      <section class="programme" aria-labelledby="programme-title">
        <header class="block-head">
          <h2 id="programme-title">三条入门路径</h2>
          <p>由浅入深，每条约 15 分钟，任选一条就能开始。</p>
        </header>
        <ol class="pg-list">${programme}</ol>
      </section>

      ${
        hasProgress
          ? `
      <section class="home-status" aria-label="我的进度">
        <div class="stat"><strong>${doneTasks}</strong><span>已完成任务</span></div>
        <div class="stat"><strong>${stamped}<small>/${ROUTES.length}</small></strong><span>已盖印章</span></div>
        <button class="btn" id="go-passport" type="button">打开我的护照</button>
      </section>`
          : ''
      }
    </div>
  `;

  container.querySelector('#start-quiz')?.addEventListener('click', () => navigate('#quiz'));
  container.querySelector('#go-routes')?.addEventListener('click', () => navigate('#routes'));
  container.querySelector('#go-passport')?.addEventListener('click', () => navigate('#passport'));
}
