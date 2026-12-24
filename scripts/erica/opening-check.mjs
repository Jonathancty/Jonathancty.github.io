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
// The three questions. An answer may be marked "right": true; when a question has none, every answer opens the door.
const filled = (s) => typeof s === 'string' && s.trim() !== '';
export function checkQuestions(questions) {
  if (!Array.isArray(questions) || questions.length !== 3) return 'there must be exactly 3 questions.';
  for (const [i, q] of questions.entries()) {
    const n = `question ${i + 1}`;
    if (!filled(q?.question)) return `${n} has no text.`;
    if (!Array.isArray(q.answers) || q.answers.length < 2 || q.answers.length > 4) return `${n} needs 2 to 4 answers.`;
    if (!q.answers.every((a) => filled(a?.text) && filled(a?.reply))) return `${n}: every answer needs "text" and "reply".`;
    if (!q.answers.every((a) => a.right === undefined || typeof a.right === 'boolean')) return `${n}: "right" must be true or false.`;
    if (q.answers.some((a) => a.right === false) && !q.answers.some((a) => a.right)) return `${n} has no right answer.`;
  }
  return null;
}
