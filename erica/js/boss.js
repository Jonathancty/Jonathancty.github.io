// The film before the last door: the great hall, the locks, the boss, and the challenge. One tap skips it.
import { makeFilm, ease, part, mix, bar } from './film.js';
import { BOSS, startOf } from './shots.js';
import { DOOR_COLOURS } from './art.js';
import { drawGirl } from './girl.js';
import { sfx } from './audio.js';

const cue = (shot, at, ...sound) => [startOf(BOSS, shot) + at, () => sfx(...sound)];
const CUES = [
  ...[.3, .8, 1.3, 1.8, 2.3, 2.8].map((s) => cue('hall', s, 'step')), ...[.5, 1.1, 1.7, 2.3].map((s) => cue('hall', s, 'whoosh')),
  cue('locks', .95, 'key'), cue('locks', 1.5, 'key'), cue('locks', 1.95, 'slam'), cue('locks', 2.1, 'rumble', 1.4),
  cue('rise', .7, 'sparkle'), cue('rise', 1.5, 'thunder'), cue('rise', 2.6, 'thunder'), cue('rise', 2.8, 'roar'),
  cue('versus', .1, 'whoosh'), cue('versus', .75, 'slam'), cue('final', .1, 'magic'), cue('final', .9, 'slam'),
];

const disc = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
function halo(c, x, y, r, colour, alpha) {
  if (alpha <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour); g.addColorStop(1, `${colour}00`);
  c.save(); c.globalAlpha *= alpha; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}

