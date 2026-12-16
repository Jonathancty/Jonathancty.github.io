// The places in the opening film. Everything stands on (0, 0); units are about one phone pixel.
import { rng } from './maze.js';

const STONE = ['#a98a5f', '#b99a6b', '#97794f', '#8a7054', '#c2a678'];
export const poly = (c, fill, ...pts) => { c.fillStyle = fill; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); };
export const rect = (c, fill, x, y, w, h) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
export const snowline = (c, width, ...pts) => { c.strokeStyle = '#f3f5ff'; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); };

// Uneven blocks of sandstone inside the current clip.
function blocks(c, x, y, w, h, seed, bw = 13, bh = 6) {
  const r = rng(seed);
  for (let row = 0; row * bh < h; row++) for (let at = -(row % 2) * bw * .5 - r() * 4; at < w;) {
    const wide = bw * (.7 + r() * .8);
    c.fillStyle = STONE[Math.floor(r() * STONE.length)];
    c.fillRect(x + at, y + row * bh, wide - .7, bh - .7); at += wide;
  }
}
function stoneShape(c, seed, ...pts) {
  c.save(); c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath();
  c.fillStyle = '#6f5840'; c.fill(); c.clip();
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys);
  blocks(c, x, y, Math.max(...xs) - x, Math.max(...ys) - y, seed);
  c.restore();
}
// A pointed or round-topped window, lit from inside.
export function arch(c, fill, x, y, w, h) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h + w * .6);
  c.quadraticCurveTo(x - w / 2, y - h + w * .15, x, y - h); c.quadraticCurveTo(x + w / 2, y - h + w * .15, x + w / 2, y - h + w * .6); c.lineTo(x + w / 2, y); c.fill();
}
const teeth = (c, fill, x, y, w, n, size) => { const step = w / (n * 2 - 1); for (let i = 0; i < n; i++) rect(c, fill, x + i * step * 2, y - size, step, size + .5); };

