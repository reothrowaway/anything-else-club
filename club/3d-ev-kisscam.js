// Kiss Cam (owner, 30 Dec 2026: "the big screen searches the crowd and lands on two chatters. Hearts if they both type a kiss
// emote, a sad trombone gag if not"). The rhythm is DinkDonk Cinema's Kiss Cam: quick pairs, the landing, the lean, the hearts.
// 31 Dec 2026 (owner: "some cool cinematics", as the duel; Astra's review of the first version): the duel's dark room, two pink spotlights and
// 3D camera (3d-quickdraw.js cine(), the shots in 3d-kissmove.js).
//   search  the lights go down, two pink spotlights sweep over the crowd, the LED board flicks past three other pairs
//   land    the lights lock onto two chatters who talked lately; they walk up side by side in front of the DJ booth, the crowd oohs
//   ask     15 s: either types a kiss emote or word (chat() below; only these two count): each has a large hollow heart that fills
//   kiss    both hearts full, a breath; the camera goes down to them, a face each, round them as they lean in, MWAH! when they touch
//   gag     the same start. One typed: that one leans in, the other steps aside, and they fall on their face. None (or a "no"): two people
//           who don't know where to look. Blue light, a tumbleweed, a pixel trombone goes womp womp womp
// Nobody is shown kissing who didn't type it. No sound: the club page has none.
// At the beach there is no board: the same picture hangs from two heart balloons over the pair.
// makeKissCam(C, H): C = the crowd's own API (3d-crowd.js clubApi), H = the shows' helpers (makeClubShows' H plus showCast, showRelease,
// fillRole, wear, unwear, evEl, evLayer, beachShows, showCandidates, gatherBeach, openPoint, closest, onFloor, ctl).
// Returns the show { automatic, small, cast(manual, who), start(c), step(s, t), end(s, why), chat?(m) } (chat: every live chat line).

import * as THREE from 'three';
import { KISS, GAG, kissShots, gagShots } from './3d-kissmove.js';

// what counts as a kiss: an emote (DGG TRUELOVE and dggL, Kick catKISS, anything kiss-like in the 7TV set), a heart, or a short
// line with a kiss word ("who would kiss that guy in the hat" is talk, not a kiss)
const KISS_EMOTE = /kiss|smooch|mwah|muah|besito|^truelove$|(^|anythingelse)dggl$/i;
const KISS_SIGN = /💋|😘|😗|😙|😚|😽|💏|❤|♥|💕|💖|💗|💞|💓|💘|💝|<3+/u;
const KISS_WORD = /\b(kiss(es|y|ies)?|smooch(es)?|mwa+h*|mua+h*|xoxo+|besos?|besitos?)\b/i;
const KISS_NAME = /\b[A-Za-z]{2,12}(Kiss|KISS)(es)?\b/;   // catKISS, peepoKiss: an emote's name typed where it isn't one
const NO_EMOTE = /^(NOPERS|NoThanks|diNoThanks|NAHH|DISGUSTINY|anythingelseno)$/i;
const NO_START = /^\W*(no+|nope|na+h+|never|ew+|gross|pass|hell no|no thanks|no way)\b/i;
const NO_WORD = /\b(no|not|never|don'?t|won'?t|wouldn'?t|can'?t|ain'?t|kiss my)\b/i;
// 1 = a kiss, -1 = a no (a short one: "no, Turkey is ..." is talk), 0 = just talk
function readKiss(text, tokens) {
  const words = String(text || '').replace(/\[emote:\d+:[^\]]*\]/g, ' ').replace(/kiss ?cam/ig, ' ');
  const names = (tokens || []).filter((t) => t.t === 'emote' || t.t === 'img').map((t) => t.name);
  if (names.some((n) => NO_EMOTE.test(n)) || (NO_START.test(words) && words.trim().split(/\s+/).length <= 3) || (KISS_WORD.test(words) && NO_WORD.test(words))) return -1;
  if (names.some((n) => KISS_EMOTE.test(n)) || KISS_SIGN.test(words) || KISS_NAME.test(words)) return 1;
  return KISS_WORD.test(words) && words.trim().split(/\s+/).length <= 4 ? 1 : 0;
}

// ---------- pixel art: hearts and the trombone ----------
const HEART = ['.XX...XX.', 'XhhX.XXXX', 'XhXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'];
function pixelHeart(fill, light, dark, broken) {
  const c = document.createElement('canvas'); c.width = broken ? 13 : 11; c.height = 10;
  const g = c.getContext('2d'), at = (x, y) => 'Xh'.includes(HEART[y]?.[x] || '-');
  const shift = (x) => (broken && x > 4 ? 2 : 0);
  const cut = (x, y) => broken && x === 4 + (y % 2);   // the crack
  for (const pass of [0, 1]) for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) {
    if (!at(x, y) || cut(x, y)) continue;
    const X = x + 1 + shift(x), Y = y + 1;
    if (!pass) { g.fillStyle = dark; g.fillRect(X - 1, Y, 3, 1); g.fillRect(X, Y - 1, 1, 3); } else { g.fillStyle = HEART[y][x] === 'h' ? light : fill; g.fillRect(X, Y, 1, 1); }
  }
  return c;
}
let art = null;
function pictures() {
  if (art) return art;
  const pink = pixelHeart('#ff3d7f', '#ffd3e2', '#4a0626'), red = pixelHeart('#ff2347', '#ffb3b3', '#45040f'), cream = pixelHeart('#ffe9d2', '#ffffff', '#6b1740');
  const dim = pixelHeart('#c03a74', '#d65c8e', '#4a0828'), sad = pixelHeart('#7f8fc4', '#c9d4ff', '#1a1f40', true);
  const hollow = pixelHeart('#4a0a2c', '#6d1742', '#ff8ab8');   // (not yet)
  const tex = (c) => { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; };
  return (art = { pink, red, cream, dim, sad, hollow, urls: [pink, red, cream].map((c) => c.toDataURL()), maps: [pink, red, cream].map(tex), sadMap: tex(sad) });
}
function drawTrombone(g, slide) {   // 52 x 20 px; slide 0-10 = how far it is pushed out
  g.clearRect(0, 0, 52, 20);
  const dark = '#3a1d05', gold = '#f2b01e', lit = '#ffe68a', R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const tube = (x, y, w) => { R(dark, x, y - 1, w, 4); R(gold, x, y, w, 2); R(lit, x, y, w, 1); };
  tube(8, 5, 26); tube(16, 13, 16);                                                              // the bell's tube, the lower tube
  R(dark, 32, 4, 4, 13); R(gold, 33, 5, 2, 11);                                                  // the tuning bow at the back
  const bell = [6, 5, 4, 3, 3, 2, 2];                                                            // the bell: half its height, column by column
  bell.forEach((h, i) => R(dark, i + 1, 5 - h, 2, h * 2 + 2)); bell.forEach((h, i) => { R(gold, i + 1, 6 - h, 1, h * 2); R(lit, i + 1, 6 - h, 1, 1); });
  R(dark, 0, 0, 1, 12); R(lit, 1, 1, 1, 10);
  tube(12 - slide + 4, 13, 8 + slide); R(dark, 14 - slide, 12, 3, 7); R(gold, 15 - slide, 13, 1, 5);   // the slide
  R(dark, 26, 6, 3, 9); R(gold, 27, 7, 1, 7);                                                    // the brace
  R(dark, 36, 12, 7, 4); R(lit, 37, 13, 5, 1); R(gold, 37, 14, 5, 1); R(dark, 42, 11, 2, 6);     // the mouthpiece
}

