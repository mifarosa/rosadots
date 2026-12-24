// Search for the "hard" computer level. Pure TypeScript, no React / RN imports.
//
// It looks several moves ahead (alpha-beta with a transposition table). Taking
// a box does not use up depth, because the player keeps the turn. Once few
// lines are left the search reaches the end of the game, so the endgame is
// played perfectly, including giving up the last two boxes of a chain on
// purpose (the "double-cross") when that wins.
//
// The search works on a compact mutable copy of the board (typed arrays,
// play / unplay) instead of the immutable GameState, which would be far too
// slow to copy at every node.

import { GameState, Move } from './game';

export interface SearchOptions {
  rng: () => number; // breaks ties between equally good moves
  nodeBudget: number; // stop deepening after this many positions
  timeBudgetMs: number; // ...or after this much time
}

const INF = 1_000_000;
const ABORT = Symbol('search budget used up');

class Board {
  readonly lines: number;
  readonly boxes: number;
  readonly rows: number;
  readonly cols: number;
  readonly drawn: Uint8Array;
  readonly sides: Uint8Array;
  readonly adj: Int16Array; // 2 boxes per line, -1 when there is none
  readonly boxLines: Int16Array; // 4 lines per box
  free: number;
  h1 = 0; // Zobrist hash of the drawn lines (two 32-bit halves)
  h2 = 0;
  private readonly z1: Int32Array;
  private readonly z2: Int32Array;

  constructor(s: GameState) {
    this.rows = s.rows;
    this.cols = s.cols;
    const hCount = (s.rows + 1) * s.cols;
    this.lines = hCount + s.rows * (s.cols + 1);
    this.boxes = s.rows * s.cols;
    this.drawn = new Uint8Array(this.lines);
    this.sides = new Uint8Array(this.boxes);
    this.adj = new Int16Array(this.lines * 2).fill(-1);
    this.boxLines = new Int16Array(this.boxes * 4);
    this.z1 = new Int32Array(this.lines);
    this.z2 = new Int32Array(this.lines);

    // Fixed seed: the same position always hashes the same way.
    let seed = 0x9e3779b9;
    const next = () => {
      seed = (Math.imul(seed ^ (seed >>> 15), 0x85ebca6b) + 0x7f4a7c15) | 0;
      return seed ^ (seed >>> 13);
    };
    for (let l = 0; l < this.lines; l++) {
      this.z1[l] = next();
      this.z2[l] = next();
    }

    for (let r = 0; r < s.rows; r++) {
      for (let c = 0; c < s.cols; c++) {
        const box = r * s.cols + c;
        const top = this.h(r, c);
        const bottom = this.h(r + 1, c);
        const left = this.v(r, c);
        const right = this.v(r, c + 1);
        this.boxLines.set([top, bottom, left, right], box * 4);
        for (const l of [top, bottom, left, right]) {
          const slot = this.adj[l * 2] === -1 ? l * 2 : l * 2 + 1;
          this.adj[slot] = box;
        }
      }
    }

    this.free = this.lines;
    for (let r = 0; r <= s.rows; r++) {
      for (let c = 0; c < s.cols; c++) if (s.h[r][c] !== null) this.play(this.h(r, c));
    }
    for (let r = 0; r < s.rows; r++) {
      for (let c = 0; c <= s.cols; c++) if (s.v[r][c] !== null) this.play(this.v(r, c));
    }
  }

  h = (r: number, c: number) => r * this.cols + c;
  v = (r: number, c: number) => (this.rows + 1) * this.cols + r * (this.cols + 1) + c;

  toMove(l: number): Move {
    const hCount = (this.rows + 1) * this.cols;
    if (l < hCount) return { kind: 'h', r: Math.floor(l / this.cols), c: l % this.cols };
    const k = l - hCount;
    return { kind: 'v', r: Math.floor(k / (this.cols + 1)), c: k % (this.cols + 1) };
  }

  // Draws line l and returns how many boxes it completed.
  play(l: number): number {
    this.drawn[l] = 1;
    this.free--;
    this.h1 ^= this.z1[l];
    this.h2 ^= this.z2[l];
    let n = 0;
    for (let i = 0; i < 2; i++) {
      const box = this.adj[l * 2 + i];
      if (box >= 0 && ++this.sides[box] === 4) n++;
    }
    return n;
  }

  unplay(l: number): void {
    this.drawn[l] = 0;
    this.free++;
    this.h1 ^= this.z1[l];
    this.h2 ^= this.z2[l];
    for (let i = 0; i < 2; i++) {
      const box = this.adj[l * 2 + i];
      if (box >= 0) this.sides[box]--;
    }
  }

