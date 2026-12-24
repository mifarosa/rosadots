import assert from 'node:assert/strict';
import {
  COLOR_ANIMALS,
  COLOR_IDS,
  DEFAULT_SETTINGS,
  mix,
  opponentColor,
  PALETTE,
  parseSettings,
  pickColor,
  shade,
  textOn,
  tint,
} from './theme';

// Picking a free color changes only that player.
{
  const s = pickColor(DEFAULT_SETTINGS, 'p1', 'yesil');
  assert.deepEqual([s.p1, s.p2], ['yesil', 'mavi']);
}

// Picking the other player's color swaps the two, never duplicates.
{
  const s = pickColor(DEFAULT_SETTINGS, 'p1', 'mavi');
  assert.deepEqual([s.p1, s.p2], ['mavi', 'pembe']);
  const t = pickColor(s, 'p2', 'mavi');
  assert.deepEqual([t.p1, t.p2], ['pembe', 'mavi']);
}

// Every color exists in both themes and is a valid hex value.
for (const theme of ['light', 'dark'] as const) {
  for (const id of COLOR_IDS) assert.match(PALETTE[theme][id], /^#[0-9a-f]{6}$/);
}

// Helpers.
assert.equal(tint('#ff0000', 0.5), 'rgba(255,0,0,0.5)');
assert.equal(textOn('#000000'), '#ffffff');
assert.equal(textOn('#ffffff'), '#2c1a5e');

// Opponent color: kept unless it clashes with mine.
assert.equal(opponentColor('pembe', 'mavi'), 'mavi');
assert.equal(opponentColor('pembe', 'pembe'), 'mavi');
assert.equal(opponentColor('mavi', 'mavi'), 'pembe');
assert.notEqual(opponentColor('pembe', undefined), 'pembe');

assert.equal(mix('#000000', '#ffffff', 0), '#000000');
assert.equal(mix('#000000', '#ffffff', 1), '#ffffff');
assert.equal(mix('#ff0000', '#0000ff', 0.5), '#800080');

// Darker shade for button edges.
assert.equal(shade('#ffffff', 0), '#ffffff');
assert.equal(shade('#ff8040', 0.5), '#804020');
assert.equal(shade('#000000', 0.3), '#000000');

// Every color has its own animal.
assert.equal(new Set(COLOR_IDS.map((id) => COLOR_ANIMALS[id])).size, COLOR_IDS.length);

// Saved settings: good ones are kept, damaged ones fall back, colors never clash.
assert.deepEqual(parseSettings({ theme: 'dark', p1: 'mor', p2: 'yesil', sound: false }), {
  theme: 'dark',
  p1: 'mor',
  p2: 'yesil',
  sound: false,
});
// Settings saved before there was sound: it starts switched on.
assert.equal(parseSettings({ theme: 'dark', p1: 'mor', p2: 'yesil' }).sound, true);
assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS);
assert.deepEqual(parseSettings('x'), DEFAULT_SETTINGS);
assert.deepEqual(parseSettings({ theme: 'neon', p1: 'siyah', p2: 7 }), DEFAULT_SETTINGS);
{
  const clash = parseSettings({ theme: 'light', p1: 'mavi', p2: 'mavi' });
  assert.equal(clash.p1, 'mavi');
  assert.notEqual(clash.p2, 'mavi');
}

console.log('theme.test.ts: all tests passed');