// ---------- the board's picture (W x H about 634 x 178; also the beach's sign) ----------
const FONT = '"Arial Black", Verdana, sans-serif';
let grid = null;
function ledGrid(W, H) {   // the LED wall's dark lines over the picture
  if (grid?.width === W && grid.height === H) return grid;
  grid = document.createElement('canvas'); grid.width = W; grid.height = H;
  const g = grid.getContext('2d'); g.fillStyle = 'rgba(12, 0, 16, .2)';
  for (let x = 3; x < W; x += 4) g.fillRect(x, 0, 1, H);
  for (let y = 3; y < H; y += 4) g.fillRect(0, y, W, 1);
  return grid;
}
const ease = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
function label(g, str, x, y, size, color, maxW, edge = '#3a0422') {
  g.font = `900 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = edge; g.lineWidth = Math.max(4, size / 5); g.strokeText(str, x, y, maxW); g.fillStyle = color; g.fillText(str, x, y, maxW);
}
function heart(g, img, x, y, h, turn = 0) {
  const w = h * img.width / img.height;
  if (!turn) { g.drawImage(img, x - w / 2, y - h / 2, w, h); return; }
  g.save(); g.translate(x, y); g.rotate(turn); g.drawImage(img, -w / 2, -h / 2, w, h); g.restore();
}
function emote(g, w, x, y, h, turn = 0, gray = false) {   // the chatter's own emote, from the texture they wear (so it moves)
  const cv = w.tex?.cv;
  if (!cv || w.tex.pending || cv.width < 4) { heart(g, pictures().cream, x, y, h * 0.6); return; }
  const a = cv.width / cv.height, dh = a > 1.45 ? h * 1.45 / a : h, dw = dh * a;
  g.save(); g.translate(x, y + (h - dh) / 2); if (turn) g.rotate(turn); if (gray) g.globalAlpha = 0.72;
  if (w.flip) g.scale(-1, 1);
  g.drawImage(cv, -dw / 2, -dh / 2, dw, dh); g.restore();
}
// v: { pair, phase, e: ms in the phase, left: seconds, yes: [bool, bool] }
function paintBoard(g, W, H, v, t) {
  const P = pictures(), sad = v.phase === 'gag' && v.told, u = H / 178;   // (told: the picture gives nothing away before it happens)
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  g.fillStyle = sad ? '#222a63' : '#7d1250'; g.fillRect(0, 0, W, H);
  g.fillStyle = sad ? '#2f3980' : '#a01c62';   // slow diagonal stripes
  const st = (t / 40) % 80;
  g.beginPath(); for (let x = -H - 80 + st; x < W; x += 80) { g.moveTo(x, H); g.lineTo(x + H, 0); g.lineTo(x + H + 34, 0); g.lineTo(x + 34, H); } g.fill();
  // the heart frame: a chain of hearts, every other one lit, swapping
  const hs = 19 * u, n = Math.floor(W / (hs * 1.5)), m = 5, on = Math.floor(t / 380) % 2;
  for (let i = 0; i <= n; i++) { const x = 11 * u + (W - 22 * u) * i / n; for (const [y, k] of [[11 * u, 0], [H - 11 * u, 1]]) heart(g, sad ? P.dim : (i + k + on) % 2 ? P.pink : P.dim, x, y, hs); }
  for (let j = 1; j < m; j++) for (const [x, k] of [[11 * u, 0], [W - 11 * u, 1]]) heart(g, sad ? P.dim : (j + k + on) % 2 ? P.pink : P.dim, x, 11 * u + (H - 22 * u) * j / m, hs);
  const cy = 86 * u, eh = 84 * u, xs = [W * 0.25, W * 0.75], pair = v.pair, nameY = 145 * u;
  const names = (dx, cols) => { for (let i = 0; i < 2; i++) label(g, pair[i].nick, xs[i] + dx, nameY, 24 * u, cols[i], W * 0.42); };
  if (v.phase === 'search') {
    // the camera pans: the pair slides in, hangs for a moment, and is gone again
    const len = v.len, dx = W * (1 - ease(0, 0.26 * len, v.e)) - W * ease(0.8 * len, len, v.e) + Math.sin(t / 90) * 3;
    for (let i = 0; i < 2; i++) emote(g, pair[i], xs[i] + dx, cy, eh);
    names(dx, ['#ffe9d2', '#ffe9d2']);
    label(g, '?', W / 2 + dx, cy, 70 * u, '#ff8ab4', 90);
    g.strokeStyle = '#ffffff'; g.lineWidth = 4 * u;   // the viewfinder
    const L = 30 * u, T = 28 * u, R = W - L, B = H - T, q = 18 * u;
    g.beginPath(); for (const [x, y, a, b] of [[L, T, 1, 1], [R, T, -1, 1], [L, B, 1, -1], [R, B, -1, -1]]) { g.moveTo(x + a * q, y); g.lineTo(x, y); g.lineTo(x, y + b * q); } g.stroke();
    label(g, 'KISS CAM', W / 2, 32 * u, 28 * u, '#ffffff', W * 0.5, '#c4145a');
  } else {
    const beat = 1 + 0.07 * Math.max(0, Math.sin(t / 150)), pop = v.phase === 'land' ? 1 + 0.5 * (1 - ease(0, 320, v.e)) : 1;
    const close = v.phase === 'kiss' ? v.lean : 0, gap = close * W * 0.135;
    for (let i = 0; i < 2; i++) {
      const d = i ? -1 : 1, off = sad ? -d * 16 * u : 0;
      emote(g, pair[i], xs[i] + d * gap + off, cy + (v.yes[i] && !close && !sad ? -4 * u * Math.abs(Math.sin(t / 170)) : 0), eh * pop, d * close * 0.2 - (sad ? d * 0.12 : 0), sad);
    }
    names(0, [0, 1].map((i) => (sad ? '#aab6e8' : v.yes[i] ? '#ff9cc4' : '#ffe9d2')));
    if (v.phase === 'kiss' && v.told) {
      for (let i = 0; i < 14; i++) { const a = (t / 1500 + i * 0.37) % 1, x = W * ((i * 0.618) % 1); heart(g, i % 3 ? P.pink : P.cream, x + Math.sin(a * 7 + i) * 8, H * (1.1 - a * 1.25), (14 + i % 4 * 6) * u); }
      heart(g, P.red, W / 2, cy - 26 * u, 66 * u * beat);
      label(g, 'MWAH!', W / 2, 32 * u, 30 * u, '#ffffff', W * 0.5, '#c4145a');
    } else if (sad) {
      heart(g, P.sad, W / 2, cy + 2 * u, 66 * u, 0.12 * Math.sin(t / 400));
      label(g, 'WOMP WOMP WOMP', W / 2, 32 * u, 25 * u, '#c9d4ff', W * 0.62, '#10142e');
    } else {
      const both = v.phase !== 'land' && v.yes[0] && v.yes[1], asks = v.phase === 'ask' && !both;
      if (!close) heart(g, P.red, W / 2, cy + 2 * u, 84 * u * beat * pop);
      if (asks) label(g, String(v.left), W / 2, cy - 3 * u, 34 * u, '#ffffff', 60, '#7a0a28');
      if (v.phase !== 'land' && !close) for (let i = 0; i < 2; i++) heart(g, v.yes[i] ? P.pink : P.hollow, xs[i] + (i ? 1 : -1) * 78 * u, cy - 6 * u, (v.yes[i] ? 50 * beat : 44) * u);   // (each one's own answer)
      const ask = asks && Math.floor(t / 1400) % 3 > 0;
      label(g, both ? 'BOTH SAID YES!' : ask ? 'TYPE A KISS!' : 'KISS CAM', W / 2, 32 * u, 28 * u, ask || both ? '#ffe36b' : '#ffffff', W * 0.6, '#c4145a');
    }
    if (v.phase === 'land' && v.e < 220) { g.globalAlpha = 0.75 * (1 - v.e / 220); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }
  g.drawImage(ledGrid(W, H), 0, 0);
  g.restore();
}

const CSS = `
.kc { width: 0; height: 0; }
.kc > * { position: absolute; }
.kc img, .kc canvas { image-rendering: pixelated; }
.kc-ask { transform: translate(-50%, 0); text-align: center; padding: 3px 12px 6px; border-radius: 9px; background: rgba(52, 4, 32, .93); border: 2px solid #ff5f9e;
  box-shadow: 0 0 0 2px #23010f, 0 0 16px rgba(255, 60, 130, .55); color: #fff; font: 900 15px/1.15 Verdana, 'Segoe UI', sans-serif; white-space: nowrap; }
.kc-ask b { display: block; font: 900 25px/1.05 'Arial Black', Verdana, sans-serif; color: #ffe36b; letter-spacing: .5px; text-shadow: 0 2px 0 #7a0a28, 0 0 10px rgba(255, 60, 130, .8); }
.kc-ask small { display: block; font: 700 11px/1.2 Verdana, sans-serif; color: #ffc6da; margin-top: 1px; }
.kc-ask span { color: #ffe9d2; } .kc-ask span.yes { color: #ff8ab8; } 
.kc-ask canvas { position: absolute; top: 50%; width: 46px; height: 42px; margin-top: -23px; } .kc-ask canvas:first-of-type { left: -54px; } .kc-ask canvas:last-of-type { right: -54px; }
.kc-ask.both { border-color: #ffe36b; box-shadow: 0 0 0 2px #23010f, 0 0 22px rgba(255, 210, 90, .8); }
.kc-ask u { display: block; height: 5px; margin-top: 4px; border-radius: 3px; background: #ff3d7f; transform-origin: 0 50%; }
.kc-womp { transform: translate(-50%, -50%); font: 900 24px/1 'Arial Black', Verdana, sans-serif; color: #c9d4ff; white-space: nowrap; -webkit-text-stroke: 5px #10142e; paint-order: stroke fill; }
.kc-big { position: absolute; font: 900 92px/1 'Arial Black', Verdana, sans-serif; color: #c9d4ff; white-space: nowrap; -webkit-text-stroke: 16px #10142e; paint-order: stroke fill; }
.kc-horn { position: absolute; left: 700px; top: 806px; width: 520px; height: 200px; image-rendering: pixelated; }
.kc-sign { width: 316px; height: 90px; margin: -45px 0 0 -158px; border-radius: 9px; border: 4px solid #ffb35c; outline: 3px solid #5a1030; box-shadow: 0 0 22px rgba(255, 70, 140, .6); }
.kc-sign > canvas { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 5px; image-rendering: auto; }
.kc-sign > i { position: absolute; bottom: 100%; width: 2px; height: 26px; background: #ffe9d2; } .kc-sign > img { position: absolute; bottom: calc(100% + 16px); height: 38px; }
`;

export function makeKissCam(C, H) {
  const { walkers, events } = C;
  const { rnd, clamp, evEl, floatAt, screenNote, showCast, showRelease, beachShows, showCandidates, personH } = H;
  const SEARCH = 1300, LAND_MAX = 7500, ASK = 15_000, EVERY = 15 * 60_000, GAP = 34;
  const CLUB = [590, 605];                 // in front of the DJ booth: the board and the two are in one shot, also in the small window
  let lastRun = -Infinity, styled = false;
  const lately = [];                       // who was on it lately: others first
  const here = (w) => walkers.get(w.key) === w && !w.leaving && !w.jan;
  const isMod = (w) => (w.src === 'k' ? (H.serverMods?.kick || []).some((m) => m.toLowerCase() === w.nick.toLowerCase()) : H.isMod(w.nick));
  const fits = (w) => !isMod(w) && !w.gold && !w.title && !w.performer && !(Math.max(w.big || 1, w.bigTo || 1) > 2) && !/bot(rix)?$|^bot/i.test(w.nick) &&
    w.placed && w.x > 20 && w.x < 1900;
  function pickPair(all, near, who) {
    const now = Date.now(), first = who && all.find((w) => w.nick.toLowerCase() === String(who).toLowerCase());
    let best = null, low = Infinity;
    // who talked last (they have to type), then who stands close to the spot and to each other
    const cost = new Map(all.map((w) => [w, Math.min(900, (now - w.last) / 1000) * 2.2 + Math.hypot(w.x - near[0], w.y - near[1]) * 0.45 + (lately.includes(w.key) ? 900 : 0) + (w.riding ? 150 : 0) + rnd(0, 120)]));
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j];
      if (first && a !== first && b !== first) continue;
      const c = cost.get(a) + cost.get(b) + Math.hypot(a.x - b.x, a.y - b.y) * 0.25;
      if (c < low) { low = c; best = a.x <= b.x ? [a, b] : [b, a]; }
    }
    return best;
  }
  const half = (w, y) => C.emHOf(w) * personH(y) * C.K * C.SIZE * (w.big || 1) / C.H0 * Math.min(1.5, w.tex?.aspect || 1) / 2;

  // the two: one pose function each, one result object each (no garbage per frame)
  function actorPose(s, i) {
    const o = { tilt: 0, bob: 0, dx: 0, sx: 1 }, dir = i ? -1 : 1, w = s.pair[i], other = s.pair[1 - i];
    const turn = (p) => { const c = 1 - 2 * p; o.sx = Math.abs(c) < 0.15 ? 0.15 * (c < 0 ? -1 : 1) : c; };
    // px: how far each goes until the two touch (from where the faces really are, once the camera is down there)
    const px = () => { if (s.px) return s.px; const g = s.cine?.geo; if (!g) return [GAP / 2 + 0.05 * C.H0, GAP / 2 + 0.05 * C.H0];
      const side = (k) => g[k].at[0] + (g[k].off + (k === 'P' ? 0.5 : -0.5) * g[k].vw * 0.8) * 0.788, gap = Math.max(0, side('Y') - side('P')) / 0.788 / s.cine.k, rides = [g.P.rides, g.Y.rides], n = rides.filter(Boolean).length;
      return (s.px = [0, 1].map((k) => (rides[k] ? 0 : gap / (n === 1 ? 1 : 2) / (s.pair[k].s || 1)))); };
    return (t) => {
      const e = (t - s.at) / 1000;
      o.tilt = 2.5 * Math.sin(t / 620 + i * 2); o.bob = 0; o.dx = 0; o.sx = 1;
      if (s.phase === 'kiss') {
        const p = ease(KISS.LEAN + 0.15, KISS.TOUCH, e), back = ease(KISS.OUT - 0.3, KISS.OUT + 0.3, e), q = p * (1 - back), peck = e > KISS.TOUCH && e < 7.9 ? Math.sin((e - KISS.TOUCH) * 4.2) : 0;
        o.dx = dir * (px()[i] * q + 1.2 * peck * q); o.tilt = (1 - q) * o.tilt + dir * (11 * q + 2 * peck); o.bob = 11 * Math.abs(Math.sin((e - KISS.OUT) * 6.5)) * back;
      } else if (s.phase === 'gag' && s.yes[i] && !s.yes[1 - i] && s.no !== i) {   // leans in for nothing, and falls flat
        const p = ease(GAG.LEAN, GAG.DODGE + 0.25, e), fall = ease(GAG.FLOP, GAG.FLOP + 0.28, e), up = ease(GAG.RISE + 0.6, GAG.RISE + 1.1, e), hit = Math.max(0, 1 - Math.abs(e - GAG.FLOP - 0.36) / 0.12);
        o.dx = dir * (px()[i] * 1.25 * p + 16 * fall) * (1 - up); o.tilt = dir * (15 * p + 1.6 * Math.sin(e * 24) * p * (1 - fall) + 62 * fall) * (1 - up);
        const g = s.cine?.geo?.[i ? 'Y' : 'P']; o.bob = ((g ? g.vw * 0.44 / s.cine.k / (w.s || 1) : 14) * fall + 5 * hit) * (1 - up);   // (turned about the feet: up by half its width, so it lies on the ground, not in it)
      } else if (s.phase === 'gag') {   // turns away: from a kiss with a hop aside, else both shuffle and look anywhere else
        const dodge = s.yes[1 - i], a = dodge ? GAG.DODGE : GAG.DODGE + 0.2 + i * 0.7, p = ease(a, a + (dodge ? 0.28 : 0.4), e);
        turn(p); o.dx = -dir * p * (dodge ? 34 : 10 + 2 * Math.sin(t / 500)); o.tilt = o.tilt * (1 - p) - dir * p * (dodge ? 9 : 5 + 3 * Math.sin(t / 420 + i));
        o.bob = (dodge ? 16 * Math.sin(Math.PI * clamp((e - a) / 0.32, 0, 1)) : 1.5 * Math.abs(Math.sin(t / 330 + i * 2)) * p);
      } else if (s.yes[i]) { o.tilt = dir * (8 + 3 * Math.sin(t / 170)); o.bob = 4 * Math.abs(Math.sin(t / 170)); o.dx = dir * 3; }   // ready, and it shows
      (s.dxs ||= [0, 0])[i] = o.dx * (w.s || 1);   // (their light goes along)
      return o;
    };
  }
  function put(s, el, x, y) { el.style.left = `${x.toFixed(1)}px`; el.style.top = `${y.toFixed(1)}px`; s.root.append(el); return el; }
  function heartUp(s, x, y, size, dx, dy, ms) {
    const i = new Image(); i.src = pictures().urls[Math.floor(Math.random() * 3)]; i.style.height = `${size}px`;
    put(s, i, x, y);
    const r = rnd(-25, 25);
    i.animate([{ transform: 'translate(-50%, -50%) scale(.2)', opacity: 1 }, { transform: `translate(-50%, -50%) translate(${dx * 0.7}px, ${dy * 0.55}px) scale(1) rotate(${r}deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(.9) rotate(${-r}deg)`, opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' }).onfinish = () => i.remove();
  }
  function makeSign(s) {   // the beach: the board's picture on a sign under two heart balloons
    const d = document.createElement('div'), cv = document.createElement('canvas'); d.className = 'kc-sign'; cv.width = 634; cv.height = 178;
    d.append(cv);
    for (const x of [16, 84]) { const l = document.createElement('i'), b = new Image(); l.style.left = `${x}%`; b.src = pictures().urls[x > 50 ? 1 : 0]; b.style.left = `calc(${x}% - 20px)`; d.append(l, b); }
    put(s, d, s.near[0], s.near[1] - 175);
    d.animate([{ transform: 'translateY(-90px) scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2, 1.4, .4, 1)' });
    d.animate([{ transform: 'translateY(-3px) rotate(-.7deg)' }, { transform: 'translateY(3px) rotate(.7deg)' }], { duration: 1700, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out', delay: 600 });
    s.sign = cv.getContext('2d');
  }
  function askPlate(s) {
    const d = document.createElement('div'), row = document.createElement('div'), b = document.createElement('b'), hint = document.createElement('small'), bar = document.createElement('u');
    d.className = 'kc-ask';
    s.names = s.pair.map((w) => { const n = document.createElement('span'); n.textContent = `@${w.nick}`; return n; });
    row.append(s.names[0], ' + ', s.names[1]);
    row.style.fontSize = `${clamp(400 / ((s.pair[0].nick.length + s.pair[1].nick.length + 6) * 0.72), 9.5, 17).toFixed(1)}px`;
    b.textContent = 'TYPE A KISS!'; hint.textContent = 'a kiss emote, "kiss", 💋 or <3';
    s.hearts = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = 11; c.height = 10; c.getContext('2d').drawImage(pictures().hollow, 0, 0); return c; });
    d.append(s.hearts[0], row, b, hint, bar, s.hearts[1]); s.bar = bar; s.askText = b; s.hint = hint;
    s.plate = put(s, d, s.near[0], s.near[1] + 9);
    d.animate([{ transform: 'translate(-50%, 14px) scale(.6)', opacity: 0 }, { transform: 'translate(-50%, 0)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2, 1.5, .4, 1)' });
  }
  const around = (s) => [...walkers.values()].filter((w) => !s.pair.includes(w) && w.shown && !w.jan && !w.leaving && !(w.hold > 0) && Math.hypot(w.x - s.near[0], w.y - s.near[1]) < 430);
  // the club: nobody stands or dances in front of the two; the nearest few watch from both sides (the beach has its own horseshoe)
  const SIDES = [[-138, 14], [138, -14], [-190, 42], [190, 16], [-150, 84], [158, 66], [-245, 60], [240, 46]];
  function makeRoom(s) {
    if (s.beach) return;
    const [x, y] = s.near, busy = new Set(s.audience.map((w) => w.kcSide));
    const send = (w, i) => { const mark = C.nearestClear([x + SIDES[i][0], y + SIDES[i][1]]); w.kcSide = i; busy.add(i); w.partyDance = true; showCast(w, mark); s.audience.push(w); };
    const free = showCandidates().filter((w) => !s.pair.includes(w) && w.placed && !w.riding).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
    for (const w of free) {
      const inFront = Math.abs(w.x - x) < 112 && w.y > y - 26 && w.y < y + 105;
      if (!inFront && (s.audience.length >= 5 || Math.hypot(w.x - x, w.y - y) > 330)) continue;
      const side = w.x < x ? 0 : 1;
      let i = SIDES.findIndex((_, k) => k % 2 === side && !busy.has(k)); if (i < 0) i = SIDES.findIndex((_, k) => !busy.has(k));
      if (i >= 0) send(w, i);
    }
  }
  // the two pink spotlights: over the crowd, then onto the two and with them
  function lights(s, t) {
    const c = s.cine; if (!c?.live) return;
    const e = (t - s.at) / 1000, L = c.light, dim = s.beach ? 0.52 : 0.58;
    if (s.phase === 'search') {
      L.dim = 1 - (1 - dim) * ease(0, 0.7, e); L.spot = [ease(0.3, 0.5, e), ease(0.55, 0.75, e)]; L.angle = 7;
      const [x, y] = s.near; for (let i = 0; i < 2; i++) { const a = e * (i ? 1.5 : 1.75) + i * 2.4, w = s.lamp[i]; w[0] = x + (s.beach ? 0 : 60) + 250 * Math.sin(a) + 60 * Math.sin(a * 2.3); w[1] = y + (s.beach ? 60 : 70) + 95 * Math.cos(a * 1.35); }
    } else {
      const k = s.phase === 'land' ? 0.12 : 0.3, gag = s.phase === 'gag' && s.view.told, T = s.T;
      for (let i = 0; i < 2; i++) { const w = s.pair[i], q = s.lamp[i]; if (!here(w)) continue; q[0] += (w.x + (s.flying ? (s.dxs?.[i] || 0) * 0.8 : 0) - q[0]) * k; q[1] += (w.y - q[1]) * k; }
      L.angle = s.phase === 'land' ? 6.4 : 5.8; L.dim = dim;
      if (gag !== !!s.blue) { s.blue = gag; c.tint(gag ? 0x6f8cff : 0xff6fb0); }
      c.shade(gag && c.e < T.RISE - 0.2 ? [0.42, 0.62, 1] : null);
      if (T && c.e > 0) { const up = ease(T.RISE, T.END - 0.3, c.e); L.dim = (gag ? dim * 0.8 : dim) * (1 - up) + up; L.spot = [1 - up, 1 - up]; if (c.e > T.RISE) c.bars(false); }
      else if (T) { const up = ease(0.8, 2.4, e); L.dim = dim * (1 - up) + up; L.spot = [1 - up, 1 - up]; }   // (no camera move: one of them is gone)
      else L.spot = [1, 1];
    }
    for (let i = 0; i < 2; i++) c.aim(i, ...s.lamp[i]);
    if (s.phase === 'ask') c.still(t);
    if (s.flying && !s.down && c.e >= s.T.END) { s.down = true; c.landed(t); s.root.style.visibility = ''; s.sign?.canvas.parentNode.remove(); s.sign = null; }
  }
  const caption = (s, i) => { s.cap?.remove(); s.cap = null; if (i == null) return; const d = s.cine.el('qdname y', ''); d.style.letterSpacing = '1px'; d.style.top = '868px'; d.textContent = s.yes[i] ? `${s.pair[i].nick} ♥` : `${s.pair[i].nick} ...`; s.cap = d; };
  function faces(s, e) {   // the names under the two close-ups
    const T = s.T, lead = s.yes[1] && !s.yes[0] ? 1 : 0, i = !s.flying ? null : e >= T.FACES && e < T.HALF ? lead : e >= T.HALF && e < (T.LEAN && s.phase === 'kiss' ? T.LEAN : T.WIDE) ? 1 - lead : null;
    if (i !== s.capI) { s.capI = i; caption(s, i); }
  }
  const mid = (s) => { const g = s.cine.geo; return [(g.P.at[0] + g.Y.at[0]) / 2, g.C[1] + (g.P.mid + g.Y.mid) / 2, (g.P.at[2] + g.Y.at[2]) / 2]; };
  const SHOW = [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.6)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.12)', offset: 0.05 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.1 }, { opacity: 1, offset: 0.92 }, { opacity: 0 }];
  function titled(s, key, sub, ms, word, tone) {
    if (!s.flying) { s.big = H.bigText(word, { tone, small: sub, ms }); return; }
    s.title = s.cine.title(key, SHOW, { duration: ms, fill: 'forwards' }, '850px'); s.sub = s.cine.el('qdsub', ''); s.sub.textContent = sub; s.sub.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.92 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
  }
  function kissStep(s, t, e) {
    const [a, b] = s.pair, [x, y] = s.near, K = KISS, c = s.cine, M = pictures().maps;
    if (!s.flying) events.camera = { x, y: y - 48, z: clamp(C.director.zoom, 2.4, 3) };
    faces(s, e);
    if (s.flying) {
      if (e > 0.9 && e < 8.8 && t - (s.drift || 0) > 150) {   // hearts drifting through the picture, a few of them close to the lens
        s.drift = t; const m = mid(s), near = Math.random() < 0.25, face = e > K.FACES && e < K.LEAN, off = rnd(face ? 1.1 : e > K.LEAN && e < K.OUT ? 1.7 : 0, 3.4) * (Math.random() < 0.5 ? -1 : 1), m0 = face ? s.cine.look : m; c.love([m0[0] + off,   // (never over the face in a close-up)
          m[1] + rnd(-1.3, 0.4), m[2] + rnd(-1.6, 1.6)], { map: M[Math.floor(rnd(0, 3))], size: near ? 0.42 : rnd(0.12, 0.24), v: [rnd(-0.2, 0.2), rnd(0.3, 0.8), 0], life: rnd(1800, 2800), op: near ? 0.5 : 0.85 });
      }
      const beat = 1 + 0.07 * Math.max(0, Math.sin(t / 150)); c.behind(M[1], 0.66 * s.cine.view * beat * ease(K.TOUCH, K.TOUCH + 0.3, e) * (1 - ease(K.OUT - 0.4, K.OUT, e)), 0.95);
    }
    if (e > K.TOUCH && !s.burst) {
      s.burst = true;
      if (s.flying) { const m = mid(s); for (let i = 0; i < 30; i++) { const an = i / 30 * Math.PI * 2, r = rnd(1.6, 4.4), R = 0.36 * c.view; c.love([m[0] + Math.cos(an) * R * 1.5, m[1] + 0.1 + Math.sin(an) * R, m[2]], { map: M[i % 3], size: rnd(0.16, 0.4), v: [Math.cos(an) * r, Math.sin(an) * r * 0.8 + 0.6, rnd(-1, 1)], life: rnd(1500, 2700) }); } }
      else for (let i = 0; i < 20; i++) { const an = i / 20 * Math.PI * 2, r = rnd(60, 125); heartUp(s, x, y - 48, rnd(12, 26), Math.cos(an) * r * 1.3, Math.sin(an) * r * 0.8 - 20, rnd(1100, 1900)); }
      for (const w of around(s)) w.cheerUntil = t + rnd(3000, 5400);
    }
    if (e > K.TOUCH + 0.75 && !s.said) { s.said = true; titled(s, 'mwah', `${a.nick} ♥ ${b.nick}`, 4200, 'MWAH!', 'pink'); }   // (first the kiss, then the word)
    if (e > K.OUT && !s.claps) { s.claps = true; around(s).slice(0, 8).forEach((w, i) => s.oohs.push({ w, at: t + 1500 + i * 170, text: ['👏', '🎉', 'AWWW', '❤️'][i % 4], color: '#ffd3e2' })); for (const w of around(s)) w.cheerUntil = t + rnd(3400, 4800); }
    return e > K.END + 1.6 ? 'end' : 'play';
  }
  function gagStep(s, t, e) {
    const [x, y] = s.near, K = GAG, lead = s.yes[0] !== s.yes[1] && s.no !== (s.yes[0] ? 0 : 1) ? (s.yes[0] ? 0 : 1) : -1, at = lead < 0 ? K.DODGE + 1.1 : K.FLOP + 0.75, L = s.flying ? s.cine : null;
    if (!L) events.camera = { x, y: y - 62, z: clamp(C.director.zoom, 2.2, 2.8) };
    faces(s, e);
    if (L && e < K.DODGE - 0.6 && t - (s.drift || 0) > 260) { s.drift = t; const m = mid(s); L.love([m[0] + rnd(-3, 3), m[1] + rnd(-1.2, 0.4), m[2] + rnd(-1.4, 1.4)], { map: pictures().maps[Math.floor(rnd(0, 3))], size: rnd(0.12, 0.24), v: [0, rnd(0.3, 0.7), 0], life: 1500 }); }
    if (e > (lead < 0 ? K.DODGE + 0.3 : K.DODGE + 0.05) && !s.broke) { s.broke = true; if (L) { const m = mid(s); L.love([m[0], m[1] + 0.5, m[2]], { map: pictures().sadMap, size: 0.75, v: [0, 0.05, 0], life: 3600, sway: 0 }); L.weed(t + 500); } else floatAt(s.pair[0], '💔', '#c9d4ff'); }
    if (lead >= 0 && e > K.FLOP + 0.3 && !s.thud) { s.thud = true; if (L) { const m = mid(s); for (let i = 0; i < 8; i++) L.love([m[0] + rnd(-0.3, 0.3), 0.25, m[2]], { map: pictures().sadMap, size: 0.2, v: [rnd(-1.8, 1.8), rnd(0.3, 1.1), rnd(-0.6, 0.6)], life: 900 }); } }
    if (e > at && !s.hornAt) {
      s.hornAt = t; s.k = 0; const c = document.createElement('canvas'); c.width = 52; c.height = 20; s.hornG = c.getContext('2d');
      if (L) { s.horn = L.el('kc-horn', ''); c.style.cssText = 'width:100%;height:100%;image-rendering:pixelated'; s.horn.append(c); } else { c.style.cssText = 'width:104px;height:40px;margin:-20px 0 0 -52px'; s.horn = put(s, c, x, y - 108); }
    }
    if (s.hornAt) {
      const h = t - s.hornAt, i = Math.floor(h / 720), u = h % 720 / 720, down = Math.min(2, i), slide = Math.round(i > 2 ? 10 : 3 * down + 4 * Math.sin(Math.PI * Math.min(1, u * 1.4)));   // three notes, each lower and longer out
      if (slide !== s.slide) { s.slide = slide; drawTrombone(s.hornG, slide); }
      s.horn.style.transform = `rotate(${(6 - 7 * down - (i > 2 ? 0 : 5 * Math.sin(Math.PI * u))).toFixed(1)}deg)`;
      if (i < 3 && s.k <= i) {
        s.k = i + 1; const text = ['WOMP', 'WOMP', 'WOOOMP'][i];
        if (L) { const d = L.el('kc-big', ''); (s.words ||= []).push(d); d.textContent = text; d.style.left = `${[230, 560, 1190][i]}px`; d.style.top = `${[600, 700, 790][i]}px`; d.style.fontSize = `${76 + 14 * i}px`; d.animate([{ scale: '.4', opacity: 0 }, { scale: '1.15', opacity: 1, offset: 0.12 }, { scale: '1', opacity: 1, offset: 0.8 }, { scale: '1', opacity: 0 }], { duration: 2500 - 200 * i, fill: 'forwards' }); }
        else { const d = document.createElement('div'); d.className = 'kc-womp'; d.textContent = text; put(s, d, x - 4 + [-92, 0, 116][i], y - 90 + i * 13); setTimeout(() => d.remove(), 2200); }
      }
      if (L && e > K.RISE - 0.2 && !s.hornOff) { s.hornOff = true; s.horn.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }); }
    }
    if (e > K.END + 0.2 && !s.sweat) { s.sweat = true; for (let i = 0; i < 2; i++) if (here(s.pair[i])) floatAt(s.pair[i], s.yes[i] ? '💔' : s.yes[1 - i] ? '😬' : ['😳', '😶'][i], '#c9d4ff'); }
    return e > K.END + 1.4 ? 'end' : 'play';
  }
  function next(s, phase, t) { s.phase = phase; s.at = t; s.k = 0; }
  function result(s, t) {
    s.plate?.remove(); s.plate = s.bar = null;
    const ok = s.yes[0] && s.yes[1] && s.no < 0 && s.pair.every(here), T = ok ? KISS : GAG, lead = s.yes[1] && !s.yes[0] ? 'Y' : 'P', c = s.cine;
    next(s, ok ? 'kiss' : 'gag', t); s.T = T;
    if (c?.live && s.pair.every((w) => here(w) && w.atMark)) { c.cast(...s.pair); s.flying = c.move(t, ok ? kissShots : (g) => gagShots(g, lead), T.END, T.RISE, clamp(2.3, 1.7, C.director.zoom > 3 ? 2.6 : 2.3)); }
    if (s.flying) s.root.style.visibility = 'hidden';
  }
  function watch(s, t) {   // the crowd reacts to the landing
    const near = around(s).sort(() => Math.random() - 0.5);
    for (const w of near) if (w.pause > 0) C.face(w, s.near[0] - w.x);
    near.slice(0, 6).forEach((w, i) => { s.oohs.push({ w, at: t + i * 160, text: ['ooOOooh', 'OOOOH', '👀', 'ooOOH!'][i % 4] }); });
  }
  function paint(s, t) {
    if (t - s.drawn < 80) return;   // 12 pictures a second are plenty on an LED wall
    s.drawn = t;
    const v = s.view, me = (t - s.at) / 1000; v.told = s.phase === 'kiss' ? me > KISS.TOUCH : s.phase === 'gag' && me > GAG.DODGE + (s.yes.some(Boolean) ? 0.7 : 0.2); v.lean = s.phase === 'kiss' ? ease(KISS.LEAN, KISS.TOUCH, me) * (1 - ease(KISS.OUT, KISS.OUT + 0.5, me)) : 0; v.phase = s.phase; v.pair = s.pair; v.yes = s.yes; v.e = t - s.at; v.len = SEARCH;
    if (s.phase === 'search') { const i = Math.min(s.decoys.length - 1, Math.floor(v.e / SEARCH)); v.pair = s.decoys[i]; v.e -= i * SEARCH; }
    v.left = Math.max(0, Math.ceil((ASK - v.e) / 1000));
    if (s.sign) paintBoard(s.sign, 634, 178, v, t);
    else if (!s.beach) screenNote({ picture: s.board, ms: 1500 });
  }

  return {
    automatic: true, small: true,
    cast(manual, who) {
      const now = performance.now(), beach = beachShows();
      if (!manual && now - lastRun < EVERY) return null;
      let all = showCandidates().filter(fits);
      if (!manual) all = all.filter((w) => Date.now() - w.last < 120_000);   // on its own only when two talked in the last 2 minutes
      if (all.length < 2) return null;
      const sand = beach?.center('sand');   // (as the duels, but far enough from the edge of the picture for the camera to put the two in its middle)
      const near = beach ? beach.point([Math.min(sand[0], 1445), sand[1]]) : CLUB, pair = pickPair(all, near, typeof who === 'string' ? who : null);
      return pair && { near, pair };
    },
    start(c) {
      if (!styled) { styled = true; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); }
      const { near, pair } = c, t = performance.now(), beach = !!beachShows();
      lastRun = t; lately.push(...pair.map((w) => w.key)); lately.splice(0, Math.max(0, lately.length - 8));
      const s = { pair, near, beach, phase: 'search', at: t, k: 0, yes: [false, false], no: -1, drawn: 0, view: {}, oohs: [], audience: [], audienceCenter: near, slow: pair.map((w) => w.slow), roomAt: 0 };
      // who the camera passes on the way: any other three pairs
      const rest = [...walkers.values()].filter((w) => !pair.includes(w) && here(w) && !w.gold && w.tex?.cv).sort(() => Math.random() - 0.5);
      s.decoys = [0, 1, 2].map((i) => [rest[i * 2], rest[i * 2 + 1]]).filter((p) => p[0] && p[1]);
      s.searchMs = Math.max(1, s.decoys.length) * SEARCH; if (!s.decoys.length) s.decoys = [pair];
      s.root = evEl('kc', '', 0, 0); s.root.style.transform = 'none';
      s.board = (g, W, HH) => paintBoard(g, W, HH, s.view, performance.now());
      if (beach) { makeSign(s); for (const w of pair) beachShows().hold(w); }   // held before the audience is picked: it took the pair
      H.evLayer.style.zIndex = '1';   // the plate over the chat bubbles
      s.cine = H.cine?.(pair[0], pair[1], { near }) || null; s.cine?.tint(0xff6fb0); s.lamp = [[near[0] - 200, near[1]], [near[0] + 200, near[1]]];
      return s;
    },
    step(s, t) {
      const [a, b] = s.pair, [x, y] = s.near, e = t - s.at, top = C.director.zoom / 2.5;
      const both = a.atMark && b.atMark;
      for (let i = s.oohs.length - 1; i >= 0; i--) if (t >= s.oohs[i].at) { const o = s.oohs[i]; s.oohs.splice(i, 1); if (here(o.w)) floatAt(o.w, o.text, o.color || '#ffb3d0'); }
      if (s.phase !== 'search') {
        if (!s.beach && t > s.roomAt) { s.roomAt = t + 700; makeRoom(s); }
        for (let i = 0; i < 2; i++) { const w = s.pair[i]; if (w.atMark && !w.pose) { w.pose = actorPose(s, i); C.face(w, i ? -1 : 1); } }
        // someone left the club in the middle of it: the other one is left standing
        if (s.phase !== 'kiss' && s.phase !== 'gag' && !s.pair.every(here)) { if (!s.pair.some(here)) return 'end'; s.no = here(a) ? 1 : 0; result(s, t); }
      }
      paint(s, t); lights(s, t);
      switch (s.phase) {
        case 'search':
          events.camera = s.beach ? { x, y: y - 60, z: 1.6 } : { x: 600, y: 470, z: 1.75 };   // (the board and the crowd under the two lights)
          if (e < s.searchMs) return 'play';
          if (!s.pair.every((w) => (s.beach ? here(w) && w.beach?.show : H.isFree(w)))) {   // one of them left (or joined something else) while the board was searching
            if (s.beach) for (const w of s.pair) if (w.beach?.show) showRelease(w);
            const p = pickPair(showCandidates().filter(fits), s.near); if (!p) return 'end';
            s.pair = p; s.slow = p.map((w) => w.slow);
          }
          next(s, 'land', t);
          for (let i = 0; i < 2; i++) {
            const w = s.pair[i]; if (!here(w)) continue;
            const d = half(w, y) + GAP / 2 * personH(y) * C.K * C.SIZE / C.H0, mark = [x + (i ? d : -d), y];
            if (!s.beach) w.partyDance = true;   // (the walk grid lets only dancers across the dance floor)
            w.reeducating = true;                // (their look stays what it was while they type kisses; 3d-crowd.js dressFromChat)
            showCast(w, mark);
            w.slow = clamp(Math.hypot(w.x - mark[0], w.y - mark[1]) / (C.walkSpeed(w.y, true) * 4), 1, 3.2);   // there in about 4 s
          }
          watch(s, t); H.bubbleFocus(s.pair);   // (other people's lines go faint: the two are what counts)
          s.cine?.cast(...s.pair);
          return 'play';
        case 'land':
          events.camera = s.beach ? { x, y: y - 92, z: clamp(2 * top, 1.6, 2.1) } : { x: x - 18, y: 512, z: clamp(2 * top, 1.7, 2.1) };   // the board and the two
          if (e < 1200 || (!both && e < LAND_MAX)) return 'play';
          next(s, 'ask', t); askPlate(s);
          return 'play';
        case 'ask': {
          s.bar.style.transform = `scaleX(${clamp(1 - e / ASK, 0, 1).toFixed(3)})`;
          for (let i = 0; i < 2; i++) if (s.yes[i] !== !!s.names[i].className) {   // (their heart fills)
            s.names[i].className = s.yes[i] ? 'yes' : ''; const c = s.hearts[i].getContext('2d'); c.clearRect(0, 0, 11, 10); c.drawImage(s.yes[i] ? pictures().pink : pictures().hollow, 0, 0);
            if (s.yes[i]) s.hearts[i].animate([{ scale: '.4' }, { scale: '1.7', offset: 0.35 }, { scale: '1' }], { duration: 420, easing: 'ease-out' });
          }
          if (s.yes[0] && s.yes[1] && !s.both) { s.both = true; s.plate.classList.add('both'); s.askText.textContent = 'BOTH SAID YES!'; s.hint.textContent = 'here it comes'; H.cine && around(s).slice(0, 5).forEach((w, i) => s.oohs.push({ w, at: t + i * 130, text: ['😮', '👀', 'OOOH'][i % 3], color: '#ffd3e2' })); }
          if (e > s.k * 900) { s.k++; for (const i of [0, 1]) if (s.yes[i]) heartUp(s, s.pair[i].x, y - 60, rnd(13, 19), rnd(-18, 18), -48, 1300); }
          if (s.no >= 0) { result(s, t); return 'play'; }
          // both in: a short breath, then the kiss; wait a little longer for someone still on the way
          if (s.yes[0] && s.yes[1] ? (both && t - s.yesAt > 1100) || e > ASK + 5000 : e >= ASK) result(s, t);
          return 'play';
        }
        case 'kiss': return kissStep(s, t, e / 1000);
        case 'gag': return gagStep(s, t, e / 1000);
      }
      return 'play';
    },
    chat(s, m) {   // only the two on the screen, from the moment it lands on them
      if (s.phase !== 'land' && s.phase !== 'ask') return;
      const i = s.pair.findIndex((w) => w.key === m.key); if (i < 0) return;
      const k = readKiss(m.text, m.tokens);
      if (k > 0 && !s.yes[i]) { s.yes[i] = true; s.yesAt = performance.now(); } else if (k < 0) { s.yes[i] = false; s.no = i; }
    },
    end(s) {
      s.root.remove(); s.big?.remove(); s.title?.remove(); s.sub?.remove(); s.cap?.remove(); s.flying && s.horn?.remove(); for (const d of s.words || []) d.remove(); s.cine?.close(); H.evLayer.style.zIndex = ''; H.bubbleFocus(null);
      if (!s.beach) screenNote({ picture: null });
      s.pair.forEach((w, i) => { w.pose = null; w.reeducating = false; w.partyDance = false; if (s.phase !== 'search' || w.beach?.show) { w.slow = s.slow[i]; showRelease(w); } });
      for (const w of s.audience) { delete w.kcSide; if (!s.beach) w.partyDance = false; }   // (they are released by the event director)
    },
  };
}