// The great cathedral on its hill, floodlit at night: two west towers, the tall central tower, and spires at the east end.
export function drawCathedral(c) {
  const lit = c.createLinearGradient(0, 0, 0, -145);
  lit.addColorStop(0, '#e2b06a'); lit.addColorStop(.45, '#c0925f'); lit.addColorStop(1, '#8f7266');
  const shade = c.createLinearGradient(0, 0, 0, -145);
  shade.addColorStop(0, '#a9784a'); shade.addColorStop(1, '#5f4c52');
  const dark = '#4b3640', glow = '#ffdf94', roof = '#8d97b8';
  // Long nave and quire, with snowy roofs
  poly(c, roof, [-128, -34], [-122, -48], [8, -48], [8, -34]); poly(c, roof, [8, -35], [14, -50], [84, -50], [92, -35]);
  snowline(c, 3, [-121, -48], [4, -48]); snowline(c, 3, [15, -50], [84, -50]);
  rect(c, lit, -128, -34, 222, 34); rect(c, shade, -128, -18, 222, 2);
  poly(c, '#a5aecb', [-128, -18], [-124, -23], [92, -23], [92, -18]);
  for (let i = 0; i < 9; i++) if (i < 5 || i > 6) arch(c, i % 3 === 1 ? glow : dark, -116 + i * 24, -24, 4.5, 8);
  for (let i = 0; i < 9; i++) if (i < 4 || i === 7) arch(c, glow, -116 + i * 24, -3, 6, 12);
  // West towers, the far one a little behind
  for (const [x, w, top, face] of [[-125, 28, -77, shade], [-166, 39, -80, lit]]) {
    rect(c, face, x, top, w, -top);
    rect(c, dark, x, top + 22, w, 1); rect(c, dark, x, top + 40, w, 1);
    for (let i = 0; i < 3; i++) { arch(c, dark, x + w * (.2 + i * .3), top + 20, w * .17, 12); arch(c, dark, x + w * (.2 + i * .3), top + 38, w * .17, 11); arch(c, i === 1 ? glow : dark, x + w * (.2 + i * .3), top + 62, w * .17, 14); }
    teeth(c, face, x, top, w, 6, 3);
    for (let i = 0; i < 4; i++) { const px = x + i * (w - 3) / 3; poly(c, face, [px, top], [px + 1.5, top - 12], [px + 3, top]); }
    snowline(c, 1.6, [x + 1, top - .5], [x + w - 1, top - .5]);
  }
  // Transept, with its big window
  poly(c, lit, [-57, 0], [-57, -42], [-37, -56], [-17, -44], [2, -44], [2, 0]);
  snowline(c, 2.6, [-57, -43], [-37, -57], [-18, -45]);
  arch(c, dark, -37, -8, 17, 24); arch(c, glow, -37, -9, 14, 21); c.strokeStyle = dark; c.lineWidth = 1;
  c.beginPath(); for (const x of [-40.5, -37, -33.5]) { c.moveTo(x, -9); c.lineTo(x, -27); } c.stroke();
  // Stone courses, buttresses and the shadow at the foot of the walls
  c.globalAlpha = .16; for (let y = -42; y < 0; y += 4) rect(c, dark, -128, y, 292, .8); c.globalAlpha = 1;
  for (let x = -114; x < 90; x += 12) if (x < -60 || x > 30) rect(c, '#b98a58', x - 6.5, -18, 2, 18);
  // Central tower
  rect(c, lit, -29, -101, 58, 101); rect(c, shade, 17, -101, 12, 64); rect(c, lit, -27, -138, 54, 38); rect(c, shade, 17, -138, 10, 38);
  for (const x of [-28, 15, 27]) rect(c, '#d8ab74', x - 1.6, -134, 3.2, 96);
  rect(c, dark, -28, -101, 56, 1.4); rect(c, dark, -28, -64, 56, 1);
  for (const x of [-14, 1]) { arch(c, dark, x, -106, 9, 22); arch(c, dark, x, -67, 9, 28); arch(c, glow, x, -68, 5, 22); }
  arch(c, '#3d2c38', 22, -106, 5, 22); arch(c, '#3d2c38', 22, -67, 5, 28);
  teeth(c, '#b88f68', -27, -138, 54, 9, 3.5); snowline(c, 2, [-26, -138.5], [26, -138.5]);
  poly(c, lit, [-29, 0], [-29, -42], [2, -42], [29, -42], [29, 0]); // where the roofs meet the tower
  snowline(c, 2.4, [-28, -43], [28, -43]);
  // East end, bristling with spires
  rect(c, lit, 84, -47, 80, 47); snowline(c, 2, [92, -48], [160, -48]);
  arch(c, dark, 96, -8, 8, 29); arch(c, glow, 96, -9, 5, 24);
  c.fillStyle = dark; c.beginPath(); c.arc(133, -32, 8, 0, 7); c.fill(); c.fillStyle = glow; c.beginPath(); c.arc(133, -32, 6.2, 0, 7); c.fill(); // the rose window
  c.strokeStyle = dark; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; c.moveTo(133 + Math.cos(a) * 6, -32 + Math.sin(a) * 6); c.lineTo(133 - Math.cos(a) * 6, -32 - Math.sin(a) * 6); } c.stroke();
  for (const x of [127, 133, 139]) arch(c, dark, x, -6, 3.6, 13);
  for (const [x, w, top] of [[73, 9, -83], [110, 9, -85], [123, 6, -78], [147, 5, -58], [158, 10, -79]]) {
    const base = top + 25;
    rect(c, x === 123 ? shade : lit, x - w / 2, base, w, -base);
    poly(c, '#b58a63', [x - w / 2 - 1, base], [x, top], [x + w / 2 + 1, base]); snowline(c, 1.3, [x - w / 2, base], [x, top]);
    arch(c, dark, x, base + 14, w * .35, 10);
  }
}

