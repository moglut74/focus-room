import { useMemo } from 'react';
import {
  buildHeatmap,
  formatClock,
  formatDayLabel,
  formatMinutes
} from '../lib/insights';
import { CalendarIcon, FlameIcon } from './icons';

const LEVELS = [0, 1, 2, 3, 4];

function HeatmapCard({ history }) {
  const data = useMemo(() => buildHeatmap(history), [history]);
  const summary =
    'Focus heatmap for the last ' +
    data.weeks +
    ' weeks. ' +
    data.totalSessions +
    ' sessions and ' +
    formatMinutes(data.totalMinutes) +
    ' focused.';

  return (
    <article className="insight-card heatmap-card" aria-labelledby="heatmapHeading">
      <div className="insight-head">
        <div>
          <p className="eyebrow">Momentum</p>
          <h2 id="heatmapHeading">Your focus heatmap</h2>
        </div>
        <span className="stat-pill streak-pill">
          <FlameIcon />
          <strong>{data.streak}</strong> day{data.streak === 1 ? '' : 's'}
        </span>
      </div>

      <div className="heat-scroll">
        <div className="heat-grid" role="img" aria-label={summary}>
          {data.columns.map((days) =>
            days.map((day) => (
              <span
                key={day.key}
                className={
                  'heat-cell' +
                  (day.future ? ' is-future' : '') +
                  (day.isToday ? ' is-today' : '')
                }
                data-level={day.future ? 0 : day.level}
                title={
                  day.future
                    ? ''
                    : formatDayLabel(day.key) +
                      ' · ' +
                      (day.minutes > 0 ? formatMinutes(day.minutes) : 'No focus')
                }
              />
            ))
          )}
        </div>
      </div>

      <div className="heat-legend" aria-hidden="true">
        <span>Less</span>
        {LEVELS.map((level) => (
          <span key={level} className="heat-swatch" data-level={level} />
        ))}
        <span>More</span>
      </div>

      <div className="history-stats">
        <div className="insight-stat">
          <strong>{formatMinutes(data.weekMinutes)}</strong>
          <span>This week</span>
        </div>
        <div className="insight-stat">
          <strong>{data.totalSessions}</strong>
          <span>Sessions</span>
        </div>
        <div className="insight-stat">
          <strong>{data.bestDay.minutes > 0 ? formatMinutes(data.bestDay.minutes) : '—'}</strong>
          <span>Best day</span>
        </div>
      </div>
    </article>
  );
}

function HistoryCard({ sessions }) {
  const recent = sessions.slice(0, 8);

  return (
    <article className="insight-card history-card" aria-labelledby="historyHeading">
      <div className="insight-head">
        <div>
          <p className="eyebrow">Recent sessions</p>
          <h2 id="historyHeading">Focus history</h2>
        </div>
        <span className="stat-pill">
          <strong>{sessions.length}</strong> logged
        </span>
      </div>

      {recent.length > 0 ? (
        <ul className="history-list" aria-label="Recent focus sessions">
          {recent.map((session) => {
            const day = formatDayLabel(session.date);
            const clock = formatClock(session.at);

            return (
              <li key={session.id} className="history-item">
                <span className="history-when">
                  <span>{day}</span>
                  <small>{clock}</small>
                </span>
                <span
                  className={'history-task' + (session.task ? '' : ' is-empty')}
                  title={session.task || undefined}
                >
                  {session.task || 'Focus session'}
                </span>
                <span className="history-min">{session.minutes}m</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="history-empty">
          <CalendarIcon />
          <p>Finish a focus session and it will show up here.</p>
        </div>
      )}
    </article>
  );
}

export default function Insights({ history, sessions }) {
  return (
    <section className="insights" aria-label="Focus insights">
      <HeatmapCard history={history} />
      <HistoryCard sessions={sessions} />
    </section>
  );
}
