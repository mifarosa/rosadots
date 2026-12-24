// Themes and player color palettes. Pure TypeScript, no React / React Native.

export type ThemeId = 'light' | 'dark';
export type ColorId = 'pembe' | 'mavi' | 'yesil' | 'turuncu' | 'mor' | 'turkuaz';

export const COLOR_IDS: ColorId[] = ['pembe', 'mavi', 'yesil', 'turuncu', 'mor', 'turkuaz'];

export const COLOR_NAMES: Record<ColorId, string> = {
  pembe: 'Pembe',
  mavi: 'Mavi',
  yesil: 'Yeşil',
  turuncu: 'Turuncu',
  mor: 'Mor',
  turkuaz: 'Turkuaz',
};

// Every color has an animal friend, shown next to the player's name.
export const COLOR_ANIMALS: Record<ColorId, string> = {
  pembe: '🐰',
  mavi: '🐳',
  yesil: '🐸',
  turuncu: '🦊',
  mor: '🦄',
  turkuaz: '🐧',
};

export const ANIMAL_NAMES: Record<ColorId, string> = {
  pembe: 'Tavşan',
  mavi: 'Balina',
  yesil: 'Kurbağa',
  turuncu: 'Tilki',
  mor: 'Unicorn',
  turkuaz: 'Penguen',
};

// The one color of "do it" buttons (start, draw). Never a player color.
export const SUN = '#ffcf2e';
export const SUN_INK = '#2c1a5e';

// The two themes are the same worlds by day and by night (see worlds.ts).
export interface Theme {
  id: ThemeId;
  panel: string; // cards, idle player panel, the paper under the board
  ink: string; // main text, dots
  onSky: string; // text written straight on the scenery
  guide: string; // slot drawn for every free line
  cells: [string, string, string, string]; // candy tiles of the empty boxes
  muted: string; // quiet secondary text
  border: string; // quiet outlines
  statusBar: 'dark' | 'light';
}

export const THEMES: Record<ThemeId, Theme> = {
  light: {
    id: 'light',
    panel: '#ffffff',
    ink: '#2c1a5e',
    onSky: '#2c1a5e',
    guide: '#c3b2ec',
    cells: ['#fff0b8', '#ccf5dd', '#cfe6ff', '#ffd9ea'],
    muted: '#6f6394',
    border: '#ddd2f5',
    statusBar: 'dark',
  },
  dark: {
    id: 'dark',
    panel: '#2b2570',
    ink: '#fbf8ff',
    onSky: '#fbf8ff',
    guide: '#6a61c9',
    cells: ['#3f3a86', '#2f4a8c', '#4a3691', '#33508a'],
    muted: '#bdb4ee',
    border: '#4a43a3',
    statusBar: 'light',
  },
};

// Deeper colors by day (white text stays readable on them), brighter ones by night.
export const PALETTE: Record<ThemeId, Record<ColorId, string>> = {
  light: {
    pembe: '#ff3f8a',
    mavi: '#2a86ff',
    yesil: '#12a150',
    turuncu: '#f56b0f',
    mor: '#8a4bff',
    turkuaz: '#009fb3',
  },
  dark: {
    pembe: '#ff6aa5',
    mavi: '#5aa9ff',
    yesil: '#3fdc86',
    turuncu: '#ffa04a',
    mor: '#b08cff',
    turkuaz: '#37d8e6',
  },
};

export interface Settings {
  theme: ThemeId;
  p1: ColorId;
  p2: ColorId;
  sound: boolean;
}

export const DEFAULT_SETTINGS: Settings = { theme: 'light', p1: 'pembe', p2: 'mavi', sound: true };

// "#rrggbb" + alpha -> "rgba(r,g,b,a)".
export function tint(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

// Readable text color (white or deep violet) for a filled button of this color.
export function textOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const lum = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return lum > 140 ? '#2c1a5e' : '#ffffff';
}

// Choose a color for one player. If the other player already has it, swap,
// so the two players never end up with the same color.
export function pickColor(s: Settings, who: 'p1' | 'p2', color: ColorId): Settings {
  const other = who === 'p1' ? 'p2' : 'p1';
  if (s[other] === color) return { ...s, [other]: s[who], [who]: color };
  return { ...s, [who]: color };
}

// The color to show for the opponent on my screen: theirs, unless I already
// use it, then the first color I do not use.
export function opponentColor(mine: ColorId, theirs: ColorId | undefined): ColorId {
  if (theirs && theirs !== mine) return theirs;
  return COLOR_IDS.find((id) => id !== mine) as ColorId;
}

// Mixes two "#rrggbb" colors; t = 0 gives a, t = 1 gives b.
export function mix(a: string, b: string, t: number): string {
  const [x, y] = [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)];
  const at = (shift: number) => Math.round(((x >> shift) & 255) * (1 - t) + ((y >> shift) & 255) * t);
  return `#${((1 << 24) | (at(16) << 16) | (at(8) << 8) | at(0)).toString(16).slice(1)}`;
}

// A darker version of a color (amount 0..1), for the "thick edge" of buttons.
export const shade = (hex: string, amount: number): string => mix(hex, '#000000', amount);

// Reads saved settings, which may be missing, old or damaged. Anything that
// does not make sense falls back to the defaults, and the two players never
// end up with the same color.
export function parseSettings(raw: unknown): Settings {
  const x = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const theme: ThemeId = x.theme === 'dark' ? 'dark' : 'light';
  const color = (v: unknown, fallback: ColorId): ColorId =>
    COLOR_IDS.includes(v as ColorId) ? (v as ColorId) : fallback;
  const p1 = color(x.p1, DEFAULT_SETTINGS.p1);
  let p2 = color(x.p2, DEFAULT_SETTINGS.p2);
  if (p2 === p1) p2 = COLOR_IDS.find((id) => id !== p1) as ColorId;
  return { theme, p1, p2, sound: x.sound !== false };
}
