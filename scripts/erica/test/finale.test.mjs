import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeHold } from '../../../erica/js/hold.js';
import { makeQuality } from '../../../erica/js/quality.js';

test('holding 3 s fills the light', () => {
  const h = makeHold({}); h.press();
  for (let i = 0; i < 31; i++) h.step(.1);
  assert.equal(h.level, 1); assert.ok(h.done);
});
test('letting go keeps the level, and holding again continues', () => {
  const h = makeHold({}); h.press(); h.step(1); h.release();
  const was = h.level; h.step(5); assert.equal(h.level, was);
  h.press(); h.step(.1); assert.ok(h.level > was);
});
test('taps alone get there', () => {
  const h = makeHold({});
  for (let i = 0; i < 13; i++) { h.press(); h.release(); }
  assert.ok(h.done);
});
test('2 s of slow frames turns light on, and it stays', () => {
  const q = makeQuality({});
  for (let i = 0; i < 70; i++) q.frame(.03);
  assert.ok(q.light);
  for (let i = 0; i < 300; i++) q.frame(.016);
  assert.ok(q.light);
});
test('one long pause does not', () => {
  const q = makeQuality({}); q.frame(8);
  for (let i = 0; i < 300; i++) q.frame(.016);
  assert.ok(!q.light);
});

import { makeFireworks } from '../../../erica/js/sky.js';
test('fireworks burn out', () => {
  const f = makeFireworks(); f.launch(100, 100, '#fff'); assert.ok(f.busy);
  for (let i = 0; i < 80; i++) f.step(.05);
  assert.ok(!f.busy);
});
test('never more than 160 sparks', () => {
  const f = makeFireworks(); let most = 0;
  for (let i = 0; i < 10; i++) f.launch(50 + i * 9, 100, '#fff');
  for (let i = 0; i < 80; i++) { f.step(.05); most = Math.max(most, f.count); }
  assert.ok(most > 20 && most <= 160, String(most));
});
test('a phone held at a steady 30 frames a second (Low Power Mode) is not slow', () => {
  const q = makeQuality({});
  for (let i = 0; i < 300; i++) q.frame(1 / 30 + (i % 3 - 1) * .0005);
  assert.ok(!q.light);
});
test('a phone stuttering around 30 is slow', () => {
  const q = makeQuality({});
  for (let i = 0; i < 300; i++) q.frame(i % 2 ? .05 : .0167);
  assert.ok(q.light);
});
