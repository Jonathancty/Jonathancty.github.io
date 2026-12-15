// Footprints in the snow behind her. They fill in again after a while.
export function makeTrail({ life = 8, gap = .34, most = 60 } = {}) {
  let prints = [], last = null, left = false;
  return {
    get prints() { return prints; },
    clear() { prints = []; last = null; },
    // Call with where she stands, in tiles, every time she moves.
    walk(x, y, dir, onIce) {
      const d = last ? Math.hypot(x - last.x, y - last.y) : 0;
      if (!last || d > 1 || onIce) { last = { x, y }; return; } // a new place, or nothing to press into
      if (d < gap) return;
      last = { x, y }; left = !left;
      const s = left ? -.1 : .1, flat = dir === 'left' || dir === 'right';
      prints.push({ x: x + (flat ? 0 : s), y: y + .22 + (flat ? s * .6 : 0), flat, left, age: 0 });
      if (prints.length > most) prints.shift();
    },
    step(dt) {
      for (const p of prints) p.age += dt;
      if (prints[0]?.age >= life) prints = prints.filter((p) => p.age < life);
    },
    // ox, oy, size: the camera and tile size in the canvas's own pixels.
    draw(ctx, ox, oy, size) {
      ctx.fillStyle = '#8f97cc';
      for (const p of prints) {
        ctx.globalAlpha = .6 * Math.min(1, (life - p.age) / 3);
        ctx.beginPath(); ctx.ellipse(p.x * size - ox, p.y * size - oy, size * (p.flat ? .085 : .05), size * (p.flat ? .045 : .075), 0, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
}
