/* Owned by Claude (feat-ui-passport) */
import { store } from '../state/store.js';
import { ROUTES, getRouteById } from '../data/routes.js';

/*
 * 8 题兴趣画像（非心理诊断）
 * 每个选项：r = 对应路线加权；t = 对应兴趣标签加权（各 +1）
 * 仅用于“从哪条路线开始更轻松”，没有对错，也不评价人格或心理状态。
 */
const H = 'concert-hall';
const C = 'china-in-songs';
const F = 'film-to-symphony';

const TAGS = {
  easy: { label: '零门槛起步', desc: '你更需要从最基础的“看懂舞台与礼仪”开始，轻松迈出第一步。' },
  ritual: { label: '现场仪式感', desc: '你在意走进音乐厅本身的氛围：灯光、安静的那几秒与掌声。' },
  instrument: { label: '声部好奇心', desc: '你想先弄清楚台上乐器分工和不同声部怎么配合。' },
  structure: { label: '听出门道', desc: '你不满足于“听个热闹”，想听懂主题变形和作品结构。' },
  contrast: { label: '版本与细节', desc: '你对强弱张力、留白和不同演绎版本的差别很敏感。' },
  emotion: { label: '入心共鸣', desc: '你更在意音乐如何把情绪推向高潮，并能说出具体感受。' },
  backstage: { label: '排练场好奇', desc: '你常听演出，开始好奇台前幕后是怎么把一场戏磨出来的。' },
  practice: { label: '想试试参与', desc: '你不满足于只坐观众席，想以非专业身份体验排练、制作或参演。' },
};
const TAG_ORDER = Object.keys(TAGS);
const TAG_BY_LABEL = Object.fromEntries(Object.entries(TAGS).map(([k, v]) => [v.label, v]));

const QUESTIONS = [
  {
    q: '过去一年里，你走进音乐厅或剧场看演出的频率大概是？',
    opts: [
      { t: '几乎没去过，一直在观望', r: H, tags: ['easy', 'ritual'] },
      { t: '偶尔去过一两次，大多是听个热闹', r: C, tags: ['structure', 'emotion'] },
      { t: '经常去听，已经有了自己的偏爱', r: F, tags: ['backstage', 'practice'] },
      { t: '还没进过音乐厅，但很想趁在学校试一次', r: H, tags: ['easy', 'instrument'] },
    ],
  },
  {
    q: '想到要走进一场校园音乐会，你现在最关心什么？',
    opts: [
      { t: '怎么坐、什么时候鼓掌、听不懂怎么办', r: H, tags: ['easy', 'ritual'] },
      { t: '台上那么多乐器，耳朵该先跟谁走', r: H, tags: ['instrument', 'easy'] },
      { t: '怎么听出作品的门道，而不只是“好听”', r: C, tags: ['structure', 'contrast'] },
      { t: '这场演出幕后是怎么排练、调度和制作的', r: F, tags: ['backstage', 'practice'] },
    ],
  },
  {
    q: '听完一段音乐后，你更想做到哪一件事？',
    opts: [
      { t: '不再紧张，能安安静静坐完第一场', r: H, tags: ['easy', 'ritual'] },
      { t: '能听出旋律、和声、节奏各自在干什么', r: H, tags: ['instrument', 'structure'] },
      { t: '能说出某段强弱变化或不同版本为什么打动我', r: C, tags: ['contrast', 'emotion'] },
      { t: '想找机会去排练厅看看，甚至亲自参与一次小演出', r: F, tags: ['practice', 'backstage'] },
    ],
  },
  {
    q: '如果给你一份 15 分钟的导览，你最想先看哪种内容？',
    opts: [
      { t: '舞台声部地图 + 音乐厅礼仪指南', r: H, tags: ['easy', 'instrument'] },
      { t: '同一句主题怎么变形、高潮是怎么铺出来的', r: C, tags: ['structure', 'emotion'] },
      { t: '同一首曲子两个版本的细节对比', r: C, tags: ['contrast', 'structure'] },
      { t: '排练场真实流程 + 非专业也能参与的台前幕后角色', r: F, tags: ['backstage', 'practice'] },
    ],
  },
  {
    q: '看演出时，你的目光通常停在哪里？',
    opts: [
      { t: '指挥和前排乐手，先搞清楚谁在发声', r: H, tags: ['instrument', 'ritual'] },
      { t: '跟着情绪起伏走，留意突然安静或爆发的瞬间', r: C, tags: ['emotion', 'contrast'] },
      { t: '会顺带看灯光切换、字幕节奏和舞台走位', r: F, tags: ['backstage', 'practice'] },
      { t: '有点怕看漏规矩，会先观察周围观众怎么做', r: H, tags: ['easy', 'ritual'] },
    ],
  },
  {
    q: '关于“音乐专业基础”，你目前的状态更像？',
    opts: [
      { t: '纯零基础，连五线谱都不太认识', r: H, tags: ['easy', 'ritual'] },
      { t: '听过不少歌和配乐，但说不清作品好在哪里', r: C, tags: ['structure', 'emotion'] },
      { t: '听音乐会比较多，虽然不是专业生，但想动手参与试试', r: F, tags: ['practice', 'backstage'] },
      { t: '想系统补一点听赏抓手，下次听现场更有底气', r: C, tags: ['structure', 'contrast'] },
    ],
  },
  {
    q: '如果学校艺术团或剧社开放一次周末活动，你最想报名？',
    opts: [
      { t: '面向新手的“第一次进音乐厅”导赏场', r: H, tags: ['easy', 'ritual'] },
      { t: '主讲人带听的版本对比与作品细读沙龙', r: C, tags: ['contrast', 'structure'] },
      { t: '开放排练观摩、大众合唱体验或幕后舞监/导赏体验', r: F, tags: ['practice', 'backstage'] },
      { t: '和朋友一起轻松听一场校园小型音乐会', r: H, tags: ['easy', 'emotion'] },
    ],
  },
  {
    q: '完成这本“入门护照”后，你最期待带走什么？',
    opts: [
      { t: '“下次我也敢一个人进音乐厅”的从容', r: H, tags: ['easy', 'ritual'] },
      { t: '从“听热闹”升级到能聊出具体门道的耳朵', r: C, tags: ['structure', 'contrast'] },
      { t: '从观众席走向排练场、尝试参与或策划一次小体验的勇气', r: F, tags: ['practice', 'backstage'] },
      { t: '记下自己真正喜欢的声音和下一场想看的演出', r: C, tags: ['emotion', 'instrument'] },
    ],
  },
];

