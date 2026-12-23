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

/** 极简美术馆精印朱砂印章 + 音乐厅声学拱弧徽记（纯矢量，克制高级） */
function editorialEmblem() {
  return `
    <div class="hero-emblem" aria-hidden="true">
      <svg class="hero-emblem-svg" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M22 146 A68 68 0 0 1 158 146" stroke="#A62B1F" stroke-opacity="0.22" stroke-width="1.2"/>
        <path d="M40 146 A50 50 0 0 1 140 146" stroke="#A62B1F" stroke-opacity="0.34" stroke-width="1.2"/>
        <path d="M58 146 A32 32 0 0 1 122 146" stroke="#A62B1F" stroke-opacity="0.48" stroke-width="1.2"/>
        <line x1="16" y1="146" x2="164" y2="146" stroke="#A62B1F" stroke-opacity="0.32" stroke-width="1"/>
        <g transform="translate(52, 34) rotate(-5 38 38)">
          <rect x="4" y="4" width="68" height="68" rx="6" fill="#FCFBF8" stroke="#A62B1F" stroke-width="3.2"/>
          <rect x="10" y="10" width="56" height="56" rx="3" fill="none" stroke="#A62B1F" stroke-opacity="0.55" stroke-width="1"/>
          <g fill="#A62B1F" font-family="'Songti SC','Noto Serif SC','STSong',serif" font-weight="700" font-size="22" text-anchor="middle">
            <text x="50" y="34">美</text>
            <text x="50" y="58">育</text>
            <text x="26" y="34">护</text>
            <text x="26" y="58">照</text>
          </g>
        </g>
      </svg>
    </div>`;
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
      <section class="hero reveal-stagger" aria-labelledby="cover-title">
        <div class="hero-main">
          <div class="hero-text">
            <span class="hero-kicker">古典音乐零基础入门 · 大学生校园美育电子护照</span>
            <h1 class="hero-title" id="cover-title">第一场</h1>
            <p class="hero-sub">帮没有音乐基础的你，轻松听懂并享受古典音乐</p>
            <p class="hero-lead">
              专为非艺术类同学打造。不用背枯燥乐理，15 分钟带你认清交响乐团舞台分工、抓住听觉层次、拿捏观演礼仪——让古典音乐不再“高高在上”，把第一次走进音乐厅变成真正放松的享受。
            </p>
            <div class="hero-actions">
              <button class="btn btn-primary" id="start-quiz" type="button">${profile ? '重新做观演困惑调查' : '开始 12 题观演困惑调查'}</button>
              <button class="btn" id="go-routes" type="button">直接选一条路径</button>
            </div>
            <p class="hero-note">约 3 分钟匹配适合你的起点 · 完全匿名 · 无需登录</p>
          </div>
          ${editorialEmblem()}
        </div>
      </section>

      <section class="feature-strip reveal-stagger" aria-label="这本护照能帮你什么">
        <div class="feature-item">
          <span class="feature-tag">01 · 给小白</span>
          <strong>听懂第一场音乐会</strong>
          <p>把“进厅看什么、听什么、何时鼓掌”拆成 3 个短小易懂的任务。</p>
        </div>
        <div class="feature-item">
          <span class="feature-tag">02 · 3D 舞台</span>
          <strong>一眼认清乐团声部</strong>
          <p>任务内置可旋转 3D 音乐厅声部图，提前认识指挥、弦乐、木管与铜管。</p>
        </div>
        <div class="feature-item">
          <span class="feature-tag">03 · 盖朱砂章</span>
          <strong>前后测看见自己成长</strong>
          <p>学前学后各答一次同样的 5 题，完成路径解锁朱砂印章与成长护照。</p>
        </div>
      </section>

      <section class="programme reveal-stagger" aria-labelledby="programme-title">
        <header class="block-head">
          <h2 id="programme-title">三条入门路径</h2>
          <p>由浅入深，每条约 15 分钟，任选一条开始。</p>
        </header>
        <ol class="pg-list">${programme}</ol>
      </section>

      ${
        hasProgress
          ? `
      <section class="home-status" aria-label="我的进度">
        <div class="stat"><strong>${doneTasks}</strong><span>已完成任务</span></div>
        <div class="stat"><strong>${stamped}<small>/${ROUTES.length}</small></strong><span>已盖印章</span></div>
        <button class="btn btn-seal-outline" id="go-passport" type="button">打开我的护照</button>
      </section>`
          : ''
      }
    </div>
  `;

  container.querySelector('#start-quiz')?.addEventListener('click', () => navigate('#quiz'));
  container.querySelector('#go-routes')?.addEventListener('click', () => navigate('#routes'));
  container.querySelector('#go-passport')?.addEventListener('click', () => navigate('#passport'));
}
