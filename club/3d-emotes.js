// M41 (10 Dec 2026): animated emote cutouts for the 3D page, looping as on the real club page.
//   DGG emotes animate through DGG's own CSS (sprite sheets moved by keyframes, some GIF sheets). shared/core.js loads
//   that CSS and makes every emote loop (the :hover version, endless) except the play-once list (GODSTINY, CAUGHT,
//   GIGACHAD). Here each emote gets a hidden copy of the club page's own emote element (SB.emoteEl) in a parked box, so
//   the browser runs exactly the same animation; each frame the element's computed background (position, size) is read
//   and that part of the sheet is drawn into the cutout's canvas texture (only when the frame changes).
//   Kick and 7TV emotes are animated WebP/GIF: their frames are decoded once (ImageDecoder) and played by their own frame
//   times and loop count, as an <img> plays them. DGG emotes whose sheet is a GIF use the same decoder.
//   (12 Dec 2026, owner: FISHIES played as a still: 27 DGG emotes are animated PNGs or AVIFs (AngelThump, catJAM,
//   DinkDonk, FISHIES, COPIUM, ...), which the browser animates on the page but the cutout drew only the first frame of.
//   Every DGG sheet now goes through the decoder; the file's type comes from its first bytes, not the server's header.)
//   One texture per emote, shared by everyone wearing it; a play-once emote gets one per wearer, so it plays when they
//   put it on (as the real page's element per chatter). Without ImageDecoder the first frame is shown, as before.
import * as THREE from 'three';

const PLAY_ONCE = new Set(['GODSTINY', 'CAUGHT', 'GIGACHAD']);   // shared/core.js PLAY_ONCE
const host = document.createElement('div');
host.style.cssText = 'position:absolute;left:-8000px;top:0;width:4000px;height:200px;overflow:hidden;visibility:hidden;pointer-events:none';
document.body.append(host);
const entries = new Map();
const live = new Set();   // entries that animate
const pending = { tex: new THREE.Texture(), aspect: 1, pending: true };
const proxied = (u) => (/^https?:/i.test(u) ? `/dgg/emote-img?u=${encodeURIComponent(u)}` : u);
const loadImage = (u) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = u; });

// the picture's type from its first bytes (a proxy or CDN may send a wrong or no content-type)
function sniff(b) {
  const s = (o, n) => String.fromCharCode(...b.subarray(o, o + n));
  if (s(0, 4) === 'GIF8') return 'image/gif';
  if (b[0] === 0x89 && s(1, 3) === 'PNG') return 'image/png';
  if (s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP') return 'image/webp';
  if (s(4, 4) === 'ftyp' && /avi[fs]/.test(s(8, 4))) return 'image/avif';
  return '';
}
// all frames of an animated picture: [{ bmp, ms }], total ms, loop count (Infinity = for ever); null if not animated
async function decodeFrames(url) {
  if (!('ImageDecoder' in window)) return null;
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    const buf = await r.arrayBuffer();
    let type = sniff(new Uint8Array(buf, 0, Math.min(32, buf.byteLength))) || (r.headers.get('content-type') || '').split(';')[0].trim();
    if (!/^image\//.test(type)) type = /\.gif/i.test(url) ? 'image/gif' : 'image/webp';
    if (!(await ImageDecoder.isTypeSupported(type))) return null;
    const dec = new ImageDecoder({ data: buf, type });
    await dec.tracks.ready;
    const tr = dec.tracks.selectedTrack;
    if (!tr || tr.frameCount <= 1) { dec.close(); return null; }
    const n = Math.min(tr.frameCount, 360), frames = [];
    let total = 0;
    for (let i = 0; i < n; i++) {
      const { image } = await dec.decode({ frameIndex: i });
      let ms = (image.duration || 0) / 1000;
      if (ms <= 10) ms = 100;   // as browsers play 0 and 10 ms GIF frames
      frames.push({ bmp: await createImageBitmap(image), ms, at: total });
      total += ms;
      image.close();
    }
    const reps = tr.repetitionCount;
    dec.close();
    return { frames, total, reps: Number.isFinite(reps) ? reps : Infinity };
  } catch (e) { console.warn('emote frames', url, e); return null; }
}
function frameAt(anim, t) {
  if (!anim) return null;
  let e = t;
  if (anim.reps !== Infinity && e >= anim.total * (anim.reps + 1)) return anim.frames.length - 1;
  e %= anim.total;
  let i = 0;
  while (i < anim.frames.length - 1 && anim.frames[i + 1].at <= e) i++;
  return i;
}

function makeEntry() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 2;
  const tex = new THREE.CanvasTexture(cv);
  // (M45: smooth when drawn larger than the picture, as the club page's <img> and CSS emotes scale: with nearest texels the
  // ending's close-ups showed blocky, jagged "smeared" cutouts, worst on the towel lie, turned 74 degrees)
  tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  return { cv, g: cv.getContext('2d'), tex, aspect: 1, users: new Set(), drawn: '' };
}
function resize(entry, w, h) {
  entry.cv.width = Math.max(1, Math.round(w)); entry.cv.height = Math.max(1, Math.round(h));
  entry.aspect = entry.cv.width / entry.cv.height;
  entry.tex.dispose();   // the GPU copy was made at the old size: upload anew
  entry.tex.needsUpdate = true;
}

