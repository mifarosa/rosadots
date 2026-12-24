// The colorful places the game is played in. Pure TypeScript, no React / RN.
// A world is a sky, three hills (back to front) and a few things that live there.

import { mix, ThemeId } from './theme';

export type WorldId =
  | 'cayir'
  | 'ciftlik'
  | 'bahce'
  | 'orman'
  | 'dag'
  | 'sonbahar'
  | 'derin'
  | 'alacakaranlik'
  | 'lav'
  | 'kale'
  | 'saray'
  | 'uzay';

export interface World {
  sky: string;
  hills: [string, string, string]; // back, middle, front
  things: [string, string, string, string]; // emojis standing on the hills
}

const DAY: Record<WorldId, World> = {
  cayir: { sky: '#6fd3ff', hills: ['#a6e85a', '#66d04b', '#2fb457'], things: ['🌻', '🌳', '🍄', '🌷'] },
  ciftlik: { sky: '#8fdcff', hills: ['#ffe066', '#ffc53d', '#8bd450'], things: ['🌻', '🐔', '🚜', '🌾'] },
  bahce: { sky: '#ffc2dd', hills: ['#ff9ccb', '#ff74b3', '#57cf7a'], things: ['🌷', '🦋', '🧶', '🌸'] },
  orman: { sky: '#c5f277', hills: ['#86dc4f', '#45bf57', '#1e9e5a'], things: ['🌳', '🍄', '🐞', '🌿'] },
  dag: { sky: '#b5deff', hills: ['#a9b8ff', '#8296f5', '#5fc8a6'], things: ['⛰️', '❄️', '🦅', '🌲'] },
  sonbahar: { sky: '#ffd36b', hills: ['#ffae42', '#ff8534', '#d95a2b'], things: ['🍁', '🍂', '🌰', '🎃'] },
  derin: { sky: '#6fe3cd', hills: ['#2fc4ac', '#159d8d', '#0b7a72'], things: ['🌲', '🦌', '🍯', '🌲'] },
  alacakaranlik: { sky: '#a897ff', hills: ['#8470f7', '#6a51e0', '#4d37bd'], things: ['🌙', '🦇', '⭐', '🌲'] },
  lav: { sky: '#ff9a6b', hills: ['#ff6b4a', '#e0403f', '#a82746'], things: ['🌋', '🔥', '💎', '🦎'] },
  kale: { sky: '#e6a3ff', hills: ['#cf73ff', '#a94df0', '#7f35cf'], things: ['🏰', '🔮', '✨', '🎩'] },
  saray: { sky: '#7fb0ff', hills: ['#ffd84d', '#ffb71f', '#f0862a'], things: ['👑', '💰', '🏆', '💎'] },
  uzay: { sky: '#8f7bff', hills: ['#ff8fc4', '#f763ae', '#5b3fd6'], things: ['🚀', '🪐', '👽', '⭐'] },
};

const NIGHT = '#15104a';

// The same world by day or by night.
export function worldFor(id: WorldId, theme: ThemeId): World {
  const w = DAY[id];
  if (theme === 'light') return w;
  const dusk = (c: string, t: number) => mix(c, NIGHT, t);
  return {
    sky: dusk(w.sky, 0.78),
    hills: [dusk(w.hills[0], 0.62), dusk(w.hills[1], 0.58), dusk(w.hills[2], 0.54)],
    things: w.things,
  };
}

// Scenery for a game outside the adventure: every board size has its own.
export function worldForSize(size: number): WorldId {
  if (size <= 3) return 'ciftlik';
  if (size === 4) return 'bahce';
  if (size === 5) return 'orman';
  if (size === 6) return 'sonbahar';
  return size <= 8 ? 'derin' : 'saray';
}

export const WORLD_IDS = Object.keys(DAY) as WorldId[];
