/* Owned by Codex (feat-routes-audio-quiz) */
import { getRouteById, ROUTES } from '../data/routes.js';
import { playStampCelebration } from '../components/stampCelebration.js';
import { createConcertStage3D } from '../components/scene3d.js';
import { store } from '../state/store.js';

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

const STAGE_NAMES = {
  'concert-hall': '路径一 · 初聆入厅（研究 → 转化）',
  'china-in-songs': '路径二 · 细赏入心（理解）',
  'film-to-symphony': '路径三 · 实践入戏（实践）',
};

function getCompletedTaskIds(routeId) {
  return Object.keys(store.getState().completedTasks?.[routeId] || {});
}

function countCorrectAnswers(questions, answers) {
  return questions.reduce((total, item, index) => total + (answers[index] === item.answer ? 1 : 0), 0);
}

function getSavedScore(questions, test) {
  if (Number.isFinite(test?.score)) return test.score;
  // Older post-tests can have complete answers but no persisted score.
  return Array.isArray(test?.answers) ? countCorrectAnswers(questions, test.answers) : null;
}

function scoreQuiz(questions, form, prefix) {
  const answers = questions.map((item) => {
    const fieldName = prefix ? `${prefix}-${item.id}` : item.id;
    const selected = form.elements[fieldName]?.value;
    return selected === undefined || selected === '' ? null : Number(selected);
  });
  return { answers, score: countCorrectAnswers(questions, answers) };
}

function questionMarkup(item, index, prefix) {
  return `
    <fieldset class="question-block" aria-describedby="${prefix}-${item.id}-feedback">
      <legend>${index + 1}. ${escapeHtml(item.question)}</legend>
      <div class="option-list">
        ${item.options.map((option, optionIndex) => `
          <label class="option-label">
            <input type="radio" name="${prefix}-${item.id}" value="${optionIndex}" required>
            <span>${escapeHtml(option)}</span>
          </label>
        `).join('')}
      </div>
      <p class="quiz-feedback" id="${prefix}-${item.id}-feedback" data-feedback="${item.id}" hidden></p>
    </fieldset>
  `;
}

function renderProgress(route, phase, taskIndex) {
  const steps = ['前测', ...route.tasks.map((_, index) => `任务${index + 1}`), '后测', '自评', '盖章'];
  const current = { pre: 0, tasks: taskIndex + 1, post: steps.length - 3, efficacy: steps.length - 2, complete: steps.length - 1 }[phase];
  return `
    <ol class="learning-progress" role="list" aria-label="学习阶段">
      ${steps.map((label, index) => {
        const isDone = index < current || phase === 'complete';
        const isCurrent = index === current;
        return `
          <li class="learning-progress__step${isDone ? ' is-complete' : ''}" ${isCurrent ? 'aria-current="step"' : ''}>
            <span class="learning-progress__marker" aria-hidden="true">${isDone ? '✓' : index + 1}</span>
            <span>${label}${isDone ? '<span class="learning-visually-hidden">，已完成</span>' : ''}</span>
          </li>
        `;
      }).join('')}
    </ol>
  `;
}

