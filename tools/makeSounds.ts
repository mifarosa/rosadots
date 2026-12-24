// Makes every sound of the game from scratch (no samples, so no licenses).
// Change a note here, then run:  npm run sounds
// It writes 16-bit mono WAV files to assets/sounds/.

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const RATE = 22050;

type Wave = Float64Array;

const TAU = Math.PI * 2;
const silence = (seconds: number): Wave => new Float64Array(Math.round(seconds * RATE));

// "C5" -> 523.25 Hz
function hz(note: string): number {
  const step = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[note[0] as 'C'];
  return 440 * 2 ** ((step + 12 * (Number(note[1]) + 1) - 69) / 12);
}

// Adds `part` to `out`, starting at `at` seconds.
function mixIn(out: Wave, part: Wave, at: number, gain = 1): void {
  const from = Math.round(at * RATE);
  for (let i = 0; i < part.length && from + i < out.length; i++) out[from + i] += part[i] * gain;
}

// A wooden xylophone bar: a clear tone with two short, high overtones.
function bar(freq: number, ring: number): Wave {
  const out = silence(ring * 4);
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    out[i] =
      Math.sin(TAU * freq * t) * Math.exp(-t / ring) +
      0.32 * Math.sin(TAU * freq * 3.93 * t) * Math.exp(-t / (ring * 0.28)) +
      0.1 * Math.sin(TAU * freq * 9.2 * t) * Math.exp(-t / (ring * 0.08));
  }
  return out;
}

// A tone whose pitch glides from one frequency to another: pops and boings.
function glide(from: number, to: number, seconds: number, fade: number, wobble = 0): Wave {
  const out = silence(seconds);
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    const x = t / seconds;
    phase += (TAU * (from * (to / from) ** Math.sqrt(x)) * (1 + wobble * Math.sin(TAU * 17 * t))) / RATE;
    out[i] = (Math.sin(phase) + 0.18 * Math.sin(phase * 2)) * Math.exp(-t / fade);
  }
  return out;
}

// Same loudness for the whole file, soft start and end so nothing clicks.
function finish(wave: Wave, peak: number): Wave {
  const max = wave.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const [rise, fall] = [Math.round(0.002 * RATE), Math.round(0.02 * RATE)];
  return wave.map((v, i) => (v / max) * peak * Math.min(1, i / rise, (wave.length - 1 - i) / fall));
}

// Bars played one after another: [note, start in seconds, loudness].
function tune(seconds: number, notes: Array<[string, number, number]>, ring: number): Wave {
  const out = silence(seconds);
  for (const [note, at, gain] of notes) mixIn(out, bar(hz(note), ring), at, gain);
  return out;
}

// Winning box after box in one turn climbs this ladder.
const LADDER: Array<[string, string]> = [
  ['C5', 'G5'],
  ['D5', 'A5'],
  ['E5', 'C6'],
  ['G5', 'D6'],
  ['A5', 'E6'],
];

export const SOUNDS: Record<string, Wave> = {
  tap: finish(glide(520, 380, 0.09, 0.03), 0.4),
  select: finish(bar(hz('E6'), 0.035), 0.4),
  draw: finish(glide(260, 640, 0.13, 0.05), 0.65),
  ...Object.fromEntries(
    LADDER.map(([low, high], i) => [
      `box${i + 1}`,
      finish(
        tune(
          0.55,
          [
            [low, 0, 0.8],
            [high, 0.08, 1],
          ],
          0.13,
        ),
        0.7,
      ),
    ]),
  ),
  hop: finish(glide(230, 760, 0.3, 0.13, 0.05), 0.5),
  // Up the chord, then all of it together with a sparkle on top.
  win: finish(
    tune(
      1.8,
      [
        ['C5', 0, 0.9],
        ['E5', 0.11, 0.9],
        ['G5', 0.22, 0.9],
        ['C6', 0.33, 1],
        ['G5', 0.52, 0.6],
        ['C5', 0.66, 0.7],
        ['E5', 0.66, 0.7],
        ['G5', 0.66, 0.7],
        ['C6', 0.66, 1],
        ['E6', 0.8, 0.45],
        ['G6', 0.9, 0.4],
        ['C7', 1, 0.35],
      ],
      0.2,
    ),
    0.8,
  ),
  // Lost or a draw: friendly steps down that come home, not a sad trombone.
  end: finish(
    tune(
      1,
      [
        ['G5', 0, 0.8],
        ['E5', 0.15, 0.8],
        ['D5', 0.3, 0.8],
        ['C5', 0.47, 1],
      ],
      0.17,
    ),
    0.6,
  ),
};

export function toWav(wave: Wave): Buffer {
  const data = Buffer.alloc(wave.length * 2);
  wave.forEach((v, i) => data.writeInt16LE(Math.round(v * 32767), i * 2));
  const head = Buffer.alloc(44);
  head.write('RIFF', 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20); // PCM
  head.writeUInt16LE(1, 22); // mono
  head.writeUInt32LE(RATE, 24);
  head.writeUInt32LE(RATE * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write('data', 36);
  head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

if (process.argv[1]?.endsWith('makeSounds.ts')) {
  mkdirSync('assets/sounds', { recursive: true });
  for (const [name, wave] of Object.entries(SOUNDS)) {
    const wav = toWav(wave);
    writeFileSync(path.join('assets/sounds', `${name}.wav`), wav);
    console.log(`${name}.wav  ${(wave.length / RATE).toFixed(2)} s  ${Math.round(wav.length / 1024)} KB`);
  }
}
