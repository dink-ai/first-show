/**
 * 盖章庆祝动画（正式版，源自盖章庆祝演示效果）
 * - 新盖一枚章：该章落下 + 墨晕 + 音符花瓣
 * - 集齐 3/3：三枚章依次落下 → 「集齐」大印砸下（墨晕扩散 + 页面轻震）
 *   → 音符花瓣飘落 → 小茉庆祝卡弹出
 * 已集齐再进收集册不调用本动画，只显示常驻庆祝卡。
 * 尊重 prefers-reduced-motion：直接呈现终态，不飘落、不震动。
 */

const REDUCED = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function spawnNotes(stage, count) {
  const chars = ['♪', '♫', '♬', '✿', '♪', '♫'];
  for (let i = 0; i < count; i += 1) {
    const note = document.createElement('span');
    note.className = 'stamp-celebration-note';
    note.textContent = chars[i % chars.length];
    note.style.left = `${Math.random() * 98}vw`;
    note.style.fontSize = `${18 + Math.random() * 26}px`;
    note.style.animationDuration = `${2.2 + Math.random() * 2.2}s`;
    note.style.animationDelay = `${Math.random() * 0.9}s`;
    stage.appendChild(note);
    setTimeout(() => note.remove(), 5600);
  }
}

function makeSeal(text, className) {
  const seal = document.createElement('div');
  seal.className = className;
  seal.setAttribute('role', 'img');
  seal.setAttribute('aria-label', `${text}印章`);
  const chars = [...String(text || '')];
  const grid = document.createElement('span');
  grid.className = `stamp-seal-grid${chars.length === 2 ? ' is-two' : ''}`;
  grid.setAttribute('aria-hidden', 'true');
  // 传统印章读序：四字先右列上→下，再左列上→下（田字格）
  const order = chars.length === 4 ? [2, 0, 3, 1] : chars.map((_, i) => i);
  order.forEach((i) => {
    const cell = document.createElement('span');
    cell.textContent = chars[i];
    grid.appendChild(cell);
  });
  seal.appendChild(grid);
  // 小茉落款章：主印左下角外侧小方章
  const badge = document.createElement('span');
  badge.className = 'stamp-seal-xiaomo';
  badge.setAttribute('aria-hidden', 'true');
  badge.innerHTML = '<span>小</span><span>茉</span>';
  seal.appendChild(badge);
  return seal;
}

/**
 * @param {object} opts
 * @param {string} opts.label 本次新盖印章的文字（如「初聆入厅」）
 * @param {boolean} opts.complete 是否本次集齐全部印章
 * @param {string[]} [opts.allLabels] 集齐时三枚章的文字（依次落下）
 * @param {number} opts.count 当前印章数
 * @param {number} opts.total 印章总数
 */
export function playStampCelebration({ label, stageName = '', complete, allLabels = [], count, total }) {
  if (typeof document === 'undefined') return;
  document.querySelector('.stamp-celebration-stage')?.remove();

  const stage = document.createElement('div');
  stage.className = 'stamp-celebration-stage';
  stage.setAttribute('aria-hidden', 'true');
  document.body.appendChild(stage);

  const reduced = REDUCED();
  const finish = () => {
    stage.classList.add('is-fading');
    setTimeout(() => stage.remove(), reduced ? 60 : 650);
  };

  if (reduced) {
    const seal = makeSeal(complete ? '集齐' : label, 'stamp-celebration-seal is-static');
    stage.appendChild(seal);
    const cap = document.createElement('p');
    cap.className = 'stamp-celebration-caption is-showing is-static';
    cap.textContent = complete
      ? `${stageName ? `${stageName} 已完成 · ` : ''}三枚印章集齐啦！`
      : `${stageName ? `${stageName} 已完成` : '印章已盖好'} · ${count}/${total}`;
    stage.appendChild(cap);
    setTimeout(finish, 900);
    return;
  }

  const ring = document.createElement('div');
  ring.className = 'stamp-celebration-ring';
  stage.appendChild(ring);

  if (complete && allLabels.length) {
    // 三枚章依次落下
    const row = document.createElement('div');
    row.className = 'stamp-celebration-row';
    allLabels.forEach((text, index) => {
      const mini = makeSeal(text, 'stamp-celebration-mini');
      mini.style.animationDelay = `${0.15 + index * 0.42}s`;
      row.appendChild(mini);
    });
    stage.appendChild(row);
  }

  const seal = makeSeal(complete ? '集齐' : label, 'stamp-celebration-seal');
  if (!complete) seal.classList.add('is-single');
  stage.appendChild(seal);

  const caption = document.createElement('p');
  caption.className = 'stamp-celebration-caption';
  caption.textContent = complete
    ? `${stageName ? `${stageName} 已完成 · ` : ''}三枚印章集齐啦！`
    : `${stageName ? `${stageName} 已完成` : '印章已盖好'} · ${count}/${total}`;
  stage.appendChild(caption);

  const sealDelay = complete ? 1500 : 120;
  seal.style.animationDelay = `${sealDelay}ms`;
  ring.style.animationDelay = `${sealDelay + 450}ms`;
  caption.style.animationDelay = `${sealDelay + 550}ms`;

  requestAnimationFrame(() => {
    seal.classList.add('is-dropping');
    ring.classList.add('is-going');
    caption.classList.add('is-showing');
    if (complete) {
      setTimeout(() => {
        document.body.classList.remove('stamp-celebration-shake');
        void document.body.offsetWidth;
        document.body.classList.add('stamp-celebration-shake');
        setTimeout(() => document.body.classList.remove('stamp-celebration-shake'), 700);
      }, sealDelay + 450);
    }
  });

  setTimeout(() => spawnNotes(stage, complete ? 36 : 18), sealDelay + 380);

  if (complete) {
    // 小茉庆祝卡弹出（页面内常驻卡同步重播弹出动效）
    setTimeout(() => {
      const card = document.querySelector('.xiaomo-celebrate');
      if (card) {
        card.classList.remove('is-new');
        void card.offsetWidth;
        card.classList.add('is-new');
      }
    }, sealDelay + 1100);
  }

  setTimeout(finish, complete ? 4600 : 3200);
}
