import { MODE_META, MODES, formatTime } from '../lib/pomodoro';
import { PauseIcon, PlayIcon, ResetIcon } from './icons';

const RING_RADIUS = 146;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function TimerPanel({
  mode,
  running,
  secondsLeft,
  totalSeconds,
  activeTask,
  hasTasks,
  sessionsToday,
  cycleFilled,
  cycleLength,
  onToggle,
  onReset,
  onSelectMode
}) {
  const progress = totalSeconds > 0 ? Math.min(1, Math.max(0, secondsLeft / totalSeconds)) : 0;
  const dashOffset = CIRCUMFERENCE * (1 - progress);
  const durationMinutes = Math.round(totalSeconds / 60);
  const meta = MODE_META[mode];

  let startLabel = mode === 'focus' ? 'Start' : 'Start break';
  if (running) startLabel = 'Pause';
  else if (secondsLeft > 0 && secondsLeft < totalSeconds) startLabel = 'Resume';

  let cycleLabel = 'Pomodoro cycle';
  if (sessionsToday > 0) {
    const completedBefore = cycleFilled === cycleLength ? 1 : 0;
    const cycleNumber = Math.floor((sessionsToday - completedBefore) / cycleLength) + 1;
    cycleLabel = 'Cycle ' + cycleNumber + ' · ' + cycleFilled + '/' + cycleLength;
  }

  const emptyLabel = hasTasks ? 'Tap a task to focus on it' : 'No task selected';

  return (
    <section className="panel timer-panel" aria-labelledby="timerHeading">
      <div className="panel-top">
        <div>
          <p className="eyebrow">Session</p>
          <h1 id="timerHeading">Your focus room</h1>
        </div>
        <span className="stat-pill">
          <strong>{sessionsToday}</strong> today
        </span>
      </div>

      <div className="mode-tabs" role="tablist" aria-label="Timer mode">
        {MODES.map((item) => (
          <button
            key={item}
            className={'mode' + (mode === item ? ' is-active' : '')}
            type="button"
            role="tab"
            aria-selected={mode === item}
            onClick={() => onSelectMode(item)}
          >
            {MODE_META[item].tab}
          </button>
        ))}
      </div>

      <div className="timer-stage">
        <svg className="ring" viewBox="0 0 320 320" aria-hidden="true">
          <defs>
            <linearGradient id="ringGrad" x1="10%" y1="0%" x2="90%" y2="100%">
              <stop className="stop-a" offset="0%" />
              <stop className="stop-b" offset="100%" />
            </linearGradient>
          </defs>
          <circle className="ring-track" cx="160" cy="160" r={RING_RADIUS} />
          <circle
            className="ring-progress"
            cx="160"
            cy="160"
            r={RING_RADIUS}
            style={{ strokeDasharray: CIRCUMFERENCE, strokeDashoffset: dashOffset }}
          />
        </svg>

        <div className="timer-face">
          <p
            className={'active-task' + (activeTask ? '' : ' is-empty')}
            title={activeTask ? activeTask.text : undefined}
          >
            <span className="dot" aria-hidden="true" />
            <span>{activeTask ? activeTask.text : emptyLabel}</span>
          </p>
          <div className="time" role="timer" aria-label={formatTime(secondsLeft) + ' remaining'}>
            {formatTime(secondsLeft)}
          </div>
          <p className="timer-caption">
            {meta.label} · {durationMinutes} min
          </p>
        </div>
      </div>

      <div className="controls">
        <button
          className="btn btn-primary"
          type="button"
          data-running={running}
          aria-label={startLabel + ' timer'}
          onClick={onToggle}
        >
          {running ? <PauseIcon /> : <PlayIcon />}
          <span>{startLabel}</span>
        </button>
        <button className="btn btn-ghost" type="button" aria-label="Reset timer" onClick={onReset}>
          <ResetIcon />
          Reset
        </button>
      </div>

      <div className="cycle">
        <span>{cycleLabel}</span>
        <span
          className="cycle-dots"
          role="img"
          aria-label={cycleFilled + ' of ' + cycleLength + ' sessions in this cycle'}
        >
          {Array.from({ length: cycleLength }, (_, index) => (
            <span key={index} className={index < cycleFilled ? 'is-filled' : ''} />
          ))}
        </span>
      </div>

      <p className="hint">
        <kbd>Space</kbd> start / pause &nbsp;·&nbsp; <kbd>R</kbd> reset
      </p>
    </section>
  );
}
