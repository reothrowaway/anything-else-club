// M47 (11 Dec 2026): names hidden as the club page hides them, by its own walk-behind pieces.
// The club page draws a name inside the chatter's element, so a walk-behind piece drawn over the chatter covers the name
// too. Which pieces, where and when, exactly as club/index.html does it:
//   - the pack's walker-holdout pieces (pack-m, the same 200 as its scene.json occluders) with their own pictures' alpha
//     (index.html buildHoldouts / compose: the room cut through the piece's alpha), long diagonal pieces cut into 8 px
//     strips with their own floor line (stripHoldout), the cart's floor line at y 1010;
//   - a piece is drawn only while someone (a chatter's box or a vehicle) stands behind it and overlaps it (markHoldouts);
//   - never the pieces the page treats as floor or wall: the bar stairs (WALK_ON), the west wall return
//     (WALL_NEVER_OVER), the vendor's cart;
//   - a piece with a mover that is off at rest (the cat's and the bouncer's states, the limbo set, the lime press, the
//     VIP sparkler, the dominoes hand) only while that mover shows; a mover's current frame is drawn into its piece (a
//     palm's fronds as it leans, the cat's pose);
//   - over a chatter whose depth line (1/8 px) is above the piece's floor line.
// The door leaves are not walk-behind pieces on the page (they are drawn in its room picture): open or closed they never
// hide a name, only the jambs and the fins beside them do. Below the club the beach pack's walk-behind pieces (beach.js:
// always drawn while the beach shows, the night or sunset set, each at its current frame) hide names the same way.
// The hidden 2x2 stage-pixel cells of a name's box become one even-odd clip-path polygon, as M46's depth method.
const ALPHA = 128;   // a piece's pixel covers the name from half opacity up (the clip is all or nothing)

function alphaOf(img, sx = 0, sy = 0, w = img.width, h = img.height) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, sx, sy, w, h, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  return a;
}
const loadImage = (u) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = u; });

