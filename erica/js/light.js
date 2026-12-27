// The light layer of the films: it takes each finished flat picture and lights it on the graphics chip.
// Scenes describe the shot (where the moon and the lantern are, what is snow, who stands where).
// Without WebGL 2, on a phone that cannot keep up, or if anything fails, the flat picture simply stays.
import { FULL, LIT, BRIGHT, BLUR, RAYS, OUT } from './light-shaders.js';
import { makeQuality } from './quality.js';

// On for everyone. Add ?flat to the address to see the films without it.
const WANTED = !new URLSearchParams(globalThis.location?.search ?? '').has('flat');

// How fine a lit film is drawn, in canvas pixels to a screen pixel. A slow phone goes down a step, and past the
// last one the layer is off for the visit.
const STEPS = [2, 1.25];
// Under about 36 pictures a second is slow. The first second does not count: everything is still loading.
export function makeLadder(make = () => makeQuality({ slow: .028, over: 1.5 })) {
  let step = 0, watch = make(), rest = 1;
  return {
    get size() { return STEPS[step] ?? 0; },
    settle() { rest = 1; },
    frame(dt) {
      if (rest > 0) { rest -= dt; return; }
      watch.frame(dt); if (watch.light && step < STEPS.length) { step++; watch = make(); rest = .5; }
    },
    fail() { step = STEPS.length; },
  };
}
export const ladder = makeLadder();

// Cloud picture, made from noise once and lit from one side
let clouds;
function makeClouds() {
  const W = 420, H = 260, v = new Float32Array(W * H), rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  for (let o = 0, a = .5, f = 3; o < 6; o++, a *= .52, f *= 2) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x / W * f, Y = y / H * f * 1.9, i = Math.floor(X), j = Math.floor(Y), s = X - i, t = Y - j, q = s * s * (3 - 2 * s), r = t * t * (3 - 2 * t), at = (m, n) => rnd(m % f + o * 31, n);
    v[y * W + x] += a * ((at(i, j) * (1 - q) + at(i + 1, j) * q) * (1 - r) + (at(i, j + 1) * (1 - q) + at(i + 1, j + 1) * q) * r);
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = v[y * W + x], up = v[Math.max(0, y - 5) * W + (x + 5) % W], a = Math.min(1, Math.max(0, (n - .46) * 4.2)), lit = Math.min(1, Math.max(0, .42 + (n - up) * 5)), i = (y * W + x) * 4, fade = Math.min(1, y / 40, (H - y) / 70);
    im.data[i] = 60 + lit * 165; im.data[i + 1] = 72 + lit * 145; im.data[i + 2] = 128 + lit * 95; im.data[i + 3] = a * fade * 190;
  }
  g.putImageData(im, 0, 0); return c;
}

const NONE = [-9999, -9999, 0], SIDE = 420, FOOT = 400; // the silhouette canvas, and where feet stand in it
let chip; // one for the whole page: phones allow only a few

function makeChip() {
  const out = document.createElement('canvas'); out.className = 'light'; out.setAttribute('aria-hidden', 'true');
  const gl = out.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) throw new Error('no light layer here');
  const program = (code) => {
    const p = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, FULL], [gl.FRAGMENT_SHADER, code]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'the light layer did not build');
    const at = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); at[name] = gl.getUniformLocation(p, name); }
    return { p, at };
  };
  const run = { lit: program(LIT), bright: program(BRIGHT), blur: program(BLUR), rays: program(RAYS), out: program(OUT) };
  const texture = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const picture = texture(), info = texture();
  let sheets = {}, size = '';
  function sheet(w, h) {
    const t = texture(), f = gl.createFramebuffer();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('no light layer here');
    return { t, f, w, h };
  }
  function clear() { for (const s of Object.values(sheets)) { gl.deleteTexture(s.t); gl.deleteFramebuffer(s.f); } sheets = {}; size = ''; }
  function pass({ p, at }, to, from, values = {}) {
    const w = to?.w ?? out.width, h = to?.h ?? out.height;
    gl.bindFramebuffer(gl.FRAMEBUFFER, to?.f ?? null); gl.viewport(0, 0, w, h); gl.useProgram(p);
    Object.entries(from).forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(at[n], i); });
    for (const [n, v] of Object.entries({ R: [w, h], ...values })) if (at[n]) { if (Array.isArray(v)) gl[`uniform${v.length}f`](at[n], ...v); else gl.uniform1f(at[n], v); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const load = (t, canvas) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); };
  const it = {
    out, lost: false,
    draw(flat, notes, values, beam) {
      const W = flat.width, H = flat.height;
      if (size !== `${W},${H}`) { clear(); size = `${W},${H}`; out.width = W; out.height = H; const part = (n) => sheet(Math.ceil(W / n), Math.ceil(H / n)); sheets = { lit: part(1), a: part(4), b: part(4), beams: part(4), c: part(12), d: part(12) }; }
      load(picture, flat); load(info, notes);
      const { lit, a, b, beams, c, d } = sheets;
      pass(run.lit, lit, { S: picture, I: info }, values);
      pass(run.bright, a, { S: lit.t }, values);
      pass(run.rays, beams, { S: a.t }, { L: beam });
      pass(run.blur, c, { S: a.t }, { D: [1, 0] }); pass(run.blur, d, { S: c.t }, { D: [0, 1] }); // a wide glow
      pass(run.blur, b, { S: a.t }, { D: [1, 0] }); pass(run.blur, a, { S: b.t }, { D: [0, 1] }); // and a close one
      pass(run.out, null, { S: lit.t, B: a.t, W: d.t, G: beams.t, I: info }, values);
    },
    clear() { clear(); out.remove(); out.width = out.height = 1; },
  };
  out.addEventListener('webglcontextlost', () => { it.lost = true; });
  return it;
}

