import { useCallback, useEffect, useRef, useState } from 'react';
import { ensureAudio } from '../lib/audio';

/**
 * Timestamp-driven Pomodoro timer. The interval only refreshes the display;
 * the true remaining time comes from `endAt`, so background tabs and slow
 * frames cannot make the timer drift.
 *
 * `onComplete(finishedMode)` must return the next mode to select.
 */
export function usePomodoroTimer({ durations, onComplete }) {
  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(() => durations.focus * 60);
  const [running, setRunning] = useState(false);

  const modeRef = useRef('focus');
  const runningRef = useRef(false);
  const secondsRef = useRef(secondsLeft);
  const durationsRef = useRef(durations);
  const endAtRef = useRef(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    secondsRef.current = secondsLeft;
  }, [secondsLeft]);

  useEffect(() => {
    durationsRef.current = durations;
  }, [durations.focus, durations.short, durations.long]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const finish = useCallback(() => {
    const finishedMode = modeRef.current;
    const nextMode = onCompleteRef.current(finishedMode) || 'focus';
    const nextSeconds = durationsRef.current[nextMode] * 60;

    runningRef.current = false;
    secondsRef.current = nextSeconds;
    setRunning(false);
    modeRef.current = nextMode;
    setMode(nextMode);
    setSecondsLeft(nextSeconds);
  }, []);

  useEffect(() => {
    if (!running) return undefined;

    const id = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);

      if (remaining <= 0) {
        window.clearInterval(id);
        finish();
      }
    }, 250);

    return () => window.clearInterval(id);
  }, [running, finish]);

  const start = useCallback(() => {
    if (runningRef.current) return;

    const seconds = secondsRef.current > 0 ? secondsRef.current : durationsRef.current[modeRef.current] * 60;
    ensureAudio();
    secondsRef.current = seconds;
    runningRef.current = true;
    endAtRef.current = Date.now() + seconds * 1000;
    setRunning(true);
  }, []);

  const pause = useCallback(() => {
    if (!runningRef.current) return;

    const remaining = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
    secondsRef.current = remaining;
    runningRef.current = false;
    setSecondsLeft(remaining);
    setRunning(false);
  }, []);

  const toggle = useCallback(() => {
    if (runningRef.current) pause();
    else start();
  }, [pause, start]);

  const reset = useCallback(() => {
    const seconds = durationsRef.current[modeRef.current] * 60;
    runningRef.current = false;
    secondsRef.current = seconds;
    setRunning(false);
    setSecondsLeft(seconds);
  }, []);

  const selectMode = useCallback((nextMode) => {
    if (nextMode === modeRef.current) return;

    const seconds = durationsRef.current[nextMode] * 60;
    runningRef.current = false;
    modeRef.current = nextMode;
    secondsRef.current = seconds;
    setRunning(false);
    setMode(nextMode);
    setSecondsLeft(seconds);
  }, []);

  const resetForDurations = useCallback((nextDurations) => {
    const seconds = nextDurations[modeRef.current] * 60;
    durationsRef.current = nextDurations;
    runningRef.current = false;
    secondsRef.current = seconds;
    setRunning(false);
    setSecondsLeft(seconds);
  }, []);

  return {
    mode,
    running,
    secondsLeft,
    totalSeconds: durations[mode] * 60,
    start,
    pause,
    toggle,
    reset,
    selectMode,
    resetForDurations
  };
}
