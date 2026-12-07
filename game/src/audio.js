// All sound is synthesized in code with WebAudio: no audio files.
// The context is created on the first gesture, and every action has a
// sound. A mute button sits at the top right of the screen.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;

/** Create the audio graph on first user gesture. Safe to call anytime. */
export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(ctx.destination);
    startMusicBox();
  } catch {
    ctx = null;
  }
}

/** One sliding tone: the building block of every effect. */
function tone(f0, f1, dur, type, vol, when = 0) {
  if (!ctx || !master || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(30, f0), t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A short filtered noise burst, for thuds and clicks. */
function noiseBurst(dur, cutoff, vol, when = 0) {
  if (!ctx || !master || muted) return;
  const t0 = ctx.currentTime + when;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

/** A gentle music-box loop: three soft notes, every two bars. */
function startMusicBox() {
  if (musicTimer !== null) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25];
  let step = 0;
  musicTimer = window.setInterval(() => {
    if (muted || !ctx) return;
    const note = notes[step % notes.length];
    tone(note, note, 0.9, 'sine', 0.05);
    tone(note * 2, note * 2, 0.4, 'sine', 0.015);
    step += 1;
  }, 900);
}

/** Play the sound for a game event. Unknown names are silent. */
export function playSound(name) {
  ensureAudio();
  if (!ctx || muted) return;
  switch (name) {
    case 'click':
      tone(700, 500, 0.06, 'triangle', 0.12);
      break;
    case 'talk':
      tone(520, 640, 0.09, 'sine', 0.1);
      tone(660, 780, 0.09, 'sine', 0.07, 0.08);
      break;
    case 'key':
      tone(1180, 1180, 0.07, 'sine', 0.12);
      tone(1560, 1560, 0.1, 'sine', 0.12, 0.07);
      break;
    case 'gear':
      tone(880, 660, 0.08, 'triangle', 0.12);
      noiseBurst(0.05, 2400, 0.08, 0.02);
      break;
    case 'unlock':
      tone(300, 520, 0.12, 'triangle', 0.14);
      noiseBurst(0.08, 1200, 0.1, 0.05);
      break;
    case 'locked':
      tone(180, 140, 0.12, 'square', 0.07);
      break;
    case 'fit':
      tone(440, 880, 0.1, 'triangle', 0.13);
      tone(880, 880, 0.08, 'sine', 0.1, 0.09);
      break;
    case 'wind':
      tone(392, 523, 0.12, 'sine', 0.12);
      tone(523, 659, 0.12, 'sine', 0.12, 0.11);
      tone(659, 784, 0.12, 'sine', 0.12, 0.22);
      tone(784, 1046, 0.2, 'sine', 0.14, 0.33);
      break;
    case 'win':
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.5, 'sine', 0.12, i * 0.14));
      break;
    case 'step':
      noiseBurst(0.04, 900, 0.05);
      break;
    default:
      break;
  }
}

export function isMuted() {
  return muted;
}

/** Flip the mute; returns the new state. */
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

// Pause the audio graph while the tab is hidden, resume on return.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (!muted) ctx.resume().catch(() => {});
  });
}
