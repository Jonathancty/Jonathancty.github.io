import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkOpening } from '../opening-check.mjs';
import { shotAt, LENGTH } from '../../../erica/js/shots.js';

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
  names.forEach((name, i) => { const s = shotAt(starts[i] + 1e-6); assert.equal(s.name, name); assert.ok(s.p < .001); });
  assert.ok(Math.abs(LENGTH - 25) < 1e-9);
  assert.deepEqual({ ...shotAt(25) }, { name: 'walk', p: 1, seconds: 2.3 });
  assert.equal(shotAt(99).p, 1);
});
