/**
 * 《第一场》轻量 Web 3D 渲染模块
 * 参考 GitHub 开源思路：Three.js 3D 投影舞台 + Atropos.js 视差微倾 + Interactive-Book 3D 实体翻页
 * 零外部 CDN 依赖，纯原生 ESM + Canvas 2D 3D投影矩阵 + CSS3D，保障校园网与手机微信 60fps 秒开。
 */

const STAGE_SECTIONS = [
  {
    id: 'conductor',
    label: '指挥台',
    en: 'Conductor',
    color: '#D45742',
    glow: 'rgba(212, 87, 66, 0.45)',
    tip: '位于舞台正中前方，用手势和呼吸统一全团速度、力度与声部进入时机。',
    rInner: 0,
    rOuter: 0.42,
    aStart: -Math.PI,
    aEnd: Math.PI,
    y: 0.14,
    seats: [[0, 0.18, 0]],
  },
  {
    id: 'strings',
    label: '弦乐声部',
    en: 'Strings',
    color: '#D99B52',
    glow: 'rgba(217, 155, 82, 0.4)',
    tip: '坐在舞台最前排半圆（小提琴、中提琴、大提琴、低音提琴），常负责主旋律与连绵温暖的底色。',
    rInner: 0.62,
    rOuter: 1.32,
    aStart: -Math.PI * 0.92,
    aEnd: -Math.PI * 0.08,
    y: 0.06,
  },
  {
    id: 'woodwinds',
    label: '木管声部',
    en: 'Woodwinds',
    color: '#6EA88A',
    glow: 'rgba(110, 168, 138, 0.42)',
    tip: '位于舞台中区台阶（长笛、双簧管、单簧管、巴松），音色灵动清澈，像在乐队里讲故事的人物声线。',
    rInner: 1.4,
    rOuter: 1.98,
    aStart: -Math.PI * 0.72,
    aEnd: -Math.PI * 0.28,
    y: 0.24,
  },
  {
    id: 'brass',
    label: '铜管声部',
    en: 'Brass',
    color: '#E0B24C',
    glow: 'rgba(224, 178, 76, 0.45)',
    tip: '位于中后排高台（圆号、小号、长号、大号），音色明亮辉煌，负责高潮推进与宏大轮廓。',
    rInner: 2.04,
    rOuter: 2.55,
    aStart: -Math.PI * 0.85,
    aEnd: -Math.PI * 0.15,
    y: 0.44,
  },
  {
    id: 'percussion',
    label: '打击乐',
    en: 'Percussion',
    color: '#C76D52',
    glow: 'rgba(199, 109, 82, 0.45)',
    tip: '位于舞台最后排最高处（定音鼓、大鼓、钹等），稳稳托住节奏重心与戏剧性爆发。',
    rInner: 2.6,
    rOuter: 3.02,
    aStart: -Math.PI * 0.68,
    aEnd: -Math.PI * 0.32,
    y: 0.64,
  },
];

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * 1. 挂载首页 3D 实体电子护照本（支持视差微倾 + 点击 3D 翻开封面）
 */