export async function makePieces({ manifest, PACK = '/club/art/pack-m/', mover = () => null, palmLean = () => null, musicTick = null }) {
  const A = (manifest?.assets || []).filter((a) => a.kind !== 'fallback');
  const role = (a) => a.role || a.kind;
  const motion = A.filter((a) => role(a) === 'motion' || role(a) === 'motion-shade');
  const holdFor = new Map(motion.filter((a) => a.holdout).map((a) => [a.holdout, a]));
  const hold = A.filter((a) => role(a) === 'walker-holdout');
  const imgs = await Promise.all(hold.map((a) => loadImage(PACK + a.file)));
  // index.html: WALK_ON, WALL_NEVER_OVER, the vendor's cart, NO_STRIPS
  const WALK_ON = /bar-stair-[0-9]|Bar stair/i, WALL_NEVER_OVER = /west-return|West return/i, NO_STRIPS = /bar-stair|Bar stair|bartender|mascot|mirror-ball|lantern|lamp/i;
  const INDOOR_WIND = /^loop\.(palm-(0[1-9]|1[0-4])|window-\d+-valance)(\.|$)/;
  const club = [];
  hold.forEach((h0, i) => {
    const img = imgs[i];
    if (!img) return;
    const h = { ...h0, img, mover: holdFor.get(h0.id) || null };
    if (/mascot-vendor/.test(h.id)) h.base_y = 1010;
    const name = `${h.id} ${h.name || ''}`;
    h.surface = WALK_ON.test(name) || WALL_NEVER_OVER.test(name) || /mascot-vendor/.test(name);
    if (h.surface) return;   // (never drawn over a chatter: nothing to hide)
    const all = alphaOf(img), W = img.width, Hn = img.height, base = h.base_y ?? h.y + h.h;
    const piece = (x0, x1, b, k) => {   // image columns x0..x1 of the piece, floor line b
      const w = x1 - x0, a = new Uint8Array(w * Hn);
      for (let y = 0; y < Hn; y++) a.set(all.subarray(y * W + x0, y * W + x1), y * w);
      const sx = h.w / W, sy = h.h / Hn;
      club.push({ id: k == null ? h.id : `${h.id}#${k}`, x: h.x + x0 * sx, y: h.y, w: w * sx, h: h.h, iw: w, ih: Hn, sx, sy, a, z: Math.round(b), mover: h.mover, need: false });
    };
    // stripHoldout (index.html): 4 image px (8 stage px) strips, each with the line where it meets the floor
    if ((h.frames || 1) > 1 || NO_STRIPS.test(name)) { piece(0, W, base); return; }
    const SW = 4, strips = [];
    for (let x0 = 0; x0 < W; x0 += SW) {
      let bot = -1;
      for (let x = x0; x < Math.min(W, x0 + SW); x++) for (let y = Hn - 1; y > bot; y--) if (all[y * W + x] > 40) { bot = y; break; }
      const gy = bot < 0 ? null : h.y + (bot + 1) * (h.h / Hn);
      strips.push(gy === null ? null : gy >= h.y + h.h * 0.65 && gy < base - 6 ? Math.round(gy) : base);
    }
    if (!strips.some((b) => b !== null && b < base - 6)) { piece(0, W, base); return; }
    const runs = [];
    for (let s = 0; s < strips.length; s++) {
      const b = strips[s], r = runs[runs.length - 1];
      if (r && (b === null || r[2] === null || Math.abs(b - r[2]) <= 2)) { r[1] = s + 1; if (b !== null) r[2] = r[2] === null ? b : Math.max(r[2], b); }
      else runs.push([s, s + 1, b]);
    }
    runs.forEach(([a, b, rb], k) => piece(a * SW, Math.min(W, b * SW), rb ?? base, k));
  });
  // a mover's sheet alpha, loaded the first time a name meets its piece
  const sheets = new Map();
  function sheetOf(a, im) {
    let s = sheets.get(a.id);
    if (s === undefined) {
      s = null; sheets.set(a.id, s);
      const done = (img) => { if (!img) return; const cols = a.cols || 1, rows = a.rows || 1; sheets.set(a.id, { a: alphaOf(img), W: img.width, fw: img.width / cols, fh: img.height / rows, cols }); };
      if (im) done(im); else loadImage(PACK + a.file).then(done);
    }
    return s;
  }
  // the mover's frame now (null: not shown). Mascot states, the limbo set, the sparkler, the dominoes hand and the lime
  // press come from the room's life (3d-life.js, the page's own rules); a palm's frame from its lean in the 3D page's
  // wind (3d-test.js stepWind, the page's spring and frame formula); the rest on their clock (the mirror ball: music)
  function moverFrame(mv, t) {
    const st = mover(mv.id);
    if (st) return st.on ? st.f : null;
    const n = mv.frames || 1;
    if ((mv.rest ?? 1) === 0) return null;
    if (mv.group === 'wind') {
      if (n <= 1 || INDOOR_WIND.test(mv.id)) return 0;
      const key = /palm-\d+/.exec(mv.id)?.[0], wl = key ? palmLean(key) : null;
      if (wl == null) return 0;
      return Math.round((Math.acos(Math.max(-1, Math.min(1, 1 - 2 * Math.min(wl, 1)))) / Math.PI) * (n / 2)) % n;
    }
    if (!musicTick) return 0;
    const k = mv.clock === 'music' ? musicTick(t) : musicTick(t) * (120 / 118);
    return Math.floor(k) % n;
  }
  // does piece P cover stage point (X, Y) now
  function covers(P, X, Y, f) {
    const ix = Math.floor((X - P.x) / P.sx), iy = Math.floor((Y - P.y) / P.sy);
    if (ix < 0 || iy < 0 || ix >= P.iw || iy >= P.ih) return false;
    if (P.a && P.a[iy * P.iw + ix] >= ALPHA) return true;
    if (f == null || !P.sheet) return false;
    const mv = P.mv, S = P.sheet;
    const mx = Math.floor(((X - mv.x) / mv.w) * S.fw), my = Math.floor(((Y - mv.y) / mv.h) * S.fh);
    if (mx < 0 || my < 0 || mx >= S.fw || my >= S.fh) return false;
    return S.a[(Math.floor(f / S.cols) * S.fh + my) * S.W + (f % S.cols) * S.fw + mx] >= ALPHA;
  }
  // markHoldouts: which pieces have someone (or a vehicle) behind them now. boxes: [x0, y0, x1, y1, depth line]
  function prep(boxes) {
    for (const P of club) {
      let need = false;
      if (P.mover && (P.mover.rest ?? 1) === 0 && !mover(P.mover.id)?.on) { P.need = false; continue; }
      for (const b of boxes) if (b[4] < P.z && b[0] < P.x + P.w && b[2] > P.x && b[1] < P.y + P.h && b[3] > P.y) { need = true; break; }
      P.need = need;
    }
  }
  // the beach's pieces (3d-beach.js namePieces: beach.js's walk-behind pieces, their state and frame)
  const beachPieces = new Map();
  function beachPiece(a) {
    let P = beachPieces.get(a);
    if (!P) {
      const cols = a.cols || 1, rows = a.rows || 1;
      P = { id: a.id, x: a.x, y: a.y, w: a.w, h: a.h, z: Math.round(a.base_y ?? a.y + a.h), a: null, mv: a, sheet: null, iw: 0, ih: 0, sx: 2, sy: 2 };
      if (a.im) { P.iw = Math.round(a.im.width / cols); P.ih = Math.round(a.im.height / rows); P.sx = a.w / P.iw; P.sy = a.h / P.ih; }
      beachPieces.set(a, P);
    }
    if (!P.sheet && a.im) P.sheet = sheetOf(a, a.im);
    return P;
  }
  const cache = new Map();
  let hid = new Uint8Array(4096);
  const cand = [], frames = [];
  function mask(w, fx, fy, T, tagW, tagH, t = performance.now()) {
    const bw = tagW + 16, bh = tagH + 16, x0 = fx - bw / 2, y0 = fy + T - 8, x1 = x0 + bw, y1 = y0 + bh;
    // (final check, 11 Dec 2026) the name sits inside the chatter's element on the page, at its full z-index (depth line
    // x 8 + emote priority, the same line M47c covers the cutout by): w.wz8; 1e9 = drawn over the ending video
    const wz = Number.isFinite(w.wz8) ? w.wz8 : Math.round((w.at?.y ?? w.y) * 8);
    // beach.js liftNames: names by the boombox (115 x 58 stage px round it) ride over everything on the page
    if (w.beach && w.placed && Math.abs(w.x - 1259.2) < 115 && Math.abs(w.y - 2234.4) < 58) return '';
    cand.length = 0; frames.length = 0;
    for (const P of club) {
      if (!P.need || wz >= P.z * 8 || P.x >= x1 || P.x + P.w <= x0 || P.y >= y1 || P.y + P.h <= y0) continue;
      let f = null;
      if (P.mover) {
        f = moverFrame(P.mover, t);
        if (f != null) { P.mv = P.mover; P.sheet = sheetOf(P.mover); }
      }
      cand.push(P); frames.push(f);
    }
    const BP = window.Beach?.namePieces?.();
    if (BP?.active) for (const a of BP.list) {
      if (a.x >= x1 || a.x + a.w <= x0 || a.y >= y1 || a.y + a.h <= y0 || !BP.on(a)) continue;
      const P = beachPiece(a);
      if (wz >= P.z * 8) continue;
      cand.push(P); frames.push(BP.frame(a, t));
    }
    if (!cand.length) return '';
    const cols = Math.ceil(bw / 2), rows = Math.ceil(bh / 2);
    if (hid.length < cols * rows) hid = new Uint8Array(cols * rows * 2);
    hid.fill(0, 0, cols * rows);
    let any = false;
    for (let i = 0; i < cand.length; i++) {
      const P = cand[i], f = frames[i];
      const c0 = Math.max(0, Math.floor((P.x - x0 - 1) / 2)), c1 = Math.min(cols, Math.ceil((P.x + P.w - x0) / 2));
      const r0 = Math.max(0, Math.floor((P.y - y0 - 1) / 2)), r1 = Math.min(rows, Math.ceil((P.y + P.h - y0) / 2));
      for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) {
        const j = r * cols + c;
        if (!hid[j] && covers(P, x0 + c * 2 + 1, y0 + r * 2 + 1, f)) { hid[j] = 1; any = true; }
      }
    }
    if (!any) return '';
    // hidden runs per row; a name only touched in its 8 px glow margin stays whole (as M46)
    const runs = [];
    let inBox = false, key = '';
    for (let r = 0; r < rows; r++) {
      let start = -1;
      for (let c = 0; c <= cols; c++) {
        const h = c < cols && hid[r * cols + c] === 1;
        if (h && r >= 4 && r < rows - 4 && c >= 4 && c < cols - 4) inBox = true;
        if (h && start < 0) start = c;
        else if (!h && start >= 0) { runs.push([r, start, c]); key += `${r}:${start}-${c},`; start = -1; }
      }
    }
    if (!inBox) return '';
    key += `|${bw}x${bh}`;
    let clip = cache.get(key);
    if (clip) return clip;
    const rects = [];
    for (const [r, a, b] of runs) {
      const last = rects.find((q) => q.a === a && q.b === b && q.r1 === r);
      if (last) last.r1 = r + 1; else rects.push({ a, b, r0: r, r1: r + 1 });
    }
    const pts = ['0 0', `${bw}px 0`, `${bw}px ${bh}px`, `0 ${bh}px`, '0 0'];
    for (const q of rects) {
      const ax = q.a * 2, bx = q.b * 2, ay = q.r0 * 2, by = q.r1 * 2;
      pts.push(`${ax}px ${ay}px`, `${bx}px ${ay}px`, `${bx}px ${by}px`, `${ax}px ${by}px`, `${ax}px ${ay}px`, '0 0');
    }
    clip = `polygon(evenodd, ${pts.join(', ')})`;
    if (cache.size > 2000) cache.clear();
    cache.set(key, clip);
    return clip;
  }
  // (debug: the pieces shown now, and which hide a given chatter's name)
  const shown = () => club.filter((P) => P.need).map((P) => P.id);
  return { prep, mask, shown, count: () => club.length, list: () => club, covers, moverFrame, sheetOf };
}
