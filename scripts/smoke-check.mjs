#!/usr/bin/env node
/**
 * 《第一场 · 大学生校园美育入门收集册》静态与模块冒烟校验脚本 (Node ESM, 零依赖)
 * 用法：node scripts/smoke-check.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const results = {
  pass: [],
  warn: [],
  fail: [],
};

function pass(message) {
  results.pass.push(message);
  console.log(`  [PASS] ${message}`);
}

function warn(message) {
  results.warn.push(message);
  console.log(`  [WARN] ${message}`);
}

function fail(message) {
  results.fail.push(message);
  console.error(`  [FAIL] ${message}`);
}

function section(title) {
  console.log(`\n=== ${title} ===`);
}

function listFilesRecursive(dir, extFilter = null) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFilesRecursive(full, extFilter));
    } else if (!extFilter || full.endsWith(extFilter)) {
      files.push(full);
    }
  }
  return files.sort();
}

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(String(key), String(value));
    },
    removeItem(key) {
      map.delete(String(key));
    },
    clear() {
      map.clear();
    },
  };
}

// Install a lightweight localStorage shim for Node ESM module verification
if (typeof globalThis.localStorage === 'undefined') {
  globalThis.localStorage = createMemoryStorage();
}

async function checkStaticFiles() {
  section('1. 核心静态文件与参赛文档存在性检查');

  const requiredFiles = [
    'index.html',
    'README.md',
    'DESIGN_SPEC.md',
    'styles/tokens.css',
    'styles/ui.css',
    'styles/learning.css',
    'src/app.js',
    'src/state/store.js',
    'src/data/routes.js',
    'src/components/audioPlayer.js',
    'src/components/shareCard.js',
    'src/components/complianceModal.js',
    'src/views/homeView.js',
    'src/views/quizView.js',
    'src/views/routesView.js',
    'src/views/learnView.js',
    'src/views/passportView.js',
    'docs/interview-guide.md',
    'docs/partner-outreach.md',
    'docs/submission-kit.md',
  ];

  for (const rel of requiredFiles) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) {
      fail(`缺失必需文件：${rel}`);
      continue;
    }
    const stat = fs.statSync(abs);
    if (stat.size === 0) {
      fail(`文件为空：${rel}`);
    } else {
      pass(`${rel} (${stat.size} bytes)`);
    }
  }
}

async function checkIndexHtml() {
  section('2. index.html 静态资源引用与基座结构检查');

  const indexPath = path.join(ROOT, 'index.html');
  if (!fs.existsSync(indexPath)) {
    fail('无法读取 index.html');
    return;
  }

  const html = fs.readFileSync(indexPath, 'utf8');

  if (/<main[^>]*id=["']app["']/i.test(html)) {
    pass('包含主挂载节点 <main id="app">');
  } else {
    fail('index.html 缺少 <main id="app"> 挂载节点');
  }

  if (/<script[^>]*type=["']module["'][^>]*src=["']\.\/src\/app\.js["']/i.test(html)) {
    pass('以原生 ES Module 方式加载 ./src/app.js');
  } else {
    fail('index.html 未按 type="module" 加载 ./src/app.js');
  }

  const refRegex = /(?:href|src)=["'](\.[^"']+)["']/gi;
  let match;
  let refCount = 0;
  while ((match = refRegex.exec(html)) !== null) {
    refCount += 1;
    const rawRef = match[1].split('?')[0].split('#')[0];
    const resolved = path.resolve(ROOT, rawRef);
    if (fs.existsSync(resolved)) {
      pass(`静态引用有效：${rawRef}`);
    } else {
      fail(`静态引用指向不存在的文件：${rawRef}`);
    }
  }

  if (refCount === 0) {
    fail('index.html 未检测到任何本地相对路径资源引用');
  }

  if (/无登录/.test(html) && /AI/.test(html)) {
    pass('index.html 页脚包含零登录与 AI 辅助说明语义');
  } else {
    warn('index.html 页脚建议同时显式标注“无登录”和“AI 辅助声明”');
  }
}

async function checkImportGraphAndSyntax() {
  section('3. ES Module 语法与相对导入路径完整性检查');

  const jsFiles = listFilesRecursive(path.join(ROOT, 'src'), '.js');
  if (jsFiles.length === 0) {
    fail('src/ 目录下未发现任何 .js 文件');
    return;
  }

  const importExportFromRegex = /(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g;

  for (const absFile of jsFiles) {
    const relFile = path.relative(ROOT, absFile);

    // Syntax check via node --check
    try {
      execFileSync(process.execPath, ['--check', absFile], { stdio: 'pipe' });
      pass(`语法校验通过：${relFile}`);
    } catch (err) {
      fail(`语法错误：${relFile} -> ${err.stderr?.toString().trim() || err.message}`);
      continue;
    }

    // Check every static relative import/re-export resolves to an actual file
    const source = fs.readFileSync(absFile, 'utf8');
    let match;
    while ((match = importExportFromRegex.exec(source)) !== null) {
      const specifier = match[1];
      if (!specifier.startsWith('./') && !specifier.startsWith('../')) {
        fail(`${relFile} 包含非相对路径裸模块导入 "${specifier}"（纯静态浏览器 ESM 不支持裸包名）`);
        continue;
      }
      if (!specifier.endsWith('.js')) {
        fail(`${relFile} 导入 "${specifier}" 缺少 .js 后缀（浏览器原生 ESM 必须显式携带后缀）`);
        continue;
      }
      const targetAbs = path.resolve(path.dirname(absFile), specifier);
      if (fs.existsSync(targetAbs)) {
        pass(`导入路径有效：${relFile} -> ${specifier}`);
      } else {
        fail(`导入目标不存在：${relFile} -> ${specifier}`);
      }
    }
  }
}

async function checkRoutesDataStructure() {
  section('4. routes.js 数据契约校验');

  const routesFile = path.join(ROOT, 'src/data/routes.js');
  let mod;
  try {
    mod = await import(pathToFileURL(routesFile).href);
  } catch (err) {
    fail(`导入 src/data/routes.js 失败：${err.message}`);
    return;
  }

  if (!Array.isArray(mod.ROUTES)) {
    fail('src/data/routes.js 未导出数组 ROUTES');
    return;
  }
  if (typeof mod.getRouteById !== 'function') {
    fail('src/data/routes.js 未导出函数 getRouteById');
    return;
  }

  const expectedIds = ['concert-hall', 'china-in-songs', 'film-to-symphony'];
  const actualIds = mod.ROUTES.map((r) => r?.id);
  for (const id of expectedIds) {
    if (actualIds.includes(id)) {
      const found = mod.getRouteById(id);
      if (found && found.id === id) {
        pass(`路线存在且 getRouteById('${id}') 返回正确`);
      } else {
        fail(`getRouteById('${id}') 返回结果不匹配`);
      }
    } else {
      fail(`ROUTES 缺少约定路线 id：${id}`);
    }
  }

  const requiredStringFields = ['id', 'title', 'subtitle', 'duration', 'tag', 'stampLabel', 'summary'];
  const requiredArrayFields = ['tasks', 'prePostQuiz', 'efficacyQuestions'];

  for (const route of mod.ROUTES) {
    const label = route?.id || '(unknown route)';
    let routeOk = true;

    for (const field of requiredStringFields) {
      if (typeof route?.[field] !== 'string' || route[field].trim() === '') {
        fail(`路线 ${label} 缺少有效字符串字段：${field}`);
        routeOk = false;
      }
    }

    for (const field of requiredArrayFields) {
      if (!Array.isArray(route?.[field])) {
        fail(`路线 ${label} 字段 ${field} 必须为数组`);
        routeOk = false;
      }
    }

    if (routeOk) {
      pass(`路线 ${label} 基础字段完整（印章：${route.stampLabel}）`);
    }

    // Deep check populated content (after Codex merges) or emit friendly scaffold warning
    if (Array.isArray(route?.tasks)) {
      if (route.tasks.length === 0) {
        warn(`路线 ${label}.tasks 当前为空数组（若处于并行基座阶段属正常，合入 Codex 分支后应包含 3-4 个任务）`);
      } else {
        let tasksValid = true;
        for (const [idx, task] of route.tasks.entries()) {
          if (!task || typeof task.id !== 'string' || typeof task.title !== 'string') {
            fail(`路线 ${label}.tasks[${idx}] 缺少有效 id 或 title`);
            tasksValid = false;
          }
        }
        if (tasksValid) {
          pass(`路线 ${label}.tasks 已填充 ${route.tasks.length} 个有效任务`);
        }
      }
    }

    if (Array.isArray(route?.prePostQuiz)) {
      if (route.prePostQuiz.length === 0) {
        warn(`路线 ${label}.prePostQuiz 当前为空数组（合入 Codex 分支后应包含 5 道前后测题目）`);
      } else if (route.prePostQuiz.length < 3) {
        warn(`路线 ${label}.prePostQuiz 仅 ${route.prePostQuiz.length} 题，设计规范建议 5 题`);
      } else {
        pass(`路线 ${label}.prePostQuiz 已填充 ${route.prePostQuiz.length} 道题目`);
      }
    }

    if (Array.isArray(route?.efficacyQuestions)) {
      if (route.efficacyQuestions.length === 0) {
        warn(`路线 ${label}.efficacyQuestions 当前为空数组（合入 Codex 分支后应包含 3 道自我效能题）`);
      } else {
        pass(`路线 ${label}.efficacyQuestions 已填充 ${route.efficacyQuestions.length} 道题目`);
      }
    }
  }
}

async function checkModuleContractsAndStore() {
  section('5. 模块动态导入、导出契约与 store 读写自检');

  // 5.1 store.js
  try {
    const { store } = await import(pathToFileURL(path.join(ROOT, 'src/state/store.js')).href);
    const methods = [
      'getState',
      'saveProfile',
      'completeTask',
      'savePreTest',
      'savePostTest',
      'unlockStamp',
      'exportAnonymousReport',
      'resetAll',
    ];
    const missing = methods.filter((m) => typeof store?.[m] !== 'function');
    if (missing.length) {
      fail(`store 缺少方法：${missing.join(', ')}`);
    } else {
      pass('store.js 全部 8 个契约方法已导出');

      // Run in-memory roundtrip smoke test
      store.resetAll();
      store.saveProfile({ answers: [0, 1, 2], tags: ['银幕旋律派', '好奇听众'], recommendedRouteId: 'concert-hall' });
      store.savePreTest('concert-hall', 2, 5, [0, 1, 2, 0, 1]);
      store.completeTask('concert-hall', 'task-1', 2, 2);
      store.savePostTest('concert-hall', 5, 5, [1, 1, 2, 0, 1], [4, 5, 5]);
      store.unlockStamp('concert-hall', '终于知道乐章之间不用鼓掌了', '去听一次校交响乐团演出');
      const report = store.exportAnonymousReport();

      const hasValidSchema = report?.schema === 'first-show-anonymous-eval-v1';
      const hasStamp = Array.isArray(report?.stampedRoutes) && report.stampedRoutes.includes('concert-hall');
      const hasTaskCount = report?.completedTaskCounts?.['concert-hall'] === 1;
      const forbiddenPiiKeys = ['studentId', 'name', 'phone', 'email', 'openid'];
      const leakedKeys = forbiddenPiiKeys.filter((k) => k in report);

      if (hasValidSchema && hasStamp && hasTaskCount && leakedKeys.length === 0) {
        pass('store 状态闭环与匿名评估 JSON 导出校验通过（零 PII 字段）');
      } else {
        fail(`store 导出契约异常：schema=${report?.schema}, leakedKeys=${leakedKeys.join(',')}`);
      }
      store.resetAll();
    }
  } catch (err) {
    fail(`src/state/store.js 导入/测试失败：${err.message}`);
  }

  // 5.2 shareCard.js
  try {
    const shareMod = await import(pathToFileURL(path.join(ROOT, 'src/components/shareCard.js')).href);
    const expectedFns = [
      'renderPassportShareCanvas',
      'generateShareCardDataUrl',
      'downloadShareCardPng',
      'createShareCardButton',
    ];
    const missing = expectedFns.filter((fn) => typeof shareMod[fn] !== 'function');
    if (missing.length) {
      fail(`src/components/shareCard.js 缺少导出函数：${missing.join(', ')}`);
    } else if (shareMod.SHARE_CARD_SPEC?.width === 1080 && shareMod.SHARE_CARD_SPEC?.height === 1920) {
      pass('src/components/shareCard.js 导出完整且满足 9:16 (1080×1920) 规格');
    } else {
      fail('src/components/shareCard.js SHARE_CARD_SPEC 尺寸不符合 9:16 (1080×1920)');
    }
  } catch (err) {
    fail(`src/components/shareCard.js 导入失败：${err.message}`);
  }

  // 5.3 complianceModal.js
  try {
    const modalMod = await import(pathToFileURL(path.join(ROOT, 'src/components/complianceModal.js')).href);
    const expectedFns = ['initComplianceModal', 'openComplianceModal', 'closeComplianceModal'];
    const missing = expectedFns.filter((fn) => typeof modalMod[fn] !== 'function');
    const tabIds = Array.isArray(modalMod.COMPLIANCE_TABS) ? modalMod.COMPLIANCE_TABS.map((t) => t.id) : [];
    const requiredTabs = ['evidence', 'ai', 'audio', 'privacy'];
    const missingTabs = requiredTabs.filter((id) => !tabIds.includes(id));

    if (missing.length) {
      fail(`src/components/complianceModal.js 缺少导出函数：${missing.join(', ')}`);
    } else if (missingTabs.length) {
      fail(`src/components/complianceModal.js 缺少合规标签页：${missingTabs.join(', ')}`);
    } else {
      const api = modalMod.initComplianceModal();
      if (typeof api?.open === 'function' && typeof api?.close === 'function') {
        pass('src/components/complianceModal.js 导出完整，4 项合规说明齐全且无顶层 DOM 崩溃');
      } else {
        fail('initComplianceModal() 返回值不符合预期');
      }
    }
  } catch (err) {
    fail(`src/components/complianceModal.js 导入失败：${err.message}`);
  }

  // 5.4 Views & audioPlayer contract check
  const moduleExportChecks = [
    { rel: 'src/components/audioPlayer.js', exportName: 'createAudioPlayerElement' },
    { rel: 'src/views/homeView.js', exportName: 'renderHomeView' },
    { rel: 'src/views/quizView.js', exportName: 'renderQuizView' },
    { rel: 'src/views/routesView.js', exportName: 'renderRoutesView' },
    { rel: 'src/views/learnView.js', exportName: 'renderLearnView' },
    { rel: 'src/views/passportView.js', exportName: 'renderPassportView' },
  ];

  for (const item of moduleExportChecks) {
    try {
      const mod = await import(pathToFileURL(path.join(ROOT, item.rel)).href);
      if (typeof mod[item.exportName] === 'function') {
        pass(`${item.rel} 正确导出 ${item.exportName}()`);
      } else {
        fail(`${item.rel} 未导出函数 ${item.exportName}()`);
      }
    } catch (err) {
      fail(`${item.rel} 动态导入失败：${err.message}`);
    }
  }
}

async function checkDocsAndComplianceRedlines() {
  section('6. 参赛文档内容结构与合规红线静态扫描');

  const docChecks = [
    {
      rel: 'docs/interview-guide.md',
      patterns: [/10[—\-–]15/, /半结构化/, /知情同意/, /非音乐/],
      desc: '半结构化访谈提纲（10-15人 / 知情同意 / 非音乐专业）',
    },
    {
      rel: 'docs/partner-outreach.md',
      patterns: [/沟通函|商洽函|合作函/, /R01/, /R15/, /非商业/],
      desc: '合作沟通函模板与 15 个校园资源清单（R01-R15）',
    },
    {
      rel: 'docs/submission-kit.md',
      patterns: [/第九届/, /第 8 项|第8项/, /AI 辅助/, /留痕台账/],
      desc: '第九届网络文化节 8 项 PPT 大纲与 AI 留痕模板',
    },
  ];

  for (const check of docChecks) {
    const abs = path.join(ROOT, check.rel);
    if (!fs.existsSync(abs)) {
      fail(`文档缺失：${check.rel}`);
      continue;
    }
    const content = fs.readFileSync(abs, 'utf8');
    const allMatched = check.patterns.every((re) => re.test(content));
    if (allMatched) {
      pass(`${check.rel} 结构核验通过（${check.desc}）`);
    } else {
      fail(`${check.rel} 缺少关键章节标识（预期：${check.desc}）`);
    }
  }

  // Scan src/ for forbidden third-party tracking / commercial ad scripts
  const srcFiles = listFilesRecursive(path.join(ROOT, 'src'), '.js');
  const forbiddenPatterns = [
    { name: 'Google Analytics / GTM', re: /googletagmanager|google-analytics/i },
    { name: 'Baidu Tongji Tracker', re: /hm\.baidu\.com/i },
    { name: 'Payment SDK', re: /wx\.requestPayment|alipay\.trade/i },
  ];

  let clean = true;
  for (const file of srcFiles) {
    const text = fs.readFileSync(file, 'utf8');
    for (const rule of forbiddenPatterns) {
      if (rule.re.test(text)) {
        fail(`${path.relative(ROOT, file)} 命中合规红线禁词：${rule.name}`);
        clean = false;
      }
    }
  }
  if (clean) {
    pass('src/ 未发现第三方追踪埋点或商业支付调用，符合零登录非商业红线');
  }
}

async function main() {
  console.log('《第一场 · 大学生校园美育入门收集册》冒烟自检启动...');
  console.log(`项目根目录：${ROOT}`);

  await checkStaticFiles();
  await checkIndexHtml();
  await checkImportGraphAndSyntax();
  await checkRoutesDataStructure();
  await checkModuleContractsAndStore();
  await checkDocsAndComplianceRedlines();

  console.log('\n==============================');
  console.log(
    `自检完成：PASS ${results.pass.length} ｜ WARN ${results.warn.length} ｜ FAIL ${results.fail.length}`,
  );
  console.log('==============================');

  if (results.fail.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('冒烟脚本执行异常：', err);
  process.exitCode = 1;
});
