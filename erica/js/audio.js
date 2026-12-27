// Music and sound effects, all made in code. The carols are traditional tunes in the
// public domain, and the walk home has a tune of its own. Nothing plays until the first tap, which browsers require.
const MUTE = 'erica-mute';
let muted = false;
try { muted = localStorage.getItem(MUTE) === '1'; } catch { /* not available */ }

// Notes are "name:beats"; r is a rest. Chords are one per bar.
// feel: how it is played. The usual is a music box; bold has strings and drums, piano is a quiet piano.
export const TRACKS = {
  jingle: {
    tempo: 172, bar: 4,
    tune: `E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4
      F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2
      E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4
      F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4`,
    chords: 'C C C C F C D G C C C C F C G C',
  },
  deck: {
    tempo: 132, bar: 4,
    tune: `G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2
      G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5:1 B4:1 C5:2
      D5:1.5 E5:.5 F5:1 D5:1 E5:1.5 F5:.5 G5:1 D5:1 E5:.5 F#5:.5 G5:1 A5:.5 B5:.5 C6:1 B5:1 A5:1 G5:2
      G5:1.5 F5:.5 E5:1 D5:1 C5:1 D5:1 E5:1 C5:1 A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 E5:1 D5:1 C5:2`,
    chords: 'C C G C C C G C G C G G C C F C',
  },
  wish: {
    tempo: 150, bar: 3,
    tune: `r:2 G4:1 C5:1 C5:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:1 A4:1 D5:1 D5:.5 E5:.5 D5:.5 C5:.5 B4:1 G4:1 G4:1
      E5:1 E5:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:3`,
    chords: 'C C F D G C F G C',
  },
  silent: {
    tempo: 92, bar: 3,
    tune: `G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3
      A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3
      D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:3 r:3`,
    chords: 'C C C C G G C C F F C C F F C C G G C C C G C C',
  },
  // God Rest Ye Merry, Gentlemen
  quest: {
    tempo: 164, bar: 4, feel: 'bold',
    tune: `r:3 E4:1 E4:1 B4:1 B4:1 A4:1 G4:1 F#4:1 E4:1 D4:1 E4:1 F#4:1 G4:1 A4:1 B4:3 E4:1
      E4:1 B4:1 B4:1 A4:1 G4:1 F#4:1 E4:1 D4:1 E4:1 F#4:1 G4:1 A4:1 B4:3 B4:1
      C5:1 A4:1 B4:1 C5:1 D5:1 E5:1 B4:1 A4:1 G4:1 E4:1 F#4:1 G4:1 A4:2 G4:1 A4:1
      B4:2 C5:1 B4:1 B4:1 A4:1 G4:1 F#4:1 E4:2 G4:.5 F#4:.5 E4:1 A4:2 G4:1 A4:1
      B4:1 C5:1 D5:1 E5:1 B4:1 A4:1 G4:1 F#4:1 E4:4`,
    chords: 'Em Em Em C B Em Em C B Am G Em D G B Em D G B Em',
  },
  // In the Hall of the Mountain King
  hall: {
    tempo: 152, bar: 4, feel: 'bold',
    tune: `${[3, 4].map((o) => `A${o}:.5 B${o}:.5 C${o + 1}:.5 D${o + 1}:.5 E${o + 1}:.5 C${o + 1}:.5 E${o + 1}:1 D#${o + 1}:.5 B${o}:.5 D#${o + 1}:1 D${o + 1}:.5 A#${o}:.5 D${o + 1}:1
      A${o}:.5 B${o}:.5 C${o + 1}:.5 D${o + 1}:.5 E${o + 1}:.5 C${o + 1}:.5 E${o + 1}:.5 A${o + 1}:.5 G${o + 1}:.5 E${o + 1}:.5 C${o + 1}:.5 E${o + 1}:.5 G${o + 1}:2`).join(' ')}`,
    chords: 'A5 A5 A5 C A5 A5 A5 C',
  },
  // The walk home: a slow piano ballad written for this game
  promise: {
    tempo: 158, bar: 6, feel: 'piano', once: true, // the film closes on its last chord
    tune: `G4:3 C5:2 D5:1 E5:4 C5:2 A4:3 C5:2 E5:1 D5:6 G4:3 E5:2 D5:1 B4:3 G5:3 A5:2 G5:1 F5:2 C5:1 D5:3 B4:3
      C5:2 E5:1 A5:3 G5:2 F5:1 C5:3 E5:3 G5:2 E5:1 D5:4 B4:2 C5:6`,
    chords: 'C Am F G C Em F G Am F C G C',
  },
  // Carol of the Bells
  bells: {
    tempo: 176, bar: 3,
    tune: `${'C5:1 B4:.5 C5:.5 A4:1 '.repeat(8)}${'E5:1 D5:.5 E5:.5 C5:1 '.repeat(4)}${'C5:1 B4:.5 C5:.5 A4:1 '.repeat(4)}`,
    chords: 'Am G F E Am G F E Am G F E Am G F E',
  },
  // Joy to the World
  joy: {
    tempo: 104, bar: 2,
    tune: `C6:1 B5:.75 A5:.25 G5:1.5 F5:.5 E5:1 D5:1 C5:1.5 G5:.5 A5:1.5 A5:.5 B5:1.5 B5:.5 C6:1.5 C6:.5
      C6:.5 B5:.5 A5:.5 G5:.5 G5:.75 F5:.25 E5:.5 C6:.5 C6:.5 B5:.5 A5:.5 G5:.5 G5:.75 F5:.25 E5:.5 E5:.5
      E5:.5 E5:.5 E5:.5 E5:.25 F5:.25 G5:1.5 F5:.25 E5:.25 D5:.5 D5:.5 D5:.5 D5:.25 E5:.25 F5:1.5 E5:.25 D5:.25
      C5:.5 C6:1 A5:.5 G5:.75 F5:.25 E5:.5 F5:.5 E5:1 D5:1 C5:2`,
    chords: 'C C G C F G C C C C C C C G G C C G C',
  },
  // O Christmas Tree
  tannenbaum: {
    tempo: 92, bar: 3,
    tune: `r:2.5 G4:.5 C5:.75 C5:.25 C5:1.5 D5:.5 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:1.5 G4:.5
      C5:.75 C5:.25 C5:1.5 D5:.5 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:1.5 G5:.5
      G5:.5 E5:.5 A5:1.5 G5:.5 G5:.5 F5:.5 F5:1.5 F5:.5 F5:.5 D5:.5 G5:1.5 F5:.5 F5:.5 E5:.5 E5:1.5 G4:.5
      C5:.75 C5:.25 C5:1.5 D5:.5 E5:.75 E5:.25 E5:1.5 E5:.5 D5:.5 E5:.5 F5:1 B4:1 D5:1 C5:2`,
    chords: 'C C C G C C C G C C F G C C C G C',
  },
};
const CHORDS = { C: ['C3', 'E4', 'G4'], F: ['F3', 'A4', 'C4'], G: ['G3', 'B3', 'D4'], D: ['D3', 'F#4', 'A4'],
  A5: ['A2', 'E3', 'A3'], A: ['A2', 'E4', 'C#4'], B: ['B2', 'D#4', 'F#4'], E: ['E3', 'G#3', 'B3'], Am: ['A2', 'C4', 'E4'], Bm: ['B2', 'D4', 'F#4'], Em: ['E3', 'G3', 'B3'], 'F#m': ['F#2', 'A3', 'C#4'] };
