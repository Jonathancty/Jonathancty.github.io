import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeTrail } from '../../../erica/js/trail.js';

const walk = (trail, tiles, opts = {}) => { for (let i = 0; i <= tiles * 50; i++) trail.walk(1 + i / 50, opts.y ?? 1, 'right', opts.ice ?? false); };
test('3.4 tiles leave about 10 prints, left and right in turn', () => {
  const tr = makeTrail(); walk(tr, 3.4);
  assert.ok(Math.abs(tr.prints.length - 10) <= 1, String(tr.prints.length));
  tr.prints.slice(1).forEach((p, i) => assert.notEqual(p.left, tr.prints[i].left));
});
test('no prints on ice', () => { const tr = makeTrail(); walk(tr, 3, { ice: true }); assert.equal(tr.prints.length, 0); });
test('prints fade away after 8 s', () => { const tr = makeTrail(); walk(tr, 3); tr.step(4); assert.ok(tr.prints.length > 5); tr.step(4.1); assert.equal(tr.prints.length, 0); });
test('never more than 60', () => { const tr = makeTrail(); walk(tr, 60); assert.ok(tr.prints.length <= 60); });
test('leaving a room somewhere else draws no line of prints', () => {
  const tr = makeTrail(); walk(tr, 1); const n = tr.prints.length;
  tr.walk(15, 9, 'down', false); assert.equal(tr.prints.length, n);
});