function renderTask(container, route, task, isLastTask, navigate, onNext) {
  const cues = task.audio?.cues || [];
  const cuesHtml = cues.length
    ? `
      <section class="task-cues" aria-label="现场抓手">
        <h3 class="task-cues__title">现场抓手 · 听什么看什么</h3>
        <ol class="task-cues__list">
          ${cues.map((c, idx) => `
            <li class="task-cues__item">
              <span class="task-cues__num">0${idx + 1}</span>
              <div>
                <strong>${escapeHtml(c.label)}</strong>
                <p>${escapeHtml(c.text)}</p>
              </div>
            </li>
          `).join('')}
        </ol>
      </section>
    `
    : '';

  container.innerHTML = `
    <article class="task-card card">
      <header class="task-card__head">
        <span class="task-card__eyebrow">${escapeHtml(task.eyebrow)}</span>
        <h2>${escapeHtml(task.title)}</h2>
        <p class="task-card__intro">${escapeHtml(task.intro)}</p>
      </header>
      <div class="task-card__guide">
        ${task.guide.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}
      </div>
      <div data-stage3d-host></div>
      ${cuesHtml}
      <form class="quiz-form" data-task-quiz>
        <div class="task-card__quiz-head">
          <h3>随堂小练习</h3>
          <p class="task-card__intro">答错也没关系，提示会带你回到导览要点。</p>
        </div>
        ${task.quiz.map((item, index) => questionMarkup(item, index, `task-${task.id}`)).join('')}
        <div class="task-card__actions">
          <button class="btn btn-primary" type="submit" data-submit-task>核对答案</button>
          <button class="btn btn-primary" type="button" data-next-task hidden>${isLastTask ? '进入路线后测 →' : '进入下一站 →'}</button>
          <button class="btn btn-ghost" type="button" data-back>返回路线</button>
        </div>
        <div role="status"><p class="quiz-feedback quiz-feedback--summary" data-task-result hidden></p></div>
      </form>
    </article>
  `;
  const stageHost = container.querySelector('[data-stage3d-host]');
  if (stageHost) {
    const initSec = task.id === 'see-the-stage' ? 'conductor' : task.id === 'listen-in-layers' ? 'strings' : 'woodwinds';
    stageHost.append(createConcertStage3D({ initialSection: initSec, title: '3D 舞台声部定位（可拖拽旋转）' }));
  }
  container.querySelector('[data-back]').addEventListener('click', () => navigate('#routes'));
  const nextBtn = container.querySelector('[data-next-task]');
  nextBtn.addEventListener('click', onNext);
  const form = container.querySelector('[data-task-quiz]');
  const summary = form.querySelector('[data-task-result]');
  form.addEventListener('change', (event) => {
    const question = event.target.closest('[data-result]');
    if (!question) return;
    delete question.dataset.result;
    const feedback = question.querySelector('[data-feedback]');
    feedback.hidden = true;
    feedback.textContent = '';
    summary.hidden = true;
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = scoreQuiz(task.quiz, form, `task-${task.id}`);
    task.quiz.forEach((item, index) => {
      const feedback = form.querySelector(`[data-feedback="${item.id}"]`);
      const correct = result.answers[index] === item.answer;
      feedback.closest('.question-block').dataset.result = correct ? 'correct' : 'wrong';
      feedback.hidden = false;
      feedback.classList.toggle('is-wrong', !correct);
      const label = document.createElement('strong');
      label.textContent = correct ? '✓ 答对了' : '导览提示';
      feedback.replaceChildren(label, document.createTextNode(correct ? '这条听赏线索已经抓住。' : item.hint));
    });
    summary.hidden = false;
    summary.classList.toggle('is-wrong', result.score < task.quiz.length);
    summary.textContent = result.score === task.quiz.length
      ? '本任务全部答对，继续带着这套观察方法进入下一站。'
      : `你答对 ${result.score}/${task.quiz.length} 题。可以结合上面的提示再试一次，或直接进入下一站。`;
    const submitButton = form.querySelector('[data-submit-task]');
    submitButton.textContent = '重新核对';
    submitButton.classList.replace('btn-primary', 'btn-ghost');
    nextBtn.hidden = false;
    store.completeTask(route.id, task.id, result.score, task.quiz.length);
  });
}

function renderPreTest(container, route, onDone) {
  container.innerHTML = `
    <section class="learning-panel card">
      <span class="learning-kicker">开始前 · 5 题</span>
      <h2>先留下此刻的答案</h2>
      <p>这不是考试，只是给自己留一张出发时的快照。完成后就进入 3 个学 + 练任务。</p>
      <form class="quiz-form" data-pre-form>
        ${route.prePostQuiz.map((item, index) => questionMarkup(item, index, 'pre')).join('')}
        <button class="btn btn-primary" type="submit">保存前测，开始路线</button>
      </form>
    </section>
  `;
  container.querySelector('[data-pre-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const result = scoreQuiz(route.prePostQuiz, event.currentTarget, 'pre');
    store.savePreTest(route.id, result.score, route.prePostQuiz.length, result.answers);
    onDone();
  });
}

function renderPostTest(container, route, onDone) {
  container.innerHTML = `
    <section class="learning-panel card">
      <span class="learning-kicker">路线完成 · 后测</span>
      <h2>再答一次，看见自己的变化</h2>
      <p>沿用同一组 5 题，答案会和前测并排保存。接着还有 3 个自我效能刻度。</p>
      <form class="quiz-form" data-post-form>
        ${route.prePostQuiz.map((item, index) => questionMarkup(item, index, 'post')).join('')}
        <button class="btn btn-primary" type="submit">保存后测，继续自评</button>
      </form>
    </section>
  `;
  container.querySelector('[data-post-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const result = scoreQuiz(route.prePostQuiz, event.currentTarget, 'post');
    onDone(result);
  });
}

