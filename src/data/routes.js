/* Owned by Codex (feat-routes-audio-quiz) */
export const ROUTES = [
  {
    id: 'concert-hall',
    title: '第一次进音乐厅',
    subtitle: '乐器 / 声部 / 礼仪 / 听什么',
    duration: '约 15 分钟',
    tag: '新手零门槛',
    stampLabel: '初入乐厅',
    summary: '打破“怕听不懂、怕鼓错掌”的顾虑，用 3 个短任务带你听懂管弦乐队的层次与现场礼仪。',
    tasks: [],
    prePostQuiz: [],
    efficacyQuestions: [],
  },
  {
    id: 'china-in-songs',
    title: '歌声里的中国',
    subtitle: '3 首作品 / 背景 / 版本比较',
    duration: '约 15 分钟',
    tag: '人文声乐',
    stampLabel: '声动山河',
    summary: '通过 3 首经典声乐与民族合唱作品，学会从时代语境、唱法与版本差异听懂中国声音。',
    tasks: [],
    prePostQuiz: [],
    efficacyQuestions: [],
  },
  {
    id: 'film-to-symphony',
    title: '电影配乐→交响乐',
    subtitle: '熟悉旋律 / 主题 / 配器 / 现场',
    duration: '约 15 分钟',
    tag: '从熟悉出发',
    stampLabel: '银幕交响',
    summary: '从你早已耳熟能详的电影配乐切入，拆解动机变形与配器色彩，丝滑走进交响音乐会现场。',
    tasks: [],
    prePostQuiz: [],
    efficacyQuestions: [],
  },
];

export function getRouteById(id) {
  return ROUTES.find((r) => r.id === id) || ROUTES[0];
}
