// The snow globe on the windowsill: where it goes, how it looks, and the snow inside.
import { quality } from './quality.js';

export const BASE = .46; // how far the wooden base reaches below the glass, in globe radiuses

export function globeLayout(w, h) {
  if (h < 500 && w > h * 1.2) {
    const r = Math.min(w * .22, (h - 70) / (2 + BASE));
    return { x: w * .25, y: 38 + r, r, note: { left: w * .5, top: 50, width: w * .5 - 62, height: h - 62 } };
  }
  const top = h < 621 ? 44 : 70, r = Math.min(w * .42, h * .42 / (2 + BASE));
  const under = top + r * (2 + BASE) + 32, width = Math.min(w - 28, 420); // 32: room for the "swipe" line
  return { x: w / 2, y: top + r, r, note: { left: (w - width) / 2, top: under, width, height: h - under - 12 } };
}

const oval = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); };

// The room around the globe. sill: where the globe's base stands.
export function drawWindow(ctx, { w, h, t, x, sill, r }) {
  ctx.fillStyle = '#4a2f35'; ctx.fillRect(0, 0, w, h);
  // Night outside, behind a frosty frame
  const wide = Math.max(r * 2.9, Math.min(w * .94, r * 3.4)), left = x - wide / 2, top = sill - r * 2.95, tall = r * 2.8;
  const sky = ctx.createLinearGradient(0, top, 0, top + tall);
  sky.addColorStop(0, '#16244f'); sky.addColorStop(1, '#5b5f9c');
  ctx.fillStyle = '#7d4d3f'; ctx.beginPath(); ctx.roundRect(left - 12, top - 12, wide + 24, tall + 24, 10); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(left, top, wide, tall, 5); ctx.clip();
  ctx.fillStyle = sky; ctx.fillRect(left, top, wide, tall);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 34; i++) {
    const u = (i * .618034) % 1, v = (i * .754878 + t * (.03 + (i % 5) * .008)) % 1;
    ctx.globalAlpha = .35 + (i % 4) * .15;
    oval(ctx, left + u * wide + Math.sin(t * .8 + i) * 5, top + v * tall, 1 + i % 3 * .7, 1 + i % 3 * .7); ctx.fill();
  }
  ctx.globalAlpha = .85; ctx.fillStyle = '#eef2ff';
  oval(ctx, left, top + tall, wide * .22, tall * .16); ctx.fill(); oval(ctx, left + wide, top + tall, wide * .26, tall * .13); ctx.fill();
  ctx.globalAlpha = 1; ctx.restore();
  ctx.fillStyle = '#7d4d3f'; ctx.fillRect(x - 4, top, 8, tall); ctx.fillRect(left, top + tall * .46, wide, 8);
  // Lamp light on the wall and the sill
  const warm = ctx.createRadialGradient(x, sill, r * .2, x, sill, Math.max(w, h) * .7);
  warm.addColorStop(0, 'rgba(255,190,110,.34)'); warm.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = warm; ctx.fillRect(0, 0, w, h);
  const wood = ctx.createLinearGradient(0, sill - r * .16, 0, sill + r * .3);
  wood.addColorStop(0, '#b27a55'); wood.addColorStop(1, '#85543d');
  ctx.fillStyle = wood; ctx.fillRect(0, sill - r * .16, w, h);
  ctx.fillStyle = '#cf9a70'; ctx.fillRect(0, sill - r * .16, w, 4);
}

