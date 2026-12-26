# 《第一场 · 大学生校园美育入门收集册》前端与构建环境全量交接文档

> **项目仓库**：https://github.com/dink-ai/first-show （分支：`main`）  
> **在线预览（GitHub Pages）**：https://dink-ai.github.io/first-show/  
> **学校公网入口**：https://116.62.5.251.sslip.io/first-show/  
> **校端上报接口**：`https://116.62.5.251.sslip.io/api/public/reports`  
> **适用赛道**：第九届全国大学生网络文化节 · 数智新技艺（自主研发应用 / 校园美育方向）

---

## 一、项目定位与核心红线

《第一场》是一款面向**非艺术类、零基础大学生**的古典音乐与音乐厅入门电子收集册（纯静态 H5，零后端依赖、零登录、手机端与电脑端排版完全对齐）。

**全站遵守的 4 条红线**：
1. **非商业**：不卖票、不接广告、零第三方追踪埋点。
2. **零登录零隐私（Zero PII）**：无需注册账号；`localStorage` 与校端同步**不含姓名、学号、设备指纹、开放题自由文本（第 11 题）或盖章感悟**。
3. **育人导向**：12 题观演调查仅用来匹配第一条学习路径，不做心理诊断；随堂练习答错只给导览提示，不排名、不打分竞争。
4. **AI 透明留痕**：页脚与「项目说明」弹窗明确标注 AI 辅助草稿与开发，全部内容经团队人工审核。

---

## 二、用户主流程与数据流

```mermaid
flowchart LR
    U["首次访问学生"] --> M["首次欢迎引导浮层\nsyncConsentModal.js"]
    M -- "一键进入（开启匿名同步）" --> H["首页概览\nhomeView.js"]
    M -- "仅本地体验（不同步）" --> H
    H --> Q["12 题观演困惑调查\nquizView.js"]
    H --> R["三条路径总览\nroutesView.js"]
    Q -- "生成观演标签 + 推荐起点" --> R
    R --> L["路径沉浸学习\nlearnView.js"]
    L --> L1["前测 5 题"] --> L2["3 个任务：导览 + 3D舞台 + 现场抓手 + 随堂练"] --> L3["后测 5 题 + 3 题自评"] --> L4["解锁朱砂印章"]
    L4 --> P["我的学习收集册\npassportView.js"]
    P --> SC["9:16 高清成长分享图\nshareCard.js"]
    P --> EX["手动导出匿名 JSON"]

    Q -. "localStorage" .-> ST["store.js"]
    L -. "localStorage" .-> ST
    ST -- "仅已授权时防抖上报" --> SY["sync.js"]
    SY -- "POST JSON (零 PII)" --> BE["校端观察台\n/api/public/reports"]
```

---

## 三、前端代码全量清单（原生 ES Module，零构建依赖）

直接用任何静态 HTTP 服务器或 Nginx 托管仓库根目录即可运行，无需 `npm install` 或打包构建。

### 1. 入口与配置

