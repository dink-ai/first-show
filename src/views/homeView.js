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

/** 吉祥物「小茉」全身立绘站在音乐厅舞台场景里：幕布/光束/音符/地面 SVG + 立绘图（白底已抠除） */
let emblemSeq = 0;
function editorialEmblem(bubbleLine = '完成三枚印章，开启音乐之旅♪') {
  const uid = ++emblemSeq;
  return `
    <div class="hero-emblem mascot-wrap" aria-hidden="true">
      <div class="mascot-bubble"><span class="mascot-bubble-text">${esc(bubbleLine)}</span></div>
      <svg class="hero-emblem-svg mascot-scene" viewBox="0 0 320 300" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="stageSky-${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#2E2340"/><stop offset=".62" stop-color="#5B3350"/><stop offset="1" stop-color="#8E4A3C"/>
          </linearGradient>
          <linearGradient id="beam-${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#FFE9A8" stop-opacity=".85"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/>
          </linearGradient>
          <radialGradient id="spotGlow-${uid}" cx=".5" cy=".5" r=".5">
            <stop offset="0" stop-color="#FFD98A" stop-opacity=".55"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect x="4" y="4" width="312" height="292" rx="26" fill="url(#stageSky-${uid})"/>
        <g fill="#FFE9A8">
          <circle cx="62" cy="42" r="2.4"/><circle cx="112" cy="28" r="1.8"/><circle cx="212" cy="34" r="2.2"/>
          <circle cx="262" cy="58" r="1.7"/><circle cx="88" cy="76" r="1.6"/><circle cx="238" cy="96" r="1.9"/>
          <path d="M150 44l2.2 5.4 5.4 2.2-5.4 2.2L150 59l-2.2-5.2-5.4-2.2 5.4-2.2z"/>
        </g>
        <g class="float-note note-a" stroke="#F6C453" stroke-width="3" stroke-linecap="round" opacity=".9">
          <path d="M66 96v-30M66 66c7 1.5 12 6 14 13-5-4-9.5-6-14-6"/>
          </g>
        <g class="float-note note-b" stroke="#F6C453" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M254 118V86M254 86c7 1.5 12 6 14 13-5-4-9.5-6-14-6"/></g>
        <ellipse class="float-note note-a" cx="58" cy="98" rx="8.5" ry="6" fill="#F6C453" transform="rotate(-18 58 98)"/>
        <ellipse class="float-note note-b" cx="246" cy="120" rx="8.5" ry="6" fill="#F6C453" transform="rotate(-18 246 120)"/>
        <text class="float-note note-c" x="96" y="112" font-size="20" fill="#F4A9A0" opacity=".85">♪</text>
        <text class="float-note note-d" x="216" y="72" font-size="16" fill="#9FD3C4" opacity=".9">♫</text>
        <path class="stage-beam beam-center" d="M160 18 L96 252 L224 252 Z" fill="url(#beam-${uid})" opacity=".5"/>
        <path class="stage-beam beam-left" d="M52 18 L118 252 L176 252 Z" fill="url(#beam-${uid})" opacity=".28"/>
        <path class="stage-beam beam-right" d="M268 18 L202 252 L144 252 Z" fill="url(#beam-${uid})" opacity=".28"/>
        <ellipse class="spot-breath" cx="160" cy="196" rx="118" ry="86" fill="url(#spotGlow-${uid})"/>
        <path d="M4 30 Q44 44 40 150 Q38 224 58 296 L4 296 Z" fill="#7B1E15"/>
        <path d="M316 30 Q276 44 280 150 Q282 224 262 296 L316 296 Z" fill="#7B1E15"/>
        <path d="M18 34 Q44 52 42 150" stroke="#A62B1F" stroke-width="7" fill="none" stroke-linecap="round"/>
        <path d="M302 34 Q276 52 278 150" stroke="#A62B1F" stroke-width="7" fill="none" stroke-linecap="round"/>
        <path d="M4 4h312v22q-26 16-52 4t-52 0-52 0-52 0-52 0-52 0Q16 42 4 26z" fill="#8E2418"/>
        <ellipse cx="160" cy="272" rx="126" ry="24" fill="#3A2430"/>
        <ellipse cx="160" cy="266" rx="104" ry="19" fill="#5A3A34"/>
        <ellipse cx="160" cy="262" rx="76" ry="14" fill="#7A5540"/>
        <g stroke="#F6C453" stroke-width="2" opacity=".55">
          <path d="M64 258q96 18 192 0"/><path d="M78 270q82 14 164 0"/>
        </g>
        <ellipse class="mascot-shadow" cx="160" cy="260" rx="46" ry="9" fill="#241722" opacity=".55"/>
        <ellipse class="spot-breath spot-halo" cx="160" cy="168" rx="86" ry="112" fill="url(#spotGlow-${uid})"/>
        <g class="mascot-body">
          <image class="mascot-figure" href="assets/xiaomo-full.png" x="84" y="26" width="152" height="242" preserveAspectRatio="xMidYMax meet"/>
        </g>
        <g class="float-note note-e" fill="#FDECEA">
          <circle cx="84" cy="216" r="4"/><circle cx="238" cy="206" r="4.6"/><circle cx="222" cy="238" r="3.4"/><circle cx="98" cy="240" r="3.2"/>
        </g>
      </svg>
      <div class="mascot-name">小茉 · 听赏伙伴</div>
    </div>`;
}

