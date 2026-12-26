import {
  FINAL_SURVEY_SECTIONS, FINAL_SURVEY_ITEMS, FINAL_SURVEY_TOTAL,
  loadFinalSurvey, saveFinalSurvey,
} from '../data/finalSurvey.js';
import { store } from '../state/store.js';
import { syncClient } from '../state/sync.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

export function renderFinalSurveyView(container, navigate) {
  const state = store.getState();
  const stampCount = Object.keys(state.stamps || {}).length;
  let saved = loadFinalSurvey() || {};
  let answers = { ...(saved?.answers || {}) };
  let submitted = Boolean(saved?.submittedAt);
  let editing = !submitted;

  function answeredCount() {
    return FINAL_SURVEY_ITEMS.filter((it) => {
      const v = answers[it.id];
      return v !== undefined && v !== null && String(v).trim() !== '';
    }).length;
  }

  function itemHtml(section, item, index) {
    const val = answers[item.id];
    let control = '';
    if (item.type === 'likert') {
      control = `<div class="fs-scale" role="radiogroup" aria-label="${esc(item.zh)}">
        ${Array.from({ length: section.scale }, (_, i) => i + 1).map((n) => `
          <button type="button" class="fs-opt ${Number(val) === n ? 'is-on' : ''}" data-item="${item.id}" data-value="${n}" aria-pressed="${Number(val) === n}">${n}</button>`).join('')}
      </div>
      <div class="fs-scale-labels"><span>${esc(section.lowLabel)}</span><span>${esc(section.highLabel)}</span></div>`;
    } else if (item.type === 'choice') {
      control = `<div class="fs-choices">${item.options.map((o) => `
        <button type="button" class="fs-choice ${val === o ? 'is-on' : ''}" data-item="${item.id}" data-value="${esc(o)}" aria-pressed="${val === o}">${esc(o)}</button>`).join('')}</div>`;
    } else {
      control = `<input class="fs-number" type="number" inputmode="numeric" min="${item.min}" max="${item.max}"
        data-item="${item.id}" value="${esc(val ?? '')}" placeholder="${esc(item.placeholder || '')}" aria-label="${esc(item.zh)}" />`;
    }
    return `<div class="fs-item" id="fs-${item.id}">
      <p class="fs-en">${index + 1}. ${esc(item.en)}</p>
      <p class="fs-zh">${index + 1}. ${esc(item.zh)}</p>
      ${control}
    </div>`;
  }

  function render() {
    const done = answeredCount();
    const pct = Math.round((done / FINAL_SURVEY_TOTAL) * 100);
    let idx = 0;
    const sectionsHtml = FINAL_SURVEY_SECTIONS.map((section) => `
      <section class="card fs-section">
        ${section.items.map((it) => itemHtml(section, it, idx++)).join('')}
      </section>`).join('');

    container.innerHTML = `
    <div class="view fs-view">
      <section class="page-intro">
        <p class="small" style="letter-spacing:.3em;color:var(--seal-red);font-weight:700;margin:0 0 8px">收集册 · 收束调查</p>
        <h1>收束调查（28 题）</h1>
        <div class="fs-lead">
          <p>亲爱的同学：</p>
          <p>你好！本问卷旨在了解同学们日常的音乐情感体验。问卷无对错之分，请根据实际情况真实填写。</p>
          <p>你的回答将被严格保密，仅限科研使用，不涉及个人识别信息，绝不提供给老师、家长或同学。研究报告中仅呈现总体统计结果。请独立作答，避免空题或随意填写。</p>
        </div>
      </section>

      ${stampCount < 3 ? `
      <section class="card fs-locked">
        <h2>尚未解锁</h2>
        <p>收束调查在收集册集齐 3/3 枚印章后开启。你已集齐 ${stampCount}/3，请先完成三条路径并在收集册上盖章。</p>
        <button class="btn btn-primary" type="button" id="fs-back">回到收集册</button>
      </section>` : submitted && !editing ? `
      <section class="card fs-done">
        <h2>收束调查已完成 ✓</h2>
        <p class="small muted">提交时间：${esc(new Date(saved.submittedAt).toLocaleString('zh-CN'))}。答案保存在本机${syncClient.isEnabled() ? '，并已按你同意的匿名同步上报（无姓名学号）' : '；未开启匿名同步，仅存本机'}。</p>
        <p>谢谢你的填写，已答 ${answeredCount()} / ${FINAL_SURVEY_TOTAL} 题。</p>
        <div class="fs-actions">
          <button class="btn" type="button" id="fs-refill">重新填写</button>
          <button class="btn btn-primary" type="button" id="fs-back">回到收集册</button>
        </div>
      </section>` : `
      <div class="fs-progress-wrap" aria-label="答题进度">
        <div class="fs-progress-track"><div class="fs-progress-fill" style="width:${pct}%"></div></div>
        <span class="fs-progress-text">已答 ${done} / ${FINAL_SURVEY_TOTAL}</span>
      </div>
      ${sectionsHtml}
      <p class="fs-toast" id="fs-toast" role="status" aria-live="polite"></p>
      <button class="btn btn-primary btn-block fs-submit" type="button" id="fs-submit" ${done < FINAL_SURVEY_TOTAL ? 'disabled' : ''}>
        ${done < FINAL_SURVEY_TOTAL ? `还差 ${FINAL_SURVEY_TOTAL - done} 题，答完即可提交` : '提交收束调查'}
      </button>
      <button class="btn btn-block" type="button" id="fs-back">回到收集册</button>`}

    </div>`;

    container.querySelector('#fs-back')?.addEventListener('click', () => navigate('#passport'));
    container.querySelector('#fs-refill')?.addEventListener('click', () => { editing = true; render(); window.scrollTo(0, 0); });

    container.querySelectorAll('[data-item][data-value]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.item;
        const item = FINAL_SURVEY_ITEMS.find((x) => x.id === id);
        answers[id] = item?.type === 'likert' ? Number(btn.dataset.value) : btn.dataset.value;
        render();
        document.getElementById(`fs-${id}`)?.scrollIntoView({ block: 'center' });
      });
    });
    container.querySelectorAll('.fs-number').forEach((input) => {
      input.addEventListener('input', () => {
        answers[input.dataset.item] = input.value === '' ? '' : Number(input.value);
        const d = answeredCount();
        const fill = container.querySelector('.fs-progress-fill');
        const text = container.querySelector('.fs-progress-text');
        const submit = container.querySelector('#fs-submit');
        if (fill) fill.style.width = `${Math.round((d / FINAL_SURVEY_TOTAL) * 100)}%`;
        if (text) text.textContent = `已答 ${d} / ${FINAL_SURVEY_TOTAL}`;
        if (submit) {
          submit.disabled = d < FINAL_SURVEY_TOTAL;
          submit.textContent = d < FINAL_SURVEY_TOTAL ? `还差 ${FINAL_SURVEY_TOTAL - d} 题，答完即可提交` : '提交收束调查';
        }
      });
    });

    container.querySelector('#fs-submit')?.addEventListener('click', () => {
      if (answeredCount() < FINAL_SURVEY_TOTAL) return;
      const record = saveFinalSurvey(answers);
      saved = record;
      submitted = true;
      editing = false;
      try { syncClient.markDirty('final-survey'); } catch { /* 失败不阻塞 */ }
      render();
      window.scrollTo(0, 0);
    });
  }

  render();
}
