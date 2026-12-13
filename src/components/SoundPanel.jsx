import { useEffect } from 'react';
import { SOUNDS } from '../lib/rooms';
import { CloseIcon, FlameIcon, NoiseIcon, CloudRainIcon, TreeIcon, WavesIcon } from './icons';

const ICONS = {
  fire: FlameIcon,
  rain: CloudRainIcon,
  forest: TreeIcon,
  waves: WavesIcon,
  brown: NoiseIcon
};

export default function SoundPanel({ open, ambient, chime, onChange, onToggleChime, onClose }) {
  useEffect(() => {
    if (!open) return undefined;

    function handleKey(event) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    }

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const percent = Math.round(ambient.volume * 100);

  return (
    <>
      <button
        className="popover-scrim"
        type="button"
        aria-label="Close soundscape"
        onClick={onClose}
      />

      <div className="sound-popover" role="dialog" aria-label="Soundscape">
        <div className="sound-head">
          <div>
            <p className="eyebrow">Soundscape</p>
            <h2>Ambient sound</h2>
          </div>
          <button
            className="icon-btn sound-close"
            type="button"
            aria-label="Close soundscape"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="sound-switch-row">
          <div className="sound-switch-copy">
            <strong>Ambient sound</strong>
            <small>Live sound to mask distraction.</small>
          </div>
          <button
            className={'switch' + (ambient.enabled ? ' is-on' : '')}
            type="button"
            role="switch"
            aria-checked={ambient.enabled}
            aria-label="Toggle ambient sound"
            onClick={() => onChange({ enabled: !ambient.enabled })}
          >
            <span />
          </button>
        </div>

        <div className={'sound-grid' + (ambient.enabled ? '' : ' is-disabled')}>
          {SOUNDS.map((sound) => {
            const Icon = ICONS[sound.id];
            const active = ambient.sound === sound.id;

            return (
              <button
                key={sound.id}
                className={'sound-chip' + (active ? ' is-active' : '')}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ sound: sound.id, enabled: true })}
              >
                <Icon />
                <span className="sound-chip-copy">
                  <strong>{sound.label}</strong>
                  <small>{sound.hint}</small>
                </span>
              </button>
            );
          })}
        </div>

        <label className="volume-row">
          <span>Volume</span>
          <input
            className="volume"
            type="range"
            min="0"
            max="100"
            step="1"
            value={percent}
            style={{ '--fill': percent + '%' }}
            onChange={(event) => onChange({ volume: Number(event.target.value) / 100 })}
          />
          <span className="volume-value">{percent}%</span>
        </label>

        <div className="sound-divider" />

        <div className="sound-switch-row">
          <div className="sound-switch-copy">
            <strong>Completion chime</strong>
            <small>A soft bell when a session ends.</small>
          </div>
          <button
            className={'switch' + (chime ? ' is-on' : '')}
            type="button"
            role="switch"
            aria-checked={chime}
            aria-label="Toggle completion chime"
            onClick={onToggleChime}
          >
            <span />
          </button>
        </div>

        <p className="sound-note">
          Every sound is synthesized live in your browser — no files, accounts or paid APIs. Each room
          picks a matching soundscape, and you can change it any time.
        </p>
      </div>
    </>
  );
}
