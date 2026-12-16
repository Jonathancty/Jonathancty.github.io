import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkOpening, checkClosing } from '../opening-check.mjs';
import { shotAt, startOf, lengthOf, OPENING, HOMEWARD } from '../../../erica/js/shots.js';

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
test('the way home passes every place and ends at the house, in about 33 seconds', () => {
  assert.deepEqual(HOMEWARD.map(([n]) => n), ['tree', 'gate', 'forest', 'minster', 'square', 'river', 'window', 'home']);
  assert.ok(Math.abs(lengthOf(HOMEWARD) - 33) < 1);
  assert.deepEqual([shotAt(HOMEWARD, 0).name, shotAt(HOMEWARD, 99).name, shotAt(HOMEWARD, 99).p], ['tree', 'home', 1]);
});
test('the closing line may be left out, but not blank', () => {
  assert.equal(checkClosing(undefined), null);
  assert.equal(checkClosing({ line: 'The End' }), null);
  for (const line of ['', ' ', 3, undefined]) assert.match(checkClosing({ line }), /closing\.line/);
});
test('a shot knows when it starts', () => {
  assert.equal(startOf(OPENING, 'sky'), 0);
  assert.ok(Math.abs(startOf(OPENING, 'bridge') - 11.2) < 1e-9);
  for (const [name] of HOMEWARD) assert.equal(shotAt(HOMEWARD, startOf(HOMEWARD, name) + 1e-6).name, name);
});
test('the stops on the way home are four short names, or left out', () => {
  const stops = ['Oldtown', 'Midtown', 'Riverside', 'Hometown'];
  assert.equal(checkClosing({ line: 'x', stops }), null);
  for (const bad of [[], stops.slice(1), [...stops.slice(1), ' '], 'Oldtown', [...stops.slice(1), 'A name that is far too long']]) assert.match(checkClosing({ line: 'x', stops: bad }), /closing\.stops/);
});
