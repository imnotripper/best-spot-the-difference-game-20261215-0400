// The Night Market of Two Moons — game shell: screens, input, HUD, timing.
// Scenes are data (scenes.js), art is painters (render.js), rules are pure
// functions (logic.js), sound is synthesised (audio.js). This file wires
// them together on one 1280x720 canvas.
//
// Play: click a difference on either picture (or move the crosshair with the
// arrow keys / WASD and press Enter). H = hint, Z = zoom lens, M = mute,
// P = pause, 1-3 = jump to a level, R = restart the level.

import { LEVELS, PANEL, differenceSpots } from './scenes.js';
import { drawPanel, drawMarker } from './render.js';
import { newLevelState, judgeClick, remaining, useHint, HIT_RADIUS } from './logic.js';
import { ensureAudio, setMuted, isMuted, playFind, playMiss, playHint, playLevelClear, playClick, startMurmur } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;
const LEFT = { x: 40, y: 118 };
const RIGHT = { x: 680, y: 118 };

let screen = 'title'; // title | play | clear | win
let state = newLevelState(0);
let totalScore = 0;
let paused = false;
let zoom = false;
let mouse = { x: -100, y: -100 };
let crosshair = { x: PANEL.w / 2, y: PANEL.h / 2, panel: 'right', active: false };
let flash = null;      // { x, y, panel, until, good }
let hintPulse = null;  // { spot, until }
let banner = '';       // last find note / message line
let lastTick = performance.now();

// Screenshot staging: ?shot=market|harbour|observatory|win freezes a real
// mid-hunt frame — three differences ringed, four still hiding, counter up.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

function stageShot(name) {
  const index = { market: 0, harbour: 1, observatory: 2, win: 2 }[name] ?? 0;
  state = newLevelState(index);
  const spots = differenceSpots(LEVELS[index]);
  for (const diff of spots.slice(0, 3)) {
    judgeClick(state, diff.spots[0].x, diff.spots[0].y);
  }
  state.mistakes = 1;
  state.secondsLeft = 83;
  banner = state.lastNote;
  screen = name === 'win' ? 'clear' : 'play';
  if (name === 'win') { state.found = new Set(spots.map((d) => d.id)); state.finished = true; }
  paused = true; // freeze the clock for the camera
}

function startLevel(index) {
  state = newLevelState(index);
  screen = 'play';
  paused = false;
  hintPulse = null;
  flash = null;
  banner = LEVELS[index].blurb;
  ensureAudio(); startMurmur();
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function panelAt(mx, my) {
  for (const [name, origin] of [['left', LEFT], ['right', RIGHT]]) {
    const x = mx - origin.x, y = my - origin.y;
    if (x >= 0 && x <= PANEL.w && y >= 0 && y <= PANEL.h) return { name, x, y };
  }
  return null;
}

function attempt(x, y, panelName) {
  if (screen !== 'play' || paused) return;
  const result = judgeClick(state, x, y);
  flash = { x, y, panel: panelName, until: performance.now() + 650, good: result.kind === 'found' };
  if (result.kind === 'found') {
    playFind(state.found.size);
    banner = result.note;
    if (state.finished) {
      totalScore += state.score;
      playLevelClear();
      screen = state.levelIndex >= LEVELS.length - 1 ? 'win' : 'clear';
    }
  } else if (result.kind === 'already') {
    banner = 'Already ringed — that one is found.';
    playClick();
  } else {
    playMiss();
    banner = `No difference there. Mistakes: ${state.mistakes} (−25).`;
  }
}

canvas.addEventListener('pointermove', (ev) => {
  const r = canvas.getBoundingClientRect();
  mouse = { x: (ev.clientX - r.left) * (W / r.width), y: (ev.clientY - r.top) * (H / r.height) };
  crosshair.active = false;
});
canvas.addEventListener('pointerdown', (ev) => {
  ensureAudio(); startMurmur();
  const r = canvas.getBoundingClientRect();
  const mx = (ev.clientX - r.left) * (W / r.width);
  const my = (ev.clientY - r.top) * (H / r.height);
  if (screen === 'title') { startLevel(0); return; }
  if (screen === 'clear') { startLevel(state.levelIndex + 1); return; }
  if (screen === 'win') { totalScore = 0; startLevel(0); return; }
  // HUD buttons
  if (my > 648 && my < 692) {
    if (mx > 40 && mx < 190) return doHint();
    if (mx > 206 && mx < 356) { zoom = !zoom; playClick(); return; }
    if (mx > 372 && mx < 522) { startLevel(state.levelIndex); return; }
  }
  const hit = panelAt(mx, my);
  if (hit) attempt(hit.x, hit.y, hit.name);
});

function doHint() {
  if (screen !== 'play' || paused) return;
  const hint = useHint(state);
  if (!hint) return;
  hintPulse = { spot: hint.spot, until: performance.now() + 2600 };
  banner = `Hint (−40): look in the ${hint.where} of the picture.`;
  playHint();
}

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  ensureAudio();
  if (screen === 'title' && (key === 'enter' || key === ' ')) return startLevel(0);
  if (screen === 'clear' && key === 'enter') return startLevel(state.levelIndex + 1);
  if (screen === 'win' && key === 'enter') { totalScore = 0; return startLevel(0); }
  if (key === 'm') { setMuted(!isMuted()); banner = isMuted() ? 'Sound off.' : 'Sound on.'; return; }
  if (key === 'p' && screen === 'play') { paused = !paused; return; }
  if (key === 'h') return doHint();
  if (key === 'z') { zoom = !zoom; return; }
  if (key === 'r' && screen === 'play') return startLevel(state.levelIndex);
  if (['1', '2', '3'].includes(key)) return startLevel(Number(key) - 1);
  const step = ev.shiftKey ? 6 : 18;
  const moves = { arrowleft: [-step, 0], a: [-step, 0], arrowright: [step, 0], d: [step, 0], arrowup: [0, -step], w: [0, -step], arrowdown: [0, step], s: [0, step] };
  if (moves[key] && screen === 'play') {
    ev.preventDefault();
    crosshair.active = true;
    crosshair.x = Math.min(PANEL.w - 8, Math.max(8, crosshair.x + moves[key][0]));
    crosshair.y = Math.min(PANEL.h - 8, Math.max(8, crosshair.y + moves[key][1]));
  }
  if (key === 'tab') { ev.preventDefault(); crosshair.panel = crosshair.panel === 'left' ? 'right' : 'left'; crosshair.active = true; }
  if ((key === 'enter' || key === ' ') && screen === 'play' && crosshair.active) {
    ev.preventDefault();
    attempt(crosshair.x, crosshair.y, crosshair.panel);
  }
});

