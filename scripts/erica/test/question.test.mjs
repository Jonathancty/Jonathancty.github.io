import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkQuestions } from '../opening-check.mjs';
import { BOSS, lengthOf } from '../../../erica/js/shots.js';

globalThis.addEventListener ??= () => {};
globalThis.document ??= { addEventListener() {} };
globalThis.matchMedia ??= () => ({ matches: false });
const { isRight } = await import('../../../erica/js/question.js');

const q = (...right) => ({ question: 'Who?', answers: right.map((r) => ({ text: 'a', reply: 'b', ...(r === undefined ? {} : { right: r }) })) });
test('only the answers marked right open the door', () => {
  const item = q(undefined, true, false);
  assert.deepEqual([0, 1, 2].map((i) => isRight(item, i)), [false, true, false]);
});
test('several answers can be right', () => assert.deepEqual([0, 1, 2].map((i) => isRight(q(true, true, true), i)), [true, true, true]));
test('with none marked, every answer opens it', () => assert.deepEqual([0, 1].map((i) => isRight(q(undefined, undefined), i)), [true, true]));
test('good questions pass', () => assert.equal(checkQuestions([q(true, undefined), q(undefined, undefined), q(true, true)]), null));
test('faults are named', () => {
  const ok = q(true, undefined);
  assert.match(checkQuestions([ok, ok]), /exactly 3/);
  assert.match(checkQuestions([ok, q('yes', undefined), ok]), /question 2.*right/);
  assert.match(checkQuestions([ok, ok, q(false, false)]), /question 3 has no right answer/);
  assert.match(checkQuestions([ok, ok, q(true)]), /2 to 4/);
});
test('the boss film is short enough to hold her', () => assert.ok(lengthOf(BOSS) > 14 && lengthOf(BOSS) < 20));
