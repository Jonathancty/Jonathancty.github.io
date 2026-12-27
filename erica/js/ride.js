// The two shots on board: the train on the viaduct, and the seat by the window.
import { ease, mix } from './film.js';
import { drawCathedral, drawHill, drawHouse, drawArches } from './places.js';
import { drawTrain, windowAt } from './train.js';
import { drawGirl } from './girl.js';
import { drawLantern } from './lantern.js';

const HER = { car: 1, seat: 2 }; // the window with a light in it

export function makeRide({ stage, place, still, sky, moon, snow, ground, pines, light, kept }) {
  return {
    // Across the viaduct, the cathedral behind: one window glows
    bridge(ctx, w, h, p, u) {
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
      if (light.on) {
        const half = Math.max(330, w / u), cx = w * .4 - p * 26 * u, cy = deck - 40 * u;
        light.shot({ kind: 'stone', hy: deck + 20 * u, wl: cy, k: u * .8, moon: [w * .82 - p * 10, h * .2], moonR: 27, ray: .6, mist: .6, dark: .8 });
        light.snow((c) => c.rect(0, deck + 6 * u, w, h));
        light.building(kept('hill2'), [cx - half * .96 * u, cy - 160 * u, half * 1.92 * u, 224 * u]);
        light.building(kept('arches'), [w / 2 - p * 60 * u - w, deck - 30 * u, w * 2, h * .5 + 30 * u]);
        light.clear((c) => c.rect(0, deck - 42 * u, w, 40 * u)); // the train keeps its own light
      }
      for (let i = 0; i < 7; i++) place(((i * 128 - p * 190) * u + w * 3) % (w + 220 * u) - 100 * u, h * .93 + (i % 2) * 24 * u, u * (1.8 + (i % 3) * .3), () => drawHouse(ctx, i + 30));
      pines(ctx, [0, 1, 2, 3].map((i) => [((i * 190 + 60 - p * 260) * u + w * 3) % (w + 240 * u) - 110 * u, h * 1.0, u * 1.5]), '#1d3559');
      snow(ctx, w, h, -60);
    },
    // Close to: she watches the night go by
    window(ctx, w, h, p, u) {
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
      const rock = Math.sin(t * 7) * .9 * k;
      ctx.fillStyle = '#34457f'; ctx.beginPath(); ctx.roundRect(cx - 215 * k, cy - 40 * k, 96 * k, h, 34 * k); ctx.fill(); // her seat
      ctx.fillStyle = '#455a9c'; ctx.beginPath(); ctx.roundRect(cx - 208 * k, cy - 32 * k, 70 * k, h, 28 * k); ctx.fill();
      place(cx - 66 * k, cy + 178 * k + rock, k * 2.6, () => drawGirl(ctx, { dir: 'right', walk: 0, moving: false, t }));
      const table = cy + 152 * k;
      ctx.fillStyle = '#8a5a41'; ctx.fillRect(0, table, w, h); ctx.fillStyle = '#b47c59'; ctx.fillRect(0, table, w, 9 * k);
      place(cx + 92 * k, table - 78 * k + rock, k * 2.9, () => drawLantern(ctx, t * .5));
      const g = ctx.createRadialGradient(cx + 92 * k, table - 30 * k, 8, cx + 92 * k, table - 30 * k, 300 * k);
      g.addColorStop(0, 'rgba(255,190,90,.4)'); g.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const dim = ctx.createLinearGradient(0, table, 0, h); dim.addColorStop(0, 'rgba(10,10,34,0)'); dim.addColorStop(1, 'rgba(10,10,34,.7)'); ctx.fillStyle = dim; ctx.fillRect(0, table, w, h - table);
      if (light.on) {
        const size = k * 2.6, lx = cx + 92 * k, ly = table - 30 * k;
        light.shot({ hy: h * 2, k, size, moon: [left + wide * .58, top + tall * .17], moonR: 18, lamp: [lx, ly, 1], beam: [lx, ly], ray: .1, mist: 0, skin: [.8, .78, .9], rim: .7 });
        light.person(cx - 66 * k, cy + 178 * k + rock, size, (c) => drawGirl(c, { dir: 'right', walk: 0, moving: false, t }), { long: 0, reach: 62 });
        light.clear((c) => c.rect(0, table, w, h));
      }
    },
  };
}