// The flakes inside. Positions are in globe radiuses, (0, 0) being the middle.
export function makeFlurry() {
  const R = .93;
  const flakes = Array.from({ length: 110 }, (_, i) => {
    const a = i * 2.39996, d = Math.sqrt((i + .5) / 110) * R;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, vx: 0, vy: 0, s: .5 + (i * .618 % 1) * .8 };
  });
  let energy = 0, turn = 1;
  return {
    get energy() { return energy; },
    stir(power) {
      turn = power < 0 ? -1 : 1;
      energy = Math.min(1.6, energy + Math.abs(power));
      for (const f of flakes) { f.vx += turn * Math.abs(power) * (.5 + Math.random()); f.vy -= Math.abs(power) * Math.random() * 1.5; }
    },
    step(dt) {
      energy *= Math.exp(-dt * .6);
      const drag = Math.exp(-dt * 1.4);
      for (const f of flakes) {
        // Swirl round the middle while stirred, then drift down
        f.vx += (-f.y * turn * energy * 1.8 + (Math.random() - .5) * energy * 3) * dt;
        f.vy += (f.x * turn * energy * 1.8 + (Math.random() - .5) * energy * 3 + .1 * f.s) * dt;
        f.vx *= drag; f.vy *= drag; f.x += f.vx * dt; f.y += f.vy * dt;
        const d = Math.hypot(f.x, f.y);
        if (d > R) {
          if (energy < .35 && f.y > 0) { f.y = -Math.sqrt(Math.max(0, R * R - f.x * f.x)) * .98; f.vy = 0; } else { f.x *= R / d; f.y *= R / d; f.vx *= -.4; f.vy *= -.4; }
        }
      }
    },
    draw(ctx, r, alpha = 1) {
      ctx.fillStyle = '#fff';
      const many = quality.light ? 50 : flakes.length;
      for (let i = 0; i < many; i++) {
        const f = flakes[i], size = Math.max(.8, r * .013 * f.s);
        ctx.globalAlpha = alpha * .9; oval(ctx, f.x * r, f.y * r, size, size); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
}

// inside(ctx): draws the scene, already clipped to the glass and centred on it. glass 0..1 fades in the glass and base.
export function drawGlobe(ctx, { x, y, r, glass, wobble = 0 }, inside) {
  ctx.save(); ctx.translate(x, y + r * (1 + BASE)); ctx.rotate(wobble); ctx.translate(0, -r * (1 + BASE));
  if (glass > 0) {
    ctx.globalAlpha = glass;
    ctx.fillStyle = 'rgba(40,20,24,.4)'; oval(ctx, 0, r * (1 + BASE) - r * .02, r * .98, r * .1); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip(); inside(ctx); ctx.restore();
  if (glass <= 0) { ctx.restore(); return; }
  ctx.globalAlpha = glass;
  const edge = ctx.createRadialGradient(0, 0, r * .72, 0, 0, r);
  edge.addColorStop(0, 'rgba(190,220,255,0)'); edge.addColorStop(.8, 'rgba(190,220,255,.16)'); edge.addColorStop(1, 'rgba(225,240,255,.6)');
  ctx.fillStyle = edge; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = r * .045;
  ctx.beginPath(); ctx.arc(0, 0, r * .87, Math.PI * 1.08, Math.PI * 1.33); ctx.stroke();
  ctx.lineWidth = r * .03; ctx.beginPath(); ctx.arc(0, 0, r * .87, Math.PI * 1.39, Math.PI * 1.43); ctx.stroke();
  // The base: gold ring, dark wood, gold plate with a heart
  const wood = ctx.createLinearGradient(-r, 0, r, 0);
  wood.addColorStop(0, '#5d2a2c'); wood.addColorStop(.35, '#9a4740'); wood.addColorStop(1, '#54242a');
  ctx.fillStyle = wood; ctx.beginPath();
  ctx.moveTo(-r * .72, r * .8); ctx.quadraticCurveTo(0, r * 1.06, r * .72, r * .8);
  ctx.lineTo(r * .86, r * (1 + BASE) - r * .1); ctx.quadraticCurveTo(0, r * (1 + BASE) + r * .1, -r * .86, r * (1 + BASE) - r * .1); ctx.fill();
  ctx.strokeStyle = '#e9b64f'; ctx.lineWidth = r * .055;
  ctx.beginPath(); ctx.moveTo(-r * .71, r * .8); ctx.quadraticCurveTo(0, r * 1.06, r * .71, r * .8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r * .85, r * (1 + BASE) - r * .12); ctx.quadraticCurveTo(0, r * (1 + BASE) + r * .07, r * .85, r * (1 + BASE) - r * .12); ctx.stroke();
  ctx.translate(0, r * 1.2); ctx.scale(r * .0062, r * .0062);
  ctx.fillStyle = '#ffd97a'; ctx.beginPath(); ctx.moveTo(0, 16);
  ctx.bezierCurveTo(-40, -10, -22, -40, 0, -18); ctx.bezierCurveTo(22, -40, 40, -10, 0, 16); ctx.fill();
  ctx.restore();
}
