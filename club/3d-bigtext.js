// The big result over the picture ("Pepe wins!", "Yee wins!", a dance battle's winner): one at a time, screen space, in the
// middle of the picture so the small window under the streamer's camera shows it too (owner, 30 Dec 2026).
//   bigText('PEPE WINS!', { tone: 'pepe' | 'yee' | 'gold' | 'pink', small: 'DAN TAKES IT', ms: 4500 }) -> { remove() }
// Reeducate's letters with Quickdraw's neon and dark plate. The letters are one crisp element with an outline and no blur. The
// plate and the glow are a canvas drawn at a quarter of the size and stretched: as text-shadow, Quickdraw's "wins!" at
// 150 px cost a 170-250 ms frame at its first paint. Between two results the layer is not drawn at all.
// It stays inside x 500-1420, y 195-400 of the 1920x1080 stage: a show that calls it keeps its people below that.
// the letters, their outline, the near glow, the far glow
const TONES = { pepe: ['#c8ffd2', '#06391f', '#2bff6a', '#2fd8ff'], yee: ['#ffdcf8', '#4a0a58', '#ff4fd8', '#b52fff'], gold: ['#fff0b4', '#5a2604', '#ffb547', '#ff7a2a'], pink: ['#ffd6e4', '#5e0a2e', '#ff5d9c', '#ff2a6a'] };
const FONT = "'Bebas Neue', Oswald, Impact, 'Arial Narrow', sans-serif";
const BIG = 150, SMALL = 46, FIT = 900, W = 1200, H = 340, Q = 4;   // px of the lines, the widest line, the canvas and what it is drawn smaller by
let box = null, line, sub, cv, g, anim = null, now = 0;
function build() {
  const stage = document.getElementById('stage');
  if (box || !stage) return !!box;
  const css = document.createElement('style');
  css.textContent = `
  #bigtext { position: absolute; left: ${960 - W / 2}px; top: 130px; width: ${W}px; height: ${H}px; z-index: 150002; pointer-events: none; display: none; will-change: transform, opacity; }
  #bigtext canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  #bigtext div { position: absolute; left: 50%; transform: translate(-50%, -50%); white-space: nowrap; font: 400 ${BIG}px/1 ${FONT}; paint-order: stroke fill; }`;
  document.head.append(css);
  box = document.createElement('div'); box.id = 'bigtext';
  cv = document.createElement('canvas'); cv.width = W / Q; cv.height = H / Q; g = cv.getContext('2d');
  line = document.createElement('div'); sub = document.createElement('div');
  box.append(cv, line, sub); stage.append(box);
  return true;
}
// a line's size so it fits; measured on the canvas, so nothing has to be laid out for it
function fit(text, px) { g.font = `400 100px ${FONT}`; return Math.min(px, FIT / Math.max(0.01, g.measureText(text).width / 100 + text.length * 0.04)); }
function put(el, text, px, y, color, dark, edge) {
  el.textContent = text;
  Object.assign(el.style, { fontSize: `${px.toFixed(1)}px`, letterSpacing: '.04em', top: `${y}px`, color, webkitTextStroke: `${edge}px ${dark}` });
}
function paint(text, small, tone) {
  const [core, dark, glow, far] = TONES[tone] || TONES.gold, a = fit(text, BIG), b = small ? fit(small, SMALL) : 0, ys = 240, y = small ? 211 - a * 0.47 : 165;
  put(line, text, a, y, core, dark, Math.max(4, a / 19)); put(sub, small, b || SMALL, ys, '#fff', dark, 6);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  const half = Math.min(W / 2, (g.font = `400 ${a}px ${FONT}`, g.measureText(text).width) / 2 + text.length * a * 0.02 + 130) / Q;   // the plate follows the text's width
  g.save(); g.translate(cv.width / 2, (small ? 172 : 165) / Q); g.scale(half, (small ? 168 : 140) / Q);
  const p = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  p.addColorStop(0, 'rgba(14, 4, 30, .9)'); p.addColorStop(0.6, 'rgba(14, 4, 30, .66)'); p.addColorStop(1, 'rgba(14, 4, 30, 0)');
  g.fillStyle = p; g.fillRect(-1, -1, 2, 2); g.restore();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 ${a / Q}px ${FONT}`; g.letterSpacing = `${(a / Q * 0.04).toFixed(2)}px`;
  g.lineJoin = 'round'; g.lineWidth = a / Q / 9;   // (a stroke, so the glow starts outside the letters' outline)
  for (const [c, blur] of [[far, 16], [far, 9], [glow, 4]]) { g.shadowColor = g.strokeStyle = c; g.shadowBlur = blur; g.strokeText(text, cv.width / 2, y / Q); }
  g.shadowBlur = 0; g.shadowColor = 'transparent'; g.letterSpacing = '0px';   // (fit() measures without it)
}
function hide() { if (anim) { anim.onfinish = null; anim.cancel(); anim = null; } if (box) box.style.display = 'none'; }
export function bigText(text, { tone = 'gold', small = '', ms = 4500 } = {}) {
  if (!build()) return { remove() {} };
  const id = ++now;
  hide();
  paint(String(text ?? ''), String(small ?? ''), tone);
  box.style.display = 'block';
  const T = Math.max(1200, ms), s = (k) => `scale(${k})`;
  // (the first 80 ms are nearly invisible: the paint is done before the pop)
  anim = box.animate([{ transform: s(0.4), opacity: 0.001, offset: 0 }, { transform: s(0.4), opacity: 0.001, offset: 80 / T, easing: 'ease-out' }, { transform: s(1.16), opacity: 1, offset: 280 / T, easing: 'ease-in-out' },
    { transform: s(0.97), opacity: 1, offset: 420 / T, easing: 'ease-in-out' }, { transform: s(1), opacity: 1, offset: 540 / T }, { transform: s(1.04), opacity: 1, offset: 1 - 380 / T, easing: 'ease-in' }, { transform: s(1.12), opacity: 0, offset: 1 }], { duration: T, fill: 'both' });
  anim.onfinish = () => { if (now === id) hide(); };
  return { remove() { if (now === id) hide(); } };
}
// the font, the canvas and the layer are ready before the first show: drawn once, nearly invisible, well after the start
setTimeout(() => {
  if (now || !build()) return;
  paint('PEPE WINS!', 'YEE', 'pepe'); box.style.opacity = '0.001'; box.style.display = 'block';
  setTimeout(() => { box.style.opacity = ''; if (!now) hide(); }, 1000);
}, 9000);
