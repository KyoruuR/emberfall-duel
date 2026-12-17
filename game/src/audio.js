// WebAudio synth only — no audio files. Lazy context on first input, M toggles mute.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.12, type = 'sine', gain = 0.08, slide = 0, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  draw:   () => tone(620, 0.08, 'triangle', 0.05, 240),
  play:   () => { tone(220, 0.14, 'triangle', 0.09, -60); tone(440, 0.1, 'sine', 0.05, 0, 0.04); },
  spell:  () => { tone(880, 0.22, 'sine', 0.07, -420); tone(1320, 0.18, 'triangle', 0.04, -600, 0.05); },
  hit:    () => tone(140, 0.16, 'square', 0.06, -70),
  heroHit:() => { tone(90, 0.3, 'sawtooth', 0.09, -40); tone(180, 0.2, 'square', 0.05, -90, 0.03); },
  death:  () => tone(320, 0.3, 'triangle', 0.07, -240),
  heal:   () => { tone(523, 0.14, 'sine', 0.06); tone(784, 0.18, 'sine', 0.06, 0, 0.09); },
  turn:   () => tone(392, 0.1, 'triangle', 0.05, 130),
  win:    () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.09, 0, i * 0.13)),
  lose:   () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.08, 0, i * 0.16)),
  select: () => tone(740, 0.05, 'sine', 0.035),
  deny:   () => tone(160, 0.12, 'square', 0.045, -30),
};
