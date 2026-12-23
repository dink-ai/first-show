/* Owned by Claude (feat-ui-passport) */
import { store } from '../state/store.js';
import { ROUTES } from '../data/routes.js';
import { mountPassport3D, createConcertStage3D } from '../components/scene3d.js';

const NUMERALS = ['一', '二', '三', '四'];

const STEPS = [
  ['测', '12 题观演困惑调查'],
  ['路', '匹配一条路径'],
  ['学', '3 分钟图文导览'],
  ['练', '随堂小练习'],
  ['证', '盖章，看前后变化'],
];

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function splitTitle(title) {
  const [main, sub] = String(title).split('——');
  return { main: main || title, sub: sub || '' };
}

/** 护照资料页底部的机读码（MRZ）——像素字体在这里有真实出处 */
function mrz(stamped, total) {
  const pad = (s, n) => (s + '<'.repeat(n)).slice(0, n);
  const l1 = pad('P<CHN<FIRST<SHOW<<CAMPUS<ART<PASSPORT', 44);
  const l2 = pad(`2026<<ROUTES<${total}<<STAMPS<${stamped}<<NO<LOGIN<NO<ADS`, 44);
  return `<div class="mrz" aria-hidden="true"><span>${esc(l1)}</span><span>${esc(l2)}</span></div>`;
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
          <h1 class="hero-title" id="cover-title">第一场</h1>
          <p class="hero-sub">大学生校园美育入门护照</p>
          <p class="hero-lead">艺术鉴赏不再“高高在上”。通过一本电子护照，让每个人都能够拥有艺术鉴赏的能力。</p>
          <div class="hero-actions">
            <button class="btn btn-primary" id="start-quiz" type="button">${profile ? '重新做观演困惑调查' : '开始 12 题观演困惑调查'}</button>
            <button class="btn" id="go-routes" type="button">先看 ${ROUTES.length} 条路径</button>
          </div>
          <p class="hero-note">约 3 分钟 · 匿名 · 无需登录</p>
        </div>
        <div class="hero-plate" id="passport-3d-host"></div>
        ${mrz(stamped, ROUTES.length)}
      </section>

      <section class="programme" aria-labelledby="programme-title">
        <header class="block-head">
          <h2 id="programme-title">节目单</h2>
          <p>三条路径由浅入深，每条约 15 分钟。可以从任意一条开始。</p>
        </header>
        <ol class="pg-list">${programme}</ol>
      </section>

      <section class="feature-strip" aria-label="这本护照能做什么">
        <div class="feature-item">
          <strong>听懂第一场演出</strong>
          <p>不背乐理。把“听什么、何时鼓掌”拆成 3 个具体的小任务。</p>
        </div>
        <div class="feature-item">
          <strong>立体看懂舞台分工</strong>
          <p>可旋转 3D 音乐厅声部图，进场前先认清指挥、弦乐、木管与铜管坐在哪。</p>
        </div>
        <div class="feature-item">
          <strong>成长看得见</strong>
          <p>出发前和学完后各答一次同样的 5 题，完成路径就盖上朱砂印章。</p>
        </div>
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

      <section class="how" aria-labelledby="how-title">
        <header class="block-head">
          <h2 id="how-title">一本护照，五个环节</h2>
        </header>
        <ol class="steps">
          ${STEPS.map(([ch, txt]) => `<li><span class="step-ch">${ch}</span><span class="step-txt">${txt}</span></li>`).join('')}
        </ol>
      </section>

      <div id="home-stage-3d-host"></div>

      <section class="principles-block" aria-labelledby="bounds-title">
        <h2 id="bounds-title">几条边界</h2>
        <ul class="principles">
          <li>调查结果只用来推荐第一条路径，不做心理诊断。</li>
          <li>小练习答错只给导览提示，不排名，不比分。</li>
          <li>不需要注册登录，问卷完全匿名。进度默认只存在本机，你同意匿名同步后才会上传选项与分数。</li>
          <li>部分文案与代码由 AI 辅助生成，均经团队人工审核。</li>
        </ul>
      </section>
    </div>
  `;

  mountPassport3D(container.querySelector('#passport-3d-host'), {
    stampedCount: stamped,
    totalRoutes: ROUTES.length,
    onOpenPassport: () => navigate('#passport'),
  });
  container.querySelector('#home-stage-3d-host')?.append(
    createConcertStage3D({
      initialSection: 'strings',
      title: '音乐厅舞台上，谁坐在哪里',
    })
  );

  container.querySelector('#start-quiz')?.addEventListener('click', () => navigate('#quiz'));
  container.querySelector('#go-routes')?.addEventListener('click', () => navigate('#routes'));
  container.querySelector('#go-passport')?.addEventListener('click', () => navigate('#passport'));
}
