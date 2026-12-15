// Notices a phone that cannot keep up. Once "light" is on it stays on for the visit.
export function makeQuality({ slow = .024, over = 2 } = {}) {
  let time = 0, frames = 0, light = false;
  return {
    get light() { return light; },
    // dt: the real time since the last frame. Very long gaps are a hidden tab, not a slow phone.
    frame(dt) {
      if (light || !(dt > 0) || dt > .25) return;
      time += dt; frames++;
      if (time < over) return;
      light = time / frames > slow;
      time = frames = 0;
    },
  };
}
export const quality = makeQuality();
