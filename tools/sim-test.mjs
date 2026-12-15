// Fairness proof for The Night Market of Two Moons, run with:
//   node tools/sim-test.mjs
// It audits every level (seven differences, spots inside the panel, no two
// spots claimable by one click, scenes dense enough to hide in), then plays
// a perfect run and a sloppy run through the shipped logic.

import { auditLevels, simulatePerfectRun, newLevelState, judgeClick, useHint, remaining } from '../game/src/logic.js';
import { LEVELS, differenceSpots } from '../game/src/scenes.js';

const problems = auditLevels();
if (problems.length) {
  console.error('AUDIT FAILED:');
  for (const p of problems) console.error(' -', p);
  process.exit(1);
}
console.log('audit: 3 levels × 7 differences, all spots fair, scenes dense — OK');
for (const level of LEVELS) {
  console.log(`  ${level.name}: ${level.elements.length} elements, differences: ${level.differences.map((d) => d.type).join(', ')}`);
}

for (const run of simulatePerfectRun()) {
  console.log(`perfect run ${run.level}: found ${run.found}/7, finished=${run.finished}, score=${run.score}`);
  if (!run.finished || run.found !== 7) process.exit(1);
}

// Sloppy run: three misses, a hint, a double-click on a found spot.
const state = newLevelState(0);
judgeClick(state, 280, 60); judgeClick(state, 280, 60); judgeClick(state, 30, 450);
const hint = useHint(state);
const first = differenceSpots(LEVELS[0])[0];
judgeClick(state, first.spots[0].x, first.spots[0].y);
const again = judgeClick(state, first.spots[0].x, first.spots[0].y);
console.log(`sloppy run: mistakes=${state.mistakes}, hint quadrant="${hint.where}", double-click=${again.kind}, remaining=${remaining(state)}, score=${state.score}`);
if (state.mistakes !== 3 || again.kind !== 'already' || remaining(state) !== 6) process.exit(1);
console.log('sim-test: ALL PASS');
