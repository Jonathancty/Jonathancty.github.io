// The film before the note: they walk home together, past the places they know.
import { makeFilm, ease, part, mix, bar } from './film.js';
import { HOMEWARD, startOf } from './shots.js';
import { drawHome, drawHouse, drawCity, drawGate, HOME_WINDOW } from './places.js';
import { drawMinster, drawTimber, drawTownHall, drawStall, drawBandstand, drawPoplars, drawBareTree, drawDeer, drawSwans, drawFarTree, drawString } from './towns.js';
import { drawGirl } from './girl.js';
import { drawPartner, drawCouple } from './partner.js';
import { drawHeart } from './art.js';
import { quality } from './quality.js';
import { sfx } from './audio.js';

// Sounds, each timed from the start of its shot
const cue = (shot, at, ...sound) => [startOf(HOMEWARD, shot) + at, () => sfx(...sound)];
const steps = (shot, from, to) => Array.from({ length: Math.floor((to - from) / .45) + 1 }, (_, i) => cue(shot, from + i * .45, 'step'));
const CUES = [
  cue('tree', 1, 'sparkle'), ...steps('gate', .3, 3), ...steps('forest', .2, 3.5), ...steps('minster', .2, 3.9), ...steps('square', .2, 3.9), ...steps('river', .2, 4.5),
  ...steps('home', .2, 2), cue('home', 2.3, 'door'), cue('home', 3.8, 'magic'),
].sort((a, b) => a[0] - b[0]);
const PRINT = 'rgba(92,102,168,.45)';

// Where a curve through three points is, s from 0 to 1
const bend = (a, b, c, s) => (1 - s) ** 2 * a + 2 * s * (1 - s) * b + s * s * c;