export function renderHomeView(container, navigate) {
  const state = store.getState();
  const profile = state.profile;
  const stamped = Object.keys(state.stamps || {}).length;
  const recId = profile?.recommendedRouteId || null;
  const allStamped = stamped >= ROUTES.length;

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
            <span class="rt-pill-no">路径${NUMERALS[i] || i + 1} · ${['研究→转化','理解','实践'][i] || ''}</span>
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
            <span class="hero-kicker">— 数智赋能下的高校音乐美育与中华音乐文化传播平台</span>
            <div class="hero-title-row">
              <h1 class="hero-title" id="cover-title">第一场</h1>
              <div class="hero-emblem-mobile" aria-hidden="true">${editorialEmblem(allStamped ? '三枚印章集齐啦！' : undefined)}</div>
            </div>
            <p class="hero-sub">以音乐为本，以数智赋能，以美育人——落脚中国音乐</p>
            <p class="hero-lead">以专业音乐研究为基础，从风格、旋律发展、和声语言、织体与音色展开鉴赏分析，借助数智技术转化为适应不同学习基础的美育资源；通过中西比较鉴赏，在中国音乐的鉴赏、表达、创编与传播中提升审美素养与文化理解。</p>
            <div class="hero-chips"><span>三条路径</span><span>落脚中国音乐</span><span>完成三枚印章</span></div>
            <div class="hero-actions">
              <button class="btn btn-primary" id="start-quiz" type="button">${profile ? '重新做观演困惑调查' : '开始体验 · 观演困惑调查 →'}</button>
              <button class="btn" id="go-routes" type="button">查看 3 条路径详情</button>
            </div>
            ${allStamped ? '<p class="home-complete-note">✓ 三枚印章已集齐——小茉陪你走完了这一场。去收集册看看你的成长摘要，或完成 28 题收束调查。</p>' : ''}
            <p class="hero-note">约 3 分钟匹配适合你的起点 · 完全匿名 · 无需登录 · AI辅助创作，内容经团队人工审核</p>
          </div>
          ${editorialEmblem(allStamped ? '三枚印章集齐啦！' : undefined)}
        </div>
      </section>

      <section class="compact-routes reveal-stagger" aria-labelledby="programme-title">
        <div class="compact-routes-head">
          <h2 id="programme-title">三条入门路径</h2>
          <a class="compact-routes-count" href="#passport">已盖章 <strong>${stamped}/${ROUTES.length}</strong></a>
        </div>
        <ol class="rt-pill-grid">${compactRoutes}</ol>
      </section>

      <section class="feature-strip reveal-stagger" aria-label="这本收集册能帮你什么">
        <div class="feature-item">
          <span class="feature-tag">路径一 · 音乐感知</span>
          <strong>先学会听</strong>
          <p>认识旋律、风格、和声、织体与音色，观演礼仪为辅助——为听懂中国音乐打地基。</p>
        </div>
        <div class="feature-item">
          <span class="feature-tag">3D 舞台</span>
          <strong>一眼认清乐团声部</strong>
          <p>交互式 3D 音乐厅声部图，提前认识指挥、弦乐、木管与铜管。</p>
        </div>
        <div class="feature-item">
          <span class="feature-tag">路径二–三 · 中国音乐</span>
          <strong>听懂，再表达</strong>
          <p>中西比较鉴赏，理解中国音乐自身的审美特征，再完成一次创新表达与网络传播。</p>
        </div>
      </section>

      <section class="quote-banner reveal-stagger" aria-label="我们的主张入口">
        <p class="qb-big">学外语，然后用外语讲<span class="qb-cn">中国故事</span></p>
        <p class="qb-small">为什么从西方古典音乐鉴赏出发？又如何落脚中国音乐文化理解与创新表达？</p>
        <p style="margin-top:16px"><a class="btn btn-primary" href="#why" style="display:inline-block;text-decoration:none">看我们的主张 →</a></p>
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

  // 首页小茉：台词轮换 + 悬停/点击轻跳回应（正式台词，尊重 reduced-motion）
  const MASCOT_LINES = allStamped
    ? ['三枚印章集齐啦！', '这一场的经验，属于你了', '去收集册看看成长摘要吧']
    : ['完成三枚印章，开启音乐之旅♪', '第一次进音乐厅，也不慌', '跟着我，先学会听'];
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  container.querySelectorAll('.mascot-wrap').forEach((wrap) => {
    const bubbleText = wrap.querySelector('.mascot-bubble-text');
    let lineIdx = 0;
    let jumping = false;
    const say = (text) => {
      if (!bubbleText) return;
      bubbleText.classList.add('is-fading');
      setTimeout(() => { bubbleText.textContent = text; bubbleText.classList.remove('is-fading'); }, reduceMotion ? 0 : 260);
    };
    if (!reduceMotion && bubbleText) {
      const timer = setInterval(() => {
        if (!wrap.isConnected) { clearInterval(timer); return; }
        lineIdx = (lineIdx + 1) % MASCOT_LINES.length;
        say(MASCOT_LINES[lineIdx]);
      }, 4000);
    }
    const greet = () => {
      if (jumping) return;
      jumping = true;
      wrap.classList.add('is-jumping');
      say(allStamped ? '你好，我是小茉。三枚印章集齐，恭喜你走完这一场。' : '你好，我是小茉。我们从第一条路径开始。');
      setTimeout(() => { wrap.classList.remove('is-jumping'); jumping = false; }, reduceMotion ? 50 : 700);
    };
    wrap.addEventListener('click', greet);
    wrap.addEventListener('mouseenter', greet);
  });
}
