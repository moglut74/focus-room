import RoomSwitcher from './RoomSwitcher';
import { ArchIcon, SettingsIcon, SoundOffIcon } from './icons';

function Equalizer() {
  return (
    <span className="eq" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

export default function Header({
  room,
  onSelectRoom,
  ambient,
  soundsOpen,
  onToggleSounds,
  onOpenSettings
}) {
  const ambientOn = Boolean(ambient.enabled && ambient.sound);
  const soundLabel = ambientOn ? 'Ambient sound on — open soundscape' : 'Ambient sound off — open soundscape';

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <ArchIcon />
          </span>
          <span className="brand-name">
            Focus<span>Room</span>
          </span>
        </div>

        <RoomSwitcher room={room} onSelect={onSelectRoom} />

        <div className="header-actions">
          <button
            className={'icon-btn sound-btn' + (ambientOn ? ' is-on' : '')}
            type="button"
            aria-label={soundLabel}
            title={soundLabel}
            aria-expanded={soundsOpen}
            aria-haspopup="dialog"
            onClick={onToggleSounds}
          >
            {ambientOn ? <Equalizer /> : <SoundOffIcon />}
          </button>

          <button
            className="icon-btn"
            type="button"
            aria-label="Timer settings"
            title="Timer settings"
            onClick={onOpenSettings}
          >
            <SettingsIcon />
          </button>
        </div>
      </div>
    </header>
  );
}
