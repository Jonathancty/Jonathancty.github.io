// The camera pulls back from the memory tree: it was all inside a snow globe. Beside it is the note.
import { makeStage } from './stage.js';
import { drawCouple } from './partner.js';
import { BASE, globeLayout, drawGlobe, drawWindow, makeFlurry } from './globe.js';
import { sfx } from './audio.js';

const mix = (a, b, p) => a + (b - a) * p;
const ease = (p) => p * p * (3 - 2 * p);

export function makeEnding(root) {
  const card = root.querySelector('.pop'), title = card.querySelector('h1'), text = card.querySelector('.lead'), tip = root.querySelector('.swipe');
  const canvas = root.querySelector('canvas'), stage = makeStage(root, draw);
  let scene = null, back = 0, flurry = makeFlurry(), wobble = 0, before = 0, size = '', visit = 0;

  function place() {
    const { w, h } = stage;
    if (size === `${w}x${h}`) return;
    size = `${w}x${h}`;
    const { x, y, r, note } = globeLayout(w, h);
    Object.assign(card.style, { left: `${note.left}px`, top: `${note.top}px`, width: `${note.width}px`, maxHeight: `${note.height}px` });
    Object.assign(tip.style, { left: `${x}px`, top: `${y + r * (1 + BASE) + 5}px` });
  }

  function draw(ctx, { w, h, t }) {
    if (!scene) return;
    place();
    const dt = Math.min(.05, Math.max(0, t - before)), end = globeLayout(w, h), p = ease(back);
    before = t;
    flurry.step(dt); wobble *= Math.exp(-dt * 1.8);
    // Shrink by equal steps, so the pull-back feels steady
    const r = scene.r * (end.r / scene.r) ** p, x = mix(scene.x, end.x, p), y = mix(scene.y, end.y, p);
    const glass = Math.min(1, Math.max(0, (back - .3) / .4));
    drawWindow(ctx, { w, h, t, x, sill: y + r * (1 + BASE), r });
    drawGlobe(ctx, { x, y, r, glass, wobble: stage.calm ? 0 : Math.sin(t * 13) * wobble * .07 }, (c) => {
      // Move in on the tree a little, so it fills the glass
      const zoom = mix(1, Math.max(1, scene.r * 1.5 / scene.tall), p), s = r / scene.r * zoom, shift = -scene.focus * p;
      c.scale(s, s); c.translate(0, shift);
      c.fillStyle = '#f7f2f0'; c.fillRect(-scene.r * 2, 0, scene.r * 4, scene.r * 3);
      c.drawImage(scene.canvas, -scene.r, -scene.r, scene.r * 2, scene.r * 2);
      c.save(); c.translate(0, scene.feet); c.scale(scene.k, scene.k);
      drawCouple(c, { dir: 'down', walk: 0, moving: false, t, gap: scene.gap }); c.restore();
      c.translate(0, -shift); c.scale(1 / s, 1 / s);
      flurry.draw(c, r, glass);
    });
  }

  // Swipe or tap the globe to make it snow.
  let from = null;
  const onGlobe = (e) => { const b = canvas.getBoundingClientRect(), g = globeLayout(stage.w, stage.h); return Math.hypot(e.clientX - b.left - g.x, e.clientY - b.top - g.y) < g.r * 1.25; };
  function stir(power) {
    flurry.stir(power); wobble = Math.min(1, wobble + Math.abs(power) * .8);
    sfx('swirl'); tip.classList.add('done');
  }
  canvas.addEventListener('pointerdown', (e) => { from = back === 1 && onGlobe(e) ? { x: e.clientX, y: e.clientY, moved: false } : null; });
  canvas.addEventListener('pointermove', (e) => {
    if (!from || Math.hypot(e.clientX - from.x, e.clientY - from.y) < 36) return;
    stir(e.clientX < from.x ? -.8 : .8);
    from = { x: e.clientX, y: e.clientY, moved: true };
  });
  addEventListener('pointerup', () => { if (from && !from.moved) stir(.6); from = null; });
  addEventListener('pointercancel', () => { from = null; });

  return {
    // picture: what the memory tree left behind. quick: she has seen the pull-back before.
    async show(picture, ending, { quick = false } = {}) {
      const mine = ++visit;
      scene = picture; back = 0; wobble = 0; before = 0; size = ''; flurry = makeFlurry();
      title.textContent = ending.title; text.textContent = ending.text;
      card.hidden = true; tip.hidden = true; tip.classList.remove('done'); card.scrollTop = 0;
      stage.start();
      if (stage.calm) back = 1;
      else {
        if (!quick) await stage.pause(.25);
        await stage.tween(quick ? 1 : 3.2, (p) => { back = p; });
      }
      if (mine !== visit) return;
      sfx('glass');
      card.hidden = tip.hidden = false;
      title.focus({ preventScroll: true });
    },
    stop() { visit++; stage.stop(); },
  };
}
