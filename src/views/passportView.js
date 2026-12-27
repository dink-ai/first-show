/* Owned by Lane C (render-passport-polish) */
import { ROUTES } from '../data/routes.js';
import { store } from '../state/store.js';
import { loadFinalSurvey } from '../data/finalSurvey.js';
import {
  renderPassportShareCanvas,
  renderPassportShareBlob,
  downloadShareCardPng,
  SHARE_CARD_SPEC,
} from '../components/shareCard.js';

const SERIF = "'Songti SC','Noto Serif SC','STSong',Georgia,serif";
const SEAL_RED = '#B03A24';
const DEFAULT_TEST_TOTAL = 5;
const STYLE_ID = 'passport-booklet-styles';

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function shortRouteTitle(title) {
  const raw = String(title || '').trim();
  const idx = raw.indexOf('——');
  return idx > 0 ? raw.slice(0, idx) : raw;
}

function ensurePassportStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .pp-booklet {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    /* 收集册封面：实体宣纸折页与左侧装订压痕 */
    .pp-cover {
      position: relative;
      padding: 22px 20px 20px 26px;
      border-radius: 6px 16px 16px 6px;
      border: 1px solid var(--seal-red-border);
      background:
        linear-gradient(90deg, rgba(27, 24, 22, 0.055) 0px, rgba(27, 24, 22, 0.015) 10px, transparent 22px),
        linear-gradient(155deg, #FAF9F6 0%, #FAF5EC 100%);
      box-shadow:
        0 1px 2px rgba(27, 24, 22, 0.05),
        4px 4px 0 -1px #EDECE6,
        4px 4px 0 0 rgba(27, 24, 22, 0.09),
        8px 8px 0 -1px #E8DFD1,
        8px 8px 0 0 rgba(27, 24, 22, 0.07);
      overflow: hidden;
    }
    .pp-cover::before {
      content: "";
      position: absolute;
      inset: 7px 7px 7px 14px;
      border: 1px solid rgba(176, 58, 36, 0.22);
      border-radius: 3px 11px 11px 3px;
      pointer-events: none;
    }
    .pp-cover::after {
      content: "";
      position: absolute;
      top: 16px;
      bottom: 16px;
      left: 8px;
      width: 1px;
      border-left: 1.5px dashed rgba(176, 58, 36, 0.34);
      pointer-events: none;
    }
    .pp-cover-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
    }
    .pp-folio-code {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.08em;
      color: var(--ink-muted);
      padding: 2px 8px;
      border-radius: 99px;
      background: rgba(27, 24, 22, 0.045);
    }
    .pp-cover h1 {
      font-size: 25px;
      line-height: 1.3;
      margin: 4px 0 6px;
    }
    .pp-cover-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 14px;
      font-size: 13px;
      color: var(--ink-secondary);
    }
    .pp-cover-progress {
      margin-top: 12px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .pp-cover-track {
      flex: 1;
      height: 5px;
      border-radius: 99px;
      background: rgba(176, 58, 36, 0.12);
      overflow: hidden;
    }
    .pp-cover-fill {
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(90deg, #B54736, var(--seal-red));
      transition: width 0.35s var(--ease-apple);
    }

    /* 收集册翻页书签导航 */
    .pp-tabs {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
      padding: 5px;
      border-radius: 12px;
      background: var(--bg-subtle);
      border: 1px solid var(--line);
    }
    .pp-tab {
      min-height: 38px;
      padding: 6px 4px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--ink-secondary);
      font-family: var(--font-sans);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.18s var(--ease-apple), color 0.18s var(--ease-apple), box-shadow 0.18s var(--ease-apple);
    }
    .pp-tab:hover {
      color: var(--ink-primary);
    }
    .pp-tab[aria-selected="true"] {
      background: var(--bg-card);
      color: var(--seal-red);
      box-shadow: 0 1px 3px rgba(27, 24, 22, 0.08);
    }

    /* 内页折纸与翻页动画 */
    .pp-pages {
      display: flex;
      flex-direction: column;
      gap: 18px;
      perspective: 1200px;
    }
    .pp-leaf {
      position: relative;
      padding: 20px 18px 20px 24px;
      border-radius: 6px 16px 16px 6px;
      background:
        linear-gradient(90deg, rgba(27, 24, 22, 0.038) 0px, rgba(27, 24, 22, 0.01) 8px, transparent 18px),
        var(--bg-card);
      border: 1px solid var(--line);
      box-shadow:
        var(--shadow-card),
        3px 3px 0 -1px #F1EAE0,
        3px 3px 0 0 rgba(27, 24, 22, 0.07);
      transform-origin: left center;
    }
    .pp-leaf::before {
      content: "";
      position: absolute;
      top: 14px;
      bottom: 14px;
      left: 7px;
      width: 1px;
      border-left: 1px dashed rgba(138, 131, 120, 0.35);
      pointer-events: none;
    }
    .pp-leaf.is-hidden {
      display: none;
    }
    .pp-leaf.is-flipping {
      animation: ppPageTurn 0.36s var(--ease-apple);
    }
    @keyframes ppPageTurn {
      0% {
        opacity: 0.35;
        transform: rotateY(-10deg) translateX(10px);
      }
      100% {
        opacity: 1;
        transform: rotateY(0deg) translateX(0);
      }
    }
    .pp-folio-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 10px;
      border-bottom: 1.5px solid var(--line-strong);
      margin-bottom: 14px;
    }
    .pp-folio-head h2 {
      font-size: 17px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .pp-folio-num {
      font-family: var(--font-serif);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--seal-red);
      padding: 1px 7px;
      border-radius: 4px;
      background: var(--seal-red-soft);
      border: 1px solid var(--seal-red-border);
    }
    .pp-folio-sub {
      font-size: 11px;
      color: var(--ink-muted);
      letter-spacing: 0.06em;
    }
    .pp-pager {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-top: 16px;
      padding-top: 12px;
      border-top: 1px dashed var(--line-strong);
    }
    .pp-pager .btn {
      min-height: 38px;
      padding: 6px 14px;
      font-size: 13px;
    }
    .pp-pager-info {
      font-size: 12px;
      color: var(--ink-muted);
      font-family: var(--font-serif);
    }

    /* 3 枚朱砂印章收集槽 */
    .pp-stamp-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    .pp-stamp-slot {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 7px;
      padding: 12px 8px 12px;
      text-align: center;
      border-radius: 12px;
      text-decoration: none;
      color: inherit;
      transition: transform 0.18s var(--ease-apple), border-color 0.18s var(--ease-apple), box-shadow 0.18s var(--ease-apple);
    }
    .pp-stamp-slot:hover {
      transform: translateY(-2px);
    }
    .pp-stamp-slot.earned {
      background:
        radial-gradient(circle at 50% 34%, rgba(176, 58, 36, 0.11), transparent 66%),
        #FAF9F6;
      border: 1.5px solid var(--seal-red-border);
      box-shadow: 0 3px 12px rgba(176, 58, 36, 0.08);
    }
    .pp-stamp-slot.locked {
      background:
        repeating-linear-gradient(
          -45deg,
          rgba(237, 232, 223, 0.35),
          rgba(237, 232, 223, 0.35) 6px,
          rgba(250, 246, 240, 0.65) 6px,
          rgba(250, 246, 240, 0.65) 12px
        );
      border: 1.5px dashed rgba(138, 131, 120, 0.45);
      box-shadow: inset 0 1px 4px rgba(27, 24, 22, 0.04);
    }
    .pp-stamp-slot.locked:hover {
      border-color: var(--seal-red-border);
    }
    .pp-slot-index {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.12em;
      color: var(--ink-muted);
    }
    .pp-stamp-slot.earned .pp-slot-index {
      color: var(--seal-red);
    }
    .pp-stamp-slot svg {
      width: 90px;
      height: 90px;
      max-width: 100%;
      display: block;
    }
    .pp-stamp-slot.earned svg {
      filter: drop-shadow(0 2px 4px rgba(176, 58, 36, 0.18));
    }
    .pp-slot-name {
      font-family: var(--font-serif);
      font-size: 13px;
      font-weight: 700;
      color: var(--ink-primary);
      line-height: 1.3;
    }
    .pp-slot-date {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 2px 8px;
      border-radius: 99px;
      font-size: 10.5px;
      font-weight: 600;
      color: var(--seal-red);
      background: rgba(176, 58, 36, 0.09);
      line-height: 1.4;
    }
    .pp-slot-todo {
      font-size: 11px;
      color: var(--ink-muted);
      line-height: 1.35;
    }
    .pp-slot-bar {
      width: 82%;
      height: 4px;
      border-radius: 99px;
      background: rgba(27, 24, 22, 0.08);
      overflow: hidden;
    }
    .pp-slot-bar-fill {
      height: 100%;
      border-radius: inherit;
      background: var(--seal-red);
    }

    /* 前后测可视化对比条 */
    .pp-growth-overview {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 14px;
    }
    .pp-kpi {
      padding: 10px 8px;
      border-radius: 10px;
      background: var(--bg-paper);
      border: 1px solid var(--line);
      text-align: center;
    }
    .pp-kpi strong {
      display: block;
      font-family: var(--font-serif);
      font-size: 18px;
      color: var(--seal-red);
      line-height: 1.25;
    }
    .pp-kpi span {
      display: block;
      margin-top: 3px;
      font-size: 11px;
      color: var(--ink-muted);
    }
    .pp-growth-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      list-style: none;
    }
    .pp-growth-card {
      padding: 14px;
      border-radius: 12px;
      border: 1px solid var(--line);
      background: var(--bg-paper);
    }
    .pp-growth-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }
    .pp-growth-top h3 {
      font-size: 15px;
      line-height: 1.35;
    }
    .pp-delta-pill {
      flex-shrink: 0;
      padding: 2px 9px;
      border-radius: 99px;
      font-size: 11.5px;
      font-weight: 700;
      background: var(--seal-red-soft);
      color: var(--seal-red);
      border: 1px solid var(--seal-red-border);
    }
    .pp-delta-pill.flat {
      background: var(--bg-subtle);
      color: var(--ink-secondary);
      border-color: var(--line);
    }
    .pp-delta-pill.pending {
      background: transparent;
      color: var(--ink-muted);
      border: 1px dashed var(--line-strong);
      font-weight: 500;
    }
    .pp-bars {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .pp-bar-row {
      display: grid;
      grid-template-columns: 34px 1fr 44px;
      align-items: center;
      gap: 10px;
      font-size: 12px;
    }
    .pp-bar-label {
      color: var(--ink-secondary);
      font-weight: 600;
    }
    .pp-bar-track {
      position: relative;
      height: 10px;
      border-radius: 99px;
      background: rgba(27, 24, 22, 0.07);
      overflow: hidden;
    }
    .pp-bar-track.is-empty {
      background: transparent;
      border: 1px dashed rgba(27, 24, 22, 0.2);
    }
    .pp-bar-fill {
      height: 100%;
      border-radius: 99px;
      transition: width 0.45s var(--ease-apple);
    }
    .pp-bar-fill.pre {
      background: linear-gradient(90deg, #ABA397, #8A8276);
    }
    .pp-bar-fill.post {
      background: linear-gradient(90deg, #C0513F, var(--seal-red));
    }
    .pp-bar-val {
      text-align: right;
      font-family: var(--font-serif);
      font-weight: 700;
      font-size: 13px;
      color: var(--ink-primary);
    }
    .pp-bar-val.post {
      color: var(--seal-red);
    }
    .pp-bar-val.muted {
      color: var(--ink-muted);
      font-weight: 500;
      font-family: var(--font-sans);
      font-size: 11px;
    }
    .pp-growth-meta {
      margin-top: 10px;
      padding-top: 9px;
      border-top: 1px solid var(--line);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px 12px;
      font-size: 12px;
      color: var(--ink-muted);
    }
    .pp-eff-meter {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: var(--olive-accent);
      font-weight: 600;
    }
    .pp-eff-dots {
      display: inline-flex;
      gap: 3px;
    }
    .pp-eff-dots i {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: rgba(63, 87, 68, 0.2);
      display: inline-block;
    }
    .pp-eff-dots i.on {
      background: var(--olive-accent);
    }
    .pp-note-quote {
      margin-top: 8px;
      padding: 8px 10px;
      border-left: 2.5px solid var(--seal-red-border);
      background: rgba(255, 253, 249, 0.8);
      border-radius: 0 8px 8px 0;
      font-size: 12px;
      color: var(--ink-secondary);
      line-height: 1.65;
    }

    /* 9:16 分享图预览舞台 */
    .pp-share-stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      padding: 16px 12px;
      border-radius: 14px;
      background:
        radial-gradient(circle at 50% 20%, rgba(176, 58, 36, 0.06), transparent 70%),
        var(--bg-paper);
      border: 1px solid var(--line);
    }
    .pp-share-spec {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 10px;
      border-radius: 99px;
      background: var(--bg-card);
      border: 1px solid var(--line);
      font-size: 11px;
      font-weight: 600;
      color: var(--ink-secondary);
    }
    .pp-share-spec b {
      color: var(--seal-red);
    }
    .pp-canvas-frame {
      width: min(100%, 284px);
      aspect-ratio: 9 / 16;
      border-radius: 12px;
      overflow: hidden;
      background: #FAF9F6;
      border: 1px solid var(--line-strong);
      box-shadow: 0 10px 28px rgba(27, 24, 22, 0.12);
    }
    .pp-canvas-frame canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
    .pp-share-hint {
      font-size: 11.5px;
      color: var(--ink-muted);
      text-align: center;
    }

    @media (max-width: 440px) {
      .pp-stamp-grid {
        gap: 6px;
      }
      .pp-stamp-slot {
        padding: 10px 4px;
      }
      .pp-stamp-slot svg {
        width: 72px;
        height: 72px;
      }
      .pp-slot-name {
        font-size: 11.5px;
      }
      .pp-tab {
        font-size: 11px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .pp-leaf.is-flipping {
        animation: none !important;
      }
      .pp-bar-fill,
      .pp-cover-fill,
      .pp-stamp-slot {
        transition: none !important;
      }
    }
  `;
  document.head.appendChild(style);
}

/* ---------- 朱砂印章 SVG ---------- */
let sealUid = 0;
/** 返回独立可序列化的 SVG 字符串；earned=false 时为精致虚线“待盖章”印槽 */
function sealSvg(label, earned, shapeIdx, size = 100) {
  const uid = `seal${(sealUid += 1)}`;
  const chars = [...String(label || '美育').padEnd(4, '·')].slice(0, 4);
  const color = earned ? SEAL_RED : '#B5AA9A';
  const dash = earned ? '' : 'stroke-dasharray="6.5 4.5"';
  const kind = shapeIdx % 3; // 0 方章 · 1 圆章 · 2 圆角长章
  let frame;
  if (kind === 1) {
    frame = `
      <circle cx="50" cy="50" r="44.5" fill="${earned ? 'rgba(176, 58, 36,0.07)' : 'rgba(239,232,220,0.45)'}" stroke="${color}" stroke-width="${earned ? '4.8' : '2.4'}" ${dash}/>
      <circle cx="50" cy="50" r="38" fill="none" stroke="${color}" stroke-width="1.35" opacity="${earned ? '0.82' : '0.45'}"/>`;
  } else {
    const rx = kind === 2 ? 27 : 10;
    frame = `
      <rect x="6" y="6" width="88" height="88" rx="${rx}" fill="${earned ? 'rgba(176, 58, 36,0.07)' : 'rgba(239,232,220,0.45)'}" stroke="${color}" stroke-width="${earned ? '4.8' : '2.4'}" ${dash}/>
      <rect x="13" y="13" width="74" height="74" rx="${Math.max(rx - 6, 4)}" fill="none" stroke="${color}" stroke-width="1.35" opacity="${earned ? '0.82' : '0.45'}"/>`;
  }

  const filter = earned
    ? `<defs><filter id="${uid}" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="2" seed="${shapeIdx + 5}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.1"/></filter></defs>`
    : '';

  const tilt = earned
    ? (kind === 0 ? 'rotate(-4 50 50)' : kind === 1 ? 'rotate(3 50 50)' : 'rotate(-3 50 50)')
    : '';

  const emptyBadge = earned
    ? ''
    : `<rect x="23" y="39" width="54" height="22" rx="11" fill="#FAF9F6" fill-opacity="0.92" stroke="#C9CAD0" stroke-width="1"/>
       <text x="50" y="54" fill="#7E818D" font-family="${SERIF.replace(/'/g, '&apos;')}" font-size="11.5" font-weight="600" text-anchor="middle">待盖章</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${esc(label)}印章${earned ? '（已盖章）' : '（待盖章）'}">
    ${filter}
    <g ${earned ? `filter="url(#${uid})"` : ''} transform="${tilt}">
      ${frame}
      <g fill="${color}" font-family="${SERIF.replace(/'/g, '&apos;')}" font-weight="700" font-size="${earned ? '25' : '23'}" text-anchor="middle" opacity="${earned ? '0.96' : '0.26'}">
        <text x="62" y="44">${esc(chars[0])}</text><text x="62" y="72">${esc(chars[1])}</text>
        <text x="38" y="44">${esc(chars[2])}</text><text x="38" y="72">${esc(chars[3])}</text>
      </g>
    </g>
    ${emptyBadge}
  </svg>`;
}

/* ---------- 数据汇总 ---------- */
function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

function summarize(state) {
  const rows = ROUTES.map((r, i) => {
    const pre = state.preTests?.[r.id];
    const post = state.postTests?.[r.id];
    const eff = state.efficacy?.[r.id]?.scores;
    const total = (r.tasks && r.tasks.length) || 3;
    const done = Math.min(Object.keys(state.completedTasks?.[r.id] || {}).length, total);
    const effAvg = Array.isArray(eff) && eff.length ? eff.reduce((a, b) => a + Number(b || 0), 0) / eff.length : null;
    const preTotal = pre?.total || DEFAULT_TEST_TOTAL;
    const postTotal = post?.total || preTotal || DEFAULT_TEST_TOTAL;
    return {
      route: r,
      shortTitle: shortRouteTitle(r.title),
      index: i,
      stamp: state.stamps?.[r.id] || null,
      pre: pre ? { score: Number(pre.score) || 0, total: preTotal } : null,
      post: post ? { score: Number(post.score) || 0, total: postTotal } : null,
      delta: pre && post ? (Number(post.score) || 0) - (Number(pre.score) || 0) : null,
      effAvg,
      done,
      total,
    };
  });
  const stampCount = rows.filter((x) => x.stamp).length;
  const totalTasks = rows.reduce((acc, x) => acc + x.total, 0);
  const doneTasks = rows.reduce((acc, x) => acc + x.done, 0);
  const deltas = rows.filter((x) => x.delta !== null).map((x) => x.delta);
  const avgDelta = deltas.length ? deltas.reduce((a, b) => a + b, 0) / deltas.length : null;
  const effVals = rows.filter((x) => x.effAvg !== null).map((x) => x.effAvg);
  const overallEff = effVals.length ? effVals.reduce((a, b) => a + b, 0) / effVals.length : null;
  const recId = state.profile?.recommendedRouteId;
  const next =
    rows.find((x) => !x.stamp && x.route.id === recId) || rows.find((x) => !x.stamp) || null;
  return { rows, stampCount, totalTasks, doneTasks, avgDelta, overallEff, next };
}

function growthLine(x) {
  if (x.pre && x.post) {
    const d = x.delta;
    return `「${x.shortTitle}」前测 ${x.pre.score}/${x.pre.total} → 后测 ${x.post.score}/${x.post.total}（${d > 0 ? `+${d}` : d === 0 ? '持平' : d}）`;
  }
  if (x.pre) return `「${x.shortTitle}」前测 ${x.pre.score}/${x.pre.total}，等你完成后测`;
  return null;
}

function buildShareText(state, sum) {
  const tags = state.profile?.tags || [];
  const lines = [
    '【第一场 · 大学生校园美育入门收集册】',
    `我已集到 ${sum.stampCount}/${ROUTES.length} 枚朱砂印章。`,
  ];
  if (tags.length) lines.push(`我的观演特征：${tags.join(' · ')}`);
  sum.rows.forEach((x) => {
    const g = growthLine(x);
    if (g) lines.push(g);
  });
  if (sum.avgDelta !== null) {
    lines.push(`前后测平均变化：${sum.avgDelta > 0 ? '+' : ''}${sum.avgDelta.toFixed(1)} 题`);
  }
  if (sum.next) lines.push(`下一步：去走「${sum.next.shortTitle}」`);
  lines.push('用 15 分钟，第一次听懂一场演出。（观演画像非心理诊断；内容含 AI 辅助草稿，经团队人工审核）');
  return lines.join('\n');
}

/* ---------- 导出工具 ---------- */
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

function renderEffDots(avg) {
  const filled = Math.round(avg);
  return `<span class="pp-eff-dots" aria-hidden="true">${[1, 2, 3, 4, 5]
    .map((n) => `<i class="${n <= filled ? 'on' : ''}"></i>`)
    .join('')}</span>`;
}

/* ---------- 视图 ---------- */
export function renderPassportView(container, navigate) {
  ensurePassportStyles();

  const state = store.getState();
  const sum = summarize(state);
  const tags = state.profile?.tags || [];
  const recRoute = ROUTES.find((r) => r.id === state.profile?.recommendedRouteId);
  const canCopyImage = typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;
  const stampPct = Math.round((sum.stampCount / Math.max(ROUTES.length, 1)) * 100);
  const hasGrowthData = sum.rows.some((x) => x.pre || x.post);

  const stampsHtml = sum.rows
    .map((x) => {
      const taskPct = Math.round((x.done / Math.max(x.total, 1)) * 100);
      return `
      <a class="stamp-cell pp-stamp-slot ${x.stamp ? 'earned' : 'locked'}" href="#route/${esc(x.route.id)}">
        <span class="pp-slot-index">NO.0${x.index + 1}</span>
        ${sealSvg(x.route.stampLabel, Boolean(x.stamp), x.index, 92)}
        <span class="pp-slot-name">${esc(x.shortTitle)}</span>
        ${
          x.stamp
            ? `<span class="pp-slot-date">盖章 ${esc(fmtDate(x.stamp.stampedAt) || '已点亮')}</span>`
            : `<span class="pp-slot-todo">${x.done > 0 ? `进行中 · ${x.done}/${x.total}` : '未盖章 · 去点亮'}</span>
               <span class="pp-slot-bar" aria-hidden="true"><span class="pp-slot-bar-fill" style="width:${taskPct}%"></span></span>`
        }
      </a>`;
    })
    .join('');

  const growthHtml = hasGrowthData
    ? `
      <div class="pp-growth-overview" aria-label="成长总览">
        <div class="pp-kpi">
          <strong>${sum.doneTasks}/${sum.totalTasks}</strong>
          <span>导览任务完成</span>
        </div>
        <div class="pp-kpi">
          <strong>${sum.avgDelta !== null ? `${sum.avgDelta > 0 ? '+' : ''}${sum.avgDelta.toFixed(1)} 题` : '自测中'}</strong>
          <span>前后测平均变化</span>
        </div>
        <div class="pp-kpi">
          <strong>${sum.overallEff !== null ? `${sum.overallEff.toFixed(1)}/5` : '—'}</strong>
          <span>观演自我效能</span>
        </div>
      </div>
      <ul class="pp-growth-list">${sum.rows
        .map((x) => {
          const d = x.delta;
          const prePct = x.pre ? Math.round((x.pre.score / Math.max(x.pre.total, 1)) * 100) : 0;
          const postPct = x.post ? Math.round((x.post.score / Math.max(x.post.total, 1)) * 100) : 0;
          let deltaBadge = '<span class="pp-delta-pill pending">尚未测验</span>';
          if (d !== null) {
            deltaBadge =
              d > 0
                ? `<span class="pp-delta-pill">+${d} 题 进步</span>`
                : d === 0
                  ? '<span class="pp-delta-pill flat">前后持平</span>'
                  : `<span class="pp-delta-pill flat">${d} 题</span>`;
          } else if (x.pre) {
            deltaBadge = '<span class="pp-delta-pill pending">等待后测</span>';
          }
          return `
        <li class="pp-growth-card">
          <div class="pp-growth-top">
            <h3>${esc(x.route.title)}</h3>
            ${deltaBadge}
          </div>
          <div class="pp-bars">
            <div class="pp-bar-row">
              <span class="pp-bar-label">前测</span>
              <div class="pp-bar-track ${x.pre ? '' : 'is-empty'}">
                ${x.pre ? `<div class="pp-bar-fill pre" style="width:${Math.max(prePct, 4)}%"></div>` : ''}
              </div>
              <span class="pp-bar-val ${x.pre ? '' : 'muted'}">${x.pre ? `${x.pre.score}/${x.pre.total}` : '未测'}</span>
            </div>
            <div class="pp-bar-row">
              <span class="pp-bar-label">后测</span>
              <div class="pp-bar-track ${x.post ? '' : 'is-empty'}">
                ${x.post ? `<div class="pp-bar-fill post" style="width:${Math.max(postPct, 4)}%"></div>` : ''}
              </div>
              <span class="pp-bar-val ${x.post ? 'post' : 'muted'}">${x.post ? `${x.post.score}/${x.post.total}` : '未完成'}</span>
            </div>
          </div>
          <div class="pp-growth-meta">
            <span>导览任务 ${x.done}/${x.total}</span>
            ${
              x.effAvg !== null
                ? `<span class="pp-eff-meter">自我效能 ${x.effAvg.toFixed(1)}/5 ${renderEffDots(x.effAvg)}</span>`
                : '<span>完成后测解锁自我效能评估</span>'
            }
          </div>
          ${
            x.stamp?.reflection || x.stamp?.nextWish
              ? `<div class="pp-note-quote">
                  ${x.stamp?.reflection ? `<div><b>我的收获：</b>${esc(x.stamp.reflection)}</div>` : ''}
                  ${x.stamp?.nextWish ? `<div><b>下一步想：</b>${esc(x.stamp.nextWish)}</div>` : ''}
                </div>`
              : ''
          }
        </li>`;
        })
        .join('')}</ul>`
    : `
      <div class="empty-hint">
        <p style="margin-bottom:8px">成长反馈：未测。还没有前后测记录——无数据时如实显示“未测”，不用示范数据冒充成果。完成任意一条路线的前测与后测，这里会生成你的可视化成长对比条。</p>
        <p class="small">（只和自己对比进步，不设排名、不打分竞争。）</p>
        ${
          sum.next
            ? `<button class="btn btn-seal-outline" type="button" id="go-next-growth" style="margin-top:12px;min-height:38px;padding:6px 16px">去走「${esc(sum.next.shortTitle)}」→</button>`
            : ''
        }
      </div>`;

  const shareText = buildShareText(state, sum);

  container.innerHTML = `
    <div class="view pp-booklet">
      <section class="passport-cover pp-cover" aria-labelledby="pp-title">
        <div class="pp-cover-top">
          <span class="kicker">中国 · 校园美育 · 第一场</span>
          <span class="pp-folio-code">NO. FS-${fmtDate(new Date().toISOString()).replace(/\./g, '')}</span>
        </div>
        <h1 id="pp-title">学习收集册</h1>
        <p class="pp-cover-en">CAMPUS ART COLLECTION BOOK</p>
        <div class="pp-cover-meta">
          <span>已集 <b>${sum.stampCount} / ${ROUTES.length}</b> 枚朱砂印章</span>
          <span>已完成 <b>${sum.doneTasks} / ${sum.totalTasks}</b> 项导览</span>
        </div>
        <div class="pp-cover-progress" aria-hidden="true">
          <div class="pp-cover-track"><div class="pp-cover-fill" style="width:${stampPct}%"></div></div>
          <span class="small muted">${stampPct}%</span>
        </div>
        <div class="passport-tags">
          ${
            tags.length
              ? tags.map((t) => `<span class="tag-chip"># ${esc(t)}</span>`).join('')
              : '<button class="btn btn-seal-outline" id="go-quiz" type="button" style="min-height:38px;padding:4px 14px">先做 12 题观演困惑调查</button>'
          }
        </div>
        ${recRoute ? `<p class="small muted" style="margin-top:10px">推荐起点：${esc(recRoute.title)}</p>` : ''}
      </section>

      ${sum.stampCount >= ROUTES.length ? `
      <section class="xiaomo-celebrate is-complete" aria-label="三枚印章集齐庆祝">
        <img class="xiaomo-celebrate-avatar" src="assets/xiaomo-avatar.jpg" alt="小茉" width="300" height="300" />
        <p class="xiaomo-celebrate-text"><strong>小茉</strong>：三枚印章集齐啦！研究 → 转化 → 理解 → 实践，这条链你走通了。这一场的经验，属于你了。<span class="xiaomo-celebrate-notes" aria-hidden="true">♪ ♫ ♪</span></p>
      </section>` : ''}

      <nav class="pp-tabs" role="tablist" aria-label="收集册内容筛选">
        <button class="pp-tab" type="button" role="tab" aria-selected="true" data-page="all">全部</button>
        <button class="pp-tab" type="button" role="tab" aria-selected="false" data-page="stamps">印章</button>
        <button class="pp-tab" type="button" role="tab" aria-selected="false" data-page="growth">成长</button>
        <button class="pp-tab" type="button" role="tab" aria-selected="false" data-page="share">分享</button>
      </nav>

      <div class="pp-pages" id="pp-pages">
        <section class="pp-leaf" data-leaf="stamps" aria-label="收集册印章收集槽">
          <div class="pp-folio-head">
            <h2><span class="pp-folio-num">01</span>朱砂印章收集槽</h2>
            <span class="pp-folio-sub">${sum.stampCount}/${ROUTES.length} 已盖</span>
          </div>
          <div class="pp-stamp-grid">${stampsHtml}</div>
          <p class="small muted" style="margin-top:10px">点击任意印章槽可直接进入对应路径学习，完成全部任务与后测即可落印盖章。</p>
          <div class="pp-connection" style="margin-top:16px;padding:14px;border:1px solid var(--line);border-radius:10px">
            <strong>连接点：研究 → 转化 → 理解 → 实践，一条链走完才算集齐</strong>
            <p class="small" style="margin-top:8px;line-height:1.7">① 研究中西作品本体，② 提炼方法并分层数智化设计，③ 比较鉴赏、认识中国音乐自身的审美特征，④ 艺术表达、网络分享与成长评价。三枚章对应这条链的走通：集齐不是终点，而是你开始传播中国音乐的起点。</p>
            <p class="small" style="margin-top:8px;line-height:1.7"><strong>印章与成长，分开看：</strong>印章表示完成阶段任务；成长摘要表示有证据支持的学习变化。任务完成量不直接等同于美育成效——未测、未完成与零分明确区分，无数据时显示“未测”，不使用虚构的示范数据作为真实成果。</p>
            <p class="small" style="margin-top:8px;line-height:1.7"><strong>我们的路线图：</strong>1.0 先把古典音乐这条路走通，建立审美能力；2.0 把能力迁移到中国音乐——民乐交响化（中国音乐当代表达的一种方式）、山歌号子、钢琴《黄河》；3.0 成为当代中国音乐的诠释者与传播者，站在中国音乐的角度推动高校美育。</p>
            <p class="small" style="margin-top:8px;line-height:1.7"><strong>数据往哪里靠：</strong>通过学习前测、过程性任务、学习后测及艺术实践成果，记录不同专业背景学生在音乐感知、审美鉴赏、文化理解与艺术表达等方面的成长变化，分析数智化美育对不同学生群体的实际作用，为高校分层美育教学、中国音乐文化传播及数字美育资源建设提供实践依据。前后测使用同一能力维度、难度相近的题目，专业与非专业结果分别报告；小规模试用仅作初步反馈。</p>
            <div class="compare-grid" style="margin-top:12px">
              <div class="cg-head">评价维度</div><div class="cg-head">证据与方法</div><div class="cg-head">说明</div>
              <div class="cg-row-label">音乐感知</div><div>听辨旋律、音色、层次等任务正确率</div><div>过程性任务</div>
              <div class="cg-row-label">理解与鉴赏</div><div>作品解释、比较判断及理由</div><div>按明确评分标准评价</div>
              <div class="cg-row-label">文化理解</div><div>结合具体音乐特征解释文化内涵</div><div>避免空泛表态</div>
              <div class="cg-row-label">艺术表达</div><div>导赏、演奏或创编成果</div><div>评价准确性、表达与创意</div>
              <div class="cg-row-label">实践与传播</div><div>实际作品、分享记录、参与意愿</div><div>意愿与行为分别统计</div>
            </div>
            <p class="small muted" style="margin-top:6px">AI辅助创作 · 内容经团队人工审核</p>
          </div>
        </section>


        <section class="pp-leaf" data-leaf="stamps" aria-label="收束调查">
          <div class="pp-folio-head">
            <h2><span class="pp-folio-num">★</span>收束调查（28 题）</h2>
            <span class="pp-folio-sub">${sum.stampCount}/${ROUTES.length} 章</span>
          </div>
          ${sum.stampCount >= ROUTES.length
            ? (loadFinalSurvey()?.submittedAt
              ? `<p class="small" style="line-height:1.7">收束调查已完成 ✓。可查看各量表均分摘要，或重新填写。</p>
                 <button class="btn btn-primary btn-block" type="button" id="go-final-survey" style="margin-top:10px">查看收束调查结果 / 重新填写</button>`
              : `<p class="small" style="line-height:1.7">三枚印章已集齐！最后一步：完成 28 题收束调查。</p>
                 <button class="btn btn-primary btn-block" type="button" id="go-final-survey" style="margin-top:10px">完成收束调查（28题）→</button>`)
            : `<p class="small muted" style="line-height:1.7">🔒 集齐收集册 3/3 枚印章后解锁收束调查（28 题）。你已集齐 ${sum.stampCount}/${ROUTES.length}，完成全部路径并盖章即可开启。</p>`}
        </section>
        <section class="pp-leaf" data-leaf="growth" aria-label="前后测成长摘要">
          <div class="pp-folio-head">
            <h2><span class="pp-folio-num">02</span>前后测成长摘要</h2>
            <span class="pp-folio-sub">只和自己比</span>
          </div>
          ${growthHtml}
        </section>

        <section class="pp-leaf share-wrap" data-leaf="share" aria-label="9:16 成长分享图">
          <div class="pp-folio-head" style="margin-bottom:4px">
            <h2><span class="pp-folio-num">03</span>9:16 成长分享图</h2>
            <span class="pp-folio-sub">${SHARE_CARD_SPEC.width}×${SHARE_CARD_SPEC.height} PNG</span>
          </div>

          <div class="pp-share-stage" id="share-card">
            <span class="pp-share-spec">宣纸海报预览 · <b>${SHARE_CARD_SPEC.aspectRatio}</b> 高清 (${SHARE_CARD_SPEC.width}×${SHARE_CARD_SPEC.height})</span>
            <div class="pp-canvas-frame">
              <canvas id="share-preview-canvas" aria-label="我的校园美育学习收集册 9:16 高清分享图预览"></canvas>
            </div>
            <p class="pp-share-hint">纯本地 Canvas 实时绘制，含朱砂印章、前后测成长与观演笔记，无任何个人隐私信息。</p>
          </div>

          <div class="share-actions">
            <button class="btn btn-primary" type="button" id="save-img">导出 9:16 高清图</button>
            <button class="btn" type="button" id="copy-text">复制分享文案</button>
          </div>
          ${canCopyImage ? '<button class="btn btn-ghost btn-block" type="button" id="copy-img">复制高清图到剪贴板</button>' : ''}
          <div class="toast" id="toast" role="status" aria-live="polite"></div>
          <div id="img-preview"></div>
        </section>
      </div>

      <section class="card" aria-label="匿名评估数据">
        <div class="section-title"><h2>匿名评估数据</h2><small>不含姓名与学号</small></div>
        <p class="small" style="color:var(--ink-secondary);margin-bottom:12px">
          导出的 JSON 与校端同步都只包含可统计的匿名数据（观演标签、受控选项、前后测分数、自我效能与完成情况），<b>不含姓名、学号、设备信息，也不含第 11 题或盖章感悟</b>；也可点击下方按钮手动导出备份。
        </p>
        <button class="btn btn-seal-outline btn-block" type="button" id="export-json">导出匿名评估 JSON</button>
      </section>

      <section class="card compliance" aria-label="合规与AI标注说明">
        <h3>合规与 AI 标注说明</h3>
        <ul>
          <li><b>AI 辅助声明：</b>本作品的开发与部分内容草稿由 AI 辅助生成，均经团队人工审核后发布。</li>
          <li><b>音频版权：</b>示范音频为团队自录、公共领域或合成示意；不含商业录音。</li>
          <li><b>隐私：</b>无登录、无账号，进度保存在本机浏览器（localStorage）；首次进入确认开启匿名同步后，仅上传可统计的匿名评估数据。</li>
          <li><b>非商业：</b>不卖票、不接广告；观演画像仅作听赏路线建议，不是心理诊断。</li>
        </ul>
      </section>

      <button class="btn btn-block" type="button" id="back-routes">去探索路线</button>
      <button class="danger-link" type="button" id="reset-all">清除本机全部数据</button>
    </div>
  `;

  // 实时渲染 9:16 高清预览到预览 Canvas（与导出使用同一份 shareCard.js 生成器）
  const previewCanvas = container.querySelector('#share-preview-canvas');
  if (previewCanvas) {
    try {
      renderPassportShareCanvas({ state, routes: ROUTES, canvas: previewCanvas });
    } catch {
      // 忽略受限环境下的 Canvas 绘制异常
    }
  }

  // 平滑模块筛选（无翻页动画）
  const tabs = Array.from(container.querySelectorAll('.pp-tab'));
  const leaves = Array.from(container.querySelectorAll('.pp-leaf'));

  function setSectionFilter(pageKey) {
    tabs.forEach((t) => {
      t.setAttribute('aria-selected', String(t.dataset.page === pageKey));
    });
    const isAll = pageKey === 'all';
    leaves.forEach((leaf) => {
      leaf.classList.toggle('is-hidden', !(isAll || leaf.dataset.leaf === pageKey));
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => setSectionFilter(tab.dataset.page));
  });

  const toastEl = container.querySelector('#toast');
  let toastTimer = null;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.textContent = ''; }, 3600);
  };

  container.querySelector('#go-quiz')?.addEventListener('click', () => navigate('#quiz'));
  container.querySelector('#back-routes')?.addEventListener('click', () => navigate('#routes'));
  container.querySelector('#go-final-survey')?.addEventListener('click', () => navigate('#final-survey'));
  container.querySelector('#go-next-growth')?.addEventListener('click', () => {
    if (sum.next) navigate(`#route/${sum.next.route.id}`);
  });

  container.querySelector('#copy-text')?.addEventListener('click', async () => {
    toast((await copyText(shareText)) ? '分享文案已复制 ✓' : '复制失败，请长按选择文字手动复制');
  });

  const saveImgBtn = container.querySelector('#save-img');
  saveImgBtn?.addEventListener('click', async () => {
    const prevLabel = saveImgBtn.textContent;
    saveImgBtn.disabled = true;
    saveImgBtn.textContent = '正在绘制 9:16 海报…';
    try {
      const result = await downloadShareCardPng({ state: store.getState(), routes: ROUTES });
      const prev = container.querySelector('#img-preview');
      if (prev && result?.dataUrl) {
        prev.innerHTML = `<p class="small muted" style="margin:6px 0">已生成 ${result.width}×${result.height} 高清图。若手机浏览器未自动保存，请长按下方图片保存。</p><img src="${result.dataUrl}" alt="9:16 校园美育收集册高清分享图" style="width:min(100%,300px);display:block;margin:0 auto;border:1px solid var(--line);border-radius:10px" />`;
      }
      toast(`9:16 高清图已保存 (${result.width}×${result.height}) ✓`);
    } catch {
      toast('图片生成失败，请改用“复制分享文案”');
    } finally {
      saveImgBtn.disabled = false;
      saveImgBtn.textContent = prevLabel;
    }
  });

  container.querySelector('#copy-img')?.addEventListener('click', async () => {
    try {
      // Safari 要求在手势内同步构造 ClipboardItem，这里传入 Promise
      const item = new ClipboardItem({
        'image/png': renderPassportShareBlob({ state: store.getState(), routes: ROUTES }),
      });
      await navigator.clipboard.write([item]);
      toast('9:16 高清图已复制到剪贴板 ✓');
    } catch {
      toast('当前浏览器不支持复制图片，请使用“导出 9:16 高清图”');
    }
  });

  container.querySelector('#export-json')?.addEventListener('click', () => {
    const report = store.exportAnonymousReport();
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `first-show-anonymous-report-${fmtDate(new Date().toISOString()).replace(/\./g, '')}.json`);
    toast('匿名评估 JSON 已导出 ✓');
  });

  container.querySelector('#reset-all')?.addEventListener('click', () => {
    if (window.confirm('确定清除本机上的画像、进度、成绩与印章吗？此操作不可恢复。')) {
      store.resetAll();
      navigate('#home');
    }
  });
}