function renderEfficacy(container, route, postResult, onDone) {
  container.innerHTML = `
    <section class="learning-panel card">
      <span class="learning-kicker">最后一小步 · 自我效能</span>
      <h2>现在的你，有多大把握？</h2>
      <p>每题选择 1—5 分，没有标准答案。它记录的是你的感觉。</p>
      <form class="efficacy-form" data-efficacy-form>
        ${route.efficacyQuestions.map((item, index) => `
          <fieldset class="question-block">
            <legend>${index + 1}. ${escapeHtml(item.prompt)}</legend>
            <div class="option-list efficacy-options">
              ${[1, 2, 3, 4, 5].map((value) => `
                <label class="option-label">
                  <input type="radio" name="${item.id}" value="${value}" required>
                  <span>${value}${value === 1 ? ` · ${escapeHtml(item.anchors[0])}` : value === 5 ? ` · ${escapeHtml(item.anchors[1])}` : ''}</span>
                </label>
              `).join('')}
            </div>
          </fieldset>
        `).join('')}
        <label class="question-block">
          <span class="learning-kicker">一句反思</span>
          <textarea name="reflection" rows="3" maxlength="120" placeholder="我今天带走的一件事是……" required></textarea>
        </label>
        <button class="btn btn-primary" type="submit">完成路线并盖章</button>
      </form>
    </section>
  `;
  container.querySelector('[data-efficacy-form]').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const scores = route.efficacyQuestions.map((item) => Number(form.elements[item.id].value));
    const reflection = form.elements.reflection.value.trim();
    const wasStamped = Boolean(store.getState().stamps?.[route.id]);
    store.savePostTest(route.id, postResult.score, route.prePostQuiz.length, postResult.answers, scores);
    store.unlockStamp(route.id, reflection);
    const stampCount = Object.keys(store.getState().stamps || {}).length;
    onDone({ reflection, efficacy: scores, isNewStamp: !wasStamped, stampCount });
  });
}

function renderCompletion(container, route, preScore, postScore, efficacy, navigate, animateSeal, celebration = null) {
  const total = route.prePostQuiz.length;
  const delta = preScore === null || postScore === null ? null : postScore - preScore;
  const deltaLabel = delta === null ? '' : delta > 0 ? `多答对 ${delta} 题` : delta === 0 ? '答对题数持平' : `少答对 ${Math.abs(delta)} 题`;
  const scoreRow = (label, score, scoreClass) => `
    <div class="score-summary__row ${scoreClass}">
      <span class="score-summary__label">${label}</span>
      <div class="score-summary__track" aria-hidden="true">
        ${Array.from({ length: total }, (_, index) => `<span${index < score ? ' class="is-earned"' : ''}></span>`).join('')}
      </div>
      <span class="score-summary__value">${score === null ? '暂无成绩' : `${score}/${total}`}</span>
    </div>
  `;
  container.innerHTML = `
    <section class="learning-panel card stamp-result">
      <header class="stamp-result__head">
        <div>
          <span class="learning-kicker">学习收集册已盖章</span>
          <h2>这一场，已经成为你的经验</h2>
        </div>
        <div class="stamp-result__seal${animateSeal ? ' is-new' : ''}" role="img" aria-label="${escapeHtml(route.stampLabel)}印章"><span class="stamp-seal-grid" aria-hidden="true">${[2,0,3,1].map((i)=>`<span>${escapeHtml([...route.stampLabel][i]||'')}</span>`).join('')}</span><span class="stamp-seal-xiaomo" aria-hidden="true"><span>小</span><span>茉</span></span></div>
      </header>
      <div class="xiaomo-celebrate${animateSeal ? ' is-new' : ''}">
        <img class="xiaomo-celebrate-avatar" src="assets/xiaomo-avatar.jpg" alt="小茉" width="300" height="300" />
        <p class="xiaomo-celebrate-text"><strong>小茉</strong>：${escapeHtml(STAGE_NAMES[route.id] || route.stampLabel)} 已完成，印章盖好啦。这一场的经验，属于你了。</p>
      </div>
      ${efficacy.reflection ? `<blockquote class="stamp-result__reflection">${escapeHtml(efficacy.reflection)}</blockquote>` : ''}
      <section class="score-summary" aria-label="前后测成绩">
        <div class="score-summary__head">
          <h3>前后测成绩</h3>
          ${deltaLabel ? `<p>${deltaLabel}</p>` : ''}
        </div>
        ${scoreRow('前测', preScore, 'score-summary__row--pre')}
        ${scoreRow('后测', postScore, 'score-summary__row--post')}
      </section>
      <p class="quiz-feedback">自我效能平均 ${ (efficacy.efficacy.reduce((sum, value) => sum + value, 0) / efficacy.efficacy.length).toFixed(1) } / 5。下次再选一条路线，把好奇心带到现场。</p>
      <div class="learning-actions">
        <button class="btn btn-primary" type="button" data-to-passport>查看我的收集册</button>
        <button class="btn btn-ghost" type="button" data-to-routes>探索另一条路线</button>
      </div>
    </section>
  `;
  container.querySelector('[data-to-passport]').addEventListener('click', () => navigate('#passport'));
  container.querySelector('[data-to-routes]').addEventListener('click', () => navigate('#routes'));
  if (celebration?.isNewStamp) {
    const complete = celebration.stampCount >= ROUTES.length;
    setTimeout(() => playStampCelebration({
      label: route.stampLabel,
      stageName: STAGE_NAMES[route.id] || route.title,
      complete,
      allLabels: ROUTES.map((r) => r.stampLabel),
      count: celebration.stampCount,
      total: ROUTES.length,
    }), 350);
  }
}

