import { test } from 'node:test';
import assert from 'node:assert/strict';
import { globeLayout, makeFlurry, BASE } from '../../../erica/js/globe.js';

for (const [w, h] of [[375, 812], [320, 568], [780, 360], [430, 932], [1280, 800]]) {
  test(`globe and note fit at ${w}x${h}`, () => {
    const { x, y, r, note } = globeLayout(w, h), low = y + r + BASE * r;
    assert.ok(x - r >= 0 && x + r <= w && y - r >= 0 && low <= h, 'globe on screen');
    assert.ok(note.left >= 0 && note.left + note.width <= w && note.top >= 0 && note.top + note.height <= h, 'note on screen');
    assert.ok(note.top >= low || note.left >= x + r, 'no overlap');
    assert.ok(note.height >= h * .4, 'note tall enough');
    if (h >= 500) assert.ok(low - (y - r) <= h * .42 + 1, 'globe not too tall');
    else assert.ok(x < w / 2 && note.left >= w * .4, 'side by side');
  });
}
test('the flurry settles and never runs away', () => {
  const f = makeFlurry(); for (let i = 0; i < 20; i++) f.stir(1);
  for (let i = 0; i < 400; i++) f.step(.03);
  assert.ok(f.energy < .05);
});