const ROLLS = { C: ['C3', 'G3', 'C4', 'E4'], Am: ['A2', 'E3', 'A3', 'C4'], F: ['F2', 'C3', 'F3', 'A3'], G: ['G2', 'D3', 'G3', 'B3'], Em: ['E3', 'G3', 'B3', 'E4'] };
const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hertz = (n) => 440 * 2 ** ((STEPS[n[0]] + (n[1] === '#' ? 1 : 0) + (Number(n.at(-1)) - 4) * 12 - 9) / 12);

// Every note of a track as { at, note, length, level }, with times in beats.
export function arrange(name) {
  const { tune, chords, bar, feel } = TRACKS[name], notes = [];
  const add = (at, note, length, level, voice = feel === 'piano' ? 'piano' : 'box') => notes.push({ at, note, length, level, voice });
  let at = 0;
  for (const part of tune.trim().split(/\s+/)) {
    const [note, beats] = part.split(':'), long = Number(beats);
    if (note !== 'r') {
      add(at, note, long, feel === 'bold' ? .8 : 1);
      if (feel === 'bold') add(at, note, long, .5, 'strings');
    }
    at += long;
  }
  const bars = chords.split(' '), last = bars.length - 1;
  bars.forEach((c, i) => {
    const [bass, a, b] = CHORDS[c], t = i * bar;
    if (feel === 'bold') { // a gallop: dum, da-da
      for (let k = 0; k < bar; k++) {
        add(t + k, bass, .5, .5); add(t + k + .5, bass, .25, .28); add(t + k + .75, bass, .25, .28);
        add(t + k, bass, .5, k % 2 ? .35 : .8, 'drum');
      }
      for (const n of [a, b]) add(t, n, bar, .2, 'strings');
    } else if (feel === 'piano') { // the left hand rolls up the chord and back, and lets the last one ring
      const [one, two, three, four] = ROLLS[c];
      (i === last ? [one, two, four] : [one, two, three, four, three, two]).forEach((n, k) => add(t + k, n, i === last ? bar - k : 3, k ? .26 : .43));
    } else {
      add(t, bass, bar, .7);
      for (let k = 1; k < bar; k++) for (const n of [a, b]) add(t + k, n, .8, .22);
    }
  });
  return { notes: notes.sort((x, y) => x.at - y.at), beats: at, bars: bars.length * bar };
}

