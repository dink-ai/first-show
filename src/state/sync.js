import { APP_CONFIG } from '../config.js';
import { store } from './store.js';

/**
 * 学生端“自愿匿名同步”客户端。
 *
 * 边界：
 *  - 默认关闭（由 APP_CONFIG.defaultAutoSync 控制）；没有主动开启时不会发网络请求。
 *  - 只发送匿名问卷的可统计选项，以及学习评估的分数、任务完成数、印章路线。
 *  - 不发送姓名、学号、设备信息，也不发送第 11 题、盖章感悟等自由文本。
 *  - 网络失败时保留本地标记，下次状态变化、恢复联网或重新打开页面时重试。
 */

const PREF_KEY = 'first_show_sync_pref_v1';
const META_KEY = 'first_show_sync_meta_v1';
const CLIENT_ID_KEY = 'first_show_anon_id';
const SURVEY_HASH_KEY = 'first_show_sync_survey_v1';
const LEARNING_HASH_KEY = 'first_show_sync_learning_v1';
const FINAL_SURVEY_HASH_KEY = 'first_show_sync_final_survey_v1';
const DEBOUNCE_MS = 600;
const REQUEST_TIMEOUT_MS = 8000;

const listeners = new Set();

function storageGet(key) {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function storageSet(key, value) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / private mode errors.
  }
}

function loadEnabled() {
  const raw = storageGet(PREF_KEY);
  if (raw === null) return Boolean(APP_CONFIG.defaultAutoSync);
  return raw === '1';
}

