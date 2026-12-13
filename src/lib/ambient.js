let context = null;
let master = null;
let active = null;
let volume = 0.55;

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    if (!context) {
      context = new AudioCtx();
      master = context.createGain();
      master.gain.value = volume;
      master.connect(context.destination);
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  } catch (error) {
    return null;
  }
}

const buffers = new Map();

function noiseBuffer(ctx, kind) {
  const key = kind + ':' + ctx.sampleRate;
  const cached = buffers.get(key);
  if (cached) return cached;

  const seconds = 4;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  if (kind === 'brown') {
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
  } else if (kind === 'pink') {
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
  } else {
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  buffers.set(key, buffer);
  return buffer;
}

class Layer {
  constructor(ctx) {
    this.ctx = ctx;
    this.nodes = [];
    this.timers = new Set();
    this.live = true;
  }

  noise(kind) {
    const source = this.ctx.createBufferSource();
    source.buffer = noiseBuffer(this.ctx, kind);
    source.loop = true;
    return source;
  }

  filter(type, frequency, q) {
    const node = this.ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    if (typeof q === 'number') node.Q.value = q;
    return node;
  }

  gain(value) {
    const node = this.ctx.createGain();
    node.gain.value = value;
    return node;
  }

  track(...nodes) {
    this.nodes.push(...nodes);
    return nodes[0];
  }

  later(fn, delay) {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      if (this.live) fn();
    }, delay);
    this.timers.add(id);
    return id;
  }

  stop() {
    this.live = false;
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers.clear();
    this.nodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
      } catch (error) {
        /* Already stopped. */
      }
      try {
        node.disconnect();
      } catch (error) {
        /* Already disconnected. */
      }
    });
    this.nodes = [];
  }
}

function buildRain(layer) {
  const bed = layer.noise('pink');
  const highpass = layer.filter('highpass', 520);
  const band = layer.filter('bandpass', 1150, 0.6);
  const bedGain = layer.gain(0.42);
  bed.connect(highpass).connect(band).connect(bedGain).connect(master);
  bed.start();

  const rumble = layer.noise('brown');
  const lowpass = layer.filter('lowpass', 320);
  const rumbleGain = layer.gain(0.26);
  rumble.connect(lowpass).connect(rumbleGain).connect(master);
  rumble.start();

  layer.track(bed, highpass, band, bedGain, rumble, lowpass, rumbleGain);

  const droplet = () => {
    const ctx = layer.ctx;
    const now = ctx.currentTime + 0.02;
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer(ctx, 'white');
    const high = layer.filter('highpass', 2400);
    const gain = layer.gain(0);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.018 + Math.random() * 0.02, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    source.connect(high).connect(gain).connect(master);
    source.start(now);
    source.stop(now + 0.2);
    source.onended = () => {
      try {
        high.disconnect();
        gain.disconnect();
      } catch (error) {
        /* Already cleaned up. */
      }
    };
    layer.later(droplet, 180 + Math.random() * 720);
  };

  layer.later(droplet, 300 + Math.random() * 600);
}

function buildFire(layer) {
  const bed = layer.noise('brown');
  const lowpass = layer.filter('lowpass', 620);
  const bedGain = layer.gain(0.5);
  bed.connect(lowpass).connect(bedGain).connect(master);
  bed.start();

  const hiss = layer.noise('pink');
  const band = layer.filter('bandpass', 1800, 0.8);
  const hissGain = layer.gain(0.05);
  hiss.connect(band).connect(hissGain).connect(master);
  hiss.start();

  layer.track(bed, lowpass, bedGain, hiss, band, hissGain);

  const crackle = () => {
    const ctx = layer.ctx;
    const now = ctx.currentTime + 0.02;
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer(ctx, 'white');
    const high = layer.filter('highpass', 900 + Math.random() * 1700);
    const gain = layer.gain(0);
    const peak = 0.045 + Math.random() * 0.075;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05 + Math.random() * 0.1);
    source.connect(high).connect(gain).connect(master);
    source.start(now);
    source.stop(now + 0.25);
    source.onended = () => {
      try {
        high.disconnect();
        gain.disconnect();
      } catch (error) {
        /* Already cleaned up. */
      }
    };
    layer.later(crackle, 90 + Math.random() * 540);
  };

  layer.later(crackle, 200);
}