export function mountPassport3D(hostEl, { stampedCount = 0, totalRoutes = 3, onOpenPassport } = {}) {
  if (!hostEl) return;

  const stamps = ['初聆', '细赏', '实践'];
  hostEl.innerHTML = `
    <div class="passport3d-wrap">
      <div class="passport3d-stage" data-p3d-stage>
        <div class="passport3d-book" data-p3d-book role="button" tabindex="0" aria-label="点击翻开 3D 校园美育电子护照">
          <div class="passport3d-shadow" aria-hidden="true"></div>
          <div class="passport3d-spine" aria-hidden="true"></div>
          <div class="passport3d-pages-edge" aria-hidden="true"></div>

          <div class="passport3d-inside">
            <div>
              <span class="passport3d-inside-kicker">PASSPORT · NO.001</span>
              <h3>我的第一场</h3>
              <p>已收集 <b>${stampedCount} / ${totalRoutes}</b> 枚朱砂印章，记录你的每一次现场聆听。</p>
            </div>
            <div class="passport3d-inside-stamps">
              ${stamps
                .map(
                  (label, idx) =>
                    `<span class="passport3d-dot${idx < stampedCount ? ' is-lit' : ''}">${label}</span>`
                )
                .join('')}
            </div>
            <button class="btn btn-primary" type="button" data-p3d-goto style="min-height:36px;padding:6px 12px;font-size:12px;">
              进入护照页 →
            </button>
          </div>

          <div class="passport3d-cover">
            <div class="passport3d-face passport3d-front">
              <span class="passport3d-front-top">FIRST SHOW · CAMPUS ART</span>
              <div class="passport3d-emblem">
                <strong>印</strong>
                <span>PASSPORT</span>
              </div>
              <div class="passport3d-front-title">
                <strong>第一场</strong>
                <small>校园美育入门护照</small>
              </div>
              <span class="passport3d-front-year">2026 — 2027</span>
            </div>
            <div class="passport3d-face passport3d-back">
              <p>艺术鉴赏不再“高高在上”<br />从这里听懂你的第一场演出</p>
            </div>
          </div>
        </div>
      </div>
      <div class="passport3d-hint">
        <span>移动感受 3D 视差 · 点击封面可翻开</span>
        <button type="button" data-p3d-toggle>翻开护照</button>
      </div>
    </div>
  `;

  const stage = hostEl.querySelector('[data-p3d-stage]');
  const book = hostEl.querySelector('[data-p3d-book]');
  const toggleBtn = hostEl.querySelector('[data-p3d-toggle]');
  const gotoBtn = hostEl.querySelector('[data-p3d-goto]');

  let isOpen = false;
  const setOpen = (next) => {
    isOpen = next;
    book.classList.toggle('is-open', isOpen);
    if (toggleBtn) toggleBtn.textContent = isOpen ? '合上封面' : '翻开护照';
  };

  book.addEventListener('click', (e) => {
    if (e.target.closest('[data-p3d-goto]')) return;
    setOpen(!isOpen);
  });
  book.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen(!isOpen);
    }
  });
  toggleBtn?.addEventListener('click', () => setOpen(!isOpen));
  gotoBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    onOpenPassport?.();
  });

  if (!prefersReducedMotion() && stage) {
    stage.addEventListener('pointermove', (e) => {
      if (isOpen || e.pointerType === 'touch') return;
      const rect = stage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      book.style.setProperty('--ry', `${(-16 + nx * 32).toFixed(2)}deg`);
      book.style.setProperty('--rx', `${(8 - ny * 22).toFixed(2)}deg`);
      book.style.setProperty('--gx', `${Math.round((nx + 0.5) * 100)}%`);
      book.style.setProperty('--gy', `${Math.round((ny + 0.5) * 100)}%`);
    });
    stage.addEventListener('pointerleave', () => {
      book.style.setProperty('--ry', '-16deg');
      book.style.setProperty('--rx', '8deg');
      book.style.setProperty('--gx', '32%');
      book.style.setProperty('--gy', '24%');
    });
  }
}

/**
 * 2. 创建可 360° 拖拽旋转的 3D 音乐厅声部舞台沙盘（纯数学 3D 透视投影 Canvas）
 */
