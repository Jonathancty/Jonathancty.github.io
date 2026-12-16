// The places on the way home. Everything stands on (0, 0); units are about one phone pixel.
import { rng } from './maze.js';
import { poly, rect, arch, snowline } from './places.js';
import { drawHeart, star } from './art.js';

const dot = (c, fill, x, y, r) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const line = (c, stroke, width, ...pts) => { c.strokeStyle = stroke; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); };

// A great pale minster from the west: two tall towers full of pinnacles, a heart in the window between them. 210 wide, 262 tall.
export function drawMinster(c) {
  const pale = '#d9cba8', shade = '#b7a582', dark = '#8f7f66', glass = '#ffd98c';
  const spire = (x, y, tall, w = 5) => { poly(c, pale, [x - w / 2, y], [x, y - tall], [x + w / 2, y]); dot(c, '#f5f7ff', x, y - tall, 1.4); };
  // The broad lantern tower behind
  rect(c, '#a89775', -38, -214, 76, 120);
  for (const x of [-18, 18]) { arch(c, '#6d6152', x, -128, 22, 66); arch(c, '#e9bd74', x, -130, 15, 56); }
  for (let x = -38; x <= 38; x += 9.5) rect(c, '#a89775', x - 2.5, -220, 5, 8);
  snowline(c, 2.5, [-38, -214], [38, -214]);
  // The nave
  rect(c, shade, -46, -150, 92, 150); poly(c, pale, [-46, -148], [0, -186], [46, -148]); snowline(c, 4, [-46, -149], [0, -187], [46, -149]);
  arch(c, dark, 0, -44, 56, 116); arch(c, glass, 0, -46, 49, 106);
  for (const x of [-17, -8.5, 0, 8.5, 17]) line(c, pale, 2.4, [x, -46], [x, -104 - (17 - Math.abs(x)) * .3]);
  c.save(); c.translate(0, -119); c.scale(.62, .62); drawHeart(c, '#ff9d7a'); c.strokeStyle = pale; c.lineWidth = 6; c.stroke(); c.restore();
  arch(c, dark, 0, 0, 34, 42); arch(c, '#5a3a30', 0, 0, 25, 35); rect(c, '#3f2823', -.8, -32, 1.6, 32);
  // The two west towers
  for (const s of [-1, 1]) {
    const x = s * 70;
    rect(c, s < 0 ? pale : '#cfc09c', x - 26, -232, 52, 232);
    for (const b of [-26, -1, 24]) { rect(c, shade, x + b - 1, -232, 5, 232); for (const y of [-76, -150]) rect(c, '#efe4c6', x + b - 2, y, 7, 4); }
    for (const y of [-82, -158]) rect(c, dark, x - 26, y, 52, 2.5);
    for (const d of [-12, 13]) {
      arch(c, dark, x + d, -8, 17, 62); arch(c, '#c99d5f', x + d, -10, 11, 52);
      arch(c, dark, x + d, -90, 17, 56); arch(c, glass, x + d, -92, 11, 47);
      arch(c, dark, x + d, -166, 18, 56); arch(c, '#5d5670', x + d, -168, 12, 48);
    }
    for (let i = 0; i <= 6; i++) rect(c, pale, x - 26 + i * 7.7, -238, 4.4, 7);
    for (const d of [-25, -8, 9, 26]) spire(x + d, -234, Math.abs(d) > 20 ? 26 : 18);
    snowline(c, 2.5, [x - 25, -233], [x + 25, -233]);
  }
  rect(c, '#eef2ff', -100, -3, 200, 5);
}

