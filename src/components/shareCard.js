import { store } from '../state/store.js';
import { ROUTES } from '../data/routes.js';

const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1920;

const PALETTE = {
  paper: '#FAF9F6',
  paperWarm: '#F4EDE2',
  card: '#FAF9F6',
  subtle: '#F3ECE1',
  recessed: '#EDECE6',
  inkPrimary: '#1B1816',
  inkSecondary: '#4D4742',
  inkMuted: '#7E818D',
  sealRed: '#B03A24',
  sealRedDeep: '#842D20',
  sealRedSoft: 'rgba(176, 58, 36, 0.09)',
  sealRedBorder: 'rgba(176, 58, 36, 0.34)',
  olive: '#3F5744',
  oliveSoft: 'rgba(63, 87, 68, 0.10)',
  line: '#DCDBD4',
  lineStrong: '#C9CAD0',
};

const FONT_SERIF = '"Songti SC", "Noto Serif SC", "STSong", "Source Han Serif SC", Georgia, serif';
const FONT_SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

const SEAL_ROTATIONS = [-0.08, 0.06, -0.05];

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

function shortRouteTitle(title) {
  const raw = String(title || '').trim();
  const idx = raw.indexOf('——');
  return idx > 0 ? raw.slice(0, idx) : raw;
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
  grad.addColorStop(0, '#FDFBF6');
  grad.addColorStop(0.5, PALETTE.paper);
  grad.addColorStop(1, '#F3EBDF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle passport-book spine shadow along left margin
  const spineGrad = ctx.createLinearGradient(0, 0, 74, 0);
  spineGrad.addColorStop(0, 'rgba(27, 24, 22, 0.055)');
  spineGrad.addColorStop(0.45, 'rgba(27, 24, 22, 0.015)');
  spineGrad.addColorStop(1, 'rgba(27, 24, 22, 0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(0, 0, 74, height);

  // Deterministic rice-paper fibers (no Math.random so output is clean & reproducible)
  ctx.save();
  let seed = 202609;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 460; i += 1) {
    const x = nextRand() * width;
    const y = nextRand() * height;
    const len = 8 + nextRand() * 28;
    const angle = nextRand() * Math.PI;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(176, 58, 36, 0.024)' : 'rgba(138, 131, 120, 0.042)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Soft warm vignette accents
  const topGlow = ctx.createRadialGradient(width * 0.86, 170, 20, width * 0.86, 170, 420);
  topGlow.addColorStop(0, 'rgba(176, 58, 36, 0.065)');
  topGlow.addColorStop(1, 'rgba(176, 58, 36, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, width, 620);

  const bottomGlow = ctx.createRadialGradient(width * 0.14, height - 180, 20, width * 0.14, height - 180, 380);
  bottomGlow.addColorStop(0, 'rgba(63, 87, 68, 0.04)');
  bottomGlow.addColorStop(1, 'rgba(63, 87, 68, 0)');
  ctx.fillStyle = bottomGlow;
  ctx.fillRect(0, height - 620, width, 620);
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

  // Four vermilion corner registration marks
  const markLen = 26;
  const inset = 42;
  ctx.strokeStyle = PALETTE.sealRed;
  ctx.lineWidth = 3.2;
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

function traceSealShape(ctx, shapeKind, radius) {
  if (shapeKind === 1) {
    // 圆章
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.closePath();
  } else if (shapeKind === 2) {
    // 圆角长章 (pill-square)
    drawRoundedRect(ctx, -radius * 0.94, -radius * 0.94, radius * 1.88, radius * 1.88, radius * 0.56);
  } else {
    // 方章
    drawRoundedRect(ctx, -radius * 0.92, -radius * 0.92, radius * 1.84, radius * 1.84, 16);
  }
}

function drawCinnabarSeal(ctx, cx, cy, radius, label, stamped, angle = 0, shapeKind = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(stamped ? angle : 0);

  const chars = Array.from(String(label || '已听懂').trim());

  if (stamped) {
    // Soft cinnabar ink halo
    const halo = ctx.createRadialGradient(0, 0, radius * 0.4, 0, 0, radius * 1.16);
    halo.addColorStop(0, 'rgba(176, 58, 36, 0.11)');
    halo.addColorStop(0.85, 'rgba(176, 58, 36, 0.04)');
    halo.addColorStop(1, 'rgba(176, 58, 36, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.16, 0, Math.PI * 2);
    ctx.fill();

    // Translucent vermilion wash
    traceSealShape(ctx, shapeKind, radius);
    ctx.fillStyle = 'rgba(176, 58, 36, 0.08)';
    ctx.fill();

    // Outer thick cinnabar ring
    traceSealShape(ctx, shapeKind, radius);
    ctx.strokeStyle = PALETTE.sealRed;
    ctx.lineWidth = 5.5;
    ctx.stroke();

    // Inner delicate ring
    traceSealShape(ctx, shapeKind, radius - 10);
    ctx.strokeStyle = 'rgba(176, 58, 36, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Traditional vertical right-to-left 2x2 seal engraving for 4-char labels
    ctx.fillStyle = PALETTE.sealRed;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (chars.length >= 4) {
      ctx.font = `700 35px ${FONT_SERIF}`;
      ctx.fillText(chars[0], 22, -21);
      ctx.fillText(chars[1], 22, 23);
      ctx.fillText(chars[2], -22, -21);
      ctx.fillText(chars[3], -22, 23);
    } else {
      ctx.font = `700 28px ${FONT_SERIF}`;
      ctx.fillText(chars.slice(0, 4).join(''), 0, 1);
    }

    // Deterministic vintage paper-grain ink speckles for warm stamped texture
    ctx.fillStyle = PALETTE.card;
    for (let i = 0; i < 28; i += 1) {
      const a = (i * 2.17 + shapeKind * 0.9) % (Math.PI * 2);
      const r = ((i * 29 + 11) % Math.max(14, radius - 4));
      ctx.globalAlpha = i % 2 === 0 ? 0.28 : 0.18;
      ctx.fillRect(Math.cos(a) * r, Math.sin(a) * r, 3.2, 2.2);
    }
    ctx.globalAlpha = 1;
  } else {
    // Exquisite recessed dashed stamp slot
    traceSealShape(ctx, shapeKind, radius);
    ctx.fillStyle = 'rgba(239, 232, 220, 0.52)';
    ctx.fill();

    ctx.setLineDash([9, 7]);
    traceSealShape(ctx, shapeKind, radius);
    ctx.strokeStyle = '#C6B9A6';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.setLineDash([]);

    traceSealShape(ctx, shapeKind, radius - 10);
    ctx.strokeStyle = 'rgba(198, 185, 166, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Faint ghost impression of the seal title
    ctx.fillStyle = 'rgba(138, 131, 120, 0.24)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (chars.length >= 4) {
      ctx.font = `700 30px ${FONT_SERIF}`;
      ctx.fillText(chars[0], 20, -19);
      ctx.fillText(chars[1], 20, 20);
      ctx.fillText(chars[2], -20, -19);
      ctx.fillText(chars[3], -20, 20);
    }

    // Center "待盖章" pill badge
    drawRoundedRect(ctx, -48, -17, 96, 34, 17);
    ctx.fillStyle = 'rgba(255, 253, 249, 0.92)';
    ctx.fill();
    ctx.strokeStyle = '#D5C9B8';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `600 19px ${FONT_SERIF}`;
    ctx.fillText('待盖章', 0, 1);
  }

  ctx.restore();
}

function drawSquareCornerSeal(ctx, x, y, size, text) {
  ctx.save();
  drawRoundedRect(ctx, x, y, size, size, 8);
  ctx.fillStyle = PALETTE.sealRed;
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 253, 249, 0.58)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x + 5, y + 5, size - 10, size - 10, 4);
  ctx.stroke();

  const chars = Array.from(String(text || '第一场'));
  ctx.fillStyle = '#FAF9F6';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (chars.length === 2) {
    ctx.font = `700 ${Math.round(size * 0.34)}px ${FONT_SERIF}`;
    ctx.fillText(chars[0], x + size / 2, y + size * 0.34);
    ctx.fillText(chars[1], x + size / 2, y + size * 0.68);
  } else if (chars.length === 3) {
    ctx.font = `700 ${Math.round(size * 0.25)}px ${FONT_SERIF}`;
    ctx.fillText(chars[0], x + size * 0.68, y + size * 0.34);
    ctx.fillText(chars[1], x + size * 0.68, y + size * 0.68);
    ctx.fillText(chars[2], x + size * 0.32, y + size * 0.52);
  } else {
    ctx.font = `700 ${Math.round(size * 0.42)}px ${FONT_SERIF}`;
    ctx.fillText(chars[0] || '印', x + size / 2, y + size / 2 + 1);
  }
  ctx.restore();
}

function summarizeEvidence(state, routes) {
  const totalTaskSlots = routes.reduce(
    (sum, r) => sum + (Array.isArray(r.tasks) && r.tasks.length ? r.tasks.length : 3),
    0,
  );
  const completedTaskCount = Object.values(state.completedTasks || {}).reduce(
    (sum, taskMap) => sum + Object.keys(taskMap || {}).length,
    0,
  );
  const stampedIds = Object.keys(state.stamps || {});
  const totalRoutes = Math.max(routes.length, 3);

  const routeGrowth = [];
  const pairedDeltas = [];
  const efficacyValues = [];

  routes.forEach((route) => {
    const pre = state.preTests?.[route.id];
    const post = state.postTests?.[route.id];
    const preTotal = pre?.total || 5;
    const postTotal = post?.total || preTotal || 5;

    if (pre || post) {
      routeGrowth.push({
        id: route.id,
        title: shortRouteTitle(route.title),
        pre: pre ? Number(pre.score) || 0 : null,
        post: post ? Number(post.score) || 0 : null,
        total: postTotal,
        delta: pre && post ? (Number(post.score) || 0) - (Number(pre.score) || 0) : null,
      });
    }

    if (pre && post && typeof pre.score === 'number' && typeof post.score === 'number') {
      pairedDeltas.push({
        pre: pre.score,
        post: post.score,
        total: postTotal,
        delta: post.score - pre.score,
      });
    }

    const eff = state.efficacy?.[route.id]?.scores;
    if (Array.isArray(eff) && eff.length) {
      eff.forEach((n) => {
        if (typeof n === 'number' && !Number.isNaN(n)) efficacyValues.push(n);
      });
    }
  });

  const avgDelta = pairedDeltas.length
    ? pairedDeltas.reduce((acc, item) => acc + item.delta, 0) / pairedDeltas.length
    : null;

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

  const recId = state.profile?.recommendedRouteId;
  const nextRoute =
    routes.find((r) => !state.stamps?.[r.id] && r.id === recId)
    || routes.find((r) => !state.stamps?.[r.id])
    || null;

  return {
    completedTaskCount,
    totalTaskSlots,
    stampedCount: stampedIds.length,
    totalRoutes,
    routeGrowth,
    pairedDeltas,
    avgDelta,
    avgEfficacy,
    latestReflection,
    latestWish,
    nextRoute,
  };
}

/**
 * Render a 9:16 (1080x1920) rice-paper & cinnabar-seal growth passport share card onto an HTML5 Canvas.
 * @param {object} [options]
 * @param {object} [options.state] - Passport state (defaults to store.getState())
 * @param {Array}  [options.routes] - Route definitions (defaults to ROUTES)
 * @param {string} [options.holderLabel] - Optional display label (anonymous by default)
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
  const holderLabel = options.holderLabel || '我的校园美育学习收集册';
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
  ctx.fillText(campusLabel, marginX, 120);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `500 21px ${FONT_SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(`签发 · ${dateText}`, CARD_WIDTH - marginX, 120);

  // Header divider
  ctx.strokeStyle = PALETTE.lineStrong;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(marginX, 144);
  ctx.lineTo(CARD_WIDTH - marginX, 144);
  ctx.stroke();

  // Main Title + Small Square Seal
  ctx.fillStyle = PALETTE.inkPrimary;
  ctx.font = `700 84px ${FONT_SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText('第一场', marginX, 248);

  drawSquareCornerSeal(ctx, marginX + 276, 180, 72, '美育');

  // Subtle right-side passport stamp progress badge
  const badgeW = 216;
  const badgeH = 52;
  const badgeX = CARD_WIDTH - marginX - badgeW;
  const badgeY = 190;
  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 26);
  ctx.fillStyle = PALETTE.sealRedSoft;
  ctx.fill();
  ctx.strokeStyle = PALETTE.sealRedBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.sealRed;
  ctx.font = `700 22px ${FONT_SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`印章 ${evidence.stampedCount} / ${evidence.totalRoutes} 枚`, badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);
  ctx.textBaseline = 'alphabetic';

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkSecondary;
  ctx.font = `500 30px ${FONT_SERIF}`;
  ctx.fillText('用 15 分钟，第一次听懂一场演出', marginX, 312);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `400 22px ${FONT_SANS}`;
  ctx.fillText(`测 · 路 · 学 · 练 · 证  ｜  ${holderLabel}`, marginX, 354);
  ctx.restore();

  // 3. Section 01 · Profile & Interest Tags Card
  const profileY = 392;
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
  ctx.fillText('01 · 我的观演画像特征', marginX + 36, profileY + 52);

  const recommendedRoute = routes.find((r) => r.id === state.profile?.recommendedRouteId);
  if (recommendedRoute) {
    ctx.fillStyle = PALETTE.olive;
    ctx.font = `600 21px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(`推荐起点：${shortRouteTitle(recommendedRoute.title)}`, marginX + contentW - 36, profileY + 52);
  }

  const tags = Array.isArray(state.profile?.tags) && state.profile.tags.length
    ? state.profile.tags.slice(0, 3)
    : ['好奇听众', '15分钟入门', '期待第一场'];

  // Dynamically size pills so all 3 tags always fit on one clean horizontal row
  const availTagW = contentW - 72;
  const tagGap = 16;
  let tagFontSize = 27;
  let pillPadX = 24;
  const computeTotalTagW = (fs, pad) => {
    ctx.font = `600 ${fs}px ${FONT_SERIF}`;
    return tags.reduce((acc, tag, i) => {
      const label = `# ${String(tag).replace(/^#\s*/, '')}`;
      return acc + ctx.measureText(label).width + pad * 2 + (i > 0 ? tagGap : 0);
    }, 0);
  };
  while (computeTotalTagW(tagFontSize, pillPadX) > availTagW && tagFontSize > 20) {
    tagFontSize -= 1;
    pillPadX = Math.max(16, pillPadX - 1);
  }

  let tagX = marginX + 36;
  const tagY = profileY + 90;
  const pillH = 62;
  tags.forEach((tag) => {
    const label = `# ${String(tag).replace(/^#\s*/, '')}`;
    ctx.font = `600 ${tagFontSize}px ${FONT_SERIF}`;
    const textW = ctx.measureText(label).width;
    const pillW = Math.min(availTagW, textW + pillPadX * 2);

    drawRoundedRect(ctx, tagX, tagY, pillW, pillH, 31);
    ctx.fillStyle = PALETTE.sealRedSoft;
    ctx.fill();
    ctx.strokeStyle = PALETTE.sealRedBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = PALETTE.sealRed;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, tagX + pillW / 2, tagY + pillH / 2 + 1);
    tagX += pillW + tagGap;
  });

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.inkSecondary;
  ctx.font = `400 23px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  const profileFoot = state.profile?.tags?.length
    ? '不做专业门槛评判，也不做心理诊断——只帮你找到最顺耳的入场方式。'
    : '完成 12 题观演困惑调查，即可生成你的专属 3 个观演特征与路径推荐。';
  const profileFootLines = wrapText(ctx, profileFoot, contentW - 72, 2);
  profileFootLines.forEach((line, idx) => {
    ctx.fillText(line, marginX + 36, profileY + 198 + idx * 34);
  });
  ctx.restore();

  // 4. Section 02 · Stamp Collection Grid (3 Campus Routes)
  const stampSectionY = 684;
  const stampSectionH = 456;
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
  ctx.fillText('02 · 朱砂印章收集槽', marginX + 36, stampSectionY + 52);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `500 21px ${FONT_SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(
    `已点亮 ${evidence.stampedCount} / ${evidence.totalRoutes} 枚印章`,
    marginX + contentW - 36,
    stampSectionY + 52,
  );

  const displayRoutes = routes.slice(0, 3);
  const slotGap = 20;
  const slotInnerW = (contentW - 72 - slotGap * 2) / 3;
  displayRoutes.forEach((route, idx) => {
    const slotX = marginX + 36 + idx * (slotInnerW + slotGap);
    const slotY = stampSectionY + 80;
    const slotH = 344;
    const colCenterX = slotX + slotInnerW / 2;
    const sealCenterY = slotY + 114;
    const stampRecord = state.stamps?.[route.id];
    const isStamped = Boolean(stampRecord);

    // Subtle slot card background
    drawRoundedRect(ctx, slotX, slotY, slotInnerW, slotH, 18);
    if (isStamped) {
      ctx.fillStyle = 'rgba(176, 58, 36, 0.045)';
      ctx.fill();
      ctx.strokeStyle = PALETTE.sealRedBorder;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else {
      ctx.fillStyle = PALETTE.paper;
      ctx.fill();
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = PALETTE.lineStrong;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    drawCinnabarSeal(
      ctx,
      colCenterX,
      sealCenterY,
      78,
      route.stampLabel || '已听懂',
      isStamped,
      SEAL_ROTATIONS[idx % SEAL_ROTATIONS.length],
      idx % 3,
    );

    // Short route title below seal
    ctx.fillStyle = isStamped ? PALETTE.inkPrimary : PALETTE.inkSecondary;
    ctx.font = `700 25px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    const titleLines = wrapText(ctx, shortRouteTitle(route.title), slotInnerW - 24, 2);
    titleLines.forEach((line, lineIdx) => {
      ctx.fillText(line, colCenterX, slotY + 242 + lineIdx * 32);
    });

    // Status or date pill
    const doneTasks = Object.keys(state.completedTasks?.[route.id] || {}).length;
    const totalTasks = Array.isArray(route.tasks) && route.tasks.length ? route.tasks.length : 3;
    let statusText = '等待开启';
    if (isStamped) {
      statusText = `盖章 ${formatDate(stampRecord.stampedAt)}`;
    } else if (doneTasks > 0) {
      statusText = `进度 ${doneTasks} / ${totalTasks} 任务`;
    }

    ctx.fillStyle = isStamped ? PALETTE.sealRed : PALETTE.inkMuted;
    ctx.font = `600 19px ${FONT_SANS}`;
    ctx.fillText(statusText, colCenterX, slotY + 314);
  });
  ctx.restore();

  // 5. Section 03 · Growth Evidence & Pre/Post Comparison Bars
  const statsY = 1168;
  const statsH = 254;
  ctx.save();
  drawRoundedRect(ctx, marginX, statsY, contentW, statsH, 24);
  ctx.fillStyle = PALETTE.subtle;
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = PALETTE.sealRed;
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.fillText('03 · 前后测成长摘要', marginX + 36, statsY + 46);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `500 20px ${FONT_SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText('只和自己对比 · 不设排名', marginX + contentW - 36, statsY + 46);

  if (evidence.routeGrowth.length > 0) {
    // Left half: compact KPIs; Right half: visual pre/post comparison bars
    const leftW = 310;
    const sepX = marginX + 36 + leftW;

    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `500 20px ${FONT_SANS}`;
    ctx.fillText('完成导览任务', marginX + 36, statsY + 96);
    ctx.fillStyle = PALETTE.sealRed;
    ctx.font = `700 34px ${FONT_SERIF}`;
    ctx.fillText(`${evidence.completedTaskCount} / ${evidence.totalTaskSlots} 项`, marginX + 36, statsY + 138);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = `500 20px ${FONT_SANS}`;
    ctx.fillText('观演自我效能', marginX + 36, statsY + 184);
    ctx.fillStyle = PALETTE.inkPrimary;
    ctx.font = `700 30px ${FONT_SERIF}`;
    ctx.fillText(
      evidence.avgEfficacy ? `${evidence.avgEfficacy} / 5.0` : '迈出第一步',
      marginX + 36,
      statsY + 224,
    );

    // Vertical divider
    ctx.strokeStyle = PALETTE.lineStrong;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sepX, statsY + 72);
    ctx.lineTo(sepX, statsY + statsH - 26);
    ctx.stroke();

    // Right side: up to 3 route pre->post comparison bars
    const barsX = sepX + 30;
    const barsW = marginX + contentW - 36 - barsX;
    const visibleGrowth = evidence.routeGrowth.slice(0, 3);
    const rowStep = visibleGrowth.length === 1 ? 76 : visibleGrowth.length === 2 ? 78 : 56;
    const startBarY = statsY + (visibleGrowth.length === 1 ? 104 : visibleGrowth.length === 2 ? 84 : 78);

    visibleGrowth.forEach((g, idx) => {
      const ry = startBarY + idx * rowStep;
      const trackW = barsW - 148;
      const trackX = barsX;

      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.inkPrimary;
      ctx.font = `600 20px ${FONT_SERIF}`;
      ctx.fillText(g.title, trackX, ry + 14);

      const deltaLabel = g.delta !== null
        ? (g.delta > 0 ? `+${g.delta} 题` : g.delta === 0 ? '持平' : `${g.delta} 题`)
        : '前测已记';
      ctx.textAlign = 'right';
      ctx.fillStyle = g.delta !== null && g.delta > 0 ? PALETTE.sealRed : PALETTE.inkMuted;
      ctx.font = `700 19px ${FONT_SANS}`;
      ctx.fillText(
        `${g.pre !== null ? g.pre : '—'}→${g.post !== null ? g.post : '—'}/${g.total} (${deltaLabel})`,
        marginX + contentW - 36,
        ry + 14,
      );

      // Dual bar tracks (Pre above, Post below)
      const preRatio = g.pre !== null ? Math.max(0, Math.min(1, g.pre / g.total)) : 0;
      const postRatio = g.post !== null ? Math.max(0, Math.min(1, g.post / g.total)) : 0;

      // Pre track
      drawRoundedRect(ctx, trackX, ry + 24, trackW + 148, 8, 4);
      ctx.fillStyle = 'rgba(138, 131, 120, 0.18)';
      ctx.fill();
      if (preRatio > 0) {
        drawRoundedRect(ctx, trackX, ry + 24, Math.max(12, (trackW + 148) * preRatio), 8, 4);
        ctx.fillStyle = '#8C8F9A';
        ctx.fill();
      }

      // Post track
      drawRoundedRect(ctx, trackX, ry + 36, trackW + 148, 10, 5);
      ctx.fillStyle = 'rgba(176, 58, 36, 0.14)';
      ctx.fill();
      if (postRatio > 0) {
        drawRoundedRect(ctx, trackX, ry + 36, Math.max(14, (trackW + 148) * postRatio), 10, 5);
        ctx.fillStyle = PALETTE.sealRed;
        ctx.fill();
      }
    });
  } else {
    // 3-column metrics strip when no pre/post tests yet
    const metrics = [
      {
        label: '完成导览任务',
        value: `${evidence.completedTaskCount} / ${evidence.totalTaskSlots}`,
        sub: '轻导览 + 无压力微测验',
      },
      {
        label: '前测 → 后测收获',
        value: '随时自测',
        sub: '完成路线解锁成长对比',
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
        ctx.moveTo(marginX + metricW * idx, statsY + 78);
        ctx.lineTo(marginX + metricW * idx, statsY + statsH - 32);
        ctx.stroke();
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = `500 21px ${FONT_SANS}`;
      ctx.fillText(m.label, cx, statsY + 106);

      ctx.fillStyle = idx === 0 ? PALETTE.sealRed : PALETTE.inkPrimary;
      ctx.font = `700 34px ${FONT_SERIF}`;
      ctx.fillText(m.value, cx, statsY + 162);

      ctx.fillStyle = PALETTE.inkSecondary;
      ctx.font = `400 18px ${FONT_SANS}`;
      ctx.fillText(m.sub, cx, statsY + 206);
    });
  }
  ctx.restore();

  // 6. Section 04 · Reflection & Next Concert Wish Card
  const noteY = 1450;
  const noteH = 246;
  ctx.save();
  drawRoundedRect(ctx, marginX, noteY, contentW, noteH, 24);
  ctx.fillStyle = PALETTE.card;
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Decorative left vermilion bar
  drawRoundedRect(ctx, marginX + 28, noteY + 32, 6, noteH - 64, 3);
  ctx.fillStyle = PALETTE.sealRed;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.sealRed;
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.fillText('04 · 我的第一场观演笔记与下一步', marginX + 54, noteY + 52);

  const reflectionText = evidence.latestReflection
    ? `“${evidence.latestReflection}”`
    : '“原来不用先背熟乐理名词，只要带着几个听赏线索，就能在现场听见属于自己的感动。”';
  ctx.fillStyle = PALETTE.inkPrimary;
  ctx.font = `500 27px ${FONT_SERIF}`;
  const noteLines = wrapText(ctx, reflectionText, contentW - 96, 3);
  noteLines.forEach((line, idx) => {
    ctx.fillText(line, marginX + 54, noteY + 102 + idx * 40);
  });

  const wishText = evidence.latestWish
    ? `下一步想去：${evidence.latestWish}`
    : evidence.nextRoute
      ? `下一步路线：去走「${shortRouteTitle(evidence.nextRoute.title)}」`
      : '下一步想去：约一位室友，走进学校音乐厅听一场现场演出';
  ctx.fillStyle = PALETTE.olive;
  ctx.font = `600 22px ${FONT_SANS}`;
  const wishLines = wrapText(ctx, wishText, contentW - 96, 1);
  if (wishLines[0]) {
    ctx.fillText(wishLines[0], marginX + 54, noteY + 216);
  }
  ctx.restore();

  // 7. Footer Colophon & Compliance Redlines
  ctx.save();
  ctx.strokeStyle = PALETTE.lineStrong;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(marginX, 1742);
  ctx.lineTo(CARD_WIDTH - marginX, 1742);
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkSecondary;
  ctx.font = `600 23px ${FONT_SERIF}`;
  ctx.textAlign = 'left';
  ctx.fillText('第一场 · 大学生校园美育入门收集册', marginX, 1788);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = `400 19px ${FONT_SANS}`;
  ctx.fillText('非商业 · 无登录匿名记录 · 内容含 AI 辅助草稿（经团队人工审核）', marginX, 1824);

  drawSquareCornerSeal(ctx, CARD_WIDTH - marginX - 66, 1762, 66, '第一场');
  ctx.restore();

  return canvas;
}

/**
 * Render a 9:16 (1080x1920) PNG Blob from the passport share canvas.
 * @param {object} [options]
 * @returns {Promise<Blob>}
 */
export async function renderPassportShareBlob(options = {}) {
  const canvas = renderPassportShareCanvas(options);
  if (typeof canvas.toBlob === 'function') {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (blob) return blob;
  }
  const dataUrl = canvas.toDataURL('image/png');
  const res = await fetch(dataUrl);
  return res.blob();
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
  const filename = options.filename || `第一场-校园美育收集册-${formatCompactDate()}.png`;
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
  const defaultLabel = options.label || '生成 9:16 收集册分享图 (PNG)';
  button.textContent = defaultLabel;

  button.addEventListener('click', async () => {
    button.disabled = true;
    button.textContent = '正在绘制宣纸收集册…';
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
