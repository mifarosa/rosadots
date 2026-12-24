// The adventure: stages in order, each on a bigger board against a smarter
// computer. Pure TypeScript, no React / RN imports.

import { Level } from './ai';
import { WorldId } from './worlds';

export interface Stage {
  size: number; // square board
  level: Level;
  slip: number; // chance the computer plays carelessly (see chooseMove), so early stages can be won
  name: string;
  emoji: string; // the computer's mascot
  world: WorldId; // the scenery behind the game and on the map
}

export const STAGES: Stage[] = [
  { size: 3, level: 'easy', slip: 0, name: 'Minik Başlangıç', emoji: '🐣', world: 'ciftlik' },
  { size: 4, level: 'easy', slip: 0, name: 'Yavru Kedi', emoji: '🐱', world: 'bahce' },
  { size: 4, level: 'medium', slip: 0.3, name: 'Orman Kapısı', emoji: '🐿️', world: 'orman' },
  { size: 5, level: 'medium', slip: 0.2, name: 'Dağ Yolu', emoji: '🐐', world: 'dag' },
  { size: 5, level: 'hard', slip: 0.4, name: 'Zeki Tilki', emoji: '🦊', world: 'sonbahar' },
  { size: 6, level: 'medium', slip: 0.1, name: 'Derin Orman', emoji: '🐻', world: 'derin' },
  { size: 6, level: 'hard', slip: 0.3, name: 'Akıllı Baykuş', emoji: '🦉', world: 'alacakaranlik' },
  { size: 7, level: 'hard', slip: 0.2, name: 'Ejderha Mağarası', emoji: '🐲', world: 'lav' },
  { size: 8, level: 'hard', slip: 0.1, name: 'Büyücü Kalesi', emoji: '🧙', world: 'kale' },
  { size: 10, level: 'hard', slip: 0, name: 'Kral Ejderha', emoji: '🐉', world: 'saray' },
];

export const LEVEL_NAMES: Record<Level, string> = { easy: 'Kolay', medium: 'Orta', hard: 'Zor' };

// Best stars per stage, 0 = not won yet. Always one entry per stage.
export type Progress = number[];

export const emptyProgress = (): Progress => STAGES.map(() => 0);

// Stars for a finished game: 0 when not won, 1 for a win, 2 and 3 for a clear win.
export function starsFor(mine: number, theirs: number): 0 | 1 | 2 | 3 {
  if (mine <= theirs) return 0;
  const margin = (mine - theirs) / (mine + theirs);
  return margin >= 0.5 ? 3 : margin >= 0.25 ? 2 : 1;
}

// The first stage is open; every other one opens when the one before it is won.
export const isUnlocked = (p: Progress, index: number): boolean => index === 0 || p[index - 1] > 0;

// The stage to play next: the first one not won yet (or the last one when all are won).
export function nextStage(p: Progress): number {
  const i = p.findIndex((stars) => stars === 0);
  return i === -1 ? STAGES.length - 1 : i;
}

// Remembers the best result of a stage.
export function record(p: Progress, index: number, stars: number): Progress {
  return p.map((best, i) => (i === index ? Math.max(best, stars) : best));
}

export const totalStars = (p: Progress): number => p.reduce((a, b) => a + b, 0);

// Reads saved progress, which may be missing, old or damaged.
export function parseProgress(raw: unknown): Progress {
  const out = emptyProgress();
  if (!Array.isArray(raw)) return out;
  return out.map((_, i) => (Number.isInteger(raw[i]) && raw[i] >= 0 && raw[i] <= 3 ? raw[i] : 0));
}
