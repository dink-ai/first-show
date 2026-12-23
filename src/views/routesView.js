/* Owned by Claude (feat-ui-passport) */
import { ROUTES } from '../data/routes.js';
import { store } from '../state/store.js';
import { attach3DTilt } from '../components/scene3d.js';

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** 小号朱砂印章（路线卡片内的盖章状态） */
function miniSeal(label, earned, shapeIdx) {
  const chars = [...String(label || '美育').padEnd(4, '·')].slice(0, 4);
  const color = earned ? '#B03A24' : '#B8AE9F';
  const shape =
    shapeIdx % 3 === 1
      ? `<circle cx="50" cy="50" r="44" fill="none" stroke="${color}" stroke-width="6" ${earned ? '' : 'stroke-dasharray="6 5"'}/>`
      : `<rect x="6" y="6" width="88" height="88" rx="${shapeIdx % 3 === 2 ? 30 : 10}" fill="none" stroke="${color}" stroke-width="6" ${earned ? '' : 'stroke-dasharray="6 5"'}/>`;
  return `
    <svg viewBox="0 0 100 100" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      ${shape}
      <g fill="${color}" font-family="'Songti SC','Noto Serif SC','STSong',serif" font-weight="700" font-size="30" text-anchor="middle" opacity="${earned ? 1 : 0.55}">
        <text x="66" y="47">${esc(chars[0])}</text><text x="66" y="79">${esc(chars[1])}</text>
        <text x="34" y="47">${esc(chars[2])}</text><text x="34" y="79">${esc(chars[3])}</text>
      </g>
    </svg>`;
}

export function renderRoutesView(container, navigate) {
  const state = store.getState();
  const recId = state.profile?.recommendedRouteId || null;
  const tags = state.profile?.tags || [];

  const cards = ROUTES.map((r, i) => {
    const total = (r.tasks && r.tasks.length) || 3;
    const done = Math.min(Object.keys(state.completedTasks?.[r.id] || {}).length, total);
    const pct = Math.round((done / total) * 100);
    const stamp = state.stamps?.[r.id];
    const isRec = recId === r.id;
    const hasStart = done > 0;
    const cta = stamp ? '回顾这条路线' : hasStart ? '继续学习' : '开始这条路线';

    return `
      <li>
        <article class="card route-card${isRec ? ' is-recommended' : ''}${stamp ? ' is-stamped' : ''}" aria-labelledby="rt-${esc(r.id)}">
          <div class="route-top">
            <div>
              <span class="route-index">路径${['一', '二', '三'][i] || String(i + 1)}</span>
              <h3 id="rt-${esc(r.id)}">${esc(String(r.title).split('——')[0])}</h3>
              <div class="route-sub">${esc(String(r.title).split('——')[1] || r.subtitle)}</div>
            </div>
            ${isRec ? '<span class="rec-badge" title="根据你的兴趣画像推荐">为你推荐</span>' : ''}
          </div>
          <div class="route-meta">
            ${r.tag ? `<span class="tag-chip">${esc(String(r.tag).split(' · ').pop())}</span>` : ''}
            ${r.duration ? `<span class="tag-chip plain">${esc(r.duration)}</span>` : ''}
          </div>
          <p class="route-sum">${esc(r.summary)}</p>
          <div class="route-progress">
            <div class="progress-meta"><span>任务进度</span><span>${done} / ${total}</span></div>
            <div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" aria-label="${esc(r.title)}任务进度">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="route-stamp${stamp ? ' on' : ''}">
            ${miniSeal(r.stampLabel, Boolean(stamp), i)}
            <span>${stamp ? `已盖章「${esc(r.stampLabel)}」` : `完成路线可盖章「${esc(r.stampLabel || '')}」`}</span>
          </div>
          <button class="btn ${isRec && !stamp ? 'btn-primary' : ''} btn-block" type="button" data-route="${esc(r.id)}">${cta}</button>
        </article>
      </li>`;
  }).join('');

  container.innerHTML = `
    <div class="view">
      <section class="page-intro">
        <h1>三条路径，任选一条开始</h1>
        <p>每条约 15 分钟，从“看什么、听什么”入手。学完答一次后测，就能在护照上盖章。</p>
      </section>
      ${
        recId
          ? `<div class="notice">根据你的兴趣画像（${tags.map(esc).join(' · ')}），已为你标出推荐路线。路线只是建议，想先走哪条都可以。</div>`
          : `<div class="notice">还没做观演困惑调查？<a href="#quiz" style="color:var(--seal-red);font-weight:700">花 3 分钟填写 12 题</a>，我们会为你匹配最合适的第一条路径。</div>`
      }
      <ul class="route-list">${cards}</ul>
      <button class="btn btn-seal-outline btn-block" type="button" id="to-passport">查看我的学习护照</button>
    </div>
  `;

  attach3DTilt(container.querySelectorAll('.route-card'), 4.5);

  container.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(`#route/${btn.dataset.route}`));
  });
  container.querySelector('#to-passport')?.addEventListener('click', () => navigate('#passport'));
}
