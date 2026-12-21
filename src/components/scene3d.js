/**
 * 《第一场》美术馆级 WebGL 声学画布 & 建筑线稿 3D 舞台引擎
 * 参考 GitHub 开源思路：paper-design/shaders (GLSL 宣纸声学等高线) + 建筑声学模型透视投影
 * 零外部 CDN，哑光克制、锐利清晰，彻底杜绝廉价塑料与霓虹。
 */

const STAGE_SECTIONS = [
  {
    id: 'conductor',
    label: '指挥台',
    en: 'CONDUCTOR',
    color: '#C94A38',
    fill: 'rgba(201, 74, 56, 0.24)',
    tip: '位于舞台正中前方，用手势和呼吸统一全团速度、力度与声部进入时机。',
    rInner: 0,
    rOuter: 0.4,
    aStart: -Math.PI,
    aEnd: Math.PI,
    y: 0.14,
  },
  {
    id: 'strings',
    label: '弦乐',
    en: 'STRINGS',
    color: '#D8C7A8',
    fill: 'rgba(216, 199, 168, 0.22)',
    tip: '坐在舞台最前排半圆（小提琴、中提琴、大提琴、低音提琴），常负责主旋律与连绵温暖的底色。',
    rInner: 0.62,
    rOuter: 1.32,
    aStart: -Math.PI * 0.92,
    aEnd: -Math.PI * 0.08,
    y: 0.06,
  },
  {
    id: 'woodwinds',
    label: '木管',
    en: 'WOODWINDS',
    color: '#9EB5A2',
    fill: 'rgba(158, 181, 162, 0.24)',
    tip: '位于舞台中区台阶（长笛、双簧管、单簧管、巴松），音色灵动清澈，像在乐队里讲故事的人物声线。',
    rInner: 1.4,
    rOuter: 1.98,
    aStart: -Math.PI * 0.72,
    aEnd: -Math.PI * 0.28,
    y: 0.24,
  },
  {
    id: 'brass',
    label: '铜管',
    en: 'BRASS',
    color: '#C7A36B',
    fill: 'rgba(199, 163, 107, 0.26)',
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
    en: 'PERCUSSION',
    color: '#B8624D',
    fill: 'rgba(184, 98, 77, 0.26)',
    tip: '位于舞台最后排最高处（定音鼓、大鼓、钹等），稳稳托住节奏重心与戏剧性爆发。',
    rInner: 2.6,
    rOuter: 3.02,
    aStart: -Math.PI * 0.68,
    aEnd: -Math.PI * 0.32,
    y: 0.64,
  },
];

const CHLADNI_MODES = [
  { id: 'strings', label: 'A4 · 弦乐', m: 3.0, n: 5.0, freq: '440 Hz' },
  { id: 'wood', label: 'D5 · 木管', m: 4.0, n: 7.0, freq: '587 Hz' },
  { id: 'symphony', label: 'G4 · 合奏', m: 5.0, n: 8.0, freq: '392 Hz' },
];

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// 真实宣纸克拉尼（Chladni）声学共振片元着色器 — 哑光棉纸 + 炭墨等高线 + 朱砂共振节线
const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_m;
uniform float u_n;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float chladni(vec2 p, float m, float n, float phase) {
  float a = cos(n * 3.14159 * p.x + phase * 0.25) * cos(m * 3.14159 * p.y);
  float b = cos(m * 3.14159 * p.x) * cos(n * 3.14159 * p.y - phase * 0.2);
  return a - b;
}

