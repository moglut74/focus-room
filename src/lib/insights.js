import { dateKeyOf } from './storage';

const DAY_MS = 24 * 60 * 60 * 1000;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function levelFor(minutes) {
  if (minutes >= 120) return 4;
  if (minutes >= 60) return 3;
  if (minutes >= 25) return 2;
  if (minutes > 0) return 1;
  return 0;
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function shiftDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function minutesFor(history, key) {
  const entry = history[key];
  if (!entry) return 0;
  return Math.max(0, Math.round((Number(entry.focusSeconds) || 0) / 60));
}

function sessionsFor(history, key) {
  const entry = history[key];
  return entry ? Math.max(0, Math.round(Number(entry.sessions) || 0)) : 0;
}

export function buildHeatmap(history = {}, weeks = 12) {
  const today = startOfDay(new Date());
  const todayKey = dateKeyOf(today);
  const sunday = shiftDays(today, -today.getDay());
  const start = shiftDays(sunday, -(weeks - 1) * 7);

  const columns = [];
  let totalSessions = 0;
  let totalMinutes = 0;
  let activeDays = 0;
  let best = { key: null, minutes: 0 };

  for (let week = 0; week < weeks; week += 1) {
    const days = [];

    for (let index = 0; index < 7; index += 1) {
      const date = shiftDays(start, week * 7 + index);
      const key = dateKeyOf(date);
      const future = date.getTime() > today.getTime();
      const minutes = minutesFor(history, key);
      const sessions = sessionsFor(history, key);

      if (!future) {
        totalSessions += sessions;
        totalMinutes += minutes;
        if (sessions > 0) activeDays += 1;
        if (minutes > best.minutes) best = { key, minutes };
      }

      days.push({
        key,
        minutes,
        sessions,
        future,
        isToday: key === todayKey,
        level: future ? 0 : levelFor(minutes)
      });
    }

    columns.push(days);
  }

  let streak = 0;
  let cursor = today;
  if (sessionsFor(history, dateKeyOf(cursor)) === 0) cursor = shiftDays(cursor, -1);
  while (sessionsFor(history, dateKeyOf(cursor)) > 0) {
    streak += 1;
    cursor = shiftDays(cursor, -1);
  }

  let weekMinutes = 0;
  for (let i = 0; i < 7; i += 1) {
    weekMinutes += minutesFor(history, dateKeyOf(shiftDays(today, -i)));
  }

  return {
    columns,
    weeks,
    totalSessions,
    totalMinutes,
    activeDays,
    bestDay: best,
    streak,
    weekMinutes
  };
}

export function formatMinutes(minutes) {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const rest = safe % 60;
  if (hours === 0) return rest + 'm';
  if (rest === 0) return hours + 'h';
  return hours + 'h ' + rest + 'm';
}

export function formatDayLabel(key) {
  const today = startOfDay(new Date());
  const todayKey = dateKeyOf(today);
  if (key === todayKey) return 'Today';
  if (key === dateKeyOf(shiftDays(today, -1))) return 'Yesterday';

  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const monthName = date.toLocaleDateString(undefined, { month: 'short' });
  return WEEKDAYS[date.getDay()] + ' ' + date.getDate() + ' ' + monthName;
}

export function formatClock(timestamp) {
  try {
    return new Date(timestamp).toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    return '';
  }
}

export function dayDiffFromToday(key) {
  const today = startOfDay(new Date());
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return Math.round((date.getTime() - today.getTime()) / DAY_MS);
}
