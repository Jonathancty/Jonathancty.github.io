import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkOpening, checkClosing } from '../opening-check.mjs';
import { shotAt, lengthOf, OPENING, HOMEWARD } from '../../../erica/js/shots.js';

const good = { line: 'A story', from: 'Northtown', to: 'Southtown' };
test('no opening words is fine', () => assert.equal(checkOpening(undefined), null));
test('three texts are fine', () => assert.equal(checkOpening(good), null));
test('an empty or missing text is named', () => {
  for (const k of ['line', 'from', 'to']) for (const v of ['', '  ', 5, undefined]) assert.match(checkOpening({ ...good, [k]: v }), new RegExp(`opening\\.${k}`));
});
test('a place name must fit its sign', () => {
  assert.match(checkOpening({ ...good, to: 'Northumberland!' }), /too long for the sign/);
  assert.equal(checkOpening({ ...good, to: 'Northumberland' }), null);
});
test('the shots follow each other and end', () => {
  const names = ['sky', 'station', 'platform', 'bridge', 'window', 'city', 'walk'], starts = [0, 4, 7, 11.2, 15.5, 18.5, 22.7];
  names.forEach((name, i) => { const s = shotAt(OPENING, starts[i] + 1e-6); assert.equal(s.name, name); assert.ok(s.p < .001); });
  assert.ok(Math.abs(lengthOf(OPENING) - 25) < 1e-9);
  assert.deepEqual({ ...shotAt(OPENING, 25) }, { name: 'walk', p: 1, seconds: 2.3 });
  assert.equal(shotAt(OPENING, 99).p, 1);
});
test('the way home ends at the house, in about 22 seconds', () => {
  assert.deepEqual(HOMEWARD.map(([n]) => n), ['tree', 'hill', 'bridge', 'window', 'home']);
  assert.ok(Math.abs(lengthOf(HOMEWARD) - 22) < 1);
  assert.deepEqual([shotAt(HOMEWARD, 0).name, shotAt(HOMEWARD, 99).name, shotAt(HOMEWARD, 99).p], ['tree', 'home', 1]);
});
test('the closing line may be left out, but not blank', () => {
  assert.equal(checkClosing(undefined), null);
  assert.equal(checkClosing({ line: 'The End' }), null);
  for (const line of ['', ' ', 3, undefined]) assert.match(checkClosing({ line }), /closing\.line/);
});