  // 0 completes a box, 1 gives nothing away, 2+ hands boxes to the opponent.
  rank(l: number): number {
    let rank = 1;
    for (let i = 0; i < 2; i++) {
      const box = this.adj[l * 2 + i];
      if (box < 0) continue;
      if (this.sides[box] === 3) return 0;
      if (this.sides[box] === 2) rank++;
    }
    return rank;
  }

  // The one free line of a box that has three sides.
  missingLine(box: number): number {
    for (let i = 0; i < 4; i++) {
      const l = this.boxLines[box * 4 + i];
      if (!this.drawn[l]) return l;
    }
    return -1;
  }

  key(): number {
    return (this.h1 >>> 0) * 1048576 + (this.h2 & 0xfffff);
  }
}

interface Entry {
  depth: number;
  value: number;
  flag: 0 | 1 | 2; // 0 exact, 1 lower bound, 2 upper bound
}

export function searchMove(s: GameState, opts: SearchOptions): Move | null {
  const b = new Board(s);
  if (b.free === 0) return null;

  const table = new Map<number, Entry>();
  let nodes = 0;
  const deadline = Date.now() + opts.timeBudgetMs;

  const tick = () => {
    if (++nodes > opts.nodeBudget || ((nodes & 255) === 0 && Date.now() > deadline)) throw ABORT;
  };

  // Guess of the final box difference for the player to move, at the depth limit:
  // what they can take right now, or else who will have to open the first chain.
  function leaf(): number {
    const played: number[] = [];
    let taken = 0;
    for (let again = true; again; ) {
      again = false;
      for (let box = 0; box < b.boxes; box++) {
        if (b.sides[box] !== 3) continue;
        const l = b.missingLine(box);
        taken += b.play(l);
        played.push(l);
        again = true;
      }
    }
    let value = taken;
    if (taken === 0) {
      // Count the safe moves left; whoever plays the last one makes the other open.
      let safe = 0;
      for (let l = 0; l < b.lines; l++) {
        if (b.drawn[l] || b.rank(l) !== 1) continue;
        b.play(l);
        played.push(l);
        safe++;
      }
      value = safe % 2 === 1 ? 1 : -1;
    }
    while (played.length > 0) b.unplay(played.pop() as number);
    return value;
  }

  // Free lines, best first: boxes to take, then safe lines, then the cheapest gifts.
  function ordered(): number[] {
    const buckets: number[][] = [[], [], [], []];
    for (let l = 0; l < b.lines; l++) if (!b.drawn[l]) buckets[b.rank(l)].push(l);
    return buckets[0].concat(buckets[1], buckets[2], buckets[3]);
  }

  // Best box difference (mine minus theirs) from here on, for the player to move.
  function negamax(alpha: number, beta: number, depth: number): number {
    tick();
    if (b.free === 0) return 0;
    if (depth <= 0) return leaf();

    const key = b.key();
    const hit = table.get(key);
    if (hit && hit.depth >= depth) {
      if (hit.flag === 0) return hit.value;
      if (hit.flag === 1 && hit.value >= beta) return hit.value;
      if (hit.flag === 2 && hit.value <= alpha) return hit.value;
    }

    const alpha0 = alpha;
    let best = -INF;
    for (const l of ordered()) {
      const c = b.play(l);
      // Taking a box keeps the turn and does not use up depth.
      const v = c > 0 ? c + negamax(alpha - c, beta - c, depth) : -negamax(-beta, -alpha, depth - 1);
      b.unplay(l);
      if (v > best) best = v;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }

    if (table.size > 400_000) table.clear();
    table.set(key, { depth, value: best, flag: best <= alpha0 ? 2 : best >= beta ? 1 : 0 });
    return best;
  }

  // Values of every root move at one depth, or null if the budget ran out.
  function rootSearch(depth: number): { line: number; value: number }[] | null {
    const results: { line: number; value: number }[] = [];
    let bestValue = -INF;
    try {
      for (const l of ordered()) {
        const c = b.play(l);
        // Window just below the best so far: ties are found exactly, worse moves cut off.
        const lo = bestValue - 1;
        const v = c > 0 ? c + negamax(lo - c, INF, depth) : -negamax(-INF, -lo, depth - 1);
        b.unplay(l);
        if (v > bestValue) bestValue = v;
        results.push({ line: l, value: v });
      }
    } catch (e) {
      if (e === ABORT) return null;
      throw e;
    }
    return results;
  }

  let best: { line: number; value: number }[] | null = null;
  for (let depth = 1; depth <= b.free; depth++) {
    const r = rootSearch(depth);
    if (r === null) break;
    best = r;
    // The whole game was searched: deeper cannot change anything.
    if (depth >= b.free) break;
  }
  if (best === null) return null;

  const top = Math.max(...best.map((x) => x.value));
  const choices = best.filter((x) => x.value === top);
  return b.toMove(choices[Math.floor(opts.rng() * choices.length)].line);
}
