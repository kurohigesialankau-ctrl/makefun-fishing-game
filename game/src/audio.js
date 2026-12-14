// Tiny WebAudio synth: cast whoosh, splash, bite ding, reel clicks, catch jingle.
// No audio files; sounds start after the first user gesture, as browsers require.
let ctx = null;
export function ensureAudio() {
  if (!ctx && typeof AudioContext !== 'undefined') ctx = new AudioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + dur);
}
export function playCast() { tone(320, 0.28, 'sine', 0.08, 520); }
export function playSplash() { tone(180, 0.22, 'triangle', 0.14, -110); }
export function playBite() { tone(1180, 0.14, 'square', 0.07); setTimeout(() => tone(1480, 0.16, 'square', 0.07), 110); }
export function playHook() { tone(520, 0.18, 'sawtooth', 0.08, 380); }
export function playReel() { tone(880, 0.045, 'square', 0.025); }
export function playCatch(rarity = 0) {
  const base = 523 + rarity * 70;
  [0, 4, 7, 12].forEach((semi, i) => {
    setTimeout(() => tone(base * Math.pow(2, semi / 12), 0.24, 'triangle', 0.13), i * 105);
  });
}
export function playCoin() { tone(1320, 0.12, 'square', 0.06); setTimeout(() => tone(1760, 0.2, 'square', 0.06), 80); }
export function playSnap() { tone(1400, 0.3, 'sawtooth', 0.12, -1250); }
