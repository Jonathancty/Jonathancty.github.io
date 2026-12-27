import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.addEventListener ??= () => {};
globalThis.document ??= { addEventListener() {} };
const { TRACKS, arrange } = await import('../../../erica/js/audio.js');
const { OPENING, HOMEWARD, lengthOf } = await import('../../../erica/js/shots.js');

for (const name of Object.keys(TRACKS)) test(`${name}: the tune and its chords end together, with real notes`, () => {
  const { notes, beats, bars } = arrange(name);
  assert.equal(beats, bars);
  for (const n of notes) assert.match(n.note, /^[A-G]#?[2-6]$/);
  for (const n of notes) assert.ok(n.at >= 0 && n.at < beats && n.length > 0);
});
test('every screen has a tune that exists', () => {
  const line = readFileSync(new URL('../../../erica/js/main.js', import.meta.url), 'utf8').match(/const TUNES = \{(.*)\};/)[1];
  const used = [...line.matchAll(/'(\w+)'/g)].map((m) => m[1]);
  assert.equal(used.length, 11);
  for (const t of used) assert.ok(TRACKS[t], t);
});
const seconds = (name) => arrange(name).beats * 60 / TRACKS[name].tempo;
test('the walk home ends as its tune comes to rest', () => { assert.ok(Math.abs(seconds('promise') + .25 - lengthOf(HOMEWARD)) < 1.2); });
test('the opening tune lasts about as long as the film', () => { assert.ok(Math.abs(seconds('quest') - lengthOf(OPENING)) < 5, `${seconds('quest')} ${lengthOf(OPENING)}`); });
