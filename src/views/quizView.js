/* 12 题《当你第一次进音乐厅——非艺术类学生观演困惑调查》 */
import { store } from '../state/store.js';
import { getRouteById } from '../data/routes.js';

const H = 'concert-hall';      // 路径一｜初聆·入厅
const C = 'china-in-songs';    // 路径二｜细赏·入心
const F = 'film-to-symphony';  // 路径三｜实践·入戏

const LETTERS = 'ABCDEFGHIJKLM'.split('');
const STYLE_ID = 'quiz-polish-styles';

const INTRO_COPY =
  '同学你好！我们正在做一项关于“第一次进音乐厅”的小调查，想了解非艺术类专业同学第一次走进音乐厅观看音乐会、歌剧、民乐或其他演出时，在舞台分工、声部层次、表现效果、观演礼仪、入场流程等方面最容易感到困惑的地方。问卷匿名，大约需要 3—4 分钟，答案没有对错，请按真实感受填写。感谢你的帮助！';

const MATRIX_ROWS = [
  { key: 'stage', label: '舞台分工', desc: '不知道指挥、首席、独奏者、乐团分别是什么身份、负责什么' },
  { key: 'sections', label: '声部层次', desc: '分不清弦乐、木管、铜管、打击乐等声部，以及谁负责旋律、谁负责伴奏' },
  { key: 'program', label: '曲目与结构', desc: '看不懂节目单、乐章、作品背景和返场安排' },
  { key: 'expression', label: '表现效果', desc: '听不出音色、强弱、情绪的变化，或受座位、音响影响' },
  { key: 'etiquette', label: '观演礼仪', desc: '什么时候鼓掌、能否拍照或说话、迟到怎么办' },
  { key: 'entry', label: '入场与准备', desc: '检票、找座、幕间休息、着装要求' },
];

const SCALE_LEVELS = [
  { score: 1, short: '无困扰', full: '完全没有困扰' },
  { score: 2, short: '较少', full: '较少困扰' },
  { score: 3, short: '一般', full: '一般' },
  { score: 4, short: '较多', full: '较多困扰' },
  { score: 5, short: '非常', full: '非常困扰' },
];

const FEATURE_META = [
  { num: '01', dim: '观演经验' },
  { num: '02', dim: '核心关注' },
  { num: '03', dim: '偏好形式' },
];