// Snowy wooded hill with a few houses under the cathedral.
export function drawHill(c, seed, half = 260) {
  const r = rng(seed), snow = c.createLinearGradient(0, -6, 0, 60);
  snow.addColorStop(0, '#f1e3d0'); snow.addColorStop(.35, '#c3cbee'); snow.addColorStop(1, '#b4bfe6');
  c.fillStyle = snow; c.beginPath(); c.moveTo(-half * 1.2, 70); c.quadraticCurveTo(-half * .8, 4, -172, -2); c.quadraticCurveTo(0, -5, 172, -2); c.quadraticCurveTo(half * .8, 4, half * 1.2, 70); c.fill();
  for (let i = 0; i < 46; i++) {
    const u = r() * 2 - 1, x = u * half, y = 6 + Math.abs(u) * 26 + r() * 22, s = 9 + r() * 11;
    c.fillStyle = ['#27395e', '#2d4468', '#33507a'][i % 3]; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill();
    c.fillStyle = '#dfe6fb'; c.beginPath(); c.arc(x - s * .15, y - s * .35, s * .62, Math.PI * .95, Math.PI * 2.05); c.fill();
  }
}
export function drawHouse(c, seed) {
  const r = rng(seed), w = 34 + r() * 22, h = 18 + r() * 12;
  rect(c, ['#5d4453', '#6b4d4c', '#54465f'][Math.floor(r() * 3)], -w / 2, -h, w, h);
  rect(c, '#4b3745', w * .18, -h - 22, 7, 14); rect(c, '#f3f5ff', w * .18 - 1, -h - 24, 9, 3);
  poly(c, '#eef1ff', [-w / 2 - 4, -h], [-w * .28, -h - 15], [w * .28, -h - 15], [w / 2 + 4, -h]);
  for (let i = 0; i < 3; i++) if (r() > .3) rect(c, '#ffd27a', -w * .36 + i * w * .28, -h * .7, 6, 8);
}

// The station from the road: two tall gables, a low porch with three arches, and rows of round chimneys.
export function drawStationFront(c) {
  const glow = '#ffd98c', frame = '#f2ead9';
  for (const x of [-72, -63, -54, -41, 46, 56, 70, 79, 88]) { rect(c, '#8c7355', x - 4, -178, 8, 34); rect(c, '#a58a66', x - 5, -180, 10, 5); snowline(c, 2.6, [x - 4, -181], [x + 4, -181]); }
  poly(c, '#59617f', [-60, -112], [-52, -150], [70, -150], [76, -112]); snowline(c, 6, [-54, -149], [70, -149]); // slate roof
  poly(c, '#e6ebfb', [-58, -124], [-52, -147], [70, -147], [73, -124]);
  stoneShape(c, 11, [-56, 0], [-56, -113], [70, -113], [70, 0]);
  for (const x of [-25, 9, 41]) { rect(c, frame, x - 9, -108, 18, 14); rect(c, glow, x - 7.5, -106.5, 7, 11); rect(c, glow, x + .7, -106.5, 7, 11); }
  // The gabled wings
  for (const [l, r, px, eave, peak, seed] of [[-148, -48, -97, -127, -176, 3], [60, 146, 103, -123, -168, 4]]) {
    stoneShape(c, seed, [l, 0], [l, eave], [px, peak], [r, eave], [r, 0]);
    snowline(c, 5, [l - 4, eave + 1], [px, peak - 2], [r + 4, eave + 1]);
  }
  const casement = (x, y, w, h) => { rect(c, frame, x - w / 2, y, w, h); const q = (w - 6) / 2; for (const a of [0, 1]) for (const b of [0, 1]) rect(c, glow, x - w / 2 + 2 + a * (q + 2), y + 2 + b * (h * .4), q, b ? h * .6 - 4 : h * .4 - 2); snowline(c, 2, [x - w / 2 - 1, y + h + 1], [x + w / 2 + 1, y + h + 1]); };
  casement(-97, -118, 17, 28); casement(103, -113, 17, 27); casement(107, -66, 22, 32);
  rect(c, frame, -116, -60, 36, 60); rect(c, '#23305a', -113, -50, 30, 50); for (let i = 0; i < 4; i++) rect(c, glow, -113 + i * 7.6, -57, 6.4, 6);
  // Porch
  stoneShape(c, 8, [-73, 0], [-73, -84], [91, -84], [91, 0]);
  rect(c, '#8a7152', -75, -87, 168, 4); for (let i = 0; i < 6; i++) { stoneShape(c, 20 + i, [-73 + i * 29, -86], [-73 + i * 29, -97], [-54 + i * 29, -97], [-54 + i * 29, -86]); snowline(c, 3, [-72 + i * 29, -98], [-55 + i * 29, -98]); }
  for (const x of [-34, 9, 52]) {
    arch(c, '#c9ab7a', x, 0, 38, 68); arch(c, '#2b2740', x, 0, 31, 62);
    const g = c.createLinearGradient(0, 0, 0, -60); g.addColorStop(0, '#ffc766'); g.addColorStop(1, '#ffe9b8');
    arch(c, g, x, -1, 27, 56); rect(c, '#51405a', x - .8, -54, 1.6, 54); rect(c, '#51405a', x - 13, -38, 26, 1.6);
    if (x !== 9) { rect(c, '#33304a', x - 14, -10, 28, 10); for (let i = 0; i < 5; i++) { c.fillStyle = '#3f7a5c'; c.beginPath(); c.arc(x - 11 + i * 5.5, -13, 5.5, 0, 7); c.fill(); } snowline(c, 3, [x - 11, -18], [x + 11, -18]); }
  }
  // A wreath over the middle arch
  c.strokeStyle = '#3f7a5c'; c.lineWidth = 5; c.beginPath(); c.arc(9, -78, 8, 0, 7); c.stroke(); poly(c, '#d23b47', [4, -70], [9, -73], [14, -70], [11, -64], [7, -64]);
}