export function createConcertStage3D({ initialSection = 'strings', title = '3D 音乐厅声部舞台沙盘' } = {}) {
  const card = document.createElement('section');
  card.className = 'stage3d-card';
  card.setAttribute('aria-label', title);

  card.innerHTML = `
    <div class="stage3d-head">
      <h3>${title}</h3>
      <span>拖拽旋转视角 · 点击声部看讲解</span>
    </div>
    <div class="stage3d-viewport" data-s3d-vp>
      <canvas class="stage3d-canvas" data-s3d-canvas></canvas>
      <span class="stage3d-badge">3D 立体舞台 · 实时声场</span>
      <button class="stage3d-reset" type="button" data-s3d-reset>重置视角</button>
    </div>
    <div class="stage3d-chips" role="tablist" aria-label="舞台声部">
      ${STAGE_SECTIONS.map(
        (s) =>
          `<button class="stage3d-chip${s.id === initialSection ? ' is-active' : ''}" type="button" data-sec="${s.id}">${s.label}</button>`
      ).join('')}
    </div>
    <div class="stage3d-info" data-s3d-info></div>
  `;

  const vp = card.querySelector('[data-s3d-vp]');
  const canvas = card.querySelector('[data-s3d-canvas]');
  const infoEl = card.querySelector('[data-s3d-info]');
  const chips = Array.from(card.querySelectorAll('[data-sec]'));
  const resetBtn = card.querySelector('[data-s3d-reset]');

  let activeId = initialSection;
  let yaw = 0.24;
  let pitch = 0.56;
  let targetYaw = 0.24;
  let targetPitch = 0.56;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let rafId = null;
  let t = 0;

  const updateInfo = () => {
    const sec = STAGE_SECTIONS.find((s) => s.id === activeId) || STAGE_SECTIONS[1];
    infoEl.innerHTML = `<strong>${sec.label}（${sec.en}）：</strong>${sec.tip}`;
    chips.forEach((c) => c.classList.toggle('is-active', c.dataset.sec === activeId));
  };
  updateInfo();

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeId = chip.dataset.sec;
      updateInfo();
    });
  });

  resetBtn?.addEventListener('click', () => {
    targetYaw = 0.24;
    targetPitch = 0.56;
  });

  vp.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    vp.setPointerCapture?.(e.pointerId);
  });

  vp.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    targetYaw = Math.max(-1.05, Math.min(1.05, targetYaw + dx * 0.008));
    targetPitch = Math.max(0.28, Math.min(1.05, targetPitch + dy * 0.006));
  });

  const endDrag = () => { dragging = false; };
  vp.addEventListener('pointerup', endDrag);
  vp.addEventListener('pointercancel', endDrag);

  // 3D 透视投影函数（右手坐标系，相机围绕舞台中心旋转）
  function project(x, y, z, w, h) {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    // 绕 Y 轴旋转（水平环视）
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    // 绕 X 轴旋转（俯仰）
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;

    const camDist = 6.2;
    const fov = Math.min(w, h) * 1.45;
    const depth = camDist - z2;
    const scale = fov / Math.max(1.2, depth);
    return {
      sx: w * 0.5 + x1 * scale,
      sy: h * 0.64 - y2 * scale,
      scale,
      depth,
    };
  }

  function buildArcPoly(sec, steps = 20) {
    const pts = [];
    const centerZ = 0.85;
    for (let i = 0; i <= steps; i++) {
      const a = sec.aStart + ((sec.aEnd - sec.aStart) * i) / steps;
      pts.push([Math.cos(a) * sec.rOuter, sec.y, Math.sin(a) * sec.rOuter + centerZ]);
    }
    if (sec.rInner > 0) {
      for (let i = steps; i >= 0; i--) {
        const a = sec.aStart + ((sec.aEnd - sec.aStart) * i) / steps;
        pts.push([Math.cos(a) * sec.rInner, sec.y, Math.sin(a) * sec.rInner + centerZ]);
      }
    }
    return pts;
  }

  function drawFrame() {
    if (!canvas.isConnected) {
      if (rafId) cancelAnimationFrame(rafId);
      return;
    }

    const rect = vp.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(240, Math.round(rect.width));
    const h = Math.max(180, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const reduced = prefersReducedMotion();
    if (!dragging && !reduced) {
      t += 0.022;
      yaw += (targetYaw + Math.sin(t * 0.45) * 0.06 - yaw) * 0.08;
    } else {
      yaw += (targetYaw - yaw) * 0.14;
    }
    pitch += (targetPitch - pitch) * 0.14;

    // 1. 音乐厅木质地板网格与声学穹顶弧线
    ctx.strokeStyle = 'rgba(243, 214, 174, 0.09)';
    ctx.lineWidth = 1;
    for (let r = 0.7; r <= 3.3; r += 0.65) {
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const a = -Math.PI + (Math.PI * i) / 36;
        const p = project(Math.cos(a) * r, 0, Math.sin(a) * r + 0.85, w, h);
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
    }

    // 2. 按深度从远到近绘制 5 个 3D 阶梯声部区域
    const sorted = [...STAGE_SECTIONS]
      .map((sec) => {
        const midA = (sec.aStart + sec.aEnd) * 0.5;
        const midR = (sec.rInner + sec.rOuter) * 0.5;
        const center = project(Math.cos(midA) * midR, sec.y, Math.sin(midA) * midR + 0.85, w, h);
        return { sec, center };
      })
      .sort((a, b) => b.center.depth - a.center.depth);

    for (const { sec, center } of sorted) {
      const isActive = sec.id === activeId;
      const poly3d = buildArcPoly(sec, sec.id === 'conductor' ? 18 : 22);
      const topPts = poly3d.map(([x, y, z]) => project(x, y, z, w, h));
      const basePts = poly3d.map(([x, y, z]) => project(x, 0, z, w, h));

      // 3D 阶梯侧面厚度
      ctx.beginPath();
      for (let i = 0; i < topPts.length; i++) {
        const p = topPts[i];
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      for (let i = basePts.length - 1; i >= 0; i--) {
        ctx.lineTo(basePts[i].sx, basePts[i].sy);
      }
      ctx.closePath();
      ctx.fillStyle = isActive ? 'rgba(161, 56, 41, 0.32)' : 'rgba(92, 74, 58, 0.34)';
      ctx.fill();

      // 3D 顶面声部面板
      ctx.beginPath();
      topPts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      });
      ctx.closePath();
      ctx.fillStyle = isActive ? sec.glow : 'rgba(246, 238, 224, 0.11)';
      ctx.fill();
      ctx.strokeStyle = isActive ? sec.color : 'rgba(243, 214, 174, 0.28)';
      ctx.lineWidth = isActive ? 2 : 1;
      ctx.stroke();

      // 3D 乐手光点阵列
      const dotCount = sec.id === 'conductor' ? 1 : sec.id === 'strings' ? 12 : sec.id === 'brass' ? 7 : 6;
      for (let k = 0; k < dotCount; k++) {
        const ratio = dotCount === 1 ? 0.5 : (k + 0.5) / dotCount;
        const a = sec.aStart + (sec.aEnd - sec.aStart) * ratio;
        const r = sec.id === 'conductor' ? 0 : sec.rInner + (sec.rOuter - sec.rInner) * (k % 2 === 0 ? 0.38 : 0.72);
        const bob = isActive && !reduced ? Math.sin(t * 2.4 + k) * 0.035 : 0;
        const dp = project(Math.cos(a) * r, sec.y + 0.08 + bob, Math.sin(a) * r + 0.85, w, h);
        ctx.beginPath();
        ctx.arc(dp.sx, dp.sy, Math.max(2.2, dp.scale * 0.042), 0, Math.PI * 2);
        ctx.fillStyle = isActive ? '#FFF6E8' : 'rgba(243, 214, 174, 0.58)';
        ctx.fill();
      }

      // 激活声部的 3D 声波涟漪
      if (isActive && !reduced) {
        const pulse = (t * 0.55) % 1;
        const waveR = 0.18 + pulse * 0.75;
        const midA = (sec.aStart + sec.aEnd) * 0.5;
        const midR = (sec.rInner + sec.rOuter) * 0.5;
        const cx = Math.cos(midA) * midR;
        const cz = Math.sin(midA) * midR + 0.85;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const ang = (Math.PI * 2 * i) / 24;
          const wp = project(cx + Math.cos(ang) * waveR, sec.y + 0.1 + pulse * 0.38, cz + Math.sin(ang) * waveR, w, h);
          if (i === 0) ctx.moveTo(wp.sx, wp.sy);
          else ctx.lineTo(wp.sx, wp.sy);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(255, 224, 185, ${(1 - pulse) * 0.65})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // 声部浮标标签
      ctx.font = `${isActive ? '700 12px' : '500 10.5px'} -apple-system, "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = isActive ? '#FFF8EE' : 'rgba(243, 214, 174, 0.68)';
      ctx.fillText(sec.label, center.sx, center.sy - (isActive ? 10 : 6));
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  rafId = requestAnimationFrame(drawFrame);

  // 允许外部（如音频导览播放 cues 时）直接联动切换激活声部
  card.setActiveSection = (sectionId) => {
    if (STAGE_SECTIONS.some((s) => s.id === sectionId)) {
      activeId = sectionId;
      updateInfo();
    }
  };

  return card;
}

/**
 * 3. 为路线/护照卡片附加轻量 Atropos 风格 3D 微倾交互（仅桌面精准指针启用，不影响手机滚动）
 */
export function attach3DTilt(elements, maxDeg = 5) {
  if (prefersReducedMotion()) return;
  if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches) return;

  elements.forEach((el) => {
    if (!el || el.dataset.tiltBound === '1') return;
    el.dataset.tiltBound = '1';
    el.classList.add('tilt3d-enabled');

    el.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      el.classList.add('is-tilting');
      el.style.transform = `perspective(900px) rotateX(${(-ny * maxDeg * 2).toFixed(2)}deg) rotateY(${(nx * maxDeg * 2).toFixed(2)}deg) translateY(-2px)`;
    });

    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-tilting');
      el.style.transform = '';
    });
  });
}
