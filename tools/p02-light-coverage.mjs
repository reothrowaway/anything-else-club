// PERF-02 (7 Dec 2026, Claude): how much of each additive light image is actually lit (non-black), and how much of it
// a sparse tile set would cover. Read-only on the pack.  node tools/p02-light-coverage.mjs [pack dir] [tile px]
import fs from 'node:fs';
import zlib from 'node:zlib';

const pack = process.argv[2] || 'club/art/pack-i/', T = Number(process.argv[3] || 16);
function decode(file) {   // 8-bit RGB/RGBA, non-interlaced PNG
  const b = fs.readFileSync(file);
  let o = 8, w, h, ct, idat = [];
  while (o < b.length) {
    const len = b.readUInt32BE(o), type = b.toString('ascii', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12]) throw Error('unsupported ' + file); }
    if (type === 'IDAT') idat.push(d);
    o += 12 + len;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : ct === 0 ? 1 : ct === 4 ? 2 : 0;
  if (!bpp) throw Error('colour type ' + ct + ' ' + file);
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
  return { w, h, bpp, px };
}
const m = JSON.parse(fs.readFileSync(pack + 'manifest.json'));
const L = m.assets.filter((a) => a.kind === 'light' && (a.role || a.kind) !== 'traffic');
let bbox = 0, lit = 0, tiles = 0, runs = 0;
const rows = [];
for (const a of L) {
  const { w, h, bpp, px } = decode(pack + a.file);
  const fw = w / (a.cols || 1), fh = h / (a.rows || 1);   // frame 0 only (lights have one frame)
  let n = 0;
  const tw = Math.ceil(fw / T), th = Math.ceil(fh / T), on = new Uint8Array(tw * th);
  for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
    const i = (y * w + x) * bpp;
    let any = false;
    for (let k = 0; k < Math.min(3, bpp); k++) if (px[i + k]) { any = true; break; }
    if (any) { n++; on[Math.floor(y / T) * tw + Math.floor(x / T)] = 1; }
  }
  let t = 0, r = 0;
  for (let ty = 0; ty < th; ty++) { let prev = 0; for (let tx = 0; tx < tw; tx++) { const v = on[ty * tw + tx]; t += v; if (v && !prev) r++; prev = v; } }
  bbox += fw * fh; lit += n; tiles += t * T * T; runs += r;
  rows.push({ id: a.id, img: `${fw}x${fh}`, stage: `${a.w}x${a.h}`, lit: +(n / (fw * fh)).toFixed(3), tiles: +(t * T * T / (fw * fh)).toFixed(3), runs: r });
}
rows.sort((a, b) => b.img.split('x').reduce((p, q) => p * q, 1) - a.img.split('x').reduce((p, q) => p * q, 1));
console.table(rows.slice(0, 25));
console.log({ lights: L.length, bboxPx: bbox, litPx: lit, litShare: +(lit / bbox).toFixed(3), tilePx: tiles, tileShare: +(tiles / bbox).toFixed(3), drawCallsAsRuns: runs, tile: T });
