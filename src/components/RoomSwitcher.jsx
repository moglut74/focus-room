import { ROOMS } from '../lib/rooms';
import { ArmchairIcon, CloudRainIcon, SquareIcon, TreeIcon } from './icons';

const ICONS = {
  cozy: ArmchairIcon,
  rainy: CloudRainIcon,
  forest: TreeIcon,
  minimal: SquareIcon
};

export default function RoomSwitcher({ room, onSelect }) {
  return (
    <div className="room-switcher" role="tablist" aria-label="Room theme">
      {ROOMS.map((item) => {
        const Icon = ICONS[item.id];
        const active = room === item.id;

        return (
          <button
            key={item.id}
            className={'room-chip' + (active ? ' is-active' : '')}
            type="button"
            role="tab"
            aria-selected={active}
            title={item.blurb}
            onClick={() => onSelect(item.id)}
          >
            <Icon />
            <span>{item.name}</span>
          </button>
        );
      })}
    </div>
  );
}