// The boss: a great cloak of shadow with antlers of ice and round shining eyes. Stands at (0, 0), about 165 tall.
// eyes: how brightly they shine, 0 to 1. hurt: 0 to 1, when the light hits him.
export function drawBoss(c, { t, eyes = 1, hurt = 0, rim = '#8f7cff' }) {
  c.save();
  if (hurt > 0) c.translate(Math.sin(t * 70) * 5 * hurt, Math.cos(t * 57) * 2 * hurt);
  c.translate(0, Math.sin(t * 1.8) * 2.5);
  halo(c, 0, -80, 135, rim, .5 + hurt * .5);
  // Antlers
  c.lineCap = c.lineJoin = 'round';
  for (const [colour, wide] of [['#6f8fd6', 7], ['#d9ebff', 3.5]]) {
    c.strokeStyle = colour; c.lineWidth = wide; c.beginPath();
    for (const s of [-1, 1]) {
      c.moveTo(s * 18, -128); c.quadraticCurveTo(s * 30, -146, s * 50, -156); c.lineTo(s * 57, -172);
      c.moveTo(s * 33, -147); c.lineTo(s * 31, -168); c.moveTo(s * 50, -156); c.lineTo(s * 68, -157);
    }
    c.stroke();
  }
  // Cloak, its torn hem drifting
  const g = c.createLinearGradient(0, -145, 0, 0);
  g.addColorStop(0, '#3b3178'); g.addColorStop(.55, '#1f1a4a'); g.addColorStop(1, '#0d0b26');
  c.fillStyle = g; c.beginPath(); c.moveTo(-68, -4);
  c.bezierCurveTo(-74, -62, -58, -92, -38, -104); c.bezierCurveTo(-38, -134, -18, -147, 0, -147);
  c.bezierCurveTo(18, -147, 38, -134, 38, -104); c.bezierCurveTo(58, -92, 74, -62, 68, -4);
  for (let i = 1; i <= 12; i++) c.lineTo(68 - i * 11.33, (i % 2 ? 9 : -7) + Math.sin(t * 3 + i * 1.3) * 3);
  c.closePath(); c.fill();
  c.strokeStyle = rim; c.lineWidth = 2.5; c.stroke();
  c.strokeStyle = 'rgba(150,140,235,.22)'; c.lineWidth = 3; c.beginPath();
  for (const s of [-1, 1]) { c.moveTo(s * 20, -76); c.quadraticCurveTo(s * 30, -40, s * 26, -8); c.moveTo(s * 42, -84); c.quadraticCurveTo(s * 54, -44, s * 48, -10); } c.stroke();
  // Icy shoulders
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    c.fillStyle = i % 2 ? '#a9c8f5' : '#e4f1ff'; c.beginPath();
    c.moveTo(s * (36 + i * 9), -98 + i * 9); c.lineTo(s * (50 + i * 10), -117 + i * 13); c.lineTo(s * (46 + i * 8), -88 + i * 11); c.fill();
  }
  // Big mittens, reaching
  for (const s of [-1, 1]) {
    const x = s * 70, y = -56 + Math.sin(t * 2.2 + s) * 5;
    disc(c, x, y, 14, '#2b2460'); disc(c, x - s * 10, y - 9, 6, '#2b2460');
    c.strokeStyle = rim; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 14, 0, 7); c.stroke();
    c.fillStyle = '#d9ebff'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * 8 - 3, y + 10); c.lineTo(x + i * 9, y + 22); c.lineTo(x + i * 8 + 3, y + 10); c.fill(); }
  }
  // Face: only darkness, two round eyes and a grin
  c.fillStyle = '#05040f'; c.beginPath(); c.ellipse(0, -106, 29, 28, 0, 0, 7); c.fill();
  if (eyes > 0) {
    c.globalAlpha *= eyes;
    halo(c, 0, -110, 46, '#ffcf70', .55);
    c.strokeStyle = '#ffe9a8'; c.lineWidth = 3; c.lineCap = 'round';
    for (const s of [-1, 1]) {
      c.beginPath(); c.arc(s * 12.5, -110, 9, 0, 7); c.stroke();
      if (hurt > .1) { c.beginPath(); c.moveTo(s * 12.5 - 4, -114); c.lineTo(s * 12.5 + 4, -106); c.moveTo(s * 12.5 + 4, -114); c.lineTo(s * 12.5 - 4, -106); c.stroke(); } else {
        disc(c, s * 12.5, -110, 4.2, '#fff6d8');
        c.beginPath(); c.moveTo(s * 5, -121); c.lineTo(s * 21, -127); c.stroke();
      }
    }
    c.beginPath(); c.moveTo(-3.5, -111); c.lineTo(3.5, -111); c.stroke();
    c.lineWidth = 2.6; c.beginPath();
    if (hurt > .1) c.arc(0, -89, 5, 0, 7); else for (let i = 0; i <= 8; i++) c.lineTo(-14 + i * 3.5, -92 + (i % 2 ? 4 : 0) + Math.abs(i - 4) * -.9);
    c.stroke();
  }
  c.restore();
}

function key(c, colour, turn) {
  c.save(); c.rotate(turn); halo(c, 0, 0, 34, colour, .7);
  for (const [stroke, wide] of [['#1a1440', 10], [colour, 6]]) {
    c.strokeStyle = stroke; c.lineWidth = wide; c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.arc(0, -13, 7, 0, 7); c.moveTo(0, -6); c.lineTo(0, 16); c.moveTo(0, 9); c.lineTo(8, 9); c.moveTo(0, 16); c.lineTo(8, 16); c.stroke();
  }
  c.restore();
}

