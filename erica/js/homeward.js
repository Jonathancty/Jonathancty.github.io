// The film before the note: the journey from the opening again, but together.
import { makeFilm, ease, part, mix, bar } from './film.js';
import { HOMEWARD } from './shots.js';
import { makeRide } from './ride.js';
import { drawHome, drawHouse, HOME_WINDOW } from './places.js';
import { drawGirl } from './girl.js';
import { drawPartner, drawCouple } from './partner.js';
import { drawHeart, star } from './art.js';
import { sfx } from './audio.js';

const steps = (...at) => at.map((s) => [s, () => sfx('step')]);
const CUES = [
  [1.3, () => sfx('sparkle')], ...steps(4, 4.5, 5, 5.5, 6, 6.5, 7, 7.4), [7.8, () => sfx('horn')], [7.9, () => sfx('rumble', 7.4)],
  ...steps(15.7, 16.1, 16.5, 16.9, 17.3, 17.7), [17.9, () => sfx('door')], [19.4, () => sfx('magic')],
];

function makeScenes(tools) {
  const { stage, place, sky, moon, snow, ground, pines, title, look } = tools, { bridge, window } = makeRide(tools, true);
  const gold = (ctx, r, a) => { const g = ctx.createRadialGradient(0, 0, r * .05, 0, 0, r); g.addColorStop(0, `rgba(255,200,104,${a})`); g.addColorStop(1, 'rgba(255,200,104,0)'); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); };
  // A pool of lantern light on the snow
  const pool = (ctx, r) => { ctx.save(); ctx.scale(1, .34); gold(ctx, r, .6); ctx.restore(); };
  return {
    // Close to them under the tree she has just lit. words.tree is its picture.
    tree(ctx, w, h, p, u, { tree }) {
      const at = tree.feet - 58 * tree.k, y = h * .66, zoom = mix(1.12, 1.62, ease(p));
      const s = Math.max(zoom * Math.min(w / tree.w, h / tree.h), (h - y) / (tree.r - at), y / (tree.r + at), w / 2 / tree.r);
      ctx.save(); ctx.translate(w / 2, y - at * s); ctx.scale(s, s); ctx.drawImage(tree.canvas, -tree.r, -tree.r, tree.r * 2, tree.r * 2);
      ctx.translate(0, tree.feet); ctx.scale(tree.k, tree.k);
      const near = mix(36, 30, ease(part(p, .05, .4)));
      ctx.translate(near, 0); drawPartner(ctx, { dir: 'left', walk: 0, moving: false, t: stage.t }); ctx.translate(-near * 2, 0);
      drawGirl(ctx, { dir: 'right', walk: 0, moving: false, t: stage.t }); ctx.translate(near, 0);
      const up = part(p, .34, 1);
      if (up > 0) { ctx.globalAlpha = Math.min(1, (1 - up) * 5); place(0, -112 - up * 30, .5 + Math.min(1, up * 5) * .4, () => drawHeart(ctx)); ctx.globalAlpha = 1; }
      ctx.restore(); snow(ctx, w, h);
    },
    // Hand in hand over the hill, with a very big moon, and the tree still shining far behind
    hill(ctx, w, h, p, u) {
      const k = u * .82, top = h * .68, x = mix(w / 2 + 74 * u, w / 2 - 34 * u, p), rise = (at) => top + ((at - w / 2) / (w * .62)) ** 2 * 46 * u;
      sky(ctx, w, h, { y: top + 40 * u, shift: p * 8 }); moon(ctx, w / 2 - 22 * u, top - 112 * u, 104 * u);
      const tx = w / 2 + Math.min(142 * u, w * .4) + p * 12 * u; // the far hill and our tree
      ctx.fillStyle = '#7c87c0'; ctx.beginPath(); ctx.ellipse(tx, top + 46 * u, Math.max(190 * u, w * .4), 74 * u, 0, 0, 7); ctx.fill();
      place(tx, top - 24 * u, u * .62, () => {
        ctx.translate(0, -44); gold(ctx, 130, .75); ctx.translate(0, 44);
        for (const [a, half] of [[0, 36], [-27, 28], [-54, 19]]) { ctx.fillStyle = '#2f7767'; ctx.beginPath(); ctx.moveTo(0, a - 46); ctx.lineTo(half, a); ctx.lineTo(-half, a); ctx.fill(); }
        for (let i = 0; i < 15; i++) { const d = i / 15, side = ((i * .618) % 1 - .5) * 1.5; ctx.globalAlpha = .7 + Math.sin(stage.t * 3 + i * 2) * .3; ctx.fillStyle = ['#ff8a8a', '#ffe08a', '#a9d4ff'][i % 3]; ctx.beginPath(); ctx.arc(side * (6 + d * 30), -88 + d * 82, 3, 0, 7); ctx.fill(); }
        ctx.globalAlpha = 1; star(ctx, 0, -102, 12, '#ffdf6b');
      });
      const white = ctx.createLinearGradient(0, top, 0, h); white.addColorStop(0, '#e6ebfd'); white.addColorStop(1, '#8a96cc');
      ctx.fillStyle = white; ctx.beginPath(); ctx.moveTo(0, h); for (let at = 0; at <= w + 10; at += 10) ctx.lineTo(at, rise(at)); ctx.lineTo(w + 10, h); ctx.fill();
      ctx.fillStyle = 'rgba(92,102,168,.5)'; // two sets of footprints
      for (let i = 2; i < 60; i++) { const at = Math.round((x + 10 * u) / (13 * u)) * 13 * u + i * 13 * u; if (at > w + 10) break; if (at < x + 40 * u) continue; for (const [dy, off] of [[4, 0], [10, 6]]) { ctx.beginPath(); ctx.ellipse(at + off * u, rise(at) + dy * u, 3.6 * u, 1.7 * u, 0, 0, 7); ctx.fill(); } }
      place(x, rise(x) + 6 * u, k, () => { ctx.translate(-46, 0); pool(ctx, 120); ctx.translate(46, 0); drawCouple(ctx, { dir: 'left', walk: p * 34, moving: true, t: stage.t, lantern: true }); });
      snow(ctx, w, h, -16);
    },
    bridge, window,
    // Home. They go in, a window lights up, and that is the end.
    home(ctx, w, h, p, u, words) {
      const walk = part(p, .02, .34), open = ease(part(p, .3, .38)) * (1 - ease(part(p, .47, .54))), lit = ease(part(p, .55, .64)), q = ease(part(p, .5, 1));
      const k = u * 1.3 * mix(mix(.94, 1, walk), 1.16, q), y = h * .66, pan = q * HOME_WINDOW.x * .3 * k, mid = w / 2 - pan;
      sky(ctx, w, h, { y: y + 14 * u }); moon(ctx, w * (w > h ? .84 : .18), h * (w > h ? .26 : .2), 17 * u);
      for (const s of w > h ? [-3, -2, -1, 1, 2, 3] : [-1, 1]) place(mid + s * 168 * k, y - 6 * k, k * .9, () => drawHouse(ctx, s + 44));
      pines(ctx, [[mid - 134 * k, y + 2, k * 1.25], [mid + 138 * k, y + 2, k * 1.5], ...(w > h ? [[mid - 250 * k, y, k], [mid + 246 * k, y, k * 1.2]] : [])], '#22406a');
      ground(ctx, w, h, y - 4, '#dde4fa', '#8793c9');
      place(mid, y, k, () => {
        for (let i = 0; i < 7; i++) { const a = (stage.t * .22 + i / 7) % 1; ctx.globalAlpha = .34 * (1 - a) * Math.min(1, a * 6); ctx.fillStyle = '#dfe5fb'; ctx.beginPath(); ctx.arc(55 + Math.sin(a * 5 + i) * 5 + a * 26, -196 - a * 74, 5 + a * 13, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; // smoke
        drawHome(ctx, { lit, door: open, t: stage.t });
        if (open > 0) { ctx.fillStyle = `rgba(255,214,130,${.55 * open})`; ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(15, 0); ctx.lineTo(62, 78); ctx.lineTo(-62, 78); ctx.fill(); }
        if (lit > 0) for (const x of [-54, HOME_WINDOW.x]) { ctx.save(); ctx.translate(x, -50); gold(ctx, 82, .5 * lit); ctx.translate(0, 72); ctx.scale(1, .4); gold(ctx, 80, .55 * lit); ctx.restore(); }
        // Their footprints up the path, then the two of them
        ctx.fillStyle = 'rgba(100,110,175,.45)'; const on = ease(walk);
        for (let i = 0; i < 13; i++) { const f = i / 13; if (f > on) break; const size = mix(1, .56, f), fy = mix(104, 6, f); for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 30 * size + (i % 2 ? 6 : -6) * size, fy, 4.4 * size, 2.8 * size, 0, 0, 7); ctx.fill(); } }
        const inside = part(p, .37, .46), size = mix(1, .56, on);
        if (inside < 1) { ctx.save(); if (inside > 0) { ctx.beginPath(); ctx.rect(-16, -62, 32, 66); ctx.clip(); } ctx.globalAlpha = 1 - part(inside, .5, 1); ctx.translate(0, mix(104, 5, on) - inside * 3); ctx.scale(size, size); pool(ctx, 110); drawCouple(ctx, { dir: 'up', walk: p * 60, moving: walk < 1 || inside > 0, t: stage.t, gap: mix(62, 34, inside), lantern: true }); ctx.restore(); }
      });
      look(mid + HOME_WINDOW.x * k, y + HOME_WINDOW.y * k);
      snow(ctx, w, h);
      // Over the roof, or beside the house when the phone is sideways
      const wide = w > h * 1.2, over = Math.min(h * .24, y - 240 * k);
      title(ctx, w, wide ? h * .42 : Math.max(bar(h) + 34 * u, over), words.line, part(p, .66, .76), wide ? w * .19 : w / 2);
    },
  };
}

export const makeHomeward = (root) => makeFilm(root, { shots: HOMEWARD, cues: CUES, makeScenes });
