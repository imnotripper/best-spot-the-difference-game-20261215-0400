// Pure rules for The Night Market of Two Moons: click judging, scoring, the
// hint, and a fairness audit the test tool runs against every level.
// No canvas, no DOM — main.js owns the screen, this file owns the truth.

import { LEVELS, PANEL, DIFFS_PER_LEVEL, differenceSpots } from './scenes.js';

export const HIT_RADIUS = 42;      // generous: a find should feel fair
export const MISTAKE_PENALTY = 25; // points
export const HINT_COST = 40;
export const FIND_POINTS = 100;
export const TIME_BONUS_PER_SEC = 2;
export const LEVEL_TIME = 240;     // seconds on the clock per level

export function newLevelState(levelIndex) {
  return {
    levelIndex,
    found: new Set(),
    mistakes: 0,
    hintsUsed: 0,
    score: 0,
    secondsLeft: LEVEL_TIME,
    finished: false,
    lastNote: '',
  };
}

// Judge one click in panel coordinates. Returns { kind, id?, note? } where
// kind is 'found' | 'already' | 'miss'. A click on either panel counts.
export function judgeClick(state, x, y) {
  const level = LEVELS[state.levelIndex];
  let nearest = null;
  for (const diff of differenceSpots(level)) {
    for (const spot of diff.spots) {
      const dist = Math.hypot(x - spot.x, y - spot.y);
      if (!nearest || dist < nearest.dist) nearest = { ...diff, dist };
    }
  }
  if (!nearest || nearest.dist > HIT_RADIUS) {
    state.mistakes += 1;
    state.score = Math.max(0, state.score - MISTAKE_PENALTY);
    return { kind: 'miss' };
  }
  if (state.found.has(nearest.id)) return { kind: 'already', id: nearest.id };
  state.found.add(nearest.id);
  state.score += FIND_POINTS;
  state.lastNote = nearest.note;
  if (state.found.size >= DIFFS_PER_LEVEL) {
    state.finished = true;
    state.score += Math.max(0, Math.floor(state.secondsLeft)) * TIME_BONUS_PER_SEC;
  }
  return { kind: 'found', id: nearest.id, note: nearest.note };
}

export function remaining(state) {
  return DIFFS_PER_LEVEL - state.found.size;
}

// The hint names the quadrant of the nearest unfound difference and returns
// its spot so the UI can pulse a ring there. Costs points, never time.
export function useHint(state) {
  const level = LEVELS[state.levelIndex];
  const open = differenceSpots(level).filter((d) => !state.found.has(d.id));
  if (!open.length) return null;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_COST);
  const spot = open[0].spots[0];
  const where = `${spot.y < PANEL.h / 2 ? 'upper' : 'lower'} ${spot.x < PANEL.w / 2 ? 'left' : 'right'}`;
  return { id: open[0].id, spot, where };
}

// Fairness audit: seven differences per level, every spot inside the panel
// with room for its marker, no two spots so close one click could claim both,
// and every difference refers to an element that exists (or brings its own).
export function auditLevels() {
  const problems = [];
  LEVELS.forEach((level, li) => {
    if (level.differences.length !== DIFFS_PER_LEVEL) {
      problems.push(`level ${li + 1}: ${level.differences.length} differences, want ${DIFFS_PER_LEVEL}`);
    }
    const ids = new Set(level.elements.map((e) => e.id));
    if (ids.size !== level.elements.length) problems.push(`level ${li + 1}: duplicate element ids`);
    for (const d of level.differences) {
      if (d.type !== 'extra' && !ids.has(d.el)) problems.push(`level ${li + 1}: difference ${d.id} names missing element ${d.el}`);
      if (!d.note) problems.push(`level ${li + 1}: difference ${d.id} has no note`);
    }
    const spots = differenceSpots(level);
    for (const diff of spots) {
      for (const s of diff.spots) {
        if (s.x < 24 || s.x > PANEL.w - 24 || s.y < 24 || s.y > PANEL.h - 24) {
          problems.push(`level ${li + 1}: ${diff.id} spot (${s.x},${s.y}) too close to the panel edge`);
        }
      }
    }
    for (let i = 0; i < spots.length; i++) {
      for (let j = i + 1; j < spots.length; j++) {
        for (const a of spots[i].spots) {
          for (const b of spots[j].spots) {
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < HIT_RADIUS * 1.6) {
              problems.push(`level ${li + 1}: ${spots[i].id} and ${spots[j].id} only ${Math.round(dist)}px apart`);
            }
          }
        }
      }
    }
    if (level.elements.length < 60) problems.push(`level ${li + 1}: only ${level.elements.length} elements — scene too sparse to hide in`);
  });
  return problems;
}

// A perfect-player simulation: click every spot dead centre, then confirm
// the level completes with the expected score. Used by tools/sim-test.mjs.
export function simulatePerfectRun() {
  const results = [];
  LEVELS.forEach((level, li) => {
    const state = newLevelState(li);
    state.secondsLeft = 123;
    for (const diff of differenceSpots(level)) {
      const r = judgeClick(state, diff.spots[0].x, diff.spots[0].y);
      if (r.kind !== 'found') throw new Error(`level ${li + 1} ${diff.id}: perfect click judged ${r.kind}`);
    }
    results.push({ level: level.name, found: state.found.size, finished: state.finished, score: state.score });
  });
  return results;
}
