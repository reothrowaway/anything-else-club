// PERF-02 (7 Dec 2026, Claude): which walk-behind pieces (holdouts) only ever show still parts of the room?
// A piece is a copy of the room canvas through its own alpha; if no changing layer (a light that is not fixed, a moving
// loop or its underlay, a door leaf, a truss sweep, a drink spot) has a non-empty pixel under the piece's non-empty
// pixels, the piece shows the same pixels every frame. Tile-level test (conservative), read-only on the pack.
//   node tools/p02-holdout-static.mjs [pack dir] [tile]
import fs from 'node:fs';
import zlib from 'node:zlib';

const pack = process.argv[2] || 'club/art/pack-i/', T = Number(process.argv[3] || 8);
function decode(file) {
  const b = fs.readFileSync(file);
  let o = 8, w, h, ct, idat = [], plte = null, trns = null;
  while (o < b.length) {
    const len = b.readUInt32BE(o), type = b.toString('ascii', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12]) throw Error('unsupported depth/interlace ' + file); }
    if (type === 'PLTE') plte = d; if (type === 'tRNS') trns = d;
    if (type === 'IDAT') idat.push(d);
    o += 12 + len;
  }
  const bpp = { 6: 4, 2: 3, 0: 1, 4: 2, 3: 1 }[ct];
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[y * stride + x - bpp] : 0, up = y ? px[(y - 1) * stride + x] : 0, c = y && x >= bpp ? px[(y - 1) * stride + x - bpp] : 0;
      let v = line[x];
      if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1;
      else if (f === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
      px[y * stride + x] = v & 255;
    }
  }
  // "non-empty" pixel: alpha > 0 (RGBA / grey+alpha / palette with tRNS), else any colour channel > 0 (RGB, additive)
  const filled = (i) => {
    if (ct === 6) return px[i * 4 + 3] > 0;
    if (ct === 4) return px[i * 2 + 1] > 0;
    if (ct === 3) { const k = px[i]; return trns && k < trns.length ? trns[k] > 0 : true; }
    if (ct === 2) return px[i * 3] || px[i * 3 + 1] || px[i * 3 + 2];
    return px[i] > 0;
  };
  return { w, h, filled, alphaKind: ct === 6 || ct === 4 || (ct === 3 && !!trns) };
}
const m = JSON.parse(fs.readFileSync(pack + 'manifest.json'));
const role = (a) => a.role || a.kind;
const W = 960, H = 540, tw = Math.ceil(W / T), th = Math.ceil(H / T);
function tilesOf(a, allFrames = true) {   // occupied tiles (960 grid) of an asset, union over its frames
  const im = decode(pack + a.file), cols = a.cols || 1, rows = a.rows || 1, fw = im.w / cols, fh = im.h / rows;
  const sx = (a.w / 2) / fw, sy = (a.h / 2) / fh;   // frame px -> 960 grid px (1 for the pack)
  const set = new Set(), frames = allFrames ? Math.min(a.frames || cols * rows, cols * rows) : 1;
  for (let f = 0; f < frames; f++) {
    const ox = (f % cols) * fw, oy = Math.floor(f / cols) * fh;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      if (!im.filled((oy + y) * im.w + ox + x)) continue;
      const gx = Math.floor((a.x / 2 + x * sx) / T), gy = Math.floor((a.y / 2 + y * sy) / T);
      if (gx >= 0 && gy >= 0 && gx < tw && gy < th) set.add(gy * tw + gx);
    }
  }
  return set;
}
const BEAT = /parapet|canopy|facade-pier|pilasters|dj-illuminated|deco-beacon|bar-stool|bar-canopy/;
const fixedLight = (a) => { const id = a.id, n = Number((id.match(/(\d+)(?!.*\d)/) || [0, 0])[1]) || 0; return (id.startsWith('lantern.') && n !== 7) || id === 'sky.moon'; };
void BEAT;
const lights = m.assets.filter((a) => a.kind === 'light' && role(a) !== 'traffic');
const motion = m.assets.filter((a) => role(a) === 'motion' || role(a) === 'motion-shade');
const byId = new Map(m.assets.map((a) => [a.id, a]));
const dynamic = new Set();
const add = (s) => { for (const k of s) dynamic.add(k); };
let n = 0;
for (const a of lights) if (!fixedLight(a)) { add(tilesOf(a)); n++; }
for (const a of motion) { add(tilesOf(a)); n++; if (a.underlay && byId.get(a.underlay)) add(tilesOf(byId.get(a.underlay))); }
for (const a of m.assets.filter((x) => x.kind === 'door' || role(x) === 'sweep')) { add(tilesOf(a)); n++; }
// rest pieces the sweeps replace (drawn or not): the sweeps are always on, but count them as changing anyway
const swept = new Set(m.assets.filter((x) => role(x) === 'sweep').flatMap((x) => x.replaces || []));
for (const a of m.assets.filter((x) => swept.has(x.id))) add(tilesOf(a));
// drinks: a box around every seat's drink spot (drawn into the room canvas)
if (m.drinks && m.drink_spots) {
  const sp = Array.isArray(m.drink_spots) ? m.drink_spots.map((d) => [d.seat || d.name, d]) : Object.entries(m.drink_spots);
  const dw = (m.drinks.w || 32), dh = (m.drinks.h || 48);
  for (const [, d] of sp) {
    const x = Array.isArray(d) ? d[0] : d.x, y = Array.isArray(d) ? d[1] : d.y;
    for (let yy = Math.floor((y - dh) / 2 / T); yy <= Math.floor(y / 2 / T); yy++) for (let xx = Math.floor((x - dw / 2) / 2 / T); xx <= Math.floor((x + dw / 2) / 2 / T); xx++) if (xx >= 0 && yy >= 0 && xx < tw && yy < th) dynamic.add(yy * tw + xx);
  }
}
const holdouts = m.assets.filter((a) => role(a) === 'walker-holdout');
const movers = new Set(motion.filter((a) => a.holdout).map((a) => a.holdout));
const res = [];
for (const h of holdouts) {
  const ts = tilesOf(h, false);
  let hit = 0; for (const k of ts) if (dynamic.has(k)) hit++;
  res.push({ id: h.id, tiles: ts.size, dynamicTiles: hit, mover: movers.has(h.id), static: hit === 0 && !movers.has(h.id), area: h.w * h.h / 4 });
}
const st = res.filter((r) => r.static);
console.log({ tile: T, changingAssets: n, dynamicTiles: dynamic.size, of: tw * th, holdouts: holdouts.length, static: st.length, staticArea: st.reduce((s, r) => s + r.area, 0), totalArea: res.reduce((s, r) => s + r.area, 0), withMover: res.filter((r) => r.mover).length });
fs.writeFileSync('logs/perf02/holdout-static.json', JSON.stringify(res, null, 1));
console.log(res.filter((r) => !r.static).slice(0, 12).map((r) => `${r.id} ${r.dynamicTiles}/${r.tiles}`).join('\n'));
