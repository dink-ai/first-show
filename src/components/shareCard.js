import { store } from '../state/store.js';
import { ROUTES } from '../data/routes.js';

const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1920;

const PALETTE = {
  paper: '#FAF6F0',
  paperWarm: '#F4EDE2',
  card: '#FFFDF9',
  subtle: '#F2EBE0',
  inkPrimary: '#1F1D1A',
  inkSecondary: '#5A554E',
  inkMuted: '#8A8378',
  sealRed: '#9E3A2B',
  sealRedSoft: 'rgba(158, 58, 43, 0.10)',
  sealRedBorder: 'rgba(158, 58, 43, 0.32)',
  olive: '#4E5D4B',
  oliveSoft: 'rgba(78, 93, 75, 0.10)',
  line: '#E5DCD0',
  lineStrong: '#D3C7B7',
};

const FONT_SERIF = '"Songti SC", "Noto Serif SC", "STSong", "Source Han Serif SC", Georgia, serif';
const FONT_SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

const SEAL_ROTATIONS = [-0.11, 0.08, -0.06];

function formatDate(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) return formatDate();
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

function formatCompactDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth, maxLines = 4) {
  const normalized = String(text || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return [];

  const chars = Array.from(normalized);
  const lines = [];
  let current = '';

  for (let i = 0; i < chars.length; i += 1) {
    const candidate = current + chars[i];
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = chars[i];
      if (lines.length === maxLines - 1) {
        const rest = chars.slice(i).join('');
        let truncated = rest;
        while (truncated.length > 1 && ctx.measureText(`${truncated}…`).width > maxWidth) {
          truncated = truncated.slice(0, -1);
        }
        lines.push(truncated.length < rest.length ? `${truncated}…` : truncated);
        return lines;
      }
    } else {
      current = candidate;
    }
  }

  if (current) lines.push(current);
  return lines;
}

