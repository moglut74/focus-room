export const MODES = ['focus', 'short', 'long'];

export const MODE_META = {
  focus: { tab: 'Focus', label: 'Focus session' },
  short: { tab: 'Short break', label: 'Short break' },
  long: { tab: 'Long break', label: 'Long break' }
};

export function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  return String(Math.floor(safe / 60)).padStart(2, '0') + ':' + String(safe % 60).padStart(2, '0');
}
