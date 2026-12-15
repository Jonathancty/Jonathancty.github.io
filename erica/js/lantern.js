// Her lantern, and the winter night it lights up.

// Hangs from (0, 0), in the same units as girl.js.
export function drawLantern(c, t) {
  const flick = .9 + Math.sin(t * 9) * .05 + Math.sin(t * 23) * .04;
  c.save(); c.rotate(Math.sin(t * 2.3) * .07);
  const g = c.createRadialGradient(0, 17, 2, 0, 17, 34);
  g.addColorStop(0, `rgba(255,214,120,${.85 * flick})`); g.addColorStop(1, 'rgba(255,200,100,0)');
  c.fillStyle = g; c.fillRect(-34, -17, 68, 68);
  c.strokeStyle = '#4a3526'; c.lineWidth = 2; c.beginPath(); c.arc(0, 6, 6, Math.PI, 0); c.stroke();
  c.fillStyle = '#6b4a2f'; c.beginPath(); c.moveTo(-8, 9); c.lineTo(0, 3); c.lineTo(8, 9); c.fill();
  c.fillStyle = '#fff0bd'; c.beginPath(); c.roundRect(-6.5, 9, 13, 15, 2); c.fill();
  c.fillStyle = '#ffac3d'; c.beginPath(); c.ellipse(0, 18, 2.8, 5 * flick, 0, 0, 7); c.fill();
  c.strokeStyle = '#6b4a2f'; c.lineWidth = 2; c.strokeRect(-6.5, 9, 13, 15);
  c.fillStyle = '#6b4a2f'; c.beginPath(); c.roundRect(-9, 23, 18, 4, 2); c.fill();
  c.restore();
}

// A little cloud of breath. age 0..1. side: which way she faces, -1, 0 or 1.
export function drawBreath(c, age, side) {
  c.fillStyle = '#fff';
  for (let i = 0; i < 4; i++) {
    c.globalAlpha = .55 * Math.sin(Math.min(1, age * 1.05) * Math.PI);
    c.beginPath(); c.arc((side || .35) * (26 + age * (20 + i * 6)) + i * 2, -50 - age * (12 + i * 7) - i, 3 + age * (6 + i), 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}

// Snow crystals that catch the lantern light. (x, y): where she is. at(tx, ty) gives a tile's corner, and open(tx, ty) is true on the path.
export function drawSparkles(ctx, { x, y, size, t, at, open }) {
  ctx.fillStyle = '#fff6d0';
  for (let ty = Math.floor(y) - 2; ty <= y + 2; ty++) for (let tx = Math.floor(x) - 2; tx <= x + 2; tx++) {
    if (!open(tx, ty)) continue;
    const [sx, sy] = at(tx, ty);
    for (let i = 0; i < 3; i++) {
      const h = Math.abs(Math.sin(tx * 127.1 + ty * 311.7 + i * 74.7) * 43758.5), u = h % 1, v = h * 7 % 1;
      const near = 1 - Math.hypot(tx + u - x, ty + v - y) / 2.4, glint = Math.sin(t * 2.2 + h % 6.28) ** 9;
      if (near <= 0 || glint <= .05) continue;
      const r = size * .055 * glint, px = sx + (.1 + u * .8) * size, py = sy + (.3 + v * .6) * size;
      ctx.globalAlpha = Math.min(1, near * 1.6) * glint;
      ctx.beginPath(); ctx.moveTo(px, py - r * 1.7); ctx.lineTo(px + r * .4, py); ctx.lineTo(px, py + r * 1.7); ctx.lineTo(px - r * .4, py); ctx.fill();
      ctx.beginPath(); ctx.moveTo(px - r * 1.7, py); ctx.lineTo(px, py + r * .4); ctx.lineTo(px + r * 1.7, py); ctx.lineTo(px, py - r * .4); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

const SMALL = .5;

// Deep blue night over the whole screen, with soft holes where there is light.
export function makeNight() {
  const sheet = document.createElement('canvas'), c = sheet.getContext('2d'), hole = document.createElement('canvas');
  hole.width = hole.height = 128;
  const hc = hole.getContext('2d'), g = hc.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.35, 'rgba(0,0,0,.86)'); g.addColorStop(.7, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  hc.fillStyle = g; hc.fillRect(0, 0, 128, 128);
  let w = 0, h = 0;
  return {
    resize(width, height) { w = width; h = height; sheet.width = Math.ceil(w * SMALL); sheet.height = Math.ceil(h * SMALL); },
    // (x, y): her lantern on the screen. glows: other lights, { x, y, r, power }.
    draw(ctx, { x, y, tile, t, glows }) {
      const flick = 1 + Math.sin(t * 7) * .012 + Math.sin(t * 17) * .01, R = tile * 3.5 * flick;
      c.setTransform(SMALL, 0, 0, SMALL, 0, 0);
      c.globalCompositeOperation = 'copy'; c.globalAlpha = 1; c.fillStyle = 'rgba(11,17,66,.54)'; c.fillRect(0, 0, w + 2, h + 2);
      c.globalCompositeOperation = 'destination-out';
      c.drawImage(hole, x - R, y - R, R * 2, R * 2);
      for (const l of glows) { c.globalAlpha = l.power ?? .8; c.drawImage(hole, l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); }
      ctx.drawImage(sheet, 0, 0, sheet.width / SMALL, sheet.height / SMALL);
      const warm = ctx.createRadialGradient(x, y, 0, x, y, R * .95);
      warm.addColorStop(0, 'rgba(255,176,74,.34)'); warm.addColorStop(.5, 'rgba(255,170,80,.16)'); warm.addColorStop(1, 'rgba(255,170,80,0)');
      ctx.fillStyle = warm; ctx.fillRect(x - R, y - R, R * 2, R * 2);
    },
  };
}
