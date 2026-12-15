# 第一场 · 大学生校园美育入门护照 (FIRST SHOW)

> 第九届“全国大学生网络文化节” · 数智新技艺 · 自主研发应用 / 校园美育方向  
> 不是告诉你“这周有什么演出”，而是用 **15 分钟**，带非音乐专业学生第一次听懂一场演出。

## 项目特点
- **定位**：非商业 · 育人优先 · 不是票务平台 · 不是辅导员大屏 · 是学生自己的美育学习护照
- **架构**：纯静态 H5（HTML + CSS + 原生 ES Modules），**0 后端 / 0 登录 / 0 支付**，手机浏览器直接打开
- **闭环**：`测（兴趣画像）→ 路（校园路线）→ 学（3分钟导览）→ 练（微测验）→ 证（学习护照）`

## 本地预览
```bash
python3 -m http.server 8080
# 浏览器打开 http://localhost:8080
```

## 目录与并行分工（Orca Multi-Agent）
- `index.html`, `styles/tokens.css`, `src/state/store.js`, `src/app.js` — 共享基座（Antigravity）
- `styles/ui.css`, `src/views/homeView.js`, `src/views/quizView.js`, `src/views/routesView.js`, `src/views/passportView.js` — 视觉、兴趣画像与学习护照（Claude）
- `styles/learning.css`, `src/data/routes.js`, `src/components/audioPlayer.js`, `src/views/learnView.js` — 3 条路线内容、音频导览、微测验与前后测评估（Codex）
