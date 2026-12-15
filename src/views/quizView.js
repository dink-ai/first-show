/* Owned by Claude (feat-ui-passport) */
export function renderQuizView(container, navigate) {
  container.innerHTML = `<section class="card"><h2>兴趣画像（8 题）</h2><button class="btn btn-primary" id="to-routes">查看路线</button></section>`;
  container.querySelector('#to-routes')?.addEventListener('click', () => navigate('#routes'));
}
