// Checks the optional "opening" part of content.json: the film's title line and the two station signs.
export function checkOpening(opening) {
  if (opening === undefined) return null;
  for (const k of ['line', 'from', 'to']) {
    if (typeof opening?.[k] !== 'string' || !opening[k].trim()) return `opening.${k} is empty.`;
    if (k !== 'line' && [...opening[k].trim()].length > 14) return `opening.${k} is too long for the sign (14 letters at most).`;
  }
  return null;
}
// The optional "closing" part: the words at the end of the film on the way home, and the names of the four places it passes.
export function checkClosing(closing) {
  if (closing === undefined) return null;
  if (typeof closing?.line !== 'string' || !closing.line.trim()) return 'closing.line is empty.';
  const { stops } = closing, named = (s) => typeof s === 'string' && s.trim() && [...s.trim()].length <= 20;
  return stops === undefined || (Array.isArray(stops) && stops.length === 4 && stops.every(named)) ? null : 'closing.stops must be 4 place names of 20 letters at most.';
}
