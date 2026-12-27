// What both films share: skies, snow, cuts to black, the bars of a wide screen, sound cues, and a tap to skip.
import { makeStage } from './stage.js';
import { shotAt, lengthOf } from './shots.js';
import { drawGirl } from './girl.js';
import { rng } from './maze.js';
import { quality } from './quality.js';
import { makeLight } from './light.js';

export const ease = (p) => p * p * (3 - 2 * p);
export const part = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
export const mix = (a, b, p) => a + (b - a) * p;
export const bar = (h) => Math.max(42, Math.min(h * .085, 62)); // how deep the black bars are
const STARS = Array.from({ length: 70 }, (_, i) => { const r = rng(i + 71); return { x: r(), y: r(), s: r() }; });

// shots: [name, seconds]. cues: [second, what to play]. makeScenes(tools) gives one function per shot:
// (ctx, w, h, p, u, words), where p runs 0 to 1 and u is the size of one drawing unit.
// lit: true for a film whose shots describe their light.
export function makeFilm(root, { shots, cues, makeScenes, lit = false }) {
  const light = makeLight(root.querySelector('canvas'), lit ? undefined : false);
  const stage = makeStage(root, draw, (dt) => { if (!light.watch(dt)) quality.frame(dt); }, () => light.finest), { place } = stage, skip = root.querySelector('.skip'), length = lengthOf(shots);
  let at = 0, words = {}, spot = null, finish = null, quiet = [];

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
    ctx.globalAlpha = 1; light.clouds(ctx, w, h, y, shift);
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
  // Glowing words with a small gold line under them
  function title(ctx, w, y, text, alpha, x = w / 2) {
    if (!text || alpha <= 0) return;
    const u = Math.min(w / 375, stage.h / 560);
    ctx.save(); ctx.globalAlpha = alpha; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let size = 30 * u; do { ctx.font = `600 ${size}px Fredoka, system-ui, sans-serif`; size -= 1; } while (ctx.measureText(text).width > Math.min(x, w - x) * 2 - 50 && size > 12);
    ctx.shadowColor = '#ffb84d'; ctx.shadowBlur = 22; ctx.fillStyle = '#ffe9b8'; ctx.fillText(text, x, y); ctx.shadowBlur = 0; light.words(ctx.font, 'center', text, x, y, alpha);
    ctx.fillStyle = '#ffcf70'; for (const s of [-1, 1]) ctx.fillRect(x + (s > 0 ? 14 : -74), y + 30 * u, 60, 1.5);
    ctx.beginPath(); ctx.arc(x, y + 30.7 * u, 2.6, 0, 7); ctx.fill(); ctx.restore();
  }
  // Where we are, small in the corner
  function caption(ctx, h, u, text, alpha) {
    if (!text || alpha <= 0) return;
    const v = Math.max(u, .8), y = h - bar(h) - 22 * v;
    ctx.save(); ctx.globalAlpha = alpha; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `600 ${21 * v}px Fredoka, system-ui, sans-serif`;
    ctx.shadowColor = 'rgba(8,12,44,.9)'; ctx.shadowBlur = 9;
    ctx.fillStyle = '#ffcf70'; ctx.fillRect(20, y - 12 * v, 3, 24 * v); ctx.fillStyle = '#fff6e0'; ctx.fillText(text, 32, y + 1); light.words(ctx.font, 'left', text, 32, y + 1, alpha); if (alpha > .5) light.mark((c) => c.rect(20, y - 12 * v, 3, 24 * v)); ctx.restore();
  }
  const look = (x, y) => { spot = { x, y }; };
  const scenes = makeScenes({ stage, place, still, sky, moon, snow, ground, erica, pines, title, caption, look, light, kept: (name) => kept.get(name)?.canvas });

  function draw(ctx, { w, h }) {
    const { name, p, seconds } = shotAt(shots, at);
    spot = null; light.begin(w, h, stage.t);
    ctx.save(); scenes[name](ctx, w, h, p, Math.min(w / 375, h / 560), words); ctx.restore();
    const dip = Math.min(1, p * seconds / (name === shots[0][0] ? .9 : .3), name === shots.at(-1)[0] ? 1 : (1 - p) * seconds / .3), deep = bar(h);
    if (light.render(w, h, deep, dip)) return; // it adds the same edges, dips and bars
    // Darker edges, a dip to black between shots, and the black bars of a film
    const edge = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .45, w / 2, h / 2, Math.hypot(w, h) * .56);
    edge.addColorStop(0, 'rgba(4,6,22,0)'); edge.addColorStop(1, 'rgba(4,6,22,.5)'); ctx.fillStyle = edge; ctx.fillRect(0, 0, w, h);
    if (dip < 1) { ctx.globalAlpha = 1 - dip; ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; }
    ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, w, deep); ctx.fillRect(0, h - deep, w, deep);
  }

  skip.addEventListener('click', () => finish?.());

  return {
    get calm() { return stage.calm; },
    // Resolves at the end, or at a tap. The last picture stays until stop().
    play(given) {
      words = given ?? {}; at = 0; drop(); quiet = [];
      let cue = 0;
      light.start(); stage.start();
      return new Promise((resolve) => {
        finish = () => { finish = null; for (const hush of quiet) hush?.(); resolve(); };
        stage.tween(length, (p) => {
          if (!finish) return; // skipped: hold this picture
          at = p * length;
          while (cue < cues.length && cues[cue][0] <= at) quiet.push(cues[cue++][1]());
        }).then(() => finish?.());
      });
    },
    // Where to look on the screen, for the closing circle.
    spot: () => spot ?? { x: stage.w / 2, y: stage.h / 2 },
    stop() { stage.stop(); light.stop(); drop(); words = {}; },
  };
}
