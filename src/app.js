import { renderHomeView } from './views/homeView.js';
import { renderQuizView } from './views/quizView.js';
import { renderRoutesView } from './views/routesView.js';
import { renderLearnView } from './views/learnView.js';
import { renderPassportView } from './views/passportView.js';
import { initComplianceModal } from './components/complianceModal.js';

const appEl = document.getElementById('app');

function setActiveNav(key) {
  document.querySelectorAll('.topnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === key);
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
  const hash = window.location.hash || '#home';
  window.scrollTo(0, 0);

  if (hash === '#home' || hash === '') {
    setActiveNav('');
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
    setActiveNav('');
    renderHomeView(appEl, navigate);
  }
}

window.addEventListener('hashchange', render);
initComplianceModal();
render();