export function renderLearnView(container, routeId, navigate) {
  const route = getRouteById(routeId);
  let phase = 'pre';
  let taskIndex = 0;
  let preScore = null;
  let postResult = null;
  let efficacyResult = null;
  let animateSeal = false;
  let celebration = null;
  const state = store.getState();
  const hasPreTest = Boolean(state.preTests?.[route.id]);
  const hasPostTest = Boolean(state.postTests?.[route.id] && state.efficacy?.[route.id] && state.stamps?.[route.id]);

  if (hasPostTest) {
    phase = 'complete';
    preScore = getSavedScore(route.prePostQuiz, state.preTests?.[route.id]);
    postResult = { score: getSavedScore(route.prePostQuiz, state.postTests[route.id]) };
    efficacyResult = { efficacy: state.efficacy[route.id].scores, reflection: state.stamps[route.id].reflection };
  } else if (hasPreTest) {
    phase = 'tasks';
    preScore = getSavedScore(route.prePostQuiz, state.preTests[route.id]);
    const completed = new Set(getCompletedTaskIds(route.id));
    const firstIncomplete = route.tasks.findIndex((task) => !completed.has(task.id));
    if (firstIncomplete < 0) phase = 'post';
    else taskIndex = firstIncomplete;
  }

  const shell = () => {
    container.innerHTML = `
      <div class="learn-view">
        <section class="learn-hero card">
          <span class="learn-hero__meta">${escapeHtml(route.tag)} · ${escapeHtml(route.duration)}</span>
          <h1>${escapeHtml(route.title)}</h1>
          <p>${escapeHtml(route.summary)}</p>
          <p class="learn-hero__sub">${escapeHtml(route.subtitle)}</p>
          <p class="small" style="color:var(--seal-red);font-weight:700;margin-top:8px">${escapeHtml(route.chain || '')}</p>
          <div class="dual-task">
            <div><span class="dual-task-tag">专业学生任务</span><p>${escapeHtml(route.proTask || '')}</p></div>
            <div><span class="dual-task-tag alt">非专业学生任务</span><p>${escapeHtml(route.nonProTask || '')}</p></div>
          </div>
          <p class="small muted" style="margin-top:8px">本阶段约 15 分钟为初步体验；艺术创作与线下实践可延伸至课外。</p>
          ${renderProgress(route, phase, taskIndex)}
        </section>
        <div data-phase></div>
      </div>
    `;
  };

  const renderPhase = (focusHeading = false) => {
    shell();
    const phaseEl = container.querySelector('[data-phase]');
    if (phase === 'pre') {
      renderPreTest(phaseEl, route, () => {
        const saved = store.getState().preTests[route.id];
        preScore = saved.score;
        phase = 'tasks';
        taskIndex = 0;
        renderPhase(true);
      });
    } else if (phase === 'tasks') {
      const isLastTask = taskIndex === route.tasks.length - 1;
      renderTask(phaseEl, route, route.tasks[taskIndex], isLastTask, navigate, () => {
        if (isLastTask) phase = 'post';
        else taskIndex += 1;
        renderPhase(true);
      });
    } else if (phase === 'post') {
      renderPostTest(phaseEl, route, (result) => {
        postResult = result;
        phase = 'efficacy';
        renderPhase(true);
      });
    } else if (phase === 'efficacy') {
      renderEfficacy(phaseEl, route, postResult, (result) => {
        efficacyResult = result;
        animateSeal = result.isNewStamp;
        celebration = result;
        phase = 'complete';
        renderPhase(true);
      });
    } else {
      renderCompletion(phaseEl, route, preScore, postResult.score, efficacyResult, navigate, animateSeal, celebration);
    }
    if (focusHeading) {
      const heading = phaseEl.querySelector('h2');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  };

  renderPhase();
}
