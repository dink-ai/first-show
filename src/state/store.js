const STORAGE_KEY = 'first_show_passport_v1';
const changeListeners = new Set();

function notifyChange(reason) {
  changeListeners.forEach((fn) => {
    try {
      fn(reason);
    } catch {
      // Ignore listener errors
    }
  });
}

const defaultState = () => ({
  profile: null, // { answers: [], tags: [], recommendedRouteId: string, updatedAt: string }
  completedTasks: {}, // { [routeId]: { [taskId]: { score, total, completedAt } } }
  preTests: {}, // { [routeId]: { score, total, answers, completedAt } }
  postTests: {}, // { [routeId]: { score, total, answers, completedAt } }
  efficacy: {}, // { [routeId]: { scores: [1..5, 1..5, 1..5], completedAt } }
  stamps: {}, // { [routeId]: { stampedAt, reflection, nextWish } }
});

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

function save(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export const store = {
  onChange(fn) {
    changeListeners.add(fn);
    return () => changeListeners.delete(fn);
  },

  getState() {
    return load();
  },

  saveProfile({ answers, tags, recommendedRouteId }) {
    const state = load();
    state.profile = {
      answers,
      tags,
      recommendedRouteId,
      updatedAt: new Date().toISOString(),
    };
    save(state);
    notifyChange('profile');
    return state.profile;
  },

  completeTask(routeId, taskId, score = 0, total = 0) {
    const state = load();
    if (!state.completedTasks[routeId]) state.completedTasks[routeId] = {};
    state.completedTasks[routeId][taskId] = {
      score,
      total,
      completedAt: new Date().toISOString(),
    };
    save(state);
    notifyChange(`task:${routeId}:${taskId}`);
    return state;
  },

  savePreTest(routeId, score, total, answers) {
    const state = load();
    state.preTests[routeId] = {
      score,
      total,
      answers,
      completedAt: new Date().toISOString(),
    };
    save(state);
    notifyChange(`pretest:${routeId}`);
    return state;
  },

  savePostTest(routeId, score, total, answers, efficacyScores = []) {
    const state = load();
    state.postTests[routeId] = {
      score,
      total,
      answers,
      completedAt: new Date().toISOString(),
    };
    if (efficacyScores.length) {
      state.efficacy[routeId] = {
        scores: efficacyScores,
        completedAt: new Date().toISOString(),
      };
    }
    save(state);
    notifyChange(`posttest:${routeId}`);
    return state;
  },

  unlockStamp(routeId, reflection = '', nextWish = '') {
    const state = load();
    state.stamps[routeId] = {
      stampedAt: new Date().toISOString(),
      reflection,
      nextWish,
    };
    save(state);
    notifyChange(`stamp:${routeId}`);
    return state.stamps[routeId];
  },

  exportAnonymousReport() {
    const state = load();
    return {
      schema: 'first-show-anonymous-eval-v1',
      exportedAt: new Date().toISOString(),
      tags: state.profile?.tags || [],
      recommendedRouteId: state.profile?.recommendedRouteId || null,
      preTests: state.preTests,
      postTests: state.postTests,
      efficacy: state.efficacy,
      completedTaskCounts: Object.fromEntries(
        Object.entries(state.completedTasks).map(([k, v]) => [k, Object.keys(v).length])
      ),
      stampedRoutes: Object.keys(state.stamps),
    };
  },

  resetAll() {
    localStorage.removeItem(STORAGE_KEY);
    return defaultState();
  },
};
