/* Owned by Claude (feat-ui-passport) */
import { store } from '../state/store.js';
import { ROUTES } from '../data/routes.js';
import { createConcertStage3D } from '../components/scene3d.js';

const NUMERALS = ['一', '二', '三', '四'];

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function splitTitle(title) {
  const [main, sub] = String(title).split('——');
  return { main: main || title, sub: sub || '' };
}

/** 极简音乐厅声学拱弧 + 朱砂「美育护照」印章徽记 */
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
  const recId = profile?.recommendedRouteId || null;

  const compactRoutes = ROUTES.map((r, i) => {
    const { main } = splitTitle(r.title);
    const done = Object.keys(state.completedTasks?.[r.id] || {}).length;
    const total = r.tasks?.length || 3;
    const stamp = Boolean(state.stamps?.[r.id]);
    const isRec = !stamp && recId === r.id;
    const statusText = stamp ? '已盖章' : done > 0 ? `${done}/${total}` : isRec ? '推荐' : '未盖章';
    return `
      <li>
        <a class="rt-pill${stamp ? ' is-stamped' : ''}${isRec ? ' is-rec' : ''}" href="#route/${esc(r.id)}">
          <div class="rt-pill-top">
            <span class="rt-pill-no">路径${NUMERALS[i] || i + 1}</span>
            <span class="rt-pill-badge">${statusText}</span>
          </div>
          <strong class="rt-pill-title">${esc(main)}</strong>
        </a>
      </li>`;
  }).join('');

  container.innerHTML = `
    <div class="view home">
      <section class="hero reveal-stagger" aria-labelledby="cover-title">
        <div class="hero-main">
          <div class="hero-text">
            <span class="hero-kicker">古典音乐零基础入门 · 大学生校园美育电子护照</span>
            <div class="hero-title-row">
              <h1 class="hero-title" id="cover-title">第一场</h1>
              <div class="hero-emblem-mobile" aria-hidden="true">${editorialEmblem()}</div>
            </div>
            <p class="hero-sub">帮没有音乐基础的你，轻松听懂并享受古典音乐</p>
            <p class="hero-lead">
              专为非艺术类同学打造。不用背枯燥乐理，15 分钟带你认清交响乐团舞台分工、抓住听觉层次、拿捏观演礼仪——让古典音乐不再“高高在上”，把第一次走进音乐厅变成真正放松的享受。
            </p>
            <div class="hero-actions">
              <button class="btn btn-primary" id="start-quiz" type="button">${profile ? '重新做观演困惑调查' : '开始 12 题观演困惑调查'}</button>
              <button class="btn" id="go-routes" type="button">查看 3 条路径详情</button>
            </div>
            <p class="hero-note">约 3 分钟匹配适合你的起点 · 完全匿名 · 无需登录</p>
          </div>
          ${editorialEmblem()}
        </div>
      </section>

      <section class="compact-routes reveal-stagger" aria-labelledby="programme-title">
        <div class="compact-routes-head">
          <h2 id="programme-title">三条入门路径</h2>
          <a class="compact-routes-count" href="#passport">已盖章 <strong>${stamped}/${ROUTES.length}</strong></a>
        </div>
        <ol class="rt-pill-grid">${compactRoutes}</ol>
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
          <p>交互式 3D 音乐厅声部图，提前认识指挥、弦乐、木管与铜管。</p>
        </div>
        <div class="feature-item">
          <span class="feature-tag">03 · 盖朱砂章</span>
          <strong>前后测看见自己成长</strong>
          <p>学前学后各答一次同样的 5 题，完成路径解锁朱砂印章。</p>
        </div>
      </section>

      <div class="reveal-stagger" id="home-stage-3d-host"></div>
    </div>
  `;

  container.querySelector('#home-stage-3d-host')?.append(
    createConcertStage3D({
      initialSection: 'strings',
      title: '音乐厅舞台上，谁坐在哪里',
    })
  );

  container.querySelector('#start-quiz')?.addEventListener('click', () => navigate('#quiz'));
  container.querySelector('#go-routes')?.addEventListener('click', () => navigate('#routes'));
}
