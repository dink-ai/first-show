/* Owned by Codex (feat-routes-audio-quiz) */
import { getRouteById } from '../data/routes.js';
import { createAudioPlayerElement } from '../components/audioPlayer.js';
import { store } from '../state/store.js';

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function getCompletedTaskIds(routeId) {
  return Object.keys(store.getState().completedTasks?.[routeId] || {});
}

function scoreQuiz(questions, form, prefix) {
  const answers = questions.map((item) => {
    const fieldName = prefix ? `${prefix}-${item.id}` : item.id;
    const selected = form.elements[fieldName]?.value;
    return selected === undefined || selected === '' ? null : Number(selected);
  });
  return { answers, score: answers.reduce((total, answer, index) => total + (answer === questions[index].answer ? 1 : 0), 0) };
}

function questionMarkup(item, index, prefix) {
  return `
    <fieldset class="question-block">
      <legend>${index + 1}. ${escapeHtml(item.question)}</legend>
      <div class="option-list">
        ${item.options.map((option, optionIndex) => `
          <label class="option-label">
            <input type="radio" name="${prefix}-${item.id}" value="${optionIndex}" required>
            <span>${escapeHtml(option)}</span>
          </label>
        `).join('')}
      </div>
      <p class="quiz-feedback" data-feedback="${item.id}" hidden></p>
    </fieldset>
  `;
}

function renderProgress(route, completedCount, phaseLabel) {
  const total = route.tasks.length;
  const percent = Math.round((completedCount / total) * 100);
  return `
    <div class="learning-progress" aria-label="学习进度">
      <div class="learning-progress__track"><div class="learning-progress__bar" style="width:${percent}%"></div></div>
      <span>${phaseLabel} · ${completedCount}/${total}</span>
    </div>
  `;
}

function renderTask(container, route, task, taskIndex, navigate, onComplete) {
  const isLastTask = taskIndex >= route.tasks.length - 1;
  container.innerHTML = `
    <article class="task-card card">
      <div>
        <span class="task-card__eyebrow">${escapeHtml(task.eyebrow)}</span>
        <h2>${escapeHtml(task.title)}</h2>
        <p class="task-card__intro">${escapeHtml(task.intro)}</p>
      </div>
      <div class="task-card__guide">
        ${task.guide.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}
      </div>
      <div data-audio-host></div>
      <form class="quiz-form" data-task-quiz>
        <div>
          <span class="learning-kicker">听后小练习</span>
          <p class="task-card__intro">答错也没关系，提示会带你回到听赏线索。</p>
        </div>
        ${task.quiz.map((item, index) => questionMarkup(item, index, `task-${task.id}`)).join('')}
        <div class="task-card__actions">
          <button class="btn btn-primary" type="submit" data-submit-task>核对答案</button>
          <button class="btn btn-primary" type="button" data-next-task hidden>${isLastTask ? '进入路线后测 →' : '进入下一站 →'}</button>
          <button class="btn btn-ghost" type="button" data-back>返回路线</button>
        </div>
        <p class="quiz-feedback" data-task-result hidden></p>
      </form>
    </article>
  `;
  container.querySelector('[data-audio-host]').append(createAudioPlayerElement(task.audio));
  container.querySelector('[data-back]').addEventListener('click', () => navigate('#routes'));
  const nextBtn = container.querySelector('[data-next-task]');
  nextBtn.addEventListener('click', () => onComplete(true));
  container.querySelector('[data-task-quiz]').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const result = scoreQuiz(task.quiz, form, `task-${task.id}`);
    task.quiz.forEach((item, index) => {
      const feedback = form.querySelector(`[data-feedback="${item.id}"]`);
      const correct = result.answers[index] === item.answer;
      feedback.hidden = false;
      feedback.classList.toggle('is-wrong', !correct);
      feedback.textContent = correct ? '答对了，这条听赏线索已经抓住。' : `再听一遍也可以。提示：${item.hint}`;
    });
    const summary = form.querySelector('[data-task-result]');
    summary.hidden = false;
    summary.classList.toggle('is-wrong', result.score < task.quiz.length);
    summary.textContent = result.score === task.quiz.length
      ? '本任务全部答对，继续把耳朵带到下一站。'
      : `你答对 ${result.score}/${task.quiz.length} 题。可以带着上面的提示回听音频再试一次，或直接进入下一站。`;
    form.querySelector('[data-submit-task]').textContent = '重新核对';
    nextBtn.hidden = false;
    store.completeTask(route.id, task.id, result.score, task.quiz.length);
  });
}

