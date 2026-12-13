let context = null;

export function ensureAudio() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!context) context = new AudioCtx();
    if (context.state === 'suspended') context.resume();
  } catch (error) {
    /* Audio is a nice-to-have; never break the timer over it. */
  }
}

export function playChime(enabled = true) {
  if (!enabled) return;

  try {
    ensureAudio();
    if (!context) return;

    const now = context.currentTime + 0.02;
    const notes = [659.25, 880, 1046.5];

    notes.forEach((frequency, index) => {
      const start = now + index * 0.13;
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.055, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.15);

      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 1.2);
    });
  } catch (error) {
    /* Ignore audio failures. */
  }
}
