// The opening film: she takes the night train, alone, with her lantern. One tap skips it.
import { makeFilm, ease, part, mix } from './film.js';
import { OPENING } from './shots.js';
import { makeRide } from './ride.js';
import { drawCathedral, drawHill, drawHouse, drawStationFront, drawPlatform, drawSign, drawCity } from './places.js';
import { drawTrain } from './train.js';
import { sfx } from './audio.js';

const CUES = [
  [.5, () => sfx('sparkle')], ...[4.3, 4.75, 5.2, 5.65, 6.1, 6.5].map((s) => [s, () => sfx('step')]),
  [7.5, () => sfx('horn')], [7.9, () => sfx('rumble', 3.2)], [11.3, () => sfx('rumble', 7.1)],
  [18.6, () => sfx('whoosh')], [19, () => sfx('step')], [19.3, () => sfx('step')], [20.2, () => sfx('rumble', 2.2)], ...[22.9, 23.3, 23.7, 24.1, 24.5].map((s) => [s, () => sfx('step')]),
];

function makeScenes(tools) {
  const { stage, place, still, sky, moon, snow, ground, erica, pines, title } = tools, { bridge, window } = makeRide(tools);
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
      erica(ctx, w / 2 + (turn ? 5 : mix(-150, 5, q)) * k, y + (turn ? mix(86, 16, q) : mix(96, 86, q)) * k, k * (turn ? mix(.82, .52, q) : .82), { dir: turn ? 'up' : 'right', moving: true, walk: p * 34 });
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
      erica(ctx, w / 2 + 46 * k, y + mix(22, 84, ease(out)) * k, k * mix(.8, 1.05, out), out < 1 ? { dir: 'down', moving: true, walk: p * 50 } : { dir: p < .42 ? 'down' : 'up' });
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
      place(w / 2, y + 8 * k, k, () => {
        const glow = ctx.createRadialGradient(0, -40, 5, 0, -40, 130); glow.addColorStop(0, 'rgba(255,220,140,.85)'); glow.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = glow; ctx.fillRect(-130, -170, 260, 260);
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#235249'; ctx.beginPath(); ctx.roundRect(s > 0 ? 28 : -28 - far, -62, far, 62, 10); ctx.fill();
          ctx.fillStyle = '#3a7d68'; ctx.beginPath(); ctx.roundRect(s > 0 ? 28 : -28 - far, -78, far, 40, 14); ctx.fill();
          ctx.fillStyle = '#f5f7ff'; for (let i = 0; i < far / 42; i++) { ctx.beginPath(); ctx.ellipse(s * (48 + i * 42), -76, 23, 8, 0, 0, 7); ctx.fill(); }
          for (let i = 0; i < far / 18 - .5; i++) { ctx.fillStyle = ['#ff6b6b', '#ffcf70', '#8fc7ff', '#ff9fc6'][i % 4]; ctx.globalAlpha = .75 + Math.sin(stage.t * 3 + i) * .25; ctx.beginPath(); ctx.arc(s * (36 + i * 18), -26 + (i % 2) * 5, 3.4, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
        }
        ctx.lineWidth = 13; const bow = () => { ctx.beginPath(); ctx.moveTo(-32, 0); ctx.lineTo(-32, -76); ctx.arc(0, -76, 32, Math.PI, 0); ctx.lineTo(32, 0); ctx.stroke(); };
        ctx.lineCap = 'butt'; ctx.strokeStyle = '#fff'; bow(); ctx.strokeStyle = '#d23b47'; ctx.setLineDash([11, 12]); bow(); ctx.setLineDash([]);
      });
      ctx.fillStyle = 'rgba(100,110,175,.45)'; // the footprints she leaves
      for (let i = 0; i < 14; i++) { const f = i / 14; if (f > q) break; const fy = mix(h * .9, y + 26 * k, f), s = mix(1.15, .5, f) * k; ctx.beginPath(); ctx.ellipse(w / 2 + (i % 2 ? 7 : -7) * s, fy, 4.5 * s, 3 * s, 0, 0, 7); ctx.fill(); }
      erica(ctx, w / 2, mix(h * .9, y + 24 * k, q), mix(1.15, .5, q) * k, { dir: 'up', moving: true, walk: p * 26 });
      snow(ctx, w, h, 18);
    },
  };
}

export const makeOpening = (root) => makeFilm(root, { shots: OPENING, cues: CUES, makeScenes });
