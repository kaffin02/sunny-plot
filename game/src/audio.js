// Tiny synthesized sounds for Sunny Plot: no audio files, just short WebAudio blips so the
// game stays a handful of static files. Sound starts only after the player's first gesture.

let context = null;

function audioContext() {
  if (context) return context;
  try {
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
    context = AudioContextClass ? new AudioContextClass() : null;
  } catch {
    context = null;
  }
  return context;
}

/** Unlock audio on the player's first click or keypress. */
export function unlockAudio() {
  const ctx = audioContext();
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}

function blip(frequency, duration, type, volume, when = 0) {
  const ctx = audioContext();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

/** A soft thock when a seed goes into the soil. */
export function playPlant() {
  blip(220, 0.12, 'triangle', 0.12);
  blip(165, 0.14, 'triangle', 0.08, 0.05);
}

/** A falling splash when the can pours. */
export function playWater() {
  blip(520, 0.18, 'sine', 0.1);
  blip(390, 0.2, 'sine', 0.09, 0.07);
  blip(260, 0.22, 'sine', 0.07, 0.14);
}

/** A happy little arpeggio when a crop is harvested. */
export function playHarvest() {
  blip(523, 0.12, 'triangle', 0.12);
  blip(659, 0.12, 'triangle', 0.12, 0.08);
  blip(784, 0.2, 'triangle', 0.12, 0.16);
}

/** A low buzz when an action cannot be done. */
export function playError() {
  blip(110, 0.16, 'sawtooth', 0.05);
}

/** A warm chime when the day ends. */
export function playDayEnd() {
  blip(392, 0.15, 'sine', 0.1);
  blip(494, 0.25, 'sine', 0.1, 0.1);
}
