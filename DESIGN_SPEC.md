# 《第一场》设计规范与模块契约 (DESIGN_SPEC)

## 1. 产品定位与红线（来自立项一页纸）
- **核心目标**：用 15 分钟，带非音乐专业学生第一次听懂一场演出。
- **核心体验闭环**：`测 → 路 → 学 → 练 → 证`
  1. **测（兴趣画像）**：8 题 → 输出 3 个兴趣标签 + 推荐路线；**不做心理诊断**。
  2. **路（校园路线）**：3 条路线，每条 3—4 个任务，从“看什么”开始：
     - `concert-hall`：《第一次进音乐厅》（乐器 / 声部 / 礼仪 / 听什么）
     - `china-in-songs`：《歌声里的中国》（3 首作品 / 背景 / 版本比较）
     - `film-to-symphony`：《电影配乐→交响乐》（熟悉旋律 / 主题 / 配器 / 现场）
  3. **学（3 分钟导览）**：6—8 段自录音频 + 听赏提示；短、具体、能听懂。（开发阶段支持 Web Audio 示范旋律兜底，方便后续直接替换为自录 `.mp3`）
  4. **练（微测验）**：每任务 2—3 题；**答错给提示，不排名、不竞争**。
  5. **证（学习收集册）**：盖章 + 成长卡；可分享，记录兴趣与下一步。
- **育人证据**：每条路线包含 5 题前测 / 后测 + 3 题自我效能 + 完成率；数据默认本地存储，支持匿名导出与可选的自愿匿名同步（默认关闭）。
- **合规红线**：
  - 不卖票、不接广告、不做辅导员大屏
  - 无登录、进度本地（`localStorage`）、问卷匿名
  - 底部/关于区清晰标注“AI 辅助开发与内容草稿声明（经团队人工审核）”与“自录/公共领域音频版权说明”

## 2. 视觉风格（复刻一页纸编辑部纸感风格）
- 主背景：暖宣纸色 `#FAF6F0` / 卡片浅纸色 `#FFFDF9`
- 主题色：朱砂印章红 `#9E3A2B`（盖章、关键标签、CTA）
- 墨色文字：主字 `#1F1D1A`，次字 `#5A554E`，弱字 `#8A8378`
- 分割线：`#E5DCD0`（细腻印刷感细线）
- 移动端优先：最大宽 `480px` 居中，触控区域 ≥ 44px

## 3. 共享状态接口 (`src/state/store.js`)
所有视图均通过 `store` 读写状态：
- `store.getState()` -> `{ profile, completedTasks, preTests, postTests, efficacy, stamps }`
- `store.saveProfile({ answers, tags, recommendedRouteId })`
- `store.completeTask(routeId, taskId, quizScore)`
- `store.savePreTest(routeId, score, answers)`
- `store.savePostTest(routeId, score, answers, efficacyScores)`
- `store.unlockStamp(routeId, reflectionNote)`
- `store.exportAnonymousReport()` -> 匿名评估 JSON（供研究统计）
- `store.resetAll()`

## 4. 路由契约 (`src/app.js`)
- `#home` -> `renderHomeView(container, navigate)`
- `#quiz` -> `renderQuizView(container, navigate)`
- `#routes` -> `renderRoutesView(container, navigate)`
- `#route/<routeId>` -> `renderLearnView(container, routeId, navigate)`
- `#passport` -> `renderPassportView(container, navigate)`

## 5. 并行开发文件边界（严格遵守，避免冲突）
- **Claude (`feat-ui-passport`) 仅修改**：
  - `styles/ui.css`
  - `src/views/homeView.js`
  - `src/views/quizView.js`
  - `src/views/routesView.js`
  - `src/views/passportView.js`
- **Codex (`feat-routes-audio-quiz`) 仅修改**：
  - `styles/learning.css`
  - `src/data/routes.js`
  - `src/components/audioPlayer.js`
  - `src/views/learnView.js`
