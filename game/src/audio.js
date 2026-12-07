// The Gull Rock Light — sound, synthesized and nothing else. No audio files ship
// with the game, so nothing is fetched: a few oscillators and a noise burst make
// the clicks, the pickup chime, the pour, the clunk and the gull's squawk. The
// context only starts after the player's first gesture, as browsers require.

let ctx = null;
let muted = false;

/** Build the audio context on the first user gesture; safe to call any time. */
export function ensureAudio() {
  if (ctx !== null) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    ctx = new AudioContext();
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  if (ctx === null || muted) return;
  try {
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Sound is garnish: a failed note never stops the game.
  }
}

function noise(dur, gain = 0.1, when = 0) {
  if (ctx === null || muted) return;
  try {
    const t0 = ctx.currentTime + when;
    const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(amp);
    amp.connect(ctx.destination);
    src.start(t0);
  } catch {
    // Sound is garnish.
  }
}

/** One named sound: click, pickup, unlock, pour, clunk, squawk or fanfare. */
export function playSound(name) {
  if (ctx === null) return;
  if (ctx.state === 'suspended') void ctx.resume();
  switch (name) {
    case 'click':
      tone(660, 0.07, 'triangle', 0.08);
      break;
    case 'pickup':
      tone(523, 0.12, 'sine', 0.12);
      tone(784, 0.18, 'sine', 0.12, 0.09);
      break;
    case 'unlock':
      tone(392, 0.1, 'square', 0.06);
      tone(587, 0.16, 'square', 0.06, 0.1);
      break;
    case 'pour':
      noise(0.5, 0.07);
      tone(220, 0.4, 'sine', 0.05);
      break;
    case 'clunk':
      tone(180, 0.12, 'square', 0.1);
      noise(0.08, 0.12);
      break;
    case 'squawk':
      tone(1450, 0.09, 'sawtooth', 0.05);
      tone(1750, 0.08, 'sawtooth', 0.05, 0.1);
      break;
    case 'fanfare':
      [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.32, 'triangle', 0.12, i * 0.12));
      break;
    default:
      tone(440, 0.08, 'triangle', 0.08);
      break;
  }
}
