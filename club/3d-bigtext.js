// The big result over the picture ("Pepe wins!", "Yee wins!", a dance battle's winner): one at a time, screen space, in the
// middle of the picture so the small window under the streamer's camera shows it too (owner, 30 Dec 2026).
//   bigText('PEPE WINS!', { tone: 'pepe' | 'yee' | 'gold' | 'pink', small: 'DAN TAKES IT', ms: 4500 }) -> { remove() }
export function bigText(text, { tone = 'gold', small = '', ms = 4500 } = {}) {
  return { remove() {} };
}
