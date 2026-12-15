/* Owned by Claude (feat-ui-passport) */
export function renderPassportView(container, navigate) {
  container.innerHTML = `
    <section class="card">
      <h2>我的校园美育学习护照</h2>
      <button class="btn" id="back-routes" style="margin-top:12px;">去探索路线</button>
    </section>
  `;
  container.querySelector('#back-routes')?.addEventListener('click', () => navigate('#routes'));
}
