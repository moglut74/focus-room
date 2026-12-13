import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import TimerPanel from './components/TimerPanel';
import TasksPanel from './components/TasksPanel';
import SettingsDialog from './components/SettingsDialog';
import SoundPanel from './components/SoundPanel';
import Insights from './components/Insights';
import Scene from './components/Scene';
import { useStoredState } from './hooks/useStoredState';
import { usePomodoroTimer } from './hooks/usePomodoroTimer';
import { formatTime } from './lib/pomodoro';
import { playChime } from './lib/audio';
import { isAmbientSupported, playAmbient, setAmbientVolume, stopAmbient } from './lib/ambient';
import { ROOM_BY_ID, ROOM_THEME_COLORS } from './lib/rooms';
import {
  KEYS,
  loadActiveTask,
  loadHistory,
  loadSessions,
  loadSettings,
  loadTasks,
  normalizeSettings,
  normalizeTaskText,
  todayKey,
  uid
} from './lib/storage';

const EMPTY_DAY = { sessions: 0, focusSeconds: 0 };

export default function App() {
  const [settings, setSettings] = useStoredState(KEYS.settings, loadSettings);
  const [tasks, setTasks] = useStoredState(KEYS.tasks, loadTasks);
  const [activeTaskId, setActiveTaskId] = useStoredState(KEYS.activeTask, loadActiveTask);
  const [history, setHistory] = useStoredState(KEYS.history, loadHistory);
  const [sessions, setSessions] = useStoredState(KEYS.sessions, loadSessions);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [soundsOpen, setSoundsOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', visible: false });
  const [day, setDay] = useState(todayKey);
  const [audioUnlocked, setAudioUnlocked] = useState(false);

  const toastTimer = useRef(null);

  const showToast = useCallback((message) => {
    window.clearTimeout(toastTimer.current);
    setToast({ message, visible: true });
    toastTimer.current = window.setTimeout(() => {
      setToast((current) => ({ ...current, visible: false }));
    }, 5200);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // Browsers only allow audio after a gesture, so wait for the first one.
  useEffect(() => {
    function unlock() {
      setAudioUnlocked(true);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    }

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    setAmbientVolume(settings.ambient.volume);
  }, [settings.ambient.volume]);

  useEffect(() => {
    if (!audioUnlocked) return;
    const { enabled, sound } = settings.ambient;

    if (!enabled || !sound || !isAmbientSupported()) {
      stopAmbient();
      return;
    }

    playAmbient(sound);
  }, [audioUnlocked, settings.ambient.enabled, settings.ambient.sound]);

  useEffect(() => () => stopAmbient(), []);

  const activeTask = tasks.find((task) => task.id === activeTaskId) || null;
  const today = history[day] || EMPTY_DAY;

  function handleSessionComplete(finishedMode) {
    const date = todayKey();

    if (finishedMode !== 'focus') {
      playChime(settings.sound);
      showToast('Break is over. Ready for another round?');
      return 'focus';
    }

    const minutes = settings.durations.focus;
    const tag = activeTask ? activeTask.text : null;
    const previous = history[date] || EMPTY_DAY;
    const sessionsDone = previous.sessions + 1;

    setHistory((current) => {
      const base = current[date] || EMPTY_DAY;
      return {
        ...current,
        [date]: {
          sessions: base.sessions + 1,
          focusSeconds: base.focusSeconds + minutes * 60
        }
      };
    });

    setSessions((current) =>
      [{ id: uid(), date, at: Date.now(), minutes, task: tag }, ...current].slice(0, 120)
    );

    const nextMode = sessionsDone % settings.longBreakInterval === 0 ? 'long' : 'short';
    playChime(settings.sound);
    showToast(
      nextMode === 'long'
        ? 'Focus session logged. Take a long break — you earned it.'
        : 'Focus session logged. Time for a short break.'
    );
    return nextMode;
  }

  const timer = usePomodoroTimer({
    durations: settings.durations,
    onComplete: handleSessionComplete
  });

  const cycleLength = settings.longBreakInterval;
  let cycleFilled = today.sessions % cycleLength;
  if (today.sessions > 0 && cycleFilled === 0) cycleFilled = cycleLength;

  useEffect(() => {
    document.documentElement.dataset.room = settings.room;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', ROOM_THEME_COLORS[settings.room] || ROOM_THEME_COLORS.cozy);
  }, [settings.room]);

  useEffect(() => {
    document.title = timer.running ? formatTime(timer.secondsLeft) + ' · Focus Room' : 'Focus Room';
  }, [timer.running, timer.secondsLeft]);

  useEffect(() => {
    if (!activeTaskId) return;
    if (!tasks.some((task) => task.id === activeTaskId)) setActiveTaskId(null);
  }, [tasks, activeTaskId, setActiveTaskId]);

  useEffect(() => {
    function checkDay() {
      const next = todayKey();
      setDay((current) => (current === next ? current : next));
    }

    const interval = window.setInterval(checkDay, 30000);
    document.addEventListener('visibilitychange', checkDay);
    window.addEventListener('focus', checkDay);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', checkDay);
      window.removeEventListener('focus', checkDay);
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;

      const target = event.target;
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) {
        if (event.key === 'Escape') target.blur();
        return;
      }

      if (settingsOpen || soundsOpen) return;

      if (event.code === 'Space') {
        if (target instanceof Element && target.closest('button, a, [role="tab"]')) return;
        event.preventDefault();
        timer.toggle();
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        timer.reset();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settingsOpen, soundsOpen, timer.toggle, timer.reset]);

  const addTask = useCallback(
    (text) => {
      const clean = normalizeTaskText(text);
      if (!clean) return null;

      const id = uid();
      setTasks((current) => [
        { id, text: clean, done: false, createdAt: Date.now() },
        ...current
      ].slice(0, 200));
      setActiveTaskId((current) => current || id);
      return id;
    },
    [setTasks, setActiveTaskId]
  );

  const toggleTask = useCallback(
    (id) => {
      setTasks((current) =>
        current.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
      );
    },
    [setTasks]
  );

  const deleteTask = useCallback(
    (id) => {
      setTasks((current) => current.filter((task) => task.id !== id));
      setActiveTaskId((current) => (current === id ? null : current));
    },
    [setTasks, setActiveTaskId]
  );

  const activateTask = useCallback(
    (id) => {
      setActiveTaskId((current) => (current === id ? null : id));
    },
    [setActiveTaskId]
  );

  const selectRoom = useCallback(
    (roomId) => {
      const room = ROOM_BY_ID[roomId];
      if (!room || settings.room === roomId) return;

      setSettings((current) => ({
        ...current,
        room: roomId,
        ambient: { ...current.ambient, sound: room.sound }
      }));
      showToast(room.name + ' room · ' + room.blurb);
    },
    [settings.room, setSettings, showToast]
  );

  const updateAmbient = useCallback(
    (patch) => {
      setSettings((current) => ({
        ...current,
        ambient: { ...current.ambient, ...patch }
      }));
    },
    [setSettings]
  );

  const toggleChime = useCallback(() => {
    setSettings((current) => ({ ...current, sound: !current.sound }));
  }, [setSettings]);

  const openSettings = useCallback(() => {
    setSoundsOpen(false);
    setSettingsOpen(true);
  }, []);

  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const toggleSounds = useCallback(() => setSoundsOpen((current) => !current), []);
  const closeSounds = useCallback(() => setSoundsOpen(false), []);

  function saveSettings(draft) {
    const next = normalizeSettings({
      ...settings,
      durations: draft.durations,
      longBreakInterval: draft.longBreakInterval
    });

    const durationsChanged =
      next.durations.focus !== settings.durations.focus ||
      next.durations.short !== settings.durations.short ||
      next.durations.long !== settings.durations.long;

    setSettings(next);
    if (durationsChanged) timer.resetForDurations(next.durations);
    setSettingsOpen(false);
    showToast(durationsChanged ? 'Settings saved. Current timer restarted.' : 'Settings saved.');
  }

  const focusing = timer.running && timer.mode === 'focus';
  const todayMinutes = Math.floor(today.focusSeconds / 60);

  return (
    <div className={'app' + (focusing ? ' is-focusing' : '')}>
      <Scene room={settings.room} />
      <div className="grain" aria-hidden="true" />

      <Header
        room={settings.room}
        onSelectRoom={selectRoom}
        ambient={settings.ambient}
        soundsOpen={soundsOpen}
        onToggleSounds={toggleSounds}
        onOpenSettings={openSettings}
      />

      <main className="dashboard">
        <TimerPanel
          mode={timer.mode}
          running={timer.running}
          secondsLeft={timer.secondsLeft}
          totalSeconds={timer.totalSeconds}
          activeTask={activeTask}
          hasTasks={tasks.length > 0}
          sessionsToday={today.sessions}
          cycleFilled={cycleFilled}
          cycleLength={cycleLength}
          onToggle={timer.toggle}
          onReset={timer.reset}
          onSelectMode={timer.selectMode}
        />

        <TasksPanel
          tasks={tasks}
          activeTaskId={activeTaskId}
          onAdd={addTask}
          onToggle={toggleTask}
          onDelete={deleteTask}
          onActivate={activateTask}
        />
      </main>

      <Insights history={history} sessions={sessions} />

      <footer className="site-footer">
        <p className="motto">One thing at a time.</p>
        <p className="today">
          <strong>{todayMinutes}</strong> focused minute{todayMinutes === 1 ? '' : 's'} ·{' '}
          <strong>{today.sessions}</strong> session{today.sessions === 1 ? '' : 's'} today
        </p>
      </footer>

      <SoundPanel
        open={soundsOpen}
        ambient={settings.ambient}
        chime={settings.sound}
        onChange={updateAmbient}
        onToggleChime={toggleChime}
        onClose={closeSounds}
      />

      <SettingsDialog
        open={settingsOpen}
        settings={settings}
        onClose={closeSettings}
        onSave={saveSettings}
      />

      <div
        className={'toast' + (toast.visible ? ' is-visible' : '')}
        role="status"
        aria-live="polite"
      >
        {toast.message}
      </div>
    </div>
  );
}
