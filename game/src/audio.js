// Procedural sound: tiny WebAudio chimes, no audio files, no network.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }

function tone(freq, start, dur, gain) {
  if (muted || !ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.05);
}

export function playClick() { tone(660, 0, 0.08, 0.05); }
export function playPickup() { tone(523, 0, 0.12, 0.07); tone(784, 0.08, 0.16, 0.07); }
export function playUnlock() { tone(392, 0, 0.1, 0.07); tone(523, 0.1, 0.1, 0.07); tone(659, 0.2, 0.2, 0.07); }
export function playEnding() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.3, 0.08));
}
