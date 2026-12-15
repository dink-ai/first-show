/* Owned by Claude (feat-ui-passport) */
export function renderHomeView(container, navigate) {
  container.innerHTML = `
    <section class="card">
      <h1>第一场 · 大学生校园美育入门护照</h1>
      <p>用 15 分钟，带非音乐专业学生第一次听懂一场演出。</p>
      <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-primary" id="start-quiz">开始 8 题兴趣画像</button>
        <button class="btn" id="go-routes">直接浏览 3 条路线</button>
      </div>
    </section>
  `;
  container.querySelector('#start-quiz')?.addEventListener('click', () => navigate('#quiz'));
  container.querySelector('#go-routes')?.addEventListener('click', () => navigate('#routes'));
}