// flat: the film's own canvas. Every call below is safe, and does nothing, while the layer is off.
export function makeLight(flat, wanted = WANTED) {
  const notes = document.createElement('canvas'), n = notes.getContext('2d'), cut = document.createElement('canvas'), c = cut.getContext('2d');
  let on = false, shot = null, time = 0;
  const kept = new Map(); // outlines of things that never change: name or picture -> canvas
  const off = () => { on = false; shot = null; chip?.out.remove(); };
  // A silhouette of what paint() draws, reach units to each side
  function outline(paint, reach, colour) {
    const s = SIDE / 2 / reach;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, SIDE, SIDE);
    c.save(); c.setTransform(s, 0, 0, s, SIDE / 2, FOOT); paint(c); c.restore(); tint(colour);
  }
  function tint(colour) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-in'; c.fillStyle = colour; c.fillRect(0, 0, cut.width, cut.height); }
  // The same outline again without drawing the thing again
  function known(name, make) {
    let it = kept.get(name);
    if (!it) { make(); it = document.createElement('canvas'); it.width = cut.width; it.height = cut.height; it.getContext('2d').drawImage(cut, 0, 0); kept.set(name, it); }
    return it;
  }
  function lay(reach, how, alpha, ...matrix) { stamp(cut, reach, how, alpha, matrix); }
  function stamp(from, reach, how, alpha, matrix) {
    const s = SIDE / 2 / reach;
    n.save(); n.globalCompositeOperation = how; n.globalAlpha = alpha; n.transform(...matrix); n.drawImage(from, -reach, -FOOT / s, SIDE / s, SIDE / s); n.restore();
  }
  const PEOPLE = 'rgb(0,115,0)', LEAVE = 'rgb(0,115,90)';
  const light = {
    get on() { return on; },
    get finest() { return on ? ladder.size : 2; },
    // Call when the film starts and ends
    start() {
      if (!wanted || !ladder.size) return;
      try { if (chip?.lost) chip = null; chip ??= makeChip(); flat.after(chip.out); chip.out.hidden = true; ladder.settle(); cut.width = cut.height = SIDE; on = true; } catch { ladder.fail(); off(); }
    },
    stop() { if (on) chip?.clear(); off(); for (const it of kept.values()) it.width = it.height = 1; kept.clear(); notes.width = notes.height = cut.width = cut.height = 1; },
    // True if the layer took this frame into account; otherwise the phone itself is being measured
    watch(dt) { if (!on) return false; ladder.frame(dt); if (!ladder.size) { chip.clear(); off(); } return true; },
    begin(w, h, t) {
      if (!on) return;
      shot = null; time = t;
      const s = Math.min(1.5, flat.width / w * .75), W = Math.round(w * s), H = Math.round(h * s);
      if (notes.width !== W || notes.height !== H) { notes.width = W; notes.height = H; kept.clear(); }
      n.setTransform(1, 0, 0, 1, 0, 0); n.globalAlpha = 1; n.globalCompositeOperation = 'source-over'; n.fillStyle = '#000'; n.fillRect(0, 0, W, H); n.setTransform(s, 0, 0, s, 0, 0);
    },
    // hy: the horizon. k: one unit. moon, lamp, door: [x, y, strength]. size: how large the people are.
    shot(given) { if (on) shot = given; },
    fill(colour, path, how = 'lighter') { if (!on) return; n.save(); n.globalCompositeOperation = how; n.fillStyle = colour; n.beginPath(); path(n); n.fill(); n.restore(); },
    snow(path) { light.fill('#00f', path); },
    shade(alpha, path) { light.fill(`rgba(255,0,0,${alpha})`, path); },
    water(path) { light.fill('#0f0', path, 'source-over'); },
    clear(path) { light.fill('#000', path, 'source-over'); },
    // A shadow on the snow. lean: how far it slides sideways, long: its length. name: for things that never change
    cast(x, y, k, paint, { lean = .5, long = .8, reach = 110, alpha = 1, name } = {}) {
      if (!on) return;
      const make = () => outline(paint, reach, '#f00'), matrix = [k, 0, -lean * k, -long * k, x, y];
      if (name) stamp(known(`${name} shadow`, make), reach, 'lighter', alpha, matrix); else { make(); lay(reach, 'lighter', alpha, ...matrix); }
    },
    // Someone who stands in the light, and the shadow they throw
    person(x, y, k, paint, { lean = .5, long = .85, reach = 110, alpha = 1 } = {}) {
      if (!on) return;
      outline(paint, reach, '#f00'); if (long) lay(reach, 'lighter', alpha, k, 0, -lean * k, -long * k, x, y);
      tint(PEOPLE); lay(reach, 'source-over', alpha, k, 0, 0, k, x, y);
    },
    // Things that must keep their own colours
    leave(x, y, k, paint, reach = 110, name) {
      if (!on) return;
      const make = () => outline(paint, reach, LEAVE);
      if (name) stamp(known(name, make), reach, 'source-over', 1, [k, 0, 0, k, x, y]); else { make(); lay(reach, 'source-over', 1, k, 0, 0, k, x, y); }
    },
    words(font, align, text, x, y, alpha) { if (!on) return; n.save(); n.globalAlpha = Math.min(1, alpha); n.font = font; n.textAlign = align; n.textBaseline = 'middle'; n.fillStyle = LEAVE; n.fillText(text, x, y); n.restore(); },
    mark(path) { light.fill(LEAVE, path, 'source-over'); },
    // A building that is lit from below (stone), or left alone. canvas: its kept picture, box: where it stands
    building(canvas, [x, y, w, h], stone = true) {
      if (!on || !canvas) return;
      const it = known(canvas, () => {
        cut.width = Math.min(700, canvas.width); cut.height = Math.max(1, Math.round(cut.width * canvas.height / canvas.width));
        c.globalCompositeOperation = 'source-over'; c.drawImage(canvas, 0, 0, cut.width, cut.height); tint(stone ? '#0f0' : LEAVE);
      });
      if (cut.width !== SIDE || cut.height !== SIDE) cut.width = cut.height = SIDE;
      n.save(); n.globalCompositeOperation = 'source-over'; n.drawImage(it, x, y, w, h); n.restore();
    },
    // The shadow of the maze hedge on both sides of its gate, which is 'far' units long
    hedges(x, y, k, far) { for (const s of [-1, 1]) light.shade(.9, (p) => { const a = x + s * 28 * k, b = x + s * (28 + far) * k; p.moveTo(a, y); p.lineTo(b, y); p.lineTo(b + 17 * k, y + 34 * k); p.lineTo(a + 17 * k, y + 34 * k); }); },
    // Sparks that rise from the lantern
    sparks(ctx, x, y, k) {
      if (!on) return;
      ctx.save(); ctx.fillStyle = '#ffdc96';
      for (let i = 0; i < 10; i++) { const a = (time * .3 + i * .618) % 1; ctx.globalAlpha = .9 * (1 - a); ctx.beginPath(); ctx.arc(x + Math.sin(i * 7 + a * 5) * 26 * k, y - (10 + a * 90) * k, (1.7 - a) * k, 0, 7); ctx.fill(); }
      ctx.restore();
    },
    clouds(ctx, w, h, y, shift = 0) {
      if (!on) return;
      clouds ??= makeClouds();
      const W = Math.max(w * 1.5, h * .9), x = -(((time * 3 - shift) % W + W) % W);
      ctx.save(); ctx.globalAlpha = .8; for (const o of [0, W]) ctx.drawImage(clouds, x + o, y - h * .95, W + 1, h * .85); ctx.restore();
    },
    // Lights the picture. bar: how deep the black bars are, dip: 0 is black. False: it stays flat.
    render(w, h, bar, dip) {
      if (!on) return false;
      if (!shot || chip.lost || !flat.width) { chip.out.hidden = true; if (chip.lost) { ladder.fail(); off(); } return false; }
      const d = flat.width / w, s = shot, at = (v) => (v ? [v[0] * d, v[1] * d, v[2] ?? 1] : NONE), moon = s.moon ?? [w * .75, -h * .1], [bx, by] = s.beam ?? moon;
      try {
        chip.draw(flat, notes, {
          T: time % 600, K: s.k * d, hy: s.hy * d, wl: (s.wl ?? s.hy) * d, mode: { stone: 1, water: 2 }[s.kind] ?? 0, bars: bar / h, dip,
          moon: at(moon), moonR: s.moonR ?? 23, moonC: s.moonC ?? [.95, 1, 1.2], lamp: at(s.lamp), gate: at(s.door), cs: (s.size ?? s.k) * d,
          bump: s.bump ?? 1, dark: s.dark ?? .9, skin: s.skin ?? [.72, .78, 1], rim: s.rim ?? 1, tint: s.tint ?? [.16, .2, .42], mist: s.mist ?? .4, ray: s.ray ?? .5,
        }, [bx / w, 1 - by / h]);
      } catch { ladder.fail(); off(); return false; }
      chip.out.hidden = false;
      return true;
    },
  };
  return light;
}
