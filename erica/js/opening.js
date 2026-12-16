// The opening film: she takes the night train, alone, with her lantern. One tap skips it.
import { makeStage } from './stage.js';
import { shotAt, LENGTH } from './shots.js';
import { drawCathedral, drawHill, drawHouse, drawStationFront, drawPlatform, drawSign, drawCity, drawArches } from './places.js';
import { drawTrain, windowAt } from './train.js';
import { drawGirl } from './girl.js';
import { drawLantern } from './lantern.js';
import { rng } from './maze.js';
import { quality } from './quality.js';
import { sfx } from './audio.js';

const ease = (p) => p * p * (3 - 2 * p);
const part = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const mix = (a, b, p) => a + (b - a) * p;
const STARS = Array.from({ length: 70 }, (_, i) => { const r = rng(i + 71); return { x: r(), y: r(), s: r() }; });
const HER = { car: 1, seat: 2 }; // the one window with a light in it

export function makeOpening(root) {
  const stage = makeStage(root, draw), { place } = stage, skip = root.querySelector('.skip');
  let at = 0, words = {}, spot = null, u = 1, finish = null, quiet = [];

  // Buildings have thousands of stones but never move: paint each one once, then reuse the picture.
  // box: [x, y, width, height] around it; scale: the largest it is shown at.
  const kept = new Map();
  function still(ctx, name, scale, [x, y, w, h], paint) {
    const s = Math.min(scale * stage.dpr, 3000 / Math.max(w, h)), key = [s, x, y, w, h].map((n) => n.toFixed(2)).join();
    let it = kept.get(name);
    if (it?.key !== key) {
      const canvas = it?.canvas ?? document.createElement('canvas'), c = canvas.getContext('2d');
      canvas.width = Math.ceil(w * s); canvas.height = Math.ceil(h * s);
      c.scale(s, s); c.translate(-x, -y); paint(c);
      it = { key, canvas }; kept.set(name, it);
    }
    ctx.drawImage(it.canvas, x, y, it.canvas.width / s, it.canvas.height / s);
  }
  const drop = () => { for (const { canvas } of kept.values()) canvas.width = canvas.height = 0; kept.clear(); };

  function sky(ctx, w, h, { top = '#0a1233', mid = '#28356d', low = '#8d6f96', y = h * .75, shift = 0 } = {}) {
    const g = ctx.createLinearGradient(0, y - h, 0, y);
    g.addColorStop(0, top); g.addColorStop(.6, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    for (const s of STARS) {
      const sy = y - h * 1.15 + s.y * h * 1.9;
      if (sy > y - h * .12) continue;
      ctx.globalAlpha = (.35 + .4 * Math.abs(Math.sin(stage.t * 1.3 + s.s * 30))) * Math.min(1, (y - sy) / (h * .5));
      ctx.beginPath(); ctx.arc(((s.x * w + shift) % w + w) % w, sy, .8 + s.s * 1.3, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function moon(ctx, x, y, r) {
    const g = ctx.createRadialGradient(x, y, r * .5, x, y, r * 5);
    g.addColorStop(0, 'rgba(255,240,205,.5)'); g.addColorStop(1, 'rgba(255,240,205,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
    ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(214,190,150,.35)'; for (const [a, b, s] of [[-.3, -.2, .2], [.25, .3, .26], [.3, -.35, .13]]) { ctx.beginPath(); ctx.arc(x + a * r, y + b * r, s * r, 0, 7); ctx.fill(); }
  }
  // wind: sideways speed. Near flakes are bigger, softer and faster.
  function snow(ctx, w, h, wind = 14, amount = 1) {
    const t = stage.t, n = (quality.light ? 40 : 90) * amount;
    ctx.fillStyle = '#fff';
    for (let i = 0; i < n; i++) {
      const a = i * .618034 % 1, b = i * .754878 % 1, near = i % 9 === 0 ? 2.6 : .6 + (i % 5) * .22;
      const x = ((a * w + t * wind * near + Math.sin(t + i) * 9) % (w + 30) + w + 30) % (w + 30) - 15, y = (b * h + t * (26 + near * 22)) % (h + 20) - 10;
      ctx.globalAlpha = near > 2 ? .35 : .75; ctx.beginPath();
      if (Math.abs(wind) > 90) ctx.ellipse(x, y, near * 5, near * .8, Math.sign(wind) * .12, 0, 7); else ctx.arc(x, y, near * 1.5, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const ground = (ctx, w, h, y, a = '#eef1ff', b = '#a9b2dc') => { const g = ctx.createLinearGradient(0, y, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, y, w, h - y + 1); };
  // Erica with her lantern, and the pool of light it throws.
  function erica(ctx, x, y, k, pose) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 95);
    g.addColorStop(0, 'rgba(255,196,96,.62)'); g.addColorStop(1, 'rgba(255,196,96,0)');
    place(x, y, k, () => { ctx.save(); ctx.scale(1, .34); ctx.fillStyle = g; ctx.fillRect(-95, -95, 190, 190); ctx.restore(); drawGirl(ctx, { dir: 'down', walk: 0, moving: false, t: stage.t, lantern: true, ...pose }); });
    spot = { x, y: y - 45 * k };
  }
  function pines(ctx, list, fill) {
    for (const [x, y, s] of list) place(x, y, s, () => {
      for (const [a, half] of [[0, 34], [-26, 27], [-52, 19]]) { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(0, a - 50); ctx.lineTo(half, a); ctx.lineTo(-half, a); ctx.fill(); ctx.strokeStyle = '#eef2ff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-half * .7, a - 4); ctx.lineTo(-half * .1, a - 34); ctx.stroke(); }
    });
  }

  const SCENES = {
    // Stars and the title, then down to the cathedral on its hill
    sky(ctx, w, h, p) {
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
      if (words.line) {
        ctx.globalAlpha = Math.min(part(p, .06, .2), 1 - part(p, .6, .74)); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        let size = 30 * u; do { ctx.font = `600 ${size}px Fredoka, system-ui, sans-serif`; size -= 1; } while (ctx.measureText(words.line).width > w - 50 && size > 12);
        ctx.shadowColor = '#ffb84d'; ctx.shadowBlur = 22; ctx.fillStyle = '#ffe9b8'; ctx.fillText(words.line, w / 2, h * .42); ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffcf70'; for (const s of [-1, 1]) ctx.fillRect(w / 2 + (s > 0 ? 14 : -74), h * .42 + 30 * u, 60, 1.5);
        ctx.beginPath(); ctx.arc(w / 2, h * .42 + 30.7 * u, 2.6, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
    },
    // She walks up to the station door
    station(ctx, w, h, p) {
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
    platform(ctx, w, h, p) {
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
    // Across the viaduct, the cathedral behind: one window glows
    bridge(ctx, w, h, p) {
      const deck = h * .6, k = u * .74, x = mix(w * .04, w * .86, p);
      sky(ctx, w, h, { y: h * .72, shift: -p * 16 }); moon(ctx, w * .82 - p * 10, h * .2, 21 * u);
      place(w * .4 - p * 26 * u, deck - 40 * u, u * .8, () => {
        const g = ctx.createRadialGradient(0, -50, 20, 0, -50, 200); g.addColorStop(0, 'rgba(255,196,120,.4)'); g.addColorStop(1, 'rgba(255,196,120,0)'); ctx.fillStyle = g; ctx.fillRect(-200, -250, 400, 400);
        const half = Math.max(330, w / u);
        still(ctx, 'hill2', u * .8, [-half * 1.2, -200, half * 2.4, 280], (c) => { drawCathedral(c); drawHill(c, 3, half); });
      });
      ground(ctx, w, h, deck + 6 * u, '#8f9bd0', '#c9d2f3');
      for (let i = 0; i < 12; i++) place(((i * 97 - p * 44) * u + w * 2) % (w + 130 * u) - 60 * u, deck + (74 + (i % 4) * 17) * u, u * .8, () => drawHouse(ctx, i + 10));
      place(w / 2 - p * 60 * u, deck, u, () => still(ctx, 'arches', u, [-w / u, -30, w * 2 / u, h * .5 / u + 30], (c) => drawArches(c, -w / u, w / u, h * .5 / u)));
      place(x, deck - 5 * u, k, () => drawTrain(ctx, { nose: -windowAt(HER), cars: 5, her: HER, t: stage.t }));
      ctx.fillStyle = '#fff'; // snow kicked up behind the wheels
      for (let i = 0; i < 26; i++) { const a = (stage.t * 1.6 + i * .618) % 1; ctx.globalAlpha = (1 - a) * .6; ctx.beginPath(); ctx.arc(x - (i * 31 % 420) * k - a * 40 * u, deck - 8 * u - a * 14 * u, (1 + a * 4) * u, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 7; i++) place(((i * 128 - p * 190) * u + w * 3) % (w + 220 * u) - 100 * u, h * .93 + (i % 2) * 24 * u, u * (1.8 + (i % 3) * .3), () => drawHouse(ctx, i + 30));
      pines(ctx, [0, 1, 2, 3].map((i) => [((i * 190 + 60 - p * 260) * u + w * 3) % (w + 240 * u) - 110 * u, h * 1.0, u * 1.5]), '#1d3559');
      snow(ctx, w, h, -60);
    },
    // Close to: she watches the night go by
    window(ctx, w, h, p) {
      const k = u * mix(1, 1.07, ease(p)), cx = w / 2, cy = h * .46, t = stage.t;
      ctx.fillStyle = '#5a3f3c'; ctx.fillRect(0, 0, w, h);
      const wide = Math.min(w * .9, 420 * k), tall = 300 * k, left = cx - wide / 2, top = cy - tall / 2;
      ctx.fillStyle = '#d9c7a6'; ctx.beginPath(); ctx.roundRect(left - 10 * k, top - 10 * k, wide + 20 * k, tall + 20 * k, 40 * k); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.roundRect(left, top, wide, tall, 32 * k); ctx.clip();
      ctx.save(); ctx.translate(0, top); sky(ctx, w, tall, { y: tall * .86 }); ctx.restore();
      moon(ctx, left + wide * .58, top + tall * .17, 14 * k);
      const ridge = (y, bump, wave, speed, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(left, top + tall); for (let x = left; x <= left + wide + 8; x += 8) ctx.lineTo(x, y + Math.sin((x + t * speed) / wave) * bump); ctx.lineTo(left + wide, top + tall); ctx.fill(); };
      ridge(cy + 50 * k, 18 * k, 70 * k, 50, '#5b67a3'); ridge(cy + 82 * k, 12 * k, 48 * k, 120, '#98a4d8');
      pines(ctx, [0, 1, 2, 3, 4].map((i) => [left + wide + 60 * k - ((t * 260 + i * 133 * k) % (wide + 120 * k)), cy + 122 * k, k * (.8 + i % 3 * .2)]), '#27446b');
      ridge(cy + 118 * k, 5 * k, 60 * k, 260, '#e6ebfd');
      snow(ctx, w, h, -260, .8);
      ctx.globalAlpha = .12; place(cx + 128 * k, cy + 150 * k, k * 2, () => { ctx.scale(-1, 1); drawGirl(ctx, { dir: 'right', walk: 0, moving: false, t }); }); ctx.globalAlpha = 1; // her reflection
      ctx.restore();
      ctx.fillStyle = '#34457f'; ctx.beginPath(); ctx.roundRect(cx - 215 * k, cy - 40 * k, 96 * k, h, 34 * k); ctx.fill(); // her seat
      ctx.fillStyle = '#455a9c'; ctx.beginPath(); ctx.roundRect(cx - 208 * k, cy - 32 * k, 70 * k, h, 28 * k); ctx.fill();
      place(cx - 66 * k, cy + 178 * k + Math.sin(t * 7) * .9 * k, k * 2.6, () => drawGirl(ctx, { dir: 'right', walk: 0, moving: false, t }));
      const table = cy + 152 * k;
      ctx.fillStyle = '#8a5a41'; ctx.fillRect(0, table, w, h); ctx.fillStyle = '#b47c59'; ctx.fillRect(0, table, w, 9 * k);
      place(cx + 92 * k, table - 78 * k + Math.sin(t * 7) * .9 * k, k * 2.9, () => drawLantern(ctx, t * .5));
      const g = ctx.createRadialGradient(cx + 92 * k, table - 30 * k, 8, cx + 92 * k, table - 30 * k, 300 * k);
      g.addColorStop(0, 'rgba(255,190,90,.4)'); g.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const dim = ctx.createLinearGradient(0, table, 0, h); dim.addColorStop(0, 'rgba(10,10,34,0)'); dim.addColorStop(1, 'rgba(10,10,34,.7)'); ctx.fillStyle = dim; ctx.fillRect(0, table, w, h - table);
    },
    // The train pulls away behind her, and there is the city
    city(ctx, w, h, p) {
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
    walk(ctx, w, h, p) {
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

  function draw(ctx, { w, h }) {
    const { name, p, seconds } = shotAt(at);
    u = Math.min(w / 375, h / 560);
    spot = null;
    ctx.save(); SCENES[name](ctx, w, h, p); ctx.restore();
    // Darker edges, a dip to black between shots, and the black bars of a film
    const edge = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .45, w / 2, h / 2, Math.hypot(w, h) * .56);
    edge.addColorStop(0, 'rgba(4,6,22,0)'); edge.addColorStop(1, 'rgba(4,6,22,.5)'); ctx.fillStyle = edge; ctx.fillRect(0, 0, w, h);
    const dip = Math.min(1, p * seconds / (name === 'sky' ? .9 : .3), name === 'walk' ? 1 : (1 - p) * seconds / .3);
    if (dip < 1) { ctx.globalAlpha = 1 - dip; ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; }
    const bar = Math.max(42, Math.min(h * .085, 62)); ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, w, bar); ctx.fillRect(0, h - bar, w, bar);
  }

  skip.addEventListener('click', () => finish?.());

  // [second, what to play]
  const CUES = [
    [.5, () => sfx('sparkle')], ...[4.3, 4.75, 5.2, 5.65, 6.1, 6.5].map((s) => [s, () => sfx('step')]),
    [7.5, () => sfx('horn')], [7.9, () => sfx('rumble', 3.2)], [11.3, () => sfx('rumble', 7.1)],
    [18.6, () => sfx('whoosh')], [19, () => sfx('step')], [19.3, () => sfx('step')], [20.2, () => sfx('rumble', 2.2)], ...[22.9, 23.3, 23.7, 24.1, 24.5].map((s) => [s, () => sfx('step')]),
  ];

  return {
    get calm() { return stage.calm; },
    // Resolves at the end, or at a tap. The last picture stays until stop().
    play(given) {
      words = given ?? {}; at = 0; drop(); quiet = [];
      let cue = 0;
      stage.start();
      return new Promise((resolve) => {
        finish = () => { finish = null; for (const hush of quiet) hush?.(); resolve(); };
        stage.tween(LENGTH, (p) => {
          if (!finish) return; // skipped: hold this picture
          at = p * LENGTH;
          while (cue < CUES.length && CUES[cue][0] <= at) quiet.push(CUES[cue++][1]());
        }).then(() => finish?.());
      });
    },
    // Where she is on the screen, for the closing circle.
    spot: () => spot ?? { x: stage.w / 2, y: stage.h / 2 },
    stop() { stage.stop(); drop(); },
  };
}