let ctx, master, musicBus, players, noise, track = null, song = null, songStart = 0, nextNote = 0;

function wake() {
  if (!ctx) {
    const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Ctx) return;
    ctx = new Ctx();
    master = ctx.createGain(); master.gain.value = muted ? 0 : .6; master.connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = .3; musicBus.connect(master);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(schedule, 120);
    begin();
  }
  if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
}
for (const type of ['pointerdown', 'pointerup', 'keydown', 'click']) addEventListener(type, wake, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
});

// A music-box pluck.
function pluck(freq, when, length, level, out) {
  const ctx = out.context, g = ctx.createGain(), end = when + Math.max(.35, length * 1.3);
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(level * .5, when + .008);
  g.gain.exponentialRampToValueAtTime(.0008, end);
  g.connect(out);
  for (const [type, mult, vol] of [['triangle', 1, 1], ['sine', 2, .35], ['sine', 4, .1]]) {
    const o = ctx.createOscillator(), v = ctx.createGain();
    o.type = type; o.frequency.value = freq * mult; v.gain.value = vol;
    o.connect(v).connect(g); o.start(when); o.stop(end + .02);
  }
}

// Bowed strings
function bow(freq, when, length, level, out) {
  const c = out.context, g = c.createGain(), f = c.createBiquadFilter(), rise = .04, end = when + length + .1;
  f.type = 'lowpass'; f.frequency.value = 2200;
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(level * .3, when + rise);
  g.gain.setValueAtTime(level * .3, Math.max(when + rise, when + length * .7));
  g.gain.linearRampToValueAtTime(0, end);
  f.connect(g).connect(out);
  for (const off of [-5, 5]) {
    const o = c.createOscillator();
    o.type = 'sawtooth'; o.frequency.value = freq; o.detune.value = off;
    o.connect(f); o.start(when); o.stop(end + .02);
  }
}
// A piano string: a quick hammer, then a long fade in which the bright part goes first
const waves = new WeakMap();
function piano(freq, when, length, level, out) {
  const c = out.context, g = c.createGain(), f = c.createBiquadFilter(), end = when + Math.max(1.1, length + .9);
  if (!waves.has(c)) waves.set(c, c.createPeriodicWave(new Float32Array(9), new Float32Array([0, 1, .42, .22, .14, .07, .05, .02, .02])));
  f.type = 'lowpass';
  f.frequency.setValueAtTime(Math.min(7000, freq * 4 + 1200), when); f.frequency.exponentialRampToValueAtTime(freq * 1.6 + 200, when + 1.2);
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(level * .26, when + .006);
  g.gain.exponentialRampToValueAtTime(level * .115, when + .25);
  g.gain.exponentialRampToValueAtTime(.0008, end);
  f.connect(g).connect(out);
  for (const off of [-2, 2]) {
    const o = c.createOscillator(); o.setPeriodicWave(waves.get(c)); o.frequency.value = freq; o.detune.value = off;
    o.connect(f); o.start(when); o.stop(end + .02);
  }
}
// The room a piano stands in. Returns where to play into.
function roomy(out) {
  const c = out.context, from = c.createGain(), dry = c.createGain(), wet = c.createGain(), room = c.createConvolver(), echo = c.createBuffer(2, c.sampleRate * 2, c.sampleRate);
  for (let q = 0; q < 2; q++) { const d = echo.getChannelData(q); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / c.sampleRate * 3.6); }
  room.buffer = echo; dry.gain.value = .85; wet.gain.value = .4;
  from.connect(dry).connect(out); from.connect(room).connect(wet).connect(out);
  return from;
}
export const placeFor = (name, out) => (TRACKS[name]?.feel === 'piano' ? roomy(out) : out);
function drum(when, level, out) {
  const c = out.context, o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(140, when); o.frequency.exponentialRampToValueAtTime(52, when + .14);
  g.gain.setValueAtTime(level, when); g.gain.exponentialRampToValueAtTime(.001, when + .24);
  o.connect(g).connect(out); o.start(when); o.stop(when + .26);
}
export function playNote(n, when, beat, out) {
  const long = n.length * beat;
  if (n.voice === 'drum') drum(when, n.level, out);
  else if (n.voice === 'box') pluck(hertz(n.note), when, long, n.level, out);
  else if (n.voice === 'piano') piano(hertz(n.note), when + Math.random() * .012, long, n.level, out); // no hand is exact
  else bow(hertz(n.note), when, long, n.level, out);
}

