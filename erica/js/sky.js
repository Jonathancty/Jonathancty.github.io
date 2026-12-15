// Northern lights and fireworks over the memory tree.
import { quality } from './quality.js';

const CURTAINS = [
  { y: .30, tall: .26, wave: 1.1, speed: .10, colour: '96,255,190' },
  { y: .23, tall: .24, wave: 1.7, speed: -.07, colour: '110,205,255' },
  { y: .35, tall: .22, wave: .8, speed: .05, colour: '196,128,255' },
];

// level 0..1 fades them in. still: no movement, for slow phones and reduced motion.
export function drawAurora(ctx, { w, h, t, level, still }) {
  if (level <= 0) return;
  const time = still ? 4 : t, strip = Math.max(7, w / 56);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const c of CURTAINS) {
    // One soft vertical fade, reused for every strip of the curtain
    const tall = c.tall * h, fade = ctx.createLinearGradient(0, -tall, 0, tall * .28);
    fade.addColorStop(0, `rgba(${c.colour},0)`); fade.addColorStop(.72, `rgba(${c.colour},.42)`); fade.addColorStop(1, `rgba(${c.colour},0)`);
    ctx.fillStyle = fade;
    for (let x = 0; x < w; x += strip) {
      const u = x / w * Math.PI * 2 * c.wave + time * c.speed * 6;
      const y = (c.y + Math.sin(u) * .045 + Math.sin(u * 2.3 + time * .2) * .018) * h;
      ctx.globalAlpha = level * (.5 + Math.sin(u * 3.1 + time * .9) * .22 + Math.sin(u * 7.3 - time * .6) * .16);
      ctx.save(); ctx.translate(x, y); ctx.fillRect(0, -tall, strip + .6, tall * 1.28); ctx.restore();
    }
  }
  ctx.restore();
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
        const n = Math.min(room(), quality.light ? 20 : 44), power = 95 + Math.random() * 45;
        for (let i = 0; i < n; i++) {
          const a = i / n * Math.PI * 2 + Math.random() * .1, v = power * (i % 3 ? 1 : .55) * (.9 + Math.random() * .2);
          sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, colour: i % 5 ? r.colour : '#fff6d8' });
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
      ctx.save(); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
      for (const r of rockets) {
        const left = (1 - r.age / RISE) ** 2, y = r.y + left * 260;
        ctx.globalAlpha = .8; ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x, y + 10 + left * 34); ctx.stroke();
      }
      for (const s of sparks) {
        const p = s.age / LIFE;
        ctx.globalAlpha = (1 - p) ** 1.3; ctx.strokeStyle = s.colour; ctx.lineWidth = 3.2 * (1 - p * .6);
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * .1, s.y - s.vy * .1); ctx.stroke();
      }
      ctx.restore();
    },
  };
}