function drawPaperTexture(ctx, width, height) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#FCF9F4');
  grad.addColorStop(0.5, PALETTE.paper);
  grad.addColorStop(1, '#F5EFE5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle deterministic rice-paper fibers (no Math.random so output is clean & reproducible)
  ctx.save();
  let seed = 202609;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 420; i += 1) {
    const x = nextRand() * width;
    const y = nextRand() * height;
    const len = 8 + nextRand() * 28;
    const angle = nextRand() * Math.PI;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(158, 58, 43, 0.025)' : 'rgba(138, 131, 120, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Soft warm vignette accents
  const topGlow = ctx.createRadialGradient(width * 0.85, 160, 20, width * 0.85, 160, 380);
  topGlow.addColorStop(0, 'rgba(158, 58, 43, 0.06)');
  topGlow.addColorStop(1, 'rgba(158, 58, 43, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, width, 600);
  ctx.restore();
}

function drawEditorialFrame(ctx, width, height) {
  ctx.save();
  // Outer editorial border
  ctx.strokeStyle = PALETTE.lineStrong;
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // Inner fine border
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(54, 54, width - 108, height - 108);

  // Four subtle vermilion corner marks
  const markLen = 22;
  const inset = 42;
  ctx.strokeStyle = PALETTE.sealRed;
  ctx.lineWidth = 3;
  const corners = [
    [inset, inset, 1, 1],
    [width - inset, inset, -1, 1],
    [inset, height - inset, 1, -1],
    [width - inset, height - inset, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * markLen, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * markLen);
    ctx.stroke();
  });
  ctx.restore();
}

function drawCinnabarSeal(ctx, cx, cy, radius, label, stamped, angle = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  if (stamped) {
    // Translucent vermilion wash
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(158, 58, 43, 0.09)';
    ctx.fill();

    // Outer thick ring
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.sealRed;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Inner delicate ring
    ctx.beginPath();
    ctx.arc(0, 0, radius - 10, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(158, 58, 43, 0.78)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Seal lettering (2x2 traditional grid for 4-char labels, or centered)
    ctx.fillStyle = PALETTE.sealRed;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = Array.from(String(label || '已盖章').trim());
    if (chars.length === 4) {
      ctx.font = `700 32px ${FONT_SERIF}`;
      // Right-to-left vertical reading order or classic balanced 2x2 grid
      ctx.fillText(chars[0], -20, -20);
      ctx.fillText(chars[1], 20, -20);
      ctx.fillText(chars[2], -20, 20);
      ctx.fillText(chars[3], 20, 20);
    } else {
      ctx.font = `700 28px ${FONT_SERIF}`;
      ctx.fillText(chars.slice(0, 4).join(''), 0, 0);
    }

    // Subtle vintage ink texture speckles over seal
    ctx.fillStyle = PALETTE.card;
    for (let i = 0; i < 18; i += 1) {
      const a = (i * 1.93) % (Math.PI * 2);
      const r = ((i * 37) % Math.max(10, radius - 8));
      ctx.globalAlpha = 0.25;
      ctx.fillRect(Math.cos(a) * r, Math.sin(a) * r, 3, 2);
    }
    ctx.globalAlpha = 1;
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(242, 235, 224, 0.55)';
    ctx.fill();

    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.lineStrong;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `600 24px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('待盖章', 0, -6);

    ctx.font = `500 18px ${FONT_SANS}`;
    ctx.fillStyle = '#A8A095';
    ctx.fillText(String(label || '').slice(0, 4), 0, 24);
  }

  ctx.restore();
}

function drawSquareCornerSeal(ctx, x, y, size, text) {
  ctx.save();
  drawRoundedRect(ctx, x, y, size, size, 8);
  ctx.fillStyle = PALETTE.sealRed;
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 253, 249, 0.55)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x + 5, y + 5, size - 10, size - 10, 4);
  ctx.stroke();

  const chars = Array.from(String(text || '第一场'));
  ctx.fillStyle = '#FFFDF9';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (chars.length === 2) {
    ctx.font = `700 ${Math.round(size * 0.34)}px ${FONT_SERIF}`;
    ctx.fillText(chars[0], x + size / 2, y + size * 0.34);
    ctx.fillText(chars[1], x + size / 2, y + size * 0.68);
  } else {
    ctx.font = `700 ${Math.round(size * 0.42)}px ${FONT_SERIF}`;
    ctx.fillText(chars[0] || '印', x + size / 2, y + size / 2 + 1);
  }
  ctx.restore();
}

function summarizeEvidence(state, routes) {
  const completedTaskCount = Object.values(state.completedTasks || {}).reduce(
    (sum, taskMap) => sum + Object.keys(taskMap || {}).length,
    0,
  );
  const stampedIds = Object.keys(state.stamps || {});
  const totalRoutes = Math.max(routes.length, 3);

  // Compute average pre -> post delta if any route has both
  const pairedDeltas = [];
  const efficacyValues = [];

  routes.forEach((route) => {
    const pre = state.preTests?.[route.id];
    const post = state.postTests?.[route.id];
    if (pre && post && typeof pre.score === 'number' && typeof post.score === 'number') {
      pairedDeltas.push({ pre: pre.score, post: post.score, total: post.total || pre.total || 5 });
    }
    const eff = state.efficacy?.[route.id]?.scores;
    if (Array.isArray(eff) && eff.length) {
      eff.forEach((n) => {
        if (typeof n === 'number' && !Number.isNaN(n)) efficacyValues.push(n);
      });
    }
  });

  const avgEfficacy = efficacyValues.length
    ? (efficacyValues.reduce((a, b) => a + b, 0) / efficacyValues.length).toFixed(1)
    : null;

  let latestReflection = '';
  let latestWish = '';
  let latestTimestamp = '';

  stampedIds.forEach((id) => {
    const item = state.stamps[id];
    if (!item) return;
    if (!latestTimestamp || (item.stampedAt && item.stampedAt > latestTimestamp)) {
      latestTimestamp = item.stampedAt || latestTimestamp;
      if (item.reflection) latestReflection = item.reflection;
      if (item.nextWish) latestWish = item.nextWish;
    }
  });

  return {
    completedTaskCount,
    stampedCount: stampedIds.length,
    totalRoutes,
    pairedDeltas,
    avgEfficacy,
    latestReflection,
    latestWish,
  };
}

/**
 * Render a 9:16 (1080x1920) rice-paper & cinnabar-seal growth passport share card onto an HTML5 Canvas.
 * @param {object} [options]
 * @param {object} [options.state] - Passport state (defaults to store.getState())
 * @param {Array}  [options.routes] - Route definitions (defaults to ROUTES)
 * @param {string} [options.holderLabel] - Optional display label (anonymous by default, e.g. "校园听众")
 * @param {string} [options.campusLabel] - Optional campus name
 * @param {string} [options.dateText] - Optional date override
 * @param {HTMLCanvasElement} [options.canvas] - Optional existing canvas to draw onto
 * @returns {HTMLCanvasElement}
 */
export function renderPassportShareCanvas(options = {}) {
  if (typeof document === 'undefined' && !options.canvas) {
    throw new Error('renderPassportShareCanvas requires a browser DOM or a provided canvas instance.');
  }

  const state = options.state || store.getState();
  const routes = Array.isArray(options.routes) && options.routes.length ? options.routes : ROUTES;
  const canvas = options.canvas || document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to acquire 2D rendering context for share card.');
  }

  const evidence = summarizeEvidence(state, routes);
  const dateText = options.dateText || formatDate();
  const holderLabel = options.holderLabel || '我的校园美育护照';
  const campusLabel = options.campusLabel || 'FIRST SHOW · 大学生校园美育入门计划';

  // 1. Paper backdrop & editorial double frame
  drawPaperTexture(ctx, CARD_WIDTH, CARD_HEIGHT);
  drawEditorialFrame(ctx, CARD_WIDTH, CARD_HEIGHT);

  const marginX = 96;
  const contentW = CARD_WIDTH - marginX * 2;

  // 2. Editorial Masthead
  ctx.save();
  ctx.fillStyle = PALETTE.sealRed;
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText(campusLabel, marginX, 122);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `500 22px ${FONT_SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(`签发 · ${dateText}`, CARD_WIDTH - marginX, 122);

  // Header divider
  ctx.strokeStyle = PALETTE.lineStrong;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(marginX, 146);
  ctx.lineTo(CARD_WIDTH - marginX, 146);
  ctx.stroke();

  // Main Title + Small Square Seal
  ctx.fillStyle = PALETTE.inkPrimary;
  ctx.font = `700 84px ${FONT_SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText('第一场', marginX, 252);

  drawSquareCornerSeal(ctx, marginX + 276, 184, 72, '美育');

  ctx.fillStyle = PALETTE.inkSecondary;
  ctx.font = `500 30px ${FONT_SERIF}`;
  ctx.fillText('用 15 分钟，第一次听懂一场演出', marginX, 316);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `400 22px ${FONT_SANS}`;
  ctx.fillText(`测 · 路 · 学 · 练 · 证  ｜  ${holderLabel}`, marginX, 358);
  ctx.restore();

  // 3. Profile & Interest Tags Card
  const profileY = 406;
  const profileH = 264;
  ctx.save();
  drawRoundedRect(ctx, marginX, profileY, contentW, profileH, 24);
  ctx.fillStyle = PALETTE.card;
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.sealRed;
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('01 · 我的美育兴趣画像', marginX + 36, profileY + 52);

  const recommendedRoute = routes.find((r) => r.id === state.profile?.recommendedRouteId);
  if (recommendedRoute) {
    ctx.fillStyle = PALETTE.olive;
    ctx.font = `600 22px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(`推荐起点：${recommendedRoute.title}`, marginX + contentW - 36, profileY + 52);
  }

  const tags = Array.isArray(state.profile?.tags) && state.profile.tags.length
    ? state.profile.tags.slice(0, 3)
    : ['好奇听众', '15分钟入门', '期待第一场'];

  let tagX = marginX + 36;
  const tagY = profileY + 94;
  tags.forEach((tag) => {
    const label = `# ${String(tag).replace(/^#\s*/, '')}`;
    ctx.font = `600 28px ${FONT_SERIF}`;
    const textW = ctx.measureText(label).width;
    const pillW = Math.min(contentW - 72, textW + 48);
    const pillH = 62;

    if (tagX + pillW > marginX + contentW - 24) return;

    drawRoundedRect(ctx, tagX, tagY, pillW, pillH, 31);
    ctx.fillStyle = PALETTE.sealRedSoft;
    ctx.fill();
    ctx.strokeStyle = PALETTE.sealRedBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = PALETTE.sealRed;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, tagX + 24, tagY + pillH / 2 + 1);
    tagX += pillW + 18;
  });

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.inkSecondary;
  ctx.font = `400 24px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  const profileFoot = state.profile?.tags?.length
    ? '不做专业门槛评判，也不做心理诊断——只帮你找到最顺耳的入场方式。'
    : '完成首页 8 题兴趣画像，即可生成你的专属 3 个听赏标签与校园路线推荐。';
  const profileFootLines = wrapText(ctx, profileFoot, contentW - 72, 2);
  profileFootLines.forEach((line, idx) => {
    ctx.fillText(line, marginX + 36, profileY + 202 + idx * 34);
  });
  ctx.restore();

  // 4. Stamp Collection Grid (3 Campus Routes)
  const stampSectionY = 708;
  const stampSectionH = 446;
  ctx.save();
  drawRoundedRect(ctx, marginX, stampSectionY, contentW, stampSectionH, 24);
  ctx.fillStyle = PALETTE.card;
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.sealRed;
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('02 · 校园美育护照印章', marginX + 36, stampSectionY + 52);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `500 22px ${FONT_SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(
    `已点亮 ${evidence.stampedCount} / ${evidence.totalRoutes} 枚印章`,
    marginX + contentW - 36,
    stampSectionY + 52,
  );

  const displayRoutes = routes.slice(0, 3);
  const colW = (contentW - 72) / 3;
  displayRoutes.forEach((route, idx) => {
    const colCenterX = marginX + 36 + colW * idx + colW / 2;
    const sealCenterY = stampSectionY + 190;
    const stampRecord = state.stamps?.[route.id];
    const isStamped = Boolean(stampRecord);

    drawCinnabarSeal(
      ctx,
      colCenterX,
      sealCenterY,
      82,
      route.stampLabel || '已听懂',
      isStamped,
      SEAL_ROTATIONS[idx % SEAL_ROTATIONS.length],
    );

    // Route title below seal
    ctx.fillStyle = isStamped ? PALETTE.inkPrimary : PALETTE.inkSecondary;
    ctx.font = `700 24px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    const titleLines = wrapText(ctx, route.title, colW - 18, 2);
    titleLines.forEach((line, lineIdx) => {
      ctx.fillText(line, colCenterX, stampSectionY + 322 + lineIdx * 32);
    });

    // Status or date
    const doneTasks = Object.keys(state.completedTasks?.[route.id] || {}).length;
    const totalTasks = Array.isArray(route.tasks) ? route.tasks.length : 0;
    let statusText = '等待开启';
    if (isStamped) {
      statusText = `盖章 ${formatDate(stampRecord.stampedAt)}`;
    } else if (doneTasks > 0) {
      statusText = totalTasks > 0 ? `已完成 ${doneTasks}/${totalTasks} 任务` : `已完成 ${doneTasks} 任务`;
    }
    ctx.fillStyle = isStamped ? PALETTE.sealRed : PALETTE.inkMuted;
    ctx.font = `500 20px ${FONT_SANS}`;
    ctx.fillText(statusText, colCenterX, stampSectionY + 402);
  });
  ctx.restore();

  // 5. Growth Evidence Strip (Non-competitive, self-referenced)
  const statsY = 1192;
  const statsH = 190;
  ctx.save();
  drawRoundedRect(ctx, marginX, statsY, contentW, statsH, 24);
  ctx.fillStyle = PALETTE.subtle;
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 2;
  ctx.stroke();

  const metrics = [
    {
      label: '完成导览任务',
      value: `${evidence.completedTaskCount} 项`,
      sub: '短音频 + 无压力微测验',
    },
    {
      label: '前测 → 后测收获',
      value: evidence.pairedDeltas.length
        ? `${evidence.pairedDeltas[0].pre}/${evidence.pairedDeltas[0].total} → ${evidence.pairedDeltas[0].post}/${evidence.pairedDeltas[0].total}`
        : '随时自测',
      sub: '只和自己对比，不设排名',
    },
    {
      label: '观演自我效能',
      value: evidence.avgEfficacy ? `${evidence.avgEfficacy} / 5.0` : '迈出第一步',
      sub: '“敢走进剧场”的底气',
    },
  ];

  const metricW = contentW / 3;
  metrics.forEach((m, idx) => {
    const cx = marginX + metricW * idx + metricW / 2;
    if (idx > 0) {
      ctx.strokeStyle = PALETTE.lineStrong;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(marginX + metricW * idx, statsY + 34);
      ctx.lineTo(marginX + metricW * idx, statsY + statsH - 34);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `500 21px ${FONT_SANS}`;
    ctx.fillText(m.label, cx, statsY + 56);

    ctx.fillStyle = idx === 0 ? PALETTE.sealRed : PALETTE.inkPrimary;
    ctx.font = `700 34px ${FONT_SERIF}`;
    ctx.fillText(m.value, cx, statsY + 112);

    ctx.fillStyle = PALETTE.inkSecondary;
    ctx.font = `400 18px ${FONT_SANS}`;
    ctx.fillText(m.sub, cx, statsY + 154);
  });
  ctx.restore();

  // 6. Reflection & Next Concert Wish Card
  const noteY = 1420;
  const noteH = 264;
  ctx.save();
  drawRoundedRect(ctx, marginX, noteY, contentW, noteH, 24);
  ctx.fillStyle = PALETTE.card;
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Decorative left vermilion bar
  drawRoundedRect(ctx, marginX + 28, noteY + 34, 6, noteH - 68, 3);
  ctx.fillStyle = PALETTE.sealRed;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.sealRed;
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.fillText('03 · 我的第一场观演笔记与下一步', marginX + 54, noteY + 56);

  const reflectionText = evidence.latestReflection
    ? `“${evidence.latestReflection}”`
    : '“原来不用先背熟乐理名词，只要带着几个听赏线索，就能在现场听见属于自己的感动。”';
  ctx.fillStyle = PALETTE.inkPrimary;
  ctx.font = `500 28px ${FONT_SERIF}`;
  const noteLines = wrapText(ctx, reflectionText, contentW - 96, 3);
  noteLines.forEach((line, idx) => {
    ctx.fillText(line, marginX + 54, noteY + 110 + idx * 42);
  });

  const wishText = evidence.latestWish
    ? `下一步想去：${evidence.latestWish}`
    : '下一步想去：约一位室友，走进学校音乐厅听一场现场演出';
  ctx.fillStyle = PALETTE.olive;
  ctx.font = `600 23px ${FONT_SANS}`;
  const wishLines = wrapText(ctx, wishText, contentW - 96, 1);
  if (wishLines[0]) {
    ctx.fillText(wishLines[0], marginX + 54, noteY + 234);
  }
  ctx.restore();

  // 7. Footer Colophon & Compliance Redlines
  ctx.save();
  ctx.strokeStyle = PALETTE.lineStrong;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(marginX, 1738);
  ctx.lineTo(CARD_WIDTH - marginX, 1738);
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkSecondary;
  ctx.font = `600 23px ${FONT_SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText('第一场 · 大学生校园美育入门护照', marginX, 1788);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `400 20px ${FONT_SANS}`;
  ctx.fillText('非商业 · 育人优先 · 无登录 · 纯本地浏览器生成与保存', marginX, 1826);

  drawSquareCornerSeal(ctx, CARD_WIDTH - marginX - 66, 1762, 66, '第一场');
  ctx.restore();

  return canvas;
}

/**
 * Generate a PNG data URL (9:16, 1080x1920) of the current passport card.
 * @param {object} [options]
 * @returns {string}
 */
export function generateShareCardDataUrl(options = {}) {
  const canvas = renderPassportShareCanvas(options);
  return canvas.toDataURL('image/png');
}

/**
 * Render and trigger a PNG download of the 9:16 growth passport share card.
 * @param {object} [options]
 * @returns {Promise<{ filename: string, dataUrl: string, width: number, height: number }>}
 */
export async function downloadShareCardPng(options = {}) {
  const canvas = renderPassportShareCanvas(options);
  const filename = options.filename || `第一场-校园美育护照-${formatCompactDate()}.png`;
  const dataUrl = canvas.toDataURL('image/png');

  if (typeof document !== 'undefined') {
    const triggerDownload = (href) => {
      const link = document.createElement('a');
      link.href = href;
      link.download = filename;
      link.rel = 'noopener';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => link.remove(), 120);
    };

    if (typeof canvas.toBlob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob) {
        const objectUrl = URL.createObjectURL(blob);
        triggerDownload(objectUrl);
        setTimeout(() => URL.revokeObjectURL(objectUrl), 5000);
        return { filename, dataUrl, width: canvas.width, height: canvas.height };
      }
    }

    triggerDownload(dataUrl);
  }

  return { filename, dataUrl, width: canvas.width, height: canvas.height };
}

/**
 * Create a self-contained download button element for embedding in passport views.
 * @param {object} [options]
 * @param {string} [options.label]
 * @param {Function} [options.onGenerated]
 * @returns {HTMLButtonElement}
 */
export function createShareCardButton(options = {}) {
  if (typeof document === 'undefined') {
    throw new Error('createShareCardButton requires a browser DOM environment.');
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = options.className || 'btn btn-primary';
  const defaultLabel = options.label || '生成 9:16 护照分享图 (PNG)';
  button.textContent = defaultLabel;

  button.addEventListener('click', async () => {
    button.disabled = true;
    button.textContent = '正在绘制宣纸护照…';
    try {
      const result = await downloadShareCardPng(options);
      button.textContent = '已保存分享图 PNG ✓';
      if (typeof options.onGenerated === 'function') {
        options.onGenerated(result);
      }
      setTimeout(() => {
        button.textContent = defaultLabel;
        button.disabled = false;
      }, 2000);
    } catch (err) {
      button.textContent = '生成失败，请重试';
      button.disabled = false;
      if (typeof options.onError === 'function') {
        options.onError(err);
      }
    }
  });

  return button;
}

export const SHARE_CARD_SPEC = Object.freeze({
  width: CARD_WIDTH,
  height: CARD_HEIGHT,
  aspectRatio: '9:16',
  mimeType: 'image/png',
});
