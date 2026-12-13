import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  DURATION_LIMITS,
  ROUND_LIMITS,
  clampInt
} from '../lib/storage';
import { CloseIcon } from './icons';

export default function SettingsDialog({ open, settings, onClose, onSave }) {
  const dialogRef = useRef(null);
  const firstInputRef = useRef(null);
  const [draft, setDraft] = useState(() => ({
    durations: { ...settings.durations },
    longBreakInterval: settings.longBreakInterval
  }));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    setDraft({
      durations: { ...settings.durations },
      longBreakInterval: settings.longBreakInterval
    });

    const id = window.setTimeout(() => firstInputRef.current?.focus(), 30);
    return () => window.clearTimeout(id);
  }, [open, settings.durations, settings.longBreakInterval]);

  function updateDuration(key, value) {
    setDraft((current) => ({
      ...current,
      durations: { ...current.durations, [key]: value }
    }));
  }

  function submit(event) {
    event.preventDefault();

    onSave({
      durations: {
        focus: clampInt(
          draft.durations.focus,
          DURATION_LIMITS.focus.min,
          DURATION_LIMITS.focus.max,
          settings.durations.focus
        ),
        short: clampInt(
          draft.durations.short,
          DURATION_LIMITS.short.min,
          DURATION_LIMITS.short.max,
          settings.durations.short
        ),
        long: clampInt(
          draft.durations.long,
          DURATION_LIMITS.long.min,
          DURATION_LIMITS.long.max,
          settings.durations.long
        )
      },
      longBreakInterval: clampInt(
        draft.longBreakInterval,
        ROUND_LIMITS.min,
        ROUND_LIMITS.max,
        settings.longBreakInterval
      )
    });
  }

  function restoreDefaults() {
    setDraft({
      durations: { ...DEFAULT_SETTINGS.durations },
      longBreakInterval: DEFAULT_SETTINGS.longBreakInterval
    });
  }

  return (
    <dialog
      ref={dialogRef}
      className="settings-dialog"
      aria-labelledby="settingsTitle"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <form className="settings-form" onSubmit={submit}>
        <div className="settings-head">
          <div>
            <p className="eyebrow">Preferences</p>
            <h2 id="settingsTitle">Timer settings</h2>
          </div>
          <button
            className="icon-btn settings-close"
            type="button"
            aria-label="Close settings"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="settings-grid">
          <label className="field">
            <span>Focus length</span>
            <input
              ref={firstInputRef}
              name="focus"
              type="number"
              inputMode="numeric"
              min={DURATION_LIMITS.focus.min}
              max={DURATION_LIMITS.focus.max}
              step="1"
              value={draft.durations.focus}
              onChange={(event) =>
                updateDuration('focus', event.target.value === '' ? '' : Number(event.target.value))
              }
              required
            />
            <small>1 to 90 minutes</small>
          </label>

          <label className="field">
            <span>Short break</span>
            <input
              name="short"
              type="number"
              inputMode="numeric"
              min={DURATION_LIMITS.short.min}
              max={DURATION_LIMITS.short.max}
              step="1"
              value={draft.durations.short}
              onChange={(event) =>
                updateDuration('short', event.target.value === '' ? '' : Number(event.target.value))
              }
              required
            />
            <small>1 to 30 minutes</small>
          </label>

          <label className="field">
            <span>Long break</span>
            <input
              name="long"
              type="number"
              inputMode="numeric"
              min={DURATION_LIMITS.long.min}
              max={DURATION_LIMITS.long.max}
              step="1"
              value={draft.durations.long}
              onChange={(event) =>
                updateDuration('long', event.target.value === '' ? '' : Number(event.target.value))
              }
              required
            />
            <small>1 to 60 minutes</small>
          </label>

          <label className="field">
            <span>Rounds before long break</span>
            <input
              name="rounds"
              type="number"
              inputMode="numeric"
              min={ROUND_LIMITS.min}
              max={ROUND_LIMITS.max}
              step="1"
              value={draft.longBreakInterval}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  longBreakInterval: event.target.value === '' ? '' : Number(event.target.value)
                }))
              }
              required
            />
            <small>2 to 8 focus sessions</small>
          </label>
        </div>

        <p className="settings-note" id="settingsNote">
          Changing focus or break lengths restarts the current timer. Your tasks, room, soundscape and
          session history are kept.
        </p>

        <div className="settings-actions">
          <button type="button" className="link-btn" onClick={restoreDefaults}>
            Restore timer defaults
          </button>
          <div className="settings-action-right">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}

