// The shots of the films, in order, with their lengths in seconds.
export const OPENING = [['sky', 4], ['station', 3], ['platform', 4.2], ['bridge', 4.3], ['window', 3], ['city', 4.2], ['walk', 2.3]];
export const HOMEWARD = [
  ['tree', 3], ['gate', 3.4], ['forest', 3.8], ['minster', 4.2], ['square', 4.2], ['river', 4.8], ['home', 6.6],
];
// Before the last door
export const BOSS = [['hall', 3.6], ['locks', 3.4], ['rise', 4.4], ['versus', 3.2], ['final', 3]];

export const lengthOf = (shots) => shots.reduce((sum, [, s]) => sum + s, 0);

export const startOf = (shots, name) => lengthOf(shots.slice(0, shots.findIndex(([n]) => n === name)));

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
