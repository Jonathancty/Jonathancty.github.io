// Checks the optional "opening" part of content.json: the film's title line and the two station signs.
export function checkOpening(opening) {
  if (opening === undefined) return null;
  for (const k of ['line', 'from', 'to']) {
    if (typeof opening?.[k] !== 'string' || !opening[k].trim()) return `opening.${k} is empty.`;
    if (k !== 'line' && [...opening[k].trim()].length > 14) return `opening.${k} is too long for the sign (14 letters at most).`;
  }
  return null;
}
// The optional "closing" part: the words at the end of the film on the way home.
export function checkClosing(closing) {
  if (closing === undefined) return null;
  return typeof closing?.line === 'string' && closing.line.trim() ? null : 'closing.line is empty.';
}
