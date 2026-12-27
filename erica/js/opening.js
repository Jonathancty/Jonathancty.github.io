// The opening film: she takes the night train, alone, with her lantern. One tap skips it.
import { makeFilm, ease, part, mix } from './film.js';
import { OPENING } from './shots.js';
import { makeRide } from './ride.js';
import { drawCathedral, drawHill, drawHouse, drawStationFront, drawPlatform, drawSign, drawCity, drawGate } from './places.js';
import { drawTrain } from './train.js';
import { drawGirl } from './girl.js';
import { sfx } from './audio.js';

const CUES = [
  [.5, () => sfx('sparkle')], ...[4.3, 4.75, 5.2, 5.65, 6.1, 6.5].map((s) => [s, () => sfx('step')]),
  [7.5, () => sfx('horn')], [7.9, () => sfx('rumble', 3.2)], [11.3, () => sfx('rumble', 7.1)],
  [18.6, () => sfx('whoosh')], [19, () => sfx('step')], [19.3, () => sfx('step')], [20.2, () => sfx('rumble', 2.2)], ...[22.9, 23.3, 23.7, 24.1, 24.5].map((s) => [s, () => sfx('step')]),
];

function makeScenes(tools) {
  const { stage, place, still, sky, moon, snow, ground, erica, pines, title, light, kept } = tools, { bridge, window } = makeRide(tools);
  // Erica in the light layer: her outline, her shadow, and where her lantern hangs
  const her = (x, y, k, pose, how) => light.person(x, y, k, (c) => drawGirl(c, { walk: 0, moving: false, t: stage.t, ...pose }), how);
  const lamp = (x, y, k, dir, power = .8) => [x + (dir === 'down' || dir === 'left' ? -25 : 25) * k, y - 6 * k, power];
  return {
    // Stars and the title, then down to the cathedral on its hill
    sky(ctx, w, h, p, u, words) {
      const tilt = 1 - ease(part(p, .22, .92)), down = h * .78 + tilt * h * .62, k = u * 1.02 * mix(.96, 1.06, p);
      sky(ctx, w, h, { y: down }); moon(ctx, w * .8, down - h * .56, 17 * u);
      place(w / 2, down + 6 * u, k, () => {
        const g = ctx.createRadialGradient(0, -50, 20, 0, -50, 230); g.addColorStop(0, 'rgba(255,196,120,.42)'); g.addColorStop(1, 'rgba(255,196,120,0)');
        ctx.fillStyle = g; ctx.fillRect(-230, -280, 460, 400);
        const half = Math.max(260, w / u / 1.6);
        still(ctx, 'hill', u * 1.08, [-half * 1.2, -200, half * 2.4, 280], (c) => { drawCathedral(c); drawHill(c, 3, half); });
      });
      ground(ctx, w, h + 400, down + 44 * u, '#dfe6fb', '#93a0d2');
      for (let i = 0; i < 9; i++) place(w / 2 + (i - 4) * 62 * u, down + (64 + (i % 3) * 22) * u, u * (.95 + (i % 2) * .25), () => drawHouse(ctx, i + 60));
      if (light.on) {
        const base = down + 6 * u, half = Math.max(260, w / u / 1.6);
        light.shot({ kind: 'stone', hy: base, wl: down, k: u, moon: [w * .8, down - h * .56], ray: .55 * part(p, .6, .8), mist: .45, dark: .75 });
        light.snow((c) => c.rect(0, down - 4 * u, w, h));
        light.building(kept('hill'), [w / 2 - half * 1.2 * k, base - 200 * k, half * 2.4 * k, 280 * k]);
        for (let i = 0; i < 9; i++) { const at = [w / 2 + (i - 4) * 62 * u, down + (64 + (i % 3) * 22) * u, u * (.95 + (i % 2) * .25), (c) => drawHouse(c, i + 60)]; light.cast(...at, { lean: -.7, long: .55, reach: 70, name: `house${i}` }); light.leave(...at, 70, `house${i}`); }
      }
      snow(ctx, w, h);
      title(ctx, w, h * .42, words.line, Math.min(part(p, .06, .2), 1 - part(p, .6, .74)));
    },
    // She walks up to the station door
    station(ctx, w, h, p, u, words) {
      const k = u * 1.14 * mix(1, 1.1, ease(p)), y = h * .66;
      sky(ctx, w, h, { y: y + 20 });
      pines(ctx, [[w / 2 - 190 * k, y, k * 1.2], [w / 2 + 184 * k, y, k * 1.35], [w / 2 - 250 * k, y + 5, k], [w / 2 + 250 * k, y + 5, k * 1.1]], '#22406a');
      ground(ctx, w, h, y - 3, '#dde4fa', '#8f9bcd');
      place(w / 2 - 4 * k, y, k, () => {
        still(ctx, 'station', u * 1.26, [-230, -260, 460, 290], drawStationFront);
        const g = ctx.createRadialGradient(9, 4, 5, 9, 4, 120); g.addColorStop(0, 'rgba(255,204,110,.6)'); g.addColorStop(1, 'rgba(255,204,110,0)');
        ctx.save(); ctx.scale(1, .5); ctx.fillStyle = g; ctx.fillRect(-120, -4, 260, 130); ctx.restore();
      });
      const go = ease(part(p, 0, .95)), turn = go > .62, q = turn ? part(go, .62, 1) : go / .62;
      const ex = w / 2 + (turn ? 5 : mix(-150, 5, q)) * k, ey = y + (turn ? mix(86, 16, q) : mix(96, 86, q)) * k, es = k * (turn ? mix(.82, .52, q) : .82), pose = { dir: turn ? 'up' : 'right', moving: true, walk: p * 34 };
      erica(ctx, ex, ey, es, pose);
      if (light.on) {
        light.shot({ kind: 'stone', hy: y, k, size: es, moon: [w * .16, h * .02], lamp: lamp(ex, ey, es, pose.dir, .8 * es / k), door: [w / 2 + 5 * k, y + 4 * k, .5], beam: [w / 2 + 5 * k, y - 30 * k], ray: .3, mist: .35 });
        light.snow((c) => c.rect(0, y, w, h)); light.building(kept('station'), [w / 2 - 234 * k, y - 260 * k, 460 * k, 290 * k]);
        light.fill('#00f', (c) => c.rect(0, y + 1, w, 30 * k), 'source-over');
        her(ex, ey, es, pose);
      }
      snow(ctx, w, h);
    },
    // Under the glass roof. The train comes in on this side of her.
    platform(ctx, w, h, p, u, words) {
      const k = u * 1.12 * mix(1, 1.12, ease(p)), y = h * .5;
      ctx.fillStyle = '#131c46'; ctx.fillRect(0, 0, w, h);
      place(w / 2, y, k, () => {
        const half = w / 2 / (u * 1.12) + 10, top = y / (u * 1.12) + 10;
        still(ctx, 'platform', u * 1.25, [-half, -top, half * 2, top + 150], (c) => drawPlatform(c, words.from, half));
      });
      ctx.fillStyle = 'rgba(16,20,66,.2)'; ctx.fillRect(0, 0, w, h);
      const arrive = part(p, .22, .86), come = 1 - (1 - arrive) ** 2.6;
      erica(ctx, w / 2, y + 92 * k, k * .95, { dir: p < .3 ? 'down' : p < .72 ? 'left' : 'down' });
      const s = k * 2.5, nose = mix(-190, 330, come);
      ctx.fillStyle = '#e9edfb'; ctx.fillRect(0, y + 130 * k, w, 7 * k); ctx.fillStyle = '#2a2f52'; ctx.fillRect(0, y + 137 * k, w, h);
      if (arrive > 0) {
        const shine = ctx.createLinearGradient(0, 0, w, 0); // the headlight sweeps the platform first
        shine.addColorStop(0, `rgba(255,236,180,${.4 * Math.sin(Math.min(1, arrive * 2.2) * Math.PI)})`); shine.addColorStop(1, 'rgba(255,236,180,0)');
        ctx.fillStyle = shine; ctx.fillRect(0, 0, w, h);
        place(w / 2 - 20 * k, y + 292 * k, s, () => drawTrain(ctx, { nose, cars: 4, bright: true, t: stage.t }));
      }
      if (light.on) {
        const dir = p < .3 ? 'down' : p < .72 ? 'left' : 'down', ey = y + 92 * k, coming = Math.sin(Math.min(1, arrive * 2.2) * Math.PI);
        light.shot({ hy: y, k, size: k * .95, moon: [w * .5, -h * .4], lamp: lamp(w / 2, ey, k * .95, dir, .75), door: [0, y + 120 * k, coming * .8], beam: [Math.min(w, w / 2 + (nose - 20) * s), y + 262 * k], ray: .5, bump: .12, mist: .12, tint: [.3, .26, .4], skin: [.86, .82, .95], rim: .5 });
        light.snow((c) => c.rect(0, y + 2 * k, w, 128 * k));
        her(w / 2, ey, k * .95, { dir }, { long: .35, lean: .8 - coming });
      }
    },
    bridge, window,
    // The train pulls away behind her, and there is the city
    city(ctx, w, h, p, u, words) {
      const y = h * .64, k = u * mix(1.08, 1, ease(p));
      sky(ctx, w, h, { y, mid: '#2c3a78', low: '#a9739a' });
      place(w / 2, y - 26 * k, k * 1.06, () => {
        const g = ctx.createRadialGradient(0, -40, 20, 0, -40, 330); g.addColorStop(0, 'rgba(255,170,140,.4)'); g.addColorStop(1, 'rgba(255,170,140,0)'); ctx.fillStyle = g; ctx.fillRect(-330, -370, 660, 400);
        const half = Math.max(240, w / u / 1.9);
        still(ctx, 'city', u * 1.15, [-half - 10, -400, half * 2 + 20, 410], (c) => drawCity(c, 5, half));
      });
      ctx.fillStyle = '#2a2f52'; ctx.fillRect(0, y - 27 * k, w, 40 * k);
      const away = part(p, .16, .8) ** 2.2;
      place(w / 2, y, k * 1.25, () => drawTrain(ctx, { nose: mix(260, 1330, away), cars: 5, bright: true, t: stage.t }));
      ground(ctx, w, h, y + 6 * k, '#e8edff', '#9ca7d6'); ctx.fillStyle = '#ffd25e'; ctx.fillRect(0, y + 14 * k, w, 3 * k);
      place(w / 2 - 82 * k, y + 34 * k, k, () => { ctx.fillStyle = '#20263f'; ctx.fillRect(-46, -102, 5, 102); ctx.fillRect(41, -102, 5, 102); ctx.translate(0, -126); drawSign(ctx, words.to, 122); ctx.strokeStyle = '#f3f5ff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-60, -3); ctx.lineTo(60, -3); ctx.stroke(); });
      const out = part(p, .02, .2);
      const ex = w / 2 + 46 * k, ey = y + mix(22, 84, ease(out)) * k, es = k * mix(.8, 1.05, out), pose = out < 1 ? { dir: 'down', moving: true, walk: p * 50 } : { dir: p < .42 ? 'down' : 'up' };
      erica(ctx, ex, ey, es, pose);
      if (light.on) {
        light.shot({ hy: y + 6 * k, k, size: es, moon: [w * .3, h * .1], moonC: [1.08, .96, 1.08], lamp: lamp(ex, ey, es, pose.dir), beam: [w / 2, y - 120 * k], ray: .4, mist: .3, tint: [.5, .3, .42], skin: [.84, .76, .95] });
        light.snow((c) => c.rect(0, y + 6 * k, w, h)); her(ex, ey, es, pose);
        light.leave(w / 2 - 82 * k, y + 34 * k, k, (c) => { c.fillRect(-46, -102, 5, 102); c.fillRect(41, -102, 5, 102); });
      }
      snow(ctx, w, h, 20);
    },
    // Alone into the snow, towards the maze
    walk(ctx, w, h, p, u, words) {
      const y = h * .58, q = ease(p), k = u * mix(1, 1.12, q), far = Math.max(300, w / 2 / k);
      sky(ctx, w, h, { y }); moon(ctx, w * .24, h * .22, 18 * u);
      pines(ctx, (w > h ? [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6] : [-3, -2, -1, 1, 2, 3]).map((i) => [w / 2 + i * 78 * k, y + 2, k * (1.25 + Math.abs(i % 2) * .3)]), '#203b63');
      ground(ctx, w, h, y - 2, '#d9e1fa', '#8793c9');
      const path = ctx.createLinearGradient(0, y, 0, h); path.addColorStop(0, 'rgba(255,222,150,.75)'); path.addColorStop(1, 'rgba(255,246,225,.15)');
      ctx.fillStyle = path; ctx.beginPath(); ctx.moveTo(w / 2 - 22 * k, y); ctx.lineTo(w / 2 + 22 * k, y); ctx.quadraticCurveTo(w / 2 + 40 * k, h * .75, w / 2 + 120 * k, h); ctx.lineTo(w / 2 - 120 * k, h); ctx.quadraticCurveTo(w / 2 - 40 * k, h * .75, w / 2 - 22 * k, y); ctx.fill();
      place(w / 2, y + 8 * k, k, () => drawGate(ctx, far, stage.t));
      ctx.fillStyle = 'rgba(100,110,175,.45)'; // the footprints she leaves
      for (let i = 0; i < 14; i++) { const f = i / 14; if (f > q) break; const fy = mix(h * .9, y + 26 * k, f), s = mix(1.15, .5, f) * k; ctx.beginPath(); ctx.ellipse(w / 2 + (i % 2 ? 7 : -7) * s, fy, 4.5 * s, 3 * s, 0, 0, 7); ctx.fill(); }
      const ey = mix(h * .9, y + 24 * k, q), es = mix(1.15, .5, q) * k, pose = { dir: 'up', moving: true, walk: p * 26 };
      erica(ctx, w / 2, ey, es, pose);
      if (light.on) {
        light.shot({ hy: y, k, size: es, moon: [w * .24, h * .22], lamp: lamp(w / 2, ey, es, 'up', .8 * es / k), door: [w / 2, y + 2 * k, .3], ray: .55, mist: .35, dark: .95 });
        light.snow((c) => c.rect(0, y, w, h)); light.hedges(w / 2, y + 8 * k, k, far);
        her(w / 2, ey, es, pose, { long: 1.05 }); light.sparks(ctx, w / 2 + 25 * es, ey, es);
      }
      snow(ctx, w, h, 18);
    },
  };
}

export const makeOpening = (root) => makeFilm(root, { shots: OPENING, cues: CUES, makeScenes, lit: true });
