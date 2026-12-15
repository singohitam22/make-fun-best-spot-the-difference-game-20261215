// Twinlight Atlas — procedural WebAudio sounds. No audio files, no network.
let ctx = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function setMuted(value) {
  muted = Boolean(value);
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const ac = ensure();
  if (!ac || muted) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sounds = {
  find(combo = 1) {
    const base = 660 + Math.min(combo, 6) * 60;
    tone(base, 0, 0.16, 'sine', 0.18);
    tone(base * 1.335, 0.07, 0.2, 'sine', 0.16);
    tone(base * 2, 0.14, 0.24, 'triangle', 0.1);
  },
  already() {
    tone(520, 0, 0.1, 'triangle', 0.08);
  },
  miss() {
    tone(180, 0, 0.22, 'sawtooth', 0.07, 120);
    tone(90, 0, 0.22, 'square', 0.05, 70);
  },
  hint() {
    tone(1180, 0, 0.14, 'sine', 0.1, 1560);
    tone(1560, 0.12, 0.18, 'sine', 0.08);
  },
  levelComplete() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.15));
  },
  win() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
      tone(f, i * 0.13, 0.42, 'triangle', 0.16));
    tone(262, 0, 1.1, 'sine', 0.08);
    tone(392, 0.13, 1.0, 'sine', 0.07);
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.17, 0.34, 'triangle', 0.13));
  },
  click() {
    tone(840, 0, 0.06, 'triangle', 0.06);
  },
};
