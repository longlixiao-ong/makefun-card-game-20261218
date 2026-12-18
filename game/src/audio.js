// Tiny WebAudio synth: no audio files, every sound is generated.
let ctx = null;
let enabled = true;

export function setSoundEnabled(on) { enabled = on; }
export function soundEnabled() { return enabled; }

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!enabled) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0) {
  if (!enabled) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const g = ac.createGain();
  g.gain.value = gain;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1400;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.06); },
  draw() { noise(0.08, 0.04); tone(520, 0.07, 'triangle', 0.04, 780); },
  playCard() { noise(0.12, 0.07); tone(440, 0.1, 'triangle', 0.07, 660); },
  attack(combo = 0) {
    noise(0.14, 0.1);
    tone(220 + combo * 40, 0.16, 'sawtooth', 0.07, 90);
  },
  heavyHit() { noise(0.25, 0.14); tone(140, 0.3, 'sawtooth', 0.11, 55); },
  block() { tone(320, 0.14, 'square', 0.05, 240); tone(640, 0.1, 'triangle', 0.05); },
  hurt() { tone(300, 0.18, 'sawtooth', 0.08, 140); },
  heal() { tone(523, 0.16, 'sine', 0.08); tone(784, 0.22, 'sine', 0.08, null, 0.09); },
  burn() { noise(0.3, 0.06); tone(180, 0.25, 'triangle', 0.05, 320); },
  power() { tone(392, 0.14, 'triangle', 0.09); tone(587, 0.14, 'triangle', 0.09, null, 0.08); tone(880, 0.24, 'triangle', 0.09, null, 0.16); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.26, 'triangle', 0.1, null, i * 0.11)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.09, null, i * 0.16)); },
  reward() { tone(784, 0.14, 'sine', 0.09); tone(1175, 0.24, 'sine', 0.09, null, 0.1); },
  endTurn() { tone(392, 0.1, 'triangle', 0.06, 330); },
  denied() { tone(180, 0.12, 'square', 0.05, 150); },
};
