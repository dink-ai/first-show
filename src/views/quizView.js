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
  ritual: { label: '现场仪式感', desc: '你在意“走进现场”本身的氛围：灯光、掌声、安静的那几秒。' },
  instrument: { label: '乐器好奇心', desc: '你想弄清楚台上每件乐器的名字、位置和分工。' },
  story: { label: '故事与时代', desc: '你喜欢先知道作品背后的人、事和年代，再去听。' },
  voice: { label: '人声共鸣', desc: '歌唱的情感与咬字最容易打动你。' },
  image: { label: '画面联想', desc: '听音乐时脑中容易浮现场景和画面。' },
  melody: { label: '旋律记忆', desc: '你对好听、好记的旋律特别敏感。' },
  easy: { label: '轻松入门', desc: '你更需要“零门槛、讲人话”的第一次体验。' },
  together: { label: '同伴共赏', desc: '和朋友一起听、一起聊，会让你更愿意走进现场。' },
};
const TAG_ORDER = Object.keys(TAGS);
const TAG_BY_LABEL = Object.fromEntries(Object.entries(TAGS).map(([k, v]) => [v.label, v]));

const QUESTIONS = [
  {
    q: '周末晚上有一场免费的校园演出，你最可能因为什么去？',
    opts: [
      { t: '想亲身感受一次“现场”的氛围', r: H, tags: ['ritual', 'easy'] },
      { t: '听说有几首我熟悉的曲子', r: F, tags: ['melody', 'image'] },
      { t: '想了解作品背后的故事和年代', r: C, tags: ['story', 'voice'] },
      { t: '朋友约我，一起去凑个热闹', r: H, tags: ['together', 'easy'] },
    ],
  },
  {
    q: '走进音乐厅之前，你最想先弄明白什么？',
    opts: [
      { t: '怎么坐、什么时候可以鼓掌，别出糗', r: H, tags: ['ritual', 'easy'] },
      { t: '台上那些乐器分别叫什么、负责什么', r: H, tags: ['instrument', 'easy'] },
      { t: '这首作品写的是哪个年代的什么事', r: C, tags: ['story', 'voice'] },
      { t: '哪一段旋律我可能早就听过', r: F, tags: ['melody', 'image'] },
    ],
  },
  {
    q: '听一首曲子时，最容易抓住你的是？',
    opts: [
      { t: '一段听完就忘不掉的旋律', r: F, tags: ['melody', 'easy'] },
      { t: '歌声里传来的情感和咬字', r: C, tags: ['voice', 'story'] },
      { t: '不同乐器叠在一起的色彩与力度', r: H, tags: ['instrument', 'image'] },
      { t: '脑海里自动浮现出的画面', r: F, tags: ['image', 'melody'] },
    ],
  },
  {
    q: '看电影时，你通常会……',
    opts: [
      { t: '留意配乐从哪一刻响起', r: F, tags: ['melody', 'image'] },
      { t: '沉浸在画面里，配乐让我更投入', r: F, tags: ['image', 'easy'] },
      { t: '对历史、时代题材更有感触', r: C, tags: ['story', 'voice'] },
      { t: '更爱看乐队、合唱的现场片段', r: H, tags: ['ritual', 'instrument'] },
    ],
  },
  {
    q: '你更希望“第一次导览”是什么样的？',
    opts: [
      { t: '3 分钟短音频，直接告诉我听什么', r: H, tags: ['easy', 'instrument'] },
      { t: '先讲清一个故事和背景，再去听', r: C, tags: ['story', 'voice'] },
      { t: '同一首曲子对比不同版本，听出差别', r: C, tags: ['voice', 'melody'] },
      { t: '拿一段熟悉的电影片段，边看边听', r: F, tags: ['image', 'melody'] },
    ],
  },
  {
    q: '提到“古典 / 交响乐”，你的第一感受是？',
    opts: [
      { t: '有点距离感，怕听不懂', r: H, tags: ['easy', 'ritual'] },
      { t: '好奇，想知道乐器之间怎么配合', r: H, tags: ['instrument', 'ritual'] },
      { t: '好像和我熟悉的影视、游戏音乐有关系', r: F, tags: ['image', 'melody'] },
      { t: '觉得有文化厚度，想多了解一点', r: C, tags: ['story', 'voice'] },
    ],
  },
  {
    q: '如果和朋友一起去听演出，你更期待……',
    opts: [
      { t: '听完一起聊感受、交换看法', r: C, tags: ['together', 'story'] },
      { t: '一起体验“正式场合”的仪式感', r: H, tags: ['together', 'ritual'] },
      { t: '互相“考”对方能不能认出旋律', r: F, tags: ['together', 'melody'] },
      { t: '一起听歌里的家国与人间故事', r: C, tags: ['together', 'voice'] },
    ],
  },
  {
    q: '听完一场演出，你最想带走什么？',
    opts: [
      { t: '一句能和朋友聊起来的感受', r: H, tags: ['together', 'easy'] },
      { t: '一段忍不住想哼的旋律', r: F, tags: ['melody', 'image'] },
      { t: '一个关于时代与人的故事', r: C, tags: ['story', 'voice'] },
      { t: '“下次我也敢再来”的信心', r: H, tags: ['easy', 'ritual'] },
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