// A platform sign: white board, plain black letters.
export function drawSign(c, name, w = 104) {
  rect(c, '#20263f', -w / 2 - 2, -2, w + 4, 30); rect(c, '#fdfdfb', -w / 2, 0, w, 26);
  if (!name) return;
  c.fillStyle = '#15161c'; c.textAlign = 'center'; c.textBaseline = 'middle';
  let size = 17; do { c.font = `700 ${size}px Arial, Helvetica, sans-serif`; size -= .5; } while (c.measureText(name).width > w - 12 && size > 6);
  c.fillText(name, 0, 14);
}

// Under the glass roof: white lattice beams, striped columns, the warm stone building behind.
// half: how far it runs to each side
export function drawPlatform(c, name, half = 330) {
  const W = Math.max(330, half), bays = Math.ceil(W / 150), cream = '#eee9dc', navy = '#1c2547';
  // Back wall with tall windows
  stoneShape(c, 31, [-W, 0], [-W, -150], [W, -150], [W, 0]);
  rect(c, 'rgba(24,26,66,.34)', -W, -150, W * 2, 150);
  for (let i = 1; i * 77 - 21 < W; i++) for (const x of [-96 - (i - 1) * 77, 96 + (i - 1) * 77]) { rect(c, cream, x - 21, -98, 42, 70); for (const a of [0, 1, 2]) for (const b of [0, 1]) rect(c, '#ffd68a', x - 18.5 + a * 12.7, -95 + b * 24, 11, b ? 38 : 21); }
  stoneShape(c, 32, [-44, 0], [-44, -112], [-32, -122], [32, -122], [44, -112], [44, 0]); // the bay window
  for (const x of [-34, -11.5, 11.5, 34]) { rect(c, cream, x - 10, -98, 20, 78); rect(c, '#ffe0a0', x - 8, -95, 16, 22); rect(c, '#ffd68a', x - 8, -71, 16, 49); }
  const warm = c.createLinearGradient(0, -40, 0, 70); warm.addColorStop(0, 'rgba(255,200,110,.35)'); warm.addColorStop(1, 'rgba(255,200,110,0)');
  // Floor, with window light lying across it
  rect(c, '#6d6f8c', -W, 0, W * 2, 420); rect(c, warm, -W, 0, W * 2, 70);
  c.fillStyle = 'rgba(255,214,140,.2)'; for (const x of [-172, -96, 0, 96, 172]) { c.beginPath(); c.moveTo(x - 18, 2); c.lineTo(x + 18, 2); c.lineTo(x * 1.22 + 34, 92); c.lineTo(x * 1.22 - 34, 92); c.fill(); }
  // Glass roof: a row of ridges running away from us
  rect(c, '#c9cede', -W, -166, W * 2, 18); rect(c, '#9fa6c2', -W, -152, W * 2, 3);
  for (let i = -bays; i <= bays; i++) {
    const x = i * 150, spread = 1.75;
    for (const s of [-1, 1]) {
      const far = [[x, -226], [x + s * 75, -166]], near = [[x * spread, -470], [(x + s * 75) * spread, -300]];
      const g = c.createLinearGradient(0, -470, 0, -166); g.addColorStop(0, '#2a3a70'); g.addColorStop(1, '#5f76ae');
      poly(c, g, far[0], far[1], near[1], near[0]);
      c.strokeStyle = 'rgba(238,236,228,.75)'; c.lineWidth = 2; c.beginPath();
      for (let j = 0; j <= 7; j++) { const p = (j / 7) ** 1.3, a = [far[0][0] + (near[0][0] - far[0][0]) * p, far[0][1] + (near[0][1] - far[0][1]) * p], b = [far[1][0] + (near[1][0] - far[1][0]) * p, far[1][1] + (near[1][1] - far[1][1]) * p]; c.moveTo(...a); c.lineTo(...b); }
      c.stroke();
      c.fillStyle = 'rgba(240,244,255,.5)'; c.beginPath(); c.moveTo(...far[1]); c.lineTo(far[1][0] - s * 22, -184); c.lineTo(near[1][0] - s * 50, -334); c.lineTo(...near[1]); c.fill(); // snow lying on the glass
    }
    c.strokeStyle = navy; c.lineWidth = 5; c.beginPath(); c.moveTo(x, -226); c.lineTo(x * spread, -470); c.stroke();
    poly(c, '#7f8bb5', [x - 75, -166], [x, -226], [x + 75, -166]); c.strokeStyle = navy; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 75, -166); c.lineTo(x, -226); c.lineTo(x + 75, -166); c.stroke();
    c.strokeStyle = cream; c.lineWidth = 2; c.beginPath(); for (let j = -3; j <= 3; j++) { c.moveTo(x + j * 18, -166); c.lineTo(x + j * 18, -224 + Math.abs(j) * 14.5); } c.stroke();
    // White lattice beam coming towards us
    const bx = x + 75, nx = bx * spread;
    c.strokeStyle = cream; c.lineWidth = 6; c.beginPath(); c.moveTo(bx, -166); c.lineTo(nx, -300); c.moveTo(bx, -148); c.lineTo(nx, -256); c.stroke();
    c.lineWidth = 3; c.beginPath(); for (let j = 0; j <= 9; j++) { const p = (j / 9) ** 1.25; c.moveTo(bx + (nx - bx) * p, -166 - 134 * p); c.lineTo(bx + (nx - bx) * p, -148 - 108 * p); } c.stroke();
  }
  // Round white lamps
  for (const x of [-75, 75]) { c.strokeStyle = navy; c.lineWidth = 2; c.beginPath(); c.moveTo(x, -190); c.lineTo(x, -160); c.stroke(); const g = c.createRadialGradient(x, -154, 2, x, -154, 34); g.addColorStop(0, 'rgba(255,236,180,.8)'); g.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = g; c.fillRect(x - 34, -188, 68, 68); c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(x, -154, 7, 0, 7); c.fill(); }
  c.save(); c.translate(0, -154); c.strokeStyle = navy; c.lineWidth = 2; c.beginPath(); c.moveTo(-40, -10); c.lineTo(-40, 0); c.moveTo(40, -10); c.lineTo(40, 0); c.stroke(); drawSign(c, name, 116); c.restore();
  // Benches and columns
  for (const x of [-112, 116]) {
    c.strokeStyle = navy; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x - 34, 26); c.lineTo(x - 34, -10); c.moveTo(x + 34, 26); c.lineTo(x + 34, -10); c.moveTo(x - 37, 10); c.lineTo(x + 37, 10); c.stroke();
    for (const i of [-1, 0, 1]) { rect(c, '#dfe1e6', x - 10.5 + i * 22, -12, 21, 17); rect(c, '#c2c6d2', x - 10.5 + i * 22, 6, 21, 4); }
  }
  for (const [x, y, s] of [[-205, 10, .9], [205, 10, .9], ...(W > 330 ? [[-365, 10, .9], [365, 10, .9], [-345, 70, 1.2], [345, 70, 1.2]] : []), [-132, 70, 1.2], [134, 70, 1.2]]) { c.save(); c.translate(x, y); c.scale(s, s); column(c); c.restore(); }
}
function column(c) {
  const navy = '#1c2547';
  c.strokeStyle = navy; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -140); c.quadraticCurveTo(-4, -168, -30, -176); c.moveTo(0, -140); c.quadraticCurveTo(4, -168, 30, -176); c.stroke();
  rect(c, navy, -6, -190, 12, 60); poly(c, '#8d90a6', [-11, -142], [11, -142], [8, -124], [-8, -124]); rect(c, '#a5a8bb', -12, -145, 24, 5);
  rect(c, '#f1f0ec', -6.5, -124, 13, 112); for (const y of [-94, -58]) rect(c, navy, -6.5, y, 13, 13);
  rect(c, 'rgba(30,36,80,.18)', 2, -124, 4.5, 112); rect(c, navy, -9, -14, 18, 14); rect(c, '#2b3766', -10, -16, 20, 4);
  // A spiral of tinsel and lights, because it is Christmas
  c.strokeStyle = '#3f8a66'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-7, -78 + i * 18 + 7); c.lineTo(7, -78 + i * 18); c.stroke(); }
  ['#ff6b6b', '#ffcf70', '#8fc7ff', '#ff9fc6', '#fff3b0', '#ff6b6b'].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.arc(i % 2 ? 4 : -4, -74 + i * 9, 2.2, 0, 7); c.fill(); });
}

