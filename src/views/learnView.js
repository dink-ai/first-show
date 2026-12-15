/* Owned by Codex (feat-routes-audio-quiz) */
import { getRouteById } from '../data/routes.js';

export function renderLearnView(container, routeId, navigate) {
  const route = getRouteById(routeId);
  container.innerHTML = `
    <section class="card">
      <h2>${route.title}</h2>
      <p>${route.summary}</p>
      <button class="btn btn-primary" id="to-passport" style="margin-top:12px;">查看学习护照</button>
    </section>
  `;
  container.querySelector('#to-passport')?.addEventListener('click', () => navigate('#passport'));
}