function begin() {
  if (!ctx) return;
  // Let the old tune die away under the new one.
  const old = musicBus;
  old.gain.setTargetAtTime(0, ctx.currentTime, .12);
  setTimeout(() => old.disconnect(), 1500);
  musicBus = ctx.createGain(); musicBus.gain.value = .3; musicBus.connect(master);
  players = placeFor(track, musicBus);
  song = track ? arrange(track) : null;
  songStart = ctx.currentTime + .25; nextNote = 0;
}

function schedule() {
  if (!song || ctx.state !== 'running') return;
  const beat = 60 / TRACKS[track].tempo;
  for (;;) {
    const n = song.notes[nextNote], when = songStart + n.at * beat;
    if (when > ctx.currentTime + .4) return;
    if (when > ctx.currentTime - .1 && !muted) playNote(n, Math.max(when, ctx.currentTime), beat, players);
    if (++nextNote === song.notes.length) { if (TRACKS[track].once) { song = null; return; } nextNote = 0; songStart += song.beats * beat; }
  }
}

export function music(name) {
  if (name === track) return;
  track = name;
  begin();
}

function tone(type, from, to, length, level, delay = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + length);
  g.gain.setValueAtTime(level, at); g.gain.exponentialRampToValueAtTime(.001, at + length);
  o.connect(g).connect(master); o.start(at); o.stop(at + length + .02);
}
function hiss(freq, length, level, delay = 0) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), at = ctx.currentTime + delay;
  s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8;
  g.gain.setValueAtTime(level, at); g.gain.exponentialRampToValueAtTime(.001, at + length);
  s.connect(f).connect(g).connect(master); s.start(at, Math.random() * .5, length + .05);
}
const chime = (notes, gap, level = .3) => notes.forEach((n, i) => pluck(hertz(n), ctx.currentTime + i * gap, .5, level, master));

