// Northern lights and fireworks over the memory tree.
import { quality } from './quality.js';

const CURTAINS = [
  { y: .33, tall: .30, wave: 1.1, speed: .10, colour: '60,240,150' },
  { y: .23, tall: .24, wave: 1.7, speed: -.07, colour: '70,215,200' },
  { y: .35, tall: .22, wave: .8, speed: .05, colour: '170,90,245' },
];

// They are soft, so they are painted small and stretched over the sky: far less work for a phone.
const SMALL = .25;
let sheet = null;

// level 0..1 fades them in. still: no movement, for slow phones and reduced motion.
export function drawAurora(ctx, { w, h, t, level, still, left = 0, right = w }) {
  if (level <= 0) return;
  sheet ??= document.createElement('canvas');
  const deep = h * .5, sw = Math.ceil((right - left) * SMALL), sh = Math.ceil(deep * SMALL);
  if (sheet.width !== sw || sheet.height !== sh) { sheet.width = sw; sheet.height = sh; }
  const c = sheet.getContext('2d'), time = still ? 4 : t;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, sw, sh);
  c.globalCompositeOperation = 'lighter';
  for (const k of CURTAINS) {
    // One soft vertical fade, reused for every strip of the curtain
    const tall = k.tall * h * SMALL, fade = c.createLinearGradient(0, -tall, 0, tall * .28);
    fade.addColorStop(0, `rgba(${k.colour},0)`); fade.addColorStop(.72, `rgba(${k.colour},.42)`); fade.addColorStop(1, `rgba(${k.colour},0)`);
    c.fillStyle = fade;
    for (let x = 0; x < sw; x += 2) {
      const u = (left + x / SMALL) / w * Math.PI * 2 * k.wave + time * k.speed * 6;
      const y = (k.y + Math.sin(u) * .045 + Math.sin(u * 2.3 + time * .2) * .018) * h * SMALL;
      c.globalAlpha = .5 + Math.sin(u * 3.1 + time * .9) * .22 + Math.sin(u * 7.3 - time * .6) * .16;
      c.setTransform(1, 0, 0, 1, x, y); c.fillRect(0, -tall, 2, tall * 1.28);
    }
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = level; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sheet, left, 0, sw / SMALL, sh / SMALL); ctx.restore();
}

const LIFE = 1.7, RISE = .55;

export function makeFireworks() {
  let rockets = [], sparks = [];
  const room = () => (quality.light ? 60 : 160) - sparks.length;
  return {
    get busy() { return rockets.length + sparks.length > 0; },
    get count() { return sparks.length; },
    // Goes off at (x, y), after climbing there from below.
    launch(x, y, colour, onBang) { rockets.push({ x, y, colour, onBang, age: 0 }); },
    clear() { rockets = []; sparks = []; },
    step(dt) {
      for (const r of rockets) {
        r.age += dt;
        if (r.age < RISE) continue;
        r.gone = true; r.onBang?.();
        const n = Math.min(room(), quality.light ? 20 : 44), power = 175 + Math.random() * 70;
        for (let i = 0; i < n; i++) {
          const a = i / n * Math.PI * 2 + Math.random() * .1, v = power * (i % 3 ? 1 : .55) * (.9 + Math.random() * .2);
          sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, colour: i % 4 ? r.colour : '#fff6d8' });
        }
      }
      rockets = rockets.filter((r) => !r.gone);
      for (const s of sparks) {
        s.age += dt; const drag = Math.max(0, 1 - 1.5 * dt);
        s.vx *= drag; s.vy = s.vy * drag + 42 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      }
      sparks = sparks.filter((s) => s.age < LIFE);
    },
    draw(ctx) {
      ctx.save(); ctx.lineCap = 'round';
      for (const r of rockets) {
        const left = (1 - r.age / RISE) ** 2, y = r.y + left * 260;
        ctx.globalAlpha = .8; ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x, y + 10 + left * 34); ctx.stroke();
      }
      for (const s of sparks) {
        const p = s.age / LIFE;
        ctx.strokeStyle = s.colour;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * .13, s.y - s.vy * .13);
        ctx.globalAlpha = (1 - p) * .28; ctx.lineWidth = 9; ctx.stroke(); // a soft glow round each streak
        ctx.globalAlpha = 1 - p * p; ctx.lineWidth = 3.4 * (1 - p * .6); ctx.stroke();
      }
      ctx.restore();
    },
  };
}