function makeScenes(tools) {
  const { stage, place, still, sky, moon, snow, ground, pines, title, caption, look, light, kept } = tools;
  const gold = (ctx, r, a) => { const g = ctx.createRadialGradient(0, 0, r * .05, 0, 0, r); g.addColorStop(0, `rgba(255,200,104,${a})`); g.addColorStop(1, 'rgba(255,200,104,0)'); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); };
  // A pool of lantern light on the snow
  const pool = (ctx, r) => { ctx.save(); ctx.scale(1, .34); gold(ctx, r, .6); ctx.restore(); };
  // The two of them with the lantern, hand in hand
  const couple = (ctx, x, y, k, dir, walk) => place(x, y, k, () => {
    const at = dir === 'left' ? -46 : 0;
    ctx.translate(at, 0); pool(ctx, 125); ctx.translate(-at, 0);
    drawCouple(ctx, { dir, walk, moving: true, t: stage.t, lantern: true });
  });
  // The two of them in the light layer, and where her lantern hangs
  const pair = (x, y, k, dir, walk, how) => light.person(x, y, k, (c) => drawCouple(c, { dir, walk, moving: true, t: stage.t, gap: how?.gap, lantern: dir === 'left' }), how);
  const lamp = (x, y, k, dir, power = .8) => [x + { left: -56, down: -56, up: -6 }[dir] * k, y - 6 * k, power];
  // Two footprints side by side
  const prints = (ctx, x, y, k) => { for (const [dx, dy] of [[0, 0], [7, 6]]) { ctx.beginPath(); ctx.ellipse(x + dx * k, y + dy * k, 4.4 * k, 2.1 * k, 0, 0, 7); ctx.fill(); } };
  const told = (p) => Math.min(part(p, .08, .2), 1 - part(p, .86, .96)); // how clearly a place name shows
  // The largest size, up to this one, at which something this tall fits under the bar
  const fit = (size, h, y, tall) => Math.min(size, (y - bar(h) - 8) / tall);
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
      ctx.restore();
      if (light.on) {
        const K = s * tree.k, fy = y + (tree.feet - at) * s, still = { walk: 0, moving: false, t: stage.t };
        light.shot({ hy: fy - 26 * K, k: K, size: K, moon: [w * .5, -h * .3], lamp: [w / 2, fy - 104 * K, .8], beam: [w / 2, h * .2], bump: .3, ray: .3, mist: .15, tint: [.4, .3, .3], skin: [.9, .84, .9], rim: .35 });
        light.snow((c) => c.rect(0, fy - 12 * K, w, h));
        light.person(w / 2 + near * K, fy, K, (c) => drawPartner(c, { dir: 'left', ...still }), { lean: -.15, long: .45, reach: 62 });
        light.person(w / 2 - near * K, fy, K, (c) => drawGirl(c, { dir: 'right', ...still }), { lean: .15, long: .45, reach: 62 });
      }
      snow(ctx, w, h);
    },
    // Out through the maze gate, with the tree still shining behind the hedge
    gate(ctx, w, h, p, u) {
      const y = h * .5, q = ease(p), k = u * 1.35 * mix(1.08, 1, q), far = Math.max(300, w / 2 / k), wide = w > h * 1.2;
      sky(ctx, w, h, { y }); moon(ctx, w * .22, h * .2, 18 * u);
      pines(ctx, (wide ? [-6, -5, -4, -3, -2, 3, 4, 5, 6] : [-3, -2, -1, 3]).map((i) => [w / 2 + i * 66 * k, y, k * (1.15 + Math.abs(i % 2) * .3)]), '#203b63');
      place(w / 2 + 82 * k, y - 36 * k, k * 1.1, () => { ctx.translate(0, -50); gold(ctx, 170, .7); ctx.translate(0, 50); drawFarTree(ctx, stage.t); });
      ground(ctx, w, h, y - 2, '#d9e1fa', '#8793c9');
      const path = ctx.createLinearGradient(0, y, 0, h); path.addColorStop(0, 'rgba(255,222,150,.75)'); path.addColorStop(1, 'rgba(255,246,225,.1)');
      ctx.fillStyle = path; ctx.beginPath(); ctx.moveTo(w / 2 - 26 * k, y + 8 * k); ctx.lineTo(w / 2 + 26 * k, y + 8 * k); ctx.lineTo(w / 2 + 150 * k, h); ctx.lineTo(w / 2 - 150 * k, h); ctx.fill();
      place(w / 2, y + 8 * k, k, () => drawGate(ctx, far, stage.t));
      const from = y + 14 * k, to = h - bar(h) - 40 * u, size = (f) => mix(.42, wide ? 1.1 : 1.4, f) * u;
      ctx.fillStyle = PRINT;
      for (let i = 0; i < 12 && i / 12 < q; i++) for (const side of [-1, 1]) prints(ctx, w / 2 + (side * 30 + (i % 2 ? 5 : -9)) * size(i / 12), mix(from, to, i / 12), size(i / 12) * .8);
      couple(ctx, w / 2, mix(from, to, q), size(q), 'down', p * 30);
      if (light.on) {
        const fy = mix(from, to, q), S = size(q);
        light.shot({ hy: y, k, size: S, moon: [w * .22, h * .2], lamp: lamp(w / 2, fy, S, 'down'), door: [w / 2, y + 2 * k, .3], ray: .5, mist: .35, dark: .95 });
        light.snow((c) => c.rect(0, y, w, h)); light.hedges(w / 2, y + 8 * k, k, far); pair(w / 2, fy, S, 'down', p * 30, { long: .7 });
        light.sparks(ctx, w / 2 - 56 * S, fy, S);
      }
      snow(ctx, w, h);
    },
    // Through the trees, past a very big moon. A deer watches them go by
    forest(ctx, w, h, p, u) {
      const y = h * .7, run = p * 120 * u;
      const row = (gap, speed, size, lift, fill) => {
        const step = gap * u, n = Math.ceil(w / step) + 3;
        pines(ctx, Array.from({ length: n }, (_, i) => [(i * step + run * speed) % (n * step) - step * 1.4, y + lift * u, size * u * (.85 + (i * .618 % 1) * .4)]), fill);
      };
      sky(ctx, w, h, { y: y + 20 * u, mid: '#26366f', low: '#6f74ac', shift: run * .1 }); moon(ctx, w * .46, y - 190 * u, 98 * u);
      row(58, .25, 1.25, 2, '#37507f'); ground(ctx, w, h, y, '#c3cdf0', '#8793c9');
      row(112, .55, 2, 14, '#28446f');
      place(w * .2 + run * .55, y + 24 * u, u * .95, () => drawDeer(ctx, stage.t));
      ground(ctx, w, h, y + 22 * u, '#e3e9fc', '#8a96cc');
      const x = mix(w / 2 + 44 * u, w / 2, p), fy = y + (w > h * 1.2 ? 48 : 70) * u;
      ctx.fillStyle = PRINT;
      for (let at = x + 44 * u + (run * 1.05) % (17 * u); at < w + 10; at += 17 * u) { prints(ctx, at, fy - 3 * u, u * .8); prints(ctx, at + 8 * u, fy + 5 * u, u * .8); }
      couple(ctx, x, fy, u * 1.05, 'left', p * 32);
      if (light.on) {
        light.shot({ hy: y, k: u, size: u * 1.05, moon: [w * .46, y - 190 * u], moonR: 100, lamp: lamp(x, fy, u * 1.05, 'left'), ray: .5, mist: .75, tint: [.24, .28, .52] });
        light.snow((c) => c.rect(0, y, w, h));
        const step = 112 * u, n = Math.ceil(w / step) + 3; // long shadows of the nearer trees
        for (let i = 0; i < n; i++) { const tx = (i * step + run * .55) % (n * step) - step * 1.4, s = 2 * u * (.85 + (i * .618 % 1) * .4); light.shade(.75, (c) => { c.moveTo(tx - 26 * s, y + 18 * u); c.lineTo(tx + 26 * s, y + 18 * u); c.lineTo(tx + (tx - w * .46) * .35, y + 18 * u + 74 * s); }); }
        light.cast(w * .2 + run * .55, y + 24 * u, u * .95, (c) => drawDeer(c, stage.t), { lean: 0, long: .7 });
        pair(x, fy, u * 1.05, 'left', p * 32, { lean: .1 }); light.sparks(ctx, x - 56 * u, fy, u);
      }
      ctx.fillStyle = '#ffe39a'; // little lights in the air
      for (let i = 0; i < 16; i++) { const a = i * .618 % 1, b = i * .414 % 1; ctx.globalAlpha = .3 + .6 * Math.abs(Math.sin(stage.t * 1.5 + i * 2)); ctx.beginPath(); ctx.arc((a * w + run * .8) % w, y - (b * 130 - 30) * u + Math.sin(stage.t + i) * 7, 1.8 * u, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      pines(ctx, [[-60 * u + run, h * 1.02, u * 3.2], [w * .92 + run, h * 1.05, u * 3.8]], '#14264a');
      snow(ctx, w, h, 10);
    },
    // First stop: a crooked old street, and the great minster at the end of it
    minster(ctx, w, h, p, u, { stops }) {
      const y = h * .6, zoom = mix(1, 1.07, ease(p)), k = fit(u * 1.22, h, y, 262 * 1.07) * zoom, wide = w > h * 1.2, s = u * zoom;
      sky(ctx, w, h, { y: y + 20, mid: '#2a3872' });
      place(w / 2, y, k, () => { ctx.translate(0, -90); gold(ctx, 260, .5); ctx.translate(0, 90); still(ctx, 'minster', k / zoom * 1.07, [-112, -266, 224, 272], drawMinster); });
      ground(ctx, w, h, y - 2, '#dfe5f8', '#8a95ca');
      const way = ctx.createLinearGradient(0, y, 0, h); way.addColorStop(0, 'rgba(255,214,140,.7)'); way.addColorStop(1, 'rgba(255,230,190,.12)');
      ctx.fillStyle = way; ctx.beginPath(); ctx.moveTo(w / 2 - 40 * k, y); ctx.lineTo(w / 2 + 40 * k, y); ctx.lineTo(w / 2 + 190 * k, h); ctx.lineTo(w / 2 - 190 * k, h); ctx.fill();
      // Houses line the street, larger as they come nearer
      for (const [dx, dy, size, n] of wide ? [[225, 10, 1, 2], [300, 22, 1.2, 3], [400, 44, 1.5, 1], [530, 50, 1.6, 2]] : [[158, 8, .86, 2], [196, 52, 1.5, 1]]) for (const side of [-1, 1]) {
        place(w / 2 + side * dx * s, y + dy * s, size * s, () => still(ctx, `timber${n}${side}${size}`, size * u * 1.07, [-72, -192, 144, 200], (c) => drawTimber(c, 50 + n * 2 + side, 78, -side)));
      }
      const edge = (wide ? 250 : 138) * s;
      for (const [a, b] of wide ? [[-110, -100]] : [[-128, -118], [-84, -84], [-168, -178]]) drawString(ctx, [w / 2 - edge, y + a * s], [w / 2 + edge, y + b * s], 22 * s, stage.t, 2.6 * u);
      const from = h - bar(h) - 34 * u, to = y + (wide ? 34 : 50) * s, size = (f) => mix(wide ? 1 : 1.18, .74, f) * u;
      ctx.fillStyle = PRINT;
      for (let i = 0; i < 10 && i / 10 < p; i++) for (const side of [-1, 1]) prints(ctx, w / 2 + (side * 30 + (i % 2 ? 5 : -9)) * size(i / 10), mix(from, to, i / 10), size(i / 10) * .75);
      couple(ctx, w / 2, mix(from, to, p), size(p), 'up', p * 36);
      if (light.on) {
        const fy = mix(from, to, p), S = size(p);
        light.shot({ kind: 'stone', hy: y, k, size: S, moon: [w * .3, h * .02], lamp: lamp(w / 2, fy, S, 'up'), door: [w / 2, y + 6 * k, .35], beam: [w / 2, y - 120 * k], ray: .35, mist: .4 });
        light.snow((c) => c.rect(0, y, w, h)); light.building(kept('minster'), [w / 2 - 112 * k, y - 266 * k, 224 * k, 272 * k]);
        for (const [dx, dy, size, n] of wide ? [[225, 10, 1, 2], [300, 22, 1.2, 3], [400, 44, 1.5, 1], [530, 50, 1.6, 2]] : [[158, 8, .86, 2], [196, 52, 1.5, 1]]) for (const side of [-1, 1]) {
          const z = size * s, hx = w / 2 + side * dx * s, hy = y + dy * s;
          light.shade(.7, (c) => c.ellipse(hx - side * 20 * z, hy + 2 * z, 58 * z, 12 * z, 0, 0, 7)); light.building(kept(`timber${n}${side}${size}`), [hx - 72 * z, hy - 192 * z, 144 * z, 200 * z], false);
        }
        pair(w / 2, fy, S, 'up', p * 36, { lean: .4, long: .7 }); light.sparks(ctx, w / 2 - 6 * S, fy, S);
      }
      snow(ctx, w, h); caption(ctx, h, u, stops?.[0], told(p));
    },
    // Second stop: the market in front of the town hall
    square(ctx, w, h, p, u, { stops }) {
      const y = h * .56, k = fit(u * 1.12, h, y, 330), slide = mix(-16, 16, p) * u, wide = w > h * 1.2;
      sky(ctx, w, h, { y: y + 20, low: '#a9739a' });
      for (let i = 0, x = -30 * u; x < w + 30 * u; i++, x += 54 * u) { // roofs and windows behind
        const tall = (62 + (i * .618 % 1) * 66) * u; ctx.fillStyle = '#313c72'; ctx.fillRect(x + slide * .2, y - tall, 48 * u, tall + 5); ctx.fillStyle = '#e9edfb'; ctx.fillRect(x + slide * .2, y - tall, 48 * u, 2 * u);
        ctx.fillStyle = '#e2b877'; for (let j = 0; j < 12; j++) if ((j * 7 + i * 3) % 5 < 2) ctx.fillRect(x + slide * .2 + (7 + j % 4 * 10) * u, y - tall + (10 + Math.floor(j / 4) * 15) * u, 4 * u, 6 * u);
      }
      place(w / 2 + slide * .5, y, k, () => { ctx.translate(0, -110); gold(ctx, 250, .42); ctx.translate(0, 110); still(ctx, 'townhall', k, [-160, -330, 320, 338], drawTownHall); });
      ground(ctx, w, h, y + 3 * k, '#dfe5f8', '#8a95ca');
      for (const [dx, n] of wide ? [[-470, 2], [-340, 1], [-215, 5], [215, 3], [340, 4], [470, 1]] : [[-142, 1], [140, 3]]) place(w / 2 + dx * u + slide, y + 52 * u, 1.15 * u, () => { ctx.translate(0, -20); gold(ctx, 90, .35); ctx.translate(0, 20); drawStall(ctx, n, stage.t); });
      const far = w / 2 + 20 * u;
      for (const [a, b, sag] of [[-150, -96, 34], [-100, -150, 30]]) drawString(ctx, [w / 2 - far, y + a * u], [w / 2 + far, y + b * u], sag * u, stage.t, 3 * u);
      const x = mix(w / 2 + 88 * u, w / 2 - 30 * u, p), fy = Math.min(y + 138 * u, h - bar(h) - 16 * u);
      ctx.fillStyle = PRINT;
      for (let at = w + 10; at > x + 46 * u; at -= 17 * u) { prints(ctx, at, fy - 2 * u, u * .85); prints(ctx, at + 8 * u, fy + 6 * u, u * .85); }
      couple(ctx, x, fy, u * 1.12, 'left', p * 38);
      if (light.on) {
        light.shot({ kind: 'stone', hy: y + 3 * k, wl: y, k, size: u * 1.12, moon: [w * .3, h * .02], moonC: [1.05, .97, 1.1], lamp: lamp(x, fy, u * 1.12, 'left'), door: [w / 2 + slide * .5, y + 14 * k, .4], beam: [w / 2, y - 200 * k], ray: .35, mist: .35, tint: [.42, .28, .42], skin: [.84, .78, .95] });
        light.snow((c) => c.rect(0, y + 3 * k, w, h)); light.building(kept('townhall'), [w / 2 + slide * .5 - 160 * k, y - 330 * k, 320 * k, 338 * k]);
        for (const [dx, n] of wide ? [[-470, 2], [-340, 1], [-215, 5], [215, 3], [340, 4], [470, 1]] : [[-142, 1], [140, 3]]) { const at = [w / 2 + dx * u + slide, y + 52 * u, 1.15 * u, (c) => drawStall(c, n, stage.t)]; light.cast(...at, { lean: .4, long: .45, reach: 80, name: `stall${n}` }); light.leave(...at, 80, `stall${n}`); }
        pair(x, fy, u * 1.12, 'left', p * 38, { long: .45 }); light.sparks(ctx, x - 56 * u, fy, u);
      }
      snow(ctx, w, h); caption(ctx, h, u, stops?.[1], told(p));
    },
    // Third stop: the path beside the river, in the last of the light
    river(ctx, w, h, p, u, { stops }) {
      const y = h * .47, wide = w > h * 1.2, t = stage.t;
      const path = (s) => [bend(w * .2, w * .68, w * 1.18, s), y + bend(24, 46, wide ? 130 : 200, s) * u], bank = (s) => [bend(-w * .04, w * .5, w * .74, s), bend(y + 34 * u, y + 64 * u, h, s)];
      sky(ctx, w, h, { y: y + 6, top: '#1b2557', mid: '#6b5f9d', low: '#f2a98f' }); moon(ctx, w * .2, h * .2, 15 * u);
      const half = Math.max(240, w / u / 1.9) + 10;
      place(w / 2, y + 4 * u, u, () => still(ctx, 'poplars', u, [-half, -150, half * 2, 154], (c) => drawPoplars(c, half)));
      ground(ctx, w, h, y, '#f0e6f2', '#97a0d2');
      for (const [at, long, wall] of [[.4, 46, '#56789f'], [.53, 50, '#9b5a52']]) place(w * at, y + 8 * u, u, () => { // the blue hut and the brick one
        ctx.fillStyle = wall; ctx.fillRect(-long / 2, -17, long, 17); ctx.fillStyle = '#ffd27a'; for (const x of [-12, 6]) ctx.fillRect(x, -12, 6, 7);
        ctx.fillStyle = '#f5f7ff'; ctx.beginPath(); ctx.moveTo(-long / 2 - 5, -16); ctx.lineTo(-long / 2 + 9, -31); ctx.lineTo(long / 2 - 9, -31); ctx.lineTo(long / 2 + 5, -16); ctx.fill();
      });
      // The low fence and the path
      ctx.strokeStyle = ctx.fillStyle = '#4d4569'; ctx.lineWidth = 1.6 * u;
      for (const lift of [7, 13]) { ctx.beginPath(); for (let s = 0; s <= 1.01; s += .05) { const [x, at] = path(s); ctx.lineTo(x + 8 * u, at - (9 + lift * (.5 + s)) * u); } ctx.stroke(); }
      for (let s = 0; s <= 1; s += .045) { const [x, at] = path(s), tall = 15 * (.5 + s) * u; ctx.fillRect(x + 7 * u, at - 9 * u - tall, 2 * u, tall); }
      ctx.fillStyle = '#c9c3df'; ctx.beginPath();
      for (let s = 0; s <= 1.01; s += .05) { const [x, at] = path(s); ctx.lineTo(x, at - 4 * (.4 + s) * u); }
      for (let s = 1; s >= 0; s -= .05) { const [x, at] = path(s); ctx.lineTo(x - 4 * u, at + mix(4, 34, s) * u); }
      ctx.fill();
      place(w * .2, y + 26 * u, u * 1.05, () => { ctx.translate(0, -30); gold(ctx, 95, .55); ctx.translate(0, 30); drawBandstand(ctx, t); });
      // The river, with the sky and the moon in it
      const water = ctx.createLinearGradient(0, y + 30 * u, 0, h); water.addColorStop(0, '#d79aa0'); water.addColorStop(.28, '#7a6ba8'); water.addColorStop(1, '#26336e');
      ctx.save(); ctx.beginPath(); for (let s = 0; s <= 1.01; s += .04) ctx.lineTo(...bank(s)); ctx.lineTo(w * .74, h + 5); ctx.lineTo(-5, h + 5); ctx.closePath();
      ctx.fillStyle = water; ctx.fill(); ctx.clip();
      if (!light.on) for (let i = 0; i < (quality.light ? 22 : 46); i++) { // the light layer has real reflections
        const b = (i * .754 % 1) ** 1.3, long = (10 + b * 46) * u;
        ctx.globalAlpha = .12 + .2 * Math.abs(Math.sin(t * 1.4 + i * 2)); ctx.fillStyle = i % 3 ? '#fff' : '#ffd9b0';
        ctx.fillRect((i * .618 % 1) * w * .8 - long / 2 + Math.sin(t * .7 + i) * 6, y + 40 * u + b * (h - y), long, (1 + b * 1.4) * u);
      }
      ctx.fillStyle = '#fff3d6';
      if (!light.on) for (let i = 0; i < 13; i++) { const long = (13 + i * 1.6 + Math.sin(t * 2.4 + i * 1.7) * 7) * u; ctx.globalAlpha = .55 - i * .034; ctx.fillRect(w * .2 - long / 2 + Math.sin(t * 1.8 + i) * 4 * u, y + (52 + i * 17) * u, long, 3 * u); }
      ctx.restore();
      place(w * (wide ? .36 : .3), mix(y, h - bar(h), .62), u * 1.05, () => drawSwans(ctx, t));
      // The snowy bank with its dry grass, and steps down to the water
      ctx.strokeStyle = '#f4f2fb'; ctx.lineWidth = 9 * u; ctx.lineCap = 'round'; ctx.beginPath(); for (let s = 0; s <= 1.01; s += .04) ctx.lineTo(...bank(s)); ctx.stroke();
      ctx.lineWidth = 1.5 * u;
      for (let i = 0; i < 80; i++) { const s = i / 80, [bx, at] = bank(s), x = bx + i % 5 * 3 * u; ctx.strokeStyle = i % 3 ? '#c79f6f' : '#98724f'; ctx.beginPath(); ctx.moveTo(x, at); ctx.lineTo(x + ((i % 3 - 1) * 4 + Math.sin(t * 1.5 + i)) * u, at - (5 + s * 17) * (.6 + i * .618 % 1 * .7) * u); ctx.stroke(); }
      const [ex, ey] = bank(.68); for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#b9aebf' : '#d8d0dc'; ctx.fillRect(ex + (i * 9 - 16) * u, ey - (i * 6 - 12) * u, 46 * u, 6.5 * u); }
      place(w * (wide ? .93 : .97), y + 66 * u, u * 1.12, () => still(ctx, 'bare', u * 1.12, [-140, -215, 280, 225], drawBareTree));
      const s = mix(.8, .46, p), [x, at] = path(s);
      ctx.fillStyle = PRINT; for (let f = s + .05; f < 1; f += .028) { const [px, py] = path(f); prints(ctx, px, py + mix(2, 16, f) * u, mix(.4, .9, f) * u); }
      const fy = at + mix(3, 17, s) * u, S = u * mix(.5, 1.14, s);
      couple(ctx, x, fy, S, 'left', p * 42);
      if (light.on) {
        light.shot({ kind: 'water', hy: y, wl: y + 30 * u, k: u, size: S, moon: [w * .2, h * .2], moonC: [1.2, .98, .92], moonR: 20, lamp: lamp(x, fy, S, 'left'), ray: .5, mist: .4, tint: [.62, .36, .42], skin: [.86, .74, .86], dark: .85 });
        const shore = (c) => { for (let q = 0; q <= 1.01; q += .04) c.lineTo(...bank(q)); };
        light.snow((c) => { shore(c); c.lineTo(w * .74, h + 5); c.lineTo(w, h + 5); c.lineTo(w, y); c.lineTo(0, y); });
        light.water((c) => { shore(c); c.lineTo(w * .74, h + 5); c.lineTo(-5, h + 5); });
        light.cast(w * (wide ? .93 : .97), y + 66 * u, u * 1.12, drawBareTree, { long: .6, reach: 140, name: 'bare' });
        light.cast(w * .2, y + 26 * u, u * 1.05, (c) => drawBandstand(c, t), { long: .4, name: 'band' }); light.leave(w * .2, y + 26 * u, u * 1.05, (c) => drawBandstand(c, t), 110, 'band');
        light.leave(w * (wide ? .36 : .3), mix(y, h - bar(h), .62) + 21 * u, u * 1.05, (c) => { c.translate(0, -20); drawSwans(c, t); }, 80);
        pair(x, fy, S, 'left', p * 42, { lean: .55, long: .8 }); light.sparks(ctx, x - 56 * S, fy, S);
      }
      snow(ctx, w, h, 8, .7); caption(ctx, h, u, stops?.[2], told(p));
    },
    // Home. They go in, a window lights up, and that is the end.
    home(ctx, w, h, p, u, words) {
      const walk = part(p, .02, .34), open = ease(part(p, .3, .38)) * (1 - ease(part(p, .47, .54))), lit = ease(part(p, .55, .64)), q = ease(part(p, .5, 1));
      const k = u * 1.12 * mix(mix(.94, 1, walk), 1.16, q), y = h * .66, pan = q * HOME_WINDOW.x * .3 * k, mid = w / 2 - pan;
      sky(ctx, w, h, { y: y + 14 * u }); moon(ctx, w * (w > h ? .84 : .18), h * (w > h ? .26 : .2), 17 * u);
      place(w / 2 - pan * .4, y - 8 * u, fit(u, h, y, 310), () => { // the city they live in
        const half = Math.max(200, w / u / 1.4); ctx.globalAlpha = .85; still(ctx, 'city', u, [-half - 10, -330, half * 2 + 70, 340], (c) => drawCity(c, 5, half)); ctx.globalAlpha = 1;
      });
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
      if (light.on) {
        const on = ease(walk), inside = part(p, .37, .46), S = mix(1, .56, on) * k, fy = y + (mix(104, 5, on) - inside * 3) * k, here = 1 - part(inside, .5, 1);
        light.shot({ hy: y, k, size: S, moon: [w * (w > h ? .84 : .18), h * (w > h ? .26 : .2)], moonR: 20, lamp: lamp(mid, fy, S, 'up', .8 * here * S / k), door: [mid + lit * 20 * k, y + 14 * k, .55 * open + .4 * lit], beam: lit > 0 ? [mid, y - 50 * k] : undefined, ray: .5, mist: .35 });
        light.snow((c) => c.rect(0, y, w, h));
        if (here > 0) pair(mid, fy, S, 'up', p * 60, { gap: mix(62, 34, inside), long: .7 * (1 - inside), alpha: here });
      }
      look(mid + HOME_WINDOW.x * k, y + HOME_WINDOW.y * k);
      snow(ctx, w, h);
      // Over the roof, or beside the house when the phone is sideways
      const wide = w > h * 1.2, over = Math.min(h * .24, y - 240 * k);
      title(ctx, w, wide ? h * .42 : Math.max(bar(h) + 34 * u, over), words.line, part(p, .66, .76), wide ? w * .19 : w / 2);
      caption(ctx, h, u, words.stops?.[3], Math.min(part(p, .04, .12), 1 - part(p, .5, .58)));
    },
  };
}

export const makeHomeward = (root) => makeFilm(root, { shots: HOMEWARD, cues: CUES, makeScenes, lit: true });
