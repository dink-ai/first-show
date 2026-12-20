/* Owned by Claude (feat-ui-passport) */
import { ROUTES } from '../data/routes.js';
import { store } from '../state/store.js';

const SERIF = "'Songti SC','Noto Serif SC','STSong',Georgia,serif";
const SEAL_RED = '#9E3A2B';
const DEFAULT_TEST_TOTAL = 5;

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- 朱砂印章 SVG ---------- */
let sealUid = 0;
/** 返回独立可序列化的 SVG 字符串；earned=false 时为浅灰虚线“待盖章”态 */
function sealSvg(label, earned, shapeIdx, size = 100) {
  const uid = `seal${(sealUid += 1)}`;
  const chars = [...String(label || '美育').padEnd(4, '·')].slice(0, 4);
  const color = earned ? SEAL_RED : '#B8AE9F';
  const dash = earned ? '' : 'stroke-dasharray="7 5"';
  const kind = shapeIdx % 3; // 0 方章 · 1 圆章 · 2 圆角长章
  let frame;
  if (kind === 1) {
    frame = `
      <circle cx="50" cy="50" r="45" fill="${earned ? 'rgba(158,58,43,0.05)' : 'none'}" stroke="${color}" stroke-width="5" ${dash}/>
      <circle cx="50" cy="50" r="38.5" fill="none" stroke="${color}" stroke-width="1.4" ${earned ? '' : 'opacity="0.6"'}/>`;
  } else {
    const rx = kind === 2 ? 28 : 9;
    frame = `
      <rect x="5" y="5" width="90" height="90" rx="${rx}" fill="${earned ? 'rgba(158,58,43,0.05)' : 'none'}" stroke="${color}" stroke-width="5" ${dash}/>
      <rect x="12" y="12" width="76" height="76" rx="${Math.max(rx - 6, 4)}" fill="none" stroke="${color}" stroke-width="1.4" ${earned ? '' : 'opacity="0.6"'}/>`;
  }
  const filter = earned
    ? `<defs><filter id="${uid}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${shapeIdx + 3}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter></defs>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="${esc(label)}印章${earned ? '（已盖章）' : '（待盖章）'}">
    ${filter}
    <g ${earned ? `filter="url(#${uid})"` : ''} transform="${kind === 2 ? 'rotate(-4 50 50)' : kind === 0 ? 'rotate(3 50 50)' : ''}">
      ${frame}
      <g fill="${color}" font-family="${SERIF.replace(/'/g, '&apos;')}" font-weight="700" font-size="29" text-anchor="middle" ${earned ? '' : 'opacity="0.55"'}>
        <text x="65" y="46">${esc(chars[0])}</text><text x="65" y="78">${esc(chars[1])}</text>
        <text x="35" y="46">${esc(chars[2])}</text><text x="35" y="78">${esc(chars[3])}</text>
      </g>
    </g>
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
    const postTotal = post?.total || DEFAULT_TEST_TOTAL;
    return {
      route: r,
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
  const deltas = rows.filter((x) => x.delta !== null).map((x) => x.delta);
  const avgDelta = deltas.length ? deltas.reduce((a, b) => a + b, 0) / deltas.length : null;
  const recId = state.profile?.recommendedRouteId;
  const next =
    rows.find((x) => !x.stamp && x.route.id === recId) || rows.find((x) => !x.stamp) || null;
  return { rows, stampCount, avgDelta, next };
}

function growthLine(x) {
  if (x.pre && x.post) {
    const d = x.delta;
    return `「${x.route.title}」前测 ${x.pre.score}/${x.pre.total} → 后测 ${x.post.score}/${x.post.total}（${d > 0 ? `+${d}` : d === 0 ? '持平' : d}）`;
  }
  if (x.pre) return `「${x.route.title}」前测 ${x.pre.score}/${x.pre.total}，等你完成后测`;
  return null;
}

function buildShareText(state, sum) {
  const tags = state.profile?.tags || [];
  const lines = [
    '【第一场 · 大学生校园美育入门护照】',
    `我已集到 ${sum.stampCount}/${ROUTES.length} 枚朱砂印章。`,
  ];
  if (tags.length) lines.push(`我的兴趣标签：${tags.join(' · ')}`);
  sum.rows.forEach((x) => {
    const g = growthLine(x);
    if (g) lines.push(g);
  });
  if (sum.avgDelta !== null) {
    lines.push(`前后测平均变化：${sum.avgDelta > 0 ? '+' : ''}${sum.avgDelta.toFixed(1)} 题`);
  }
  if (sum.next) lines.push(`下一步：去走「${sum.next.route.title}」`);
  lines.push('用 15 分钟，第一次听懂一场演出。（兴趣画像非心理诊断；内容含 AI 辅助草稿，经团队人工审核）');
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

function loadSealImage(svg) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

function wrapLines(ctx, text, maxWidth) {
  const out = [];
  let line = '';
  for (const ch of String(text)) {
    if (ch === '\n') { out.push(line); line = ''; continue; }
    if (ctx.measureText(line + ch).width > maxWidth && line) {
      out.push(line);
      line = ch;
    } else {
      line += ch;
    }
  }
  if (line) out.push(line);
  return out;
}

async function renderShareCanvas(state, sum) {
  const W = 750;
  const PAD = 56;
  const maxW = W - PAD * 2;
  const probe = document.createElement('canvas').getContext('2d');

  // 先预估高度：用探针 ctx 走一遍布局
  const tags = state.profile?.tags || [];
  const growth = sum.rows.map(growthLine).filter(Boolean);
  const items = [];
  probe.font = `400 24px ${SERIF}`;
  if (growth.length) growth.forEach((g) => items.push(...wrapLines(probe, g, maxW)));
  else items.push('完成路线的前后测后，这里会显示你的成长变化。');
  if (sum.avgDelta !== null) items.push(`平均变化：${sum.avgDelta > 0 ? '+' : ''}${sum.avgDelta.toFixed(1)} 题`);
  const nextLines = sum.next ? wrapLines(probe, `下一步：去走「${sum.next.route.title}」`, maxW) : ['下一步：回到路线页，挑一条先走。'];
  const foot = '兴趣画像非心理诊断 · 无登录匿名记录（支持自愿匿名同步）· 非商业。内容含 AI 辅助草稿，均经团队人工审核；音频为自录/公共领域/合成示意。';
  probe.font = `400 17px ${SERIF}`;
  const footLines = wrapLines(probe, foot, maxW);

  const H = 150 + 70 + 120 + 40 + 230 + 60 + items.length * 38 + 30 + nextLines.length * 38 + 50 + footLines.length * 26 + 50;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = SEAL_RED;
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, W - 32, H - 32);
  ctx.strokeStyle = 'rgba(158,58,43,0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(26, 26, W - 52, H - 52);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = SEAL_RED;
  ctx.font = `700 20px ${SERIF}`;
  ctx.fillText('FIRST SHOW · 第一场', PAD, 80);
  ctx.fillStyle = '#1F1D1A';
  ctx.font = `700 46px ${SERIF}`;
  ctx.fillText('我的校园美育学习护照', PAD, 142);
  ctx.fillStyle = '#8A8378';
  ctx.font = `400 20px ${SERIF}`;
  ctx.fillText(`${fmtDate(new Date().toISOString())}　已集 ${sum.stampCount}/${ROUTES.length} 枚印章`, PAD, 178);

  // 兴趣标签
  let y = 200;
  ctx.font = `700 24px ${SERIF}`;
  let x = PAD;
  const tagList = tags.length ? tags : ['尚未生成兴趣画像'];
  tagList.forEach((t) => {
    const w = ctx.measureText(t).width + 36;
    ctx.fillStyle = 'rgba(158,58,43,0.10)';
    ctx.fillRect(x, y, w, 44);
    ctx.strokeStyle = 'rgba(158,58,43,0.4)';
    ctx.strokeRect(x, y, w, 44);
    ctx.fillStyle = SEAL_RED;
    ctx.fillText(t, x + 18, y + 31);
    x += w + 12;
  });

  // 印章
  y += 44 + 36;
  const imgs = await Promise.all(sum.rows.map((r) => loadSealImage(sealSvg(r.route.stampLabel, Boolean(r.stamp), r.index, 200))));
  const slot = maxW / 3;
  sum.rows.forEach((r, i) => {
    const cx = PAD + slot * i + slot / 2;
    if (imgs[i]) ctx.drawImage(imgs[i], cx - 80, y, 160, 160);
    ctx.fillStyle = r.stamp ? SEAL_RED : '#8A8378';
    ctx.font = `700 20px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText(r.stamp ? '已盖章' : '待盖章', cx, y + 192);
    ctx.textAlign = 'left';
  });
  y += 230;

  // 成长摘要
  ctx.strokeStyle = '#E5DCD0';
  ctx.beginPath();
  ctx.moveTo(PAD, y);
  ctx.lineTo(W - PAD, y);
  ctx.stroke();
  y += 40;
  ctx.fillStyle = '#1F1D1A';
  ctx.font = `700 26px ${SERIF}`;
  ctx.fillText('成长小结', PAD, y);
  y += 20;
  ctx.fillStyle = '#5A554E';
  ctx.font = `400 24px ${SERIF}`;
  items.forEach((line) => {
    y += 38;
    ctx.fillText(line, PAD, y);
  });
  y += 30;
  ctx.fillStyle = SEAL_RED;
  ctx.font = `700 24px ${SERIF}`;
  nextLines.forEach((line) => {
    y += 38;
    ctx.fillText(line, PAD, y);
  });

  y += 50;
  ctx.fillStyle = '#8A8378';
  ctx.font = `400 17px ${SERIF}`;
  footLines.forEach((line) => {
    y += 26;
    ctx.fillText(line, PAD, y);
  });
  return canvas;
}

function canvasToBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}

/* ---------- 视图 ---------- */
export function renderPassportView(container, navigate) {
  const state = store.getState();
  const sum = summarize(state);
  const tags = state.profile?.tags || [];
  const recRoute = ROUTES.find((r) => r.id === state.profile?.recommendedRouteId);
  const canCopyImage = typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;

  const stampsHtml = sum.rows
    .map(
      (x) => `
      <a class="stamp-cell ${x.stamp ? 'earned' : 'locked'}" href="#route/${esc(x.route.id)}">
        ${sealSvg(x.route.stampLabel, Boolean(x.stamp), x.index)}
        <span class="s-name">${esc(x.route.title)}</span>
        <span class="s-state">${x.stamp ? `已盖章 · ${esc(fmtDate(x.stamp.stampedAt))}` : `待盖章 · ${x.done}/${x.total}`}</span>
      </a>`
    )
    .join('');

  const growthHtml = sum.rows.some((x) => x.pre || x.post)
    ? `<ul class="growth-list">${sum.rows
        .map((x) => {
          const d = x.delta;
          return `
        <li class="growth-item">
          <h3>${esc(x.route.title)}</h3>
          <div class="growth-row">
            <span>前测</span>
            <span class="score-pill">${x.pre ? `<b>${x.pre.score}</b>/${x.pre.total}` : '<b>—</b>'}</span>
            <span aria-hidden="true">→</span>
            <span>后测</span>
            <span class="score-pill post">${x.post ? `<b>${x.post.score}</b>/${x.post.total}` : '<b>—</b>'}</span>
            ${d === null ? '' : `<span class="delta ${d === 0 ? 'flat' : ''}">${d > 0 ? `+${d}` : d === 0 ? '持平' : d}</span>`}
          </div>
          <div class="growth-foot">
            ${x.effAvg !== null ? `自我效能均值 ${x.effAvg.toFixed(1)} / 5 · ` : ''}任务完成 ${x.done}/${x.total}
            ${x.stamp?.reflection ? `<br />我的收获：${esc(x.stamp.reflection)}` : ''}
            ${x.stamp?.nextWish ? `<br />下一步想：${esc(x.stamp.nextWish)}` : ''}
          </div>
        </li>`;
        })
        .join('')}</ul>`
    : `<div class="empty-hint">还没有前后测记录。完成一条路线的前测与后测，这里会显示你的成长变化。<br />（只看自己的进步，没有排名。）</div>`;

  const shareText = buildShareText(state, sum);
  const growthShareLines = sum.rows.map(growthLine).filter(Boolean);

  container.innerHTML = `
    <div class="view">
      <section class="passport-cover" aria-labelledby="pp-title">
        <span class="kicker">LEARNING PASSPORT</span>
        <h1 id="pp-title">我的校园美育学习护照</h1>
        <p>已集 <b style="color:var(--seal-red)">${sum.stampCount}/${ROUTES.length}</b> 枚朱砂印章 · 支持本机保存与自愿匿名同步</p>
        <div class="passport-tags">
          ${
            tags.length
              ? tags.map((t) => `<span class="tag-chip">${esc(t)}</span>`).join('')
              : '<button class="btn btn-seal-outline" id="go-quiz" type="button" style="min-height:36px;padding:4px 14px">先做 8 题兴趣画像</button>'
          }
        </div>
        ${recRoute ? `<p class="small muted" style="margin-top:10px">推荐起点：${esc(recRoute.title)}</p>` : ''}
      </section>

      <section class="card" aria-label="护照印章">
        <div class="section-title"><h2>护照印章</h2><small>STAMPS</small></div>
        <div class="stamp-grid">${stampsHtml}</div>
      </section>

      <section class="card" aria-label="成长摘要">
        <div class="section-title"><h2>前后测成长摘要</h2><small>GROWTH</small></div>
        ${growthHtml}
      </section>

      <section class="card share-wrap" aria-label="成长分享卡">
        <div class="section-title" style="margin-bottom:0"><h2>成长分享卡</h2><small>SHARE</small></div>
        <div class="share-card" id="share-card">
          <div class="sc-brand">FIRST SHOW · 第一场</div>
          <h3>我的校园美育学习护照</h3>
          <div class="sc-line">
            ${tags.length ? `<div>兴趣标签：<b>${tags.map(esc).join(' · ')}</b></div>` : '<div>兴趣标签：尚未生成</div>'}
            <div>已集印章：<b>${sum.stampCount}/${ROUTES.length}</b></div>
            ${growthShareLines.map((g) => `<div>${esc(g)}</div>`).join('')}
            ${sum.avgDelta !== null ? `<div>平均变化：<b>${sum.avgDelta > 0 ? '+' : ''}${sum.avgDelta.toFixed(1)} 题</b></div>` : ''}
            <div>${sum.next ? `下一步：去走「${esc(sum.next.route.title)}」` : '三枚印章已集齐，去听一场真正的演出吧！'}</div>
          </div>
          <div class="sc-stamps">${sum.rows.map((x) => sealSvg(x.route.stampLabel, Boolean(x.stamp), x.index)).join('')}</div>
          <div class="sc-foot">兴趣画像非心理诊断 · 无登录匿名记录 · 内容含 AI 辅助草稿，经团队人工审核</div>
        </div>
        <div class="share-actions">
          <button class="btn btn-primary" type="button" id="copy-text">复制分享文案</button>
          <button class="btn" type="button" id="save-img">导出图片 PNG</button>
        </div>
        ${canCopyImage ? '<button class="btn btn-ghost btn-block" type="button" id="copy-img">复制图片到剪贴板</button>' : ''}
        <div class="toast" id="toast" role="status" aria-live="polite"></div>
        <div id="img-preview"></div>
      </section>

      <section class="card" aria-label="匿名评估数据">
        <div class="section-title"><h2>匿名评估数据</h2><small>ANONYMOUS</small></div>
        <p class="small" style="color:var(--ink-secondary);margin-bottom:12px">
          导出的 JSON 与校端同步都只包含可统计的匿名数据（兴趣标签、受控选项、前后测分数、自我效能与完成情况），<b>不含姓名、学号、设备信息，也不含第 11 题或盖章感悟</b>。可在侧边栏开启「自愿匿名同步」自动发送，也可点击下方按钮手动导出。
        </p>
        <button class="btn btn-seal-outline btn-block" type="button" id="export-json">导出匿名评估 JSON</button>
      </section>

      <section class="card compliance" aria-label="合规与AI标注说明">
        <h3>合规与 AI 标注说明</h3>
        <ul>
          <li><b>AI 辅助声明：</b>本作品的开发与部分内容草稿由 AI 辅助生成，均经团队人工审核后发布。</li>
          <li><b>音频版权：</b>示范音频为团队自录、公共领域或合成示意；不含商业录音。</li>
          <li><b>隐私：</b>无登录、无账号，进度默认保存在本机浏览器（localStorage）；是否同步匿名数据由你在侧边栏自主选择。</li>
          <li><b>非商业：</b>不卖票、不接广告；兴趣画像仅作听赏路线建议，不是心理诊断。</li>
        </ul>
      </section>

      <button class="btn btn-block" type="button" id="back-routes">去探索路线</button>
      <button class="danger-link" type="button" id="reset-all">清除本机全部数据</button>
    </div>
  `;

  const toastEl = container.querySelector('#toast');
  let toastTimer = null;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.textContent = ''; }, 3500);
  };

  container.querySelector('#go-quiz')?.addEventListener('click', () => navigate('#quiz'));
  container.querySelector('#back-routes')?.addEventListener('click', () => navigate('#routes'));

  container.querySelector('#copy-text')?.addEventListener('click', async () => {
    toast((await copyText(shareText)) ? '分享文案已复制 ✓' : '复制失败，请长按选择文字手动复制');
  });

  async function makePng() {
    const canvas = await renderShareCanvas(store.getState(), sum);
    return canvasToBlob(canvas);
  }

  container.querySelector('#save-img')?.addEventListener('click', async () => {
    try {
      const blob = await makePng();
      if (!blob) throw new Error('empty');
      downloadBlob(blob, 'first-show-passport-card.png');
      const prev = container.querySelector('#img-preview');
      if (prev) {
        const url = URL.createObjectURL(blob);
        prev.innerHTML = `<p class="small muted" style="margin:6px 0">若浏览器未自动保存，请长按下方图片保存。</p><img src="${url}" alt="成长分享卡预览" style="width:100%;border:1px solid var(--line);border-radius:8px" />`;
      }
      toast('图片已生成 ✓');
    } catch {
      toast('图片生成失败，请改用“复制分享文案”');
    }
  });

  container.querySelector('#copy-img')?.addEventListener('click', async () => {
    try {
      // Safari 要求在手势内同步构造 ClipboardItem，这里传入 Promise
      const item = new ClipboardItem({ 'image/png': makePng() });
      await navigator.clipboard.write([item]);
      toast('图片已复制 ✓');
    } catch {
      toast('当前浏览器不支持复制图片，请使用“导出图片 PNG”');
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
