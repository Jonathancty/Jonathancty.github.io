// The light layer must never get in the way: it is off unless asked for, and gives up on slow phones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeLadder, makeLight } from '../../../erica/js/light.js';

const run = (ladder, dt, seconds) => { for (let t = 0; t < seconds; t += dt) ladder.frame(dt); };

test('a quick phone keeps the full picture', () => {
  const ladder = makeLadder(); run(ladder, 1 / 60, 40);
  assert.equal(ladder.size, 2);
});
test('low power mode, an even 30 frames a second, is not a slow phone', () => {
  const ladder = makeLadder(); run(ladder, 1 / 30, 40);
  assert.equal(ladder.size, 2);
});
test('a slow phone gets a coarser layer first, then none, and stays there', () => {
  const ladder = makeLadder(); run(ladder, .05, 2.8);
  assert.ok(ladder.size > 0 && ladder.size < 2);
  run(ladder, .05, 2.5); assert.equal(ladder.size, 0);
  run(ladder, 1 / 60, 20); assert.equal(ladder.size, 0);
});
test('a bad first second is not held against it', () => {
  const ladder = makeLadder(); run(ladder, .1, 1); run(ladder, 1 / 60, 20);
  assert.equal(ladder.size, 2);
});
test('a phone that is fine with the coarser layer keeps it', () => {
  const ladder = makeLadder(); run(ladder, .05, 2.8); const { size } = ladder;
  run(ladder, 1 / 60, 30); assert.equal(ladder.size, size);
});
test('while it is off, every call is harmless and the film draws itself', () => {
  globalThis.document = { createElement: () => ({ getContext: () => ({}) }) };
  const light = makeLight({ width: 10 }, false);
  light.start(); assert.equal(light.on, false);
  light.begin(10, 10, 0); light.shot({}); light.snow(() => assert.fail()); light.person(0, 0, 1, () => assert.fail());
  light.cast(0, 0, 1, () => assert.fail()); light.leave(0, 0, 1, () => assert.fail()); light.building({}, [0, 0, 1, 1]); light.words('', '', '', 0, 0, 1);
  light.hedges(0, 0, 1, 1); light.sparks({}, 0, 0, 1); light.clouds({}, 1, 1, 1);
  assert.equal(light.watch(.016), false); assert.equal(light.render(10, 10, 1, 1), false); light.stop();
});
