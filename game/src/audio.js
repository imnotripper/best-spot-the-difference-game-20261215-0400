// Every sound in The Night Market of Two Moons is synthesised live with
// WebAudio: a soft market murmur of plucked notes under the hunt, a bright
// chime arpeggio on each find, a dull thud on a miss, and a small fanfare
// when a level clears. No audio files, nothing to download.

let ctx = null;
let master = null;
let muted = false;
let murmurTimer = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export function isMuted() { return muted; }

function tone(freq, at, dur, type = 'sine', gain = 0.22) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(env); env.connect(master);
  osc.start(at); osc.stop(at + dur + 0.05);
}

// A find climbs a little higher each time, so the seventh feels earned.
export function playFind(foundCount) {
  ensureAudio(); if (!ctx) return;
  const base = 523.25 * Math.pow(2, (foundCount - 1) / 12);
  const now = ctx.currentTime;
  tone(base, now, 0.5, 'sine', 0.28);
  tone(base * 1.5, now + 0.07, 0.55, 'sine', 0.22);
  tone(base * 2, now + 0.14, 0.7, 'triangle', 0.18);
}

export function playMiss() {
  ensureAudio(); if (!ctx) return;
  const now = ctx.currentTime;
  tone(146.83, now, 0.28, 'triangle', 0.2);
  tone(110, now + 0.05, 0.34, 'sine', 0.18);
}

export function playHint() {
  ensureAudio(); if (!ctx) return;
  const now = ctx.currentTime;
  tone(880, now, 0.4, 'sine', 0.14);
  tone(1174.66, now + 0.12, 0.5, 'sine', 0.12);
}

export function playLevelClear() {
  ensureAudio(); if (!ctx) return;
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, now + i * 0.11, 0.9, 'triangle', 0.24));
  tone(261.63, now, 1.4, 'sine', 0.16);
}

export function playClick() {
  ensureAudio(); if (!ctx) return;
  tone(660, ctx.currentTime, 0.12, 'triangle', 0.1);
}

// The market murmur: sparse pentatonic plucks, quiet enough to think over.
const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
export function startMurmur() {
  ensureAudio(); if (!ctx || murmurTimer) return;
  const pluck = () => {
    if (!muted && ctx.state === 'running') {
      const f = SCALE[Math.floor(Math.random() * SCALE.length)];
      tone(f, ctx.currentTime, 1.6, 'triangle', 0.045);
      if (Math.random() < 0.35) tone(f * 2, ctx.currentTime + 0.18, 1.2, 'sine', 0.025);
    }
    murmurTimer = setTimeout(pluck, 1400 + Math.random() * 2200);
  };
  pluck();
}
export function stopMurmur() {
  if (murmurTimer) { clearTimeout(murmurTimer); murmurTimer = null; }
}
