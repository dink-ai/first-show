import { APP_CONFIG } from '../config.js';
import { store } from './store.js';

const PREF_KEY = 'first_show_sync_pref_v1';
const META_KEY = 'first_show_sync_meta_v1';
const CLIENT_ID_KEY = 'first_show_anon_client_id_v1';

const listeners = new Set();

function safeStorageGet(key) {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function getOrCreateClientId() {
  let id = safeStorageGet(CLIENT_ID_KEY);
  if (!id) {
    const rand =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    id = `anon-${rand}`;
    safeStorageSet(CLIENT_ID_KEY, id);
  }
  return id;
}

function loadEnabled() {
  const raw = safeStorageGet(PREF_KEY);
  if (raw === null) return Boolean(APP_CONFIG.defaultAutoSync);
  return raw === '1';
}

function loadMeta() {
  try {
    const raw = safeStorageGet(META_KEY);
    if (!raw) return { state: 'idle', lastSyncedAt: null, pending: false };
    return { state: 'idle', lastSyncedAt: null, pending: false, ...JSON.parse(raw) };
  } catch {
    return { state: 'idle', lastSyncedAt: null, pending: false };
  }
}

function saveMeta(meta) {
  safeStorageSet(META_KEY, JSON.stringify(meta));
}

let enabled = loadEnabled();
let meta = loadMeta();
let inflight = false;

function emit() {
  const snapshot = syncClient.getStatus();
  listeners.forEach((fn) => {
    try {
      fn(snapshot);
    } catch {
      // Ignore subscriber errors
    }
  });
}

function buildPayload(reason) {
  const state = store.getState();
  return {
    schema: 'first-show-sync-v1',
    clientId: getOrCreateClientId(),
    reason,
    sentAt: new Date().toISOString(),
    report: store.exportAnonymousReport(),
    surveyAnswers: state.profile?.answers || null,
    reflections: Object.fromEntries(
      Object.entries(state.stamps || {}).map(([routeId, stamp]) => [
        routeId,
        {
          stampedAt: stamp.stampedAt || null,
          reflection: stamp.reflection || '',
          nextWish: stamp.nextWish || '',
        },
      ])
    ),
  };
}

export const syncClient = {
  isEnabled() {
    return enabled;
  },

  setEnabled(next) {
    enabled = Boolean(next);
    safeStorageSet(PREF_KEY, enabled ? '1' : '0');
    if (!enabled) {
      meta = { ...meta, state: 'disabled' };
      saveMeta(meta);
      emit();
      return;
    }
    meta = { ...meta, state: meta.pending ? 'pending' : 'idle' };
    saveMeta(meta);
    emit();
    this.syncNow('toggle-on');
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
    const labelMap = {
      idle: '已开启同步',
      syncing: '同步中…',
      synced: '已同步',
      pending: '待同步',
    };
    return {
      enabled: true,
      state: meta.state || 'idle',
      label: labelMap[meta.state] || '待同步',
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
    this.syncNow(reason);
  },

  async syncNow(reason = 'manual') {
    if (!enabled || inflight || typeof fetch !== 'function') return false;
    const endpoint = APP_CONFIG.syncEndpoint;
    if (!endpoint) return false;

    inflight = true;
    meta = { ...meta, state: 'syncing' };
    emit();

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload(reason)),
        keepalive: true,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      meta = {
        state: 'synced',
        lastSyncedAt: new Date().toISOString(),
        pending: false,
      };
      saveMeta(meta);
      inflight = false;
      emit();
      return true;
    } catch {
      meta = {
        ...meta,
        state: 'pending',
        pending: true,
      };
      saveMeta(meta);
      inflight = false;
      emit();
      return false;
    }
  },
};

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    if (enabled && meta.pending) {
      syncClient.syncNow('online-retry');
    }
  });
}
