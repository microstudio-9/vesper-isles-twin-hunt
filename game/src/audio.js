// Tiny synthesized sound: no audio files, everything is WebAudio.
// A found difference rings a lantern chime that climbs with the combo,
// a wrong mark thuds, a hint shimmers, and a soft pad can hum underneath.

let ctx = null;
let muted = false;
let padNodes = null;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

export const isMuted = () => muted;
export function toggleMute() {
  muted = !muted;
  if (muted) stopPad();
  return muted;
}

function tone(freq, start, length, type = "sine", peak = 0.16) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(peak, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

export function playFindChime(combo) {
  ensureAudio();
  const base = 660 * Math.pow(2, Math.min(combo, 8) / 12);
  tone(base, 0, 0.5, "sine", 0.18);
  tone(base * 1.5, 0.05, 0.45, "sine", 0.10);
  tone(base * 2, 0.10, 0.6, "triangle", 0.07);
}

export function playWrongThud() {
  ensureAudio();
  tone(140, 0, 0.22, "triangle", 0.14);
  tone(98, 0.02, 0.28, "sine", 0.12);
}

export function playHintShimmer() {
  ensureAudio();
  [1180, 1560, 2090].forEach((f, i) => tone(f, i * 0.07, 0.4, "sine", 0.06));
}

export function playLevelFanfare(stars) {
  ensureAudio();
  const notes = [523, 659, 784, 1046, 1318];
  notes.slice(0, 2 + stars).forEach((f, i) => tone(f, i * 0.11, 0.7, "triangle", 0.13));
}

export function playClick() {
  ensureAudio();
  tone(880, 0, 0.08, "triangle", 0.05);
}

export function startPad() {
  if (!ensureAudio() || muted || padNodes) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.022;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 640;
  const oscs = [196, 294, 392].map((f) => {
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.value = f;
    o.connect(filter);
    o.start();
    return o;
  });
  filter.connect(gain).connect(ctx.destination);
  padNodes = { gain, oscs };
}

export function stopPad() {
  if (!padNodes) return;
  const { gain, oscs } = padNodes;
  gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
  oscs.forEach((o) => o.stop(ctx.currentTime + 0.5));
  padNodes = null;
}