const QUESTIONS = [
  {
    id: 'q1',
    type: 'single',
    badge: '单选 · 筛选题',
    q: '你的专业属于哪一类？',
    note: '选择 B 的同学可结束作答，本问卷主要面向非艺术类专业同学。',
    opts: [
      { key: 'A', t: '非艺术类（理工、文史、经管、医学、法学等）' },
      { key: 'B', t: '艺术类（含音乐、美术、设计、舞蹈、戏剧、影视等）' },
    ],
  },
  {
    id: 'q2',
    type: 'single',
    badge: '单选',
    q: '你进入音乐厅观看现场演出的经历是？',
    note: '若尚未去过，请按“想象中第一次进音乐厅”作答以下题目。',
    opts: [
      { key: 'A', t: '尚未去过' },
      { key: 'B', t: '1次' },
      { key: 'C', t: '2—3次' },
      { key: 'D', t: '4次及以上' },
    ],
  },
  {
    id: 'q3',
    type: 'multi',
    max: null,
    badge: '多选 · 可多选',
    q: '第一次进音乐厅前（或想象中第一次去之前），你最担心的是什么？',
    exclusiveKey: 'H',
    opts: [
      { key: 'A', t: '不知道穿什么合适，担心不得体' },
      { key: 'B', t: '怕迟到、找不到入口或座位' },
      { key: 'C', t: '不懂观演礼仪，怕鼓掌鼓错或行为失礼' },
      { key: 'D', t: '听不懂曲目，担心浪费票' },
      { key: 'E', t: '不认识台上的角色和乐器' },
      { key: 'F', t: '没人陪同，怕尴尬' },
      { key: 'G', t: '票价、交通等其他现实问题' },
      { key: 'H', t: '没有特别担心' },
      { key: 'I', t: '其他（请注明）', other: true },
    ],
  },
  {
    id: 'q4',
    type: 'matrix',
    badge: '矩阵量表题 · 1—5 分',
    q: '第一次进音乐厅时（或想象中），以下方面给你的困扰程度如何？',
    note: '1＝完全没有困扰　2＝较少困扰　3＝一般　4＝较多困扰　5＝非常困扰',
    rows: MATRIX_ROWS,
  },
  {
    id: 'q5',
    type: 'single',
    badge: '单选 · 核心题',
    q: '综合以上方面，哪一项是你第一次进音乐厅时最大的困扰？',
    opts: [
      { key: 'A', t: '舞台分工与角色' },
      { key: 'B', t: '声部层次与乐器负责' },
      { key: 'C', t: '曲目与结构理解' },
      { key: 'D', t: '表现效果与座位音响' },
      { key: 'E', t: '观演礼仪' },
      { key: 'F', t: '入场流程与着装准备' },
      { key: 'G', t: '没有明显困扰' },
      { key: 'H', t: '其他（请注明）', other: true },
    ],
  },
  {
    id: 'q6',
    type: 'multi',
    max: 3,
    badge: '多选 · 最多选 3 项',
    q: '你在第一次观演中具体遇到过哪些问题？',
    note: '若还没去过，可勾选担心会遇到的情况。',
    exclusiveKey: 'L',
    opts: [
      { key: 'A', t: '在乐章之间鼓掌了，或不知道什么时候该鼓掌' },
      { key: 'B', t: '分不清指挥、首席、独奏者和乐团分别做什么' },
      { key: 'C', t: '不知道哪个声部在演奏旋律、谁在伴奏' },
      { key: 'D', t: '看不懂节目单上的曲目和乐章' },
      { key: 'E', t: '不确定能不能拍照、录像、看手机、低声说话' },
      { key: 'F', t: '想咳嗽、翻包或中途离场，但怕打扰别人' },
      { key: 'G', t: '迟到后不确定能否进场、什么时候能入座' },
      { key: 'H', t: '找不到座位，或不知道幕间休息怎么安排' },
      { key: 'I', t: '不知道该穿什么，担心穿着不得体' },
      { key: 'J', t: '声音太大或座位太远，听不清、看不清' },
      { key: 'K', t: '不知道该不该起立、什么时候可以离场' },
      { key: 'L', t: '没有遇到明显问题' },
      { key: 'M', t: '其他（请注明）', other: true },
    ],
  },
  {
    id: 'q7',
    type: 'single',
    badge: '单选',
    q: '遇到不确定的情况时，你通常会怎么做？',
    note: '若尚未去过，请选择你认为自己最可能采取的做法。',
    opts: [
      { key: 'A', t: '观察周围人，跟着做' },
      { key: 'B', t: '提前查攻略或问有经验的朋友' },
      { key: 'C', t: '问工作人员或志愿者' },
      { key: 'D', t: '看节目单、票面或场馆提示' },
      { key: 'E', t: '凭感觉，硬着头皮做' },
      { key: 'F', t: '尽量不动、不说话，避免出错' },
      { key: 'G', t: '其他（请注明）', other: true },
    ],
  },
  {
    id: 'q8',
    type: 'multi',
    max: null,
    badge: '多选 · 可多选',
    q: '如果有一份“第一次进音乐厅指南”，你最希望它包含哪些内容？',
    opts: [
      { key: 'A', t: '观演礼仪速查（鼓掌、拍照、迟到等）' },
      { key: 'B', t: '舞台分工与声部图解' },
      { key: 'C', t: '曲目导赏与节目单解读' },
      { key: 'D', t: '入场流程、座位与幕间休息' },
      { key: 'E', t: '着装建议' },
      { key: 'F', t: '场馆设施（洗手间、寄存、饮品）' },
      { key: 'G', t: '其他（请注明）', other: true },
    ],
  },
  {
    id: 'q9',
    type: 'multi',
    max: null,
    badge: '多选 · 可多选',
    q: '你更喜欢哪种形式的指南？',
    opts: [
      { key: 'A', t: '一页纸图文速查卡' },
      { key: 'B', t: '1—3分钟短视频或动画' },
      { key: 'C', t: '演出前10分钟现场讲解' },
      { key: 'D', t: '现场志愿者或引导员' },
      { key: 'E', t: '演前导览（参观舞台或后台）' },
      { key: 'F', t: '小程序或H5互动问答' },
      { key: 'G', t: '其他（请注明）', other: true },
    ],
  },
  {
    id: 'q10',
    type: 'single',
    badge: '单选',
    q: '如果音乐厅在演出前提供免费的“第一次观演”讲解或导览，你愿意参加吗？',
    opts: [
      { key: 'A', t: '非常愿意' },
      { key: 'B', t: '比较愿意' },
      { key: 'C', t: '一般' },
      { key: 'D', t: '不太愿意' },
      { key: 'E', t: '完全不愿意' },
    ],
  },
  {
    id: 'q11',
    type: 'text',
    badge: '开放题 · 选填',
    q: '请回忆（或想象）第一次进音乐厅时最让你困惑或尴尬的一个瞬间，或者写下你最想问的一个问题。',
    placeholder: '例如：曲子中间停顿了几秒，全场安静，我差点鼓掌……（也可留空直接下一题）',
  },
  {
    id: 'q12',
    type: 'single',
    badge: '单选',
    q: '你的音乐学习背景是？',
    opts: [
      { key: 'A', t: '没有接受过音乐类学习' },
      { key: 'B', t: '只上过中小学音乐课' },
      { key: 'C', t: '课外学过乐器或声乐' },
      { key: 'D', t: '系统学过乐理、音乐史或音乐欣赏' },
      { key: 'E', t: '其他（请注明）', other: true },
    ],
  },
];

