// The two shots on board that both films share: the train on the viaduct, and the seat by the window.
// home: they are both on it, going back the other way.
import { ease, mix, part } from './film.js';
import { drawCathedral, drawHill, drawHouse, drawArches } from './places.js';
import { drawTrain, windowAt } from './train.js';
import { drawGirl } from './girl.js';
import { drawPartner } from './partner.js';
import { drawLantern } from './lantern.js';
import { drawHeart } from './art.js';

const HER = { car: 1, seat: 2 }; // the window with a light in it

export function makeRide({ stage, place, still, sky, moon, snow, ground, pines }, home = false) {
  return {
    // Across the viaduct, the cathedral behind: one window glows
    bridge(ctx, w, h, played, u) {
      const p = home ? 1 - played : played, way = home ? -1 : 1; // the way home is the same view, the other way round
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
      place(x, deck - 5 * u, k, () => { ctx.scale(way, 1); drawTrain(ctx, { nose: -windowAt(HER), cars: 5, her: { ...HER, both: home }, t: stage.t }); });
      ctx.fillStyle = '#fff'; // snow kicked up behind the wheels
      for (let i = 0; i < 26; i++) { const a = (stage.t * 1.6 + i * .618) % 1; ctx.globalAlpha = (1 - a) * .6; ctx.beginPath(); ctx.arc(x - way * ((i * 31 % 420) * k + a * 40 * u), deck - 8 * u - a * 14 * u, (1 + a * 4) * u, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 7; i++) place(((i * 128 - p * 190) * u + w * 3) % (w + 220 * u) - 100 * u, h * .93 + (i % 2) * 24 * u, u * (1.8 + (i % 3) * .3), () => drawHouse(ctx, i + 30));
      pines(ctx, [0, 1, 2, 3].map((i) => [((i * 190 + 60 - p * 260) * u + w * 3) % (w + 240 * u) - 110 * u, h * 1.0, u * 1.5]), '#1d3559');
      snow(ctx, w, h, -60 * way);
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
      ctx.globalAlpha = home ? 0 : .12; place(cx + 128 * k, cy + 150 * k, k * 2, () => { ctx.scale(-1, 1); drawGirl(ctx, { dir: 'right', walk: 0, moving: false, t }); }); ctx.globalAlpha = 1; // her reflection
      ctx.restore();
      const rock = Math.sin(t * 7) * .9 * k;
      if (home) {
        ctx.fillStyle = '#34457f'; ctx.beginPath(); ctx.roundRect(cx - 168 * k, cy + 4 * k, 262 * k, h, 40 * k); ctx.fill(); // one seat for two
        ctx.fillStyle = '#455a9c'; for (const x of [-158, -32]) { ctx.beginPath(); ctx.roundRect(cx + x * k, cy + 14 * k, 116 * k, h, 32 * k); ctx.fill(); }
        // Little by little she falls asleep on the shoulder beside her
        const lean = ease(part(p, .18, .5)), asleep = p > .55;
        place(cx + 44 * k, cy + 180 * k + rock, k * 2.3, () => drawPartner(ctx, { dir: 'down', walk: 0, moving: false, t }));
        place(cx + mix(-104, -90, lean) * k, cy + 194 * k + rock, k * 2.3, () => { ctx.rotate(lean * .2); drawGirl(ctx, { dir: 'down', walk: 0, moving: false, t: asleep ? 0 : 1 + t % 2 }); });
        const up = part(p, .6, 1); // a small heart
        if (up > 0) { ctx.globalAlpha = Math.min(1, up * 5) * Math.min(1, (1 - up) * 4); place(cx - 14 * k, cy - (72 + up * 34) * k, k * .8, () => drawHeart(ctx)); ctx.globalAlpha = 1; }
      } else {
        ctx.fillStyle = '#34457f'; ctx.beginPath(); ctx.roundRect(cx - 215 * k, cy - 40 * k, 96 * k, h, 34 * k); ctx.fill(); // her seat
        ctx.fillStyle = '#455a9c'; ctx.beginPath(); ctx.roundRect(cx - 208 * k, cy - 32 * k, 70 * k, h, 28 * k); ctx.fill();
        place(cx - 66 * k, cy + 178 * k + rock, k * 2.6, () => drawGirl(ctx, { dir: 'right', walk: 0, moving: false, t }));
      }
      const table = cy + 152 * k, lamp = home ? 146 : 92;
      ctx.fillStyle = '#8a5a41'; ctx.fillRect(0, table, w, h); ctx.fillStyle = '#b47c59'; ctx.fillRect(0, table, w, 9 * k);
      place(cx + lamp * k, table - 78 * k + rock, k * 2.9, () => drawLantern(ctx, t * .5));
      const g = ctx.createRadialGradient(cx + lamp * k, table - 30 * k, 8, cx + lamp * k, table - 30 * k, 300 * k);
      g.addColorStop(0, 'rgba(255,190,90,.4)'); g.addColorStop(1, 'rgba(255,190,90,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const dim = ctx.createLinearGradient(0, table, 0, h); dim.addColorStop(0, 'rgba(10,10,34,0)'); dim.addColorStop(1, 'rgba(10,10,34,.7)'); ctx.fillStyle = dim; ctx.fillRect(0, table, w, h - table);
    },
  };
}