// A crooked old timber house whose upper floors reach out over the street. side: which way it leans.
export function drawTimber(c, seed, w = 78, side = 1) {
  const r = rng(seed), beam = '#3d2a2c', wall = ['#e9dcc4', '#dfcfb3', '#e4c9b0'][Math.floor(r() * 3)];
  c.save(); c.transform(1, 0, side * .035, 1, 0, 0);
  for (const [y, h, out] of [[0, 48, 0], [-48, 44, 6], [-92, 42, 12]]) {
    const a = -w / 2 - out, b = w / 2 + out;
    rect(c, y ? wall : '#5b3b3a', a, y - h, b - a, h);
    if (!y) { // the shop
      rect(c, '#2d1d22', a + 5, -40, w * .6, 34); rect(c, '#ffd27a', a + 8, -37, w * .6 - 6, 26);
      for (let i = 1; i < 4; i++) rect(c, '#4a2e2e', a + 8 + i * (w * .6 - 6) / 4, -37, 2, 26);
      rect(c, '#2f5f58', b - 24, -38, 17, 38); dot(c, '#e9b64f', b - 11, -18, 1.6);
      poly(c, ['#a8323d', '#2f6f5f', '#3c5590'][Math.floor(r() * 3)], [a, -48], [b, -48], [b + 5, -39], [a - 5, -39]);
      continue;
    }
    const bay = (b - a - 4) / 4;
    for (let i = 0; i <= 4; i++) rect(c, beam, a + i * bay, y - h, 4, h);
    rect(c, beam, a, y - 4, b - a, 5); rect(c, beam, a, y - h, b - a, 4);
    line(c, beam, 3, [a + 2, y - 4], [a + bay, y - h + 4]); line(c, beam, 3, [b - 2, y - 4], [b - bay, y - h + 4]);
    for (const i of [1, 2]) {
      const x = a + i * bay + 5, wide = bay - 6;
      rect(c, beam, x, y - h + 8, wide + 2, h - 18); rect(c, r() > .25 ? '#ffd27a' : '#39456f', x + 1, y - h + 9, wide, h - 20); rect(c, beam, x + wide / 2, y - h + 8, 1.6, h - 18);
    }
  }
  const a = -w / 2 - 12, b = w / 2 + 12;
  poly(c, wall, [a, -133], [0, -176], [b, -133]); line(c, beam, 4, [a, -133], [b, -133]); line(c, beam, 4, [0, -172], [0, -133]); line(c, beam, 3, [a * .5, -152], [0, -133], [b * .5, -152]);
  snowline(c, 9, [a - 5, -134], [0, -180], [b + 5, -134]); c.restore();
}

// A grand town hall behind its columns, with a domed clock tower. 320 wide, 326 tall.
export function drawTownHall(c) {
  const s = '#c2a47a', d = '#9a7d5b', l = '#dcc399', black = '#5c4a44', slate = '#6b7899';
  // The tower: a square base, columns, the clock, and the dome
  rect(c, d, -34, -176, 68, 90); rect(c, l, -38, -178, 76, 5);
  rect(c, black, -28, -226, 56, 50); for (let x = -29; x <= 24; x += 10.4) rect(c, l, x, -224, 5, 48);
  rect(c, l, -33, -230, 66, 6); snowline(c, 2.5, [-32, -231], [32, -231]);
  c.fillStyle = slate; c.beginPath(); c.moveTo(-22, -256); c.bezierCurveTo(-22, -284, -8, -286, -6, -293); c.lineTo(6, -293); c.bezierCurveTo(8, -286, 22, -284, 22, -256); c.fill();
  rect(c, s, -22, -258, 44, 29); dot(c, '#6d5645', 0, -243, 12.5); dot(c, '#fff3c8', 0, -243, 10.5); line(c, '#3d2c38', 1.6, [0, -250.5], [0, -243], [5, -240]);
  for (const x of [-25, 25]) { rect(c, l, x - 3, -254, 6, 24); dot(c, '#f5f7ff', x, -255, 3.4); }
  line(c, '#eef2ff', 3, [-19, -265], [-14, -277], [-7, -287]); rect(c, l, -5, -302, 10, 10); poly(c, slate, [-6, -302], [0, -316], [6, -302]); rect(c, '#e9b64f', -.8, -326, 1.6, 12);
  // The hall
  rect(c, s, -150, -92, 300, 92); rect(c, d, -150, -12, 300, 12); rect(c, l, -156, -98, 312, 8); rect(c, s, -146, -110, 292, 12);
  for (let x = -146; x < 146; x += 9) rect(c, l, x, -108, 3.4, 9);
  rect(c, l, -150, -112, 300, 3); snowline(c, 4, [-149, -113], [149, -113]);
  for (const x of [-148, -100, -54, 54, 100, 148]) { rect(c, l, x - 3, -122, 6, 10); dot(c, '#f5f7ff', x, -124, 4); }
  for (const x of [-132, -112, -92, 92, 112, 132]) { rect(c, l, x - 8.5, -88, 2.5, 76); rect(c, l, x + 6, -88, 2.5, 76); arch(c, '#ffd98c', x, -52, 9, 30); arch(c, '#ffd98c', x, -14, 9, 30); }
  // The deep porch and its steps
  rect(c, black, -76, -90, 152, 78);
  for (const x of [-50, -25, 0, 25, 50]) arch(c, x ? '#ffcf80' : '#ffe2a0', x, -12, 12, x ? 46 : 56);
  for (let i = 0; i < 8; i++) { const x = -73 + i * 20.2; rect(c, l, x - 1, -86, 7, 74); rect(c, '#efdcb5', x - 2.5, -90, 10, 5); rect(c, '#efdcb5', x - 2.5, -14, 10, 4); rect(c, d, x + 4, -84, 2, 70); }
  for (let i = 0; i < 4; i++) { rect(c, i % 2 ? '#cdb48c' : '#b99d74', -84 - i * 7, -12 + i * 4, 168 + i * 14, 4); rect(c, '#eef2ff', -84 - i * 7, -12 + i * 4, 168 + i * 14, 1.3); }
  for (const side of [-1, 1]) { // the stone lions
    c.save(); c.translate(side * 118, 4); c.scale(side, 1); rect(c, '#7e7285', -17, -9, 34, 13);
    c.fillStyle = '#cfc6c9'; c.beginPath(); c.ellipse(2, -15, 14, 6, 0, 0, 7); c.fill();
    dot(c, '#b7abb1', -10, -20, 7); dot(c, '#dcd4d5', -12, -20, 4.4); line(c, '#fff', 2.4, [-5, -21], [10, -21]); c.restore();
  }
}