const LOCKS = [-42, 0, 42];
// The great door, 200 wide and 260 tall. locks: a colour for each open lock, or null. open: 0 to 1.
function greatDoor(c, { colour, locks, open, seal, t }) {
  const shape = (x, wide, tall) => { c.beginPath(); c.moveTo(x - wide, 0); c.lineTo(x - wide, -tall + wide); c.arc(x, -tall + wide, wide, Math.PI, 0); c.lineTo(x + wide, 0); c.closePath(); };
  halo(c, 0, -130, 230, colour, .35 + open * .4);
  c.fillStyle = '#4b4680'; shape(0, 116, 280); c.fill(); c.fillStyle = '#6a64a6'; shape(0, 108, 271); c.fill();
  c.save(); shape(0, 98, 260); c.clip();
  const light = c.createLinearGradient(0, -260, 0, 0); light.addColorStop(0, '#120e33'); light.addColorStop(1, colour);
  c.fillStyle = light; c.fillRect(-100, -262, 200, 264); halo(c, 0, -90, 120, '#fff3d6', open);
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * 98, 0); c.scale(1 - open * .72, 1); c.translate(-s * 98, 0);
    c.fillStyle = '#33233f'; c.fillRect(s < 0 ? -98 : 0, -262, 98, 264);
    c.strokeStyle = '#241730'; c.lineWidth = 3; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(s * i * 25, -262); c.lineTo(s * i * 25, 2); } c.stroke();
    c.fillStyle = '#77709f'; for (const y of [-196, -58]) { c.fillRect(s < 0 ? -98 : 0, y, 98, 12); for (let i = 0; i < 4; i++) disc(c, s * (14 + i * 23), y + 6, 3, '#b9b4dd'); }
    c.strokeStyle = '#d9b25a'; c.lineWidth = 5; c.beginPath(); c.arc(s * 24, -88, 9, 0, 7); c.stroke();
    c.restore();
  }
  c.restore();
  if (seal <= 0) return;
  c.save(); c.globalAlpha = seal;
  c.fillStyle = '#5b5590'; c.beginPath(); c.roundRect(-68, -150, 136, 44, 22); c.fill(); c.strokeStyle = '#a7a0dc'; c.lineWidth = 2.5; c.stroke();
  LOCKS.forEach((x, i) => {
    const on = locks[i], waiting = i === 1;
    if (on || waiting) halo(c, x, -128, 30, on ?? colour, waiting ? .5 + Math.sin(t * 5) * .3 : .9);
    disc(c, x, -128, 15, on ?? '#1b1538');
    c.fillStyle = on ? '#fff6e0' : '#6d66a5'; c.beginPath(); c.arc(x, -131, 4.5, 0, 7); c.fill(); c.fillRect(x - 2, -130, 4, 10);
  });
  c.restore();
}

// Lightning: bright at once, then dying away
const flash = (p, ...times) => Math.max(0, ...times.map((at) => (p < at ? 0 : 1 - (p - at) / .09)));

