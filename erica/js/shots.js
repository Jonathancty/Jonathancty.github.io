// The opening film's shots, in order, with their lengths in seconds.
const SHOTS = [['sky', 4], ['station', 3], ['platform', 4.2], ['bridge', 4.3], ['window', 3], ['city', 4.2], ['walk', 2.3]];
export const LENGTH = SHOTS.reduce((sum, [, s]) => sum + s, 0);

// Which shot is on at a given second, and how far through it is, 0 to 1.
export function shotAt(at) {
  let start = 0;
  for (const [name, seconds] of SHOTS) {
    if (at < start + seconds) return { name, p: (at - start) / seconds, seconds };
    start += seconds;
  }
  const [name, seconds] = SHOTS.at(-1);
  return { name, p: 1, seconds };
}