// City lights: a slim glass tower with a step in it, a Victorian clock tower, and mills and offices between.
export function drawCity(c, seed = 5, half = 320) {
  const r = rng(seed);
  for (const [fill, low, high, lit] of [['#34406f', 60, 150, .25], ['#28325c', 40, 110, .42]]) {
    for (let x = -half; x < half;) {
      const w = 22 + r() * 30, h = low + r() * (high - low);
      rect(c, fill, x, -h, w, h); rect(c, '#e9edfb', x, -h - 2, w, 3);
      for (let wx = x + 4; wx < x + w - 5; wx += 7) for (let wy = -h + 7; wy < -6; wy += 10) if (r() < lit) rect(c, r() > .3 ? '#ffd98c' : '#bcd6ff', wx, wy, 3.4, 5);
      x += w + r() * 5;
    }
  }
  // The tall tower: the upper half leans out over the lower
  rect(c, '#4a5c96', 64, -214, 34, 214); rect(c, '#5a6eac', 58, -296, 44, 104); rect(c, '#7f92cc', 58, -296, 8, 104);
  for (let y = -288; y < -10; y += 8) for (let x = 0; x < 5; x++) if (r() < .5) rect(c, r() > .35 ? '#ffe2a0' : '#cfe1ff', (y < -196 ? 68 : 68) + x * 6, y, 3.6, 4);
  snowline(c, 3, [59, -297], [101, -297]); rect(c, '#9fb0e0', 98, -318, 2, 24);
  // The clock tower
  const s = '#a98060';
  rect(c, '#86634f', -128, -84, 96, 84); for (let i = 0; i < 6; i++) { arch(c, '#ffd98c', -120 + i * 16, -44, 8, 24); arch(c, '#ffd98c', -120 + i * 16, -8, 8, 24); }
  poly(c, '#eef1ff', [-132, -84], [-122, -102], [-38, -102], [-28, -84]);
  rect(c, s, -94, -176, 28, 110); poly(c, '#7d8bb8', [-96, -176], [-80, -232], [-64, -176]); snowline(c, 2.5, [-95, -177], [-80, -231]);
  for (const x of [-95, -65]) poly(c, s, [x - 3, -172], [x, -194], [x + 3, -172]);
  c.fillStyle = '#fff3c8'; c.beginPath(); c.arc(-80, -158, 9, 0, 7); c.fill(); c.strokeStyle = '#3d2c38'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-80, -164); c.lineTo(-80, -158); c.lineTo(-76, -156); c.stroke();
  for (const x of [-87, -80, -73]) arch(c, '#4b3640', x, -118, 4.5, 22);
}