// A market stall with a striped roof. 84 wide.
export function drawStall(c, seed, t) {
  const r = rng(seed), colour = ['#c8404a', '#2f7d68', '#3f5fa5'][seed % 3];
  rect(c, '#4a3034', -38, -58, 76, 34); rect(c, '#ffd27a', -35, -55, 70, 31);
  for (let i = 0; i < 6; i++) { const x = -28 + i * 11; line(c, '#8a5a41', 1, [x, -55], [x, -48]); dot(c, ['#e0505a', '#f2b544', '#58a673', '#8fc7ff'][Math.floor(r() * 4)], x, -45, 3.6); }
  rect(c, '#7a4d3b', -40, -25, 80, 25); rect(c, '#9c6a4d', -42, -28, 84, 5);
  for (const x of [-20, 0, 20]) rect(c, '#5f3b30', x, -23, 1.5, 23);
  for (const x of [-40, 37]) rect(c, '#5f3b30', x, -62, 3, 62);
  for (let i = 0; i < 8; i++) {
    const x = -46 + i * 11.5;
    c.fillStyle = i % 2 ? '#fff6ee' : colour; c.beginPath(); c.moveTo(x * .84, -78); c.lineTo((x + 11.5) * .84, -78); c.lineTo(x + 11.5, -58); c.arc(x + 5.75, -58, 5.75, 0, Math.PI); c.fill();
  }
  snowline(c, 7, [-38, -80], [38, -80]);
  for (let i = 0; i < 9; i++) { c.globalAlpha = .7 + Math.sin(t * 3 + i * 2 + seed) * .3; dot(c, '#ffe39a', -42 + i * 10.5, -50 + (i % 2) * 2, 1.9); }
  c.globalAlpha = 1;
}

