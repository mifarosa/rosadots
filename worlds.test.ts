import assert from 'node:assert/strict';
import { LOCAL_SIZES, SIZE_ANIMALS } from './config';
import { BOARD_SIZES } from './game';
import { WORLD_IDS, worldFor, worldForSize } from './worlds';

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
};

for (const id of WORLD_IDS) {
  for (const theme of ['light', 'dark'] as const) {
    const w = worldFor(id, theme);
    for (const c of [w.sky, ...w.hills]) assert.match(c, /^#[0-9a-f]{6}$/, `${id} ${theme}`);
    assert.equal(new Set([w.sky, ...w.hills]).size, 4, `${id}: sky and hills can be told apart`);
  }
  // Day skies carry dark text, night skies carry white text.
  assert.ok(lum(worldFor(id, 'light').sky) > 130, `${id} day sky is bright`);
  assert.ok(lum(worldFor(id, 'dark').sky) < 90, `${id} night sky is dark`);
}

// Every size that can be chosen has a world and an animal.
for (const n of [...LOCAL_SIZES, ...BOARD_SIZES]) {
  assert.ok(WORLD_IDS.includes(worldForSize(n)));
  assert.ok(SIZE_ANIMALS[n], `animal for ${n}x${n}`);
}

console.log('worlds.test.ts: all tests passed');