void main() {
  vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  vec2 p = (v_uv - 0.5) * aspect * 1.12;
  vec2 mpos = (u_mouse - 0.5) * aspect * 1.12;

  // 鼠标/触控产生的微妙声波位移（克制有机，不眩晕）
  float d = length(p - mpos);
  float ripple = sin(d * 18.0 - u_time * 2.2) * exp(-d * 3.2) * 0.14;

  float field = chladni(p + vec2(ripple * 0.18), u_m, u_n, u_time * 0.35) + ripple * 1.15;

  // 锐利印刷等高线（多级细线 + 朱砂主节线）
  float primaryNode = smoothstep(0.065, 0.012, abs(field));
  float contour = smoothstep(0.055, 0.014, abs(fract(field * 3.2) - 0.5) / 3.2);
  float softTone = smoothstep(-0.9, 0.9, field);

  // 宣纸微粒噪点
  float grain = (hash(gl_FragCoord.xy + fract(u_time * 0.001)) - 0.5) * 0.035;

  // 哑光暖宣纸基底
  vec3 paperLight = vec3(0.961, 0.953, 0.933);
  vec3 paperShade = vec3(0.914, 0.896, 0.859);
  vec3 ink        = vec3(0.095, 0.090, 0.085);
  vec3 vermilion  = vec3(0.620, 0.184, 0.129);

  vec3 col = mix(paperShade, paperLight, softTone) + grain;
  // 细炭墨等高线
  col = mix(col, ink, contour * 0.24);
  // 朱砂声学节线（主共振线）
  col = mix(col, vermilion, primaryNode * 0.78);

  // 极柔和画幅边缘暗角（纸版压痕感）
  float vig = smoothstep(1.25, 0.35, length((v_uv - 0.5) * vec2(1.15, 1.35)));
  col *= mix(0.94, 1.0, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

/**
 * 1. 首页 WebGL 声学共振艺术板（替代塑料 3D 盒，保持导出名兼容）
 */
export function mountPassport3D(hostEl, { stampedCount = 0, totalRoutes = 3, onOpenPassport } = {}) {
  if (!hostEl) return;

  let activeMode = CHLADNI_MODES[0];

  hostEl.innerHTML = `
    <figure class="acoustic-plate">
      <div class="acoustic-plate-head">
        <span>ACOUSTIC PLATE // CHLADNI RESONANCE</span>
        <strong data-ac-freq>${activeMode.freq}</strong>
      </div>
      <div class="acoustic-viewport" data-ac-vp>
        <canvas class="acoustic-canvas" data-ac-canvas></canvas>
        <div class="acoustic-overlay">
          <div class="acoustic-meta-top">
            <span>FIG. 01 · SOUND ON PAPER</span>
            <span>WEBGL SHADER</span>
          </div>
          <div class="acoustic-meta-bottom">
            <span class="acoustic-caption">移动指针，观察声音在纸面上形成的共振节线</span>
            <button class="acoustic-stamp-strip" type="button" data-ac-passport>
              PASSPORT ${stampedCount}/${totalRoutes} →
            </button>
          </div>
        </div>
      </div>
      <figcaption class="acoustic-plate-foot">
        <span>切换声部频率模态</span>
        <div class="acoustic-mode-btns" role="tablist" aria-label="声学频率模态">
          ${CHLADNI_MODES.map(
            (m, i) =>
              `<button class="acoustic-mode-btn${i === 0 ? ' is-active' : ''}" type="button" data-mode="${m.id}">${m.label}</button>`
          ).join('')}
        </div>
      </figcaption>
    </figure>
  `;

  const vp = hostEl.querySelector('[data-ac-vp]');
  const canvas = hostEl.querySelector('[data-ac-canvas]');
  const freqEl = hostEl.querySelector('[data-ac-freq]');
  const modeBtns = Array.from(hostEl.querySelectorAll('[data-mode]'));
  const passportBtn = hostEl.querySelector('[data-ac-passport]');

  passportBtn?.addEventListener('click', () => onOpenPassport?.());

  let targetM = activeMode.m;
  let targetN = activeMode.n;
  let curM = activeMode.m;
  let curN = activeMode.n;
  let mx = 0.5;
  let my = 0.5;
  let tmx = 0.5;
  let tmy = 0.5;

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = CHLADNI_MODES.find((m) => m.id === btn.dataset.mode);
      if (!found) return;
      activeMode = found;
      targetM = found.m;
      targetN = found.n;
      if (freqEl) freqEl.textContent = found.freq;
      modeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  vp.addEventListener('pointermove', (e) => {
    const r = vp.getBoundingClientRect();
    tmx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    tmy = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
  });
  vp.addEventListener('pointerleave', () => {
    tmx = 0.5;
    tmy = 0.5;
  });

  // 初始化 WebGL（如环境不支持则平滑降级为 Canvas2D 精致等高线）
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
  if (!gl) {
    drawAcoustic2DFallback(canvas, vp);
    return;
  }

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }

  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) {
    drawAcoustic2DFallback(canvas, vp);
    return;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    drawAcoustic2DFallback(canvas, vp);
    return;
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');
  const uM = gl.getUniformLocation(prog, 'u_m');
  const uN = gl.getUniformLocation(prog, 'u_n');

  let start = performance.now();
  let rafId = null;

  function renderGL(now) {
    if (!canvas.isConnected) {
      if (rafId) cancelAnimationFrame(rafId);
      return;
    }
    const rect = vp.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(240, Math.round(rect.width * dpr));
    const h = Math.max(160, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }

    const reduced = prefersReducedMotion();
    const elapsed = reduced ? 0 : (now - start) * 0.001;
    curM += (targetM - curM) * 0.06;
    curN += (targetN - curN) * 0.06;
    mx += (tmx - mx) * 0.08;
    my += (tmy - my) * 0.08;

    gl.uniform2f(uRes, w, h);
    gl.uniform1f(uTime, elapsed);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uM, curM);
    gl.uniform1f(uN, curN);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (!reduced) {
      rafId = requestAnimationFrame(renderGL);
    }
  }

  rafId = requestAnimationFrame(renderGL);
}