function loadMeta() {
  const fallback = { state: 'idle', lastSyncedAt: null, pending: false };
  try {
    const raw = storageGet(META_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function saveMeta(value) {
  try {
    storageSet(META_KEY, JSON.stringify(value));
  } catch {
    // Ignore storage errors; the next page load will retry from local data.
  }
}

function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16);
}

function makeAnonymousId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `anon-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

let fallbackClientId = null;

function getOrCreateClientId() {
  const existing = storageGet(CLIENT_ID_KEY);
  if (existing && existing.length >= 8) {
    fallbackClientId = existing;
    return existing;
  }
  if (fallbackClientId) return fallbackClientId;
  const created = makeAnonymousId();
  fallbackClientId = created;
  storageSet(CLIENT_ID_KEY, created);
  return created;
}

function sanitizeAnswers(answers) {
  const source = answers && typeof answers === 'object' && !Array.isArray(answers) ? answers : {};
  const cleaned = {};

  for (const [questionId, value] of Object.entries(source)) {
    if (questionId === 'q11' || !value || typeof value !== 'object') continue;
    if (Array.isArray(value.values)) {
      if (value.values.length) cleaned[questionId] = { values: [...value.values] };
      continue;
    }
    if (typeof value.value === 'string') {
      if (value.value) cleaned[questionId] = { value: value.value };
      continue;
    }
    // q4 矩阵题只保留 1—5 的数字评分。
    const matrix = {};
    for (const [rowKey, score] of Object.entries(value)) {
      if (Number.isInteger(score) && score >= 1 && score <= 5) matrix[rowKey] = score;
    }
    if (Object.keys(matrix).length) cleaned[questionId] = matrix;
  }
  return cleaned;
}

function sanitizeTests(tests) {
  const source = tests && typeof tests === 'object' && !Array.isArray(tests) ? tests : {};
  const cleaned = {};
  for (const [routeId, entry] of Object.entries(source)) {
    if (!entry || typeof entry !== 'object') continue;
    const score = Number(entry.score);
    const total = Number(entry.total);
    if (Number.isInteger(score) && Number.isInteger(total) && total > 0 && score >= 0 && score <= total) {
      cleaned[routeId] = { score, total };
    }
  }
  return cleaned;
}

function sanitizeEfficacy(efficacy) {
  const source = efficacy && typeof efficacy === 'object' && !Array.isArray(efficacy) ? efficacy : {};
  const cleaned = {};
  for (const [routeId, entry] of Object.entries(source)) {
    if (!entry || !Array.isArray(entry.scores) || entry.scores.length !== 3) continue;
    const scores = entry.scores.map((score) => Number(score));
    if (scores.every((score) => Number.isInteger(score) && score >= 1 && score <= 5)) {
      cleaned[routeId] = { scores };
    }
  }
  return cleaned;
}

function sanitizeCompletedTasks(counts) {
  const source = counts && typeof counts === 'object' && !Array.isArray(counts) ? counts : {};
  const cleaned = {};
  for (const [routeId, count] of Object.entries(source)) {
    const value = Number(count);
    if (Number.isInteger(value) && value > 0 && value <= 10) cleaned[routeId] = value;
  }
  return cleaned;
}

function sanitizeStampedRoutes(routes) {
  if (!Array.isArray(routes)) return [];
  return [...new Set(routes.filter((routeId) => typeof routeId === 'string' && routeId.length > 0))];
}

function buildSurveyReport(anonymousId) {
  const profile = store.getState()?.profile;
  if (!profile || !Array.isArray(profile.tags) || !profile.tags.length || !profile.recommendedRouteId) {
    return null;
  }
  const report = {
    schema: 'first-show-survey-v1',
    anonymousId,
    consent: true,
    exportedAt: new Date().toISOString(),
    answers: sanitizeAnswers(profile.answers),
    tags: profile.tags,
    recommendedRouteId: profile.recommendedRouteId,
  };
  return {
    report,
    hash: fnv1a(JSON.stringify({
      answers: report.answers,
      tags: report.tags,
      recommendedRouteId: report.recommendedRouteId,
    })),
  };
}

function buildLearningReport(anonymousId) {
  const exported = store.exportAnonymousReport();
  const preTests = sanitizeTests(exported.preTests);
  const postTests = sanitizeTests(exported.postTests);
  const efficacy = sanitizeEfficacy(exported.efficacy);
  const completedTaskCounts = sanitizeCompletedTasks(exported.completedTaskCounts);
  const stampedRoutes = sanitizeStampedRoutes(exported.stampedRoutes);

  if (
    !Object.keys(preTests).length
    && !Object.keys(postTests).length
    && !Object.keys(efficacy).length
    && !Object.keys(completedTaskCounts).length
    && !stampedRoutes.length
  ) {
    return null;
  }

  const report = {
    schema: 'first-show-anonymous-eval-v1',
    anonymousId,
    consent: true,
    exportedAt: new Date().toISOString(),
    preTests,
    postTests,
    efficacy,
    completedTaskCounts,
    stampedRoutes,
  };
  return {
    report,
    hash: fnv1a(JSON.stringify({
      preTests: report.preTests,
      postTests: report.postTests,
      efficacy: report.efficacy,
      completedTaskCounts: report.completedTaskCounts,
      stampedRoutes: report.stampedRoutes,
    })),
  };
}

function buildFinalSurveyReport(anonymousId) {
  let record = null;
  try { record = JSON.parse(storageGet('first-show-final-survey') || 'null'); } catch { record = null; }
  if (!record?.submittedAt || !record.answers || typeof record.answers !== 'object') return null;
  const allowed = ['PU1','PU2','PU3','PU4','PU5','PU6','IM1','IM2','IM3','IM4','IM5','IM6','IM7',
    'GE1','GE2','GE3','GE4','GE5','GE6','GE7','GE8','GE9','W1','B1','B2','B3','B4','B5'];
  const answers = {};
  for (const k of allowed) {
    const v = record.answers[k];
    if (typeof v === 'number' && Number.isFinite(v)) answers[k] = v;
    else if (typeof v === 'string' && v) answers[k] = v;
  }
  if (Object.keys(answers).length < allowed.length) return null;
  const report = {
    schema: 'first-show-final-survey-v1',
    type: 'final-survey',
    anonymousId,
    consent: true,
    exportedAt: new Date().toISOString(),
    submittedAt: record.submittedAt,
    answers,
  };
  return { report, hash: fnv1a(JSON.stringify(answers)) };
}

let enabled = loadEnabled();
let meta = loadMeta();
if (meta.state === 'syncing') meta = { ...meta, state: 'pending', pending: true };
if (!enabled) meta = { ...meta, state: 'disabled' };

let timer = null;
let inflight = false;
let rerun = false;

function emit() {
  const snapshot = syncClient.getStatus();
  listeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      // Ignore subscriber errors.
    }
  });
}

async function postReport(job, endpoint) {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timeout = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(job.report),
      mode: 'cors',
      credentials: 'omit',
      keepalive: true,
      signal: controller?.signal,
    });
    if (!response.ok) return false;
    storageSet(job.hashKey, job.hash);
    return true;
  } catch {
    return false;
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

async function syncNow(reason = 'manual') {
  if (!enabled || inflight || typeof fetch !== 'function') return false;
  const endpoint = APP_CONFIG.syncEndpoint;
  if (!endpoint) return false;

  inflight = true;
  meta = { ...meta, state: 'syncing', pending: true };
  saveMeta(meta);
  emit();

  try {
    const anonymousId = getOrCreateClientId();
    const survey = buildSurveyReport(anonymousId);
    const learning = buildLearningReport(anonymousId);
    const finalSurvey = buildFinalSurveyReport(anonymousId);
    const jobs = [];

    if (survey && storageGet(SURVEY_HASH_KEY) !== survey.hash) {
      jobs.push({ report: survey.report, hash: survey.hash, hashKey: SURVEY_HASH_KEY });
    }
    if (learning && storageGet(LEARNING_HASH_KEY) !== learning.hash) {
      jobs.push({ report: learning.report, hash: learning.hash, hashKey: LEARNING_HASH_KEY });
    }
    if (finalSurvey && storageGet(FINAL_SURVEY_HASH_KEY) !== finalSurvey.hash) {
      jobs.push({ report: finalSurvey.report, hash: finalSurvey.hash, hashKey: FINAL_SURVEY_HASH_KEY });
    }

    const hasAnyReport = Boolean(survey || learning || finalSurvey);
    if (!jobs.length) {
      meta = { ...meta, state: hasAnyReport ? 'synced' : 'idle', pending: false };
      saveMeta(meta);
      emit();
      return true;
    }

    const results = await Promise.all(jobs.map((job) => postReport(job, endpoint)));
    if (results.every(Boolean)) {
      meta = {
        state: 'synced',
        lastSyncedAt: new Date().toISOString(),
        pending: false,
      };
      saveMeta(meta);
      emit();
      return true;
    }

    meta = { ...meta, state: 'pending', pending: true };
    saveMeta(meta);
    emit();
    return false;
  } catch {
    meta = { ...meta, state: 'pending', pending: true };
    saveMeta(meta);
    emit();
    return false;
  } finally {
    inflight = false;
    if (rerun) {
      rerun = false;
      if (enabled) {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          timer = null;
          void syncNow('queued');
        }, 0);
      }
    }
    // `reason` is kept for callers/debugging; it is intentionally never sent.
    void reason;
  }
}

function scheduleSync(reason) {
  if (!enabled) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void syncNow(reason);
  }, DEBOUNCE_MS);
}

function flushPending() {
  if (!enabled) return;
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  void syncNow('flush');
}

export const syncClient = {
  isEnabled() {
    return enabled;
  },

  setEnabled(next) {
    const nextEnabled = Boolean(next);
    if (enabled === nextEnabled) return;
    enabled = nextEnabled;
    storageSet(PREF_KEY, enabled ? '1' : '0');

    if (!enabled) {
      clearTimeout(timer);
      timer = null;
      meta = { ...meta, state: 'disabled' };
      saveMeta(meta);
      emit();
      return;
    }

    meta = { ...meta, state: meta.pending ? 'pending' : 'idle' };
    saveMeta(meta);
    emit();
    void syncNow('toggle-on');
  },

  getStatus() {
    if (!enabled) {
      return {
        enabled: false,
        state: 'disabled',
        label: '仅存本机',
        lastSyncedAt: meta.lastSyncedAt,
        pending: false,
        endpoint: APP_CONFIG.syncEndpoint,
      };
    }

    const labels = {
      idle: '已开启同步',
      pending: '待同步',
      syncing: '同步中…',
      synced: '已同步',
    };
    const state = meta.state === 'disabled' || !labels[meta.state] ? 'idle' : meta.state;
    return {
      enabled: true,
      state,
      label: labels[state],
      lastSyncedAt: meta.lastSyncedAt,
      pending: Boolean(meta.pending),
      endpoint: APP_CONFIG.syncEndpoint,
    };
  },

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  markDirty(reason = 'change') {
    if (!enabled) return;
    meta = { ...meta, pending: true, state: 'pending' };
    saveMeta(meta);
    emit();
    scheduleSync(reason);
  },

  syncNow,
};

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    if (enabled) void syncNow('online-retry');
  });
  window.addEventListener('pagehide', flushPending);
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPending();
  });
}

if (enabled) {
  // Let the app attach its UI subscribers first, then send any missing snapshot.
  setTimeout(() => {
    if (enabled) void syncNow('init');
  }, 0);
}