| 文件 | 职责说明 |
|---|---|
| [`index.html`](https://github.com/dink-ai/first-show/blob/main/index.html) | 单页壳；通过国内直连源 `fonts.googleapis.cn` 引入 **Noto Serif SC（思源宋体 600/700/900）** 与 **Silkscreen** 像素字体，确保国内安卓/iOS/微信与电脑端字体一致；内置 SVG 棉纸纤维滤镜与顶部悬浮胶囊导航 |
| [`src/app.js`](https://github.com/dink-ai/first-show/blob/main/src/app.js) | Hash 路由分发（`#home` / `#quiz` / `#routes` / `#route/:id` / `#passport`）、导航激活态与印章数同步、挂载合规弹窗与首次同步欢迎浮层 |
| [`src/config.js`](https://github.com/dink-ai/first-show/blob/main/src/config.js) | 配置校端公开接收接口 `syncEndpoint`（默认 `https://116.62.5.251.sslip.io/api/public/reports`，支持 `window.FIRST_SHOW_SYNC_ENDPOINT` 覆盖）与 `defaultAutoSync: false` |

### 2. 视觉样式系统（朱砂红 + 宣纸暖白，手机与电脑同构）

| 文件 | 职责说明 |
|---|---|
| [`styles/tokens.css`](https://github.com/dink-ai/first-show/blob/main/styles/tokens.css) | 全局设计变量：宣纸暖白底 `#F7F4EE`、卡片白 `#FCFBF8`、炭墨主字 `#1B1816`、朱砂红主色 `#A62B1F`、深朱砂 `#6E1A12`、暖黑舞台 `#1B1614`；顶部悬浮胶囊导航与通用按钮/卡片 |
| [`styles/ui.css`](https://github.com/dink-ai/first-show/blob/main/styles/ui.css) | 首页策展海报排版（手机/电脑统一：首屏声学拱弧朱砂印章徽记 + 横向双按钮 + 三列紧凑路径状态卡 + 三列朱砂横线上框特色条）、12 题调查与矩阵量表、路线总览三列卡、平装朱砂红收集册封面（无翻页动效） |
| [`styles/learning.css`](https://github.com/dink-ai/first-show/blob/main/styles/learning.css) | 学习页进度条、图文导览、「现场抓手 · 听什么看什么」卡片、前后测表单、即时反馈提示、盖章成长页 |
| [`styles/scene3d.css`](https://github.com/dink-ai/first-show/blob/main/styles/scene3d.css) | 暖黑 3D 音乐厅声部沙盘视口与 5 声部单行切换按钮 |

### 3. 五大视图模块（`src/views/`）

| 文件 | 核心功能 |
|---|---|
| [`src/views/homeView.js`](https://github.com/dink-ai/first-show/blob/main/src/views/homeView.js) | **首页**：① 开篇封面（点明“零基础古典音乐与音乐厅入门收集册”）；② 紧凑三列「三条入门路径」（**朱砂红高亮已盖章模块**）；③ 朱砂横线上框三项特色；④ 交互式 **3D 音乐厅舞台声部沙盘** |
| [`src/views/quizView.js`](https://github.com/dink-ai/first-show/blob/main/src/views/quizView.js) | **12 题《当你第一次进音乐厅——非艺术类学生观演困惑调查》**：含专业筛选（Q1，艺术类可结束作答）、观演经历（Q2）、多选不限项（Q3/Q8/Q9）、6 维度 1-5 分矩阵量表（Q4）、核心困扰（Q5）、多选限 3 项（Q6）、应对方式（Q7）、演前导览意愿（Q10）、开放题（Q11，不上报）、音乐背景（Q12），自动生成 3 个观演标签并推荐第一条路径 |
| [`src/views/routesView.js`](https://github.com/dink-ai/first-show/blob/main/src/views/routesView.js) | **三条路径总览**：三列卡片展示定位、预计 15 分钟、任务进度条、推荐标识与印章状态 |
| [`src/views/learnView.js`](https://github.com/dink-ai/first-show/blob/main/src/views/learnView.js) | **路径学习页**：完整闭环 `前测 5 题` → `3 个任务（图文导览 + 3D 舞台 + 现场抓手卡 + 随堂小练习）` → `后测 5 题` → `3 题自我效能（1-5分）+ 反思` → `盖章与前后测对比页` |
| [`src/views/passportView.js`](https://github.com/dink-ai/first-show/blob/main/src/views/passportView.js) | **学习收集册页**：平装朱砂红烫金封面、内容筛选（全部/印章/成长/分享，已去除翻页与书脊特效）、3 枚朱砂印章槽、前后测可视化成长对比条、9:16 分享海报预览与导出、匿名 JSON 手动导出、清除本机数据 |

### 4. 核心功能组件（`src/components/`）

| 文件 | 职责说明 |
|---|---|
| [`src/components/scene3d.js`](https://github.com/dink-ai/first-show/blob/main/src/components/scene3d.js) | 纯原生 Canvas 2D 透视投影 **3D 音乐厅声部舞台沙盘**，支持拖拽旋转、视角复位、5 声部切换高亮（指挥台/弦乐/木管/铜管/打击乐）及动态声波环 |
| [`src/components/shareCard.js`](https://github.com/dink-ai/first-show/blob/main/src/components/shareCard.js) | 纯本地 Canvas 实时绘制 **1080×1920（9:16）** 高清宣纸成长分享图（下载 PNG / 复制到剪贴板） |
| [`src/components/syncConsentModal.js`](https://github.com/dink-ai/first-show/blob/main/src/components/syncConsentModal.js) | **首次进入轻量欢迎引导浮层**：主按钮一键开启匿名同步并进入；次级小字支持仅本地浏览（已彻底取消旧版左下角侧边栏开关） |
| [`src/components/complianceModal.js`](https://github.com/dink-ai/first-show/blob/main/src/components/complianceModal.js) | 页脚 4 标签合规弹窗（育人证据 / AI 辅助声明 / 音频版权 / 零登录隐私），支持一键清空本机数据 |
| [`src/components/audioPlayer.js`](https://github.com/dink-ai/first-show/blob/main/src/components/audioPlayer.js) | 历史保留模块（前端已停用合成音频；`audio/` 现仅含一首 CC0《茉莉花》演示，见文末许可记录） |

### 5. 数据、状态与参赛文档

| 文件 | 职责说明 |
|---|---|
| [`src/data/routes.js`](https://github.com/dink-ai/first-show/blob/main/src/data/routes.js) | 三条渐进式路径内容与题库（所有随堂练习均已去重，与前后测零重复） |
| [`src/state/store.js`](https://github.com/dink-ai/first-show/blob/main/src/state/store.js) | 本地状态存储（`first_show_passport_v1`）与零 PII 匿名评估数据导出 |
| [`src/state/sync.js`](https://github.com/dink-ai/first-show/blob/main/src/state/sync.js) | 校端匿名上报客户端（600ms 防抖、哈希去重、断网重试、字段白名单过滤） |
| [`scripts/smoke-check.mjs`](https://github.com/dink-ai/first-show/blob/main/scripts/smoke-check.mjs) | 102 项自动化冒烟自检脚本（语法、引用、数据契约、零 PII、非商业合规扫描） |
| [`docs/interview-guide.md`](https://github.com/dink-ai/first-show/blob/main/docs/interview-guide.md) | 半结构化学生访谈提纲（10–15 人，非音乐专业） |
| [`docs/partner-outreach.md`](https://github.com/dink-ai/first-show/blob/main/docs/partner-outreach.md) | 校内合作沟通函模板与 15 个校园资源清单（R01–R15） |
| [`docs/submission-kit.md`](https://github.com/dink-ai/first-show/blob/main/docs/submission-kit.md) | 第九届网络文化节 8 项 PPT 大纲与 AI 留痕模板 |

---

## 四、三条路径与去重后题库概览

每条路径包含：**前测 5 题（同卷后测 5 题用于对比学习提升）+ 3 个任务（随堂小练习共 12 题，与前后测零重复）+ 3 题自我效能（1-5 分）**。

| 路径 | 内部 ID（请勿改名） | 印章 | 面向人群 | 任务与随堂题数 |
|---|---|---|---|---|
| **路径一｜初聆·入厅** | `concert-hall` | 初聆入厅 | 零基础、第一次进音乐厅 | 1. 先看懂舞台（2题）<br>2. 听见音乐的层次（1题）<br>3. 把礼仪变成从容（2题） |
| **路径二｜细赏·入心** | `china-in-songs` | 细赏入心 | 稍有基础、从“听热闹”到“听门道” | 1. 听出主题怎么“变形”（1题）<br>2. 听懂强弱、速度与留白（1题）<br>3. 比较两个演绎版本（1题） |
| **路径三｜实践·入戏** | `film-to-symphony` | 实践入戏 | 常听音乐会、想尝试剧目制作或参演 | 1. 走进排练场（2题）<br>2. 非专业可参与的角色（1题）<br>3. 搭一份 3 分钟微演出策划卡（1题） |

---

## 五、校端匿名同步对接说明

- **请求方式**：`POST https://116.62.5.251.sslip.io/api/public/reports`（`Content-Type: application/json`，8 秒超时）。
- **两种 Payload Schema**：
  1. `first-show-survey-v1`：12 题观演调查可统计选项（Q1–Q10、Q12 及推荐路径；**不包含 Q11 开放题和“其他”手填文字**）。
  2. `first-show-anonymous-eval-v1`：各路径任务完成数、前后测得分、自我效能分值与印章 ID（**不包含盖章反思文本**）。
- **`localStorage` 使用的 Key**：
  - `first_show_passport_v1`：本地问卷与学习进度
  - `first_show_sync_pref_v1`：同步开关（`'1'` 开启 / `'0'` 关闭）
  - `first_show_anon_id`：本地随机匿名 ID
  - `first_show_sync_meta_v1` / `first_show_sync_survey_v1` / `first_show_sync_learning_v1`：同步状态与防重哈希

---

## 六、开发机环境与协同构建方式（供团队参考）

本项目在开发机（macOS）采用多 Agent 协同与自动化自检方式完成：
- **版本管理与自动化发布**：GitHub CLI（`gh`，账号 `dink-ai`），仓库已配置可写 Deploy Key `first-show-github-deploy`，校端服务器可直接拉取/同步 `main` 分支。
- **多 Agent 协同编排**：使用 **Orca（`v1.4.310`）** 配合 Worktree 隔离并行开发，接入 Claude / Codex / Antigravity（`agy v1.5.32`）完成基础架构、UI 视觉重做与数据联调。
- **质量验收**：每次改动均运行 `node scripts/smoke-check.mjs`（102 项全绿）并使用 Playwright 分别截取 **390px 手机端** 与 **1440px 电脑端** 全页对比验收。

---

## 七、本地运行与服务器更新命令（直接复制执行）

### 1. 克隆并本地启动预览
```bash
git clone https://github.com/dink-ai/first-show.git
cd first-show
python3 -m http.server 8090
# 浏览器打开 http://localhost:8090
```

### 2. 运行 102 项冒烟自检
```bash
node scripts/smoke-check.mjs
# 预期输出：自检完成：PASS 102 ｜ WARN 0 ｜ FAIL 0
```

### 3. 学校服务器（`116.62.5.251.sslip.io`）同步最新前端
在服务器部署目录执行：
```bash
git fetch origin && git pull origin main
```
同步后请使用**无痕窗口**或 `Ctrl + Shift + R`（Mac 为 `Cmd + Shift + R`）强刷 https://116.62.5.251.sslip.io/first-show/ ，看到顶部朱砂红胶囊导航与手机端三列紧凑路径卡即为最新版。

## 音频来源与许可（2026-12-25 更新）
站内仅使用一首音频：`audio/mo-li-hua.mp3`（27 秒，489,100 字节），《茉莉花》FM 合成器演示，作者 Trz1118，2023-07-09 发布于 Wikimedia Commons，许可 CC0 1.0 Universal；旋律为传统民歌，公有领域。文件页：https://commons.wikimedia.org/wiki/File:%E8%8C%89%E8%8E%89%E8%8A%B1-FM%E6%BC%94%E7%A4%BA.opus （本站使用其 MP3 转码版）。用于主张页《茉莉花》案例听辨演示；合规弹窗「音频版权」已同步声明。

> 注：2026-12-25 起「护照」已更名为「收集册」（印章盖在收集册上）；历史文档表述已同步更新，route id 仍为 passport。
