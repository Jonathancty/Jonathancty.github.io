// Scene changes: a circle that closes and opens, or snow sweeping across.
const ease = (p) => p * p * (3 - 2 * p);
const HALF = .42, HOLD = .06; // seconds: to cover, and to stay covered
const FADE = .15;
const PUFFS = Array.from({ length: 26 }, (_, i) => ({ y: (i + .5) / 26, r: .07 + (i * .618 % 1) * .07, x: (i * .754 % 1) * .12 }));

export function makeWipe(canvas) {
  const ctx = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let busy = false;
  // No keyboard shortcuts past it either
  addEventListener('keydown', (e) => { if (busy) { e.preventDefault(); e.stopPropagation(); } }, true);

  // covered: 0 clear, 1 hidden. leaving: the second half.
  function paint(kind, covered, leaving, at, w, h) {
    ctx.clearRect(0, 0, w, h);
    if (covered <= 0) return;
    if (calm) { ctx.globalAlpha = covered; ctx.fillStyle = '#101638'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; return; }
    if (kind === 'circle') {
      const far = Math.hypot(Math.max(at.x, w - at.x), Math.max(at.y, h - at.y)), r = far * (1 - ease(covered));
      ctx.fillStyle = '#0b1030'; ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.arc(at.x, at.y, Math.max(0, r), 0, Math.PI * 2, true); ctx.fill();
      if (r > 1) { ctx.strokeStyle = '#ffcf70'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(at.x, at.y, r, 0, 7); ctx.stroke(); }
      return;
    }
    // Snow blows in from the left, then its tail follows it out
    const big = Math.max(w, h) * .16, reach = w + big * 3, edge = (leaving ? 1 - covered : covered) * reach - big * 1.5;
    for (const [fill, lag] of [['#b9c4ea', 0], ['#dfe6fa', .5], ['#ffffff', 1]]) {
      const x = leaving ? edge - big * (1 - lag) * .6 : edge - big * lag * .6;
      ctx.fillStyle = fill;
      ctx.beginPath(); if (leaving) ctx.rect(x, 0, w * 2 + big * 4, h); else ctx.rect(-big * 4 - w, 0, x + big * 4 + w, h); ctx.fill();
      for (const p of PUFFS) { ctx.beginPath(); ctx.arc(x + (leaving ? -1 : 1) * p.x * big, p.y * h, p.r * Math.max(w, h), 0, 7); ctx.fill(); }
    }
  }

  // change() runs once, while nothing can be seen. from, to: where the circle closes and opens, { x, y } or a function.
  return function wipe(kind, change, { from, to } = {}) {
    if (busy) return Promise.resolve(false);
    busy = true; canvas.hidden = false;
    const half = calm ? FADE : HALF, dpr = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const spot = (s) => (typeof s === 'function' ? s() : s) ?? { x: w / 2, y: h / 2 };
    let at = spot(from), changed = false, over = false, start = 0, uncover = 0;
    return new Promise((resolve, reject) => {
      const swap = () => {
        if (changed) return;
        changed = true;
        try { change(); at = spot(to); } catch (e) { finish(); reject(e); }
      };
      const finish = () => { if (over) return; over = true; clearTimeout(late); swap(); busy = false; canvas.hidden = true; resolve(true); };
      // If the phone stops drawing (screen off, another app), still get there
      const late = setTimeout(finish, 2000);
      const frame = (now) => {
        if (over) return;
        start ||= now;
        const t = (now - start) / 1000;
        if (t < half) paint(kind, t / half, false, at, w, h);
        else if (!changed) { paint(kind, 1, false, at, w, h); swap(); uncover = 0; } else {
          uncover ||= now; // whatever setting up the new scene took does not eat into the reveal
          const p = (now - uncover) / 1000 - HOLD;
          if (p >= half) { finish(); return; }
          paint(kind, 1 - Math.max(0, p) / half, true, at, w, h);
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  };
}