// A white bandstand with a pointed roof, lit for the evening. 74 wide, 92 tall.
export function drawBandstand(c, t) {
  const white = '#fbfbff';
  rect(c, '#8e93b5', -32, -8, 64, 8); rect(c, '#eef2ff', -34, -10, 68, 3); rect(c, 'rgba(255,214,130,.55)', -28, -44, 56, 34);
  for (const x of [-29, -15, 0, 15, 29]) rect(c, white, x - 1.4, -46, 2.8, 37);
  for (let x = -28; x < 29; x += 4) rect(c, white, x, -20, 1.1, 10);
  rect(c, white, -30, -21, 60, 2);
  c.fillStyle = '#6a7192'; c.beginPath(); c.moveTo(-38, -45); c.quadraticCurveTo(-10, -56, -4, -76); c.lineTo(4, -76); c.quadraticCurveTo(10, -56, 38, -45); c.fill();
  c.strokeStyle = '#f4f6ff'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-36, -47); c.quadraticCurveTo(-11, -57, -4, -76); c.moveTo(36, -47); c.quadraticCurveTo(11, -57, 4, -76); c.stroke();
  rect(c, white, -1, -90, 2, 15); dot(c, '#e9b64f', 0, -90, 2.2);
  for (let i = 0; i < 9; i++) { c.globalAlpha = .7 + Math.sin(t * 3 + i) * .3; dot(c, ['#ffcf70', '#ff8a8a', '#8fc7ff'][i % 3], -34 + i * 8.5, -42, 2); }
  c.globalAlpha = 1;
}

// A wooded hill, higher on the left, and a long row of tall bare poplars before it. Reaches half each way.
export function drawPoplars(c, half) {
  const r = rng(31);
  for (const [fill, y, size, gap] of [['#54507f', -46, 34, 17], ['#474573', -22, 26, 15]]) for (let x = -half; x < half + 20; x += gap) {
    const up = y - 26 * Math.max(0, -x / half) - r() * 10;
    c.fillStyle = fill; c.beginPath(); c.ellipse(x, up, size * .62, size, 0, 0, 7); c.fill(); rect(c, fill, x - 12, up, 24, -up);
    c.fillStyle = 'rgba(232,236,255,.2)'; c.beginPath(); c.ellipse(x - 2, up - size * .62, size * .34, size * .24, 0, 0, 7); c.fill();
  }
  for (let x = -half * .42; x < half * .5; x += 12 + r() * 4) {
    const tall = 98 + r() * 26;
    line(c, '#8d7a86', 2, [x, 0], [x, -tall]);
    for (let y = -24; y > -tall + 4; y -= 5) {
      const out = 5.5 * Math.sin(Math.PI * Math.min(1, -y / tall * .86 + .12));
      line(c, r() > .5 ? '#a08a90' : '#7c6d84', 1, [x, y], [x - out, y - 11]); line(c, '#94818c', 1, [x, y], [x + out, y - 11]);
    }
    line(c, 'rgba(240,243,255,.65)', 1.2, [x - 1.5, -tall * .5], [x - 1, -tall + 3]);
  }
}

// A wide bare tree with snow along its branches. About 200 tall.
export function drawBareTree(c) {
  const r = rng(77), twigs = [];
  const grow = (x, y, angle, long, thick) => {
    const x2 = x + Math.cos(angle) * long, y2 = y + Math.sin(angle) * long;
    twigs.push([x, y, x2, y2, thick]);
    if (long < 9) return;
    const many = long > 30 ? 3 : 2;
    for (let i = 0; i < many; i++) grow(x2, y2, angle + (i / (many - 1) - .5) * (1 + r() * .5) + (r() - .5) * .2, long * (.66 + r() * .14), thick * .62);
  };
  grow(0, 2, -1.56, 56, 13);
  for (const [x, y, x2, y2, thick] of twigs) line(c, '#3a3350', thick, [x, y], [x2, y2]);
  for (const [x, y, x2, y2, thick] of twigs) if (thick > 1.3 && Math.abs(x2 - x) > Math.abs(y2 - y) * .35) line(c, '#e8ecff', Math.max(1, thick * .3), [x, y - thick * .4], [x2, y2 - thick * .3]);
}

