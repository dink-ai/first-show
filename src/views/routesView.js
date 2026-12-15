/* Owned by Claude (feat-ui-passport) */
import { ROUTES } from '../data/routes.js';

export function renderRoutesView(container, navigate) {
  container.innerHTML = `
    <section class="card">
      <h2>3 条校园美育路线</h2>
      ${ROUTES.map((r) => `<div style="margin-top:12px;"><button class="btn" data-route="${r.id}">${r.title}</button></div>`).join('')}
    </section>
  `;
  container.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(`#route/${btn.dataset.route}`));
  });
}
