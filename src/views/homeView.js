/* Owned by Claude (feat-ui-passport) */
import { store } from '../state/store.js';
import { ROUTES } from '../data/routes.js';
import { mountPassport3D, createConcertStage3D } from '../components/scene3d.js';

const LOOP = [
  ['测', '兴趣画像'],
  ['路', '校园路线'],
  ['学', '3分钟导览'],
  ['练', '微测验'],
  ['证', '学习护照'],
];

const PIXEL_GLYPHS = {
  第: [
    '..#.....#....',
    '.#####..#####',
    '#..#...#..#..',
    '.............',
    '.###########.',
    '......#....#.',
    '.###########.',
    '.#....#......',
    '.###########.',
    '.....##....#.',
    '....#.#....#.',
    '..##..#...##.',
    '.#....#......',
  ],
  一: [
    '.............',
    '.............',
    '.............',
    '.............',
    '.............',
    '.............',
    '.###########.',
    '.###########.',
    '.............',
    '.............',
    '.............',
    '.............',
    '.............',
  ],
  场: [
    '..#..........',
    '..#...######.',
    '..#.......#..',
    '..#......#...',
    '#####...#....',
    '..#...#######',
    '..#....#.#..#',
    '..#...#..#..#',
    '..#..#..#...#',
    '..####.#....#',
    '###...#.....#',
    '..........###',
    '.............',
  ],
};

function pixelTitleWordmark() {
  const chars = ['第', '一', '场'];
  const unit = 4;
  const gap = 12;
  const charW = 13 * unit;
  const totalW = chars.length * charW + (chars.length - 1) * gap;
  const totalH = 13 * unit;
  const rects = [];

  chars.forEach((ch, ci) => {
    const ox = ci * (charW + gap);
    const rows = PIXEL_GLYPHS[ch];
    rows.forEach((row, r) => {
      for (let c = 0; c < row.length; c += 1) {
        if (row[c] === '#') {
          const fill = ch === '一' ? '#A63424' : '#141312';
          rects.push(`<rect x="${ox + c * unit}" y="${r * unit}" width="${unit}" height="${unit}" fill="${fill}"/>`);
        }
      }
    });
  });

  return `
    <div class="pixel-wordmark-wrap" aria-hidden="true">
      <svg class="pixel-wordmark" viewBox="0 0 ${totalW} ${totalH}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
        ${rects.join('')}
      </svg>
      <span class="pixel-wordmark-code">FIRST SHOW</span>
    </div>
  `;
}

function sealMark() {
  return `
    <svg class="cover-seal" viewBox="0 0 100 100" role="img" aria-label="美育护照朱砂印章" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="5" width="90" height="90" rx="10" fill="none" stroke="#9E3A2B" stroke-width="5"/>
      <rect x="12" y="12" width="76" height="76" rx="6" fill="none" stroke="#9E3A2B" stroke-width="1.5"/>
      <g fill="#9E3A2B" font-family="'Songti SC','Noto Serif SC','STSong',serif" font-weight="700" font-size="30" text-anchor="middle">
        <text x="66" y="47">美</text>
        <text x="66" y="79">育</text>
        <text x="34" y="47">护</text>
        <text x="34" y="79">照</text>
      </g>
    </svg>`;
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
  const today = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });

  container.innerHTML = `
    <div class="view">
      <section class="cover" aria-labelledby="cover-title">
        <div class="cover-masthead">
          <span>FIRST SHOW // VOL.01</span>
          <span>${today}</span>
        </div>
        <h1 class="cover-title" id="cover-title">第一场</h1>
        ${pixelTitleWordmark()}
        <p class="cover-sub">大学生校园美育入门护照</p>
        ${sealMark()}
        <p class="cover-lead">
          艺术鉴赏不再“高高在上”，<br />
          通过一本<b>电子护照</b>，让每个人都能够拥有<b>艺术鉴赏的能力</b>。
        </p>
        <div id="passport-3d-host"></div>
        <div class="cover-actions">
          <button class="btn btn-primary" id="start-quiz" type="button">${profile ? '重填观演困惑调查' : '开始 12 题观演困惑调查'}</button>
          <button class="btn" id="go-routes" type="button">直接看 ${ROUTES.length} 条路线</button>
        </div>

        <section class="feature-strip" aria-label="产品特色">
          <div class="feature-item">
            <span class="feature-kicker">15 分钟入门</span>
            <strong>听懂第一场演出</strong>
            <p>不背枯燥乐理，把“听什么、何时鼓掌”拆成 3 个具体小任务。</p>
          </div>
          <div class="feature-item">
            <span class="feature-kicker">3 分钟导览</span>
            <strong>跟着时间戳听声部</strong>
            <p>配示范音频与逐段听赏提示，第一次进音乐厅也能听出层次。</p>
          </div>
          <div class="feature-item">
            <span class="feature-kicker">前后测印证</span>
            <strong>成长看得见可盖章</strong>
            <p>5 题前后测对比变化，完成路线解锁朱砂印章与成长护照。</p>
          </div>
        </section>
      </section>

      ${
        hasProgress
          ? `
      <section class="card home-status" aria-label="我的进度">
        <div class="section-title"><h2>我的进度</h2><small>默认仅存本机 · 可自愿同步</small></div>
        <div class="stat-row">
          <div class="stat"><strong>${profile ? 1 : 0}</strong><span>兴趣画像</span></div>
          <div class="stat"><strong>${doneTasks}</strong><span>已完成任务</span></div>
          <div class="stat"><strong>${stamped}/${ROUTES.length}</strong><span>已盖印章</span></div>
        </div>
        <button class="btn btn-seal-outline btn-block" id="go-passport" type="button">打开我的护照</button>
      </section>`
          : ''
      }

      <section aria-label="五步流程">
        <div class="section-title"><h2>怎么用这本护照</h2><small>测 → 路 → 学 → 练 → 证</small></div>
        <ol class="loop">
          ${LOOP.map(([ch, en]) => `<li><span class="ch">${ch}</span><span class="en">${en}</span></li>`).join('')}
        </ol>
      </section>

      <div id="home-stage-3d-host"></div>

      <section class="card" aria-label="使用说明">
        <div class="section-title"><h2>几条边界</h2><small>不卖票 · 不排名</small></div>
        <ul class="principles">
          <li>兴趣画像只用来推荐第一条路线，<b>不做心理诊断</b>。</li>
          <li>任务里的微测验答错只给回听提示，<b>不排名、不打分竞争</b>。</li>
          <li>不要求注册登录，问卷完全匿名；进度默认只保存在本机，主动开启「自愿匿名同步」后才会上传匿名问卷与学习评估数据。</li>
          <li>部分草稿与代码由 AI 辅助生成，内容均经团队人工审核。</li>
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
      title: '3D 音乐厅声部沙盘 · 先立体看懂舞台',
    })
  );

  container.querySelector('#start-quiz')?.addEventListener('click', () => navigate('#quiz'));
  container.querySelector('#go-routes')?.addEventListener('click', () => navigate('#routes'));
  container.querySelector('#go-passport')?.addEventListener('click', () => navigate('#passport'));
}