function buildForest(layer) {
  const bed = layer.noise('pink');
  const lowpass = layer.filter('lowpass', 780);
  const bedGain = layer.gain(0.14);
  bed.connect(lowpass).connect(bedGain).connect(master);
  bed.start();

  const leaves = layer.noise('pink');
  const band = layer.filter('bandpass', 2600, 0.7);
  const leafGain = layer.gain(0.06);
  leaves.connect(band).connect(leafGain).connect(master);
  const lfo = layer.ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoDepth = layer.gain(0.035);
  lfo.connect(lfoDepth).connect(leafGain.gain);
  lfo.start();
  leaves.start();

  layer.track(bed, lowpass, bedGain, leaves, band, leafGain, lfo, lfoDepth);

  const chirp = () => {
    const ctx = layer.ctx;
    const startAt = ctx.currentTime + 0.05;
    const notes = 2 + Math.floor(Math.random() * 3);

    for (let i = 0; i < notes; i += 1) {
      const at = startAt + i * (0.09 + Math.random() * 0.06);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const base = 1550 + Math.random() * 1400;
      osc.frequency.setValueAtTime(base, at);
      osc.frequency.exponentialRampToValueAtTime(base * (1.1 + Math.random() * 0.4), at + 0.06);

      const gain = layer.gain(0);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.028 + Math.random() * 0.016, at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.1);

      osc.connect(gain).connect(master);
      osc.start(at);
      osc.stop(at + 0.16);
      osc.onended = () => {
        try {
          gain.disconnect();
        } catch (error) {
          /* Already cleaned up. */
        }
      };
    }

    layer.later(chirp, 2800 + Math.random() * 5200);
  };

  layer.later(chirp, 900 + Math.random() * 1400);
}

function buildWaves(layer) {
  const source = layer.noise('brown');
  const lowpass = layer.filter('lowpass', 900);
  const wash = layer.gain(0.32);
  source.connect(lowpass).connect(wash).connect(master);

  const swell = layer.ctx.createOscillator();
  swell.frequency.value = 0.075;
  const swellDepth = layer.gain(0.2);
  swell.connect(swellDepth).connect(wash.gain);

  const drift = layer.ctx.createOscillator();
  drift.frequency.value = 0.05;
  const driftDepth = layer.gain(220);
  drift.connect(driftDepth).connect(lowpass.frequency);

  source.start();
  swell.start();
  drift.start();

  layer.track(source, lowpass, wash, swell, swellDepth, drift, driftDepth);
}

function buildBrown(layer) {
  const source = layer.noise('brown');
  const lowpass = layer.filter('lowpass', 1300);
  const gain = layer.gain(0.4);
  source.connect(lowpass).connect(gain).connect(master);
  source.start();
  layer.track(source, lowpass, gain);
}

const BUILDERS = {
  fire: buildFire,
  rain: buildRain,
  forest: buildForest,
  waves: buildWaves,
  brown: buildBrown
};

export function playAmbient(name) {
  const build = BUILDERS[name];
  if (!build) {
    stopAmbient();
    return;
  }

  const ctx = getContext();
  if (!ctx) return;

  stopAmbient();

  try {
    const layer = new Layer(ctx);
    active = { name, layer };
    build(layer);
  } catch (error) {
    stopAmbient();
  }
}

export function stopAmbient() {
  if (!active) return;
  try {
    active.layer.stop();
  } catch (error) {
    /* Never let audio teardown break the app. */
  }
  active = null;
}

export function setAmbientVolume(next) {
  const value = Number(next);
  volume = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : volume;
  if (!master || !context) return;
  try {
    master.gain.setTargetAtTime(volume, context.currentTime, 0.12);
  } catch (error) {
    master.gain.value = volume;
  }
}

export function isAmbientSupported() {
  return typeof window !== 'undefined' && Boolean(window.AudioContext || window.webkitAudioContext);
}

export function currentAmbient() {
  return active ? active.name : null;
}