// the widest width an emote's folded chain gives it (0: no chain)
function chainWidth(name) {
  let w = 0;
  try {
    for (const r of document.getElementById('sb-emote-loop')?.sheet?.cssRules || []) {
      if (r.name === `sb-chain-${name}`) for (const f of r.cssRules) w = Math.max(w, parseFloat(f.style.width) || 0);
    }
  } catch { /* not readable */ }
  return w;
}
// a DGG emote: the parked element runs DGG's animation; its computed background says which part of the sheet shows
async function loadDgg(entry, name, onSize) {
  const el = SB.emoteEl(name, 32);
  host.append(el);
  const inner = el.firstElementChild;
  entry.el = el; entry.inner = inner;
  const cs = getComputedStyle(inner);
  const url = cs.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1] || SB.emotes.imageUrls?.get(name);
  if (!url) return;
  // (PARDNER, 12 Dec 2026: an emote whose animations play one after another loops as one chain, shared/core.js
  // sb-chain-*; PARDNER widens from 54 to 100 px while it throws. The cutout is as wide as its widest frame and each
  // frame shows the part the element shows then, left-aligned as on the page.)
  const lw = Math.max(parseFloat(cs.width) || SB.emoteSize(name).w, chainWidth(name)), lh = parseFloat(cs.height) || SB.emoteSize(name).h;
  const [img, anim] = await Promise.all([loadImage(proxied(url)), decodeFrames(proxied(url))]);
  if (entry.gone) { shut(anim); return; }   // (taken off for good while it loaded)
  if (!img) { entry.failed = true; return; }
  entry.img = img; entry.anim = anim; entry.lw = lw; entry.lh = lh; entry.t0 = performance.now();
  // image pixels per CSS pixel of the drawn sheet
  const [, , dw, dh] = SB.emoteBackgroundRect(cs, lw, lh, img.naturalWidth, img.naturalHeight);
  entry.S = Math.max(1, Math.min(4, img.naturalHeight / dh || 1));
  resize(entry, lw * entry.S, lh * entry.S);
  drawDgg(entry, true);
  if (anim || (cs.animationName && cs.animationName !== 'none')) live.add(entry);
  onSize(entry);
}
// M47b: the element's background position as the browser computes it. While a DGG emote's keyframes move the sheet from a
// percentage to a length (MiyanoHype, Aware and others: `0%` to `-480px`), the computed value is a calc() mix such as
// `calc(0% - 384px) 40%`. SB.emoteBackgroundRect (shared/core.js) reads `calc(0%` as a number: NaN, and the cutout's
// frame was drawn at x NaN, i.e. not at all: the chatter showed their name and no emote, in the club and on the trip.
// Here each part is read whole: `a% + b px` terms, the percentage of the free space, as CSS does.
function posPart(v, free) {
  if (v == null) return free * 0.5;
  let s = v.trim(), n = 0, any = false;
  if (/^calc\(/i.test(s)) s = s.slice(5, -1);
  for (const m of s.matchAll(/([+-])?\s*(-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%|px)?/gi)) {
    const val = parseFloat(m[2]) * (m[1] === '-' ? -1 : 1);
    if (!Number.isFinite(val)) continue;
    n += m[3] === '%' ? free * val / 100 : val; any = true;
  }
  return any ? n : 0;
}
// (exported: 3d-mirror.js reads the beach pictures' background cells, the lifeguard's emote among them, the same way)
export function bgPosition(cs, lw, lh, dw, dh) {
  const first = cs.backgroundPosition.split(',')[0].trim(), parts = [];
  let depth = 0, cur = '';
  for (const ch of first) {   // (split at the spaces outside calc())
    if (ch === '(') depth++; else if (ch === ')') depth--;
    if (ch === ' ' && depth === 0) { if (cur) parts.push(cur); cur = ''; } else cur += ch;
  }
  if (cur) parts.push(cur);
  return [posPart(parts[0], lw - dw), posPart(parts[1] ?? '50%', lh - dh)];
}
function drawDgg(entry, first) {
  const cs = getComputedStyle(entry.inner);
  const { img, anim, S, lw, lh } = entry;
  const fi = frameAt(anim, performance.now() - entry.t0);
  // the same cell as last time: nothing to work out (most ticks: the sheets move in steps)
  const raw = `${cs.backgroundPosition}|${cs.backgroundSize}|${cs.width}|${fi}`;
  if (!first && raw === entry.raw) return false;
  entry.raw = raw;
  const src = fi == null ? img : anim.frames[fi].bmp;
  const r = SB.emoteBackgroundRect(cs, lw, lh, img.naturalWidth, img.naturalHeight), dw = r[2], dh = r[3];
  const [x, y] = /calc\(/i.test(cs.backgroundPosition) || !Number.isFinite(r[0]) || !Number.isFinite(r[1]) ? bgPosition(cs, lw, lh, dw, dh) : r;
  const cw = Math.min(lw, parseFloat(cs.width) || lw);   // (the width the element shows now: narrower than lw mid-chain)
  const key = `${x.toFixed(1)},${y.toFixed(1)},${dw},${dh},${fi},${cw}`;
  if (!first && key === entry.drawn) return false;
  entry.drawn = key;
  const g = entry.g, rep = !/no-repeat/.test(cs.backgroundRepeat) && /repeat/.test(cs.backgroundRepeat);
  g.clearRect(0, 0, entry.cv.width, entry.cv.height);
  g.imageSmoothingEnabled = false;
  g.save(); g.beginPath(); g.rect(0, 0, cw * S, lh * S); g.clip();
  if (rep && dw > 0) {
    let x0 = x % dw; if (x0 > 0) x0 -= dw;
    for (let xx = x0; xx < cw; xx += dw) g.drawImage(src, xx * S, y * S, dw * S, dh * S);
  } else g.drawImage(src, x * S, y * S, dw * S, dh * S);
  g.restore();
  entry.tex.needsUpdate = true;
  return true;
}
// a Kick or 7TV picture (animated WebP/GIF)
async function loadPicture(entry, url, onSize) {
  const [img, anim] = await Promise.all([loadImage(url), decodeFrames(url)]);
  if (entry.gone) { shut(anim); return; }
  // M45: a picture the browser can't draw at all (the page's <img> would show a broken image): marked, and the crowd puts
  // the chatter in their pool emote instead of an empty cutout (3d-crowd.js step); one the decoder can't read but the
  // <img> can shows that picture (its first frame), as before
  if ((!img || !img.naturalWidth) && !anim) { entry.failed = true; return; }
  entry.img = img; entry.anim = anim; entry.t0 = performance.now();
  const w = anim ? anim.frames[0].bmp.width : img.naturalWidth, h = anim ? anim.frames[0].bmp.height : img.naturalHeight;
  resize(entry, w, h);
  drawPicture(entry, true);
  if (anim) live.add(entry);
  onSize(entry);
}
function drawPicture(entry, first) {
  const fi = frameAt(entry.anim, performance.now() - entry.t0);
  if (!first && fi === entry.drawn) return false;
  entry.drawn = fi;
  const g = entry.g;
  g.clearRect(0, 0, entry.cv.width, entry.cv.height);
  g.drawImage(fi == null ? entry.img : entry.anim.frames[fi].bmp, 0, 0, entry.cv.width, entry.cv.height);
  entry.tex.needsUpdate = true;
  return true;
}

// the cutout texture for emote token `e` worn by `who` (a walker key); onSize(entry) when its size is known
export function emoteTexture(e, who, onSize, pixel = false) {
  // (DGG's emote CSS not loaded yet: tried again by the page, as for the emote list)
  if (e.t === 'emote' && (!SB.emotes.imageUrls?.get(e.name) || !SB.emotes.css)) return pending;
  const once = e.t === 'emote' && PLAY_ONCE.has(e.name);
  // Jannies use the page's pixelated sampler. A chatter may wear the same emote.
  const key = (pixel ? 'pixel:' : '') + (e.t === 'emote' ? `e:${e.name}${once ? `@${who}` : ''}` : `i:${e.src}`);
  let entry = entries.get(key);
  if (!entry) {
    entry = makeEntry(); entry.key = key; entries.set(key, entry);
    if (pixel) entry.tex.magFilter = entry.tex.minFilter = THREE.NearestFilter;
    const done = (en) => onSize(en);
    if (e.t === 'emote') loadDgg(entry, e.name, done); else loadPicture(entry, e.src, done);
  }
  entry.used = performance.now();
  return entry;
}
// the cutout of an emote drawn by a path (the janny's penguin picture)
export function pictureTexture(url, onSize) {
  return emoteTexture({ t: 'img', src: url }, '', onSize);
}
// a wearer took it off: per-wearer (play-once) copies are dropped
export function release(entry) {
  if (!entry?.key || !entry.key.includes('@')) return;
  drop(entry);
}
const shut = (anim) => { for (const f of anim?.frames || []) f.bmp.close(); };
function drop(entry) {
  entry.gone = true;
  live.delete(entry); entries.delete(entry.key); entry.el?.remove(); entry.tex.dispose(); shut(entry.anim); entry.anim = null;
}
// P6 (26 Dec 2026): every emote ever worn stayed for as long as the page was open, all its decoded frames with it (about 3 MB for 40 frames of
// 128 px) and, for DGG's, a hidden element whose animation ran on: a long stream filled the memory. One that nobody has worn for IDLE goes; worn
// again, it loads as the first time (from the browser's cache). ?emoteidle= minutes, 0 = never, as before
const IDLE = Number(new URLSearchParams(location.search).get('emoteidle') ?? 10) * 60_000;
let swept = 0;
function sweep(now, inUse) {
  if (!(IDLE > 0) || now - swept < Math.min(30_000, IDLE / 4)) return;
  swept = now;
  for (const en of [...entries.values()]) {
    if (inUse.has(en)) { en.used = now; continue; }
    if ((en.img || en.anim) && !en.key.includes('@') && now - (en.used ?? now) > IDLE) drop(en);   // (a picture still loading, or one that failed, stays: it holds next to nothing)
    en.used ??= now;
  }
}
// each frame (at most 30 times a second): the animated cutouts in use move on to their current frame
let lastTick = 0;
export function tickEmotes(now, inUse) {
  if (now - lastTick < 33) return 0;
  lastTick = now;
  sweep(now, inUse);
  let n = 0;
  for (const en of live) {
    if (!inUse.has(en)) continue;
    if (en.inner ? drawDgg(en, false) : drawPicture(en, false)) n++;
  }
  return n;
}
export const emoteStats = () => ({ entries: entries.size, animated: live.size, failed: [...entries.values()].filter((e) => e.failed).map((e) => e.key.slice(0, 60)) });
