// Tiny synthesized sound effects for Twin Lanterns: no audio files, just a
// few WebAudio tones. The context is created on the first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, delay, length, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + length + 0.02);
}

export function playFind(combo) {
  const base = 660 * Math.pow(1.059, Math.min(combo, 8));
  tone(base, 0, 0.18, 'sine', 0.14);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.11);
}

export function playMiss() {
  tone(196, 0, 0.2, 'triangle', 0.1);
  tone(147, 0.08, 0.24, 'triangle', 0.09);
}

export function playHint() {
  tone(880, 0, 0.14, 'sine', 0.08);
  tone(1175, 0.1, 0.18, 'sine', 0.08);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, 'sine', 0.13));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.32, 'triangle', 0.1));
}
