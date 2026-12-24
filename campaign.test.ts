import assert from 'node:assert/strict';
import {
  emptyProgress,
  isUnlocked,
  nextStage,
  parseProgress,
  record,
  STAGES,
  starsFor,
  totalStars,
} from './campaign';

const RANK = { easy: 0, medium: 1, hard: 2 };

// The stages really get harder: bigger boards, never an easier computer than two stages ago.
for (let i = 1; i < STAGES.length; i++) {
  assert.ok(STAGES[i].size >= STAGES[i - 1].size, `stage ${i + 1} is not smaller`);
}
for (let i = 2; i < STAGES.length; i++) {
  assert.ok(STAGES[i].size > STAGES[i - 2].size, 'the board grows at least every other stage');
}
assert.ok(STAGES[STAGES.length - 1].size > STAGES[0].size);
assert.equal(STAGES[0].level, 'easy');
assert.equal(STAGES[STAGES.length - 1].level, 'hard');
assert.equal(STAGES[STAGES.length - 1].slip, 0, 'the last stage is played without mistakes');
for (const s of STAGES) assert.ok(s.slip >= 0 && s.slip < 1 && s.size >= 3 && s.name && s.emoji);
// Every stage looks different: its own world and its own mascot.
assert.equal(new Set(STAGES.map((s) => s.world)).size, STAGES.length);
assert.equal(new Set(STAGES.map((s) => s.emoji)).size, STAGES.length);
// Within one board size the computer never gets easier.
for (let i = 1; i < STAGES.length; i++) {
  if (STAGES[i].size === STAGES[i - 1].size) assert.ok(RANK[STAGES[i].level] >= RANK[STAGES[i - 1].level]);
}
// Equal level: the computer slips less on the later stage.
for (let i = 1; i < STAGES.length; i++) {
  if (STAGES[i].level === STAGES[i - 1].level) assert.ok(STAGES[i].slip <= STAGES[i - 1].slip + 0.1);
}

// Stars: no stars for a draw or a loss, more for a clearer win.
assert.equal(starsFor(4, 4), 0);
assert.equal(starsFor(3, 6), 0);
assert.equal(starsFor(5, 4), 1);
assert.equal(starsFor(6, 3), 2); // margin 1/3
assert.equal(starsFor(7, 2), 3);
assert.equal(starsFor(16, 0), 3);
assert.equal(starsFor(9, 7), 1);

// Unlocking: stage 1 is open, the next one opens after a win.
let p = emptyProgress();
assert.equal(p.length, STAGES.length);
assert.equal(isUnlocked(p, 0), true);
assert.equal(isUnlocked(p, 1), false);
assert.equal(nextStage(p), 0);
p = record(p, 0, 2);
assert.equal(isUnlocked(p, 1), true);
assert.equal(isUnlocked(p, 2), false);
assert.equal(nextStage(p), 1);

// The best result is kept, a worse one never replaces it.
p = record(p, 0, 1);
assert.equal(p[0], 2);
p = record(p, 0, 3);
assert.equal(p[0], 3);
assert.equal(totalStars(p), 3);

// Finishing everything points at the last stage.
assert.equal(nextStage(STAGES.map(() => 1)), STAGES.length - 1);

// Saved data may be missing, old, or damaged.
assert.deepEqual(parseProgress(null), emptyProgress());
assert.deepEqual(parseProgress('nope'), emptyProgress());
assert.equal(parseProgress([3, 9, -1, 1.5, 'x', 2]).join(), [3, 0, 0, 0, 0, 2, 0, 0, 0, 0].join());
assert.equal(parseProgress([1, 2]).length, STAGES.length);

console.log('campaign.test.ts: all tests passed');
