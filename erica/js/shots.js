// The shots of both films, in order, with their lengths in seconds.
export const OPENING = [['sky', 4], ['station', 3], ['platform', 4.2], ['bridge', 4.3], ['window', 3], ['city', 4.2], ['walk', 2.3]];
export const HOMEWARD = [['tree', 3.6], ['hill', 4.2], ['bridge', 3.6], ['window', 4], ['home', 6.6]];

export const lengthOf = (shots) => shots.reduce((sum, [, s]) => sum + s, 0);

// Which shot is on at a given second, and how far through it is, 0 to 1.
export function shotAt(shots, at) {
  let start = 0;
  for (const [name, seconds] of shots) {
    if (at < start + seconds) return { name, p: (at - start) / seconds, seconds };
    start += seconds;
  }
  const [name, seconds] = shots.at(-1);
  return { name, p: 1, seconds };
}