const SOUNDS = {
  step: () => hiss(1500 + Math.random() * 700, .07, .07),
  slide: () => { hiss(3200, .55, .12); tone('sine', 900, 320, .5, .06); },
  boing: () => tone('triangle', 170, 420, .22, .25),
  whoosh: () => { hiss(900, .6, .22); tone('sine', 300, 900, .5, .1); },
  click: () => { tone('square', 620, 380, .06, .08); hiss(2500, .04, .12); },
  nope: () => { tone('triangle', 300, 240, .16, .2); tone('triangle', 230, 170, .24, .2, .16); },
  whirr: () => { for (let i = 0; i < 9; i++) tone('square', 180 + (i % 3) * 70, 230 + (i % 3) * 70, .12, .05, i * .14); },
  pop: () => { tone('sine', 240, 900, .12, .35); hiss(1800, .12, .2); },
  door: () => { tone('sawtooth', 120, 190, .4, .04); chime(['C5', 'G5'], .12, .2); },
  throw: () => { hiss(1200, .16, .16); tone('sine', 420, 700, .14, .06); },
  splat: () => { hiss(600, .18, .4); hiss(2600, .1, .15); },
  haha: () => { for (let i = 0; i < 6; i++) tone('triangle', 330 - i * 14, 220 - i * 10, .13, .2, i * .19); },
  tick: () => tone('square', 1100, 700, .03, .06),
  rattle: () => { for (let i = 0; i < 4; i++) hiss(700, .07, .25, i * .09); },
  key: () => chime(['E5', 'G5', 'C6', 'E6'], .08),
  sparkle: () => chime(['G5', 'B5', 'D6', 'G6'], .07, .25),
  magic: () => chime(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], .08),
  // One chime as the light climbs the tree: the higher the light, the higher the note
  rise: (level) => { const n = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6']; chime([n[Math.min(8, Math.round(level * 8))]], 0, .3); },
  firework: () => { tone('sine', 500, 1500, .35, .05); tone('sine', 130, 45, .5, .3, .4); hiss(900, .5, .22, .4); hiss(5200, .7, .07, .55); },
  glass: () => { chime(['E6', 'B6', 'E7'], .05, .2); tone('sine', 2637, 2600, 1.1, .04); },
  swirl: () => { hiss(1100, .9, .12); hiss(2600, 1.1, .08, .15); chime(['G6', 'E6', 'C6'], .12, .1); },
  horn: () => { for (const [f, d] of [[370, 0], [466, 0], [311, .42], [392, .42]]) { tone('sawtooth', f, f * .99, .42, .035, d); tone('triangle', f, f * .99, .5, .1, d); } },
  slam: () => { tone('sine', 150, 38, .5, .5); hiss(300, .3, .4); hiss(2400, .12, .12); },
  thunder: () => { hiss(2600, .16, .2); hiss(240, 1.3, .6, .05); tone('sine', 85, 34, 1.1, .3, .05); },
  roar: () => { for (const f of [92, 97, 139]) tone('sawtooth', f, f * .55, 1.1, .09); hiss(420, 1, .2); },
  zap: () => { tone('sawtooth', 300, 1500, .7, .05); tone('sine', 500, 1900, .7, .1); hiss(3800, .7, .08); },
  // Wheels on the rails. Returns a function that stops it early.
  rumble: (seconds) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), at = ctx.currentTime;
    s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 190;
    g.gain.setValueAtTime(.001, at); g.gain.linearRampToValueAtTime(.4, at + .7); g.gain.setValueAtTime(.4, at + seconds - .6); g.gain.linearRampToValueAtTime(.001, at + seconds);
    s.connect(f).connect(g).connect(master); s.start(at); s.stop(at + seconds);
    const beats = []; // da-dum, da-dum
    for (let b = .5; b < seconds - .5; b += .62) beats.push(setTimeout(() => { if (!muted && ctx.state === 'running') { hiss(420, .08, .16); hiss(340, .08, .13, .13); } }, b * 1000));
    return () => { beats.forEach(clearTimeout); g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, .08); s.stop(ctx.currentTime + .5); };
  },
  fanfare: () => { chime(['C5', 'C5', 'C5', 'E5', 'G5', 'C6'], .13, .4); chime(['C4', 'G4', 'C5'], .39, .35); hiss(5000, 1, .08, .6); },
};
export function sfx(name, arg) {
  if (ctx && ctx.state === 'running' && !muted) return SOUNDS[name](arg);
}

export const isMuted = () => muted;
export function setMuted(on) {
  muted = on;
  try { localStorage.setItem(MUTE, on ? '1' : '0'); } catch { /* not available */ }
  if (ctx) master.gain.setTargetAtTime(on ? 0 : .6, ctx.currentTime, .04);
}
