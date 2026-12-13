import { memo, useRef, useState } from 'react';
import { CalendarIcon, CheckIcon, PlusIcon, TrashIcon } from './icons';

const QUICK_TASKS = ['Outline the first draft', 'Clear the inbox', 'Plan tomorrow'];

function TasksPanel({ tasks, activeTaskId, onAdd, onToggle, onDelete, onActivate }) {
  const [draft, setDraft] = useState('');
  const [justAdded, setJustAdded] = useState(null);
  const inputRef = useRef(null);

  const done = tasks.filter((task) => task.done).length;
  const total = tasks.length;
  const remaining = total - done;
  const percent = total ? Math.round((done / total) * 100) : 0;

  const countLabel = total === 0 ? '0 tasks' : done + ' / ' + total;
  const footerLabel =
    total === 0 ? 'No tasks yet' : remaining === 0 ? 'All done — nice work' : remaining + ' left';

  function handleSubmit(event) {
    event.preventDefault();
    const id = onAdd(draft);

    if (id) {
      setDraft('');
      setJustAdded(id);
    }
    inputRef.current?.focus();
  }

  function handleQuickAdd(text) {
    const id = onAdd(text);
    if (id) setJustAdded(id);
    inputRef.current?.focus();
  }

  return (
    <section className="panel tasks-panel" aria-labelledby="tasksHeading">
      <div className="panel-top">
        <div>
          <p className="eyebrow">Today's list</p>
          <h2 id="tasksHeading">Things to finish</h2>
        </div>
        <span className="task-count">{countLabel}</span>
      </div>

      <form className="task-form" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="taskInput">
          Add a task
        </label>
        <input
          id="taskInput"
          ref={inputRef}
          type="text"
          placeholder="What needs your attention?"
          autoComplete="off"
          maxLength={120}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button className="btn-add" type="submit" aria-label="Add task" title="Add task">
          <PlusIcon />
        </button>
      </form>

      {total > 0 && (
        <ul className="task-list" aria-label="Tasks">
          {tasks.map((task) => {
            const isActive = task.id === activeTaskId;
            const className =
              'task' +
              (task.done ? ' is-done' : '') +
              (isActive ? ' is-active' : '') +
              (task.id === justAdded ? ' is-new' : '');

            return (
              <li key={task.id} className={className}>
                <button
                  className="task-check"
                  type="button"
                  aria-pressed={task.done}
                  aria-label={(task.done ? 'Mark incomplete: ' : 'Mark complete: ') + task.text}
                  onClick={() => onToggle(task.id)}
                >
                  <CheckIcon />
                </button>

                <button
                  className="task-text"
                  type="button"
                  title={task.text}
                  onClick={() => onActivate(task.id)}
                >
                  <span>{task.text}</span>
                  {isActive && <span className="focus-tag">Focus</span>}
                </button>

                <button
                  className="task-delete"
                  type="button"
                  aria-label={'Delete task: ' + task.text}
                  title="Delete task"
                  onClick={() => onDelete(task.id)}
                >
                  <TrashIcon />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {total === 0 && (
        <div className="empty-state">
          <CalendarIcon />
          <p className="empty-title">Nothing on the list yet</p>
          <p>Add one small, specific thing. Momentum follows.</p>
          <div className="quick-add" aria-label="Suggested tasks">
            {QUICK_TASKS.map((text) => (
              <button key={text} type="button" onClick={() => handleQuickAdd(text)}>
                {text}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="tasks-footer">
        <div
          className="task-progress"
          role="progressbar"
          aria-label="Task progress"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={percent}
        >
          <div style={{ width: percent + '%' }} />
        </div>
        <span>{footerLabel}</span>
      </div>
    </section>
  );
}

export default memo(TasksPanel);