function makeScenes({ stage, place, erica, look }) {
  const rim = (words) => DOOR_COLOURS[words.door ?? 0];
  // Glowing capitals that land with a thump. p: 0 to 1 as they arrive.
  function slam(ctx, w, text, x, y, size, p, fill = '#ffe9b8', glow = '#ff9a3d') {
    if (p <= 0) return;
    ctx.save(); ctx.globalAlpha = Math.min(1, p * 3); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const font = (s) => { ctx.font = `700 ${s}px Fredoka, system-ui, sans-serif`; };
    font(size); const fit = Math.min(1, (Math.min(x, w - x) * 2 - 34) / ctx.measureText(text).width);
    font(size * fit); ctx.translate(x, y); const s = 1 + (1 - ease(p)) * 1.6; ctx.scale(s, s);
    ctx.lineJoin = 'round'; ctx.lineWidth = size * fit * .22; ctx.strokeStyle = '#170f38'; ctx.strokeText(text, 0, 0);
    ctx.shadowColor = glow; ctx.shadowBlur = 24; ctx.fillStyle = fill; ctx.fillText(text, 0, 0); ctx.restore();
  }
  function motes(ctx, w, h, colour, n = 26) {
    ctx.fillStyle = colour;
    for (let i = 0; i < n; i++) {
      const x = (i * .618 % 1) * w + Math.sin(stage.t + i) * 14, y = h - ((i * .754 % 1) * h + stage.t * (14 + i % 5 * 9)) % h;
      ctx.globalAlpha = .25 + .5 * Math.abs(Math.sin(stage.t * 2 + i)); ctx.beginPath(); ctx.arc(x, y, 1 + i % 3 * .8, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // The throne room, with a tall window behind him
  function lair(ctx, w, h, floor, u, bright, colour) {
    const g = ctx.createLinearGradient(0, 0, 0, floor); g.addColorStop(0, '#0b0826'); g.addColorStop(1, '#2a2159');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, floor);
    for (const [x, s] of [[-150, .8], [0, 1.25], [150, .8]]) place(w / 2 + x * Math.max(u, w / 520), floor - 70 * u, u * s, () => {
      ctx.fillStyle = '#3f367c'; ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(-46, -150); ctx.quadraticCurveTo(-46, -215, 0, -250); ctx.quadraticCurveTo(46, -215, 46, -150); ctx.lineTo(46, 0); ctx.fill();
      ctx.fillStyle = bright > .02 ? `rgb(${40 + bright * 190},${50 + bright * 190},${120 + bright * 130})` : '#28326f';
      ctx.beginPath(); ctx.moveTo(-38, -6); ctx.lineTo(-38, -150); ctx.quadraticCurveTo(-38, -206, 0, -238); ctx.quadraticCurveTo(38, -206, 38, -150); ctx.lineTo(38, -6); ctx.fill();
      ctx.strokeStyle = '#1a1442'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -238); ctx.lineTo(0, -6); for (const y of [-150, -80]) { ctx.moveTo(-38, y); ctx.lineTo(38, y); } ctx.stroke();
    });
    const f = ctx.createLinearGradient(0, floor, 0, h); f.addColorStop(0, '#352b6b'); f.addColorStop(1, '#100c2c'); ctx.fillStyle = f; ctx.fillRect(0, floor, w, h - floor);
    halo(ctx, w / 2, floor, 260 * u, colour, .35);
  }
  const fog = (ctx, w, h, y, u) => { for (let i = 0; i < 9; i++) halo(ctx, ((i * .23 + stage.t * .025 * (i % 2 ? 1 : -1)) % 1.2 + 1.2) % 1.2 * w - w * .1, y + (i % 3) * 22 * u, (95 + i % 4 * 24) * u, '#8d86d8', .24); };

  return {
    // Down the great hall, the torches lighting one by one
    hall(ctx, w, h, p, u, words) {
      const push = mix(1, 1.22, ease(p)), eye = h * .47, across = Math.max(u, w / 560), colour = rim(words);
      const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#08061d'); g.addColorStop(.5, '#231b4e'); g.addColorStop(1, '#120d30'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const at = (d) => push / (1 + d * .5), low = (s) => eye + 235 * s * u;
      const end = at(4.4), base = low(end);
      const f = ctx.createLinearGradient(0, base, 0, h); f.addColorStop(0, '#3b3170'); f.addColorStop(1, '#17113a'); ctx.fillStyle = f; ctx.fillRect(0, base, w, h);
      const near = Math.max(1.6, (h - eye) / (235 * u)); // where the carpet leaves the picture
      ctx.fillStyle = '#8f2a3c'; ctx.beginPath(); ctx.moveTo(w / 2 - 66 * end * u, base); ctx.lineTo(w / 2 + 66 * end * u, base); ctx.lineTo(w / 2 + 66 * near * u, low(near)); ctx.lineTo(w / 2 - 66 * near * u, low(near)); ctx.fill();
      ctx.strokeStyle = '#d9a64a'; ctx.lineWidth = 3 * u; ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(w / 2 + s * 58 * end * u, base); ctx.lineTo(w / 2 + s * 58 * near * u, low(near)); } ctx.stroke();
      place(w / 2, base, end * u * 1.5, () => greatDoor(ctx, { colour, locks: [], open: 0, seal: 1, t: stage.t }));
      for (let d = 4; d >= 0; d--) {
        const s = at(d), y = low(s), lit = part(p, .06 + d * .16, .14 + d * .16); // the far ones last
        for (const side of [-1, 1]) place(w / 2 + side * 168 * s * across, y, s * u, () => {
          ctx.fillStyle = '#4a4186'; ctx.fillRect(-19, -520, 38, 520); ctx.fillStyle = '#5f55a3'; ctx.fillRect(side < 0 ? 5 : -19, -520, 14, 520);
          ctx.fillStyle = '#6d64b4'; ctx.fillRect(-26, -16, 52, 16); ctx.fillRect(-23, -26, 46, 10);
          const x = -side * 20; ctx.fillStyle = '#2a2047'; ctx.fillRect(x - 4, -150, 8, 30);
          if (lit > 0) {
            halo(ctx, x, -160, 105, '#ffb14a', lit * .8);
            const lick = Math.sin(stage.t * 13 + d * 2 + side) * 3;
            for (const [r, fill] of [[11, '#ff8a2e'], [6.5, '#ffe08a']]) { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x - r * lit, -152); ctx.quadraticCurveTo(x - r * lit, -164, x + lick, -152 - r * 2.7 * lit); ctx.quadraticCurveTo(x + r * lit, -164, x + r * lit, -152); ctx.arc(x, -152, r * lit, 0, Math.PI); ctx.fill(); }
          }
        });
      }
      const s = mix(1.02, .74, ease(p));
      erica(ctx, w / 2, Math.min(low(s), h - bar(h) - 12), s * u * .95, { dir: 'up', moving: true, walk: p * 32 });
      motes(ctx, w, h, '#ffcf8a', 18);
    },
    // Her two keys fly to their locks. The one in the middle is still missing.
    locks(ctx, w, h, p, u, words) {
      const colour = rim(words), others = DOOR_COLOURS.filter((_, i) => i !== (words.door ?? 0)), k = u * mix(1.32, 1.5, ease(p)), y = h * .8;
      const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b0826'); g.addColorStop(1, '#2c2359'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(130,120,205,.2)'; ctx.lineWidth = 2; ctx.beginPath();
      for (let r = 0; r * 34 * u < y; r++) { ctx.moveTo(0, y - r * 34 * u); ctx.lineTo(w, y - r * 34 * u); for (let x = (r % 2) * 38 * u; x < w; x += 76 * u) { ctx.moveTo(x, y - r * 34 * u); ctx.lineTo(x, y - (r + 1) * 34 * u); } } ctx.stroke();
      ctx.fillStyle = '#1a1440'; ctx.fillRect(0, y, w, h - y);
      const fly = [part(p, .06, .28), part(p, .22, .44)], open = ease(part(p, .62, 1)), shake = part(p, .56, .6) * (1 - part(p, .72, .8)) * 3 * u;
      place(w / 2 + Math.sin(stage.t * 60) * shake, y, k, () => greatDoor(ctx, { colour, locks: [fly[0] === 1 ? others[0] : null, null, fly[1] === 1 ? others[1] : null], open, seal: 1 - part(p, .58, .66), t: stage.t }));
      if (open > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = open * .4; ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(w / 2 - 60 * open * k, y); ctx.lineTo(w / 2 + 60 * open * k, y); ctx.lineTo(w / 2 + 170 * k, h); ctx.lineTo(w / 2 - 170 * k, h); ctx.fill(); ctx.restore(); }
      const ey = h - bar(h) - 14 * u;
      erica(ctx, w / 2, ey, u * .95, { dir: 'up' });
      fly.forEach((f, i) => {
        if (f <= 0 || p > .58) return;
        const q = ease(f), tx = w / 2 + LOCKS[i * 2] * k, ty = y - 128 * k;
        place(mix(w / 2, tx, q) + Math.sin(q * Math.PI) * (i ? 90 : -90) * u, mix(ey - 60 * u, ty, q), k * mix(1.1, .72, q), () => key(ctx, others[i], (1 - q) * 7 + part(p, .3 + i * .16, .38 + i * .16) * 1.57));
      });
      look(w / 2, y - 90 * k); motes(ctx, w, h, '#cfc6ff', 16);
    },
    // Two eyes in the dark. Then the lightning shows how big he is.
    rise(ctx, w, h, p, u, words) {
      const bolt = flash(p, .34, .42, .59, .65), y = h * .74, up = ease(part(p, .3, .62)), colour = rim(words);
      ctx.translate(Math.sin(stage.t * 50) * bolt * 5 * u, 0);
      lair(ctx, w, h, y, u, bolt, colour);
      const k = Math.min(u * 2.15, (y - bar(h) + 8 * u) / 180) * mix(.72, 1, up);
      const seen = Math.max(bolt, part(p, .56, .8));
      ctx.save(); ctx.fillStyle = `rgba(5,4,18,${.86 * (1 - seen)})`; ctx.fillRect(-20, 0, w + 40, h); ctx.restore();
      ctx.save(); ctx.globalAlpha = Math.max(.12, seen); place(w / 2, y + mix(40, 14, up) * u, k, () => drawBoss(ctx, { t: stage.t, eyes: 0, rim: colour })); ctx.restore();
      const open = part(p, .12, .2), eyes = open * (Math.abs(p - .265) < .012 ? .1 : 1); // one slow blink
      if (eyes > 0) { // the same face, but shining through the dark
        ctx.save(); ctx.beginPath(); ctx.ellipse(w / 2, y + mix(40, 14, up) * u - 106 * k, 31 * k, 31 * k, 0, 0, 7); ctx.clip();
        ctx.globalAlpha = eyes; place(w / 2, y + mix(40, 14, up) * u, k, () => drawBoss(ctx, { t: stage.t, eyes: 1, rim: colour })); ctx.restore();
      }
      fog(ctx, w, h, y + 26 * u, u);
      erica(ctx, w / 2, h - bar(h) - 14 * u, u * .82, { dir: 'up' });
      if (bolt > 0) { ctx.globalAlpha = bolt * .3; ctx.fillStyle = '#e8ecff'; ctx.fillRect(-20, 0, w + 40, h); ctx.globalAlpha = 1; }
    },
    // Face to face, like the start of a fight in an arcade game
    versus(ctx, w, h, p, u, words) {
      const tall = h > w, come = 1 - (1 - part(p, 0, .2)) ** 3, colour = rim(words), slide = (1 - come) * w;
      const cut = tall ? [[0, h * .58], [w, h * .42]] : [[w * .42, h], [w * .58, 0]];
      const panel = (mine) => { ctx.beginPath(); cut.forEach(([x, y]) => ctx.lineTo(x, y)); if (tall) { ctx.lineTo(w, mine ? h : 0); ctx.lineTo(0, mine ? h : 0); } else { ctx.lineTo(mine ? 0 : w, 0); ctx.lineTo(mine ? 0 : w, h); } ctx.closePath(); };
      ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, w, h);
      const side = (mine, from, to, paint) => {
        ctx.save(); ctx.translate(mine ? -slide : slide, 0); panel(mine); ctx.clip();
        const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, from); g.addColorStop(1, to); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,255,255,.07)'; for (let i = -4; i < 16; i++) { const x = ((i * 70 + stage.t * (mine ? 190 : -190)) % 1120 + 1120) % 1120 * (w / 700) - w * .3; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 26, 0); ctx.lineTo(x - 90, h); ctx.lineTo(x - 116, h); ctx.fill(); }
        paint(); ctx.restore();
      };
      const deep = bar(h), hero = tall ? [w * .32, h - deep - 50 * u] : [w * .24, h - deep - 30 * u], foe = tall ? [w * .63, h * .435] : [w * .76, h - deep - 24 * u];
      const size = tall ? Math.min(u * 1.62, (h * .435 - deep - 26 * u) / 178) : u * 1.75;
      side(false, '#241a5c', '#5a2f86', () => { place(foe[0], foe[1], size, () => drawBoss(ctx, { t: stage.t, rim: colour })); });
      side(true, '#c4404b', '#f0a944', () => { halo(ctx, hero[0], hero[1] - 60 * u, 190 * u, '#fff3c4', .7); place(hero[0], hero[1], u * 2.05, () => drawGirl(ctx, { dir: 'right', walk: 0, moving: false, t: stage.t, lantern: true })); });
      if (come === 1) {
        ctx.strokeStyle = '#fff6d0'; ctx.shadowColor = '#ffd25e'; ctx.shadowBlur = 18; ctx.lineWidth = 6 * u; ctx.lineJoin = 'miter'; ctx.beginPath();
        for (let i = 0; i <= 14; i++) { const q = i / 14, j = i % 14 === 0 ? 0 : (i % 2 ? 1 : -1) * (7 + Math.sin(stage.t * 31 + i * 5) * 5) * u; ctx.lineTo(mix(cut[0][0], cut[1][0], q) + (tall ? 0 : j), mix(cut[0][1], cut[1][1], q) + (tall ? j : 0)); }
        ctx.stroke(); ctx.shadowBlur = 0;
      }
      // Names and strength
      const show = part(p, .3, .4), full = ease(part(p, .38, .68)), long = Math.min(150 * u, w * .4);
      const plate = (x, y, name, fill, left) => {
        ctx.save(); ctx.globalAlpha = show; ctx.textAlign = left ? 'left' : 'right'; ctx.textBaseline = 'alphabetic'; ctx.font = `700 ${19 * Math.max(u, .8)}px Fredoka, system-ui, sans-serif`;
        ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#170f38'; ctx.strokeText(name, x, y - 7); ctx.fillStyle = '#fff'; ctx.fillText(name, x, y - 7);
        const sx = left ? x : x - long; ctx.fillStyle = '#170f38'; ctx.beginPath(); ctx.roundRect(sx - 3, y - 3, long + 6, 17, 8); ctx.fill();
        ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(left ? sx : sx + long * (1 - full), y, long * full, 11, 5); ctx.fill(); ctx.restore();
      };
      plate(w - 18, tall ? h * .4 - 26 * u : deep + 42 * Math.max(u, .8), 'FINAL BOSS', '#b58cff', false);
      plate(18, tall ? h - deep - 26 : deep + 42 * Math.max(u, .8), 'YOU', '#7fe08d', true);
      slam(ctx, w, 'VS', w / 2, h / 2, 92 * u, part(p, .22, .32));
      look(w / 2, h / 2);
    },
    // She lifts her light against him
    final(ctx, w, h, p, u, words) {
      const y = h * .7, colour = rim(words), glow = ease(part(p, 0, .45)), wide = w > h * 1.2, k = Math.min(u * 2.1, (y - bar(h) - 6 * u) / 180) * mix(.94, 1, p);
      lair(ctx, w, h, y, u, .1, colour);
      place(w / 2, y, k, () => drawBoss(ctx, { t: stage.t, rim: colour }));
      fog(ctx, w, h, y + 16 * u, u);
      const ex = w / 2, ey = h - bar(h) - 14 * u;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(ex, ey - 40 * u); ctx.rotate(stage.t * .12);
      for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.globalAlpha = glow * .13; ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-34 * u, -h * .8); ctx.lineTo(34 * u, -h * .8); ctx.fill(); }
      ctx.restore();
      halo(ctx, ex, ey - 40 * u, 200 * u, '#ffe2a0', glow * .85);
      erica(ctx, ex, ey, u * 1.12, { dir: 'up' });
      motes(ctx, w, h, '#ffe2a0');
      const land = part(p, .28, .38), ty = Math.max(bar(h) + 44 * u, h * .19);
      slam(ctx, w, 'The Final Question', wide ? w * .2 : w / 2, wide ? h / 2 : ty, 36 * Math.max(u, .75), land); // beside him on a sideways phone
      look(ex, ey - 45 * u);
    },
  };
}

export const makeBoss = (root) => makeFilm(root, { shots: BOSS, cues: CUES, makeScenes });