// A deer standing in the snow. 75 tall with its antlers.
export function drawDeer(c, t) {
  const coat = '#8a5f4d', dark = '#6a463b', pale = '#ead0b4', black = '#2b1d20';
  for (const [x, fill] of [[-13, dark], [11, dark], [-17, coat], [7, coat]]) rect(c, fill, x, -24, 4, 24);
  c.fillStyle = coat; c.beginPath(); c.ellipse(-3, -29, 19, 10, -.06, 0, 7); c.fill();
  for (const [x, y] of [[-12, -33], [-5, -35], [2, -33], [-8, -29]]) dot(c, pale, x, y, 1.3);
  dot(c, '#f6ece0', -22, -31, 3.6); poly(c, coat, [6, -34], [15, -54], [23, -50], [15, -25]);
  c.save(); c.translate(19, -54 + Math.sin(t * 1.4) * 1.2);
  for (const s of [-1, 1]) {
    line(c, '#cdb08c', 2, [s * 3, -5], [s * 8, -15], [s * 5, -23]); line(c, '#cdb08c', 1.7, [s * 7.5, -14], [s * 13, -19]);
    c.fillStyle = coat; c.beginPath(); c.ellipse(s * 9, -4, 5, 2.6, s * -.4, 0, 7); c.fill();
  }
  c.fillStyle = coat; c.beginPath(); c.ellipse(0, 0, 7, 8.5, 0, 0, 7); c.fill();
  c.fillStyle = pale; c.beginPath(); c.ellipse(0, 5, 4.4, 3.8, 0, 0, 7); c.fill(); dot(c, black, 0, 3.4, 1.8);
  for (const x of [-3.6, 3.6]) { if (t % 3.1 < .13) rect(c, black, x - 1.5, -2, 3, 1); else dot(c, black, x, -1.6, 1.5); }
  c.restore();
}

// Two swans on the water whose necks make a heart. 100 wide.
export function drawSwans(c, t) {
  c.save(); c.translate(0, Math.sin(t * 1.6) * 1.5);
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(26, 9, 24, 4, 0, 0, 7); c.fill();
    c.fillStyle = '#fbfbff'; c.beginPath(); c.moveTo(8, 4); c.quadraticCurveTo(26, 13, 44, 2); c.quadraticCurveTo(54, -10, 50, -15); c.quadraticCurveTo(38, -17, 24, -10); c.quadraticCurveTo(12, -6, 8, 4); c.fill();
    c.strokeStyle = '#fbfbff'; c.lineWidth = 5.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(13, 0); c.bezierCurveTo(28, -20, 12, -40, 5, -27); c.stroke();
    poly(c, '#f2a03d', [4, -29], [0, -20], [7, -24]); c.restore();
  }
  c.restore();
}

// Our tree from far away, still lit.
export function drawFarTree(c, t) {
  for (const [a, half] of [[0, 36], [-27, 28], [-54, 19]]) poly(c, '#2f7767', [0, a - 46], [half, a], [-half, a]);
  for (let i = 0; i < 15; i++) { const d = i / 15, side = ((i * .618) % 1 - .5) * 1.5; c.globalAlpha = .7 + Math.sin(t * 3 + i * 2) * .3; dot(c, ['#ff8a8a', '#ffe08a', '#a9d4ff'][i % 3], side * (6 + d * 30), -88 + d * 82, 3); }
  c.globalAlpha = 1; star(c, 0, -102, 12, '#ffdf6b');
}

// A string of bulbs hanging between two points.
export function drawString(c, [x1, y1], [x2, y2], sag, t, size = 3) {
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag * 2, n = Math.max(4, Math.round(Math.hypot(x2 - x1, y2 - y1) / (size * 5.5)));
  c.strokeStyle = 'rgba(20,22,52,.8)'; c.lineWidth = size * .4; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke();
  for (let i = 1; i < n; i++) {
    const p = i / n, q = 1 - p, x = q * q * x1 + 2 * p * q * cx + p * p * x2, y = q * q * y1 + 2 * p * q * cy + p * p * y2 + size * .8, a = .75 + Math.sin(t * 3 + i * 1.8) * .25;
    c.globalAlpha = a * .3; dot(c, '#ffd98c', x, y, size * 2.3);
    c.globalAlpha = a; dot(c, ['#ffe39a', '#ff9a8f', '#ffe39a', '#a9d4ff'][i % 4], x, y, size);
  }
  c.globalAlpha = 1;
}
