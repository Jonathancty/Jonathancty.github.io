// How far the tree's light has climbed. It never slips back, so letting go costs nothing.
export function makeHold({ seconds = 3, tap = .08 } = {}) {
  let level = 0, pressed = false;
  const add = (n) => { level += n; if (level > 1 - 1e-9) level = 1; };
  return {
    press() { if (!pressed) add(tap); pressed = true; },
    release() { pressed = false; },
    step(dt) { if (pressed) add(dt / seconds); return level; },
    get level() { return level; },
    get pressed() { return pressed; },
    get done() { return level === 1; },
  };
}