function renderPreTest(container, route, navigate, onDone) {
  container.innerHTML = `
    <section class="learning-panel card">
      <span class="learning-kicker">开始前 · 5 题</span>
      <h2>先留下此刻的答案</h2>
      <p>这不是考试，只是给自己留一张出发时的快照。完成后就进入 3 个学 + 练任务。</p>
      <form class="quiz-form" data-pre-form>
        ${route.prePostQuiz.map((item, index) => questionMarkup(item, index, 'pre')).join('')}
        <button class="btn btn-primary" type="submit">保存前测，开始路线</button>
        <p class="quiz-feedback" data-pre-result hidden></p>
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

function renderPostTest(container, route, navigate, onDone) {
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

function renderEfficacy(container, route, postResult, navigate, onDone) {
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
    store.savePostTest(route.id, postResult.score, route.prePostQuiz.length, postResult.answers, scores);
    store.unlockStamp(route.id, reflection);
    onDone({ postScore: postResult.score, reflection, efficacy: scores });
  });
}

function renderCompletion(container, route, preScore, postResult, efficacy, navigate) {
  const delta = postResult.postScore - preScore;
  const deltaLabel = delta > 0 ? `提升 ${delta} 题` : delta === 0 ? '保持稳定' : `这次少 ${Math.abs(delta)} 题`;
  container.innerHTML = `
    <section class="learning-panel card stamp-result">
      <div class="stamp-result__seal">${escapeHtml(route.stampLabel)}</div>
      <span class="learning-kicker">学习护照已更新</span>
      <h2>这一场，已经成为你的经验</h2>
      <p>${escapeHtml(efficacy.reflection)}</p>
      <div class="score-summary" aria-label="前后测成绩">
        <div class="score-summary__item"><span class="score-summary__value">${preScore}/5</span><span class="score-summary__label">前测</span></div>
        <div class="score-summary__item"><span class="score-summary__value">${postResult.postScore}/5</span><span class="score-summary__label">后测</span></div>
        <div class="score-summary__item"><span class="score-summary__value">${deltaLabel}</span><span class="score-summary__label">变化</span></div>
      </div>
      <p class="quiz-feedback">自我效能平均 ${ (efficacy.efficacy.reduce((sum, value) => sum + value, 0) / efficacy.efficacy.length).toFixed(1) } / 5。下次再选一条路线，把好奇心带到现场。</p>
      <div class="learning-actions">
        <button class="btn btn-primary" type="button" data-to-passport>查看我的护照</button>
        <button class="btn btn-ghost" type="button" data-to-routes>探索另一条路线</button>
      </div>
    </section>
  `;
  container.querySelector('[data-to-passport]').addEventListener('click', () => navigate('#passport'));
  container.querySelector('[data-to-routes]').addEventListener('click', () => navigate('#routes'));
}

export function renderLearnView(container, routeId, navigate) {
  const route = getRouteById(routeId);
  let phase = 'pre';
  let taskIndex = 0;
  let preScore = null;
  let postResult = null;
  let efficacyResult = null;
  const completed = new Set(getCompletedTaskIds(route.id));
  const state = store.getState();
  const hasPreTest = Boolean(state.preTests?.[route.id]);
  const hasPostTest = Boolean(state.postTests?.[route.id] && state.efficacy?.[route.id] && state.stamps?.[route.id]);

  if (hasPostTest) {
    phase = 'complete';
    preScore = state.preTests[route.id].score;
    postResult = { postScore: state.postTests[route.id].score, answers: state.postTests[route.id].answers };
    efficacyResult = { efficacy: state.efficacy[route.id].scores, reflection: state.stamps[route.id].reflection };
  } else if (hasPreTest) {
    phase = 'tasks';
    preScore = state.preTests[route.id].score;
    const firstIncomplete = route.tasks.findIndex((task) => !completed.has(task.id));
    taskIndex = firstIncomplete < 0 ? route.tasks.length : firstIncomplete;
  }

  const shell = () => {
    container.innerHTML = `
      <div class="learn-view">
        <section class="learn-hero card">
          <span class="learn-hero__meta">${escapeHtml(route.tag)} · ${escapeHtml(route.duration)}</span>
          <h1>${escapeHtml(route.title)}</h1>
          <p>${escapeHtml(route.summary)}</p>
          <p class="learn-hero__sub">${escapeHtml(route.subtitle)}</p>
          <div data-progress></div>
        </section>
        <div data-phase></div>
      </div>
    `;
  };

  const renderPhase = () => {
    shell();
    const phaseEl = container.querySelector('[data-phase]');
    const progressEl = container.querySelector('[data-progress]');
    const completedCount = route.tasks.filter((task) => completed.has(task.id)).length;
    progressEl.innerHTML = renderProgress(route, phase === 'pre' ? 0 : completedCount, phase === 'complete' ? '已完成' : phase === 'pre' ? '准备' : '学 + 练');
    if (phase === 'pre') {
      renderPreTest(phaseEl, route, navigate, () => {
        const saved = store.getState().preTests[route.id];
        preScore = saved.score;
        phase = 'tasks';
        taskIndex = 0;
        renderPhase();
      });
    } else if (phase === 'tasks') {
      if (taskIndex >= route.tasks.length) {
        phase = 'post';
        renderPhase();
        return;
      }
      renderTask(phaseEl, route, route.tasks[taskIndex], taskIndex, navigate, (completedNow) => {
        if (completedNow) completed.add(route.tasks[taskIndex].id);
        if (completedNow && taskIndex < route.tasks.length - 1) taskIndex += 1;
        else if (completedNow) phase = 'post';
        renderPhase();
      });
    } else if (phase === 'post') {
      renderPostTest(phaseEl, route, navigate, (result) => {
        postResult = { postScore: result.score, answers: result.answers };
        phase = 'efficacy';
        renderPhase();
      });
    } else if (phase === 'efficacy') {
      renderEfficacy(phaseEl, route, postResult, navigate, (result) => {
        efficacyResult = result;
        phase = 'complete';
        renderPhase();
      });
    } else {
      renderCompletion(phaseEl, route, preScore, postResult, efficacyResult, navigate);
    }
  };

  renderPhase();
}
