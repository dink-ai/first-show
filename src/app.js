import { renderHomeView } from './views/homeView.js';
import { renderQuizView } from './views/quizView.js';
import { renderRoutesView } from './views/routesView.js';
import { renderLearnView } from './views/learnView.js';
import { renderPassportView } from './views/passportView.js';
import { initComplianceModal } from './components/complianceModal.js';
import { initSyncConsentModal } from './components/syncConsentModal.js';
import { store } from './state/store.js';
import { syncClient } from './state/sync.js';
import { ROUTES } from './data/routes.js';

const appEl = document.getElementById('app');
const sidebarEl = document.getElementById('sidebar');
const backdropEl = document.getElementById('sidebar-backdrop');
const openBtn = document.getElementById('sidebar-open');
const closeBtn = document.getElementById('sidebar-close');

function setSidebarOpen(open) {
  if (!sidebarEl || !backdropEl) return;
  sidebarEl.classList.toggle('is-open', open);
  backdropEl.hidden = !open;
  openBtn?.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('sidebar-locked', open);
}

function updateSidebarProgress() {
  const state = store.getState();
  const stamped = Object.keys(state.stamps || {}).length;
  const total = ROUTES.length || 3;
  const countEl = document.getElementById('sidebar-stamp-count');
  const fillEl = document.getElementById('sidebar-stamp-fill');
  if (countEl) countEl.textContent = `${stamped} / ${total}`;
  if (fillEl) fillEl.style.width = `${Math.round((stamped / total) * 100)}%`;
}

function setActiveNav(key) {
  document.querySelectorAll('.sidebar-nav a').forEach((a) => {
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
  setSidebarOpen(false);
  const target = hash.startsWith('#') ? hash : `#${hash}`;
  if (window.location.hash === target) {
    render();
  } else {
    window.location.hash = target;
  }
}

function render() {
  const hash = window.location.hash || '#home';
  window.scrollTo(0, 0);
  updateSidebarProgress();

  if (hash === '#home' || hash === '') {
    setActiveNav('home');
    renderHomeView(appEl, navigate);
  } else if (hash === '#quiz') {
    setActiveNav('quiz');
    renderQuizView(appEl, navigate);
  } else if (hash === '#routes') {
    setActiveNav('routes');
    renderRoutesView(appEl, navigate);
  } else if (hash.startsWith('#route/')) {
    setActiveNav('routes');
    const routeId = decodeURIComponent(hash.slice('#route/'.length));
    renderLearnView(appEl, routeId, navigate);
  } else if (hash === '#passport') {
    setActiveNav('passport');
    renderPassportView(appEl, navigate);
  } else {
    setActiveNav('home');
    renderHomeView(appEl, navigate);
  }
}

function updateSyncUi(status = syncClient.getStatus()) {
  const toggle = document.getElementById('sync-toggle');
  const pill = document.getElementById('sync-pill');
  const text = document.getElementById('sync-status-text');
  const retryBtn = document.getElementById('sync-retry-btn');
  if (toggle) toggle.checked = status.enabled;
  if (pill) pill.dataset.state = status.state;
  if (text) text.textContent = status.label;
  if (retryBtn) retryBtn.hidden = !(status.enabled && status.state === 'pending');
}

document.getElementById('sync-toggle')?.addEventListener('change', (e) => {
  syncClient.setEnabled(e.target.checked);
});
document.getElementById('sync-retry-btn')?.addEventListener('click', () => {
  syncClient.syncNow('manual-retry');
});

store.onChange((reason) => {
  updateSidebarProgress();
  syncClient.markDirty(reason);
});
syncClient.subscribe(updateSyncUi);
updateSyncUi();

openBtn?.addEventListener('click', () => setSidebarOpen(true));
closeBtn?.addEventListener('click', () => setSidebarOpen(false));
backdropEl?.addEventListener('click', () => setSidebarOpen(false));
sidebarEl?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setSidebarOpen(false));
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setSidebarOpen(false);
});
window.addEventListener('hashchange', render);

initComplianceModal();
initSyncConsentModal();
render();
