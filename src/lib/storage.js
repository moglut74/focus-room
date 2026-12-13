import { ROOM_BY_ID, ROOM_IDS, SOUND_IDS } from './rooms';

export const KEYS = {
  tasks: 'focusroom:v2:tasks',
  activeTask: 'focusroom:v2:active-task',
  settings: 'focusroom:v2:settings',
  history: 'focusroom:v3:history',
  sessions: 'focusroom:v3:sessions'
};

const LEGACY_STATS_KEY = 'focusroom:v2:stats';

export const DEFAULT_SETTINGS = {
  room: 'cozy',
  sound: true,
  ambient: { enabled: true, sound: 'fire', volume: 0.55 },
  durations: { focus: 25, short: 5, long: 15 },
  longBreakInterval: 4
};

export const DURATION_LIMITS = {
  focus: { min: 1, max: 90 },
  short: { min: 1, max: 30 },
  long: { min: 1, max: 60 }
};

export const ROUND_LIMITS = { min: 2, max: 8 };

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

export function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function dateKeyOf(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
}

export function todayKey() {
  return dateKeyOf(new Date());
}

export function clampInt(value, min, max, fallback) {
  const number = Math.round(Number(value));
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

export function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function normalizeRoom(raw) {
  if (ROOM_IDS.includes(raw.room)) return raw.room;
  // Migrate the old light/dark setting into a matching room.
  if (raw.theme === 'light') return 'minimal';
  return DEFAULT_SETTINGS.room;
}

export function normalizeSettings(raw = {}) {
  const durations = raw.durations && typeof raw.durations === 'object' ? raw.durations : {};
  const ambient = raw.ambient && typeof raw.ambient === 'object' ? raw.ambient : {};
  const room = normalizeRoom(raw);
  const sound = SOUND_IDS.includes(ambient.sound) ? ambient.sound : ROOM_BY_ID[room].sound;

  return {
    room,
    sound: raw.sound !== false,
    ambient: {
      enabled: ambient.enabled !== false,
      sound,
      volume: clampNumber(ambient.volume, 0, 1, DEFAULT_SETTINGS.ambient.volume)
    },
    durations: {
      focus: clampInt(durations.focus, DURATION_LIMITS.focus.min, DURATION_LIMITS.focus.max, DEFAULT_SETTINGS.durations.focus),
      short: clampInt(durations.short, DURATION_LIMITS.short.min, DURATION_LIMITS.short.max, DEFAULT_SETTINGS.durations.short),
      long: clampInt(durations.long, DURATION_LIMITS.long.min, DURATION_LIMITS.long.max, DEFAULT_SETTINGS.durations.long)
    },
    longBreakInterval: clampInt(
      raw.longBreakInterval,
      ROUND_LIMITS.min,
      ROUND_LIMITS.max,
      DEFAULT_SETTINGS.longBreakInterval
    )
  };
}

export function loadSettings() {
  return normalizeSettings(readJson(KEYS.settings, {}));
}

export function loadTasks() {
  const raw = readJson(KEYS.tasks, []);
  if (!Array.isArray(raw)) return [];

  return raw
    .filter((task) => task && typeof task.text === 'string' && task.text.trim())
    .slice(0, 200)
    .map((task) => ({
      id: typeof task.id === 'string' && task.id ? task.id : uid(),
      text: task.text.trim().slice(0, 120),
      done: Boolean(task.done),
      createdAt: Number(task.createdAt) || Date.now()
    }));
}

export function loadActiveTask() {
  const value = readJson(KEYS.activeTask, null);
  return typeof value === 'string' ? value : null;
}

function sanitizeDay(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const sessions = Math.max(0, Math.round(Number(entry.sessions) || 0));
  const focusSeconds = Math.max(0, Number(entry.focusSeconds) || 0);
  if (sessions === 0 && focusSeconds === 0) return null;
  return { sessions, focusSeconds };
}

export function loadHistory() {
  const raw = readJson(KEYS.history, {});
  const history = {};

  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    Object.keys(raw).forEach((key) => {
      if (!DATE_KEY.test(key)) return;
      const day = sanitizeDay(raw[key]);
      if (day) history[key] = day;
    });
  }

  // Seed the heatmap from the previous single-day stats key, if present.
  const legacy = readJson(LEGACY_STATS_KEY, null);
  if (legacy && DATE_KEY.test(legacy.date) && !history[legacy.date]) {
    const day = sanitizeDay(legacy);
    if (day) history[legacy.date] = day;
  }

  return history;
}

export function loadSessions() {
  const raw = readJson(KEYS.sessions, []);
  if (!Array.isArray(raw)) return [];

  return raw
    .filter(
      (session) =>
        session &&
        typeof session.date === 'string' &&
        DATE_KEY.test(session.date) &&
        Number.isFinite(Number(session.at)) &&
        Number.isFinite(Number(session.minutes))
    )
    .slice(0, 120)
    .map((session) => ({
      id: typeof session.id === 'string' && session.id ? session.id : uid(),
      date: session.date,
      at: Number(session.at),
      minutes: clampInt(session.minutes, 0, 24 * 60, 25),
      task: typeof session.task === 'string' && session.task.trim() ? session.task.trim().slice(0, 120) : null
    }));
}

export function normalizeTaskText(text) {
  return String(text).trim().replace(/\s+/g, ' ').slice(0, 120);
}