function text(str, x, y, size, colour, align = 'center', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function button(x, label, active) {
  ctx.beginPath();
  ctx.roundRect(x, 648, 150, 44, 10);
  ctx.fillStyle = active ? '#ffd166' : '#2a1e5c';
  ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
  text(label, x + 75, 671, 19, active ? '#241a4a' : '#ffd166');
}

function drawHud(now) {
  const level = LEVELS[state.levelIndex];
  text('THE NIGHT MARKET OF TWO MOONS', W / 2, 34, 34, '#ffd166');
  text(level.name, 40, 76, 22, '#e8e4ff', 'left');
  const left = remaining(state);
  // the counter the whole game is about: big, centred, impossible to miss
  ctx.beginPath(); ctx.roundRect(W / 2 - 190, 56, 380, 42, 12);
  ctx.fillStyle = '#2a1e5c'; ctx.fill();
  ctx.strokeStyle = '#7cfc98'; ctx.lineWidth = 2.5; ctx.stroke();
  text(`Differences remaining: ${left} of 7`, W / 2, 78, 24, '#7cfc98');
  text(`Time ${fmtTime(state.secondsLeft)}`, W - 40, 66, 24, state.secondsLeft < 30 ? '#ff8fa3' : '#e8e4ff', 'right');
  text(`Score ${totalScore + (screen === 'play' ? state.score : 0)} · Mistakes ${state.mistakes}`, W - 40, 92, 17, '#b8b0e8', 'right', 'normal');
  // found pips
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.arc(52 + i * 26, 100, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < state.found.size ? '#7cfc98' : 'rgba(232,228,255,0.18)';
    ctx.fill();
    ctx.strokeStyle = '#7cfc98'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  text('ORIGINAL', LEFT.x + PANEL.w / 2, LEFT.y + PANEL.h + 22, 18, '#b8b0e8');
  text('CHANGED — click a difference', RIGHT.x + PANEL.w / 2, RIGHT.y + PANEL.h + 22, 18, '#ffd166');
  if (banner) text(banner, W / 2, 632, 19, '#e8e4ff', 'center', 'normal');
  button(40, 'Hint (H)', false);
  button(206, zoom ? 'Zoom: on' : 'Zoom (Z)', zoom);
  button(372, 'Restart (R)', false);
  text('Mouse or arrows + Enter · Tab switches picture · P pause · M mute · 1–3 levels', W - 40, 671, 16, '#8f86c4', 'right', 'normal');
  if (paused && screen === 'play' && !shot) {
    ctx.fillStyle = 'rgba(20,16,46,0.72)'; ctx.fillRect(0, 0, W, H);
    text('Paused — press P to keep hunting', W / 2, H / 2, 36, '#ffd166');
  }
  void now;
}

function drawMarkers(now) {
  const level = LEVELS[state.levelIndex];
  for (const diff of differenceSpots(level)) {
    if (!state.found.has(diff.id)) continue;
    const spot = diff.spots[0];
    const pulse = 34 + Math.sin(now / 300) * 2;
    drawMarker(ctx, LEFT.x + spot.x, LEFT.y + spot.y, pulse, '#7cfc98');
    drawMarker(ctx, RIGHT.x + spot.x, RIGHT.y + spot.y, pulse, '#7cfc98');
  }
  if (hintPulse && now < hintPulse.until) {
    const t = (hintPulse.until - now) / 2600;
    const r = 30 + (1 - t) * 46;
    drawMarker(ctx, LEFT.x + hintPulse.spot.x, LEFT.y + hintPulse.spot.y, r, '#ffd166', Math.min(1, t * 2));
    drawMarker(ctx, RIGHT.x + hintPulse.spot.x, RIGHT.y + hintPulse.spot.y, r, '#ffd166', Math.min(1, t * 2));
  }
  if (flash && now < flash.until) {
    const origin = flash.panel === 'left' ? LEFT : RIGHT;
    const t = (flash.until - now) / 650;
    drawMarker(ctx, origin.x + flash.x, origin.y + flash.y, HIT_RADIUS * (1.15 - t * 0.3),
      flash.good ? '#7cfc98' : '#ff5d73', t);
    if (!flash.good) {
      ctx.strokeStyle = `rgba(255,93,115,${t})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
      const cx = origin.x + flash.x, cy = origin.y + flash.y;
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy - 14); ctx.lineTo(cx + 14, cy + 14);
      ctx.moveTo(cx + 14, cy - 14); ctx.lineTo(cx - 14, cy + 14);
      ctx.stroke();
    }
  }
}

function drawZoomLens() {
  if (!zoom || screen !== 'play') return;
  const hit = panelAt(mouse.x, mouse.y);
  if (!hit) return;
  const origin = hit.name === 'left' ? LEFT : RIGHT;
  const other = hit.name === 'left' ? RIGHT : LEFT;
  const R = 96, scale = 2.1;
  for (const o of [origin, other]) {
    ctx.save();
    ctx.beginPath(); ctx.arc(o.x + hit.x, o.y + hit.y, R, 0, Math.PI * 2); ctx.clip();
    ctx.translate(o.x + hit.x, o.y + hit.y);
    ctx.scale(scale, scale);
    ctx.translate(-(o.x + hit.x), -(o.y + hit.y));
    drawPanel(ctx, LEVELS[state.levelIndex], o === LEFT ? 'original' : 'changed', o.x, o.y);
    ctx.restore();
    ctx.beginPath(); ctx.arc(o.x + hit.x, o.y + hit.y, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  }
}

function drawCrosshair() {
  if (!crosshair.active || screen !== 'play') return;
  const origin = crosshair.panel === 'left' ? LEFT : RIGHT;
  const x = origin.x + crosshair.x, y = origin.y + crosshair.y;
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 30, y); ctx.lineTo(x - 10, y);
  ctx.moveTo(x + 10, y); ctx.lineTo(x + 30, y);
  ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 10);
  ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 30);
  ctx.stroke();
}

function drawOverlay(title, lines, prompt) {
  ctx.fillStyle = 'rgba(20,16,46,0.78)';
  ctx.fillRect(0, 0, W, H);
  ctx.beginPath(); ctx.roundRect(W / 2 - 430, 168, 860, 384, 22);
  ctx.fillStyle = '#241a52'; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  text(title, W / 2, 232, 44, '#ffd166');
  lines.forEach((lineStr, i) => text(lineStr, W / 2, 296 + i * 38, 22, '#e8e4ff', 'center', 'normal'));
  text(prompt, W / 2, 500, 24, '#7cfc98');
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (screen === 'play' && !paused) {
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      banner = 'Time is up — the moons keep their secrets. Press R to try again.';
      paused = true;
    }
  }
  ctx.fillStyle = '#14102e';
  ctx.fillRect(0, 0, W, H);
  const level = LEVELS[state.levelIndex];
  drawPanel(ctx, level, 'original', LEFT.x, LEFT.y);
  drawPanel(ctx, level, 'changed', RIGHT.x, RIGHT.y);
  drawMarkers(now);
  drawZoomLens();
  drawCrosshair();
  drawHud(now);
  if (screen === 'title') {
    drawOverlay('THE NIGHT MARKET OF TWO MOONS', [
      'Two pictures of the same impossible market.',
      'Seven differences hide in each of three scenes:',
      'the Lantern Market, the Harbour of Paper Boats, the Observatory Roof.',
      'Click a difference on either picture to ring it on both.',
      'Hints cost points. Mistakes cost points. The clock is not your friend.',
    ], 'Click, or press Enter, to start hunting');
  } else if (screen === 'clear') {
    drawOverlay(`${level.name.split('·')[1].trim()} — cleared!`, [
      `All 7 differences found · mistakes ${state.mistakes} · hints ${state.hintsUsed}`,
      `Level score ${state.score} (time bonus included)`,
      `Total so far: ${totalScore}`,
      'The next scene is already changing behind your back…',
    ], 'Click, or press Enter, for the next scene');
  } else if (screen === 'win') {
    drawOverlay('BOTH MOONS APPROVE', [
      'All three scenes solved — 21 differences ringed.',
      `Final score: ${totalScore}`,
      'The market cat, wherever it went, is impressed.',
    ], 'Click, or press Enter, to play again');
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