// One length of stone viaduct. Its track is at y = 0.
export function drawArches(c, from, to, tall, seed = 40) {
  const span = 74, first = Math.floor(from / span);
  for (let i = first; i * span < to; i++) {
    const x = i * span;
    c.save(); c.beginPath(); c.rect(x, 4, span, tall);
    c.moveTo(x + span - 9, tall + 4); c.lineTo(x + span - 9, 48); c.arc(x + span / 2, 48, span / 2 - 9, 0, Math.PI, true); c.lineTo(x + 9, tall + 4); c.closePath();
    c.fillStyle = '#6a5a6b'; c.fill('evenodd'); c.clip('evenodd'); c.globalAlpha = .42; blocks(c, x, 4, span, tall, seed + (i % 4 + 4) % 4, 16, 8); c.restore();
    c.strokeStyle = 'rgba(30,26,60,.5)'; c.lineWidth = 4; c.beginPath(); c.arc(x + span / 2 + 2, 48, span / 2 - 8, Math.PI, 0); c.stroke();
    rect(c, '#4f4560', x + span - 11, 60, 22, 4);
  }
  rect(c, '#7b697a', from, -3, to - from, 8); rect(c, '#f1f4ff', from, -6, to - from, 4);
}

// A small house in the snow, 190 wide. lit: 0 dark to 1 glowing. door: 0 shut to 1 open. The round window is at HOME_WINDOW.
export const HOME_WINDOW = { x: 52, y: -52 };
export function drawHome(c, { lit, door, t }) {
  rect(c, '#513a44', 44, -186, 22, 60); rect(c, '#f3f5ff', 41, -191, 28, 8); // chimney
  rect(c, '#7b4b45', -92, -96, 184, 96);
  c.strokeStyle = 'rgba(60,30,36,.35)'; c.lineWidth = 1.5; for (let y = -84; y < 0; y += 12) { c.beginPath(); c.moveTo(-92, y); c.lineTo(92, y); c.stroke(); }
  poly(c, '#7b4b45', [-92, -95], [0, -164], [92, -95]);
  const glow = (a) => `rgba(255,206,112,${a * lit})`;
  const pane = (x, y, w, h) => { // a window with a snowy sill
    rect(c, '#f1e3cf', x - w / 2 - 4, y - h / 2 - 4, w + 8, h + 8); rect(c, '#1c2650', x - w / 2, y - h / 2, w, h); rect(c, glow(1), x - w / 2, y - h / 2, w, h);
    rect(c, '#f1e3cf', x - 1.5, y - h / 2, 3, h); rect(c, '#f1e3cf', x - w / 2, y - 1.5, w, 3);
    c.fillStyle = '#f5f7ff'; c.beginPath(); c.roundRect(x - w / 2 - 8, y + h / 2 + 2, w + 16, 7, 3.5); c.fill();
  };
  pane(-54, -52, 40, 42); pane(0, -124, 24, 24);
  pane(HOME_WINDOW.x, HOME_WINDOW.y, 40, 42);
  if (lit > 0) { // something round on the windowsill, with snow in it
    c.globalAlpha = lit; rect(c, '#8a4038', 45, -36, 14, 6); c.fillStyle = '#9fc4ee'; c.beginPath(); c.arc(52, -43, 8.5, 0, 7); c.fill();
    poly(c, '#2c7a63', [52, -51], [57, -38], [47, -38]); c.fillStyle = '#fff'; c.beginPath(); c.arc(52, -43, 8.5, .5, Math.PI - .5); c.fill(); c.globalAlpha = 1;
  }
  // The door, and the light behind it
  rect(c, '#f1e3cf', -20, -66, 40, 66); rect(c, '#ffdf9a', -16, -62, 32, 62);
  const shut = 32 * (1 - door * .86); rect(c, '#2f7d68', -16, -62, shut, 62);
  if (door < .5) {
    c.strokeStyle = '#1f5a45'; c.lineWidth = 5; c.beginPath(); c.arc(-16 + shut / 2, -42, 7.5, 0, 7); c.stroke();
    c.fillStyle = '#e0505a'; for (const a of [0, 1.6, 3.1, 4.7]) { c.beginPath(); c.arc(-16 + shut / 2 + Math.cos(a) * 7.5, -42 + Math.sin(a) * 7.5, 1.8, 0, 7); c.fill(); }
    c.fillStyle = '#e9b64f'; c.beginPath(); c.arc(-16 + shut - 6, -27, 2.2, 0, 7); c.fill();
  }
  // Snow on the roof, with lights along its edge
  c.strokeStyle = '#4b3340'; c.lineWidth = 12; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-104, -88); c.lineTo(0, -167); c.lineTo(104, -88); c.stroke();
  snowline(c, 13, [-104, -97], [0, -176], [104, -97]);
  for (let i = 0; i <= 16; i++) {
    const s = i / 8 - 1;
    c.globalAlpha = .75 + Math.sin(t * 3 + i * 1.7) * .25; c.fillStyle = ['#ff6b6b', '#ffcf70', '#8fc7ff', '#ff9fc6'][i % 4];
    c.beginPath(); c.arc(s * 100, -158 + Math.abs(s) * 76 + (i % 2) * 3, 3.2, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}

// The way into the maze, and out: a candy cane arch in a hedge full of lights. far: how far the hedge goes each way.
export function drawGate(c, far, t) {
  const glow = c.createRadialGradient(0, -40, 5, 0, -40, 130); glow.addColorStop(0, 'rgba(255,220,140,.85)'); glow.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = glow; c.fillRect(-130, -170, 260, 260);
  for (const s of [-1, 1]) {
    c.fillStyle = '#235249'; c.beginPath(); c.roundRect(s > 0 ? 28 : -28 - far, -62, far, 62, 10); c.fill();
    c.fillStyle = '#3a7d68'; c.beginPath(); c.roundRect(s > 0 ? 28 : -28 - far, -78, far, 40, 14); c.fill();
    c.fillStyle = '#f5f7ff'; for (let i = 0; i < far / 42; i++) { c.beginPath(); c.ellipse(s * (48 + i * 42), -76, 23, 8, 0, 0, 7); c.fill(); }
    for (let i = 0; i < far / 18 - .5; i++) { c.fillStyle = ['#ff6b6b', '#ffcf70', '#8fc7ff', '#ff9fc6'][i % 4]; c.globalAlpha = .75 + Math.sin(t * 3 + i) * .25; c.beginPath(); c.arc(s * (36 + i * 18), -26 + (i % 2) * 5, 3.4, 0, 7); c.fill(); } c.globalAlpha = 1;
  }
  c.lineWidth = 13; const bow = () => { c.beginPath(); c.moveTo(-32, 0); c.lineTo(-32, -76); c.arc(0, -76, 32, Math.PI, 0); c.lineTo(32, 0); c.stroke(); };
  c.lineCap = 'butt'; c.strokeStyle = '#fff'; bow(); c.strokeStyle = '#d23b47'; c.setLineDash([11, 12]); bow(); c.setLineDash([]);
}
