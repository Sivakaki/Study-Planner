/* =====================================================
   STORAGE.JS
   Single source of truth for everything saved to
   localStorage. Every other file reads/writes through
   the `Store` object below instead of touching
   localStorage directly — keeps the data model
   consistent across index.html and the sub-pages.
===================================================== */

const StorageKeys = {
  THEME: "theme",
  PROFILE: "profile",
  STATS: "stats",
  SUBJECTS: "subjects",
  TASKS: "tasks",
  SESSIONS: "sessionsToday",
  WEEKLY_LOG: "weeklyLog",
  STREAK: "streak",
  NOTIFICATIONS: "notifications",
  EXAM: "exam",
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Pages inside /pages/ need "../assets/", the root index.html needs "./assets/".
// Computed once here so every script that swaps an icon's `src` agrees.
const ASSET_BASE = location.pathname.includes("/pages/") ? "../assets/" : "./assets/";

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.warn("Storage read failed for", key, err);
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn("Storage write failed for", key, err);
    return false;
  }
}

function defaultExamDate() {
  const d = new Date();
  d.setDate(d.getDate() + 21);
  return d.toISOString().split("T")[0];
}

const DEFAULTS = {
  profile: { name: "", goal: 6, photo: "" },
  stats: { dailyGoal: 6, studiedToday: 0, progress: 0 },
  subjects: [],
  tasks: {
    Pending: [],
    Completed: [],
  },
  sessionsToday: [],
  weeklyLog: {
    Mon: { subject: "—", hours: 0 },
    Tue: { subject: "—", hours: 0 },
    Wed: { subject: "—", hours: 0 },
    Thu: { subject: "—", hours: 0 },
    Fri: { subject: "—", hours: 0 },
    Sat: { subject: "—", hours: 0 },
    Sun: { subject: "—", hours: 0 },
  },
  streak: { streak: 0, lastDate: null },
  notifications: {
    new: [],
    old: [],
  },
  exam: { name: "", date: "" },
};

const Store = {
  getProfile: () => readJSON(StorageKeys.PROFILE, { ...DEFAULTS.profile }),
  setProfile: (v) => writeJSON(StorageKeys.PROFILE, v),

  getStats: () => readJSON(StorageKeys.STATS, { ...DEFAULTS.stats }),
  setStats: (v) => writeJSON(StorageKeys.STATS, v),

  getSubjects: () => readJSON(StorageKeys.SUBJECTS, DEFAULTS.subjects),
  setSubjects: (v) => writeJSON(StorageKeys.SUBJECTS, v),

  getTasks: () => readJSON(StorageKeys.TASKS, DEFAULTS.tasks),
  setTasks: (v) => writeJSON(StorageKeys.TASKS, v),

  getSessionsToday: () => readJSON(StorageKeys.SESSIONS, DEFAULTS.sessionsToday),
  setSessionsToday: (v) => writeJSON(StorageKeys.SESSIONS, v),

  getWeeklyLog: () => readJSON(StorageKeys.WEEKLY_LOG, DEFAULTS.weeklyLog),
  setWeeklyLog: (v) => writeJSON(StorageKeys.WEEKLY_LOG, v),

  getStreak: () => readJSON(StorageKeys.STREAK, { ...DEFAULTS.streak }),
  setStreak: (v) => writeJSON(StorageKeys.STREAK, v),

  getNotifications: () => readJSON(StorageKeys.NOTIFICATIONS, DEFAULTS.notifications),
  setNotifications: (v) => writeJSON(StorageKeys.NOTIFICATIONS, v),

  getExam: () => readJSON(StorageKeys.EXAM, { ...DEFAULTS.exam }),
  setExam: (v) => writeJSON(StorageKeys.EXAM, v),

  nextId: (list) => (list.length ? Math.max(...list.map((i) => i.id)) + 1 : 1),

  resetAll: () => {
    Object.values(StorageKeys).forEach((k) => localStorage.removeItem(k));
  },
};

/* ---------------------------- Small shared helpers ---------------------------- */

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function todayAbbrev() {
  return WEEKDAYS[new Date().getDay()];
}

function clampPercent(n) {
  return Math.max(0, Math.min(100, Math.round(n)));
}
