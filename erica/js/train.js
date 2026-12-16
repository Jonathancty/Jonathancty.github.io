// The train, side on. Wheels stand on (0, 0). It travels to the right.
import { drawGirl } from './girl.js';
import { drawPartner } from './partner.js';

const LONG = 210, TALL = 58;
export const CARRIAGE = LONG + 4;

function carriage(c, { t, girl, both, bright, front }) {
  const body = c.createLinearGradient(0, -TALL, 0, 0);
  body.addColorStop(0, '#3a4f8f'); body.addColorStop(.5, '#27376c'); body.addColorStop(1, '#1a2449');
  c.fillStyle = '#0f1530'; for (const x of [34, 56, LONG - 56, LONG - 34]) { c.beginPath(); c.arc(x, -5, 6.5, 0, 7); c.fill(); }
  c.fillStyle = body; c.beginPath(); c.moveTo(3, -8); c.lineTo(3, -TALL + 5); c.quadraticCurveTo(3, -TALL, 9, -TALL);
  if (front) { c.lineTo(LONG - 46, -TALL); c.bezierCurveTo(LONG - 10, -TALL + 2, LONG + 6, -26, LONG + 10, -13); c.lineTo(LONG + 8, -8); } else { c.lineTo(LONG - 6, -TALL); c.quadraticCurveTo(LONG, -TALL, LONG, -TALL + 5); c.lineTo(LONG, -8); }
  c.fill();
  c.fillStyle = '#e9b64f'; c.fillRect(3, -20, LONG - (front ? 0 : 3), 2.6); // a gold line
  c.strokeStyle = '#f1f4ff'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(8, -TALL - .5); c.lineTo(LONG - (front ? 46 : 7), -TALL - .5); c.stroke();
  const seats = front ? 4 : 5;
  for (let i = 0; i < seats; i++) {
    const x = 34 + i * 30, his = both && girl !== null && girl + 1 === i, hers = girl === i || his;
    c.save(); c.beginPath(); c.roundRect(x, -48, 23, 22, 4); c.clip();
    c.fillStyle = hers ? '#ffd27a' : bright ? '#8f8a8c' : '#44527f'; c.fillRect(x, -48, 23, 22);
    if (hers) { c.save(); c.translate(x + 10, -12); c.scale(.34, .34); if (his) drawPartner(c, { dir: 'left', walk: 0, moving: false, t }); else drawGirl(c, { dir: 'right', walk: 0, moving: false, t, lantern: true }); c.restore(); }
    c.restore();
    if (hers) { const g = c.createRadialGradient(x + 11, -37, 4, x + 11, -37, 52); g.addColorStop(0, 'rgba(255,205,110,.5)'); g.addColorStop(1, 'rgba(255,205,110,0)'); c.fillStyle = g; c.fillRect(x - 42, -90, 106, 106); }
  }
  c.fillStyle = '#31437f'; for (const x of front ? [12] : [12, LONG - 24]) { c.beginPath(); c.roundRect(x, -50, 14, 42, 3); c.fill(); c.fillStyle = bright ? '#a39a92' : '#50608f'; c.fillRect(x + 3, -46, 8, 14); c.fillStyle = '#31437f'; }
  if (front) {
    c.fillStyle = '#141b3a'; c.beginPath(); c.moveTo(LONG - 40, -50); c.quadraticCurveTo(LONG - 16, -48, LONG - 4, -28); c.lineTo(LONG - 34, -28); c.fill();
    c.fillStyle = '#fff6d0'; c.beginPath(); c.ellipse(LONG + 4, -15, 4, 3, 0, 0, 7); c.fill();
  }
}

// nose: where its front is, in units to the right of (0, 0). her: the window with the light in it, or null. her.both: someone sits across from her.
export function drawTrain(c, { nose, cars = 4, her = null, bright = false, t }) {
  c.fillStyle = '#10162f'; c.fillRect(nose - cars * CARRIAGE + 20, -48, cars * CARRIAGE - 80, 38); // the joins between carriages
  for (let i = cars - 1; i >= 0; i--) {
    c.save(); c.translate(nose - LONG - i * CARRIAGE, 0);
    carriage(c, { t, front: i === 0, bright, girl: her?.car === i ? her.seat : null, both: her?.both }); c.restore();
  }
  // Headlight beam
  const g = c.createLinearGradient(nose, 0, nose + 230, 0);
  g.addColorStop(0, 'rgba(255,240,190,.55)'); g.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(nose + 6, -17); c.lineTo(nose + 230, -46); c.lineTo(nose + 230, 12); c.lineTo(nose + 6, -12); c.fill();
}
// Where a window is, measured from the nose.
export const windowAt = ({ car, seat }) => -LONG - car * CARRIAGE + 34 + seat * 30 + 11.5;
