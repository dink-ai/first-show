/* 收束调查 28 题 */
export const FINAL_SURVEY_KEY = 'first-show-final-survey';

const likert = (id, en, zh, extra = {}) => ({ id, en, zh, type: 'likert', ...extra });

export const FINAL_SURVEY_SECTIONS = [
  {
    id: 'pu',
    scale: 7,
    lowLabel: '1 非常不同意',
    highLabel: '7 非常同意',
    items: [
      likert('PU1', 'Using this platform in my job would enable me to accomplish tasks more quickly.', '在我的工作中使用该平台能让我更快地完成任务。'),
      likert('PU2', 'Using this platform would improve my job performance.', '使用该平台能改善我的工作表现。'),
      likert('PU3', 'Using this platform in my job would increase my productivity.', '在我的工作中使用该平台能提高我的生产率。'),
      likert('PU4', 'Using this platform would enhance my effectiveness on the job.', '使用该平台能增强我在工作中的成效。'),
      likert('PU5', 'Using this platform would make it easier to do my job.', '使用该平台能让我更容易地完成工作。'),
      likert('PU6', 'I would find this platform useful in my job.', '我会觉得该平台在我的工作中很有用。'),
    ],
  },
  {
    id: 'imi',
    scale: 7,
    lowLabel: '1 完全不符合',
    highLabel: '7 非常符合',
    items: [
      likert('IM1', 'I enjoyed doing this activity very much.', '我非常享受这项活动。'),
      likert('IM2', 'This activity was fun to do.', '这项活动做起来很有乐趣。'),
      likert('IM3', 'I thought this was a boring activity.', '我认为这是一项乏味的活动。', { reverse: true }),
      likert('IM4', 'This activity did not hold my attention at all.', '这项活动完全无法吸引我的注意力。', { reverse: true }),
      likert('IM5', 'I would describe this activity as very interesting.', '我会把这项活动描述为非常有趣。'),
      likert('IM6', 'I thought this activity was quite enjoyable.', '我觉得这项活动相当令人愉悦。'),
      likert('IM7', 'While I was doing this activity, I was thinking about how much I enjoyed it.', '在做这项活动时，我在想自己有多享受它。'),
    ],
  },
  {
    id: 'gems',
    scale: 5,
    lowLabel: '1 完全没有',
    highLabel: '5 非常强烈',
    items: [
      likert('GE1', 'Wonder', '惊叹'),
      likert('GE2', 'Transcendence', '超越感'),
      likert('GE3', 'Tenderness', '温柔感'),
      likert('GE4', 'Nostalgia', '怀旧感'),
      likert('GE5', 'Peacefulness', '宁静感'),
      likert('GE6', 'Power', '力量感'),
      likert('GE7', 'Joyful Activation', '欢欣与活跃感'),
      likert('GE8', 'Tension', '紧张感'),
      likert('GE9', 'Sadness', '悲伤感'),
    ],
  },
  {
    id: 'background',
    items: [
      { id: 'W1', en: 'Are you majoring in a music-related field?', zh: '您是否就读于音乐相关专业？', type: 'choice', options: ['否', '是'] },
      { id: 'B1', en: 'What is your age?', zh: '您的年龄（周岁）？', type: 'choice', options: ['18', '19', '20', '21', '22', '23'] },
      { id: 'B2', en: 'What is your gender?', zh: '您的性别？', type: 'choice', options: ['男', '女'] },
      { id: 'B3', en: 'What year are you in?', zh: '您目前的年级？', type: 'choice', options: ['大一', '大二', '大三', '大四', '大五'] },
      { id: 'B4', en: 'How many years of systematic music training have you received?', zh: '累计接受系统音乐训练多少年？（未接受过填 0）', type: 'number', min: 0, max: 60, placeholder: '如 0' },
      { id: 'B5', en: 'How often have you used AI tools in the past month?', zh: '过去一个月使用 AI 工具的频率？', type: 'choice', options: ['从未', '少于每周', '每周', '几乎每天', '每天多次'] },
    ],
  },
];

export const FINAL_SURVEY_ITEMS = FINAL_SURVEY_SECTIONS.flatMap((s) => s.items);
export const FINAL_SURVEY_TOTAL = FINAL_SURVEY_ITEMS.length; // 28

export function loadFinalSurvey() {
  try {
    const raw = localStorage.getItem(FINAL_SURVEY_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function saveFinalSurvey(answers) {
  const record = { answers, submittedAt: new Date().toISOString() };
  try { localStorage.setItem(FINAL_SURVEY_KEY, JSON.stringify(record)); } catch { /* ignore */ }
  return record;
}

const mean = (nums) => (nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null);

export function scoreFinalSurvey(answers = {}) {
  const pu = mean(['PU1','PU2','PU3','PU4','PU5','PU6'].map((k) => Number(answers[k])).filter(Number.isFinite));
  const imi = mean(['IM1','IM2','IM3','IM4','IM5','IM6','IM7'].map((k) => {
    const v = Number(answers[k]);
    return (k === 'IM3' || k === 'IM4') ? 8 - v : v;
  }).filter(Number.isFinite));
  const gems = {};
  for (const k of ['GE1','GE2','GE3','GE4','GE5','GE6','GE7','GE8','GE9']) gems[k] = Number(answers[k]) || null;
  const sublimity = mean(['GE1','GE2','GE3','GE4','GE5'].map((k) => Number(answers[k])).filter(Number.isFinite));
  return { pu, imi, gems, sublimity };
}