function drawAcoustic2DFallback(canvas, vp) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const r = vp.getBoundingClientRect();
  const w = Math.max(300, Math.round(r.width));
  const h = Math.max(200, Math.round(r.height));
  canvas.width = w;
  canvas.height = h;
  ctx.fillStyle = '#F2EEE5';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(158, 47, 33, 0.55)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 7; i++) {
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, i * 32, i * 16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/**
 * 2. 建筑制图线稿风 3D 音乐厅声部舞台沙盘（可拖拽旋转，锐利哑光）
 */
export function createConcertStage3D({ initialSection = 'strings', title = '3D 音乐厅声部舞台模型' } = {}) {
  const card = document.createElement('section');
  card.className = 'stage3d-card';
  card.setAttribute('aria-label', title);

  card.innerHTML = `
    <div class="stage3d-head">
      <h3>${title}</h3>
      <span>DRAG TO ORBIT · 3D STAGE</span>
    </div>
    <div class="stage3d-viewport" data-s3d-vp>
      <canvas class="stage3d-canvas" data-s3d-canvas></canvas>
      <span class="stage3d-badge">SECTION MAP // 1:200</span>
      <button class="stage3d-reset" type="button" data-s3d-reset>RESET</button>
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
  let yaw = 0.22;
  let pitch = 0.54;
  let targetYaw = 0.22;
  let targetPitch = 0.54;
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
    targetYaw = 0.22;
    targetPitch = 0.54;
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

  function project(x, y, z, w, h) {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;

    const camDist = 6.2;
    const fov = Math.min(w, h) * 1.48;
    const depth = camDist - z2;
    const scale = fov / Math.max(1.2, depth);
    return {
      sx: w * 0.5 + x1 * scale,
      sy: h * 0.65 - y2 * scale,
      scale,
      depth,
    };
  }

  function buildArcPoly(sec, steps = 22) {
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
      t += 0.018;
      yaw += (targetYaw + Math.sin(t * 0.4) * 0.05 - yaw) * 0.08;
    } else {
      yaw += (targetYaw - yaw) * 0.14;
    }
    pitch += (targetPitch - pitch) * 0.14;

    // 建筑极细声学弧线底图
    ctx.strokeStyle = 'rgba(244, 240, 231, 0.08)';
    ctx.lineWidth = 0.85;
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

      // 阶梯立面
      ctx.beginPath();
      topPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
      for (let i = basePts.length - 1; i >= 0; i--) ctx.lineTo(basePts[i].sx, basePts[i].sy);
      ctx.closePath();
      ctx.fillStyle = isActive ? 'rgba(158, 47, 33, 0.24)' : 'rgba(244, 240, 231, 0.04)';
      ctx.fill();

      // 顶面线框与克制填色
      ctx.beginPath();
      topPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
      ctx.closePath();
      ctx.fillStyle = isActive ? sec.fill : 'rgba(244, 240, 231, 0.05)';
      ctx.fill();
      ctx.strokeStyle = isActive ? sec.color : 'rgba(244, 240, 231, 0.22)';
      ctx.lineWidth = isActive ? 1.5 : 0.9;
      ctx.stroke();

      // 极细席位刻度点
      const dotCount = sec.id === 'conductor' ? 1 : sec.id === 'strings' ? 12 : sec.id === 'brass' ? 7 : 6;
      for (let k = 0; k < dotCount; k++) {
        const ratio = dotCount === 1 ? 0.5 : (k + 0.5) / dotCount;
        const a = sec.aStart + (sec.aEnd - sec.aStart) * ratio;
        const r = sec.id === 'conductor' ? 0 : sec.rInner + (sec.rOuter - sec.rInner) * (k % 2 === 0 ? 0.38 : 0.72);
        const dp = project(Math.cos(a) * r, sec.y + 0.05, Math.sin(a) * r + 0.85, w, h);
        ctx.fillStyle = isActive ? '#FAF8F4' : 'rgba(244, 240, 231, 0.36)';
        ctx.fillRect(dp.sx - 1.5, dp.sy - 1.5, 3, 3);
      }

      // 极细单线声波环
      if (isActive && !reduced) {
        const pulse = (t * 0.45) % 1;
        const waveR = 0.2 + pulse * 0.68;
        const midA = (sec.aStart + sec.aEnd) * 0.5;
        const midR = (sec.rInner + sec.rOuter) * 0.5;
        const cx = Math.cos(midA) * midR;
        const cz = Math.sin(midA) * midR + 0.85;
        ctx.beginPath();
        for (let i = 0; i <= 28; i++) {
          const ang = (Math.PI * 2 * i) / 28;
          const wp = project(cx + Math.cos(ang) * waveR, sec.y + 0.08 + pulse * 0.28, cz + Math.sin(ang) * waveR, w, h);
          if (i === 0) ctx.moveTo(wp.sx, wp.sy);
          else ctx.lineTo(wp.sx, wp.sy);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(244, 240, 231, ${(1 - pulse) * 0.5})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.font = `${isActive ? '600 11.5px' : '400 10px'} -apple-system, "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = isActive ? '#FAF8F4' : 'rgba(244, 240, 231, 0.52)';
      ctx.fillText(sec.label, center.sx, center.sy - (isActive ? 9 : 6));
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  rafId = requestAnimationFrame(drawFrame);

  card.setActiveSection = (sectionId) => {
    if (STAGE_SECTIONS.some((s) => s.id === sectionId)) {
      activeId = sectionId;
      updateInfo();
    }
  };

  return card;
}

/**
 * 3. 保留导出兼容（取消塑料倾斜，保持卡片沉稳的印刷静止感）
 */
export function attach3DTilt() {
  // Intentionally no-op: fine-art print cards stay grounded and flat, never plastic-wobbly.
}
