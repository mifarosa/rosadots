import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { RATE, SOUNDS, toWav } from './makeSounds';

// Loudest frequency in a part of a sound, found by testing one hertz at a time.
function pitch(wave: Float64Array, from: number, seconds: number): number {
  const part = wave.subarray(from * RATE, (from + seconds) * RATE);
  let best = 0;
  let top = 0;
  for (let f = 200; f < 2500; f += 2) {
    let re = 0;
    let im = 0;
    part.forEach((v, i) => {
      re += v * Math.cos((2 * Math.PI * f * i) / RATE);
      im += v * Math.sin((2 * Math.PI * f * i) / RATE);
    });
    const power = re * re + im * im;
    if (power > top) [top, best] = [power, f];
  }
  return best;
}

for (const [name, wave] of Object.entries(SOUNDS)) {
  const peak = wave.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  assert.ok(peak > 0.3 && peak <= 0.85, `${name}: audible and never clipped (${peak})`);
  assert.ok(Math.abs(wave[0]) < 0.01 && Math.abs(wave[wave.length - 1]) < 0.01, `${name}: no click at the ends`);
  assert.ok(wave.length / RATE < 2, `${name}: short`);

  // The files in the app are the ones this script makes (a rounding step apart at most).
  const file = readFileSync(path.join('assets/sounds', `${name}.wav`));
  const made = toWav(wave);
  assert.equal(file.length, made.length, `${name}.wav is out of date: npm run sounds`);
  for (let i = 44; i < made.length; i += 2) {
    assert.ok(Math.abs(file.readInt16LE(i) - made.readInt16LE(i)) <= 1, `${name}.wav is out of date: npm run sounds`);
  }
}
assert.deepEqual(
  readdirSync('assets/sounds').sort(),
  Object.keys(SOUNDS)
    .map((n) => `${n}.wav`)
    .sort(),
);

// Box after box in one turn sounds higher and higher.
const steps = [1, 2, 3, 4, 5].map((n) => pitch(SOUNDS[`box${n}`], 0.12, 0.15));
for (let i = 1; i < steps.length; i++) assert.ok(steps[i] > steps[i - 1], `box sounds climb: ${steps}`);
assert.ok(Math.abs(steps[0] - 784) < 8, `the first one ends on G5 (${steps[0]} Hz)`);

console.log('makeSounds.test.ts: all tests passed');