const LETTERS = ['A', 'B', 'C', 'D'];

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** 由答案（每题选项下标）计算 3 个兴趣标签与推荐路线 */
export function computeProfile(answers) {
  const tagScore = Object.fromEntries(TAG_ORDER.map((k) => [k, 0]));
  const routeScore = Object.fromEntries(ROUTES.map((r) => [r.id, 0]));
  answers.forEach((choice, qi) => {
    const opt = QUESTIONS[qi]?.opts[choice];
    if (!opt) return;
    opt.tags.forEach((k) => { tagScore[k] += 1; });
    if (routeScore[opt.r] !== undefined) routeScore[opt.r] += 1;
  });
  const tags = [...TAG_ORDER]
    .sort((a, b) => tagScore[b] - tagScore[a] || TAG_ORDER.indexOf(a) - TAG_ORDER.indexOf(b))
    .slice(0, 3)
    .map((k) => TAGS[k].label);
  const recommendedRouteId = ROUTES.map((r) => r.id).sort(
    (a, b) => routeScore[b] - routeScore[a] || ROUTES.findIndex((r) => r.id === a) - ROUTES.findIndex((r) => r.id === b)
  )[0];
  return { tags, recommendedRouteId };
}

export function renderQuizView(container, navigate) {
  const saved = store.getState().profile;
  let index = 0;
  let answers = Array(QUESTIONS.length).fill(null);

  function renderQuestion() {
    const item = QUESTIONS[index];
    const picked = answers[index];
    const isLast = index === QUESTIONS.length - 1;
    const pct = Math.round((index / QUESTIONS.length) * 100);

    container.innerHTML = `
      <div class="view">
        <section class="quiz-head" aria-label="答题进度">
          <span class="kicker">兴趣画像</span>
          <div class="progress-meta"><span>第 ${index + 1} / ${QUESTIONS.length} 题</span><span>没有对错 · 凭直觉选</span></div>
          <div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${QUESTIONS.length}" aria-valuenow="${index}">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </section>
        <section class="card q-card" aria-labelledby="q-text">
          <div class="q-num">Q${index + 1}</div>
          <h2 class="q-text" id="q-text">${esc(item.q)}</h2>
          <div class="opt-list" role="radiogroup" aria-labelledby="q-text">
            ${item.opts
              .map(
                (o, i) => `
              <button class="opt" type="button" role="radio" aria-checked="${picked === i}" data-i="${i}">
                <span class="letter">${LETTERS[i]}</span><span>${esc(o.t)}</span>
              </button>`
              )
              .join('')}
          </div>
          <div class="quiz-nav">
            <button class="btn" type="button" id="prev" ${index === 0 ? 'disabled' : ''}>上一题</button>
            <button class="btn btn-primary" type="button" id="next" ${picked === null ? 'disabled' : ''}>${isLast ? '生成我的画像' : '下一题'}</button>
          </div>
        </section>
        <p class="notice">本画像仅反映<b>兴趣偏好</b>，用来推荐从哪条路线开始更轻松；<b>不是心理测评或能力诊断</b>。</p>
      </div>
    `;

    container.querySelectorAll('.opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        answers[index] = Number(btn.dataset.i);
        container.querySelectorAll('.opt').forEach((b) => b.setAttribute('aria-checked', String(b === btn)));
        const next = container.querySelector('#next');
        if (next) next.disabled = false;
      });
    });
    container.querySelector('#prev')?.addEventListener('click', () => {
      if (index > 0) { index -= 1; renderQuestion(); window.scrollTo(0, 0); }
    });
    container.querySelector('#next')?.addEventListener('click', () => {
      if (answers[index] === null) return;
      if (isLast) {
        const { tags, recommendedRouteId } = computeProfile(answers);
        store.saveProfile({ answers: [...answers], tags, recommendedRouteId });
        renderResult({ tags, recommendedRouteId }, true);
      } else {
        index += 1;
        renderQuestion();
        window.scrollTo(0, 0);
      }
    });
  }

  function renderResult(profile, fresh) {
    const route = getRouteById(profile.recommendedRouteId);
    container.innerHTML = `
      <div class="view">
        <section class="card result-hero" aria-labelledby="res-title">
          <span class="kicker">${fresh ? '画像已生成' : '我的兴趣画像'}</span>
          <h2 id="res-title">你的三个兴趣标签</h2>
          <div class="result-tags">
            ${profile.tags.map((t) => `<span class="tag-chip">${esc(t)}</span>`).join('')}
          </div>
          <ul class="tag-desc">
            ${profile.tags
              .map((t) => `<li><b>${esc(t)}</b>　${esc(TAG_BY_LABEL[t]?.desc || '')}</li>`)
              .join('')}
          </ul>
        </section>

        <section class="card rec-card" aria-label="推荐路线">
          <span class="tag-chip">为你推荐的第一站</span>
          <h3>${esc(route.title)}</h3>
          <p>${esc(route.subtitle || '')} · ${esc(route.duration || '')}</p>
          <p style="margin-top:8px">${esc(route.summary || '')}</p>
          <div class="stack" style="margin-top:14px">
            <button class="btn btn-primary btn-block" type="button" id="go-rec">开始这条路线</button>
            <button class="btn btn-block" type="button" id="go-all">查看全部 3 条路线</button>
          </div>
        </section>

        <p class="notice">以上标签只描述你<b>此刻的听赏兴趣</b>，会随体验变化；不涉及心理诊断，结果仅保存在本机。</p>
        <button class="danger-link" type="button" id="retake">重新做一次画像</button>
      </div>
    `;
    container.querySelector('#go-rec')?.addEventListener('click', () => navigate(`#route/${route.id}`));
    container.querySelector('#go-all')?.addEventListener('click', () => navigate('#routes'));
    container.querySelector('#retake')?.addEventListener('click', () => {
      index = 0;
      answers = Array(QUESTIONS.length).fill(null);
      renderQuestion();
      window.scrollTo(0, 0);
    });
  }

  if (saved && Array.isArray(saved.tags) && saved.tags.length && saved.recommendedRouteId) {
    renderResult(saved, false);
  } else {
    renderQuestion();
  }
}
