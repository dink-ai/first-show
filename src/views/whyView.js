/* 我们的主张：以音乐为本，以数智赋能，以美育人 */
export function renderWhyView(container, navigate) {
  container.innerHTML = `
    <div class="view view-enter">
      <section class="page-intro">
        <p class="small" style="letter-spacing:.3em;color:var(--seal-red);font-weight:700;margin:0 0 8px">我们的主张</p>
        <h1>以音乐为本，以数智赋能，以美育人</h1>
        <p style="font-size:19px;font-weight:700;line-height:1.7;margin:6px 0 14px">从西方古典音乐鉴赏到<span class="cn-accent">中国音乐</span>文化理解与创新表达</p>
        <p class="why-lead-cn">以专业音乐研究为基础，从音乐风格、旋律发展、和声语言、织体与音色等方面展开音乐鉴赏与分析，借助数智技术将专业音乐知识转化为适应不同学习基础的美育资源。通过西方古典音乐与<span class="cn-soft">中国音乐</span>的比较鉴赏，引导专业与非专业学生理解不同音乐文化的艺术特征与审美内涵，并在<span class="cn-soft">中国音乐</span>的鉴赏、表达、创编与传播实践中提升审美素养、文化理解力与艺术创造力，实现高校美育育人的目标。西方古典音乐是鉴赏学习的切入点，而非衡量中国音乐的唯一标准。</p>
      </section>

      <section class="journey reveal-stagger" aria-label="研究转化理解实践四步链条">
        <h2>一条链，四步走通</h2>
        <p class="journey-sub">研究 → 转化 → 理解 → 实践，每一步都从上一步的结果里自然长出来。</p>
        <div class="compare-grid">
          <div class="cg-head">步骤</div><div class="cg-head">实施内容</div><div class="cg-head">阶段成果</div>
          <div class="cg-row-label">① 研究</div><div>研究中西代表性音乐作品的本体特征：风格、旋律、和声、织体、音色</div><div>专业内容资源</div>
          <div class="cg-row-label">② 转化</div><div>提炼鉴赏方法，进行分层数智化设计，面向专业与非专业学生</div><div>可操作的学习任务</div>
          <div class="cg-row-label">③ 理解</div><div class="cg-cn">比较鉴赏，认识中国音乐自身的审美特征与文化内涵</div><div class="cg-cn">有依据的音乐理解</div>
          <div class="cg-row-label">④ 实践</div><div class="cg-cn">完成艺术表达、网络分享与成长评价</div><div class="cg-cn">真实学习成果与反馈</div>
        </div>
      </section>

      <section class="feature-strip reveal-stagger" aria-label="为什么从古典音乐出发">
        <div class="feature-item">
          <span class="feature-tag">我们的回答 · 01</span>
          <strong>学古典，像学一门外语</strong>
          <p>先掌握西方音乐的分析语言与听赏技能，再用这门“外语”讲中国故事——比较鉴赏中西音乐，理解各自的审美逻辑。</p>
        </div>
        <div class="feature-item">
          <span class="feature-tag">我们的回答 · 02</span>
          <strong>民乐交响化是一种当代表达</strong>
          <p>民族管弦乐团座位左高右低、按十二平均律调音、中音唢呐借鉴西洋管乐改良——民乐交响化是中国音乐当代表达的一种方式，而非唯一道路。</p>
        </div>
        <div class="feature-item">
          <span class="feature-tag">我们的回答 · 03</span>
          <strong>不止交响化，是中国音乐</strong>
          <p>山歌号子改编成交响、钢琴《黄河》、锣鼓经进入管弦乐——我们最终要成为的，是当代中国音乐的诠释者与传播者。</p>
        </div>
      </section>

      <section class="compare reveal-stagger" aria-label="五维研究维度中西对照">
        <h2>专业剖析：统一的五维研究维度</h2>
        <p class="compare-sub">研究维度与教育转化分层：先用同一套维度剖析中西音乐，再按学习基础转化。维度结合具体作品选择，不要求每首作品都具备全部要素。</p>
        <div class="compare-grid">
          <div class="cg-head">研究维度</div><div class="cg-head">西方古典音乐</div><div class="cg-head">中国音乐</div>
          <div class="cg-row-label">音乐风格</div><div>时期及作曲家个人风格</div><div class="cg-cn">地域、民族及作曲家个人风格</div>
          <div class="cg-row-label">旋律语言</div><div>动机、主题发展、旋律走向</div><div class="cg-cn">五声性旋法、润腔、旋律发展</div>
          <div class="cg-row-label">和声语言</div><div>调性和声、功能进行、色彩</div><div class="cg-cn">民族调式和声、五声性和声</div>
          <div class="cg-row-label">音乐织体</div><div>主调、复调、声部层次</div><div class="cg-cn">支声性织体、多声部组织</div>
          <div class="cg-row-label">音色与表现</div><div>配器、音响色彩</div><div class="cg-cn">民族乐器音色、以韵补声</div>
        </div>
        <p class="small muted" style="margin-top:10px;line-height:1.7">注：以韵补声是音色与表现层面的审美特征，不宜简单归入和声。</p>
      </section>

      <section class="journey reveal-stagger" aria-label="普及转化分层设计">
        <h2>普及转化：独立的教育环节</h2>
        <p class="journey-sub">专业研究成果不直接搬给所有人——按学习基础分层设计任务。</p>
        <div class="dual-task">
          <div><span class="dual-task-tag">专业学生</span><p>标注主题、声部与织体，分析旋法与主题发展，制作有专业依据的导赏、演奏或短小编配。</p></div>
          <div><span class="dual-task-tag alt">非专业学生</span><p>听辨主题与旋律特征，用音色、情绪与画面描述感受，录制简短导赏或分享听觉发现。</p></div>
        </div>
        <p class="small muted" style="margin-top:12px;line-height:1.7">三阶段纵向递进（初聆建能力 → 细赏入中国音乐 → 实践做表达），专业与非专业横向分层。每阶段约 15 分钟为初步体验，完整审美能力的形成延伸至课外。</p>
      </section>

      <section class="journey reveal-stagger" aria-label="茉莉花案例闭环演示">
        <h2>一个可演示的案例：《茉莉花》</h2>
        <p class="journey-sub">诊断 — 导赏 — 交互 — 反馈 — 成果，先做通一个作品的闭环。</p>
        <ol class="case-steps">
          <li><strong>听辨片段</strong>：听一句旋律，留意它的音高走向与重复。</li>
          <li><strong>分层任务</strong>：非专业用可视化描述听觉感受；专业结合谱例分析音阶材料、句法与旋律组织。</li>
          <li><strong>分层反馈</strong>：系统依据任务结果给出对应深度的反馈。</li>
          <li><strong>导赏卡</strong>：生成由学生自主完成的导赏卡，专业结论须经教师审核。</li>
        </ol>
        <div class="case-audio" style="margin:14px 0">
          <p class="small" style="font-weight:700;margin:0 0 8px">先听这一句：《茉莉花》旋律片段（27 秒）</p>
          <audio controls preload="metadata" src="audio/mo-li-hua.mp3" style="width:100%;max-width:520px"></audio>
          <p class="small muted" style="margin:6px 0 0;line-height:1.7">音频：《茉莉花》FM 合成器演示，Trz1118，CC0（Wikimedia Commons）；旋律为传统民歌，公有领域。本站仅使用这一首 CC0 音频。</p>
        </div>
        <div class="case-demo">
          <p class="small" style="font-weight:700;margin:0 0 8px">试一试：你是哪类学生？</p>
          <div class="case-choices" role="group" aria-label="选择学生类型">
            <button type="button" class="btn case-btn" data-level="nonpro">非专业学生</button>
            <button type="button" class="btn case-btn" data-level="pro">专业学生</button>
          </div>
          <p class="small" style="font-weight:700;margin:14px 0 8px">听辨描述：这句《茉莉花》旋律给你的感觉是？</p>
          <div class="case-choices" role="group" aria-label="选择听辨描述">
            <button type="button" class="btn case-btn" data-feel="婉转流动，像水波一圈圈荡开">婉转流动</button>
            <button type="button" class="btn case-btn" data-feel="清亮明快，像清晨推开窗">清亮明快</button>
            <button type="button" class="btn case-btn" data-feel="含蓄留白，尾音拖着余韵">含蓄留白</button>
          </div>
          <button type="button" class="btn btn-primary" id="case-generate" style="margin-top:16px">生成我的导赏卡</button>
          <div id="case-output" aria-live="polite"></div>
        </div>
      </section>

      <section class="journey reveal-stagger" aria-label="从古典到中国音乐的旅程">
        <h2>这趟旅程怎么走</h2>
        <p class="journey-sub">古典是切入点，中国音乐是落脚——三步，一步不跳。</p>
        <div class="journey-track">
          <div class="journey-step">
            <div class="journey-dot">壹</div>
            <span class="journey-ver">1.0 · 建能力</span>
            <strong>先学“外语”</strong>
            <p>认识旋律、风格、和声、织体与音色，把音乐感知与审美能力建起来。</p>
          </div>
          <div class="journey-step">
            <div class="journey-dot">贰</div>
            <span class="journey-ver">2.0 · 理解</span>
            <strong>用外语讲中国故事</strong>
            <p>中西比较鉴赏：五声旋法、以韵补声、民乐交响化、山歌与《黄河》。</p>
          </div>
          <div class="journey-step is-goal">
            <div class="journey-dot">叁</div>
            <span class="journey-ver">3.0 · 传播</span>
            <strong>成为诠释者</strong>
            <p>导赏、演奏、创编与数字创作，站在中国音乐的角度推动高校美育。</p>
          </div>
        </div>
      </section>

      <section class="compare reveal-stagger" aria-label="交响乐团与民族管弦乐团对照">
        <h2>借方法，不丢韵味</h2>
        <p class="compare-sub">民族管弦乐团如何借鉴交响乐团，又保留自己的声音——民乐交响化是中国音乐当代表达的一种方式。</p>
        <div class="compare-grid">
          <div class="cg-head"></div><div class="cg-head">交响乐团</div><div class="cg-head">民族管弦乐团</div>
          <div class="cg-row-label">座位</div><div>弦乐在前，左高右低</div><div class="cg-cn">借鉴同一布局：左高右低、弦乐在前</div>
          <div class="cg-row-label">律制</div><div>十二平均律统一调音</div><div class="cg-cn">源于三分损益、五度相生，合奏时统一按十二平均律调音</div>
          <div class="cg-row-label">乐器</div><div>工业化定型，音域齐全</div><div class="cg-cn">乐器改革借鉴西方技术：中音唢呐上半节似双簧管、下半节似单簧管</div>
          <div class="cg-row-label">韵味</div><div>以声补韵：和声织体取胜</div><div class="cg-cn">以韵补声：滑音、华音、留白，东方神韵</div>
          <div class="cg-row-label">互演</div><div>小提琴拉《梁祝》，模仿二胡滑音</div><div class="cg-cn">2023 年苏州民族管弦乐团用中国乐器演《天方夜谭》</div>
        </div>
      </section>

      <section class="quote-banner reveal-stagger" aria-label="我们的主张">
        <p class="qb-big">学外语，然后用外语讲<span class="qb-cn">中国故事</span></p>
        <p class="qb-small">先获得“会听”的能力，再用它听懂、传播中国音乐。<br>站在前人的肩膀上，做当代表达——中西打通是老套路，我们的新意在当代表达与传播实践。</p>
      </section>

      <div class="why-enter-bar">
        <button class="btn btn-primary" id="why-enter" type="button">读完了，进入第一场 →</button>
      </div>
      <p class="small muted" style="text-align:center">这一页随时能在导航「主张」里再找到。</p>
    </div>
  `;
  container.querySelector('#why-enter')?.addEventListener('click', () => {
    try { localStorage.setItem('first-show-why-seen', '1'); } catch (e) { /* ignore */ }
    const view = container.querySelector('.view');
    if (view) view.classList.add('view-exit');
    setTimeout(() => navigate('#home'), 420);
  });

  /* 《茉莉花》案例演示：分层反馈 + 导赏卡（本地交互，无外部资源） */
  let level = '';
  let feel = '';
  const mark = (btn) => {
    btn.parentElement.querySelectorAll('.case-btn').forEach((b) => b.classList.remove('is-picked'));
    btn.classList.add('is-picked');
  };
  container.querySelectorAll('[data-level]').forEach((btn) =>
    btn.addEventListener('click', () => { level = btn.dataset.level; mark(btn); })
  );
  container.querySelectorAll('[data-feel]').forEach((btn) =>
    btn.addEventListener('click', () => { feel = btn.dataset.feel; mark(btn); })
  );
  container.querySelector('#case-generate')?.addEventListener('click', () => {
    const out = container.querySelector('#case-output');
    if (!out) return;
    if (!level || !feel) {
      out.innerHTML = '<p class="small" style="margin-top:12px;color:var(--seal-red);font-weight:700">先选学生类型，再选一句听辨描述，就能生成导赏卡。</p>';
      return;
    }
    const feedback = level === 'pro'
      ? '分层反馈（专业）：你的描述可进一步落到谱例——《茉莉花》以五声音阶材料组织旋律，句法多为起承转合，润腔与滑音塑造其韵味；请结合所选版本核对音阶材料与旋律组织，结论经教师审核后再发布。'
      : '分层反馈（非专业）：你抓住了旋律的走向与情绪——这正是听懂中国音乐的第一步。下一步可以留意同一句旋律在不同地域版本中的性格变化，感受五声旋法的魅力。';
    out.innerHTML = `
      <div class="case-card">
        <p class="small" style="letter-spacing:.2em;color:var(--seal-red);font-weight:700;margin:0 0 6px">我的导赏卡 · 《茉莉花》</p>
        <p style="margin:0 0 8px;line-height:1.8">我听到的《茉莉花》：${feel}。同一句五声旋律，在不同地域、不同版本里有不同性格——听懂它，就听懂了中国音乐自己的审美逻辑。</p>
        <p class="small muted" style="margin:0;line-height:1.7">${feedback}</p>
        <p class="small muted" style="margin:8px 0 0">版本不混用 · 专业结论经教师审核 · AI辅助创作，内容经团队人工审核</p>
      </div>`;
  });
}
