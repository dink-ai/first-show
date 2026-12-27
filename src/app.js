import { renderHomeView } from './views/homeView.js';
import { renderQuizView } from './views/quizView.js';
import { renderRoutesView } from './views/routesView.js';
import { renderLearnView } from './views/learnView.js';
import { renderPassportView } from './views/passportView.js';
import { renderWhyView } from './views/whyView.js';
import { renderFinalSurveyView } from './views/finalSurveyView.js';
import { initComplianceModal } from './components/complianceModal.js';
import { initSyncConsentModal } from './components/syncConsentModal.js';
import { initXiaomoCompanion, updateXiaomoCompanion } from './components/xiaomoCompanion.js';
import { store } from './state/store.js';
import { syncClient } from './state/sync.js';
import { ROUTES } from './data/routes.js';

const appEl = document.getElementById('app');

function updateNavProgress() {
  const state = store.getState();
  const stamped = Object.keys(state.stamps || {}).length;
  const total = ROUTES.length || 3;
  const countEl = document.getElementById('nav-stamp-count');
  if (countEl) countEl.textContent = `${stamped}/${total}`;
}

function setActiveNav(key) {
  document.body.dataset.view = key;
  updateXiaomoCompanion(key);
  document.querySelectorAll('.pill-nav-links a').forEach((a) => {
    const isActive = a.dataset.nav === key;
    a.classList.toggle('active', isActive);
    if (isActive) {
      a.setAttribute('aria-current', 'page');
    } else {
      a.removeAttribute('aria-current');
    }
  });
}

export function navigate(hash) {
  const target = hash.startsWith('#') ? hash : `#${hash}`;
  if (window.location.hash === target) {
    render();
  } else {
    window.location.hash = target;
  }
}

function render() {
  const hash = window.location.hash || '';
  window.scrollTo(0, 0);
  updateNavProgress();

  if (hash === '' && !localStorage.getItem('first-show-why-seen')) {
    setActiveNav('why');
    renderWhyView(appEl, navigate);
  } else if (hash === '#home' || hash === '') {
    setActiveNav('home');
    renderHomeView(appEl, navigate);
    initSyncConsentModal();
  } else if (hash === '#quiz') {
    setActiveNav('quiz');
    renderQuizView(appEl, navigate);
  } else if (hash === '#routes') {
    setActiveNav('routes');
    renderRoutesView(appEl, navigate);
  } else if (hash.startsWith('#route/')) {
    setActiveNav('routes');
    document.body.dataset.view = 'learn';
    const routeId = decodeURIComponent(hash.slice('#route/'.length));
    renderLearnView(appEl, routeId, navigate);
  } else if (hash === '#why') {
    setActiveNav('why');
    renderWhyView(appEl, navigate);
  } else if (hash === '#final-survey') {
    setActiveNav('passport');
    renderFinalSurveyView(appEl, navigate);
  } else if (hash === '#passport') {
    setActiveNav('passport');
    renderPassportView(appEl, navigate);
  } else {
    setActiveNav('home');
    renderHomeView(appEl, navigate);
  }
}

store.onChange((reason) => {
  updateNavProgress();
  syncClient.markDirty(reason);
});

window.addEventListener('hashchange', render);

initComplianceModal();
initXiaomoCompanion();
if (localStorage.getItem('first-show-why-seen')) initSyncConsentModal();
render();