const CORE_LABELS = {
  A: { tag: '舞台分工好奇', desc: '你最想先弄清指挥、首席、独奏者与乐团各自负责什么。' },
  B: { tag: '声部层次入门', desc: '你最希望听懂弦乐、木管、铜管、打击乐谁主旋律谁伴奏。' },
  C: { tag: '曲目结构探索', desc: '你希望看懂节目单、乐章顺序与作品背景，听出门道。' },
  D: { tag: '听感与表现力', desc: '你关注音色、强弱、情绪起伏以及现场音响表现效果。' },
  E: { tag: '礼仪从容优先', desc: '你最在意鼓掌时机、安静规则与突发情况的得体应对。' },
  F: { tag: '入场流程速查', desc: '你想先搞清检票、找座、幕间休息和着装等实用准备。' },
  G: { tag: '自在观演派', desc: '你对进入音乐厅心态很放松，可以直接深入听赏或体验参与。' },
  H: { tag: '真实疑问派', desc: '你带着自己独特的观演问题而来，适合在导览中逐一印证。' },
};

const EXP_LABELS = {
  A: { tag: '零次初体验', desc: '还没进过音乐厅，正适合用 15 分钟建立第一份安心地图。' },
  B: { tag: '初入音乐厅', desc: '已有一次现场印象，补上听赏抓手后体验会立刻清晰。' },
  C: { tag: '进阶听众', desc: '去过 2—3 次，适合从“听热闹”升级到“听门道”。' },
  D: { tag: '常客想深入', desc: '常听现场，可以继续探索排练场、幕后协作或体验参演。' },
};

const FORMAT_LABELS = {
  A: { tag: '图文速查偏好', desc: '你喜欢简洁直观的一页纸指南，随时翻看。' },
  B: { tag: '短导览偏好', desc: '你喜欢 1—3 分钟短小具体的视听引导。' },
  C: { tag: '演前讲解偏好', desc: '你愿意在开场前花 10 分钟听一场针对性导赏。' },
  D: { tag: '现场引导偏好', desc: '有志愿者或引导员在现场答疑会让你更安心。' },
  E: { tag: '排练后台好奇', desc: '你对参观舞台或后台导览很有兴趣，适合实践与参与。' },
  F: { tag: 'H5 互动偏好', desc: '你喜欢用轻量的互动问答边听边练。' },
};

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function getScaleLabel(score) {
  return SCALE_LEVELS.find((l) => l.score === Number(score)) || null;
}

function ensureQuizStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    /* 题型区分：多选题方框字母标 */
    .opt[role="checkbox"] .letter {
      border-radius: 6px;
    }
    .opt:hover {
      border-color: var(--seal-red-border);
    }

    /* 第 4 题：6 维度 1-5 分矩阵量表 */
    .qz-matrix-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 12px;
      margin-bottom: 12px;
      border-radius: 10px;
      background: var(--bg-subtle);
      border: 1px solid var(--line);
      font-size: 12px;
    }
    .qz-legend-ends {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--ink-secondary);
      flex-wrap: wrap;
    }
    .qz-legend-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11.5px;
      color: var(--ink-secondary);
    }
    .qz-legend-chip b {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: var(--bg-card);
      border: 1px solid var(--line-strong);
      color: var(--ink-primary);
      font-size: 11px;
    }
    .qz-legend-chip.high b {
      background: var(--seal-red-soft);
      border-color: var(--seal-red-border);
      color: var(--seal-red);
    }
    .qz-matrix-count {
      padding: 2px 9px;
      border-radius: 99px;
      font-size: 11.5px;
      font-weight: 700;
      color: var(--seal-red);
      background: var(--seal-red-soft);
      border: 1px solid var(--seal-red-border);
      white-space: nowrap;
    }
    .qz-matrix-count.is-complete {
      color: var(--olive-accent);
      background: rgba(63, 87, 68, 0.11);
      border-color: rgba(63, 87, 68, 0.28);
    }
    .qz-matrix-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .qz-m-row {
      position: relative;
      padding: 14px 13px 13px 16px;
      border-radius: 12px;
      border: 1px solid var(--line);
      background: var(--bg-paper);
      transition: border-color 0.18s var(--ease-apple), background-color 0.18s var(--ease-apple);
    }
    .qz-m-row::before {
      content: "";
      position: absolute;
      left: 0;
      top: 12px;
      bottom: 12px;
      width: 3px;
      border-radius: 0 3px 3px 0;
      background: var(--line-strong);
      transition: background-color 0.18s var(--ease-apple);
    }
    .qz-m-row.is-done {
      background: #FAF9F6;
      border-color: var(--seal-red-border);
    }
    .qz-m-row.is-done::before {
      background: var(--seal-red);
    }
    .qz-m-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 4px;
    }
    .qz-m-title {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 14.5px;
      font-weight: 700;
      color: var(--ink-primary);
    }
    .qz-m-idx {
      font-family: var(--font-serif);
      font-size: 11px;
      font-weight: 700;
      color: var(--ink-muted);
      padding: 1px 6px;
      border-radius: 5px;
      background: var(--bg-subtle);
    }
    .qz-m-row.is-done .qz-m-idx {
      color: var(--seal-red);
      background: var(--seal-red-soft);
    }
    .qz-m-badge {
      flex-shrink: 0;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--ink-muted);
      padding: 2px 8px;
      border-radius: 99px;
      background: rgba(27, 24, 22, 0.045);
    }
    .qz-m-row.is-done .qz-m-badge {
      color: var(--seal-red);
      background: var(--seal-red-soft);
    }
    .qz-m-desc {
      font-size: 12.5px;
      color: var(--ink-secondary);
      line-height: 1.55;
      margin-bottom: 11px;
    }
    .qz-scale-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 6px;
    }
    .qz-scale-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-height: 54px;
      padding: 6px 2px;
      border-radius: 10px;
      border: 1px solid var(--line-strong);
      background: var(--bg-card);
      color: var(--ink-primary);
      cursor: pointer;
      transition: transform 0.12s var(--ease-apple), background-color 0.16s var(--ease-apple), border-color 0.16s var(--ease-apple), box-shadow 0.16s var(--ease-apple);
    }
    .qz-scale-btn:hover {
      border-color: var(--seal-red);
      background: var(--seal-red-soft);
    }
    .qz-scale-btn:active {
      transform: scale(0.96);
    }
    .qz-scale-num {
      font-family: var(--font-serif);
      font-size: 17px;
      font-weight: 700;
      line-height: 1.1;
    }
    .qz-scale-lbl {
      font-size: 10.5px;
      line-height: 1.2;
      color: var(--ink-muted);
      font-weight: 500;
    }
    .qz-scale-btn[aria-checked="true"] {
      background: var(--seal-red);
      border-color: var(--seal-red);
      color: #FFFFFF;
      box-shadow: 0 3px 10px rgba(176, 58, 36, 0.24);
    }
    .qz-scale-btn[aria-checked="true"] .qz-scale-lbl {
      color: rgba(255, 253, 249, 0.92);
      font-weight: 600;
    }

    @media (min-width: 600px) {
      .qz-m-row {
        padding: 15px 16px 14px 18px;
      }
      .qz-scale-grid {
        gap: 8px;
      }
      .qz-scale-btn {
        min-height: 56px;
      }
      .qz-scale-lbl {
        font-size: 11.5px;
      }
    }

    /* 结果页：3 个特征卡片 + 困惑分布 + 推荐路径展示 */
    .qz-res-hero {
      padding: 22px 18px 20px;
      background:
        radial-gradient(circle at 88% 12%, rgba(176, 58, 36, 0.08), transparent 46%),
        var(--bg-card);
    }
    .qz-res-head {
      text-align: center;
      margin-bottom: 16px;
    }
    .qz-res-head h2 {
      font-size: 23px;
      margin: 6px 0 4px;
    }
    .qz-res-sub {
      font-size: 12.5px;
      color: var(--ink-muted);
    }
    .qz-feature-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
    }
    @media (min-width: 560px) {
      .qz-feature-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
    .qz-feature-card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 14px 13px;
      border-radius: 12px;
      background: var(--bg-paper);
      border: 1px solid var(--line);
      border-top: 2.5px solid var(--seal-red);
      text-align: left;
    }
    .qz-feature-kicker {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      color: var(--ink-muted);
    }
    .qz-feature-kicker b {
      color: var(--seal-red);
      font-family: var(--font-serif);
    }
    .qz-feature-tag {
      font-family: var(--font-serif);
      font-size: 17px;
      font-weight: 700;
      color: var(--seal-red);
      line-height: 1.3;
    }
    .qz-feature-desc {
      font-size: 12.5px;
      color: var(--ink-secondary);
      line-height: 1.6;
    }

    /* 结果页：Q4 困扰分布速览 */
    .qz-dist-card {
      margin-top: 14px;
      padding: 13px 14px;
      border-radius: 12px;
      background: var(--bg-paper);
      border: 1px solid var(--line);
    }
    .qz-dist-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
      font-size: 12px;
    }
    .qz-dist-head strong {
      font-family: var(--font-serif);
      font-size: 13.5px;
      color: var(--ink-primary);
    }
    .qz-dist-head span {
      color: var(--ink-muted);
      font-size: 11px;
    }
    .qz-dist-rows {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .qz-dist-row {
      display: grid;
      grid-template-columns: 74px 1fr 68px;
      align-items: center;
      gap: 8px;
      font-size: 12px;
    }
    .qz-dist-label {
      color: var(--ink-secondary);
      font-weight: 600;
      white-space: nowrap;
    }
    .qz-dist-track {
      height: 7px;
      border-radius: 99px;
      background: rgba(27, 24, 22, 0.08);
      overflow: hidden;
    }
    .qz-dist-fill {
      height: 100%;
      border-radius: inherit;
      background: #8C8F9A;
    }
    .qz-dist-fill.is-top {
      background: var(--seal-red);
    }
    .qz-dist-val {
      text-align: right;
      font-size: 11.5px;
      color: var(--ink-muted);
      white-space: nowrap;
    }
    .qz-dist-val.is-top {
      color: var(--seal-red);
      font-weight: 700;
    }

    /* 推荐路径卡片 */
    .qz-rec-card {
      position: relative;
      padding: 20px 18px;
      border: 1.5px solid var(--seal-red-border);
      background:
        linear-gradient(145deg, rgba(176, 58, 36, 0.075), transparent 52%),
        var(--bg-card);
      overflow: hidden;
    }
    .qz-rec-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }
    .qz-rec-badges {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .qz-rec-stamp {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 9px;
      border-radius: 6px;
      border: 1px dashed var(--seal-red-border);
      background: rgba(255, 253, 249, 0.85);
      color: var(--seal-red);
      font-family: var(--font-serif);
      font-size: 11.5px;
      font-weight: 700;
    }
    .qz-rec-card h3 {
      font-size: 21px;
      line-height: 1.35;
      margin: 2px 0 6px;
    }
    .qz-rec-sub {
      font-size: 12.5px;
      color: var(--ink-muted);
    }
    .qz-rec-sum {
      margin-top: 10px;
      font-size: 13.5px;
      color: var(--ink-secondary);
      line-height: 1.7;
    }
    .qz-rec-tasks {
      margin-top: 14px;
      padding: 12px;
      border-radius: 10px;
      background: var(--bg-paper);
      border: 1px solid var(--line);
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .qz-rec-tasks li {
      display: flex;
      align-items: baseline;
      gap: 8px;
      font-size: 12.5px;
      color: var(--ink-secondary);
      line-height: 1.5;
    }
    .qz-rec-task-num {
      flex-shrink: 0;
      font-family: var(--font-serif);
      font-size: 11px;
      font-weight: 700;
      color: var(--seal-red);
      padding: 1px 6px;
      border-radius: 4px;
      background: var(--seal-red-soft);
    }
    .qz-rec-tasks strong {
      color: var(--ink-primary);
      font-weight: 600;
    }
  `;
  document.head.appendChild(style);
}

/** 根据 12 题答卷计算推荐路径与 3 个标签 */
export function computeProfile(answers) {
  const ans = answers && typeof answers === 'object' && !Array.isArray(answers) ? answers : {};
  const exp = ans.q2?.value || 'A';
  const core = ans.q5?.value || 'E';
  const forms = Array.isArray(ans.q9?.values) ? ans.q9.values : [];
  const bg = ans.q12?.value || 'A';

  let recommendedRouteId = H;
  if (exp === 'D' || (exp === 'C' && (forms.includes('E') || bg === 'D'))) {
    recommendedRouteId = F;
  } else if (exp === 'C' || core === 'C' || core === 'D' || bg === 'C' || bg === 'D') {
    recommendedRouteId = C;
  } else {
    recommendedRouteId = H;
  }

  const tagObjs = [
    EXP_LABELS[exp] || EXP_LABELS.A,
    CORE_LABELS[core] || CORE_LABELS.E,
    FORMAT_LABELS[forms[0]] || FORMAT_LABELS.F,
  ];
  const tags = tagObjs.map((x) => x.tag);
  const tagDescs = Object.fromEntries(tagObjs.map((x) => [x.tag, x.desc]));

  return { tags, tagDescs, recommendedRouteId };
}

function isAnswered(q, val) {
  if (q.type === 'text') return true;
  if (q.type === 'single') return Boolean(val?.value);
  if (q.type === 'multi') return Array.isArray(val?.values) && val.values.length > 0;
  if (q.type === 'matrix') {
    return q.rows.every((r) => Number(val?.[r.key]) >= 1 && Number(val?.[r.key]) <= 5);
  }
  return false;
}

export function renderQuizView(container, navigate) {
  ensureQuizStyles();

  const saved = store.getState().profile;
  let index = 0;
  let answers = {};

  function renderScreenedOut() {
    container.innerHTML = `
      <div class="view">
        <section class="card result-hero">
          <span class="kicker">问卷结束 · 感谢参与</span>
          <h2>感谢你的热心作答</h2>
          <p style="margin-top:8px;color:var(--ink-secondary);font-size:14px;">
            本调查主要面向<strong>非艺术类专业</strong>同学，选择 B（艺术类）即可结束作答。你也可以直接体验《第一场》的三条校园美育路径，或帮我们转发给身边的非艺术类同学。
          </p>
          <div class="stack" style="margin-top:16px">
            <button class="btn btn-primary btn-block" type="button" id="go-routes-screened">直接浏览 3 条学习路径</button>
            <button class="btn btn-block" type="button" id="back-q1">返回第 1 题重新选择</button>
          </div>
        </section>
      </div>
    `;
    container.querySelector('#go-routes-screened')?.addEventListener('click', () => navigate('#routes'));
    container.querySelector('#back-q1')?.addEventListener('click', () => {
      delete answers.q1;
      index = 0;
      renderQuestion();
    });
  }

  function renderQuestion() {
    const item = QUESTIONS[index];
    const val = answers[item.id] || (item.type === 'multi' ? { values: [], otherText: '' } : item.type === 'matrix' ? {} : { value: '', otherText: '' });
    const isLast = index === QUESTIONS.length - 1;
    const pct = Math.round((index / QUESTIONS.length) * 100);
    const ready = isAnswered(item, val);

    let bodyHtml = '';

    if (item.type === 'single') {
      const hasOtherSelected = item.opts.some((o) => o.other && val.value === o.key);
      bodyHtml = `
        <div class="opt-list" role="radiogroup" aria-labelledby="q-text">
          ${item.opts
            .map(
              (o) => `
            <button class="opt" type="button" role="radio" aria-checked="${val.value === o.key}" data-key="${o.key}">
              <span class="letter">${o.key}</span><span>${esc(o.t)}</span>
            </button>`
            )
            .join('')}
        </div>
        ${
          hasOtherSelected
            ? `<input class="other-input" type="text" id="other-text" maxlength="80" placeholder="请注明具体情况……" value="${esc(val.otherText || '')}" />`
            : ''
        }
      `;
    } else if (item.type === 'multi') {
      const picked = val.values || [];
      const hasOtherSelected = item.opts.some((o) => o.other && picked.includes(o.key));
      bodyHtml = `
        <div class="multi-hint">${item.max ? `已选 ${picked.length} / ${item.max} 项` : `已选 ${picked.length} 项（可多选）`}</div>
        <div class="opt-list" role="group" aria-labelledby="q-text">
          ${item.opts
            .map((o) => {
              const checked = picked.includes(o.key);
              return `
              <button class="opt" type="button" role="checkbox" aria-checked="${checked}" data-key="${o.key}">
                <span class="letter">${checked ? '✓' : o.key}</span><span>${esc(o.t)}</span>
              </button>`;
            })
            .join('')}
        </div>
        ${
          hasOtherSelected
            ? `<input class="other-input" type="text" id="other-text" maxlength="80" placeholder="请注明具体情况……" value="${esc(val.otherText || '')}" />`
            : ''
        }
        ${item.max ? `<p class="limit-warn" id="limit-warn" hidden>本题最多选择 ${item.max} 项，请先取消一项再改选。</p>` : ''}
      `;
    } else if (item.type === 'matrix') {
      const ratedCount = item.rows.filter((r) => Number(val[r.key]) >= 1 && Number(val[r.key]) <= 5).length;
      const allRated = ratedCount === item.rows.length;
      bodyHtml = `
        <div class="qz-matrix-bar" aria-label="分值说明与完成度">
          <div class="qz-legend-ends">
            <span class="qz-legend-chip"><b>1</b>完全没有困扰</span>
            <span aria-hidden="true">→</span>
            <span class="qz-legend-chip high"><b>5</b>非常困扰</span>
          </div>
          <span class="qz-matrix-count ${allRated ? 'is-complete' : ''}" id="matrix-count">
            ${allRated ? `已评 ${ratedCount}/${item.rows.length} 项 ✓` : `已评 ${ratedCount}/${item.rows.length} 项`}
          </span>
        </div>
        <div class="matrix-list qz-matrix-list">
          ${item.rows
            .map((row, rowIdx) => {
              const current = Number(val[row.key] || 0);
              const level = getScaleLabel(current);
              return `
              <div class="matrix-row qz-m-row ${level ? 'is-done' : ''}" data-matrix-row="${row.key}">
                <div class="qz-m-top">
                  <div class="qz-m-title">
                    <span class="qz-m-idx">0${rowIdx + 1}</span>
                    <strong>${esc(row.label)}</strong>
                  </div>
                  <span class="qz-m-badge" data-row-badge="${row.key}">
                    ${level ? `${level.score} 分 · ${esc(level.full)}` : '待选择'}
                  </span>
                </div>
                <p class="qz-m-desc">${esc(row.desc)}</p>
                <div class="matrix-scale qz-scale-grid" role="radiogroup" aria-label="${esc(row.label)}（1分完全没有困扰到5分非常困扰）">
                  ${SCALE_LEVELS
                    .map(
                      (lv) => `
                    <button
                      class="scale-btn qz-scale-btn"
                      type="button"
                      role="radio"
                      aria-checked="${current === lv.score}"
                      aria-label="${esc(row.label)} ${lv.score} 分：${esc(lv.full)}"
                      data-row="${row.key}"
                      data-score="${lv.score}"
                    >
                      <span class="qz-scale-num">${lv.score}</span>
                      <span class="qz-scale-lbl">${esc(lv.short)}</span>
                    </button>`
                    )
                    .join('')}
                </div>
              </div>`;
            })
            .join('')}
        </div>
      `;
    } else if (item.type === 'text') {
      bodyHtml = `
        <textarea class="open-textarea" id="open-text" rows="4" maxlength="300" placeholder="${esc(item.placeholder || '')}">${esc(val.value || '')}</textarea>
      `;
    }

    container.innerHTML = `
      <div class="view">
        ${
          index === 0
            ? `
        <section class="card survey-intro">
          <span class="kicker">非艺术类学生观演困惑调查</span>
          <h1>当你第一次进音乐厅</h1>
          <p>${esc(INTRO_COPY)}</p>
        </section>`
            : ''
        }

        <section class="quiz-head" aria-label="答题进度">
          <div class="progress-meta">
            <span>第 ${index + 1} / ${QUESTIONS.length} 题 · ${esc(item.badge)}</span>
            <span>匿名 · 约 3—4 分钟</span>
          </div>
          <div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${QUESTIONS.length}" aria-valuenow="${index}">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </section>

        <section class="card q-card" aria-labelledby="q-text">
          <div class="q-num">第 ${index + 1} 题</div>
          <h2 class="q-text" id="q-text">${esc(item.q)}</h2>
          ${item.note ? `<p class="q-note">${esc(item.note)}</p>` : ''}
          ${bodyHtml}
          <div class="quiz-nav">
            <button class="btn" type="button" id="prev" ${index === 0 ? 'disabled' : ''}>上一题</button>
            <button class="btn btn-primary" type="button" id="next" ${ready ? '' : 'disabled'}>${isLast ? '提交调查并匹配路径' : '下一题'}</button>
          </div>
        </section>
      </div>
    `;

    if (item.type === 'single') {
      container.querySelectorAll('.opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const prevOther = answers[item.id]?.otherText || '';
          answers[item.id] = { value: btn.dataset.key, otherText: prevOther };
          renderQuestion();
        });
      });
      container.querySelector('#other-text')?.addEventListener('input', (e) => {
        if (!answers[item.id]) answers[item.id] = { value: '', otherText: '' };
        answers[item.id].otherText = e.target.value;
      });
    } else if (item.type === 'multi') {
      container.querySelectorAll('.opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.key;
          const prev = answers[item.id] || { values: [], otherText: '' };
          let nextVals = [...(prev.values || [])];
          const warn = container.querySelector('#limit-warn');
          if (nextVals.includes(key)) {
            nextVals = nextVals.filter((k) => k !== key);
          } else if (item.exclusiveKey && key === item.exclusiveKey) {
            nextVals = [key];
          } else {
            if (item.exclusiveKey) nextVals = nextVals.filter((k) => k !== item.exclusiveKey);
            if (item.max && nextVals.length >= item.max) {
              if (warn) warn.hidden = false;
              return;
            }
            nextVals.push(key);
          }
          answers[item.id] = { values: nextVals, otherText: prev.otherText || '' };
          renderQuestion();
        });
      });
      container.querySelector('#other-text')?.addEventListener('input', (e) => {
        if (!answers[item.id]) answers[item.id] = { values: [], otherText: '' };
        answers[item.id].otherText = e.target.value;
      });
    } else if (item.type === 'matrix') {
      const nextBtn = container.querySelector('#next');
      const countEl = container.querySelector('#matrix-count');
      container.querySelectorAll('.scale-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rowKey = btn.dataset.row;
          const score = Number(btn.dataset.score);
          const nextMap = { ...(answers[item.id] || {}), [rowKey]: score };
          answers[item.id] = nextMap;

          // 原地无闪烁更新当前维度的选中态、语义提示与进度，保持手机端滚动位置稳定
          const rowEl = container.querySelector(`[data-matrix-row="${rowKey}"]`);
          if (rowEl) {
            rowEl.classList.add('is-done');
            rowEl.querySelectorAll('.scale-btn').forEach((b) => {
              b.setAttribute('aria-checked', String(Number(b.dataset.score) === score));
            });
          }
          const badgeEl = container.querySelector(`[data-row-badge="${rowKey}"]`);
          const level = getScaleLabel(score);
          if (badgeEl && level) {
            badgeEl.textContent = `${level.score} 分 · ${level.full}`;
          }

          const doneCount = item.rows.filter((r) => Number(nextMap[r.key]) >= 1 && Number(nextMap[r.key]) <= 5).length;
          const allDone = doneCount === item.rows.length;
          if (countEl) {
            countEl.textContent = allDone ? `已评 ${doneCount}/${item.rows.length} 项 ✓` : `已评 ${doneCount}/${item.rows.length} 项`;
            countEl.classList.toggle('is-complete', allDone);
          }
          if (nextBtn) {
            nextBtn.disabled = !allDone;
          }
        });
      });
    } else if (item.type === 'text') {
      container.querySelector('#open-text')?.addEventListener('input', (e) => {
        answers[item.id] = { value: e.target.value };
      });
    }

    container.querySelector('#prev')?.addEventListener('click', () => {
      if (index > 0) {
        index -= 1;
        renderQuestion();
        window.scrollTo(0, 0);
      }
    });

    container.querySelector('#next')?.addEventListener('click', () => {
      const cur = answers[item.id];
      if (!isAnswered(item, cur)) return;
      if (item.id === 'q1' && cur.value === 'B') {
        renderScreenedOut();
        window.scrollTo(0, 0);
        return;
      }
      if (isLast) {
        const { tags, tagDescs, recommendedRouteId } = computeProfile(answers);
        store.saveProfile({ answers, tags, recommendedRouteId });
        renderResult({ answers, tags, tagDescs, recommendedRouteId }, true);
        window.scrollTo(0, 0);
      } else {
        index += 1;
        renderQuestion();
        window.scrollTo(0, 0);
      }
    });
  }

  function renderResult(profile, fresh) {
    const route = getRouteById(profile.recommendedRouteId);
    const computed = computeProfile(profile.answers);
    const descs = profile.tagDescs || computed.tagDescs || {};
    const q4 = profile.answers?.q4;
    const hasQ4 = q4 && typeof q4 === 'object' && MATRIX_ROWS.some((r) => Number(q4[r.key]) >= 1);
    const maxQ4Score = hasQ4
      ? Math.max(...MATRIX_ROWS.map((r) => Number(q4[r.key]) || 0))
      : 0;

    const featureCardsHtml = profile.tags
      .slice(0, 3)
      .map((tag, idx) => {
        const meta = FEATURE_META[idx] || { num: `0${idx + 1}`, dim: '观演特征' };
        return `
          <article class="qz-feature-card">
            <div class="qz-feature-kicker">
              <span>${esc(meta.dim)}</span>
              <b>${meta.num}</b>
            </div>
            <div class="qz-feature-tag"># ${esc(tag)}</div>
            <p class="qz-feature-desc">${esc(descs[tag] || '')}</p>
          </article>`;
      })
      .join('');

    const q4SummaryHtml = hasQ4
      ? `
        <div class="qz-dist-card" aria-label="6 维度困扰程度自评分布">
          <div class="qz-dist-head">
            <strong>6 维度观演困扰速览</strong>
            <span>1 分无困扰 — 5 分非常困扰（仅供参考）</span>
          </div>
          <div class="qz-dist-rows">
            ${MATRIX_ROWS.map((row) => {
              const s = Number(q4[row.key]) || 0;
              const lv = getScaleLabel(s);
              const isTop = s > 0 && s === maxQ4Score && s >= 3;
              const widthPct = Math.round((s / 5) * 100);
              return `
                <div class="qz-dist-row">
                  <span class="qz-dist-label">${esc(row.label)}</span>
                  <div class="qz-dist-track">
                    <div class="qz-dist-fill ${isTop ? 'is-top' : ''}" style="width:${widthPct}%"></div>
                  </div>
                  <span class="qz-dist-val ${isTop ? 'is-top' : ''}">${lv ? `${s}分·${esc(lv.short)}` : '—'}</span>
                </div>`;
            }).join('')}
          </div>
        </div>`
      : '';

    const routeTasksHtml = Array.isArray(route.tasks) && route.tasks.length
      ? `
        <ul class="qz-rec-tasks" aria-label="推荐路径包含的任务">
          ${route.tasks
            .map(
              (task, i) => `
            <li>
              <span class="qz-rec-task-num">0${i + 1}</span>
              <span><strong>${esc(task.title)}</strong>${task.intro ? ` · ${esc(task.intro)}` : ''}</span>
            </li>`
            )
            .join('')}
        </ul>`
      : '';

    container.innerHTML = `
      <div class="view">
        <section class="card qz-res-hero" aria-labelledby="res-title">
          <div class="qz-res-head">
            <span class="kicker">${fresh ? '调查已完成 · 已为你匹配路径' : '我的观演画像'}</span>
            <h2 id="res-title">你的三个观演特征</h2>
            <p class="qz-res-sub">基于你的真实观演感受生成，仅作听赏路径参考，不做心理诊断</p>
          </div>
          <div class="qz-feature-grid">
            ${featureCardsHtml}
          </div>
          ${q4SummaryHtml}
        </section>

        <section class="card rec-card qz-rec-card" aria-label="推荐路径">
          <div class="qz-rec-top">
            <div class="qz-rec-badges">
              <span class="tag-chip">为你推荐的第一站</span>
              ${route.duration ? `<span class="tag-chip plain">${esc(route.duration)}</span>` : ''}
            </div>
            ${route.stampLabel ? `<span class="qz-rec-stamp">印章 · ${esc(route.stampLabel)}</span>` : ''}
          </div>
          <h3>${esc(route.title)}</h3>
          <p class="qz-rec-sub">${esc(route.subtitle || '')}</p>
          <p class="qz-rec-sum">${esc(route.summary || '')}</p>
          <p class="small muted" style="margin-top:8px;line-height:1.7"><strong>推荐依据（规则推荐，非 AI）：</strong>系统按你 12 题调查中的困惑维度与音乐基础自评，用预设规则匹配建议起点；推荐只作参考，可自行选择其他阶段，但建议先完成必要的先修任务。</p>
          ${routeTasksHtml}
          <div class="stack" style="margin-top:16px">
            <button class="btn btn-primary btn-block" type="button" id="go-rec">开始这条路径 →</button>
            <button class="btn btn-block" type="button" id="go-all">查看全部 3 条路径</button>
            <button class="btn btn-ghost btn-block" type="button" id="export-survey">导出本份匿名问卷 JSON</button>
          </div>
          <div class="toast" id="quiz-toast" role="status" aria-live="polite" style="margin-top:6px"></div>
        </section>

        <p class="notice">本问卷完全匿名，不含个人身份信息；开启匿名同步后，可统计的匿名选项会自动同步至学校端观察台用于统计改进，也可点击上方按钮手动导出 JSON。</p>
        <button class="danger-link" type="button" id="retake">重新填写一次调查</button>
      </div>
    `;

    container.querySelector('#go-rec')?.addEventListener('click', () => navigate(`#route/${route.id}`));
    container.querySelector('#go-all')?.addEventListener('click', () => navigate('#routes'));
    container.querySelector('#export-survey')?.addEventListener('click', () => {
      const payload = {
        survey: 'first-concert-confusion-v1',
        exportedAt: new Date().toISOString(),
        answers: store.getState().profile?.answers || {},
        tags: profile.tags,
        recommendedRouteId: profile.recommendedRouteId,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `first-show-survey-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      const toastEl = container.querySelector('#quiz-toast');
      if (toastEl) {
        toastEl.textContent = '匿名问卷 JSON 已导出 ✓';
        setTimeout(() => { toastEl.textContent = ''; }, 3000);
      }
    });
    container.querySelector('#retake')?.addEventListener('click', () => {
      index = 0;
      answers = {};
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
