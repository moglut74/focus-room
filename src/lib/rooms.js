export const ROOMS = [
  {
    id: 'cozy',
    name: 'Cozy',
    sound: 'fire',
    blurb: 'Warm lamp light and soft embers.'
  },
  {
    id: 'rainy',
    name: 'Rainy',
    sound: 'rain',
    blurb: 'Cool air and rain on the glass.'
  },
  {
    id: 'forest',
    name: 'Forest',
    sound: 'forest',
    blurb: 'Dappled light between tall trees.'
  },
  {
    id: 'minimal',
    name: 'Minimal',
    sound: 'brown',
    blurb: 'Quiet paper, clean lines, no noise.'
  }
];

export const ROOM_IDS = ROOMS.map((room) => room.id);

export const ROOM_BY_ID = ROOMS.reduce((map, room) => {
  map[room.id] = room;
  return map;
}, {});

export const SOUNDS = [
  { id: 'fire', label: 'Fireplace', hint: 'Crackling embers' },
  { id: 'rain', label: 'Rain', hint: 'Steady rainfall' },
  { id: 'forest', label: 'Forest', hint: 'Leaves and birdsong' },
  { id: 'waves', label: 'Waves', hint: 'Slow ocean swell' },
  { id: 'brown', label: 'Deep noise', hint: 'Warm brown noise' }
];

export const SOUND_IDS = SOUNDS.map((sound) => sound.id);

export const ROOM_THEME_COLORS = {
  cozy: '#17120e',
  rainy: '#0b1117',
  forest: '#0a1310',
  minimal: '#f3f2ee'
};
