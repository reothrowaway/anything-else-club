// M43 (11 Dec 2026, owner: "reach full parity"): the club page's crowd, ported to the 3D page. Port, don't invent: the
// code below is club/index.html's own (routes and A*, seats, talk groups, dancers and their moves, who outranks whom,
// jannies, the door queue, the director camera, the timed events, crowd moments, bubbles, the control panel), with the
// same rules, timings and panel switches. Everyone lives in stage pixels (w.x, w.y) as on the page; only the drawing is
// 3D: each chatter is an emote cutout standing on the 3D floor under their stage pixel (the floor's height from a height
// map the 3D page renders once), and the director's shots are moves of the page camera (3d-test.js turns `cam` into
// the orthographic camera's crop, the same framing as the page's CSS zoom).
// 3D equivalents (where the page's 2D drawing has no 3D meaning) are marked "3D:".
import { wheelchairPool, seatHeight, seatOffset, seatPull } from './3d-wheelchair.js';
import { isYee as isYeeName } from './3d-beach.js';
import { PEPE_OF, REEDU, reeduPose, reeduEffects } from './3d-reeducate.js'; // V3
import { makeDeaths, deathKind } from './3d-die.js'; // 31 Dec 2026
import { makeClubShows } from './3d-shows2.js'; // Q5A
import { makeGlorp } from './3d-ev-glorp.js';
import { makeKissCam } from './3d-ev-kisscam.js';
import { makeDanceBattle } from './3d-ev-dancebattle.js';
import { makeBouncer } from './3d-ev-bouncer.js';
import { LIT } from './3d-light.js';
import { wash, floorSampler, partyBounce, power as partyPower } from './3d-party.js'; // U1/U4
import { makeCrowdLife } from './3d-crowd-life.js'; // L1
import * as THREE from 'three';
import { emoteTexture as animatedEmote, release as releaseEmote } from './3d-emotes.js';

import { dust, scuffle } from './3d-scuffle.js';
import { bigText } from './3d-bigtext.js';

export function makeCrowd(E) {
  const { q, SB } = E;
  const scene = E.sceneJson;
  const chairs = q.get('wheelchair') === '0' ? null : wheelchairPool(E.scene3, E.occl, null, E.k, E.sinElev, scene.doors);
  // Raised bar, its stair run and the DJ riser. Keep the door marks open.
  const raisedDeck = (x,y) => (x >= 1020 && x <= 1360 && y < 500) ||
    (x >= 1110 && x <= 1295 && y < 550) || (x >= 393 && x <= 736 && y < 582 - .2*(x-393));
  const blocked = i => raisedDeck(nav.x0 + (i % nav.cols)*CELL, nav.y0 + Math.floor(i/nav.cols)*CELL);
  const sampleFloor = floorSampler(scene.dancefloor?.grid); // U4
  const art = E.art;   // { queue (3D spacing), limbo, drinks, holdouts (west wall pieces), sheep (its stage rect) }
  // errors in viewers' browsers go to the server log (as the page)
  const report = (kind, msg) => { try { navigator.sendBeacon('/client-log', JSON.stringify({ kind, msg: String(msg?.stack || msg).slice(0, 900),
    ua: navigator.userAgent, page: location.pathname + location.search, w: innerWidth, h: innerHeight, dpr: devicePixelRatio })); } catch { /* nothing */ } };
  let reported = 0;
  addEventListener('error', (e) => { if (reported++ < 6) report('error', `${e.message} @${e.filename}:${e.lineno}:${e.colno}`); });
  addEventListener('unhandledrejection', (e) => { if (reported++ < 6) report('rejection', e.reason); });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const frac = (x) => x - Math.floor(x);
  const K = Number(q.get('k') || 0.6);
  let MAX = Number(q.get('max') || 40);
  const NAME_MODES = ['always', 'auto', 'never'];
  let NAMES = q.get('names') === '0' ? 'auto' : NAME_MODES.includes(q.get('names')) ? q.get('names') : 'auto';
  const BPM = Number(q.get('bpm') || 118);
  let BUB_STYLE = -1;
  const walkers = new Map();
  const bubbles = [];
  function setBubStyle(v) {   // ?bubstyle= / panel "Bubble look" (as the DinkDonk lobby)
    v = Math.min(5, Math.max(0, Math.round(Number(v)) || 0));
    if (v === BUB_STYLE) return;
    document.documentElement.classList.remove(`bs${BUB_STYLE}`);
    BUB_STYLE = v;
    if (v) document.documentElement.classList.add(`bs${v}`);
    for (const e of bubbles) e.bw = undefined;
  }
  const BUBBLE_MS = 7000, H0 = 60, MAXW = 88, JAN_H = 64;
  let MAX_BUBBLES = Math.min(14, Math.max(2, Math.round(Number(q.get('bubbles')) || 8)));
  const BUB_MODES = ['static', 'leash', 'stack'];
  let BUB_MODE = BUB_MODES.includes(q.get('bubmode')) ? q.get('bubmode') : 'static';
  const LEASH = Math.min(400, Math.max(60, Number(q.get('leash')) || 170));
  const POOL_WANT = ['PEPE', 'YEE', 'AYAYA', 'OMEGALUL', 'monkaS', 'Klappa', 'FeelsGoodMan', 'SoSad', 'Wowee',
    'PepeLaugh', 'WEOW', 'AngelThump', 'NOBULLY', 'GIMI', 'LUL', 'DuckerZ', 'Aware', 'FerretLOL', 'PepoTired',
    'SPY', 'NODDERS', 'Hhhehhehe', 'MiyanoHype', 'BasedGod', 'Slugge'];
  setBubStyle(q.get('bubstyle') ?? 5);
  // small view (owner, 29 Dec 2026): the club as a little window on stream. TEXT = how much bigger names, bubbles and floats are
  const SMALL_Q = q.has('small') ? Number(q.get('small')) : null;   // ?small=1 on, 0 off, 100-400 = on with that text size
  let TEXT = 1;
  const setText = (on, pct) => {
    const v = on ? clamp(Number(pct) || 180, 100, 400) / 100 : 1;
    if (v === TEXT) return;
    TEXT = v; document.documentElement.style.setProperty('--ts', v);
    for (const e of bubbles) e.bw = e.tf = undefined;
  };
  let smallOn = false;
  function smallView(v = {}) {
    smallOn = SMALL_Q === null ? v.smallView === true : SMALL_Q > 0;
    setText(smallOn, SMALL_Q >= 100 ? SMALL_Q : v.smallText);
    trimBubbles();
  }
  const maxBubbles = () => (smallOn ? Math.min(4, MAX_BUBBLES) : MAX_BUBBLES);
  let pool = [], counts = { d: 0, k: 0 }, seven = {};
  let SIZE = clamp(Number(q.get('size')) || 125, 50, 200) / 100;
  const ctl = { showers: true, yeeTrueForm: true, guestLight: true };
  const rides = name => !!chairs && ctl.yeeTrueForm && isYeeName(name);
  const life = () => E.life();
  const screen = () => E.screen();
  const tx = (k, d) => screen()?.tx?.(k, d) ?? d;
  const screenNote = (n) => screen()?.screenNote(n);

  // ---------- floor ----------
  const xs = scene.walk.flat().map((p) => p[0]), ys = scene.walk.flat().map((p) => p[1]);
  const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  function inPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  const BOOTH_INSIDE = [[1718, 566, 1822, 614], [1426, 504, 1534, 554], [1362, 386, 1412, 424]];
  const inBooth = (x, y) => BOOTH_INSIDE.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1);
  const onFloor = (x, y) => scene.walk.some((p) => inPoly(x, y, p)) && !(scene.avoid || []).some((p) => inPoly(x, y, p)) && !inBooth(x, y);
  const onDance = (x, y) => !!scene.dancefloor && inPoly(x, y, scene.dancefloor.corners);
  function randPoint() {
    for (let i = 0; i < 500; i++) {
      const x = rnd(box[0], box[2]), y = rnd(box[1], box[3]);
      if (onFloor(x, y)) return [x, y];
    }
    const s = scene.spots?.[0];
    return s ? [s.x, s.y] : [960, 700];
  }
  function pointNear(s, spread = 1.6) {
    const r = personH(s.y) * spread;
    for (let i = 0; i < 40; i++) {
      const x = s.x + rnd(-r, r), y = s.y + rnd(-r * 0.5, r * 0.5);
      if (onFloor(x, y)) return [x, y];
    }
    return null;
  }
  function dancePoint() {
    const c = scene.dancefloor?.corners;
    if (!c) return null;
    for (let i = 0; i < 60; i++) {
      const u = rnd(0.08, 0.92), v = rnd(0.1, 0.92);
      const x = (c[0][0] * (1 - u) + c[1][0] * u) * (1 - v) + (c[3][0] * (1 - u) + c[2][0] * u) * v;
      const y = (c[0][1] * (1 - u) + c[1][1] * u) * (1 - v) + (c[3][1] * (1 - u) + c[2][1] * u) * v;
      if (onFloor(x, y)) return [x, y];
    }
    return null;
  }
  function personH(y) {
    if (y > 1080 && window.Beach?.ph) return window.Beach.ph;   // M44: below the club (the beach): the club front size
    const p = scene.person;
    const t = clamp((y - p.yTop) / ((p.yBottom - p.yTop) || 1), -0.3, 1.3);
    return p.hTop + (p.hBottom - p.hTop) * t;
  }
  // 3D (M42b, owner's OK): the door. The 3D emotes are wider than the art's queue marks, so nobody but the queue stops or
  // turns up at the rope, its marks and the bouncer; everyone else walks through it normally (queue off: no door zone)
  function atDoor(x, y) {
    const Q = art.queue;
    if (ctl.doorQueue === false || q.get('queue') === '0' || !Q?.spots?.length) return false;
    const qx = Q.spots.map((s) => s[0]), qy = Q.spots.map((s) => s[1]);
    return x > Math.min(902, ...qx) - 40 && x < Math.max(990, ...qx) + 35 && y > 828 && y < Math.max(...qy) + 40;
  }

  // ---------- routes (the page's walk grid and A*) ----------
  const CELL = 12;
  let nav = null;
  const EXTRA_AVOID = [[[1100, 510], [1138, 510], [1138, 544], [1100, 544]], [[1262, 510], [1300, 510], [1300, 546], [1262, 546]],
    [[398, 986], [492, 986], [492, 1024], [398, 1024]]];
  let mask = null;
  function buildMask() {
    const W = 1920, H = 1080, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true });
    const area = (p) => p.reduce((a, [x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; return a + x * y2 - x2 * y; }, 0);
    const fill = (polys, style) => {
      g.beginPath();
      for (const p0 of polys) { const p = area(p0) < 0 ? [...p0].reverse() : p0; p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
      g.fillStyle = style; g.fill('nonzero');
    };
    fill(scene.walk, '#fff');
    fill([...(scene.avoid || []), ...EXTRA_AVOID, ...postsWide(), ...BOOTH_INSIDE.map(([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]])], '#000');
    const d = g.getImageData(0, 0, W, H).data, a = new Uint8Array(W * H), m = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) a[i] = d[i * 4] >= 128 ? 1 : 0;
    try { wallKeepOut(a, W, H); } catch (e) { console.warn('wall keep-out', e); }
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; m[i] = a[i] & a[i - 1] & a[i + 1] & a[i - W] & a[i + W]; }
    mask = { W, H, m };
  }
  function postsWide() {
    const out = [];
    for (const p0 of scene.avoid || []) {
      const p = p0.map((v) => (Array.isArray(v) ? v : [v.x, v.y]));
      const px = p.map((v) => v[0]), py = p.map((v) => v[1]);
      const x0 = Math.min(...px), x1 = Math.max(...px), y0 = Math.min(...py), y1 = Math.max(...py);
      if (x1 - x0 <= 40 && y1 - y0 <= 30 && x1 - x0 >= 8) out.push([[x0 - 14, y0 - 6], [x1 + 14, y0 - 6], [x1 + 14, y1 + 6], [x0 - 14, y1 + 6]]);
    }
    return out;
  }
  let floorPolys = null;
  function clubFloorPolys() {
    if (floorPolys) return floorPolys;
    const area = (p) => Math.abs(p.reduce((a, [x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; return a + x * y2 - x2 * y; }, 0) / 2);
    floorPolys = (scene.walk || []).map((p) => p.map((v) => (Array.isArray(v) ? v : [v.x, v.y]))).filter((p) => !p.some((v) => v[1] >= 1040) && area(p) > 5000);
    return floorPolys;
  }
  const inClubFloor = (x, y) => clubFloorPolys().some((p) => inPoly(x, y, p));
  // (M48b, "Restart the scene") a place in the club to stand at once: a dancer on the dance floor, anyone else on the
  // club's own floor off it
  function restartPoint(w) {
    let p = isDancer(w) ? dancePoint() : null;
    for (let i = 0; i < 200 && !p; i++) { const q = randPoint(); if (inClubFloor(q[0], q[1]) && !onDance(q[0], q[1]) && !(w.riding && raisedDeck(...q))) p = q; }
    return nearestClear(p || randPoint());
  }
  const WALL_NEVER_OVER = /west-return|West return/i;
  function wallKeepOut(a, W, H) {
    const pieces = (art.holdouts || []).filter((h) => WALL_NEVER_OVER.test(`${h.id} ${h.name || ''}`) && h.img);
    if (!pieces.length) return;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true });
    for (const h of pieces) g.drawImage(h.img, h.x, h.y, h.w, h.h);
    const d = g.getImageData(0, 0, W, H).data;
    const S = new Uint32Array((W + 1) * (H + 1));
    for (let y = 0; y < H; y++) { let row = 0; for (let x = 0; x < W; x++) { row += d[(y * W + x) * 4 + 3] > 60 ? 1 : 0; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + row; } }
    const any = (x0, y0, x1, y1) => {
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1));
      if (x1 <= x0 || y1 <= y0) return false;
      return S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0] > 0;
    };
    let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
    for (const h of pieces) { bx0 = Math.min(bx0, h.x); by0 = Math.min(by0, h.y); bx1 = Math.max(bx1, h.x + h.w); by1 = Math.max(by1, h.y + h.h); }
    const behindWall = (x, y) => pieces.some((h) => x >= h.x && x < h.x + h.w + 30 && y >= h.y - 10 && y <= (h.base_y ?? h.y + h.h));
    const STEP = 3;
    for (let y = Math.max(0, by0); y < Math.min(H, by1 + 260); y += STEP) {
      const eh = personH(y) * K * SIZE * 1.05, hw = eh * 0.55 + 4;
      for (let x = Math.max(0, bx0 - 140); x < Math.min(W, bx1 + 160); x += STEP) {
        if (!a[y * W + x] || !inClubFloor(x, y)) continue;
        if (!any(x - hw, y - eh, x + hw, y + 2) && !behindWall(x, y)) continue;
        for (let yy = y; yy < Math.min(H, y + STEP); yy++) for (let xx = x; xx < Math.min(W, x + STEP); xx++) a[yy * W + xx] = 0;
      }
    }
  }
  const clearPx = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < mask.W && y < mask.H && mask.m[y * mask.W + x] === 1; };
  function segClear(a, b) {
    const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])));
    if (!n) return true;
    let k = 0;
    while (k <= n && k <= 30 && !clearPx(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n)) k++;
    if (k > 30) return false;
    let e = n;
    while (e > k && n - e <= 3 && !clearPx(a[0] + ((b[0] - a[0]) * e) / n, a[1] + ((b[1] - a[1]) * e) / n)) e--;
    for (let j = k; j <= e; j++) if (!clearPx(a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n)) return false;
    return true;
  }
  const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  function buildNav() {
    buildMask();
    const [x0, y0, x1, y1] = box;
    const cols = Math.ceil((x1 - x0) / CELL) + 1, rows = Math.ceil((y1 - y0) / CELL) + 1;
    const walk = new Uint8Array(cols * rows), dance = new Uint8Array(cols * rows), edge = new Uint8Array(cols * rows);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = x0 + c * CELL, y = y0 + r * CELL;
      walk[r * cols + c] = onFloor(x, y) && clearPx(x, y) ? 1 : 0;
      dance[r * cols + c] = onDance(x, y) ? 1 : 0;
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (!walk[i]) continue;
      for (let k = 0; k < 4; k++) {
        const nc = c + DIRS[k][0], nr = r + DIRS[k][1];
        if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || !walk[nr * cols + nc]) continue;
        if (segClear([x0 + c * CELL, y0 + r * CELL], [x0 + nc * CELL, y0 + nr * CELL])) { edge[i] |= 1 << k; edge[nr * cols + nc] |= 1 << (k + 4); }
      }
    }
    nav = { x0, y0, cols, rows, walk, dance, edge };
  }
  const cellAt = (x, y) => [clamp(Math.round((x - nav.x0) / CELL), 0, nav.cols - 1), clamp(Math.round((y - nav.y0) / CELL), 0, nav.rows - 1)];
  const cellXY = (i) => [nav.x0 + (i % nav.cols) * CELL, nav.y0 + Math.floor(i / nav.cols) * CELL];
  function navOk(i, dancer, offFloor) { return nav.walk[i] && (dancer || offFloor || !nav.dance[i]); }
  function nearestCell(x, y, dancer, offFloor, chair) {
    const [c0, r0] = cellAt(x, y);
    for (let rad = 0; rad <= 5; rad++) for (let dr = -rad; dr <= rad; dr++) for (let dc = -rad; dc <= rad; dc++) {
      if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
      const c = c0 + dc, r = r0 + dr;
      if (c < 0 || r < 0 || c >= nav.cols || r >= nav.rows) continue;
      const i = r * nav.cols + c;
      if ((!chair || !blocked(i)) && navOk(i, dancer, offFloor) && segClear([x, y], cellXY(i))) return i;
    }
    return -1;
  }
  // the limbo pole: while the set is up nobody but the performer crosses it
  const LIMBO_POLE = [[412, 701], [582, 679]];
  let limboOn = false, limboWho = null, poleIgnored = false;
  const side = (u, v, p) => Math.sign((v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]));
  function crossesPole(a, b) {
    if (!limboOn || poleIgnored) return false;
    const [p, r] = LIMBO_POLE;
    return side(p, r, a) !== side(p, r, b) && side(a, b, p) !== side(a, b, r);
  }
  function poleDist(p) {
    const [[ax, ay], [bx, by]] = LIMBO_POLE, dx = bx - ax, dy = by - ay;
    const u = clamp(((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(p[0] - (ax + dx * u), p[1] - (ay + dy * u));
  }
  function offPole(p, from) {
    if (!limboOn || poleDist(p) > 14) return p;
    const [[ax, ay], [bx, by]] = LIMBO_POLE, L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L;
    const sd = side(LIMBO_POLE[0], LIMBO_POLE[1], from) || 1, sn = side(LIMBO_POLE[0], LIMBO_POLE[1], [ax + nx, ay + ny]);
    return [p[0] + nx * 18 * sd * sn, p[1] + ny * 18 * sd * sn];
  }
  function los(a, b, dancer, offFloor, chair) {
    if (!segClear(a, b)) return false;
    if (crossesPole(a, b)) return false;
    if (!chair && (dancer || offFloor)) return true;
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (CELL / 2));
    for (let k = 1; k < n; k++) {
      const [c, r] = cellAt(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n);
      if ((chair && blocked(r * nav.cols + c)) || (!dancer && !offFloor && nav.dance[r * nav.cols + c])) return false;
    }
    return true;
  }
  function findPath(from, to, dancer, chair = false) {
    if (chair && raisedDeck(...to)) return null;
    if (!nav) return [];
    const offFloor = !dancer && onDance(from[0], from[1]);
    if (los(from, to, dancer, offFloor, chair)) return [];
    const s = nearestCell(from[0], from[1], dancer, offFloor, chair), g = nearestCell(to[0], to[1], dancer, false, chair);
    if (s < 0 || g < 0) return null;
    const N = nav.cols * nav.rows, cost = new Float32Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), done = new Uint8Array(N);
    const [gx, gy] = [g % nav.cols, Math.floor(g / nav.cols)];
    const heap = [];
    const push = (f, i) => { heap.push([f, i]); let k = heap.length - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
    cost[s] = 0; push(0, s);
    let found = false, steps = 0;
    while (heap.length && steps++ < 20000) {
      const [, i] = pop();
      if (done[i]) continue;
      done[i] = 1;
      if (i === g) { found = true; break; }
      const c = i % nav.cols, r = Math.floor(i / nav.cols);
      for (let k = 0; k < 8; k++) {
        if (!(nav.edge[i] & (1 << k))) continue;
        const [dc, dr] = DIRS[k], nc = c + dc, nr = r + dr;
        const j = nr * nav.cols + nc;
        if (done[j] || (chair && blocked(j))) continue;
        if (limboOn && crossesPole(cellXY(i), cellXY(j))) continue;
        let step = dr && dc ? 1.414 : 1;
        if (nav.dance[j] && !dancer) { if (!offFloor) continue; step *= 4; }
        const nc2 = cost[i] + step;
        if (nc2 < cost[j]) { cost[j] = nc2; prev[j] = i; push(nc2 + Math.hypot(nc - gx, nr - gy), j); }
      }
    }
    if (!found) return null;
    const cells = [];
    for (let i = g; i >= 0 && i !== s; i = prev[i]) cells.push(cellXY(i));
    cells.reverse();
    const pts = [from, ...cells, to], out = [];
    let a = 0;
    while (a < pts.length - 1) {
      let b = pts.length - 1;
      while (b > a + 1 && !los(pts[a], pts[b], dancer, offFloor && a === 0, chair)) b--;
      if (b < pts.length - 1) out.push(pts[b]);
      a = b;
    }
    return out;
  }
  const pathCache = new WeakMap();
  function reachable(w, p) {
    poleIgnored = w === limboWho;
    const path = findPath([w.x, w.y], p, isDancer(w) || !!w.partyDance, w.riding);
    poleIgnored = false;
    if (path) pathCache.set(w, { p, path });
    return !!path;
  }
  function nearestClear(p) {
    if (!mask || clearPx(p[0], p[1])) return p;
    for (let r = 2; r <= 40; r += 2) for (let a = 0; a < 16; a++) {
      const v = [p[0] + Math.cos((a / 16) * Math.PI * 2) * r, p[1] + Math.sin((a / 16) * Math.PI * 2) * r * 0.6];
      if (clearPx(v[0], v[1]) && clearPx(v[0] + 2, v[1]) && clearPx(v[0] - 2, v[1])) return v;
    }
    return p;
  }
  function roomFrom(w, p) {
    for (let k = 0; k < 8; k++) {
      let near = false;
      for (const o of walkers.values()) if (o !== w && Math.hypot(o.tx - p[0], (o.ty - p[1]) * 1.6) < 20) { near = true; break; }
      if (!near) return p;
      p = nearestClear([p[0] + rnd(-28, 28), p[1] + rnd(-12, 12)]);
    }
    return p;
  }
  // a place nobody else may stand (30 Dec 2026, /die: the spot stays empty after the blast). Further toward the viewer than
  // away from them: who stands in front covers it with their whole height
  const noGo = new Set();   // { x, y, w: whose place it is }
  const inNoGo = (z, x, y, grow = 1) => { const dx = (x - z.x) / ((z.rx || 60) * grow), dy = (y - z.y) / ((z.ry || (y > z.y ? 54 : 34)) * grow); return dx * dx + dy * dy < 1; };   // (rx, ry: Quickdraw's sand)
  const noGoAt = (x, y, w = null) => { for (const z of noGo) if (z.w !== w && inNoGo(z, x, y)) return z; return null; };
  // the nearest place just outside it, on the side they are on; ok = where they can stand
  function outOfNoGo(z, x, y, ok) {
    const a0 = Math.hypot(x - z.x, y - z.y) < 3 ? (Math.random() < 0.5 ? 0 : Math.PI) : Math.atan2((y - z.y) * 1.5, x - z.x);
    for (let i = 0; i < 16; i++) {
      const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.4, dy = Math.sin(a), p = [z.x + Math.cos(a) * ((z.rx || 60) + 14), z.y + dy * (z.ry ? z.ry + 10 : dy > 0 ? 66 : 42)];
      if (!noGoAt(...p) && ok(p)) return p;
    }
    return null;
  }
  // every moment while there is one: whoever is in it steps out, whoever would walk through it waits at its edge
  function keepNoGo(moved) {
    const beach = beachShows();
    for (const w of beach ? beach.candidates() : walkers.values()) {
      if (w.script && !beach || w.reeducating || w.leaving || w.seat || w.queued || w.hold > 0 || w.hidden || w.performer || w.held || w.l3Held || w.l3Call || w.l5spill) continue;
      const [nx, ny] = w.path?.[0] || [w.tx, w.ty], moving = beach ? Math.hypot(nx - w.x, ny - w.y) > 2 : w.pause <= 0;
      for (const z of noGo) {
        if (z.w === w) continue;
        const inside = inNoGo(z, w.x, w.y);
        if (w.wade > 0) { if (inside && w.noGoOut !== z) { w.noGoOut = z; beach?.aside?.(w, z.x); } continue; }   // (bathers stay in the water)
        if (!inside) {   // the next leg of their way, looked at a little ahead
          if (!moving) continue;
          const l = Math.hypot(nx - w.x, ny - w.y) || 1, ahead = Math.min(l, 46);
          if (!inNoGo(z, w.x + (nx - w.x) / l * ahead, w.y + (ny - w.y) / l * ahead) && !inNoGo(z, w.x + (nx - w.x) / l * ahead / 2, w.y + (ny - w.y) / l * ahead / 2)) continue;
        } else if (moving && noGo.has(w.noGoOut) && !noGoAt(w.tx, w.ty, w)) break;   // (on the way out)
        const out = inside ? outOfNoGo(z, w.x, w.y, beach ? (p) => beach.point(p) === p : (p) => (onFloor(...p) || onDance(...p)) && reachable(w, p)) : [w.x, w.y];
        if (!out || (beach && beach.point(out) !== out)) continue;   // (point: the same place back when they can stand there)
        if (beach) { showCast(w, out); moved.push(w); }
        else {
          if (w.group) leaveGroup(w);
          if (w.goSeat) freeSeat(w);
          if (inside) { w.noGoOut = z; w.pause = 0; go(w, out); } else { w.path = []; w.tx = w.x; w.ty = w.y; w.pause = rnd(1, 2); if (w.emote?.name) face(w, z.x - w.x); }
        }
        break;
      }
    }
  }
  function go(w, p) {
    if (noGo.size && !w.script && !w.leaving) { const z = noGoAt(p[0], p[1], w), o = z && outOfNoGo(z, p[0], p[1], (v) => onFloor(...v) || onDance(...v)); if (o) p = o; }
    if (E.quickdraw) { const r = E.quickdraw.redirect(w, p); if (r) p = r; }   // OPUS-Q1: never into the Quickdraw's cleared floor
    if (w.seat) { const s0 = w.seat; if (s0.taken === w) s0.taken = null; w.x = s0.x; w.y = s0.y; w.seat = null; w.zy = undefined; }
    if (w.goSeat && !(w.goSeat.x === p[0] && w.goSeat.y === p[1])) { if (w.goSeat.taken === w) w.goSeat.taken = null; w.goSeat = null; }
    if (!w.script && !w.leaving && !(w.goSeat && w.goSeat.x === p[0] && w.goSeat.y === p[1])) { p = nearestClear(p); if (!w.goSeat && !w.partyDance && !isDancer(w)) p = roomFrom(w, p); }
    if (limboOn && w !== limboWho) p = offPole(p, [w.x, w.y]);
    [w.tx, w.ty] = p;
    w.mopping = false;
    const c = pathCache.get(w);
    poleIgnored = w === limboWho;
    const path = c && c.p === p ? c.path.slice() : findPath([w.x, w.y], p, isDancer(w) || !!w.partyDance, w.riding);
    poleIgnored = false;
    w.path = path || [];
    if (!path && !w.script) { if (w.leaving) { w.tx = w.x; w.ty = w.y; } else { w.tx = w.x; w.ty = w.y; w.pause = Math.max(w.pause, 1); } }
  }
  const DANCE_RE = /danc(e|er|ing)|pls$|jam|rave(?!win)|vibe|party|boogie|groov|wiggle|twerk|shuffle|headbang|disco/i;
  const isDancer = (w) => !!w.emote && (DANCE_RE.test(w.emote.name || '') || !!(w.riding && ctl.partyLights));
  const parking = [[1430,583],[1540,582],[1710,644],[1824,641],[1442,725],[1560,718],
    [915,805],[1030,792],[1220,747],[1340,743],[511,817]];
  const SEAT_P = clamp(Number(q.get('seats') ?? 0.3), 0, 1);
  function freeSeat(w) {
    for (const sp of [w.seat, w.goSeat]) if (sp && sp.taken === w) sp.taken = null;
    if (w.seat) { w.x = w.seat.x; w.y = w.seat.y; }
    w.seat = w.goSeat = null; w.zy = undefined;
  }
  function newTarget(w) {
    if (isDancer(w)) {
      for (let i = 0; i < 10; i++) { const p = dancePoint(); if (p && reachable(w, p)) return p; }
      return dancePoint() || [w.x, w.y];
    }
    if (!w.jan && !w.script && Math.random() < SEAT_P) {
      // Park beside a free table or booth on the open floor.
      // No jump to the elevated anchor and no stool pose or table drink.
      if (w.riding) {
        const first = Math.floor(Math.random() * parking.length);
        const others = [...walkers.values()];
        for (let i = 0; i < parking.length; i++) {
          const p = parking[(first + i) % parking.length];
          if (clearPx(...p) && !others.some(o => o !== w && Math.hypot(o.tx-p[0], o.ty-p[1]) < 35) && reachable(w,p)) return p;
        }
        return [w.x,w.y];
      }
      const stoolN = (x) => Number(/^Bar stool (\d+)$/.exec(x.name)?.[1] || 0);
      const takenStools = new Set((scene.spots || []).filter((x) => x.taken && stoolN(x)).map(stoolN));
      const open = (scene.spots || []).filter((s) => (s.kind === 'seat' || s.kind === 'lean') && s.anchor && !s.taken
        && !(stoolN(s) && (takenStools.has(stoolN(s) - 1) || takenStools.has(stoolN(s) + 1))));
      for (let i = 0; i < 4 && open.length; i++) {
        const sp = open.splice(Math.floor(Math.random() * open.length), 1)[0];
        const sp2 = [sp.x, sp.y];
        if (reachable(w, sp2)) { sp.taken = w; w.goSeat = sp; return sp2; }
      }
    }
    const spots = (scene.spots || []).filter((s) => s.kind !== 'dance' && s.kind !== 'seat' && s.kind !== 'lean' && !onDance(s.x, s.y));
    for (let i = 0; i < 16; i++) {
      let p = Math.random() < 0.65 && spots.length ? pointNear(spots[Math.floor(Math.random() * spots.length)]) : null;
      p = p || randPoint();
      if (onDance(p[0], p[1]) || atDoor(p[0], p[1]) || picks.inZone(p, w)) continue; // Q5A: also keep the conga loop clear
      if (reachable(w, p)) return p;
    }
    return [w.x, w.y];
  }

  // ---------- emotes ----------
  const boxy = new Set(['JARVIS']);
  async function findBoxyEmotes() {
    const canvas = document.createElement('canvas');
    const g = canvas.getContext('2d', { willReadFrequently: true });
    const jobs = [...SB.emotes.imageUrls].filter(([, url]) => typeof url === 'string');
    const check = ([name, url]) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth, h = img.naturalHeight;
        if (w < 4 || h < 4) { resolve(); return; }
        canvas.width = w; canvas.height = h;
        g.clearRect(0, 0, w, h); g.drawImage(img, 0, 0);
        const a = g.getImageData(0, 0, w, h).data;
        let solid = 0, n = 0;
        const at = (x, y) => { n += 1; if (a[(y * w + x) * 4 + 3] > 200) solid += 1; };
        for (let x = 0; x < w; x++) { at(x, 0); at(x, h - 1); }
        for (let y = 1; y < h - 1; y++) { at(0, y); at(w - 1, y); }
        if (solid / n > 0.8) boxy.add(name);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = `/dgg/emote-img?u=${encodeURIComponent(url)}`;
    });
    for (let i = 0; i < jobs.length; i += 8) await Promise.all(jobs.slice(i, i + 8).map(check));
    pool = pool.filter((n) => !boxy.has(n));
    for (const w of walkers.values()) if (w.emote?.t === 'emote' && boxy.has(w.emote.name)) setEmote(w, poolEmote(w.nick));
  }
  const poolEmote = (nick) => ({ t: 'emote', name: pool[SB.hashHue(nick) % pool.length] || 'PEPE' });
  const emoteKey = (e) => (e.t === 'emote' ? e.name : e.src);
  const KICK_EMOTE = /\[emote:(\d{1,12}):([^\]\s]{1,40})\]/g;
  function kickTokens(text) {
    const out = [];
    let last = 0;
    const words = (s) => {
      for (const tok of SB.tokenize(s)) {
        const id = tok.t === 'text' && seven[tok.v.trim()];
        if (id && !SB.emotes.names.has(tok.v.trim())) out.push({ t: 'img', src: `/7tv/img/${id}`, name: tok.v.trim() });
        else out.push(tok);
      }
    };
    for (const m of text.matchAll(KICK_EMOTE)) {
      if (m.index > last) words(text.slice(last, m.index));
      out.push({ t: 'img', src: `/kick/emote/${m[1]}`, name: m[2] });
      last = m.index + m[0].length;
    }
    if (last < text.length) words(text.slice(last));
    return out;
  }
  function renderTokens(el, tokens, h = 24, maxChars = 120) {
    let used = 0;
    for (const tok of tokens) {
      if (used >= maxChars) { el.append('…'); break; }
      if (tok.t === 'emote') { el.append(SB.emoteEl(tok.name, h)); used += 4; }
      else if (tok.t === 'img') { const i = new Image(); i.className = 'ie'; i.alt = tok.name; i.src = tok.src; el.append(i); used += 4; }
      else { const v = tok.v.slice(0, maxChars - used); el.append(v); used += v.length; if (v.length < tok.v.length) { el.append('…'); break; } }
    }
  }
  function emoteFor(w, tokens) {
    const own = tokens.find((t) => (t.t === 'emote' && !boxy.has(t.name)) || t.t === 'img');
    return own || w.emote || lastEmote.get(w.key) || vipEmote(w.key) || poolEmote(w.nick);
  }
  function showRole(w) {
    return w.performer || w.costume || w.duel || w.partyDance || w.beach?.show ||
      (w.script && !w.queued && !w.beach?.spot);
  }
  function dressFromChat(w, tokens) {
    if (w.reeducating) return;
    // U1: keep both the part and its saved costume intact. Ordinary beach
    // walkers and the entrance line also use scripted paths, but can dance.
    // (U1 review r2, Claude: protected walkers skip only the dance override, then get the normal emote update below)
    if (ctl.partyLights && !showRole(w)) {
      const dance = tokens.find(e => (e.t === 'emote' || e.t === 'img') && isDancer({ emote: e }));
      if (dance) { setEmote(w, dance); return; }
    }
    if (w.costume) w.costume = tokens.find((t) => (t.t === 'emote' && !boxy.has(t.name)) || t.t === 'img') || w.costume;   // (31 Dec 2026: a line without an emote made the show's costume their own)
    else setEmote(w, emoteFor(w, tokens));
  }
  const lastEmote = new Map();
  function rememberEmote(key, tokens) {
    const e = (tokens || []).find((t) => (t.t === 'emote' && !boxy.has(t.name)) || t.t === 'img');
    if (!e) return;
    lastEmote.delete(key); lastEmote.set(key, e);
    if (lastEmote.size > 800) lastEmote.delete(lastEmote.keys().next().value);
  }
  // 3D: the picture is a cutout texture (3d-emotes.js, animated as on the page); its box height is the page's emH
  function picture(w, e) {
    const was = w.tex;
    w.tex = animatedEmote(e, w.key, () => {}, !!w.jan);
    if (was && was !== w.tex) releaseEmote(was);
    w.sprite.material.map = w.tex.tex; w.sprite.material.needsUpdate = true;
    if (w.reflMesh) { w.reflMesh.material.map = w.tex.tex; w.reflMesh.material.needsUpdate = true; }
    if (w.glow) { w.glow.material.map = w.tex.tex; w.glow.material.needsUpdate = true; }
    w.pic = e;
    w.pixelFace = sharpFaces && !w.jan && pixelFaces.has(e.name);
  }
  // Both wardrobe changes and the live panel switch use the same transfer.
  // Keep the texture, costume and chat state intact on a panel change.
  function updateRide(w) {
    const wantsChair = !w.jan && rides(w.emote?.name);
    w.waitingForChair = wantsChair && !w.riding && !!window.Beach?.waitForChair(w);
    const riding = wantsChair && !w.waitingForChair;
    const changed = !!w.riding !== riding;
    w.riding = riding;
    if (changed) {
      w.chair = w.sunChair = null;
      pathCache.delete(w);
      if (w.riding && w.beach) window.Beach?.mountChair?.(w);
      if (w.riding && !w.beach && !w.script && !w.leaving) {
        freeSeat(w);
        if (raisedDeck(w.x,w.y)) {
          // A costume change on the raised deck transfers at its foot.
          [w.x,w.y] = nearestClear([w.x, w.x > 950 ? 566 : 599]);
          w.fy = null;
        }
        if (w.group) leaveGroup(w);
      }
    }
    const d = isDancer(w);
    if ((w.dancer !== d || (changed && !w.leaving)) && !w.group && !w.script) {
      freeSeat(w); go(w, newTarget(w)); w.pause = 0;
    }
    w.dancer = d;
  }
  function setEmote(w, e) {
    if (w.reeducated && !w.costume && isYeeName(e?.name || '')) {   // V3: reeducated stays reeducated (a Yee without a Pepe of its own: plain PEPE)
      const to = SB.emotes.names.has(PEPE_OF[e.name]) ? PEPE_OF[e.name] : 'PEPE';
      if (SB.emotes.names.has(to)) e = { t: 'emote', name: to };
    }
    if (w.emote && emoteKey(w.emote) === emoteKey(e) && isYeeName(w.emote.name) === isYeeName(e.name)) return;
    w.emote = e;
    picture(w, e);
    w.flip = false; w.faceT = undefined;
    updateRide(w);
  }
  // the page's emH: a DGG emote's box at most H0 tall and MAXW wide; a Kick/7TV picture H0 unless wider than MAXW
  // V3 (owner, 22 Dec 2026: "kinda small, because they are big horizontally so they are scaled down ... make it so they are
  // actually scaled up instead"): PARDNER and YEEHAW are 100 px wide sheets, mostly empty; the figure is 38 px of them. They
  // stand a little taller than the others, and rings, shadows and drinks go by the figure's width (figA), not the sheet's
  const WIDE_SHEET = /^(PARDNER|YEEHAW)$/, WIDE_H = Math.round(H0 * 1.1), FIG_A = 1.2;
  const wideSheet = (w) => WIDE_SHEET.test(w.emote?.name || w.name || w.pic?.name || '');
  const emHOf = (w) => { if (w.jan) return JAN_H; if (wideSheet(w)) return WIDE_H; const a = w.tex?.aspect || 1; return a > MAXW / H0 ? MAXW / a : H0; };
  // 3D: SB.faceEmote mirrors the element; here the cutout is mirrored (emote-facing.json, as the page)
  function face(w, dirX) {
    const name = w.emote?.name || w.pic?.name;
    if (!name || !dirX) return;
    const f = SB.emoteFacing(name);
    if (f === 'front') return;
    w.flip = (f === 'right') !== (dirX > 0);
  }

  // V1A1. Sample at the floor mark, independent of the camera and dance pose.
  // Use U4's footprint with the ordinary tile colors between party cues.
  const guestLightOn = q.get('guestlight') !== '0';
  const roomTiles = new Float32Array(48 * 3);
  for (const { node, parts } of E.emitters || []) {
    const tile = /^Dance tile .*row ([1-6]) col ([1-8])$/.exec(node);
    if (!tile) continue;
    const offset = ((tile[1] - 1) * 8 + (tile[2] - 1)) * 3;
    const color = parts[0].color_linear;
    roomTiles.set(color[0] > color[1] ? [.44, -.24, .24] : [-.24, .36, .40], offset);
  }
  const lamps = (scene.lights || []).filter(l => /^lantern\.1[3-6]$/.test(l.id));
  const cyanHeads = (scene.lights || []).filter(l => l.kind === 'spot' && l.color === '#48dfff');
  const doors = scene.doors || [];
  function poolWeight(dx, dy) {
    const f = Math.max(0, 1 - dx*dx - dy*dy);
    return f*f;
  }
  function sampleRoom(out, x, y, foot) {
    out.setScalar(0);
    sampleFloor(out, x, y, roomTiles);
    // Same radii and quadratic falloff as the floor shader, in world XZ.
    const pools = E.floorPools?.value, colors = E.floorPoolColors?.value;
    for (let i = 0; i < (pools?.length ?? 0); i++) {
      const p = pools[i];
      if (p.w > 0 && colors?.[i]) out.addScaledVector(colors[i], poolWeight((foot.x-p.x)/p.w, (foot.z-p.z)/p.w));
    }
    // Page-space lamps and door thresholds. Keep the warm pools overlapping
    // across the bar stools and the cool light just below the truss heads.
    let warm = 0, cyan = 0, shade = 0;
    for (let i = 0; i < lamps.length; i++) {
      const l = lamps[i];
      warm = Math.max(warm, poolWeight((x-l.x)/185, (y-l.y-20)/135));
    }
    for (let i = 0; i < cyanHeads.length; i++) {
      const l = cyanHeads[i];
      cyan = Math.max(cyan, poolWeight((x-l.x)/122, (y-l.y-60)/98));
    }
    for (let i = 0; i < doors.length; i++) {
      const d = doors[i].cross;
      shade = Math.max(shade, poolWeight((x-d[0])/100, (y-d[1])/75));
    }
    // Signed channel changes relative to the violet light of the open floor.
    out.x += -.045 + .46*warm - .10*cyan - .24*shade;
    out.y += -.095 + .22*warm + .18*cyan - .19*shade;
    out.z +=  .115 - .35*warm + .15*cyan - .17*shade;
    out.clampScalar(-.30, .52);
  }
  function stepGuestLight(w, t, dt) {
    const light = w.sprite.material.userData.guestLight.value;
    if (!guestLightOn || w.jan || w.gold) {
      light.setScalar(0);
      w.lightAt = 0;
      return;
    }
    if (!ctl.guestLight || w.y >= 1080 || window.Beach?.active) {
      // Fade during the departure hold or a live panel change, then rest at exact zero.
      w.lightAt = 0;
      w.lightTarget.setScalar(0);
      if (light.lengthSq() < 1e-6) { light.setScalar(0); return; }
    } else if (t >= w.lightAt) {
      sampleRoom(w.lightTarget, w.x, depthY(w), w.feet);
      w.lightAt = t + (w.lightAt ? 250 : 250 * frac(w.phase));
    }
    light.lerp(w.lightTarget, 1 - Math.exp(-6 * dt)); // 95% of a step in half a second
  }
  // One uniform shared with the floor copy. Apply before premultiplication,
  // preserving alpha, black detail and highlight headroom on both surfaces.
  const guestShader = `
    uniform vec3 guestLight;
    uniform float partyPower;
    vec3 roomTint(vec3 base, float height) {
      vec3 shift = guestLight * (1. - partyPower) * (1. - .70*smoothstep(.04, .94, height));
      float peak = max(base.r, max(base.g, base.b));
      // Pale faces and whites take mostly the brightness change. Keep the
      // colored bounce in the midtones without cutting a bright channel hard.
      float pale = smoothstep(.35, 1., min(base.r, min(base.g, base.b)));
      shift = mix(shift, vec3(dot(shift, vec3(.299, .587, .114))), .80*pale);
      return base + min(shift, 0.) * base * (1. - .5*peak)
                  + max(shift, 0.) * (1. - base) * (.06 + .70*peak);
    }
  `;

  // ---------- walkers ----------
  function entryPoint() {
    const e = scene.entries?.length ? scene.entries[Math.floor(Math.random() * scene.entries.length)] : null;
    return (e && onFloor(e.x, e.y)) ? [e.x, e.y] : randPoint();
  }
  // A6. Both chats can wear DGG art, and Kick supplies its own pictures.
  // Opt in known drawings only: even some 30px cutouts are photographs.
  const sharpFaces = q.get('a6') === '1';
  const pixelFaces = new Set([
    'AlienPls', 'Dancer', 'GatoPls', 'RainbowPls', 'pepeJAM', 'MiyanoHype', 'WooYeah',
    'PEPE', 'YEE', 'PepeLaugh', 'FeelsGoodMan', 'FeelsBadMan', 'FeelsStrongMan', 'NODDERS',
    'monkaS', 'NOBULLY', 'AYAYA', 'DinkDonk', 'Clueless', 'PepOk', 'KEK', 'PepoG', 'PepoThink',
    'anythingelsedancer', 'anythingelsepepe', 'anythingelsepepelaugh', 'anythingelsedinkdonk',
    'anythingelsefeelsbadman', 'anythingelsefeelsstrongman', 'Sadge', 'peepoDJ', 'PeepoClap',
  ]);
  const spriteMat = () => {
    const mat = new THREE.SpriteMaterial({ transparent: true, alphaTest: .06, premultipliedAlpha: true, depthWrite: true, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true });
    // V3 (owner, 22 Dec 2026): Quickdraw's two stand in the room like cardboard cutouts: `stand` 1 = the picture lies in the
    // plane of `standAxis` and the vertical instead of turning to the camera (thin, or gone, when the camera passes its edge)
    const stand = mat.userData.stand = { value: 0 }, standAxis = mat.userData.standAxis = { value: new THREE.Vector3(1, 0, 0) };
    const look = mat.userData.look = { value: new THREE.Vector4(0, 0, 1, 1) }, edge = mat.userData.edge = { value: new THREE.Vector4() };   // V3: grey, sepia, brightness, contrast; the glow at the outline
    const gold = { value: 0 }, cut = { value: 0 };
    mat.userData.gold = gold; mat.userData.cut = cut;
    const sharp = sharpFaces ? (mat.userData.sharp = { value: 0 }) : null;
    const guestLight = mat.userData.guestLight = { value: new THREE.Vector3() };
    const partyWash = mat.userData.partyWash = { value: new THREE.Vector3() }; // U1
    const partyHit = mat.userData.partyHit = { value: new THREE.Vector3() }; // U4
    // Q5C: blend the actual emote coverage over the finished room. Keep depth
    // for other people and rings. Only Dear Leader gets the page's gold tint.
    // M45: clubCut = the bottom part of the cutout left out (a wader over the ending's video: the page's clip-path at the
    // waterline, beach.js setWade; in the room the sea's own depth hides it)
    mat.onBeforeCompile = (s) => {
      s.uniforms.clubGold = gold; s.uniforms.clubCut = cut;
      Object.assign(s.uniforms, { partyWash, partyHit, partyPower, guestLight, stand, standAxis, look, edge });
      // (M45: three's sprites take the size of their scale, not its sign: a mirrored chatter (negative x scale: facing the
      // way they walk, emote-facing.json; the spin move) is mirrored here, in its picture's coordinates)
      s.vertexShader = 'varying float clubV;\n' + s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
        clubV = uv.y;
        #ifdef USE_MAP
        if (determinant(mat3(modelMatrix)) < 0.) vMapUv = (mapTransform * vec3(1. - uv.x, uv.y, 1.)).xy;
        #endif`).replace('mvPosition.xy += rotatedPosition;', `mvPosition.xy += rotatedPosition;
        if (stand > 0.) mvPosition = mix(mvPosition, viewMatrix * vec4(modelMatrix[3].xyz + standAxis * rotatedPosition.x + vec3(0., rotatedPosition.y, 0.), 1.), stand);`);
      s.vertexShader = 'uniform float stand; uniform vec3 standAxis;\n' + s.vertexShader;
      // F1: r187's sprite has no premultiplied_alpha_fragment. Tint the output first,
      // then premultiply once for ONE blending, before Quickdraw applies its gain.
      s.fragmentShader = guestShader + 'uniform vec4 look, edge; uniform vec3 partyWash, partyHit; uniform float clubGold, clubCut; varying float clubV;\n' + s.fragmentShader.replace('void main() {', 'void main() { if (clubV < clubCut) discard;').replace(/}\s*$/, ` gl_FragColor.rgb = roomTint(gl_FragColor.rgb, clubV);
        if (clubGold > .5) { float l = dot(gl_FragColor.rgb, vec3(.299, .587, .114));
        gl_FragColor.rgb = clamp(vec3(1.25, .93, .38) * (l * 1.35 + .06), 0., 1.); }
        else if (partyPower > 0.) {
          // U4. Uplight falls off from the feet. A passing spot catches
          // the actual alpha contour, including holes in animated emotes.
          float rim = 0.;
          #ifdef USE_MAP
            if (dot(partyHit,partyHit) > .002) {
              // Two screen pixels along either axis, even during a spin.
              vec2 dx = 2.*dFdx(vMapUv), dy = 2.*dFdy(vMapUv);
              float cover = min(min(texture2D(map,vMapUv+dx).a, texture2D(map,vMapUv-dx).a),
                                min(texture2D(map,vMapUv+dy).a, texture2D(map,vMapUv-dy).a));
              rim = 1.-cover;
            }
          #endif
          vec3 light = partyWash * (.05 + .55*(1.-smoothstep(.02,.84,clubV))) + .12*partyHit;
          light /= max(1.,max(light.r,max(light.g,light.b))/.60);
          light += .98*rim*partyHit;
          float peak = max(light.r,max(light.g,light.b));
          light *= partyPower / max(1.,peak/.84);
          vec3 base = gl_FragColor.rgb;
          float strength = max(light.r,max(light.g,light.b));
          // Leave detail in dark pixels and tint highlights without clipping.
          gl_FragColor.rgb = base * (1.-(.28+.17*rim)*(strength-light))
                           + (1.-base)*light*(.27+.59*rim+.14*base);
        }
        if (look != vec4(0., 0., 1., 1.) || edge.a > 0.) {
          vec3 c = gl_FragColor.rgb;
          c = mix(c, vec3(dot(c, vec3(.213, .715, .072))), look.x);
          c = mix(c, vec3(dot(c, vec3(.393, .769, .189)), dot(c, vec3(.349, .686, .168)), dot(c, vec3(.272, .534, .131))), look.y);
          c = clamp((c * look.z - .5) * look.w + .5, 0., 1.);
          #ifdef USE_MAP
            vec2 ex = 3. * dFdx(vMapUv), ey = 3. * dFdy(vMapUv);
            float inside = min(min(texture2D(map, vMapUv + ex).a, texture2D(map, vMapUv - ex).a), min(texture2D(map, vMapUv + ey).a, texture2D(map, vMapUv - ey).a));
            c = mix(c, edge.rgb, edge.a * (.18 + .82 * (1. - inside)));
          #endif
          gl_FragColor.rgb = c;
        }
        gl_FragColor.rgb *= gl_FragColor.a;
      }`);
      if (sharpFaces) {
        s.uniforms.sharpFace = sharp;
        // DinkDonk three-crowd: keep the bilinear transition one screen
        // pixel wide. These canvases are one whole frame, with no mips.
        s.fragmentShader = 'uniform float sharpFace;\n' + s.fragmentShader.replace('#include <map_fragment>', `
          #ifdef USE_MAP
            vec2 faceUV = vMapUv;
            if (sharpFace > 0.) {
              vec2 size = vec2(textureSize(map, 0));
              vec2 pixel = vMapUv * size;
              vec2 footprint = clamp(fwidth(pixel), .001, 1.);
              vec2 d = .5 - fract(pixel);
              vec2 shift = sign(d) * min(abs(d), (.5 - abs(d)) * (1. / footprint - 1.));
              faceUV += sharpFace * shift / size;
            }
            diffuseColor *= texture2D(map, faceUV);
          #endif`);
      }
    };
    E.occl?.patch(mat);   // M47c: covered by the page's walk-behind pieces at the page camera (3d-occl.js)
    return mat;
  };
  // U2: deck copies use the same animated pictures and depth as walkers.
  // Keep them out of the roster, routing, speech, seat and director systems.
  const deckCopies = new Set();
  function deckCopy(source, zy) {
    const sprite = new THREE.Sprite(spriteMat());
    sprite.layers.set(2); sprite.center.set(.5, 0); sprite.visible = false;
    E.scene3.add(sprite);
    const w = { key: 'deck:' + source.key, nick: source.nick, sprite, zy };
    picture(w, source.pic);
    face(w, 1);
    setWz(sprite, Math.round(zy * 8));
    deckCopies.add(w);
    w.place = (x, y, beat) => {
      w.x = x; w.y = y;
      w.fy = E.heightAt(x, zy) ?? .008;
      sprite.visible = !w.tex.pending && !w.tex.failed;
      const scale = scaleAt(w), height = emHOf(w) * scale * E.k;
      feetOf(w, sprite.position).addScaledVector(E.stageUp, Math.abs(Math.sin(beat)) * 3.5 * scale * E.k);
      sprite.scale.set(height * (w.tex.aspect || 1) * (w.flip ? -1 : 1), height, 1);
      sprite.material.rotation = -Math.sin(beat / 2) * Math.PI / 30;
    };
    w.drop = () => {
      deckCopies.delete(w);
      sprite.removeFromParent(); sprite.material.dispose(); releaseEmote(w.tex);
    };
    return w;
  }
  // (owner, 30 Dec 2026: "some rainbow names are not displayed correctly") DGG's tier 5 names are a moving rainbow, as in its
  // chat; the port from the club page had left it out and showed the flair's plain pink. rainbows = the chatters it applies to
  const rainbows = new Set();
  function paintName(el, w) {
    el.style.color = w.color;
    if (!w.rainbow) { el.textContent = w.nick; return; }
    const r = document.createElement('span'); r.className = 'rbt'; r.textContent = w.nick;
    el.replaceChildren(r);
  }
  // someone who was here before their first line (a remembered gifter, a show's stand-in) gets their chat colour with it
  function nameLook(w, color) {
    const rainbow = rainbows.has(w.key);
    if (w.gold || (w.color === color && !!w.rainbow === rainbow)) return;
    w.color = color; w.rainbow = rainbow; paintName(w.tag.firstChild, w);
  }
  function makeWalker(key, src, nick, color) {
    const [x, y] = entryPoint();
    const viaDoor = (scene.doors || []).some((d) => Math.hypot(d.cross[0] - x, d.cross[1] - y) < 4);
    const sprite = new THREE.Sprite(spriteMat());
    sprite.layers.set(2); sprite.center.set(0.5, 0); sprite.visible = false;
    E.scene3.add(sprite);
    // (M46: the page's name box: the name in the chatter's chat/flair colour, index.html:749)
    const tag = document.createElement('div'); tag.className = `tag ${src}`; tag.style.display = 'none';
    const tagIn = document.createElement('span'); paintName(tagIn, { nick, color, rainbow: rainbows.has(key) }); tag.append(tagIn);
    E.labels.append(tag);
    const w = { key, src, nick, color, rainbow: rainbows.has(key), sprite, tag, x, y, tx: x, ty: y, pause: 0, last: Date.now(), born: performance.now(), emote: null, emH: H0,
      phase: rnd(0, 6.3), path: [], at: { x, y }, to: null, lightTarget: new THREE.Vector3(), lightAt: 0 };
    if (viaDoor) w.hold = 0.45;
    go(w, newTarget(w));
    return w;
  }
  function removeWalker(w) {
    // R2: a departing paddler's cutout fades with the board. The chat
    // entry and all other attachments still leave in this turn.
    const disposeCutout = () => {
      w.sprite.removeFromParent(); w.sprite.material.dispose();
      if (w.tex) releaseEmote(w.tex);
    };
    if (!w.beach?.paddling || !window.Beach?.sup?.retire(w, disposeCutout)) disposeCutout();
    if (w.beach || w.couple || w.upAt) { try { window.Beach?.forgetWalker?.(w); } catch { /* the beach's own bookkeeping */ } }   // M44
    if (w.hat) { w.hat.removeFromParent(); w.hat.material.dispose(); }
    w.stache?.drop();
    if (w.duelRing) { w.duelRing.removeFromParent(); w.duelRing = null; }
    w.duelMat?.dispose(); w.duelMat = null;   // (M47d)
    for (const o of [w.drink, w.seatDrink, w.glow, w.reflMesh, w.seaMesh, w.aura]) if (o) { o.removeFromParent(); o.material.dispose(); }   // (M47c: drink materials are per sprite now)
    w.tag.remove(); w.duelEl?.remove(); w.duelEl = null;
    for (const f of w.floats || []) f.el.remove();
    if (walkers.get(w.key) === w) walkers.delete(w.key);
    w.removed = true;
  }
  const depthY = (w) => w.zy ?? w.y;
  let walkerSeq = 0;
  // M47c: the page's emote priority (index.html: emotes rank by when the club first saw them, the same emote by arrival;
  // up to 3 px in front), part of its z-index, which the walk-behind pieces are compared with
  const EMOTE_RANK = new Map();
  function prioOf(w) {
    const en = w.emote?.name || '';
    if (w.prioFor !== en) {
      w.prioFor = en;
      if (!EMOTE_RANK.has(en)) { if (EMOTE_RANK.size > 3000) EMOTE_RANK.clear(); EMOTE_RANK.set(en, EMOTE_RANK.size); }
      w.seq ??= walkerSeq++;
      w.prio = 23 - ((EMOTE_RANK.get(en) * 5 + (w.seq % 5)) % 24);
    }
    return w.prio;
  }
  const setWz = (o, v) => { const u = o?.material?.userData?.occlWz; if (u) u.value = v; };
  const scaleAt = (w) => (personH(depthY(w)) * K * SIZE * (w.big || 1)) / H0;
  function retire() {
    if (walkers.size <= MAX) return;
    const quiet = [...walkers.values()].filter((w) => !w.jan && !w.leaving && !w.script && !tierOf(w) && !w.l3Held && !(w.l3Group && w.l3Group === w.group)).sort((a, b) => a.last - b.last);
    let going = [...walkers.values()].filter((w) => w.leaving && !w.jan).length;
    for (const oldest of quiet) {
      if (walkers.size - going <= MAX) return;
      freeSeat(oldest); if (oldest.group) leaveGroup(oldest);
      if (walkers.size - MAX > 10) { removeWalker(oldest); continue; }
      oldest.leaving = true; oldest.pause = 0; go(oldest, entryPoint()); going++;
    }
  }
  setInterval(() => { for (const w of walkers.values()) { applySup(w); if (isLeader(w) && !w.leaving) w.gold = true; } if (!window.Beach?.active) retire(); }, 5000);

  // ---------- who outranks whom ----------
  let vipCache = { src: null, map: new Map() };
  const VIP_DEFAULT = [{ name: 'dancantstream', chat: 'kick', emote: 'anythingelsedanw', emoteId: 5965850 }, { name: 'MrMouton', chat: 'dgg', emote: '' }, { name: 'Destiny', chat: 'dgg', emote: '' }];
  function vips() {
    const list = Array.isArray(ctl.vips) ? ctl.vips : VIP_DEFAULT;
    if (vipCache.src === list) return vipCache.map;
    const map = new Map();
    for (const r of list) if (r && /^[\w-]{1,30}$/.test(r.name || '')) map.set(`${r.chat === 'kick' ? 'k' : 'd'}:${r.name.toLowerCase()}`, { emote: r.emote || '', id: r.emoteId || 0 });
    vipCache = { src: list, map };
    return map;
  }
  function vipEmote(key) {
    const v = vips().get(key);
    if (!v?.emote) return null;
    if (v.id) return { t: 'img', src: `/kick/emote/${v.id}`, name: v.emote };
    if (SB.emotes.names.has(v.emote)) return { t: 'emote', name: v.emote };
    return seven[v.emote] ? { t: 'img', src: `/7tv/img/${seven[v.emote]}`, name: v.emote } : null;
  }
  // Z2 (owner, 21 Dec 2026): Destiny (DGG) is the top tier for good: he never leaves to make room, however long he is quiet,
  // and keeps the Dear Leader's gold glow and title once he is in (gold() in the 5 s check below)
  const LEADER_KEY = 'd:destiny';
  const isLeader = (w) => w.key === LEADER_KEY && !w.performer && !w.jan;
  function tierOf(w) {
    if (isLeader(w)) return 3;
    if (vips().has(w.key) && Date.now() - w.last < (ctl.vipMinutes || 90) * 60_000) return 2;
    return supOf(w.key) ? 1 : 0;
  }
  const SUP_STORE = 'club-supporters';
  const sups = new Map();
  try { for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem(SUP_STORE) || '{}'))) if (v && v.until > Date.now()) sups.set(k, v); } catch { /* none */ }
  const saveSups = () => { try { localStorage.setItem(SUP_STORE, JSON.stringify(Object.fromEntries([...sups].filter(([, v]) => v.until > Date.now())))); } catch { /* full or off */ } };
  function supOf(key) { const v = sups.get(key); return v && v.until > Date.now() ? v : null; }
  const TIER_UNITS = [0, 1, 2, 4, 8, 16];
  function supportUnits(d, src) {
    const tier = TIER_UNITS[d.tier] || 1;
    if (d.kind === 'DONATION') return (Number(d.cents) || 0) / 500;
    if (d.kind === 'KICKS') return (Number(d.kicks) || 0) / 500;
    if (d.kind === 'MASSGIFT' || d.kind === 'GIFTSUB') return (src === 'k' ? 1 : tier) * Math.max(1, Number(d.n) || 1);
    return src === 'k' ? 1 : tier;
  }
  // (owner, 28 Dec 2026: "I cannot see the donators name, amount") what a supporter gave stays under their name while they are one
  const NOTHING = { subs: 0, kicks: 0, cents: 0, own: 0 };
  // (owner, 28 Dec 2026: "for kick chatters, just take whatever art kick uses for gifts, kicks, etc, for dgg the same") what
  // picks the picture: the biggest KICKs gift, the months or tier of a sub, a DGG mass gift
  const ofBig = { gift: '', giftK: 0, months: 0, tier: 0, big: 0, ae: 0 };
  const gaveOf = (d, src) => ({ ...NOTHING, ...(d.kind === 'KICKS' ? { kicks: Number(d.kicks) || 0, gift: d.gift || '', giftK: Number(d.kicks) || 0 } : d.kind === 'DONATION' ? { cents: Number(d.cents) || 0 }
    : d.kind === 'SUBSCRIPTION' ? { own: 1, months: Number(d.months) || 1, tier: Number(d.tier) || 1, ae: /anything/i.test(d.label || '') ? 1 : 0 }
      : { subs: src === 'd' && d.kind !== 'MASSGIFT' ? 1 : Math.max(1, Number(d.n) || 1), big: d.kind === 'MASSGIFT' ? 1 : 0 }) });
  function addGave(a, b) {
    const o = Object.fromEntries(Object.keys(NOTHING).map((k) => [k, (a?.[k] || 0) + (b?.[k] || 0)]));
    for (const k of ['months', 'tier', 'big', 'ae']) o[k] = Math.max(a?.[k] || 0, b?.[k] || 0);
    const g = (b?.giftK || 0) >= (a?.giftK || 0) ? b : a;
    return { ...ofBig, ...o, gift: g?.gift || '', giftK: g?.giftK || 0 };
  }
  // Kick's KICKs gifts by price (web.kick.com/api/v1/kicks/gifts), for an amount without its gift's name
  const KICKS_GIFTS = [[1, 'hell_yeah'], [10, 'hype'], [50, 'skull_emoji'], [100, 'full_send'], [500, 'rage_quit'], [1000, 'pack_it_up'], [2000, 'yap'], [5000, 'stomp'], [10000, 'flex'], [50000, 'boooom']];
  // DGG chat's own steps and colors for a donation and a sub tier (chat-gui _donation.scss, flairs.json)
  const DGG_MONEY = [[100, '#e62117'], [50, '#dd29d2'], [25, '#4db524'], [10, '#2addc8'], [5, '#59aeea']];
  const DGG_TIER = [['flair13', 'flair32', '#59aeea'], ['flair1', 'flair22', '#2addc8'], ['flair3', 'flair24', '#4db524'], ['flair8', 'flair26', '#dd29d2'], ['flair42', 'flair33', '#eb79da']];
  // one line per kind of support: the picture the chatter's own site shows for it, the text, the line's color
  function gaveRows(g, src) {
    if (!g) return [];
    const rows = [], k = src === 'k', green = '#53fc18';
    if (g.subs) rows.push({ img: k ? '/club/assets/kick-gifter.svg' : `/support/dgg/${g.big || g.subs > 1 ? 'sub-mass-gift' : 'sub-gift'}`, line: !k, text: g.subs > 1 ? `GIFTED ${g.subs} SUBS` : 'GIFTED A SUB', c: k ? green : '#59aeea' });
    if (g.kicks) rows.push({ img: `/support/kicks/${g.gift || KICKS_GIFTS.filter(([n]) => n <= g.kicks).at(-1)?.[1] || 'hell_yeah'}`, art: true, text: `GIFTED ${g.kicks.toLocaleString('en-US')} KICK${g.kicks > 1 ? 's' : ''}`, c: green });
    if (g.cents) { const m = DGG_MONEY.find(([n]) => g.cents >= n * 100); rows.push({ img: `/support/dgg/donation-amount-${m ? m[0] : 5}`, line: true, text: `DONATED $${(g.cents / 100).toLocaleString('en-US', { minimumFractionDigits: g.cents % 100 ? 2 : 0 })}`, c: m ? m[1] : '#1c5cdb' }); }
    if (g.own && !rows.length) { const t = DGG_TIER[clamp((g.tier || 1) - 1, 0, 4)]; rows.push({ img: k ? `/support/kicksub/${g.months || 1}` : `/support/flair/${t[g.ae ? 1 : 0]}`, px: true, text: 'SUBSCRIBED', c: k ? green : t[2] }); }
    return rows;
  }
  function gaveLabel(w) {
    const rows = gaveRows(gifts.now?.w === w ? gifts.now.gave : w.sup ? supOf(w.key)?.gave : null, w.src), text = rows.map((r) => r.text).join(' + '), is = JSON.stringify(rows);
    if (is === (w.gaveIs || '[]')) return;
    w.gaveIs = is; w.gaveText = text;
    if (!text) { w.gaveEl?.remove(); w.gaveEl = null; return; }
    if (!w.gaveEl) { w.gaveEl = document.createElement('i'); w.gaveEl.className = 'giftsub'; w.tag.append(w.gaveEl); }
    w.gaveEl.replaceChildren(...rows.map((r) => {
      const el = document.createElement('div'), img = new Image();
      el.style.setProperty('--gc', r.c); img.alt = ''; img.className = r.line ? 'line' : r.px ? 'px' : r.art ? 'art' : '';
      img.onerror = () => img.remove(); img.src = r.img;
      el.append(img, r.text); return el;
    }));
  }
  function applySup(w) {
    const v = supOf(w.key), 
      // (owner, 28 Dec 2026: "2x at once, up to 4x") clearly bigger from the first gift, then 10% for each further sub's worth
      big = v && ctl.supporters !== false ? Math.min(Math.max(ctl.supSize ?? 2, ctl.supMax ?? 4), (ctl.supSize ?? 2) + 0.1 * Math.max(0, v.units - 1)) : 1;
    if ((w.bigTo || 1) !== big) w.bigTo = big;
    w.sup = !!v && ctl.supporters !== false;   // 3D: glows in their chat's colour (a halo cutout behind the emote)
    w.tag.classList.toggle('sup', w.sup); gaveLabel(w);
  }
  function addSupport(src, nick, units, color, test = false, gave = null, least = 60_000) {
    if (units >= 5) E.fireworks?.start();
    if (ctl.supporters === false || !(units > 0) || !nick || /^someone$/i.test(nick)) return null;
    const key = `${src}:${nick.toLowerCase()}`, now = Date.now(), old = supOf(key);
    const secs = ctl.supSecs || 600, per = (test ? Math.min(30, secs) : secs) * 1000;
    const v = { gave: addGave(old?.gave, gave), units: Math.round(((old?.units || 0) + units) * 100) / 100, until: Math.min(now + 4 * 3600_000, Math.max(old?.until || 0, now) + Math.max(units * per, Math.min(per, test ? 30_000 : 60_000, least))) };   // (a small gift still shows: one sub's time, a minute at most)
    sups.set(key, v); saveSups();
    let w = walkers.get(key);
    if (w?.leaving && !w.jan) { w.leaving = false; w.pause = 0; go(w, newTarget(w)); }
    if (!w) {
      w = makeWalker(key, src, nick, color || SB.nickColor(nick)); walkers.set(key, w);
      setEmote(w, emoteFor(w, [])); directorArrival(w); retire();
    }
    if (w) { w.last = now; applySup(w); w.cheerUntil = performance.now() + 3500; }
    return w;
  }

  // ---------- jannies ----------
  let JAN_MIN = clamp(Math.round(Number(q.get('jan') ?? 2)), 0, 6);
  const JAN_MAX = 6;
  let JAN_IDLE = clamp(Number(q.get('janidle')) || 600, 20, 3600) * 1000;
  const JAN_EMOTE = 'MOPPING', JAN_IMG = '/club/assets/cpMOP.webp';
  const MOD_LIST = ['tdnPanda', 'Lemmiwinks', 'Mitch', 'Bing', 'Titan'];
  const seenMods = new Map();
  let serverMods = { dgg: [], kick: [] };
  const isDggMod = (m) => Array.isArray(m.features) && m.features.includes('moderator') && !m.features.includes('admin') && !m.features.includes('bot');
  const activeJannies = () => [...walkers.values()].filter((w) => w.jan && !w.leaving);
  // 3D: a float rises over the chatter's head and follows them (the page's starts there and rises)
  function floatAt(w, text, color) {
    const f = document.createElement('div');
    f.className = 'float'; f.textContent = text; f.style.color = color;
    if (window.Beach?.mode === 'beach' && events.running) f.style.fontSize = '22px';   // M44 (as the page)
    E.labels.append(f);
    w.floats = (w.floats || []).concat({ el: f, at: performance.now() });
    setTimeout(() => f.remove(), 2400);
    return f; // L1: dismiss the hand when the crossing leaves the shot
  }
  function addJanny(src, nick, color, auto) {
    const key = `${src}:${nick.toLowerCase()}`;
    const old = walkers.get(key);
    if (old) { freeSeat(old); if (old.group) leaveGroup(old); removeWalker(old); }
    const w = makeWalker(key, src, nick, color);
    w.tag.classList.add('jan');
    w.jan = true; w.auto = auto; w.lastMsg = Date.now();
    w.until = auto ? Date.now() + rnd(15, 25) * 60_000 : 0;
    w.emote = { t: 'jan', name: 'cpMOP' };
    picture(w, SB.emotes.css && SB.emotes.names.has(JAN_EMOTE) ? { t: 'emote', name: JAN_EMOTE } : { t: 'img', src: JAN_IMG, name: 'cpMOP' });
    w.emH = JAN_H;
    w.dancer = false;
    walkers.set(key, w);
    go(w, janTarget(w));
    setTimeout(() => { if (walkers.get(key) === w) { floatAt(w, '🧹', '#7ff7f0'); salute(w); } }, 600);
    return w;
  }
  // (chatters near a janny on duty used to pop "o7"; no o7 pop-ups in 3D: owner, 12 Dec 2026)
  function salute() {}
  function janTarget(w) {
    const patch = picks.patch(w); // Q5A
    if (patch) return patch;
    const others = activeJannies().filter((o) => o !== w);
    for (let i = 0; i < 40; i++) {
      const p = randPoint();
      if (!inClubFloor(p[0], p[1])) continue;
      if (onDance(p[0], p[1]) || Math.hypot(p[0] - w.x, p[1] - w.y) < 120 || picks.inZone(p, w)) continue; // Q5A
      if (others.some((o) => Math.hypot(o.tx - p[0], o.ty - p[1]) < personH(p[1]) * 4)) continue;
      if (reachable(w, p)) return p;
    }
    for (let i = 0; i < 200; i++) { const p = randPoint(); if (inClubFloor(p[0], p[1]) && !onDance(p[0], p[1]) && !picks.inZone(p, w)) return p; } // Q5A
    return newTarget(w);
  }
  function mopStrokes(w) {
    const L = rnd(26, 46), n = 6 + Math.floor(Math.random() * 6), sd = Math.random() < 0.5 ? 1 : -1;
    const ax = 1, ay = 0.48 * sd, bx = -0.42 * sd, by = 0.9;
    const pts = [];
    let prev = [w.x, w.y];
    for (let i = 1; i <= n; i++) {
      const f = (i - n / 2) * 7, s = i % 2 ? L : -L;
      const p = [w.x + ax * s / 2 + bx * f, w.y + ay * s / 2 + by * f * 0.35];
      if (!onFloor(p[0], p[1]) || onDance(p[0], p[1]) || !segClear(prev, p)) break;
      pts.push(p); prev = p;
    }
    return pts;
  }
  function janLeave(w) { w.leaving = true; w.pause = 0; go(w, entryPoint()); }
  function onModMessage(src, nick, color, text, tokens, meta = {}) {
    if (!nick) return;
    counts[src]++;
    const qv = E.quickdraw?.vote(src, nick, text, tokens, false, meta);   // OPUS-Q1
    noteEmotes(`${src}:${nick.toLowerCase()}`, tokens);
    if (!meta.bot) try { events.running?.show.chat?.(events.running.s, { key: `${src}:${nick.toLowerCase()}`, src, nick, text, tokens }); } catch (e) { console.warn('event chat', e); }   // (30 Dec 2026: moderators vote too)
    seenMods.set(`${src}:${nick.toLowerCase()}`, { src, nick, color });
    if (/^mrmouton$/i.test(nick)) vipArrival(null, nick, tokens);
    let w = walkers.get(`${src}:${nick.toLowerCase()}`);
    if (!w || !w.jan || w.leaving) {
      const act = activeJannies();
      if (act.length >= JAN_MAX) { const stand = act.find((j) => j.auto && !j.l5spill && !j.l3Call); if (stand) janLeave(stand); else return; } // Q5A: reserved jannies stay
      w = addJanny(src, nick, color, false);
    }
    nameLook(w, color);
    w.auto = false; w.until = 0; w.lastMsg = Date.now(); w.last = Date.now();
    vipArrival(w, nick, tokens);
    if (!text.startsWith('!') && !qv?.quiet) { queueLine(w, tokens); if (!meta.bot) heard(w); }
  }
  async function pollMods() { try { serverMods = await (await fetch('/mods', { cache: 'no-store' })).json(); } catch { /* keep the last */ } }
  function janDuty() {
    const now = Date.now();
    for (const j of activeJannies()) if (!j.l5spill && !j.l3Call && (j.auto ? now > j.until : now - j.lastMsg > JAN_IDLE)) janLeave(j); // Q5A
    let need = JAN_MIN - activeJannies().length;
    if (need <= 0) return;
    const here = new Set(walkers.keys());
    const cands = [];
    const add = (src, nick, color) => {
      const k = `${src}:${String(nick).toLowerCase()}`;
      if (nick && !here.has(k) && !cands.some((c) => c.k === k)) cands.push({ k, src, nick: String(nick), color });
    };
    for (const n of serverMods.dgg || []) add('d', n, '#DB4C1C');
    if (cands.length < need) for (const n of serverMods.kick || []) add('k', n, '#53fc18');
    if (cands.length < need) for (const m of seenMods.values()) add(m.src, m.nick, m.color);
    if (cands.length < need) for (const n of MOD_LIST) add('d', n, '#DB4C1C');
    while (need-- > 0 && cands.length) {
      const c = cands.splice(Math.floor(Math.random() * cands.length), 1)[0];
      addJanny(c.src, c.nick, c.color, true);
    }
  }

  // ---------- bubbles (the page's dialog box, its five looks and its three placement modes) ----------
  // Z3 (owner, 21 Dec 2026): bubbles rank by what they say. Emote-only lines are the least important (tier 0, 5 s); text
  // ranks higher (tier 1, 7 s) and long text highest (tier 2, 40+ letters), staying up longer the more it says (up to 12 s).
  // When the screen holds its most bubbles, the lowest tier goes first, the oldest of it first; a new emote-only line
  // that is outranked by every bubble up gives way itself.
  function bubbleRank(tokens) {
    let chars = 0;
    for (const t of tokens) if (t.t !== 'emote' && t.t !== 'img') chars += String(t.v || '').replace(/\s+/g, ' ').trim().length;
    chars = Math.min(chars, 120);   // (renderTokens shows at most 120)
    const tier = chars === 0 ? 0 : chars < 40 ? 1 : 2;
    return { tier, chars, ms: tier === 0 ? 5000 : tier === 1 ? BUBBLE_MS : Math.min(12_000, BUBBLE_MS + (chars - 40) * 60) };
  }
  function lowestBubble() {
    const list = bubbles.filter((e) => e !== director.follow?.bub && !e.keep && !bubFocus?.has(e.w));
    let low = list[0];
    for (const e of list) if (e.tier < low.tier || (e.tier === low.tier && e.at < low.at)) low = e;
    return low;
  }
  function trimBubbles() { while (bubbles.length > maxBubbles()) { const low = lowestBubble(); if (!low) break; dropBubble(low); } }   // (low: none when only kept ones are left)
  // a show's high point (30 Dec 2026): everybody's bubbles but theirs go faint, and nobody's new line takes theirs down
  // where (picture px, [left, top, right, bottom], asked every frame): only the bubbles over that part go faint (the dance battle)
  let bubFocus = null, bubWhere = null;
  const bubbleFocus = (list, where = null) => { bubFocus = list ? new Set(list) : null; bubWhere = list ? where : null; };
  const inWay = (e) => { if (!bubWhere) return true; if (e.px === undefined) return false; const [l, t, r, b] = bubWhere(); return e.px < r && e.px + e.bw > l && e.py < b && e.py + e.bh > t; };
  function say(w, tokens, keep = false) {   // keep: only its own show takes it down
    const b = document.createElement('div');
    b.className = `bub ${w.src}`;
    const bn = document.createElement('div'); bn.className = 'bn'; paintName(bn, w);
    b.style.setProperty('--nc', w.color);
    const bt = document.createElement('div'); bt.className = 'bt';
    renderTokens(bt, tokens, 24, 120);
    b.append(bn, bt);
    E.bubbleLayer.append(b);
    const entry = { w, el: b, tokens, keep, at: Date.now(), ...bubbleRank(tokens) };
    if (keep) b.style.zIndex = '1';   // (over the others)
    if (bubFocus && !bubWhere && !bubFocus.has(w)) entry.op = b.style.opacity = '.12';   // (faint from the start, no flash)
    w.bubAt = entry.at;
    bubbles.push(entry);
    placeBubble(entry);
    if (bubWhere && !bubFocus.has(w) && inWay(entry)) entry.op = b.style.opacity = '.12';   // (faint at once: its place is known now)
    const r = b.getBoundingClientRect();
    for (const o of bubbles.slice(0, -1)) {
      if (o === director.follow?.bub || o.keep || (bubFocus?.has(o.w) && !bubFocus.has(w))) continue;
      const s = o.el.getBoundingClientRect();
      if (r.left < s.right && s.left < r.right && r.top < s.bottom && s.top < r.bottom && o.tier <= entry.tier) dropBubble(o);
    }
    trimBubbles();
  }
  // 3D: the head is the cutout's top projected through the camera that draws the picture (page camera or free fly)
  const headOf = (w) => w.head || [-999, -999];
  // (M45: the page's rule, index.html:1201: over the ending's video the bubble layer is hidden, but the couple's bubbles show)
  const bubVis = (e, off) => {
    const op = bubFocus && !bubFocus.has(e.w) && inWay(e) ? '.12' : '';
    if ((e.op || '') !== op) { e.op = op; e.el.style.transition = 'opacity .25s'; e.el.style.opacity = op; }
    const v = off ? 'hidden' : (e.w.headOn || e.w.couple) ? 'visible' : ''; if (e.vis !== v) { e.vis = v; e.el.style.visibility = v; } };
  function placeBubble(e) {
    const { w, el } = e;
    const [hx, head] = headOf(w);
    if (e.bw === undefined) { e.bw = el.offsetWidth * TEXT; e.bh = el.offsetHeight * TEXT; }
    const bw = e.bw, bh = e.bh;
    const off = hx < -40 || hx > 1960 || head < -20 || head > 1120 || !w.onScreen || w.hushed;
    bubVis(e, off);
    if (off) return;
    // small view: MrMouton's window shows about the middle 1000 x 700 px (his stream, 29 Dec 2026): who stands there keeps their bubble in it
    const mid = smallOn && hx > 460 && hx < 1460 && head > 190 && head < 890 && bw < 1000, [L, R, U] = mid ? [466, 1454, 196] : [6, 1914, 6];
    const x = clamp(hx - bw / 2, L, R - bw);
    const y = clamp(head - bh - 8 * TEXT, U, 1080 - bh - 6);
    e.px = x; e.py = y;
    const tail = Math.round(clamp(hx - (x + bw / 2), -bw / 2 + 12 * TEXT, bw / 2 - 12 * TEXT) / TEXT);
    if (e.tail !== tail) { e.tail = tail; el.style.setProperty('--tail', `${tail}px`); }
    const tf = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${TEXT > 1 ? ` scale(${TEXT})` : ''}`;
    if (e.tf !== tf) { e.tf = tf; el.style.transform = tf; }
  }
  function dropBubble(e) {
    const i = bubbles.indexOf(e);
    if (i >= 0) bubbles.splice(i, 1);
    e.el.remove();
    e.teth?.remove();
  }
  function layoutBubbles(dt) {
    if (BUB_MODE === 'static') { for (const e of bubbles) { if (e.teth) { e.teth.remove(); e.teth = null; } e.ox = e.oy = undefined; placeBubble(e); } return; }
    const leash = BUB_MODE === 'leash';
    const placed = [];
    const hitAt = (x, by, e) => placed.find((p) => x < p.r + 6 && x + e.bw > p.l - 6 && by > p.t - 4 && by - e.bh < p.b + 4);
    for (const e of bubbles) {
      const { w, el } = e;
      const [hx, head] = headOf(w);
      if (e.bw === undefined) { e.bw = el.offsetWidth * TEXT; e.bh = el.offsetHeight * TEXT; }
      const off = hx < -40 || hx > 1960 || head < -20 || head > 1120 || !w.onScreen || w.hushed;
      bubVis(e, off); if (off && e.teth) { e.teth.remove(); e.teth = null; }
      if (off) continue;
      const fitX = (x) => clamp(x, 6, 1920 - e.bw - 6);
      const low = clamp(head - 8, 6 + e.bh, 1074);
      const reach = (x, by) => Math.hypot(Math.max(x - hx, 0, hx - (x + e.bw)), Math.max(by - e.bh - head, 0, head - by));
      const stackAt = (x) => { let by = low; for (let g = 0; g < 7; g++) { const hit = hitAt(x, by, e); if (!hit) break; by = hit.t - 6; } return by; };
      const x0 = fitX(hx - e.bw / 2);
      const cands = [['up', x0, stackAt(x0)]];
      const xr = fitX(leash ? hx + 20 : hx + e.bw / 2 + 12), xl = fitX(leash ? hx - e.bw - 20 : hx - 1.5 * e.bw - 12);
      cands.push(['R', xr, stackAt(xr)], ['L', xl, stackAt(xl)]);
      const ok = cands.filter(([, x, by]) => by - e.bh >= 6 && !hitAt(x, by, e) && (!leash || reach(x, by) <= LEASH));
      let pick = ok.find((c) => c[0] === e.kind) || ok[0];
      if (!pick) pick = ['over', x0, low];
      e.kind = pick[0];
      const [, tx0, tby] = pick;
      placed.push({ l: tx0, r: tx0 + e.bw, t: tby - e.bh, b: tby });
      const dx = tx0 - x0, dy = tby - low;
      if (e.ox === undefined) { e.ox = dx; e.oy = dy; e.vx = 0; e.vy = 0; }
      else { [e.ox, e.vx] = damp(e.ox, e.vx, dx, 0.32, dt); [e.oy, e.vy] = damp(e.oy, e.vy, dy, 0.32, dt); }
      const x = fitX(x0 + e.ox), by = clamp(low + e.oy, 6 + e.bh, 1074), y = by - e.bh;
      e.px = x; e.py = y;
      const tail = Math.round(clamp(hx - (x + e.bw / 2), -e.bw / 2 + 12 * TEXT, e.bw / 2 - 12 * TEXT) / TEXT);
      if (e.tail !== tail) { e.tail = tail; el.style.setProperty('--tail', `${tail}px`); }
      const tf = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${TEXT > 1 ? ` scale(${TEXT})` : ''}`;
      if (e.tf !== tf) { e.tf = tf; el.style.transform = tf; }
      const tipX = x + e.bw / 2 + tail * TEXT, tipY = by + 8 * TEXT;
      if (leash && (Math.abs(hx - tipX) > 4 || head - tipY > 40)) {
        if (!e.teth) { e.teth = document.createElement('div'); e.teth.className = 'teth'; E.bubbleLayer.prepend(e.teth); }
        const len = Math.hypot(hx - tipX, head - tipY), ang = Math.atan2(head - tipY, hx - tipX);
        e.teth.style.opacity = e.op || '';
        e.teth.style.width = `${len.toFixed(0)}px`;
        e.teth.style.transform = `translate(${tipX.toFixed(1)}px, ${tipY.toFixed(1)}px) rotate(${ang.toFixed(3)}rad)`;
      } else if (e.teth) { e.teth.remove(); e.teth = null; }
    }
  }

  // ---------- director camera (the page's, ported from the DinkDonk lobby) ----------
  // 3D: `cam` is the page camera's crop in stage px (centre x, y and zoom z); 3d-test.js draws through it
  const cam = { x: 960, y: 540, z: 1, vx: 0, vy: 0, vz: 0, moving: false };
  let WIDE_Z = clamp(Number(q.get('widezoom')) || 1.25, 1, 4);
  // the event and close-up shots stop at 3x, or at "How close shots get" when that is set closer (owner, 29 Dec 2026)
  const closest = () => Math.max(3, director.zoom);
  const director = { on: q.get('director') !== '0', every: clamp(Number(q.get('director')) || 60, 30, 1800),
    zoom: clamp(Number(q.get('zoom')) || 2.5, 1.2, 6), follow: null, spot: null, wantNext: false, wantAt: 0,
    next: performance.now() + rnd(45, 75) * 1000, turnAt: 0, last: null, prio: false, scanAt: 0 };
  const PEEK_P = 0.35, PEEK_LEN = 7000;
  const FOLLOW_MAX = clamp(Number(q.get('followmax')) || 22, 8, 150) * 1000;
  function damp(c, v, target, time, dt) {
    const o = 2 / time, x = o * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const ch = c - target, tmp = (v + o * ch) * dt;
    return [target + (ch + tmp) * e, (v - o * tmp) * e];
  }
  // Z4 (owner, 21 Dec 2026): a follow from the panel or the keys with the director off (`hold`) stays on the chatter until
  // they leave, or Wide / another camera button / a panel show takes over; no 22 s limit
  // why = who the director went for (the log of tools/event-shot.mjs reads it)
  function startFollow(w, z, hold, why = 'picked') {
    if (!w || walkers.get(w.key) !== w) return;
    director.spot = null;
    director.follow = { w, since: performance.now(), lx: null, ly: null, ax: 0, ay: 0, tx: null, ty: null, endAt: 0, z, hold: !!hold, why, up: 0 };
    director.wantNext = false; director.turnAt = 0;
  }
  function endFollow() {
    if (!director.follow) return;
    director.follow = null;
    director.next = performance.now() + director.every * 1000 * rnd(0.85, 1.2);
  }
  // a panel or keyboard "next arrival" waits for as long as it takes, but holds the automatic shots back for 45 s at most
  const wantFresh = (now) => director.wantNext && now - director.wantAt < 45_000;
  function directorArrival(w) {
    w.inAt = performance.now();   // (an arrival is one of pickChatter's candidates once they are in the picture)
    if (window.Beach?.active) return;
    if (director.follow || director.spot || events.running?.ownsCamera) return;
    if (director.wantNext) startFollow(w, undefined, !director.on, 'arrival');
  }
  // ---- who the director goes to (owner, 30 Dec 2026: "it should prefer that [people who are talking], but also think more
  // things it should follow": VIPs and mods, newcomers, long messages, big supporters). It changes who, not how often. ----
  // each chatter's lines this page session: at = the last one, n = how many lately (fades over a minute), newAt = their very
  // first one, once the page has been up for 3 min (right after a load everybody would be new). Nothing is saved.
  const talk = new Map(), PAGE_AT = performance.now(), NEW_AFTER = 180_000, LONG_CHARS = 60;
  function heard(w) {
    const t = performance.now(), h = talk.get(w.key);
    if (h) { h.n = h.n * Math.exp((h.at - t) / 60_000) + 1; h.at = t; }
    else talk.set(w.key, { at: t, n: 1, newAt: !w.jan && t - PAGE_AT > NEW_AFTER ? t : 0 });
  }
  // someone the camera can go to: drawn, here to stay and not in a show, a costume or the door's fade-in
  const canShow = (w, B) => !!w && walkers.get(w.key) === w && w.placed && w.shown && !w.leaving && !w.hidden && !(w.hold > 0) && !w.performer && !w.couple &&
    (B ? !!B.canFollow(w) && !w.beach.show && !w.beach.paddling : !w.script && w.x > 40 && w.x < 1880 && w.y < 1070);
  // VIPs and mods who said something in the last 30 s come first, then newcomers, then whoever is talking (the fresher and
  // the more, the likelier) or just walked in; after such a priority shot one turn is open to all of them by weight, so a
  // talkative mod doesn't keep the camera. late = nobody showed up for 45 s: whoever talked last, then the silent ones.
  function pickChatter(now, late, B) {
    const vip = vips(), list = [];
    for (const w of walkers.values()) {
      if (!canShow(w, B)) continue;
      const h = talk.get(w.key), age = h ? now - h.at : Infinity;
      if (age < 30_000 && (vip.has(w.key) || isLeader(w))) list.push({ w, why: 'vip', first: 2, wt: 6 });
      else if (age < 30_000 && w.jan) list.push({ w, why: 'mod', first: 2, wt: 4 });
      else if (h?.newAt && now - h.newAt < 90_000) list.push({ w, why: 'new', first: 1, wt: 5 });
      else if (age < 40_000) list.push({ w, why: now - (w.inAt ?? -1e9) < 15_000 ? 'arrival' : 'talking', first: 0, wt: Math.exp(-age / 20_000) * (1 + Math.min(4, h.n)) });
      else if (now - (w.inAt ?? -1e9) < 40_000) list.push({ w, why: 'arrival', first: 0, wt: 1 });
      else if (late) list.push(age < 600_000 ? { w, why: 'talking', first: 0, wt: Math.exp(-age / 90_000) } : { w, why: 'random', first: -1, wt: 1 });
    }
    let c = list.length > 1 ? list.filter((o) => o.w.key !== director.last) : list;   // not the same person twice in a row
    let top = -1;
    for (const o of c) top = Math.max(top, o.first);
    c = c.filter((o) => (top > 0 && !director.prio ? o.first === top : o.first >= Math.min(top, 0)));
    let r = Math.random() * c.reduce((n, o) => n + o.wt, 0);
    return c.find((o) => (r -= o.wt) <= 0) || c[0] || null;
  }
  // a long message that just came up (its bubble, at most 5 s old): stay for chars / 15 s + 2, 6-20 s
  function pickLong(now, B) {
    const t = Date.now();
    let best = null;
    for (const e of bubbles) if (e.chars >= LONG_CHARS && t - e.at < 5000 && e.w.key !== director.last && canShow(e.w, B) && (!best || e.chars > best.chars)) best = e;
    return best && { w: best.w, why: 'long message', first: 0, bub: best };
  }
  // the director reads this one: the whole message instead of three lines (about 270 letters at most). Returns the
  // bubble's height on screen.
  function openBubble(e) {
    const bt = e.el.querySelector('.bt');
    bt.replaceChildren(); bt.style.webkitLineClamp = '12';
    renderTokens(bt, e.tokens, 24, 270);
    e.bw = e.el.offsetWidth * TEXT; e.bh = e.el.offsetHeight * TEXT;
    return e.bh;
  }
  function pickSupporter(B) {   // still big from a gift
    const list = [...walkers.values()].filter((w) => w.sup && (w.big || 1) > 1.2 && w.key !== director.last && canShow(w, B));
    return list.length ? { w: list[Math.floor(Math.random() * list.length)], why: 'supporter', first: 0 } : null;
  }
  function autoFollow(c, now) {
    const { w, why, bub } = c, want = director.wantNext, full = emHOf(w) * scaleAt(w);
    // a big one fills about half the picture's height at most, and a long message's bubble has room over the head
    const bh = bub ? openBubble(bub) : 0, room = bub ? Math.max(200, 640 - bh) : 520;
    startFollow(w, room / full < director.zoom ? clamp(room / full, 1.3, closest()) : undefined, false, why);
    director.wantNext = want;   // (still waiting for the arrival the panel asked for)
    const f = director.follow, h = talk.get(w.key);
    if (!f) return;
    director.last = w.key; director.prio = c.first > 0 && !director.prio;
    if (why === 'new') f.max = 12_000;   // a short welcome
    if (h) h.newAt = 0;
    if (bub) {
      f.bub = bub; bub.el.style.zIndex = '1';   // being read: newer bubbles go behind it and don't drop it
      const chars = bub.tokens.reduce((n, k) => n + (k.t === 'emote' || k.t === 'img' ? 2 : String(k.v || '').length), 0);
      f.max = clamp(chars / 15 + 2, 6, 20) * 1000;
      f.up = bh / 2;   // screen px: the chatter sits lower, the bubble above them is in the middle too
      bub.ms = Math.max(bub.ms, Date.now() - bub.at + f.max + 1000);   // it stays up while the camera reads it
    }
  }
  function followSomeone(nick, hold) {
    const key = nick?.toLowerCase();
    const list = [...walkers.values()].filter((w) => !w.leaving && !(w.hold > 0) && (!key || w.nick.toLowerCase() === key));
    if (list.length) startFollow(list[Math.floor(Math.random() * list.length)], undefined, hold, key ? 'picked' : 'random');
    return list.length > 0;
  }
  function peekSpots() {
    const out = [];
    const S = (name, x, y, z, wgt) => out.push({ name, x, y, z: clamp((z * director.zoom) / 1.85, 1.3, closest()), w: wgt });
    const d = scene.dancefloor?.corners;
    if (d) S('dance', d.reduce((a, p) => a + p[0], 0) / 4, d.reduce((a, p) => a + p[1], 0) / 4 - 30, 1.9, 1 + [...walkers.values()].filter((w) => onDance(w.x, w.y)).length);
    const sp = (k) => (scene.spots || []).filter((s) => s.kind === k);
    const avg = (l) => [l.reduce((a, s) => a + s.x, 0) / l.length, l.reduce((a, s) => a + s.y, 0) / l.length];
    if (sp('dj').length) { const [x, y] = avg(sp('dj')); S('dj', x + 60, y - 80, 2.4, 2); }
    if (sp('bar').length) { const [x, y] = avg(sp('bar')); S('bar', x, y - 45, 2.4, 2); }
    if (sp('jukebox').length) { const [x, y] = avg(sp('jukebox')); S('jukebox', x, y - 40, 2.5, 1); }
    const g = groups.filter((x) => x.members.some((m) => m.arrived)).sort((a, b) => b.members.length - a.members.length)[0];
    if (g) { const [x, y] = groupCenter(g); S('talk', x, y - 40, 2.5, 1 + g.members.length * 1.5); }
    else {   // Z1: no talk group right now: the busiest bunch of chatters on the floor
      const here = [...walkers.values()].filter((w) => !w.leaving && w.placed && onFloor(w.x, w.y));
      let best = [];
      for (const w of here) { const near = here.filter((v) => Math.hypot(v.x - w.x, (v.y - w.y) * 1.4) <= 160); if (near.length > best.length) best = near; }
      if (best.length) S('talk', best.reduce((a, w) => a + w.x, 0) / best.length, best.reduce((a, w) => a + w.y, 0) / best.length - 40, 2.5, 0.5);
    }
    const c = scene.screen?.corners;
    if (c) S('screen', c.reduce((a, p) => a + p[0], 0) / 4, c.reduce((a, p) => a + p[1], 0) / 4 + 40, 2.1, screen()?.busy?.() ? 6 : 0.5);
    return out;
  }
  // Z1 (owner, 21 Dec 2026): with the director off, a panel zoom-in holds (`hold`) until the same button is pressed
  // again or Wide; `re` re-aims it every few seconds (the busiest group moves, the zoom slider may change)
  function peek(name, hold) {
    const list = peekSpots(), sp = name ? list.find((x) => x.name === name) : null;
    let pick = sp;
    if (!pick) { let r = Math.random() * list.reduce((a, x) => a + x.w, 0); pick = list.find((x) => (r -= x.w) <= 0) || list[0]; }
    if (!pick) return false;
    director.follow = null; director.turnAt = 0;
    const key = pick.name;
    director.spot = { ...pick, key, hold: !!hold, until: hold ? Infinity : performance.now() + PEEK_LEN,
      re: () => peekSpots().find((x) => x.name === key) };
    return true;
  }
  function releaseHeld() { if (director.spot?.hold) director.spot = null; if (director.follow?.hold) endFollow(); }
  function stepHeldSpot(now) {
    const f = director.follow;
    if (f?.hold && director.on) { f.hold = false; f.since = now; }   // Z4: the director is back: the follow ends as usual
    const s = director.spot;
    if (!s?.hold) return;
    if (director.on) { s.hold = false; s.until = now + PEEK_LEN; return; }   // the director is back: it ends like a normal look
    if (now < (s.reAt || 0)) return;
    s.reAt = now + 3000;
    const n = s.re?.();
    if (n) { s.x = n.x; s.y = n.y; s.z = n.z; }
  }
  const DANCE_ZOOM = { on: q.get('dancezoom') !== '0', need: 5, wait: 3000, max: 30000, cool: 10000, since: 0, coolUntil: 0, spot: null };
  const dancersNow = () => { let n = 0; for (const w of walkers.values()) if (isDancer(w) && !w.leaving && w.placed && !(w.hold > 0)) n++; return n; };
  function stepDanceZoom(now) {
    const Z = DANCE_ZOOM, B = window.Beach?.active ? window.Beach : null;   // (30 Dec 2026: at the beach too, on the circle round the bonfire)
    if (Z.spot && director.spot !== Z.spot) { Z.spot = null; Z.since = 0; Z.coolUntil = now + Z.cool; }
    const blocked = !Z.on || !director.on || (!!B && B.mode !== 'beach') || !!events.running || !!director.follow || wantFresh(now) || !!director.spot?.l5; // Q5A
    const n = blocked && !Z.spot ? 0 : B ? B.dancing().n : dancersNow();
    if (Z.spot) {
      if (blocked || n < Z.need || now >= Z.spot.until) {
        director.spot = null; Z.spot = null; Z.since = 0; Z.coolUntil = now + Z.cool;
        director.next = Math.max(director.next, now + director.every * 1000 * rnd(0.4, 0.7));
      }
      return;
    }
    if (blocked || n < Z.need || now < Z.coolUntil) { Z.since = 0; return; }
    if (!Z.since) { Z.since = now; return; }
    if (now - Z.since < Z.wait) return;
    const d = B ? B.dancing() : peekSpots().find((x) => x.name === 'dance');
    if (!d) return;
    director.turnAt = 0;
    Z.spot = director.spot = { ...d, until: now + Z.max, dance: true };
  }
  // (MrMouton, 28 Dec 2026: "if they gift it zooms in on them for like 20 seconds") a gifted sub or gifted KICKs take the
  // camera to the gifter, with what they gave under their name, whether the director is on or off. Several gifters take turns;
  // a show, a trip or Sunset finishes first (a gift waits up to 3 min). Wide or another camera button ends it, and a view the
  // panel was holding comes back afterwards.
  const gifts = { list: [], now: null };
  function giftZoom(w, gave) {
    if (!w || ctl.giftZoom === false) return;
    const t = performance.now(), old = gifts.now?.w === w ? gifts.now : gifts.list.find((g) => g.w === w);
    const g = old || { w, gave: null, at: t };
    g.gave = addGave(g.gave, gave);
    if (old === gifts.now && old) { gaveLabel(w); if (director.follow?.w === w) { director.follow.since = t; director.follow.endAt = 0; director.follow.z = clamp(Math.min(director.follow.z, 520 / (emHOf(w) * scaleAt(w) / (w.big || 1) * (w.bigTo || 1))), 1.3, 3); } }
    else if (!old) gifts.list.push(g);
  }
  function stepGiftZoom(now) {
    const B = window.Beach?.active ? window.Beach : null, still = !B || B.mode === 'beach';
    const g = gifts.now;
    if (g) {
      if (director.follow === g.follow) return;
      gifts.now = null; gaveLabel(g.w); g.w.tag.style.zIndex = '';
      const here = walkers.get(g.w.key) === g.w, early = here && !g.w.leaving && now - g.follow.since < g.follow.max;
      if (early && still && !events.running) gifts.list.length = 0;   // someone took the camera (Wide, another button): it stays theirs
      else if (!early && still && !director.follow && !director.spot && !director.on) {
        if (g.spot) director.spot = g.spot;
        else if (g.held && walkers.get(g.held.w.key) === g.held.w && !g.held.w.leaving) startFollow(g.held.w, g.held.z, true);
      }
    }
    if (!gifts.list.length) return;
    gifts.list = gifts.list.filter((x) => now - x.at < 180_000 && walkers.get(x.w.key) === x.w && !x.w.leaving);
    if (!still || events.running || events.queue || (director.spot?.l5 && !director.spot.yacht && !director.spot.cart)) return;
    const i = gifts.list.findIndex(({ w }) => w.placed && w.shown && !(w.hold > 0) && (B ? B.canFollow(w) : w.x > 40 && w.x < 1880 && w.y < 1070));
    if (i < 0) return;
    const [next] = gifts.list.splice(i, 1), { w } = next;
    next.spot = director.spot?.hold ? director.spot : g?.spot; next.held = director.follow?.hold ? director.follow : g?.held;
    // a big gifter fills about half the picture's height at most
    const full = emHOf(w) * scaleAt(w) / (w.big || 1) * (w.bigTo || 1);
    if (director.spot?.cart) director.spot.gave = true;   // (the coconut cart gets it back afterwards)
    startFollow(w, clamp(Math.min(Math.max(2.5, director.zoom), 520 / full), 1.3, closest()), false, 'gift');
    next.follow = director.follow; next.follow.max = clamp(ctl.giftZoomSecs || 20, 5, 60) * 1000;
    w.tag.style.zIndex = 2;
    w.cheerUntil = now + 3500;
    gifts.now = next; gaveLabel(w);
  }
  function stepDirector(now) {
    stepGiftZoom(now);
    stepHeldSpot(now);
    stepDanceZoom(now);
    if (DANCE_ZOOM.spot) return;
    const beach = window.Beach?.active ? window.Beach : null;   // M44: at the beach the beach picks the turns (club/3d-beach.js)
    if (beach && beach.mode !== 'beach') return;
    if (director.spot && now > director.spot.until) { director.spot = null; director.next = now + director.every * 1000 * rnd(0.4, 0.7); }
    if (beach && !director.on) director.turnAt = 0;
    if (!director.on || director.follow || director.spot || events.running?.ownsCamera || (beach && wantFresh(now))) return;
    if (now < director.scanAt) return;
    director.scanAt = now + 400;
    // a long message may bring the next turn forward a little, never more than a quarter of the pause
    const long = now >= director.next - Math.min(15_000, director.every * 250) ? pickLong(now, beach) : null;
    if (now < director.next) { if (long) autoFollow(long, now); return; }
    const c = pickChatter(now, director.turnAt && now - director.turnAt > 45_000, beach);
    if (!director.turnAt) {
      director.turnAt = now;
      const sup = Math.random() < 0.25 && pickSupporter(beach);   // one turn in four goes back to someone who is still big from a gift
      if (sup) { autoFollow(sup, now); return; }
      // a look at a place (at the beach more often: the match, the paddlers, the fire), unless a VIP or a mod just spoke
      if (!(c?.first > 1 && !director.prio) && Math.random() < (beach ? 0.55 : PEEK_P) && (beach ? beach.autoCamera('peek') : peek())) { director.prio = false; return; }
      if (beach) beach.autoCamera('next');
    }
    if (long && (long.w === c?.w || !(c?.first > 0 && !director.prio))) autoFollow(long, now);
    else if (c) autoFollow(c, now);
  }
  function stepCamera(dt) {
    const now = performance.now();
    const bc = window.Beach?.camAt?.(now);   // M44: the beach (look-02): the scroll down and back, and the beach view
    if (bc) { Object.assign(cam, { x: bc.x, y: bc.y, z: bc.z, vx: 0, vy: 0, vz: 0 }); cam.moving = true; return; }
    const f = director.follow;
    let tx0 = 960, ty0 = 540, tz = smallOn ? Math.max(WIDE_Z, 1.6) : WIDE_Z;
    if (f) {
      const w = f.w, gone = walkers.get(w.key) !== w;
      if (!f.endAt && (gone || w.leaving || (!f.hold && now - f.since > (f.max || FOLLOW_MAX)))) f.endAt = now + (gone ? 0 : 1600);
      if (f.endAt && now >= f.endAt) endFollow();
      else if (!gone) {
        const x = w.x, y = w.y - emHOf(w) * scaleAt(w) * 0.6;
        if (f.lx != null && dt > 0) { f.ax = f.ax * 0.9 + ((x - f.lx) / dt) * 0.1; f.ay = f.ay * 0.9 + ((y - f.ly) / dt) * 0.1; }
        f.lx = x; f.ly = y;
        f.tx = x + clamp(f.ax * 0.35, -60, 60); f.ty = y + clamp(f.ay * 0.35, -40, 40) - (f.up || 0) / (f.z || director.zoom);
      }
      if (director.follow && f.tx != null) { tx0 = f.tx; ty0 = f.ty; tz = f.z || director.zoom; }
    } else if (director.spot) { ({ x: tx0, y: ty0, z: tz } = director.spot); }
    else if (events.camera) { ({ x: tx0, y: ty0, z: tz } = events.camera); }
    const hw = 960, hh = 540;
    const fit = (c, half, size) => clamp(c, half, size - half);
    tx0 = fit(tx0, hw / tz, 1920); ty0 = fit(ty0, hh / tz, 1080);
    [cam.z, cam.vz] = damp(cam.z, cam.vz, tz, 1.5, dt);
    [cam.x, cam.vx] = damp(cam.x, cam.vx, tx0, f ? 0.75 : 1.4, dt);
    [cam.y, cam.vy] = damp(cam.y, cam.vy, ty0, f ? 0.75 : 1.4, dt);
    cam.x = fit(cam.x, hw / cam.z, 1920); cam.y = fit(cam.y, hh / cam.z, 1080);
    if (![cam.x, cam.y, cam.z].every(Number.isFinite)) { Object.assign(cam, { x: 960, y: 540, z: 1, vx: 0, vy: 0, vz: 0 }); endFollow(); }
    cam.moving = Math.abs(cam.vz) > 0.002 || Math.abs(cam.z - tz) > 0.002 || Math.abs(cam.vx) > 0.5 || Math.abs(cam.vy) > 0.5;
  }
  // keys as the page (F follow the next arrival, R someone now, W / Esc wide, D director on/off, T stop the event); 3D:
  // only with the page camera (W and D move the free-fly camera)
  addEventListener('keydown', (e) => {
    // Q5B: the same press both stops Quickdraw's move and runs the normal page action.
    if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || e.repeat || !E.directorKeys()) return;
    const k = e.key.toLowerCase();
    if (['w', 'escape', 'f', 'r', 'd', 't'].includes(k)) events.interrupt('keyboard ' + k);
    const beachKey = { f: 'next', r: 'random', w: 'wide', escape: 'wide' }[k];
    if (beachKey === 'wide') E.resetCamera();
    if (beachKey && window.Beach?.active && window.Beach.onCmd({ cmd: beachKey })) return;
    if (k === 'f') { releaseHeld(); director.wantNext = true; director.wantAt = performance.now(); }
    else if (k === 'r') followSomeone(undefined, !director.on);
    else if (k === 'w' || k === 'escape') { director.wantNext = false; director.spot = null; endFollow(); }
    else if (k === 'd') director.on = !director.on;
  });

  // ---------- conversations: talk groups ----------
  const RING = [[-1, 0.15], [1, -0.15], [-0.25, -0.6], [0.3, 0.6]];
  const SOLO_DELAY = 1.2, LINE_WAIT = 8000;
  const groups = [];
  let hangSpots = [];
  function buildHangSpots() {
    const kinds = new Set(['bar', 'jukebox', 'window', 'street', 'screen', 'sofa', 'dj']);
    const okAt = (c, r) => onFloor(...c) && !onDance(...c) && RING.filter(([ou, ov]) => onFloor(c[0] + ou * r, c[1] + ov * r) && !onDance(c[0] + ou * r, c[1] + ov * r)).length >= 2;
    hangSpots = [];
    for (const s of (scene.spots || []).filter((x) => kinds.has(x.kind))) {
      const r = personH(s.y) * 0.95;
      let c = null;
      for (let k = 0; k <= 4 && !c; k++) for (let a = 0; a < 6.3 && !c; a += 0.4) {
        const p = [s.x + Math.cos(a) * r * 0.6 * k, s.y + Math.sin(a) * r * 0.35 * k];
        if (okAt(p, r)) c = p;
      }
      if (c) hangSpots.push({ name: s.name, kind: s.kind, c, r });
    }
  }
  function queueLine(w, tokens) {
    if (!tokens?.length) return;
    (w.lines ||= []).push({ tokens, at: Date.now() });
    if (w.lines.length > 4) { const l = w.lines.shift(); if (!w.hushed) say(w, l.tokens); }
  }
  function soloSpeech(w, dt) {
    if (!w.lines?.length || w.hold > 0 || w.hushed || w.headGrows) { w.soloT = 0; return; }   // (hushed: Glorp, who says it once he has landed)
    const old = Date.now() - w.lines[0].at > LINE_WAIT;
    if (w.group && !old) { w.soloT = 0; return; }
    if (w.bubAt && Date.now() - w.bubAt < 1500 && !old) return;
    w.soloT = (w.soloT || 0) + dt;
    if (w.soloT < (old ? 0 : SOLO_DELAY)) return;
    w.soloT = 0;
    say(w, w.lines.shift().tokens);
  }
  // Q5A. A named listener can anchor a pair in place, like a janny listening.
  const groupCenter = (g) => (g.jan && walkers.get(g.jan.key) === g.jan ? [g.jan.x, g.jan.y] : g.anchor ? [g.anchor.x, g.anchor.y] : g.c);
  function slotOf(g, i) { const [cx, cy] = groupCenter(g); return [cx + RING[i][0] * g.r, cy + RING[i][1] * g.r]; }
  function slotOk(g, i) { const [x, y] = slotOf(g, i); return onFloor(x, y) && !onDance(x, y); }
  function joinGroup(w, g, order = [0, 1, 2, 3]) {
    const used = new Set(g.members.map((m) => m.ring));
    const ring = order.find((i) => !used.has(i) && slotOk(g, i) && reachable(w, slotOf(g, i)));
    if (ring === undefined) return false;
    if (w.group) w.group.members = w.group.members.filter((m) => m !== w); // Q5A: switch groups without choosing a new destination
    freeSeat(w);
    w.ring = ring; w.group = g; w.arrived = false; w.joinedAt = performance.now(); w.leaveNow = false; w.hangT = 0; w.stayT = rnd(9, 16); w.pause = 0;
    g.members.push(w);
    go(w, slotOf(g, ring));
    return true;
  }
  function leaveGroup(w) {
    const g = w.group;
    if (g) g.members = g.members.filter((m) => m !== w);
    w.group = null; w.arrived = false;
    if (walkers.get(w.key) === w && !w.leaving) { w.pause = 0; go(w, newTarget(w)); }
  }
  function hangOut(w) {
    if (w.jan || w.leaving || w.group || w.l3Held || w.script || isDancer(w) || !hangSpots.length) return false;
    if (Math.random() > (w.lines?.length ? 0.75 : 0.2)) return false;
    const open = groups.filter((x) => !x.jan && !x.anchor && x.members.length < 4).sort((a, b) => Math.hypot(a.c[0] - w.x, a.c[1] - w.y) - Math.hypot(b.c[0] - w.x, b.c[1] - w.y));
    for (const g of open) if (joinGroup(w, g)) return true;
    const freeSpots = hangSpots.filter((s) => !groups.some((x) => x.spot === s));
    if (!freeSpots.length) return false;
    const s = freeSpots[Math.floor(Math.random() * freeSpots.length)];
    const g = { spot: s, c: s.c, r: s.r, members: [], next: 1.2, last: null, jan: null };
    if (!joinGroup(w, g)) return false;
    groups.push(g);
    return true;
  }
  function stepGroups(dt) {
    for (let i = groups.length - 1; i >= 0; i--) {
      const g = groups[i];
      g.members = g.members.filter((m) => m.group === g && walkers.get(m.key) === m);
      if (!g.members.length) { groups.splice(i, 1); continue; }
      const here = g.members.filter((m) => m.arrived);
      for (const m of g.members) if (!m.arrived && performance.now() - (m.joinedAt || 0) > 40_000) leaveGroup(m);
      if (!g.jan && !g.anchor && g.members.length === 1 && here.length === 1 && here[0].lines?.length && here[0].hangT > 6) {
        const j = activeJannies().find((x) => !x.script && !x.l3Call && !groups.some((o) => o.jan === x));
        if (j) {
          const m = here[0], ring = [0, 1, 3, 2].find((k) => { const [x, y] = [j.x + RING[k][0] * g.r, j.y + RING[k][1] * g.r]; return onFloor(x, y) && !onDance(x, y); });
          if (ring !== undefined) { g.jan = j; g.spot = null; m.ring = ring; m.arrived = false; m.hangT = 0; m.joinedAt = performance.now(); j.pause = Math.max(j.pause, 1); j.path = []; j.tx = j.x; j.ty = j.y; go(m, slotOf(g, ring)); }
        }
      }
      if (g.jan && (walkers.get(g.jan.key) !== g.jan || g.jan.leaving)) for (const m of g.members) m.leaveNow = true;
      if (g.l3 && !picks.groupLives(g, here)) { groups.splice(i, 1); continue; } // Q5A
      g.next -= dt;
      const audience = g.jan || g.anchor ? 1 : 2;
      if (g.next <= 0 && here.length >= audience && !here.some((m) => m.bubAt && Date.now() - m.bubAt < 2500)) {
        const ready = here.filter((m) => m.lines?.length);
        const sp = ready.find((m) => m !== g.last) || ready[0];
        if (sp) { say(sp, sp.lines.shift().tokens); sp.hangT = Math.min(sp.hangT, sp.stayT - 4); g.last = sp; g.next = rnd(2.2, 3.4); }
        else g.next = 1;
      }
      for (const m of g.members) {
        if (!m.arrived) continue;
        m.hangT += dt;
        const [cx] = groupCenter(g);
        if (Math.abs(cx - m.x) > 2 && m.emote?.name && m.faceT !== Math.round(cx)) { m.faceT = Math.round(cx); face(m, cx - m.x); }
        if (m.leaveNow) { leaveGroup(m); continue; }
        const othersTalking = here.some((o) => o !== m && o.lines?.length);
        const done = !m.lines?.length && m.hangT > m.stayT && (!othersTalking || m.hangT > 30);
        const lonely = here.length === 1 && g.members.length === 1 && !g.jan && !g.anchor && m.hangT > (m.lines?.length ? 9 : 10);
        // (L3) someone who walked over to a named chatter talks 20-40 s, a few more while they still have lines
        const l3Over = m.l3Stay && m.l3Group === g && m.hangT > m.l3Stay + (m.lines?.length ? 8 : 0);
        if ((done || lonely || l3Over || m.hangT > 45) && m.l3Group === g) g.l3End = l3Over ? 'talked out' : done ? 'nothing left to say' : 'over 45 s';
        if (done || lonely || l3Over || m.hangT > 45) leaveGroup(m);
      }
    }
    for (const j of activeJannies()) j.held = groups.some((x) => x.jan === j && x.members.length > 0);
  }

  // ---------- timed events (PEPE vs YEE, Quickdraw, Reeducate, the dance party, limbo, the DJ sheep's welcome, the Dear Leader) ----------
  const EVENT_NAMES = { fight: 'PEPE Dan vs YEE Mouton', quickdraw: 'Quickdraw', reeducate: 'Reeducate', die: '/die', party: 'Dance party', vice: 'DJ sheep welcome', leader: 'Dear Leader arrives', limbo: 'Limbo on the dance floor' };
  // M44: at the beach the shows play on the sand (club/3d-beach.js's Beach.show, as the page's beach.js)
  const beachShows = () => window.Beach?.mode === 'beach' ? window.Beach.show : null;
  const beachNames = { party: 'Bonfire dance party', vice: 'Lifeguard welcome', limbo: 'Limbo on the sand' };
  const showName = (kind) => (beachShows() && beachNames[kind]) || EVENT_NAMES[kind];
  const events = { enabled: true, running: null, camera: null, nextSmall: performance.now() + rnd(180, 360) * 1000, nextBig: performance.now() + rnd(720, 1200) * 1000, last: '', status: 'idle', queue: null };
  const isYee = (w) => /yee/i.test(w.emote?.name || '') && !/yeehaw/i.test(w.emote?.name || '');
  const isPepe = (w) => /^pepe$|^pepe(?!ga)|pepe$/i.test(w.emote?.name || '') && !/yee/i.test(w.emote?.name || '');
  const isFree = (w) => !w.jan && !w.leaving && !w.script && !(w.hold > 0) && walkers.get(w.key) === w;
  const showCandidates = () => beachShows()?.candidates() || [...walkers.values()].filter(isFree);
  const distanceTo = (w, p) => Math.hypot(w.x - p[0], w.y - p[1]);
  function crowdReady(s, t) {
    return !s.audience || t - s.start > 6500 || s.audience.filter((w) => w.atMark).length >= Math.ceil(s.audience.length / 2);
  }
  // 3D: the event's pictures (dust cloud, Quickdraw banners, spotlight) sit in a layer over the 3D picture
  // that moves and zooms with the page camera, in stage px as on the page (they can't be hidden by the room)
  const evLayer = E.evLayer;
  function evEl(cls, html, x, y, z = 95000) {
    const d = document.createElement('div');
    d.className = `ev ${cls}`; d.innerHTML = html;
    d.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    d.style.zIndex = String(z);
    evLayer.append(d);
    return d;
  }
  function openPoint(x, y) {
    for (let r = 0; r < 300; r += 12) for (let a = 0; a < 6.3; a += 0.5) {
      const p = [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.5];
      if (onFloor(...p) && !onDance(...p) && onFloor(p[0] - 50, p[1]) && onFloor(p[0] + 50, p[1]) && !onDance(p[0] - 50, p[1]) && !onDance(p[0] + 50, p[1])) return p;
    }
    return randPoint();
  }
  function cast(w, mark) {
    freeSeat(w); if (w.group) leaveGroup(w);
    w.script = true; w.atMark = false; w.pause = 0;
    go(w, mark);
  }
  function release(w) {
    if (!w) return;
    w.script = false; w.atMark = false; w.pose = null; w.hidden = false;
    if (w.costume) { const c = w.costume; w.costume = null; w.emote = null; setEmote(w, c); }
    if (walkers.get(w.key) === w) { w.pause = rnd(1, 3); }
  }
  function showCast(w, mark) {
    const beach = beachShows();
    if (!beach) { cast(w, mark); return; }
    beach.hold(w);
    beach.move(w, beach.point(mark), 1.65);
  }
  function showRelease(w) {
    if (w) { delete w.showFacing; delete w.duel; }
    if (w?.beach?.show) { w.hidden = false; w.pose = null; unwear(w); window.Beach.show.release(w); }
    else release(w);
  }
  // M44: leave the foreground open for the performer; nearby spectators in a shallow horseshoe (the page's gatherBeach)
  function gatherBeach(center, count = 8) {
    const beach = beachShows(), held = [], candidates = beach.candidates();
    const offsets = [[-152, -21], [152, -21], [-92, -74], [92, -74], [-212, 22], [212, 22], [-30, -101], [32, -101]];
    for (const [dx, dy] of offsets.slice(0, count)) {
      const mark = beach.point([center[0] + dx, center[1] + dy]);
      candidates.sort((a, b) => distanceTo(a, mark) - distanceTo(b, mark));
      const w = candidates.shift();
      if (!w) break;
      showCast(w, mark); held.push(w);
    }
    return held;
  }
  // (owner, 12 Dec 2026: "the only one that should have like an interface or something showing is the quick draw":
  // the 3D club shows no captions over the beach shows; a detached element keeps the shows' own code unchanged)
  function beachCaption() { return document.createElement('div'); }
  function wear(w, name) { if (!SB.emotes.names.has(name) || w.emote?.name === name) return; w.costume = w.emote; setEmote(w, { t: 'emote', name }); }
  function unwear(w) { if (w.costume) { const c = w.costume; w.costume = null; w.emote = null; setEmote(w, c); } }
  function fillRole(test, costume, taken, near) {
    const here = showCandidates().filter((w) => !taken.includes(w));
    let w = here.filter(test).sort((a, b) => Math.hypot(a.x - near[0], a.y - near[1]) - Math.hypot(b.x - near[0], b.y - near[1]))[0];
    if (w) return w;
    w = here.sort((a, b) => Math.hypot(a.x - near[0], a.y - near[1]) - Math.hypot(b.x - near[0], b.y - near[1]))[0];
    if (!w) {
      if (beachShows()) return null;
      const act = (SB.activeChatters?.() || []).map((c) => c.nick || c).find((n) => n && !walkers.has(`d:${String(n).toLowerCase()}`));
      if (!act) return null;
      w = makeWalker(`d:${String(act).toLowerCase()}`, 'd', String(act), SB.nickColor(String(act)));
      walkers.set(w.key, w); w.last = Date.now() - 600_000;
      setEmote(w, poolEmote(w.nick));
    }
    wear(w, costume);
    return w;
  }
  // who typed /die and still has to go: key -> when. One waits for a running show, and until they can be shown (someone
  // walking in, out on a paddle board, in a game); after 45 s of that they just go
  const deaths = new Map();
  function dieGone(w) {
    if (!w || walkers.get(w.key) !== w) return;
    for (const b of bubbles.filter((o) => o.w === w)) dropBubble(b);
    w.reeducating = w.upFront = w.onTop = w.sunsetName = w.headGrows = false; w.pose = null; w.lines && (w.lines.length = 0);
    freeSeat(w); if (w.group) leaveGroup(w); removeWalker(w);
  }
  function onDeath(d) {
    if (!d.nick) return;
    const key = `d:${d.nick.toLowerCase()}`;
    let w = walkers.get(key);
    if (w?.jan || isDggMod(d)) return;   // (moderators are the mopping jannies)
    if (!w) {
      if (!EVERYONE && ctl.whoWalks === 'tag' && ctl.whoTag) return;
      w = makeWalker(key, 'd', d.nick, d.color || SB.nickColor(d.nick)); walkers.set(key, w);
      setEmote(w, emoteFor(w, [])); w.inAt = performance.now(); retire();
    }
    if (w.leaving) { w.leaving = false; w.pause = 0; go(w, newTarget(w)); }
    w.last = Date.now(); w.dieLine = String(d.text || '').slice(0, 90);   // (DGG's words: "got stomped by a dino")
    deaths.set(key, performance.now());
  }
  function stepDeaths(t) {   // no show is running
    for (const [k, at] of deaths) {
      const w = walkers.get(k);
      if (!w || w.jan) deaths.delete(k);
      else if (t - at > 45_000 && !showCandidates().includes(w)) { deaths.delete(k); dieGone(w); }
    }
    if (!deaths.size || director.follow?.why === 'gift') return false;
    return startShow('die', false);
  }
  const reeduFx = reeduEffects(E.evLayer, document.getElementById('stage'));
  let lastDeath = ''; const ease01 = (v) => { const x = clamp(v, 0, 1); return x * x * (3 - 2 * x); };
  const dieFx = makeDeaths({ THREE, occl: E.occl, viewDir: E.viewDir, scene: E.scene3, k: E.k, layer: E.evLayer, stage: document.getElementById('stage'),
    near: (w, n) => [...walkers.values()].filter((o) => o !== w && !o.hidden && !o.leaving && o.shown && !(o.hold > 0) && Math.hypot(o.x - w.x, (o.y - w.y) * 1.5) < 420).sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y)).slice(0, n) });
  const SHOWS = {
    fight: {
      automatic: true, small: true,
      cast(manual) {
        const near = beachShows()?.center('sand') || openPoint(1050, 640);
        const all = showCandidates();
        if (!manual) {
          const y = all.filter(isYee), p = all.filter(isPepe);
          if (!y.length || !p.length) return null;
          return { near, a: y[Math.floor(Math.random() * y.length)], b: p[Math.floor(Math.random() * p.length)] };
        }
        const a = fillRole(isYee, 'YEE', [], near); if (!a) return null;
        const b = fillRole(isPepe, 'PEPE', [a], near); if (!b) { if (beachShows()) unwear(a); else release(a); return null; }
        return { near, a, b };
      },
      start(c) {
        const off = personH(c.near[1]) * 0.85;
        if (beachShows()) { c.a.duel = 'YEE'; c.b.duel = 'PEPE'; }   // M45 (the page's dataset.duel)
        showCast(c.a, [c.near[0] - off, c.near[1]]); showCast(c.b, [c.near[0] + off, c.near[1]]);
        // (30 Dec 2026) one who really wears the emote keeps it as a costume too: a Pepe who posted YEE mid-fight turned into a
        // second Yee, under the big result. What they post is what they wear after the fight (dressFromChat, release)
        for (const w of [c.a, c.b]) w.costume ||= w.emote;
        const note = screenNote({ big: tx('fight1', 'PEPE VS YEE'), small: tx('fight2', "DAN'S CORNER · THE DEAR VICE LEADER'S CORNER"), ms: 20_000 });
        return { c, t0: 0, parts: [], note };
      },
      step(s, t) {
        const { a, b, near } = s.c;
        const zf = clamp(director.zoom * 1.15, 1.4, closest()) * (s.result ? 0.8 : 1);
        // (30 Dec 2026) at the result a little wider, their feet at 790 of the picture's 1080 px: the big text goes above them
        events.camera = { x: near[0], y: near[1] - (s.result ? 250 / zf : 40), z: zf };
        if (!a.atMark || !b.atMark || !crowdReady(s, t)) return t - s.start < 45_000 ? 'wait' : 'end';
        if (!s.t0) { s.t0 = t; face(a, 1); face(b, -1); }
        const e = t - s.t0, ARGUE = 1800, CLOUD = 5800;
        if (e < ARGUE) { if (!s.k || e > s.k * 450) { s.k = (s.k || 0) + 1; floatAt(s.k % 2 ? a : b, ['😠', '🤬', '😤', '💢'][s.k % 4], '#ff8a7a'); } return 'play'; }
        if (e < ARGUE + CLOUD) {
          if (!s.cloud) {
            s.pixel = q.get('fightart') !== '0';
            s.cloud = s.pixel ? dust(evLayer, near) : evEl('scuffle', '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>', near[0], near[1] - personH(near[1]) * 0.45, Math.round(near[1]) + 5);
            a.hidden = b.hidden = true;
            for (const w of walkers.values()) if (w !== a && w !== b && !w.jan && Math.hypot(w.x - near[0], w.y - near[1]) < personH(near[1]) * 5 && Math.random() < 0.6) { face(w, near[0] - w.x); if (Math.random() < 0.5) floatAt(w, Math.random() < 0.5 ? '👏' : '😮', '#ffe9a8'); }
          }
          const tc = (e - ARGUE) / 1000;
          if (s.pixel) { scuffle(tc); return 'play'; }
          s.cloud.style.transform = `translate(${(near[0] + Math.sin(tc * 5.1) * 9 + Math.sin(tc * 13.7) * 3).toFixed(1)}px, ${(near[1] - personH(near[1]) * 0.45 + Math.cos(tc * 4.3) * 4).toFixed(1)}px) translate(-50%, -50%)`;
          if (!s.bit || t - s.bit > 130) {
            s.bit = t;
            const d = evEl('fightbit', ['👊', '🦶', '⭐', '💥', '💢', '✨', '😵'][Math.floor(Math.random() * 7)], near[0], near[1] - 40, Math.round(near[1]) + 6);
            d.animate([{ transform: d.style.transform, opacity: 1 }, { transform: `translate(${near[0] + rnd(-90, 90)}px, ${near[1] - rnd(60, 150)}px) translate(-50%, -50%) rotate(${rnd(-200, 200)}deg)`, opacity: 0 }], { duration: 650, easing: 'ease-out' });
            setTimeout(() => d.remove(), 640);
          }
          return 'play';
        }
        if (!s.result) {
          s.cloud?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' });
          a.hidden = b.hidden = false;
          const yeeWins = Math.random() < 0.5, win = yeeWins ? a : b; s.lose = yeeWins ? b : a;
          s.result = true;   // F1: the result on the LED board
          floatAt(win, '💪', '#ffe27a'); win.cheerUntil = t + 2000;
          // a beaten Yee lies beside the empty wheelchair (it sat on upright under PEPE WINS!)
          s.lose.pose = () => ({ tilt: 90, bob: -4, dx: s.lose.riding ? -45 : 0 }); s.lose.down = true;
          const big = yeeWins ? tx('yeeWins1', 'YEE WINS!') : tx('pepeWins1', 'PEPE WINS!'), small = yeeWins ? tx('yeeWins2', 'THE DEAR VICE LEADER APPROVES') : tx('pepeWins2', 'DAN TAKES IT');
          screenNote({ big, small, ms: 9000, cls: 'live' });
          s.big = bigText(big, { tone: yeeWins ? 'yee' : 'pepe', small, ms: 5000 });   // and large over the picture (owner, 30 Dec 2026)
        }
        const tr = e - ARGUE - CLOUD;
        if (tr < 2800 && (!s.ks || tr - s.ks > 700)) { s.ks = tr || 1; floatAt(s.lose, '💫', '#ffe27a'); }
        if (tr >= 3000 && s.lose.pose) { s.lose.pose = null; s.lose.down = false; floatAt(s.lose, '😳', '#ffb3c8'); }
        return tr > 5500 ? 'end' : 'play';
      },
      end(s) { screenNote({ drop: s.note }); if (s.lose) { s.lose.pose = null; s.lose.down = false; } s.cloud?.remove(); s.big?.remove(); if (s.c.a) s.c.a.hidden = false; if (s.c.b) s.c.b.hidden = false; showRelease(s.c.a); showRelease(s.c.b); },
    },
    quickdraw: {
      automatic: true, small: true,
      cast(manual) {
        const near = beachShows()?.center('sand') || openPoint(1250, 700);
        const all = showCandidates();
        const isP = (w) => /pardner/i.test(w.emote?.name || ''), isY = (w) => /yeehaw/i.test(w.emote?.name || '');
        if (!manual) {
          const p = all.filter(isP), y = all.filter(isY);
          if (!p.length || !y.length) return null;
          return { near, a: p[0], b: y[0] };
        }
        const a = fillRole(isP, 'PARDNER', [], near); if (!a) return null;
        const b = fillRole(isY, 'YEEHAW', [a], near); if (!b) { if (beachShows()) unwear(a); else release(a); return null; }
        return { near, a, b };
      },
      start(c) {
        const off = personH(c.near[1]) * 1.6;
        if (beachShows()) { c.a.duel = 'PARDNER'; c.b.duel = 'YEEHAW'; }   // M45 (the page's dataset.duel)
        showCast(c.a, [c.near[0] - off, c.near[1]]); showCast(c.b, [c.near[0] + off, c.near[1]]);
        return { c };
      },
      step(s, t) {
        const { a, b, near } = s.c;
        const push = s.t0 ? clamp((t - s.t0) / 4000, 0, 1) : 0;
        events.camera = { x: near[0], y: near[1] - 40, z: clamp(1.3 + 1.0 * push * (director.zoom / 1.85), 1.3, closest()) };
        if (!a.atMark || !b.atMark || !crowdReady(s, t)) return t - s.start < 45_000 ? 'wait' : 'end';
        if (!s.t0) { s.t0 = t; face(a, 1); face(b, -1); s.noon = evEl('banner noon', 'HIGH NOON', near[0], near[1] - personH(near[1]) * 2.2, 99999); }
        const e = t - s.t0;
        if (e > 1500 && !s.weed) { s.weed = evEl('weed', '🌾', near[0] - 260, near[1] + 10, Math.round(near[1]) + 8); s.weed.animate([{ transform: `translate(${near[0] - 260}px, ${near[1] + 10}px) rotate(0deg)` }, { transform: `translate(${near[0] + 260}px, ${near[1] + 10}px) rotate(720deg)` }], { duration: 3200, fill: 'forwards' }); }
        if (e > 5200 && !s.draw) { s.noon.remove(); s.draw = evEl('banner draw', 'DRAW!', near[0], near[1] - personH(near[1]) * 2.2, 99999); }
        if (e > 5200 + (s.delay ||= rnd(500, 1400)) && !s.bang) {
          s.draw.remove();
          const aWins = Math.random() < 0.5; s.win = aWins ? a : b; s.lose = aWins ? b : a;
          s.bang = evEl('banner bang', 'BANG!', s.win.x, s.win.y - personH(s.win.y) * 1.5, 99999);
          floatAt(s.win, '🔫', '#ffe27a');
        }
        if (s.bang) {
          const d = (e - 5200 - s.delay) / 1000;
          s.lose.pose = () => ({ tilt: Math.min(90, d * 260), bob: -Math.min(6, d * 10), sx: Math.cos(d * 14) });
          if (d > 3.5) return 'end';
        }
        return 'play';
      },
      end(s) { s.noon?.remove(); s.draw?.remove(); s.bang?.remove(); s.weed?.remove(); if (s.lose) s.lose.pose = null; showRelease(s.c.a); showRelease(s.c.b); },
    },
    // V3 (owner, 22 Dec 2026): DinkDonk's own Reeducate (3d-reeducate.js), in the club and at the beach. `who`: a chat name
    // from the panel; without one a random Yee wearer, or (run by hand) a chatter in a Yee costume
    reeducate: {
      automatic: false, small: true,
      cast(manual, who) {
        const all = showCandidates().filter((w) => isYeeName(w.emote?.name) && !w.reeducated);
        if (who) { const w = all.find((o) => o.nick.toLowerCase() === String(who).toLowerCase()); return w ? { w } : null; }
        if (all.length) return { w: all[Math.floor(Math.random() * all.length)] };
        if (!manual) return null;
        const w = fillRole(isYee, 'YEE', [], beachShows()?.center('sand') || [960, 640]);
        return w ? { w, extra: true } : null;
      },
      start(c) {
        if (beachShows()) beachShows().hold(c.w);
        else { freeSeat(c.w); if (c.w.group) leaveGroup(c.w); c.w.script = true; c.w.pause = 9999; c.w.path = []; c.w.tx = c.w.x; c.w.ty = c.w.y; startFollow(c.w, clamp(director.zoom * 1.35, 1.6, closest())); }
        c.w.reeducating = true;   // (what they type meanwhile shows in a bubble, their look waits, as in DinkDonk)
        const s = { c, step: 0, at: performance.now() };
        c.w.pose = () => reeduPose(performance.now() - s.at);
        return s;
      },
      step(s, t) {
        const w = s.c.w, e = t - s.at;
        if (walkers.get(w.key) !== w) return 'end';
        if (beachShows()) events.camera = { x: w.x, y: w.y - 66, z: clamp(director.zoom * 1.35, 1.6, closest()) };
        else if (director.follow?.w !== w) startFollow(w, clamp(director.zoom * 1.35, 1.6, closest()));
        const hh = emHOf(w) * (w.s || 1), k = Math.max(0.6, hh / 50), seat = w.riding ? seatHeight * (w.s || 1) * 0.9 : 0, mid = w.y - seat - hh * 0.55;
        if (s.step === 0 && e >= REEDU.arrive) { s.step = 1; reeduFx.rot(w.x, mid, k); for (const b of bubbles.filter((o) => o.w === w)) dropBubble(b); say(w, [{ t: 'text', v: 'oh no' }]); }
        if (s.step === 1 && e >= REEDU.burst) {
          s.step = 2;
          for (const b of bubbles.filter((o) => o.w === w)) dropBubble(b);   // (the "oh no" goes with the old emote)
          const to = PEPE_OF[w.emote?.name], name = SB.emotes.names.has(to) ? to : 'PEPE', top = w.y > 1080 ? 1080 : 0;
          w.reeducated = true;
          if (SB.emotes.names.has(name)) { w.costume = null; setEmote(w, { t: 'emote', name }); }
          const R = Math.max(...[[0, top], [1920, top], [0, top + 1080], [1920, top + 1080]].map(([x, y]) => Math.hypot(x - w.x, y - w.y))) + 60;
          reeduFx.burst(w.x, w.y - hh * 0.55, k, R);
        }
        if (s.step === 2 && e >= REEDU.win) { s.step = 3; reeduFx.win(w.x, w.y - hh - 34 * k, k); }
        return e >= REEDU.total ? 'end' : 'play';
      },
      end(s) { reeduFx.clear(); s.c.w.reeducating = false; s.c.w.pose = null; showRelease(s.c.w); if (director.follow?.w === s.c.w) endFollow(); },
    },
    // /die in DGG chat (owner, 30 and 31 Dec 2026: "something unique", "gone until they chat again"): the death DGG's own line tells of
    // (3d-die.js). Several at once go one after the other, the camera on the first. However it ends, they are gone.
    die: {
      automatic: false, small: true, ownCrowd: true,
      cast() {
        const now = performance.now(), here = new Set(showCandidates());
        const list = [...deaths.keys()].map((k) => walkers.get(k)).filter((w) => w && here.has(w) && now - (w.inAt || 0) > 4000).slice(0, 4);
        return list.length ? { list } : null;
      },
      start(c) {
        const beach = beachShows(), now = performance.now(), used = new Set();
        const s = { c, camera: director.on && !director.follow && !director.spot, moved: [], clearAt: 0, all: [] };
        for (const [i, w] of c.list.entries()) {
          deaths.delete(w.key);
          const o = { w, start: now + i * 700, d: null }, wet = w.wade > 0;   // (before the sand takes them out of the water)
          noGo.add(o.zone = { x: w.x, y: w.y, rx: 88, ry: 60, w });   // (before their place on the sand is given back: nobody else gets it)
          if (beach) beach.hold(w); else { cast(w, [w.x, w.y]); w.pause = 9999; w.path = []; }
          o.zone.x = w.x; o.zone.y = w.y;   // (off a stool: where they stand now)
          w.reeducating = w.sunsetName = w.headGrows = w.onTop = true;   // (their name shows, their look stays, the "/die" keeps its bubble)
          // told by DGG's line; one it doesn't know gets a death nobody else has right now
          o.kind = deathKind(w.dieLine, wet) || dieFx.kinds.filter((k) => !used.has(k) && k !== lastDeath).sort(() => Math.random() - 0.5)[0]; used.add(o.kind); lastDeath = o.kind;
          s.all.push(o);
        }
        return s;
      },
      step(s, t) {
        const first = s.all[0].w, z = clamp(director.zoom * 1.6, 2.6, 3.3);
        if (s.camera && walkers.get(first.key) === first) events.camera = { x: first.x, y: first.y - 62, z };
        if (t >= s.clearAt) { s.clearAt = t + 120; keepNoGo(s.moved); }
        if (!s.faint) { s.faint = true; bubbleFocus(s.all.map((o) => o.w)); }
        let busy = false;
        for (const o of s.all) {
          const w = o.w;
          if (o.over) continue;
          if (walkers.get(w.key) !== w) { o.d?.drop(); o.over = true; continue; }
          busy = true;
          if (!o.d) { if (t < o.start || !w.feet) continue; o.d = dieFx.create(w, o.kind, w.dieLine, w === first); o.d.at = t; for (const b of bubbles.filter((b) => b.w === w)) dropBubble(b); say(w, [{ t: 'text', v: '/die' }], true); }
          if (o.d.step(t)) { o.d.drop(); o.over = true; }
          else if (t - o.d.at > o.d.hit) {   // from then on names and people around go dim: the ghost and the stone read against anything
            s.dim ??= t; for (const p of walkers.values()) { const near = p !== w && p.sprite && Math.abs(p.x - w.x) < 150 && p.y > w.y - 230 && p.y < w.y + 90; if (near) p.sprite.material.color.multiplyScalar(1 - 0.55 * ease01((t - o.d.at - o.d.hit) / 500)); }
            E.labels.classList.add('qd-dim');
          }
          if (!o.over && t - o.d.at > o.d.hit && !o.quiet) { o.quiet = true; for (const b of bubbles.filter((b) => b.w === w)) dropBubble(b); }
        }
        return busy ? 'play' : 'end';
      },
      end(s) {
        bubbleFocus(null); E.labels.classList.remove('qd-dim'); for (const p of walkers.values()) p.sprite?.material?.color.setRGB(1, 1, 1);
        for (const o of s.all) { o.d?.drop(); noGo.delete(o.zone); dieGone(o.w); }
        for (const w of s.moved) if (w.beach?.show) showRelease(w);
      },
    },
    party: {
      automatic: true, small: false,
      cast() {
        const beach = beachShows();
        if (!beach) return { dancers: [...walkers.values()].filter((w) => isFree(w) && Math.random() < 0.45).slice(0, 18) };
        const center = beach.center('party'), candidates = beach.candidates();
        if (!candidates.length) return null;
        const n = Math.min(12, candidates.length), dancers = [], marks = [];
        for (let i = 0; i < n; i++) {
          const angle = 2 * Math.PI * i / n;
          const mark = beach.point(i === 0 ? [center[0] + 128, center[1]] :   // (Sol M37) the east mark clears the boombox
            [center[0] + 175 * Math.cos(angle), center[1] + 79 * Math.sin(angle)]);
          candidates.sort((a, b) => distanceTo(a, mark) - distanceTo(b, mark));
          marks.push(mark); dancers.push(candidates.shift());
        }
        return { center, dancers, marks };
      },
      start(c) {
        if (c.center) {
          beachShows().beginParty(c.marks);   // (Sol M37) the boombox dancers make room
          c.dancers.forEach((w, i) => {
            w.partyDance = true;
            w.move = ['bounce', 'sway', 'spin', 'jump', 'shuffle'][i % 5];
            showCast(w, c.marks[i]);
          });
          const caption = beachCaption([c.center[0], c.center[1] - 158], tx('party1', 'DANCE PARTY'), tx('beachParty2', 'THE BONFIRE BEAT'));
          window.dispatchEvent(new CustomEvent('club-moment', { detail: { kind: 'party' } }));
          // (owner, 12 Dec 2026: "remove the music for the beach dance party ... we don't serve music. That's up to the
          // streamer"): the party never plays sound; the panel switch is gone
          return { c, caption, music: null };
        }
        floorFlash = performance.now() + 20_000;
        screenNote({ big: tx('party1', 'DANCE PARTY'), small: tx('party2', 'THE SHEEP DROPS THE BEAT'), ms: 20_000, cls: 'live' });
        for (const w of c.dancers) { const p = dancePoint(); if (p) { w.partyDance = true; cast(w, p); } }
        window.dispatchEvent(new CustomEvent('club-moment', { detail: { kind: 'party' } }));
        return { c };
      },
      step(s, t) {
        if (s.c.center) {
          const [x, y] = s.c.center;
          events.camera = { x, y: y - 64, z: clamp(director.zoom * 0.72, 1.4, 2.15) };
          s.music?.step(t);
          if (t - s.start > 7500) s.caption.remove();
          return t - s.start > 22_000 ? 'end' : 'play';
        }
        const d = scene.dancefloor?.corners;
        if (d) events.camera = { x: d.reduce((a, p) => a + p[0], 0) / 4, y: d.reduce((a, p) => a + p[1], 0) / 4 - 40, z: clamp(1 + 0.6 * Math.min(1, (t - s.start) / 4000) * (director.zoom / 1.85), 1, 2.2) };
        for (const w of s.c.dancers) if (w.atMark && !w.move) w.move = ['bounce', 'sway', 'spin', 'jump', 'shuffle'][Math.floor(Math.random() * 5)];
        if (!s.lc || t - s.lc > 3000) { s.lc = t; cheer('__party'); }
        return t - s.start > 22_000 ? 'end' : 'play';
      },
      end(s) {
        s.caption?.remove(); s.music?.stop();
        for (const w of s.c.dancers) { w.partyDance = false; showRelease(w); }
        if (s.c.center) window.Beach.show.endParty();   // (Sol M37) the boombox dancers come back
      },
    },
    limbo: {
      automatic: true, small: true,
      cast(manual) {
        const L = art.limbo;
        const beach = beachShows();
        if (beach) {   // M44: on the sand (the pack's limbo set, club/beach-shows.js)
          if (!L || !art.motion?.some((a) => a.group === 'event.limbo')) return null;
          const under = beach.center('limbo');
          const translate = (p) => beach.point([under[0] + p[0] - L.under[0], under[1] + p[1] - L.under[1]]);
          const from = translate(L.from), to = translate(L.to);
          const w = beach.candidates().filter(w => !w.riding).sort((a, b) => distanceTo(a, from) - distanceTo(b, from))[0];
          return w ? { w, marks: { under, from, to } } : null;
        }
        if (!L || !life()?.hasLimbo?.()) return null;
        const canLean = w => isFree(w) && !w.riding;
        let ws = [...walkers.values()].filter((w) => canLean(w) && (onDance(w.x, w.y) || isDancer(w)));
        if (!ws.length && manual) ws = [...walkers.values()].filter(canLean);
        if (!ws.length) return null;
        ws.sort((a, b) => Math.hypot(a.x - L.from[0], a.y - L.from[1]) - Math.hypot(b.x - L.from[0], b.y - L.from[1]));
        return { w: ws[0] };
      },
      start(c) {
        if (c.marks) {
          window.Beach.show.beginLimbo(c.w, c.marks);
          showCast(c.w, c.marks.from);
          const p = c.marks.under;
          const pieces = window.BeachShowArt ? window.BeachShowArt.limbo(art, p, E.evLayer) : [];
          // F1: the sand contact layer is first and never occludes a participant.
          if (art.motion[0]?.id === 'limbo-shadow' && pieces.length) pieces[0].className = 'limbo-shadow';
          const caption = beachCaption([p[0], p[1] - 132], tx('limbo1', 'LIMBO!'), tx('limbo2', 'HOW LOW CAN YOU GO?'));
          return { c, phase: 0, pieces, caption };
        }
        const L = art.limbo; life()?.setLimbo?.(true);
        limboOn = true; limboWho = c.w;
        c.w.partyDance = true; cast(c.w, L.from);
        for (const o of walkers.values()) {
          if (o === c.w) continue;
          const pts = [[o.x, o.y], ...(o.path || []), [o.tx, o.ty]];
          let cross = poleDist([o.x, o.y]) < 14 || poleDist([o.tx, o.ty]) < 14;
          for (let i = 0; i < pts.length - 1 && !cross; i++) cross = crossesPole(pts[i], pts[i + 1]);
          if (!cross) continue;
          if (poleDist([o.x, o.y]) < 14) { [o.tx, o.ty] = offPole([o.x, o.y], [o.x, o.y]); o.path = []; o.pause = 0; continue; }
          go(o, [o.tx, o.ty]);
        }
        screenNote({ big: tx('limbo1', 'LIMBO!'), small: tx('limbo2', 'HOW LOW CAN YOU GO?'), ms: 14_000, cls: 'live' });
        return { c, phase: 0 };
      },
      step(s, t) {
        const w = s.c.w, L = s.c.marks || art.limbo, e = t - s.start;
        events.camera = { x: L.under[0], y: L.under[1] - 40, z: clamp(director.zoom * 1.25, 1.6, closest()) };
        if (walkers.get(w.key) !== w) return 'end';
        if (s.c.marks && s.phase === 0 && e > 45_000) return 'end';
        if (s.phase === 0 && (w.atMark || (!s.c.marks && e > 9000)) && (!s.c.marks || window.Beach.show.limboReady())) {
          s.phase = 1; s.tp = t;
          for (const o of walkers.values()) if (o !== w && !o.jan && Math.hypot(o.x - w.x, o.y - w.y) < personH(w.y) * 6) face(o, w.x - o.x);
        } else if (s.phase === 1 && t - s.tp > 1800) {
          s.phase = 2; s.tp = t; w.atMark = false; w.pause = 0; w.slow = 0.16;
          if (s.c.marks) window.Beach.show.move(w, L.under, w.slow); else go(w, L.under);
          s.dir = Math.sign(L.under[0] - w.x) || 1;
          // U2: one continuous lean across all three phases, measured at
          // the pole. The phase timer resets at the hold and on departure.
          w.pose = () => {
            const distance = Math.hypot(w.x - L.under[0], w.y - L.under[1]);
            const u = clamp((19 - distance) / 15, 0, 1);
            const k = u * u * (3 - 2 * u);
            return { tilt: -s.dir * 48 * k, bob: -4 * k };
          };
        } else if (s.phase === 2 && (w.atMark || t - s.tp > 9000)) {
          s.phase = 3; s.tp = t; w.atMark = true; w.pause = 9999;
        } else if (s.phase === 3 && t - s.tp > 1600) {
          s.phase = 4; s.tp = t; w.atMark = false; w.pause = 0; w.slow = 0.22;
          if (s.c.marks) window.Beach.show.move(w, L.to, w.slow); else go(w, L.to);
        } else if (s.phase === 4 && (w.atMark || t - s.tp > 9000)) {
          s.phase = 5; s.t3 = t; w.pose = null; w.slow = 0; w.cheerUntil = t + 2500; floatAt(w, '🎉', '#ffe9a8');
          if (s.c.marks) {
            s.caption.remove();
            s.caption = beachCaption([L.under[0], L.under[1] - 132], `${String(w.nick).toUpperCase().slice(0, 16)} MADE IT!`, tx('beachLimboChamp2', 'LIMBO CHAMPION OF THE BEACH'));
          }
          screenNote({ big: `${String(w.nick).toUpperCase().slice(0, 16)} MADE IT!`, small: tx('limboChamp2', 'LIMBO CHAMPION OF THE CLUB'), ms: 9000, cls: 'live' });
          cheer('__limbo');
        }
        return s.phase === 5 && t - s.t3 > 4500 ? 'end' : 'play';
      },
      end(s) {
        if (s.c.marks) window.Beach.show.endLimbo();
        s.caption?.remove(); s.pieces?.forEach((p) => p.remove());
        if (!s.c.marks) life()?.setLimbo?.(false);
        limboOn = false; limboWho = null;
        const w = s.c.w; w.pose = null; w.slow = 0; w.partyDance = false; showRelease(w);
      },
    },
    vice: {
      automatic: false, small: true,
      cast(manual, who) {
        const line = who?.line || null;
        if (beachShows()) return { tower: beachShows().tower(), line };   // M44: the lifeguard on the tower welcomes the beach
        return art.sheep ? { a: art.sheep, line } : null;
      },
      start(c) {
        const a = c.a, t = performance.now();
        const feet = c.tower || [a.x + a.w / 2, a.y + a.h * 0.95];
        const head = c.tower ? [feet[0], feet[1] - (document.querySelector('.beach-lifeguard > :first-child')?.offsetHeight || 56)] : [a.x + a.w / 2, a.y + a.h * 0.12];
        if (!c.tower) life()?.want?.('sheep', 'hype', 8500);
        floorFlash = t + 3000;
        // (owner, 13 Dec 2026: "It shouldn't have the spotlights") no spotlight; F1: no speech card. (owner, 13 Dec 2026:
        // "Repeat Mouton's msg") the sheep, or the lifeguard at the beach, says MrMouton's line in a normal chat bubble over its
        // head, in the stage layer so it stays on the speaker while the camera moves in
        let light = null;
        if (c.line) {
          light = evEl('vicesay', '', head[0], head[1] - 6, 96000);
          light.style.transform = `translate(${head[0].toFixed(1)}px, ${(head[1] - 6).toFixed(1)}px) translate(-50%, -100%)`;
          const b = document.createElement('div'); b.className = 'bub d'; b.style.position = 'relative'; b.style.setProperty('--nc', '#ffd27a');
          const bn = document.createElement('div'); bn.className = 'bn'; bn.style.color = '#ffd27a'; bn.textContent = c.tower ? 'Lifeguard' : 'DJ Sheep';
          const bt = document.createElement('div'); bt.className = 'bt'; renderTokens(bt, c.line, 24, 120);
          b.append(bn, bt); light.append(b);
          light.animate([{ opacity: 0 }, { opacity: 1, offset: 0.05 }, { opacity: 1, offset: 0.92 }, { opacity: 0 }], { duration: 8500, fill: 'forwards' });
        }
        let n = 0;
        for (const o of walkers.values()) {
          if (o.jan || Math.hypot(o.x - feet[0], o.y - feet[1]) > personH(feet[1]) * 8) continue;
          face(o, feet[0] - o.x); o.cheerUntil = t + rnd(2500, 4000);
          if (n++ < 8) {
            const symbol = (c.tower ? ['☀', '🌊', '🙌'] : ['♪', '🎧', '🙌'])[n % 3];
            setTimeout(() => events.running?.s.c === c && walkers.get(o.key) === o && floatAt(o, symbol, '#ffd27a'), 600 + n * 180);
          }
        }
        window.dispatchEvent(new CustomEvent('club-moment', { detail: { kind: 'welcome' } }));
        return { c, head, light };
      },
      step(s, t) {
        events.camera = { x: s.head[0], y: s.head[1] + 40, z: clamp(director.zoom * 1.1, 1.4, closest()) };
        // (the bubble keeps a chat bubble's size on screen while the stage layer zooms in)
        if (s.light) { const z = E.zoomOf?.() || 1; s.light.style.transform = `translate(${s.head[0].toFixed(1)}px, ${(s.head[1] - 6).toFixed(1)}px) scale(${(1 / z).toFixed(4)}) translate(-50%, -100%)`; }
        return t - s.start > 8500 ? 'end' : 'play';
      },
      end(s) { s.light?.remove(); },
    },
    leader: {
      automatic: false, small: false,
      cast(manual, who) {
        if (who && !who.performerTitle) {
          if (!beachShows()) return { w: who, title: who.title };
          const w = walkers.get(who.key);
          if (!w) return null;
          return { w, title: who.title };
        }
        if (!manual) return null;
        const title = 'DEAR LEADER', name = 'Destiny';   // (owner, 13 Dec 2026: the name box says Destiny, the title goes under it)
        const w = makeWalker(`p:${name.toLowerCase()}:${(SHOWS.leader.n = (SHOWS.leader.n || 0) + 1)}`, 'd', name, '#ffd27a');
        const dr = (scene.doors || [])[1]; if (dr) { [w.x, w.y] = dr.cross; w.tx = w.x; w.ty = w.y; w.path = []; w.hold = 0.45; }
        walkers.set(w.key, w); w.last = Date.now() - 600_000; w.performer = true;
        gildLeader(w, true);
        return { w, title };
      },
      start(c) {
        const w = c.w, door = (scene.doors || [])[1] || (scene.doors || [])[0];
        gildLeader(w, true);
        const beach = beachShows();
        if (beach) {   // M44: down the park ladder onto the sand
          const route = beach.entry(), [first, ...via] = route;
          const at = beach.center('leader');
          beach.hold(w);
          w.hold = 0; w.x = first[0]; w.y = first[1];
          beach.move(w, at, 1.4, via);
          const caption = beachCaption(first, c.title, tx('leaderArrive2', 'HAS ARRIVED · ALL RISE'));
          return { c, at, caption, beach: true };
        }
        const at = door ? [door.cross[0], door.cross[1] + personH(door.cross[1]) * 1.2] : [w.x, w.y];
        if (onFloor(...at)) cast(w, at); else { w.script = true; w.pause = 9999; }
        screenNote({ big: c.title, small: c.title === 'DEAR LEADER' ? tx('leaderArrive2', 'HAS ARRIVED · ALL RISE') : tx('viceArrive2', 'HAS ARRIVED · ALL HAIL'), ms: 16_000, cls: 'live' });
        return { c, at };
      },
      step(s, t) {
        const w = s.c.w, e = t - s.start;
        gildLeader(w, true);
        events.camera = { x: w.x, y: w.y - 50, z: clamp(director.zoom * 1.1, 1.4, closest()) };
        if (s.caption) s.caption.style.transform = `translate(${w.x}px, ${w.y - 140}px) translate(-50%, -50%)`;
        // (owner, 12 Dec 2026: Dear Leader's arrival "shouldn't have like a spotlight shining from above")
        if (!s.light && s.c.title !== 'DEAR LEADER') s.light = evEl('vicelight', '<b></b>', w.x, w.y, Math.round(w.y) - 1);
        if (s.light) s.light.style.transform = `translate(${w.x.toFixed(1)}px, ${w.y.toFixed(1)}px) translate(-50%, -88%)`;
        if (!s.hailed && (w.atMark || (!s.beach && e > 6000))) {
          s.hailed = t;
          let n = 0;
          for (const o of walkers.values()) {
            if (o === w || o.jan || Math.hypot(o.x - w.x, o.y - w.y) > personH(w.y) * 7) continue;
            face(o, w.x - o.x);
            if (n++ < 10) setTimeout(() => events.running?.s === s && walkers.get(o.key) === o && floatAt(o, '👑', '#ffd27a'), 200 + n * 160);
          }
          floatAt(w, '👑', '#ffd27a');
        }
        return (s.beach ? ((s.hailed && t - s.hailed > 4800) || e > 45_000) : e > 12_000) ? 'end' : 'play';
      },
      end(s) {
        s.light?.remove(); s.caption?.remove();
        const w = s.c.w;
        if (s.beach && w.performer) removeWalker(w);
        else if (w.performer) { w.leaving = true; w.script = false; w.pause = 0; go(w, entryPoint()); }
        else { gildLeader(w, false); if (isLeader(w)) w.gold = true; showRelease(w); }   // Z2: his own emote back, the gold stays
      },
    },
  };
  // OPUS-Q1 (11 Dec 2026): the Quickdraw chat vote (club/3d-quickdraw.js) replaces the show above when the page made it
  if (E.quickdraw) SHOWS.quickdraw = E.quickdraw.attach({ seatHeight, seatOffset, walkers, events, director, cam, get WIDE_Z() { return WIDE_Z; }, k: E.k, go, cast, release,
    showCast, showRelease, fillRole, wear, unwear, face, floatAt, personH, onFloor, onDance, randPoint, nearestClear, inClubFloor, freeSeat, atDoor,
    isDancer, beachShows, evEl, showCandidates, cheer, noGo });
  // the titles under the Dear Leader's name box (owner, 22 Dec 2026: several, rotating). Kim Jong Il's real honorifics (Wikipedia,
  // "List of Kim Jong Il's titles") and the DSA script's own line for him, two lines at a time, a random pair to start with
  const LEADER_TITLES = [
    ['Invincible and Triumphant General', 'Guiding Star of the 21st Century'],
    ['Supreme Commander of the Daliban', 'Eternal Guiding Light of the People\u2019s Chat'],
    ['Glorious General, Who Descended from Heaven', 'Bright Sun of the 21st Century'],
    ['Ever-Victorious, Iron-Willed Commander', 'Shining Star of Paektu Mountain'],
    ['Great Man, Who Is a Man of Deeds', 'Mastermind of the Revolution'],
    ['Leader of the Party and the People', 'The Great Sun of Life'],
    ['Leader of the Revolutionary Armed Forces', 'Great Sun of the Nation'],
    ['Supreme Leader of the Nation', 'World Leader of the 21st Century'],
  ];
  const TITLE_MS = 20_000, TITLE_FADE = 350;
  // each frame while his name box shows: the next title when it is time, and the red glow's pulse (the DSA script's 2.1 s aura).
  // The strong glow is a copy of the name on its own layer and only its opacity changes, so nothing is painted again
  function stepLeaderTag(w, t) {
    const sub = w.leadSub;
    if (t - w.leadAt > TITLE_MS) { w.leadAt = t; w.leadIx = (w.leadIx + 1) % LEADER_TITLES.length; w.leadSwap = t + TITLE_FADE; sub.style.opacity = '0'; }
    if (w.leadSwap && t >= w.leadSwap) { w.leadSwap = 0; sub.textContent = LEADER_TITLES[w.leadIx].join('\n'); sub.style.opacity = ''; }
    const k = (0.5 - 0.5 * Math.cos(t / 2100 * Math.PI * 2)).toFixed(2);
    if (w.leadK !== k) { w.leadK = k; w.leadGlow.style.opacity = k; }
  }
  // the Dear Leader is the golden WEOW: 3D: the cutout's face turns gold, with a gold halo and the aura behind it
  function gildLeader(w, on) {
    if (!w || w.removed) return;
    if (on) {
      if (!('leaderWas' in w)) w.leaderWas = w.emote;
      if (w.emote?.t !== 'emote' || w.emote.name !== 'WEOW') setEmote(w, { t: 'emote', name: 'WEOW' });
      w.gold = true;
      return;
    }
    w.gold = false;
    if (!('leaderWas' in w)) return;
    const back = lastEmote.get(w.key) || w.leaderWas;
    delete w.leaderWas;
    if (back) setEmote(w, back);
  }
  const vipSeen = new Map();
  function vipArrival(w, nick, tokens) {
    const n = nick.toLowerCase(), kind = n === 'mrmouton' ? 'vice' : n === 'destiny' ? 'leader' : null;
    if (!kind || Date.now() - (vipSeen.get(n) || 0) < 30 * 60_000) return;
    vipSeen.set(n, Date.now());
    if (kind === 'leader') w.title = 'DEAR LEADER';
    // (owner, 13 Dec 2026: "Repeat Mouton's msg") the DJ sheep / lifeguard repeats the line that started the welcome
    events.request(kind, kind === 'leader' ? w : { line: tokens?.length ? tokens : null });
  }
  events.request = (kind, who) => { if (SHOWS[kind]) { events.queue = { kind, who, at: performance.now() }; events.status = `${showName(kind)}: waiting`; } };
  addEventListener('visibilitychange', () => { if (!document.hidden && events.queue) events.queue.at = performance.now(); });
  events.interrupt = (why) => { if (events.running) endShow(`interrupted (${why})`); picks.interrupt(why); };
  function endShow(why) {
    const r = events.running;
    if (!r) return;
    try { r.show.end(r.s, why); } catch (e) { console.warn('event end', e); } // Q5A: PepoTurtle exits on foot only after a full show
    for (const w of r.s.audience || []) showRelease(w);
    events.running = null; events.camera = null; events.last = r.kind;
    events.status = `${r.name || EVENT_NAMES[r.kind]}: ${why}`;
    (events.log ||= []).push(`${new Date().toTimeString().slice(0, 8)} ${events.status} (${((performance.now() - r.s.start) / 1000).toFixed(0)} s)`); if (events.log.length > 12) events.log.shift();
    director.next = Math.max(director.next, performance.now() + 20_000);
  }
  function startShow(kind, manual, who) {
    const show = SHOWS[kind];
    const c = show.cast(manual, who);
    if (!c) return false;
    if (manual || !director.follow?.hold) director.follow = null;   // Z4: a timed show leaves a held follow alone
    if (manual || !director.spot?.hold) director.spot = null;   // Z1: a timed show leaves a held zoom-in alone
    if (beachShows()) director.turnAt = 0;   // pick a fresh automatic turn after this show
    const s = show.start(c);
    if (beachShows()) {   // M44: an audience gathers on the sand
      const center = c.near || c.marks?.under || (kind === 'leader' ? s.at : null);
      if (center && !s.ownCrowd && !show.ownCrowd) { s.audience = gatherBeach(center); s.audienceCenter = center; }
    }
    s.start = performance.now();
    events.running = { kind, show, s, ownsCamera: true, name: showName(kind) };
    events.status = `${events.running.name}: playing`;
    return true;
  }
  function stepEvents(t) {
    dieFx.step(t);   // (the gravestones outlive their show)
    if (window.Beach?.active && !beachShows()) { events.interrupt('scene change'); return; }   // M44
    const r = events.running;
    if (r) {
      if (r.s.audience) {   // M44: the beach audience turns to the show
        const [cx] = r.s.audienceCenter;
        for (const w of r.s.audience) if (w.atMark && w.showFacing !== r.s) { face(w, cx - w.x); w.showFacing = r.s; }
      }
      let st;
      try { st = r.show.step(r.s, t); } catch (e) { console.warn('event', e); report('event:' + r.kind, e); endShow(`failed (${String(e.message || e).slice(0, 80)})`); return; }
      if (st === 'end') endShow('finished');
      return;
    }
    const busy = picks.busy(); // U2: hold new shows until the yacht clears the frame
    if (busy) {
      if (events.queue) { events.queue.at = t; events.status = showName(events.queue.kind) + ': waiting (' + busy + ')'; }
      return;
    }
    const qd = events.queue;
    if (qd) {
      if (startShow(qd.kind, true, qd.who)) events.queue = null;
      else if (t - qd.at > 90_000) { events.queue = null; events.status = `${showName(qd.kind)}: unavailable`; }
      return;
    }
    if (deaths.size && stepDeaths(t)) return;
    if (!events.enabled || director.follow || director.spot) return;
    if (t > events.nextBig) { events.nextBig = t + rnd(720, 1200) * 1000; if (startShow('party', false)) return; }
    if (t > events.nextSmall) {
      const kinds = Object.keys(SHOWS).filter((k) => SHOWS[k].automatic && SHOWS[k].small && k !== events.last).sort(() => Math.random() - 0.5);
      for (const k of kinds) if (startShow(k, false)) { events.nextSmall = t + rnd(180, 360) * 1000; return; }
      events.nextSmall = t + 3000;
    }
  }

  // ---------- crowd moments: emote combos and support ----------
  const emoteHits = new Map(), cheered = new Map();
  function noteEmotes(key, tokens, live = true) { // L1
    const now = Date.now();
    for (const n of new Set((tokens || []).filter((t) => t.t === 'emote' || t.t === 'img').map((t) => t.name))) {
      let m = emoteHits.get(n);
      if (!m) emoteHits.set(n, (m = new Map()));
      m.set(key, now);
      for (const [k, at] of m) if (now - at > 10_000) m.delete(k);
      if (m.size >= 4 && now - (cheered.get(n) || 0) > 30_000) { cheered.set(n, now); cheer(n, live); } // L1
    }
    if (emoteHits.size > 400) for (const [n, m] of emoteHits) if (![...m.values()].some((at) => now - at < 10_000)) emoteHits.delete(n);
    if (cheered.size > 200) for (const [n, at] of cheered) if (now - at > 30_000) cheered.delete(n);
    picks.line(key); // Q5A: both feeds, including mod messages, count toward spikes and bursts
  }
  let floorFlash = 0;
  function cheer(name, combo = false) { // L1
    const t = performance.now();
    reactions.cheer(t, combo); // L1
    for (const w of walkers.values()) if (!w.jan && (w.emote?.name === name || onDance(w.x, w.y) || Math.random() < 0.3)) w.cheerUntil = t + rnd(2400, 3400);
    floorFlash = t + 2500;
    picks.combo(name); // Q5A
    window.dispatchEvent(new CustomEvent('club-moment', { detail: { kind: 'combo', name } }));
  }
  // pixel confetti: 2x2 art pixels, the club's neon colours, falling and fluttering (over the picture, as the page)
  const confetti = [];
  let confCv = null, confG = null;
  // V3: one beach thank-you at a time (two subs close together printed over each other); shorter while others wait
  const thanks = []; let thanksOn = false;
  function nextThanks() {
    const next = window.Beach?.active && thanks.shift();
    thanksOn = !!next;
    if (!next) { thanks.length = 0; return; }
    const z = cam.z || 1, el = evEl('thanks', '', cam.x, cam.y - 300 / z, 99999);
    el.textContent = next[0];
    const sm = document.createElement('small'); sm.textContent = next[1]; el.append(sm);
    el.style.transform += ` scale(${(1 / z).toFixed(3)})`;
    el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: thanks.length ? 4000 : 8000, fill: 'forwards' }).onfinish = () => { el.remove(); nextThanks(); };
  }
  function celebrate(kind, nick, n = 1, src = 'd', kicks = 0) {
    if ((kind === 'GIFTSUB' || kind === 'MASSGIFT') && ctl.vipBottle !== false) life()?.vip?.();
    if (!confCv) {
      confCv = document.createElement('canvas'); confCv.width = 960; confCv.height = 540;
      Object.assign(confCv.style, { position: 'absolute', left: '0', top: '0', width: '1920px', height: '1080px', pointerEvents: 'none', imageRendering: 'pixelated' });
      E.evLayer.parentNode.insertBefore(confCv, E.evLayer); confG = confCv.getContext('2d');   // over the names, under the event art (club page z 90000 / 95000)
    }
    const COLS = ['#ff3fc8', '#33e1ff', '#b45cff', '#ffe36b', '#3dff8a', '#ffffff'];
    const count = Math.min(420, 140 + n * 40);
    for (let i = 0; i < count; i++) confetti.push({ x: rnd(0, 960), y: rnd(-160, -4), vx: rnd(-12, 12), vy: rnd(45, 90), ph: rnd(0, 6.3), c: COLS[i % COLS.length], wide: Math.random() < 0.5 });
    const t = performance.now();
    for (const w of walkers.values()) if (!w.jan && Math.random() < 0.6) w.cheerUntil = t + rnd(2600, 3800);
    floorFlash = t + 3500;
    reactions.cheer(t, false); // L1: give the shared support cheer priority
    const what = kind === 'GIFTSUB' || kind === 'MASSGIFT' ? (n > 1 ? `GIFTED ${n} SUBS` : 'GIFTED A SUB') : kind === 'DONATION' ? 'DONATED' : kind === 'KICKS' ? (kicks ? `GIFTED ${kicks} KICK${kicks > 1 ? 'S' : ''}` : 'SENT KICKS') : 'SUBSCRIBED';
    const where = src === 'k' ? 'KICK' : 'DGG';
    const small = kind === 'KICKS' ? what : what === 'SUBSCRIBED' ? `SUBSCRIBED ${src === 'k' ? 'ON' : 'TO'} ${where}` : `${what} ON ${where}`;
    screenNote({ big: `THANK YOU ${String(nick).toUpperCase().slice(0, 18)}!`, small, ms: 12_000, cls: 'live' });
    if (window.Beach?.active) {   // M44: the club's screen is off camera at the beach: the thank-you shows over the sand
      thanks.push([`THANK YOU ${String(nick).toUpperCase().slice(0, 18)}!`, small]);
      if (thanks.length > 6) thanks.shift();
      if (!thanksOn) nextThanks();
    }
    window.dispatchEvent(new CustomEvent('club-moment', { detail: { kind: 'support', nick } }));
  }
  function stepConfetti(dt, t) {
    if (!confG || (!confetti.length && !confCv.dirty)) return;
    confG.clearRect(0, 0, 960, 540);
    confCv.dirty = confetti.length > 0;
    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      p.x += (p.vx + Math.sin(t / 300 + p.ph) * 14) * dt; p.y += p.vy * dt;
      if (p.y > 545) { confetti.splice(i, 1); continue; }
      confG.fillStyle = p.c;
      const flip = Math.sin(t / 120 + p.ph) > 0;
      confG.fillRect(Math.round(p.x), Math.round(p.y), flip ? 3 : 2, flip ? 2 : 3);
    }
  }
  // one place for a real event and the panel's test: the celebration, the bigger chatter and the gifter's close-up
  // (owner, 30 Dec 2026: "1 kick gets them spotlighted, which is just 1 penny") KICKs below the panel's number (100 = $1) only
  // get a line over the chatter; they add up for 10 minutes, and reaching the number counts as one gift of the sum
  const smallKicks = new Map(), kicksMin = () => ctl.supKicks ?? 500;
  function kicksCount(src, d) {
    const key = `${src}:${String(d.nick).toLowerCase()}`, now = Date.now(), o = smallKicks.get(key);
    const kicks = (Number(d.kicks) || 0) + (o && now - o.at < 600_000 ? o.kicks : 0);
    if (kicks >= kicksMin()) { smallKicks.delete(key); return { ...d, kicks, gift: kicks === d.kicks ? d.gift : '' }; }
    if (smallKicks.size > 500) smallKicks.clear();
    smallKicks.set(key, { kicks, at: now });
    const w = walkers.get(key);
    if (w && !w.leaving) { w.last = now; floatAt(w, `${d.kicks || ''} KICK${d.kicks === 1 ? '' : 's'}`.trim(), '#53fc18'); w.cheerUntil = performance.now() + 1200; }
    return null;
  }
  function onSupport(src, d, test = false) {
    if (d.kind === 'KICKS') {
      const big = ctl.supporters !== false && supOf(`${src}:${String(d.nick).toLowerCase()}`);
      if (!big) { d = kicksCount(src, d); if (!d) return; }
      else if ((Number(d.kicks) || 0) < kicksMin()) {   // already big: size and time at once (0: a penny must not buy a minute), the thank-you when the sum gets there
        const w = addSupport(src, d.nick, supportUnits(d, src), null, test, gaveOf(d, src), 0), sum = kicksCount(src, d);
        if (sum) { celebrate('KICKS', d.nick, 1, src, sum.kicks); if (sum.kicks >= (ctl.giftZoomKicks || 500)) giftZoom(w, gaveOf(sum, src)); }
        return;
      }
    }
    const gift = d.kind === 'GIFTSUB' || d.kind === 'MASSGIFT', n = src === 'd' && d.kind !== 'MASSGIFT' ? 1 : Math.max(1, Number(d.n) || 1);
    const units = supportUnits(d, src);
    celebrate(d.kind, d.nick, n, src, d.kicks);
    const gave = gaveOf(d, src), w = addSupport(src, d.nick, units, null, test, gave) || walkers.get(`${src}:${String(d.nick).toLowerCase()}`);
    if (gift || (d.kind === 'KICKS' && d.kicks >= (ctl.giftZoomKicks || 500))) giftZoom(w, gave);
  }
  // the server's list of the last hours' Kick supporters, on connecting: whoever this page doesn't know yet walks in at
  // their size, without confetti or a close-up. A gift this page already counted isn't added again (the larger of the two).
  function recallSupport({ now, list }) {
    if (ctl.supporters === false || !Array.isArray(list)) return;
    const by = new Map(), per = (ctl.supSecs || 600) * 1000, skew = Date.now() - now;
    const run = new Map();   // small KICKs add up as they did live (kicksCount)
    for (const s of [...list].sort((a, b) => a.at - b.at)) {
      const key = `${s.src}:${s.nick.toLowerCase()}`, at = s.at + skew, o = by.get(key), on = o && o.until > at;
      let g = s;
      if (s.kind === 'KICKS' && !on) {
        const r = run.get(key), kicks = (Number(s.kicks) || 0) + (r && at - r.at < 600_000 ? r.kicks : 0);
        if (kicks < kicksMin()) { run.set(key, { kicks, at }); continue; }
        run.delete(key); g = { ...s, kicks, gift: kicks === s.kicks ? s.gift : '' };
      }
      const units = supportUnits(g, s.src);
      if (units > 0) by.set(key, { gave: addGave(on ? o.gave : null, gaveOf(g, s.src)), nick: s.nick, src: s.src, units: (on ? o.units : 0) + units, until: Math.min(at + 4 * 3600_000, Math.max(o?.until || 0, at) + Math.max(units * per, g.kind === 'KICKS' && g.kicks < kicksMin() ? 0 : Math.min(per, 60_000))) });
    }
    for (const [key, s] of by) {
      const old = supOf(key);
      if (s.until <= Date.now()) continue;
      sups.set(key, { gave: old?.gave && old.units > s.units ? old.gave : s.gave, units: Math.max(old?.units || 0, Math.round(s.units * 100) / 100), until: Math.max(old?.until || 0, s.until) });
      let w = walkers.get(key);
      if (!w) { w = makeWalker(key, s.src, s.nick, SB.nickColor(s.nick)); walkers.set(key, w); setEmote(w, emoteFor(w, [])); }
      if (!w.leaving) applySup(w);
    }
    saveSups(); retire();
  }
  SB.on('support', (d) => onSupport('d', d));
  if (q.get('dgg') !== '0') SB.on('death', onDeath);
  SB.on('combo', (c) => { if (c.count >= 4 && Date.now() - (cheered.get(c.emote) || 0) > 30_000) { cheered.set(c.emote, Date.now()); cheer(c.emote, true); } }); // L1

  // ---------- chat (both crowds) ----------
  const EVERYONE = q.get('everyone') === '1';
  function onChat(src, nick, color, text, tokens, panelAdd = false, meta = {}) {
    if (!nick) return;
    counts[src]++;
    const qv = E.quickdraw?.vote(src, nick, text, tokens, panelAdd, meta);   // OPUS-Q1: the vote; quiet = only votes (no bubble during it)
    const key = `${src}:${nick.toLowerCase()}`;
    noteEmotes(key, tokens, !panelAdd && !meta.bot); // L1 (review: bot lines don't count toward combos)
    // a running show that listens to chat (30 Dec 2026): Kiss Cam's kisses, the dance battle's votes
    if (!meta.bot) try { events.running?.show.chat?.(events.running.s, { key, src, nick, text, tokens }); } catch (e) { console.warn('event chat', e); }
    rememberEmote(key, tokens);
    let w = walkers.get(key);
    if (w?.jan && !w.leaving) { w.auto = false; w.until = 0; w.lastMsg = w.last = Date.now(); if (!text.startsWith('!') && !qv?.quiet) { queueLine(w, tokens); if (!meta.bot) heard(w); } return; }
    if (w?.jan) { removeWalker(w); w = null; }
    if (w?.leaving) { w.leaving = false; w.pause = 0; go(w, newTarget(w)); }
    if (!w && !panelAdd && !EVERYONE && ctl.whoWalks === 'tag' && ctl.whoTag && !new RegExp('(^|[^A-Za-z0-9_])@?' + ctl.whoTag + '(?![A-Za-z0-9_])', 'i').test(text)) return;
    if (!w) { w = makeWalker(key, src, nick, color); walkers.set(key, w); retire(); directorArrival(w); applySup(w); }
    if (!panelAdd) nameLook(w, color);
    vipArrival(w, nick, tokens);
    w.last = Date.now();
    dressFromChat(w, tokens); // U1: chat and votes still go through during shows
    if (!panelAdd && !meta.bot) reactions.chat(w, text); // L1: before the name-call walk
    if (text.startsWith('!')) return;
    if (!qv?.quiet) { queueLine(w, tokens); if (!meta.bot) heard(w); }
    picks.chat(w, text, tokens); // Q5A
    if (!w.group && !w.script && !w.seat && !w.goSeat && !w.leaving && w.pause <= 0 && Math.random() < 0.5) hangOut(w);
  }

  // ---------- control panel: settings and one-off commands ----------
  const PAGE_ID = `${window.obsstudio ? 'obs' : 'page'}-3d-${Math.random().toString(36).slice(2, 8)}`;
  let clockSkew = 0;
  function ack(text, bad) {
    if (q.get('state') === '0') return;
    fetch('/ctl/ack', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: PAGE_ID, path: location.pathname, text, bad: !!bad }), keepalive: true }).catch(() => {});
  }
  const HIDDEN_NOTE = ' (but this page is in the background: minimized, covered or another tab in front, so nothing moves until it is in front)';
  let settingsRev = 0, FPS = [0, 30, 60].includes(Number(q.get('fps'))) && q.get('fps') !== null ? Number(q.get('fps')) : 30;
  function applySettings(v, serverTime, rev) {
    if (Number.isFinite(serverTime)) clockSkew = serverTime - Date.now();
    if (!v) return;
    if (Number.isFinite(rev)) { if (rev < settingsRev) return; settingsRev = rev; }
    const wasTrueForm = ctl.yeeTrueForm;
    Object.assign(ctl, v);
    if (chairs && wasTrueForm !== ctl.yeeTrueForm) {
      for (const w of walkers.values()) {
        if (!w.jan && isYeeName(w.emote?.name)) updateRide(w);
      }
    }
    if (!q.has('jan') && Number.isInteger(v.jannies)) JAN_MIN = clamp(v.jannies, 0, 6);
    if (!q.has('director')) { if (typeof v.director === 'boolean') { const was = director.on; director.on = v.director; if (director.on && !was) director.next = Math.min(director.next, performance.now() + 20_000); }
      if (Number.isFinite(v.directorEvery)) director.every = clamp(v.directorEvery, 30, 1800); }
    if (!q.has('zoom') && Number.isFinite(v.directorZoom)) director.zoom = clamp(v.directorZoom, 1.2, 6);
    if (typeof v.timedEvents === 'boolean') events.enabled = v.timedEvents;
    if (!q.has('bubstyle') && Number.isInteger(v.bubstyle)) setBubStyle(v.bubstyle);
    if (!q.has('bubmode') && BUB_MODES.includes(v.bubmode)) BUB_MODE = v.bubmode;
    if (!q.has('bubbles') && Number.isInteger(v.bubbles)) { MAX_BUBBLES = clamp(v.bubbles, 2, 14); trimBubbles(); }
    smallView(ctl);
    if (!q.has('widezoom') && Number.isFinite(v.widezoom)) WIDE_Z = clamp(v.widezoom, 1, 4);
    if (!q.has('janidle') && Number.isInteger(v.janidle)) JAN_IDLE = clamp(v.janidle, 20, 3600) * 1000;
    if (!q.has('max') && Number.isInteger(v.maxChatters)) { const was = MAX; MAX = clamp(v.maxChatters, 20, 250); if (MAX < was) retire(); }
    if (!q.has('fps') && [0, 30, 60].includes(v.fps)) FPS = v.fps;
    if (v.resolution !== undefined) E.panelRes?.(v.resolution);
    if (!q.has('names')) { if (NAME_MODES.includes(v.names)) NAMES = v.names; else if (typeof v.showNames === 'boolean') NAMES = v.showNames ? 'always' : 'auto'; }
    if (!q.has('size') && Number.isInteger(v.emoteSize)) SIZE = clamp(v.emoteSize, 50, 200) / 100;
    // the room's life switches (3d-life.js): showers, the mirror ball's dots, the vendor
    if (v.showers !== undefined) life()?.setShowers?.(v.showers);
    life()?.settings?.(ctl);
    window.ClubLook?.update(v, serverTime);
    E.onSettings?.(ctl);
  }
  function onCtl(m) {
    if (m.type === 'settings') {
      applySettings(m.values, m.serverTime, m.rev);
      if (onCtl.fresh) { onCtl.fresh = false; ack(`connected: live link to the panel open (3D page)${document.hidden ? HIDDEN_NOTE : ''}`); }
      else ack(`settings applied${document.hidden ? HIDDEN_NOTE : ''}`);
      return;
    }
    if (m.type === 'scene') { if (Number.isFinite(m.serverTime)) clockSkew = m.serverTime - Date.now(); reconcileScene(m.scene || m.value || m, m.serverTime); return; }
    if (m.type !== 'cmd') return;
    if (Number.isFinite(m.sceneRev)) sceneRev = Math.max(sceneRev, m.sceneRev);   // (M46: as the page, index.html:2325: a later catch-up with the same revision does nothing)
    const late = Math.round((Date.now() + clockSkew - (m.at || 0)) / 1000);
    if (late > 60) { ack(`ignored "${m.cmd}" #${m.seq ?? ''}: it arrived ${late} s late`, true); return; }
    try { ack(`${runCmd(m)} #${m.seq ?? ''}${document.hidden ? HIDDEN_NOTE : ''}`, document.hidden); }
    catch (e) { ack(`"${m.cmd}" failed: ${e.message || e}`, true); throw e; }
  }
  // M44: where the panel last sent the stream (the club page's reconcileScene): a page that missed the command, reloaded
  // or reconnected catches up; a scene older than 3 h is the club, an ending older than 2 min is the beach
  let sceneRev = -1;
  function reconcileScene(s, serverTime) {
    const B = window.Beach;
    if (!s || !B?.onCmd || !(s.rev > sceneRev)) return;
    // (review of M48b) one waiting retry at a time, always with the newest record and its time
    if (!B.ready) { reconcileScene.wait = { s, serverTime, t: Date.now() }; if (!reconcileScene.timer) reconcileScene.timer = setTimeout(() => { const w = reconcileScene.wait; reconcileScene.timer = 0; reconcileScene.wait = null; if (w) reconcileScene(w.s, Number.isFinite(w.serverTime) ? w.serverTime + (Date.now() - w.t) : w.serverTime); }, 1000); return; }
    sceneRev = s.rev;
    const age = (Number.isFinite(serverTime) ? serverTime : Date.now() + clockSkew) - (s.at || 0);
    const want = age > 3 * 3600_000 || !['club', 'beach', 'ending'].includes(s.want) ? 'club' : s.want;
    // (M48b) the panel's "Restart the scene": a page that missed it (or reloaded at the beach) jumps back at once too
    if (want === 'club' && s.how === 'restart' && B.mode !== 'club') { const said = restartScene(); ack(`caught up with the panel: ${said} (the panel sent "restart" ${Math.round(age / 1000)} s ago, before this page was connected)`); return; }
    const have = B.later ? B.later.cmd : ['ending', 'ended'].includes(B.mode) ? 'ending' : ['beach', 'toBeach'].includes(B.mode) ? 'beach' : 'club';
    const cmd = want === 'ending' && age > 120_000 ? (have === 'ending' ? 'ending' : 'beach') : want;
    if (cmd === have) return;
    B.onCmd({ type: 'cmd', cmd, at: s.at, seq: 'scene' });
    ack(`caught up with the panel: ${cmd} (the panel sent "${s.want}" ${Math.round(age / 1000)} s ago, before this page was connected)`);
  }
  // panel "Restart the scene" (owner, 11 Dec 2026, M48b: "if the scene was on the beach it goes back to the club"): back
  // to the club at once from wherever the stream is. Stops a running or waiting show (as T), ends the beach trip, the
  // beach or the ending without a scroll (club/beach.js B.restart: walkers outside stand in the club again), camera on the
  // wide shot, the director carries on. Nobody is removed (that is "Empty the club").
  function restartScene() {
    const B = window.Beach, show = events.running?.name || (events.queue ? showName(events.queue.kind) : '');
    events.queue = null;
    events.interrupt('panel restart');
    const was = B?.restart?.() || 'club';
    gifts.list.length = 0;
    director.wantNext = false; director.spot = null; director.follow = null; director.turnAt = 0;
    director.next = performance.now() + director.every * 1000 * rnd(0.4, 0.7);
    if (DANCE_ZOOM.spot) { DANCE_ZOOM.spot = null; DANCE_ZOOM.since = 0; DANCE_ZOOM.coolUntil = performance.now() + DANCE_ZOOM.cool; }
    Object.assign(cam, { x: 960, y: 540, z: WIDE_Z, vx: 0, vy: 0, vz: 0 });
    E.resetCamera();   // Q5B: reset the lens and input state before acknowledging restart or catch-up.
    return `restart: in the club at once (was ${was}${show ? `, stopped "${show}"` : ''}), camera wide, ${walkers.size} chatters here`;
  }
  function runCmd(m) {
    if (m.cmd === 'restart') return restartScene();
    {
      if (m.cmd === 'runEvent') { // Q5A: handle place-specific buttons before the beach camera
        if (m.event === 'fireworks') return E.fireworks?.start() || 'Fireworks disabled on this page';
        const reply = picks.request(m.event);
        if (reply) return reply;
      }
      const B = window.Beach, nb = B?.logCount ?? B?.log?.length;
      if (B?.onCmd?.(m)) { const said = (B.logCount ?? B.log.length) !== nb ? B.log[B.log.length - 1].slice(9) : B.mode; return said.startsWith(`${m.cmd}:`) ? said : `${m.cmd}: ${said}`; }
    }
    const t = performance.now();
    if (['beach', 'club', 'ending', 'sunsetBack'].includes(m.cmd)) return `${m.cmd}: the beach isn't loaded on this page (beach=0)`;
    const W = life()?.weather;
    if (m.cmd === 'shower' && W) { W.until = t + rnd(60, 90) * 1000; W.next = W.until + rnd(8, 20) * 60_000; }
    else if (m.cmd === 'dry' && W) { W.until = 0; W.next = t + rnd(8, 20) * 60_000; }
    else if (m.cmd === 'reload') { const go = () => { if (window.club3d?.addons?.busy) setTimeout(go, 5000); else location.reload(); }; setTimeout(go, rnd(0, 3000)); }   // (after a private add-on, not in the middle of it)
    else if (['next', 'random', 'wide', 'follow', 'peek'].includes(m.cmd)) {
      events.interrupt('panel ' + m.cmd);
      if (m.cmd === 'next') { releaseHeld(); director.wantNext = true; director.wantAt = performance.now(); }
      else if (m.cmd === 'random') followSomeone(undefined, !director.on);
      else if (m.cmd === 'follow') m.found = followSomeone(m.nick, !director.on);
      else if (m.cmd === 'wide') { director.wantNext = false; director.spot = null; endFollow(); }
      else if (m.cmd === 'peek') {
        if (!director.on && director.spot?.hold && director.spot.key === m.spot) { director.spot = null; m.peekSaid = 'back to the wide view'; }
        else { peek(m.spot, !director.on); m.peekSaid = director.on ? 'a short look (the director is on)' : 'holding until you press it again'; }
      }
    } else if (m.cmd === 'runEvent' && SHOWS[m.event]) { events.interrupt('panel run'); events.request(m.event); }
    else if (m.cmd === 'reeducate') {   // V3: the panel's Reeducate on one chatter, as DinkDonk's
      const same = [...walkers.values()].filter((o) => o.nick.toLowerCase() === String(m.nick).toLowerCase() && !o.leaving);
      const w = same.find((o) => isYeeName(o.emote?.name || '') && !o.reeducated) || same[0];
      if (!w) return `Reeducate: ${m.nick} is not here`;
      if (w.reeducated) return `Reeducate: ${w.nick} already is`;
      if (!isYeeName(w.emote?.name)) return `Reeducate: ${w.nick} wears no Yee emote`;
      events.interrupt('panel run'); events.request('reeducate', w.nick);
      return `Reeducate: ${w.nick}`;
    }
    else if (m.cmd === 'test') runTest(m.what, m.src === 'k' ? 'k' : 'd');
    else if (m.cmd === 'say') panelSay(m);
    else if (m.cmd === 'reset') emptyClub();
    if (m.cmd === 'runEvent' && picks.busy()) return showName(m.event) + ': waiting (' + picks.busy() + ')'; // Q5A
    if (m.cmd === 'runEvent') return SHOWS[m.event] ? `got "${showName(m.event)}", starting it (it waits up to 90 s for chatters it can cast)` : `unknown show ${m.event}`;
    if (m.cmd === 'follow') return m.found ? `following ${m.nick}` : `${m.nick} is not in the club${director.follow ? ` (still following ${director.follow.w.nick})` : ''}`;
    if (m.cmd === 'reload') return window.club3d?.addons?.busy ? 'reload: waits until the add-on is done' : 'reloading';
    if (m.cmd === 'peek' && m.peekSaid) return `peek ${m.spot}: ${m.peekSaid}`;
    return `${m.cmd}: done`;
  }
  function panelSay(m) {
    const src = m.src === 'k' ? 'k' : 'd', text = String(m.text || '');
    const tokens = src === 'k' ? kickTokens(text) : SB.tokenize(text);
    onChat(src, m.nick, src === 'k' ? '#53fc18' : SB.nickColor(m.nick), text, tokens, true);
    const w = walkers.get(`${src}:${m.nick.toLowerCase()}`);
    if (w && m.emote) {
      const kk = /^\[emote:(\d{1,12}):([^\]\s]{1,40})\]$/.exec(m.emote);
      const img = kk ? { t: 'img', src: `/kick/emote/${kk[1]}`, name: kk[2] } : seven[m.emote] && !SB.emotes.names.has(m.emote) ? { t: 'img', src: `/7tv/img/${seven[m.emote]}`, name: m.emote } : SB.emotes.names.has(m.emote) ? { t: 'emote', name: m.emote } : null;
      if (img) setEmote(w, img);
    }
  }
  function emptyClub() {
    events.interrupt('panel reset');
    director.follow = null; director.spot = null;
    for (const e of [...bubbles]) dropBubble(e);
    for (const w of [...walkers.values()]) { freeSeat(w); removeWalker(w); }
    groups.length = 0;
    queue.length = 0;
  }
  function runTest(what, src) {
    const who = src === 'k' ? 'Kick' : 'DGG';
    if (what === 'sub') onSupport(src, { kind: 'SUBSCRIPTION', nick: `Test${who}Sub`, n: 1, label: 'Anything Else? Tier 1' }, true);
    else if (what === 'gift') onSupport(src, { kind: 'GIFTSUB', nick: `Test${who}Gifter`, n: 1 }, true);
    else if (what === 'massgift') onSupport(src, { kind: src === 'k' ? 'GIFTSUB' : 'MASSGIFT', nick: `Test${who}Gifter`, n: 10 }, true);
    else if (what === 'kicks') { const kicks = Math.max(500, kicksMin()); onSupport('k', { kind: 'KICKS', nick: 'TestKickGifter', n: 1, kicks, gift: kicks === 500 ? 'rage_quit' : '' }, true); }
    else if (what === 'donation') onSupport(src, { kind: 'DONATION', nick: `Test${who}Donor`, n: 1, cents: 1000 }, true);
    else if (what === 'combo') { const n = pool.includes('PEPE') ? 'PEPE' : pool[0] || 'PEPE'; cheered.set(n, Date.now()); cheer(n); }
    else if (what === 'janny') {
      const nick = `Test${who}Mod`, text = 'o7 testing the mop';
      onModMessage(src, nick, src === 'k' ? '#53fc18' : '#DB4C1C', text, kickTokens(text));
      seenMods.delete(`${src}:${nick.toLowerCase()}`);
    }
    else if (what === 'vice') { events.interrupt('panel test'); events.request('vice', { line: kickTokens('Test: this is what MrMouton wrote in chat') }); }
    else if (what === 'leader') { events.interrupt('panel test'); events.request('leader', { performerTitle: 'DEAR LEADER' }); }
    // (poll / pollend: the screen module redraws itself, 3d-screen.js)
  }
  let clubName = '';
  async function pollCtl() {
    try {
      const r = await (await fetch('/ctl/settings', { cache: 'no-store' })).json(); applySettings(r.values, r.serverTime, r.rev);
      reconcileScene(r.scene, r.serverTime);   // M44
      clubName = r.name || '';
    } catch { /* keep the last */ }
  }

  // ---------- the door queue (F3; 3D: the marks spaced one emote apart, M42) ----------
  const queue = [];
  let checkedHead, shuffle; // L2: visual only, the admission timer still owns every step
  function maybeQueue(w) {
    const Q = art.queue;
    if (!Q?.spots?.length || ctl.doorQueue === false || q.get('queue') === '0' || w.jan || w.script || w.performer || w.leaving || window.Beach?.active) return;   // (at the beach they come onto the sand)
    const e = (scene.entries || []).find((x) => /sidewalk/i.test(x.name) && Math.hypot(x.x - w.x, x.y - w.y) < 6);
    if (!e || queue.length >= Q.spots.length) return;
    queue.push(w); w.queued = true; w.script = true; w.atMark = false; w.pause = 0;
    go(w, Q.spots[queue.length - 1]);
  }
  function stepQueue(t) {
    for (let i = queue.length - 1; i >= 0; i--) if (walkers.get(queue[i].key) !== queue[i] || !queue[i].queued) queue.splice(i, 1);
    if (!queue.length) return;
    const head = queue[0];
    if (ctl.doorQueue === false || q.get('queue') === '0') { while (queue.length) { const w = queue.shift(); w.queued = false; release(w); w.pause = 0; } return; }
    if (!head.atMark) return;
    if (head !== checkedHead && reactions.real(head) && life()?.wristband(t)) {
      checkedHead = head;
      if (queue[1]?.atMark && reactions.real(queue[1]) && Math.random() < .4) shuffle = { w: queue[1], at: t };
    }
    if (!stepQueue.next || stepQueue.next < t - 20_000) stepQueue.next = t + rnd(1500, 4000);
    if (t < stepQueue.next) return;
    for (const z of noGo) if (Math.hypot(z.x - head.x, z.y - head.y) < 260) return;   // (nobody is let in across the spot of a /die; 9 s at most)
    stepQueue.next = t + rnd(2500, 6000);
    if (checkedHead !== head) life()?.wave?.();
    checkedHead = null;
    queue.shift(); head.queued = false; head.script = false; head.atMark = false; head.pause = 0;
    go(head, newTarget(head));
    queue.forEach((w, i) => { w.atMark = false; w.pause = 0; go(w, art.queue.spots[i]); });
  }

  // ---------- the 3D drawing of a chatter (the page's place(): size, bounce, dance moves, poses) ----------
  const camRight = new THREE.Vector3(), camUp = new THREE.Vector3(), camFwd = new THREE.Vector3(), viewRay = new THREE.Vector3(), feet = new THREE.Vector3(), v3 = new THREE.Vector3();
  const flatFwd = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0);
  const HOLD_P = clamp(Number(q.get('holding') ?? 0.5), 0, 1);
  const WEAR_GLOW = q.get('wear') === 'glow';   // the page's optional ?wear=glow: every chatter glows in their chat's colour
  // M45: the page's optional ?wear=hat: a party hat in the chat's colour (the page's .hat: 22 x 26, white stripes, in the
  // emote's scaled box with its bottom 6 px below the feet, moved 30% left and turned 14 degrees; ?wear=ring: 3d-test.js)
  const WEAR_HAT = q.get('wear') === 'hat', hatMats = {};
  function hatMat(src) {
    if (hatMats[src]) return hatMats[src];
    const col = src === 'k' ? '#3dff5a' : '#3d8bff', c = document.createElement('canvas'); c.width = 52; c.height = 60;
    const g = c.getContext('2d'); g.translate(4, 2); g.scale(2, 2);
    g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowOffsetY = 2; g.shadowBlur = 2;
    g.beginPath(); g.moveTo(11, 0); g.lineTo(22, 26); g.lineTo(0, 26); g.closePath(); g.fillStyle = col; g.fill(); g.restore();
    g.save(); g.beginPath(); g.moveTo(11, 0); g.lineTo(22, 26); g.lineTo(0, 26); g.closePath(); g.clip();
    const lg = g.createLinearGradient(0, 0, 24, 24);   // the page's 135deg stripes
    for (const [a, b] of [[0.30, 0.38], [0.58, 0.66]]) { lg.addColorStop(a, 'rgba(255,255,255,0)'); lg.addColorStop(a, 'rgba(255,255,255,.55)'); lg.addColorStop(b, 'rgba(255,255,255,.55)'); lg.addColorStop(b, 'rgba(255,255,255,0)'); }
    g.fillStyle = lg; g.fillRect(0, 0, 22, 26);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(11, 1, 4, 0, 7); g.fill(); g.restore();
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return (hatMats[src] = tex);
  }
  const hatMaterial = (src) => {   // one per wearer (a sprite's turn is its material's)
    const m = new THREE.SpriteMaterial({ map: hatMat(src), transparent: true, alphaTest: 0.3, depthWrite: true, toneMapped: false });
    m.customProgramCacheKey = () => 'club-hat';
    E.occl?.patch(m);
    return m;
  };
  const drinkTex = [];
  // (M47c: one material per drink sprite, so each carries its own chatter's depth line; the textures stay shared)
  function drinkMat(i) {
    const D = art.drinks;
    if (!D?.tex) return null;
    i %= D.cols * D.rows;
    if (!drinkTex[i]) {
      const t = D.tex.clone(); t.repeat.set(1 / D.cols, 1 / D.rows);
      t.offset.set((i % D.cols) / D.cols, 1 - (Math.floor(i / D.cols) + 1) / D.rows); t.needsUpdate = true;
      drinkTex[i] = t;
    }
    const m = new THREE.SpriteMaterial({ map: drinkTex[i], transparent: true, alphaTest: 0.5, depthWrite: true, toneMapped: false });
    // M47d: clubCut, a wader's waterline in the drink's picture (the page's .held sits in the clipped emote)
    const cut = { value: 0 }; m.userData.cut = cut;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.clubCut = cut;
      sh.vertexShader = 'varying float clubV;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n clubV = uv.y;');
      sh.fragmentShader = 'uniform float clubCut; varying float clubV;\n' + sh.fragmentShader.replace('void main() {', 'void main() { if (clubV < clubCut) discard;');
    };
    m.customProgramCacheKey = () => 'club-drink-m47d';
    E.occl?.patch(m);
    return m;
  }
  const fy = (w, h, dt) => {   // the floor height under the chatter, eased (a thin rail or truss top in the height map is one pixel)
    if (h == null) return w.fy ?? 0.008;
    if (w.fy == null || Math.abs(h - w.fy) > 4) return h;
    return w.fy + clamp(h - w.fy, -3 * dt, 3 * dt);
  };
  function feetOf(w, out) {
    const dy = depthY(w);
    E.posAt(w.x, dy, w.fy ?? 0.008, out);
    if (dy !== w.y) out.addScaledVector(E.stageUp, (dy - w.y) * E.k);
    return out;
  }
  const reflOn = () => (q.has('chrefl') ? q.get('chrefl') !== '0' : ctl.reflections !== false) && q.get('refl') !== '0';
  const reflGeo = new THREE.PlaneGeometry(1, 1), REFL_LEAN = q.get('refllean') !== '0', reflX = new THREE.Vector3();
  function reflMaterial(w) {
    // F1: the chatter's mirror image on the wet floor, under the feet, fading out (0.8 at the feet, 0.45 halfway, 0); it
    // keeps the picture's alpha marker (the floor's grade)
    // (P4: forceSinglePass on every flat see-through quad: three.js draws a double-sided one twice, back then front, and looks
    // its program up again both times; a flat quad only ever shows one side, so once gives the same picture)
    const m = new THREE.MeshBasicMaterial({ map: w.tex.tex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    m.onBeforeCompile = (s) => {
      s.uniforms.guestLight = w.sprite.material.userData.guestLight;
      s.uniforms.partyPower = partyPower;
      s.fragmentShader = guestShader + s.fragmentShader.replace(/}\s*$/, ` float rv = vMapUv.y;
        gl_FragColor.rgb = roomTint(gl_FragColor.rgb, rv);
        gl_FragColor.a *= rv < .5 ? mix(.8, .45, rv * 2.) : mix(.45, 0., rv * 2. - 1.);\n}`);
    };
    // M47c: the page draws the floor copies in one canvas between the room and the people layer: every drawn piece covers them
    // (M47d: line 0, not -1e9: the cover map is 0 where no piece is drawn, so -1e9 hid every floor copy at the page camera;
    // 0 is under every chatter's and piece's line, so exactly the drawn pieces cover it)
    E.occl?.patch(m); if (m.userData.occlWz) m.userData.occlWz.value = 0;
    return m;
  }
  // 23 Dec 2026 (owner: "build them"): whoever stands in the sea is mirrored in it, upside down from the waterline, torn into rows of the art's own
  // pixels (2 stage px) that sway and break up more the farther down they are, sinking into the water's colour. ?searefl=0 leaves it out
  const SEA_REFL = q.get('searefl') !== '0', SEA_LEN = 1.45;
  function seaMaterial() {
    return new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      uniforms: { map: { value: null }, mt: { value: new THREE.Matrix3() }, cut: { value: 0 }, t: { value: 0 }, a: { value: 0 }, ph: { value: 0 }, box: { value: new THREE.Vector2(1, 1) } },
      vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D map; uniform mat3 mt; uniform float cut, t, a, ph; uniform vec2 box; varying vec2 u;
        float h(float n) { return fract(sin(n * 91.7) * 4375.5); }
        void main() {
          vec2 px = floor(vec2(u.x, 1. - u.y) * box / 2.) + .5;   // the art's pixel: across, and down from the waterline
          float row = px.y, d = min(1., row * 2. / box.y), n = h(row + ph);
          if (n + .10 * sin(t * 1.7 + row * 2.1) < d * .38) discard;
          float sway = (1. + 7. * d) * (n - .5) * 2. + (.6 + 2.2 * d) * sin(row * .9 - t * 2.3 + ph);
          float x = (px.x * 2. + floor(sway / 2. + .5) * 2.) / box.x; if (x < 0. || x > 1.) discard;
          vec4 c = texture2D(map, (mt * vec3(x, cut + d * (1. - cut), 1.)).xy); if (c.a < .4) discard;
          gl_FragColor = vec4(mix(c.rgb, vec3(.003, .06, .10), .14 + .34 * d), a * (.94 - .44 * d));
          #include <colorspace_fragment>
        }` });
  }
  function glowMaterial(w) {   // supporters / the golden WEOW: a halo in their colour behind the emote (the page's drop-shadow glow)
    const m = new THREE.SpriteMaterial({ map: w.tex.tex, transparent: true, depthWrite: false, toneMapped: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor,
      blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    // M47d: clubCut, the wader's waterline in the glow's own picture (the page's glow is a filter on the clipped emote: under
    // water there is none; before M47c the sea's depth hid it)
    const cut = { value: 0 }; m.userData.cut = cut;
    m.onBeforeCompile = (s) => {
      s.uniforms.clubCut = cut;
      s.vertexShader = 'varying float clubV;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n clubV = uv.y;\n if (determinant(mat3(modelMatrix)) < 0.) vMapUv = (mapTransform * vec3(1. - uv.x, uv.y, 1.)).xy;');   // (M45: mirrored with the emote)
      s.fragmentShader = 'uniform float clubCut; varying float clubV;\n' + s.fragmentShader.replace('void main() {', 'void main() { if (clubV < clubCut) discard;')
        .replace(/}\s*$/, ' gl_FragColor = linearToOutputTexel(vec4(diffuse * diffuseColor.a * opacity, diffuseColor.a));\n}');
    };
    E.occl?.patch(m);
    return m;
  }
  // M46: the duel ring's picture, drawn as the page's ::before box (40 x 8 content, 2 px border in the role's colour,
  // border-radius 50%, box-shadow 0 1px 2px #321732), at 2x
  const duelMats = new Map();
  // M47: at full resolution (E.hd, 3d-test.js): the ring drawn over the finished 1920x1080 room as the page draws its box
  // (CSS border-radius 50%: an ellipse 22 x 6 px with a 2 px border, the shadow 1 px down blurred 2 px, outside the box
  // only), smooth at any zoom, in the page's colours, hidden where the room's depth has something in front of it (the
  // cutout over the ring's back half), so its depth stays the M46 one
  function duelRingHD(col) {
    // (the sRGB values as written: the page's colours, no colour management)
    const toV = (h) => new THREE.Vector3(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
    return E.hd.material({ transparent: true, depthWrite: false, depthTest: true, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true,   // F1: lit duel ring
      uniforms: { col: { value: toV(col) }, shade: { value: toV('#321732') }, ...E.hd.uniforms, hdWz: { value: 1e9 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `${E.hd.glsl}
        uniform vec3 col, shade; varying vec2 vUv;
        // signed distance (page px) to an ellipse of radii r (first-order: exact on the axes, close elsewhere)
        float sd(vec2 p, vec2 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.) / max(k1, 1e-4); }
        void main() {
          vec2 q = vec2((vUv.x - .5) * 48., (.5 - vUv.y) * 18. + 1.);   // page px from the feet (y down), as the page's box
          float aa = max(.5 * (fwidth(q.x) + fwidth(q.y)), .02);
          float outer = sd(q - vec2(0., 1.), vec2(22., 6.)), inner = sd(q - vec2(0., 1.), vec2(20., 4.));
          float inO = clamp(.5 - outer / aa, 0., 1.), inI = clamp(.5 - inner / aa, 0., 1.);
          float ring = inO - inI;
          // box-shadow 0 1px 2px: the box moved 1 px down, blurred (sigma 1 px), drawn outside the box only
          float sh = (1. - smoothstep(-1.7, 1.7, sd(q - vec2(0., 2.), vec2(22., 6.)))) * (1. - inO);
          float a = ring + sh * (1. - ring);
          if (a < .003) discard;
          if (hdHidden()) discard;
          gl_FragColor = vec4((col * ring + shade * sh * (1. - ring)) / a, a);
        }` });
  }
  // M47d: at full resolution each duelist has its own ring material, which carries the duelist's line (hdWz: covered by
  // the page's walk-behind pieces at the page camera like the cutout, 3d-test.js HD_GLSL)
  function duelMatOf(w) {
    if (!E.hd) return duelRingMat(w.duel);
    const col = /^(PEPE|YEEHAW)$/.test(w.duel) ? '#8df5db' : '#ffd58a';
    if (w.duelMat?.userData.col !== col) { w.duelMat?.dispose(); w.duelMat = duelRingHD(col); w.duelMat.userData.col = col; }
    return w.duelMat;
  }
  // P4: one ring drawn far below the picture in the first frame and its material kept, so the first duel doesn't stop for
  // ~0.1 s to build the ring's program (and later ones don't build it again: three.js drops a program nobody uses)
  if (E.hd) {
    const keep = new THREE.Mesh(reflGeo, duelRingHD('#ffd58a'));
    keep.layers.set(2); keep.frustumCulled = false; keep.position.set(0, -9000, 0); E.hd.scene.add(keep);
    setTimeout(() => { keep.visible = false; }, 10_000);
  }
  // (25 Dec 2026: the same for the reflection under a wading chatter: the first one into the sea stopped the picture for 0.05 s)
  if (SEA_REFL) {
    const keep = new THREE.Mesh(reflGeo, seaMaterial());
    keep.layers.set(2); keep.frustumCulled = false; keep.position.set(0, -9000, 0); E.scene3.add(keep);
    setTimeout(() => { keep.visible = false; }, 10_000);
  }
  function duelRingMat(role) {
    const col = /^(PEPE|YEEHAW)$/.test(role) ? '#8df5db' : '#ffd58a';
    if (duelMats.has(col)) return duelMats.get(col);
    if (E.hd) { const m = duelRingHD(col); duelMats.set(col, m); return m; }
    const S = 2, mk = () => { const c = document.createElement('canvas'); c.width = 48 * S; c.height = 18 * S; const g = c.getContext('2d'); g.scale(S, S); return [c, g]; };
    const [c, g] = mk();
    g.filter = 'blur(2px)'; g.fillStyle = '#321732'; g.beginPath(); g.ellipse(24, 10, 22, 6, 0, 0, 7); g.fill(); g.filter = 'none';
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(24, 9, 22, 6, 0, 0, 7); g.fill();   // (an outer shadow: not inside the box)
    g.globalCompositeOperation = 'source-over';
    const [r, rg] = mk();
    rg.fillStyle = col; rg.beginPath(); rg.ellipse(24, 9, 22, 6, 0, 0, 7); rg.fill();
    rg.globalCompositeOperation = 'destination-out'; rg.beginPath(); rg.ellipse(24, 9, 20, 4, 0, 0, 7); rg.fill();
    g.drawImage(r, 0, 0, 48, 18);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true, alphaTest: 0.3 });
    duelMats.set(col, m);
    return m;
  }
  let auraTex = null;
  function auraTexture() {
    if (auraTex) return auraTex;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,214,90,.5)'); gr.addColorStop(0.5, 'rgba(255,190,50,.34)'); gr.addColorStop(1, 'rgba(255,170,30,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    for (const [x, y] of [[14, 30], [96, 22], [104, 78], [22, 92]]) { g.fillStyle = 'rgba(255,251,224,.95)'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    auraTex = new THREE.CanvasTexture(c); auraTex.colorSpace = THREE.SRGBColorSpace;
    return auraTex;
  }
  function pose(w, t, dt, camera) {
    if (w.bigTo && w.big !== w.bigTo) {
      const d = Math.min(0.1, (t - (w.bigAt || t)) / 1000), b = w.big || 1;
      w.big = Math.abs(w.bigTo - b) < 0.004 ? w.bigTo : b + (w.bigTo - b) * Math.min(1, d * 2.2);
    }
    w.bigAt = t;
    // M44: over the stream ending's video a beach chatter stands where its spot table puts them (w.over: screen x, y,
    // scale against the landing view, visible), as the page's putAt
    const over = w.over && window.Beach?.screenPoint ? w.over : null;
    const s = scaleAt(w) * (over ? over[2] : 1);
    const emH = emHOf(w), hPx = emH * s;
    const skipParty = w.gold || over || window.Beach?.ending?.active;
    wash(w.sprite.material.userData, sampleFloor, w.x, w.y, hPx, dt, ctl.mirrorBall !== false, skipParty);
    const moving = w.pause <= 0;
    const beat = (t / 60000) * BPM * Math.PI * 2;
    let bob = 0, tilt = 0, dx = 0, sx = 1, upright = true;
    const b = beat / (Math.PI * 2);
    if (w.cheerUntil > t) { bob = Math.abs(Math.sin(t / 130 + w.phase)) * 11 * s; tilt = Math.sin(t / 260 + w.phase) * 5; }
    else if (w.seat) { bob = Math.abs(Math.sin(t / 900 + w.phase)) * 0.8 * s; }
    else if (w.mopping && moving) { tilt = Math.sin(t / 190 + w.phase) * 9; bob = Math.abs(Math.sin(t / 190 + w.phase)) * 1.2 * s; }
    else if (moving) bob = Math.abs(Math.sin(t / 160 + w.phase)) * 3 * s;
    else if (w.jan && !w.leaving && !w.held) { tilt = Math.sin(t / 230 + w.phase) * 7; bob = Math.abs(Math.sin(t / 230 + w.phase)) * 1.5 * s; }
    else if (onDance(w.x, w.y) || (w.partyDance && w.beach?.show && w.atMark) ||
      (w.beach?.spot?.kind === 'dance' && w.beach.there && w.atMark && isDancer(w) && !w.couple)) {   // (M45: the page's branch, index.html:790-791: the bonfire party and the boombox dancers)
      const ph = w.phase * 0.2;
      // A6: choose once per move, never from the changing tilt on each beat.
      upright = w.move === 'jump' || w.move === 'shuffle';
      switch (w.move) {
        case 'sway': bob = Math.abs(Math.sin(beat / 2 + ph)) * 2.5 * s; tilt = Math.sin(beat / 4 + ph) * 13; dx = Math.sin(beat / 4 + ph) * 4 * s; break;
        case 'spin': bob = Math.abs(Math.sin(beat / 2 + ph)) * 3 * s; sx = Math.cos(Math.PI * frac(b / 4)) >= 0 ? 1 : -1; sx *= Math.max(0.15, Math.abs(Math.cos(Math.PI * 2 * frac(b / 4)))); break;
        case 'jump': bob = Math.sin(Math.PI * frac(b / 2 + ph)) ** 2 * 15 * s; break;
        case 'shuffle': bob = Math.abs(Math.sin(beat + ph)) * 3 * s; dx = Math.sin(beat / 2 + ph) * 7 * s; tilt = Math.sin(beat + ph) * 4; break;
        default: bob = Math.abs(Math.sin(beat / 2 + ph)) * 7 * s; tilt = Math.sin(beat / 2 + w.phase) * 6;
      }
      // U4: only the vertical beat is shared. Let the original spins,
      // steps, cheers and show choreography keep their own timing.
      if (partyPower.value && !skipParty && !showRole(w) && !w.pose && !w.jan &&
          !w.held && !w.l3Held && !w.couple && (!w.script || w.beach?.spot?.ring)) {
        bob = partyBounce(w, w.sprite.material.userData, bob, s, b);
      }
    }
    let poseK = 1;
    const rotU = w.sprite.material.userData;
    rotU.look.value.set(0, 0, 1, 1); rotU.edge.value.set(0, 0, 0, 0); w.sprite.material.opacity = 1;
    if (w.pose) {
      const o = w.pose(t, s) || {}; tilt = o.tilt ?? 0; bob = (o.bob ?? 0) * s; sx = o.sx ?? 1; dx = (o.dx ?? 0) * s;
      poseK = o.k ?? 1;   // V3: Reeducate's swelling, rotting emote
      w.headK = w.headGrows ? Math.max(1, poseK) : 1;   // (/die: the bubble stays over the growing face)
      if (o.look) { rotU.look.value.set(...o.look); rotU.edge.value.set(...o.glow); w.sprite.material.opacity = o.op; }
    }
    // L1: a temporary pose at the feet. Leave the walk, facing and dance clock alone.
    const accent = reactions.pose(w, t);
    if (shuffle?.w === w) { // L2
      const u = (t - shuffle.at) / 850;
      if (u >= 1 || !w.queued) shuffle = null;
      else { dx -= 7 * Math.sin(Math.PI * u); bob += 3 * Math.abs(Math.sin(2 * Math.PI * u)); }
    }
    if (accent) {
      const { amount, angle, hop, look } = accent;
      tilt += (angle - tilt) * amount;
      bob += (hop * s - bob) * amount;
      dx *= 1 - amount;
      sx += (1 - sx) * amount;
      if (look && amount > 0.15) { // L1 review: no instant turn at the very start and end
        const facing = SB.emoteFacing(w.emote?.name);
        if (facing !== 'front' && ((facing === 'right') !== (look > 0)) !== !!w.flip) sx *= -1;
      }
    }
    // The seat carries the body. Keep a little show lean without letting
    // the walking bounce or a flat sprite spin detach it from the chair.
    const riding = w.riding && !over && !w.down;
    if (riding) {
      dx = 0; sx = 1; bob = 0;
      tilt = clamp(tilt,-12,12);
    }
    w.seq ??= walkerSeq++;
    // (owner, 13 Dec 2026: supporters' "name tags are always visible"; Dear Leader's too, with his title under it)
    const named = NAMES === 'always' || w.sup || w.gold || (NAMES === 'auto' && (w.jan || t - w.born < 6000 || director.follow?.w === w ||
      w.sunsetName || (w.front && !w.performer)));   // (set at the Sunset press, cleared when it stops)
    // 3D: where the chatter stands, and the cutout
    w.fy = fy(w, E.heightAt(w.x, depthY(w)), dt);
    feetOf(w, feet);
    if (over) window.Beach.screenPoint(over[0], over[1], -0.9 - over[1] / 1080 * 0.05, feet);
    w.feet = (w.feet || new THREE.Vector3()).copy(feet);
    stepGuestLight(w, t, dt);
    if (LIT) w.sprite.material.color.setScalar(1 - .30*w.sprite.material.userData.partyDim);
    // M47c: the chatter's depth line as the page's z-index (index.html: 1/8 px plus the emote's priority, 0-23); over the
    // ending's video the page's copies are in their own layer: never covered there
    const occ = !!E.occlOn?.();
    w.wz8 = over || w.onTop ? 1e9 : Math.round(depthY(w) * 8) + prioOf(w);
    const k = E.k, a = w.tex?.aspect || 1, wPx = hPx * a;
    w.emH = emH; w.figA = wideSheet(w) ? FIG_A : a;
    const show = !(w.hold > 0) && !w.hidden && !w.tex?.pending && !w.tex?.failed && (!over || !!over[3]);
    w.placed = true;
    const sp = w.sprite;
    sp.visible = show;
    if (riding) dx = 0;
    dx += seatOffset(w.emote?.name, wPx * (w.flip ? -1 : 1));
    const wetFloor = reflOn() && show && (E.reflHere?.(w.x, w.y) ?? true) && !E.quickdraw?.moving;
    if ((riding || (w.riding && w.down && !over)) && show) {
      const dance = partyPower.value && !skipParty && !moving &&
        (onDance(w.x,w.y) || w.beach?.spot?.ring || w.partyDance);
      // One smooth revolution across four beats, then twelve beats at rest.
      const u = Math.min(1, frac((b + Math.floor(w.phase)*2)/16)*4);
      const spin = dance ? Math.PI*2*u*u*(3-2*u) : null;
      // V3: a duelist's chair faces the other one
      const o = w.qdFoe, park = o ? Math.atan2(o.x - w.x, (o.y - w.y) / E.sinElev) : null;
      chairs.draw(w, feet, s*k, dt, o ? null : spin, 1, wetFloor && E.pageMode(), park);
    }
    const st = sp.material.userData, standTo = w.qdAxis ? 1 : 0;
    w.standK = Math.abs(standTo - (w.standK || 0)) < .004 ? standTo : (w.standK || 0) + (standTo - (w.standK || 0)) * (1 - Math.exp(-6 * dt));
    if (w.qdAxis) st.standAxis.value.copy(w.qdAxis);
    st.stand.value = w.standK;
    sp.position.copy(feet).addScaledVector(camRight, dx * k * (1 - w.standK)).addScaledVector(st.standAxis.value, dx * k * w.standK).addScaledVector(camUp, bob * k);
    let near = 1;   // V3: how much a rider's pull toward a perspective camera would enlarge the cutout
    if (riding) {
      sp.position.y += seatHeight*s*k;
      // The chair's local +Z is forward. Pull only along the viewing ray
      // so a rear view clears the backrest without lifting the rider.
      const yaw = w.chair?.yaw;
      const away = yaw != null && Math.sin(yaw)*camFwd.x + Math.cos(yaw)*camFwd.z > 0;
      const pull = seatPull(hPx,s,away)*k*(1 - w.standK);   // (a standing cutout sits in the chair)
      sp.position.y += SEAT_UP*s*k*w.standK;
      // V3: Quickdraw's camera is a perspective one: pull along its own ray to the seat and shrink by the same amount, so the
      // face stays on the seat at the same size (along the view axis it slid off the chair and grew as the lens came close)
      viewRay.copy(camFwd);
      if (viewCam?.isPerspectiveCamera) {
        const dist = viewRay.copy(sp.position).sub(viewCam.position).length();
        viewRay.divideScalar(dist || 1); near = Math.max(.2, 1 - pull / Math.max(dist, .01));
      }
      sp.position.addScaledVector(viewRay, -pull);
      if (sp.material.userData.qdPull) sp.material.userData.qdPull.value = pull;   // (the duel's light finds the seat again)
    }
    // M47b: the west wall return and the vendor's cart are never in front of a chatter (the page's WALL_NEVER_OVER and
    // /mascot-vendor/; owner, 8 and 10 Dec 2026): a cutout they would cover comes forward along the view to just in front of
    // them (3d-test.js wallPull; the same place in the picture, from the page camera only: free fly sees them where they stand)
    if (E.wallPull && !over && w.y < 1080 && E.pageMode()) {   // (M47c: only with `occl=depth`)
      const pull = E.wallPull(sp.position, w.x + dx - wPx / 2, w.y - bob - hPx, w.x + dx + wPx / 2, w.y - bob);
      if (pull > 0) sp.position.addScaledVector(E.viewDir, -pull);
    }
    if ((gifts.now?.w === w || w.upFront || w.front) && !over && E.pageMode()) {   // the gifter's close-up (the one the UFO takes, the bouncer with his chatter): just in front of the chatters who would cover them (same place in the picture)
      let pull = 0;
      for (const o of walkers.values()) {
        if (o === w || (w.front && o.front) || !o.sprite.visible || o.y <= w.y || o.y - w.y > hPx * 1.4 || Math.abs(o.x - w.x) > (wPx * Math.max(1, poseK) + Math.abs(o.sprite.scale.x) / k) / 2) continue;
        pull = Math.max(pull, (sp.position.x - o.sprite.position.x) * camFwd.x + (sp.position.y - o.sprite.position.y) * camFwd.y + (sp.position.z - o.sprite.position.z) * camFwd.z + 0.08);
      }
      if (pull > 0) sp.position.addScaledVector(camFwd, -pull);
    }
    if (w.onTop && !over && E.pageMode()) sp.position.addScaledVector(camFwd, -10);   // (31 Dec 2026: the one a show is about, /die and Glorp: in front of light stands and passers-by, at the same place in the picture)
    sp.scale.set(wPx * k * sx * near * poseK * (w.flip ? -1 : 1), hPx * k * near * poseK, 1);
    sp.material.rotation = -tilt * Math.PI / 180;
    // A6 is a club page experiment only. A look flip is still full width.
    if (sharpFaces) sp.material.userData.sharp.value = w.pixelFace && upright && Math.abs(sx) === 1 &&
      !w.gold && !w.pose && !over && E.pageMode() && !window.Beach?.active && !window.Beach?.ending?.active ? 1 : 0;
    sp.material.userData.gold.value = w.gold ? 1 : 0;
    // (M47c: at the page camera with the page's pieces the sea's depth no longer cuts a wader: the page's clip at the
    // waterline, as over the video)
    sp.material.userData.cut.value = (over || occ) && (w.wade || 0) > 0 ? w.wade : 0;
    if (w.qdCut != null) sp.material.userData.cut.value = w.qdCut;   // OPUS-Q1: the loser in the snow pile (only the hat out)
    setWz(sp, w.wz8);
    // glow (supporters in their chat's colour; the golden WEOW gold)
    const glowOn = show && (w.sup || w.gold || WEAR_GLOW);
    if (glowOn && !w.glow) { w.glow = new THREE.Sprite(glowMaterial(w)); w.glow.layers.set(2); w.glow.center.set(0.5, 0.06); E.scene3.add(w.glow); }
    if (w.glow) {
      w.glow.visible = glowOn;
      if (glowOn) {
        w.glow.material.color.set(w.gold ? '#fec947' : w.src === 'k' ? '#3dff5a' : '#3d8bff');
        w.glow.material.opacity = (w.gold ? 0.7 + 0.3 * Math.sin(t / 380) : w.sup ? 0.75 : 0.45) * (1 - (w.standK || 0));   // (V3: the halo turns to the camera, a standing cutout doesn't: no halo while it stands)
        w.glow.position.copy(sp.position).addScaledVector(camFwd, 0.05);
        w.glow.scale.set(sp.scale.x * 1.16, sp.scale.y * 1.12, 1); w.glow.material.rotation = sp.material.rotation;
        // M47d: cut at the wader's waterline like the cutout (the glow turns about the same point: centre 0.06, 1.12 x tall)
        w.glow.material.userData.cut.value = sp.material.userData.cut.value > 0 ? 0.06 + sp.material.userData.cut.value / 1.12 : 0;
        setWz(w.glow, w.wz8);
      }
    }
    if (w.gold && show && !w.aura) {
      const am = new THREE.SpriteMaterial({ map: auraTexture(), transparent: true, depthWrite: false, toneMapped: false });
      // (11 Dec 2026, last parity check) cut at a wader's waterline like the glow: the page's aura sits in the clipped emote
      const cut = { value: 0 }; am.userData.cut = cut;
      am.onBeforeCompile = (sh) => {
        sh.uniforms.clubCut = cut;
        sh.vertexShader = 'varying float clubV;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n clubV = uv.y;');
        sh.fragmentShader = 'uniform float clubCut; varying float clubV;\n' + sh.fragmentShader.replace('void main() {', 'void main() { if (clubV < clubCut) discard;');
      };
      E.occl?.patch(am); w.aura = new THREE.Sprite(am); w.aura.layers.set(2); w.aura.center.set(0.5, 0.5); E.scene3.add(w.aura); }
    if (w.aura) {
      w.aura.visible = !!w.gold && show;
      if (w.aura.visible) { const pulse = 0.98 + 0.14 * Math.sin(t / 480); w.aura.scale.set(124 * s * k * pulse, 124 * s * k * pulse, 1); w.aura.position.copy(riding ? sp.position : feet).addScaledVector(camUp, 30 * s * k).addScaledVector(camFwd, 0.1); setWz(w.aura, w.wz8);
        // the waterline (the cutout's cut, a fraction of its height above the feet) in the aura's own picture (centre 0.5)
        const wc = sp.material.userData.cut.value, A = 124 * s * k * pulse;
        w.aura.material.userData.cut.value = wc > 0 ? Math.min(1, Math.max(0, 0.5 + (wc * sp.scale.y - 30 * s * k) / A)) : 0;
      }
    }
    w.stache?.place(w, t, k, camRight, camUp, camFwd, show);   // the bouncer's fake mustache (3d-ev-bouncer.js)
    if (WEAR_HAT && show && !w.hat) { w.hat = new THREE.Sprite(hatMaterial(w.src)); w.hat.layers.set(2); w.hat.center.set(0.5, 0.5); E.scene3.add(w.hat); }
    if (w.hat) {
      w.hat.visible = WEAR_HAT && show;
      if (w.hat.visible) {
        const ang = (-tilt - 14) * Math.PI / 180, hx = 4.4 * s * sx, hy = 7 * s;   // the hat's middle in the body's frame (stage px, y up)
        w.hat.position.copy(sp.position).addScaledVector(camRight, (hx * Math.cos(-tilt * Math.PI / 180) - hy * Math.sin(-tilt * Math.PI / 180)) * k)
          .addScaledVector(camUp, (hx * Math.sin(-tilt * Math.PI / 180) + hy * Math.cos(-tilt * Math.PI / 180)) * k).addScaledVector(camFwd, -0.03);
        w.hat.scale.set(26 * s * k, 30 * s * k, 1); w.hat.material.rotation = ang;
        setWz(w.hat, w.wz8);
      }
    }
    // the held drink (the page's .held: 26x38 at the emote's right edge, 14% up; on the other side when mirrored)
    if (w.holds === undefined) w.holds = !w.jan && Math.random() < HOLD_P ? Math.floor(Math.random() * 64) : -1;
    const wantDrink = !!art.drinks?.tex && w.holds >= 0 && !w.jan && !w.seat && !w.script && ctl.drinks !== false && show;
    if (wantDrink && !w.drink) { w.drink = new THREE.Sprite(drinkMat(w.holds)); w.drink.layers.set(2); w.drink.center.set(0.5, 0); E.scene3.add(w.drink); }
    if (w.drink) {
      w.drink.visible = wantDrink;
      if (wantDrink) {
        const side = accent?.hand || (w.flip ? -1 : 1) * (sx < 0 ? -1 : 1); // L1
        w.drink.scale.set(26 * s * k, 38 * s * k, 1);
        w.drink.position.copy(sp.position).addScaledVector(camRight, side * (hPx * w.figA * Math.abs(sx) / 2 + 3 * s) * k).addScaledVector(camUp, emH * s * 0.14 * k).addScaledVector(camFwd, -0.02);
        if (accent?.hand) w.drink.position.addScaledVector(camRight, side * accent.reach * k).addScaledVector(camUp, accent.lift * k); // L1
        setWz(w.drink, w.wz8);   // (the page's .held is in the chatter's emote)
        // M47d: a wader's drink is cut at the waterline with the emote (38 px tall from 14% of the emote up)
        const wc = sp.material.userData.cut.value;
        if (w.drink.material.userData.cut) w.drink.material.userData.cut.value = wc > 0 ? Math.max(0, (wc - 0.14) * emH / 38) : 0;
      }
    }
    // F1: the reflection on the wet floor (not seated)
    const seated = !!(w.seat && w.seat.kind === 'seat' && w.pause > 0);
    const wantRefl = wetFloor && !seated;   // (OPUS-Q1: the wet-floor copies are a page-camera picture; off in the move)
    if (wantRefl && !w.reflMesh) { w.reflMesh = new THREE.Mesh(reflGeo, reflMaterial(w)); w.reflMesh.layers.set(2); w.reflMesh.matrixAutoUpdate = false; w.reflMesh.renderOrder = -1; E.room.add(w.reflMesh); }
    if (w.reflMesh) {
      w.reflMesh.visible = wantRefl;
      if (wantRefl) {
        const len = 0.85 * hPx * poseK * k / E.sinElev, wid = wPx * poseK * k * sx * (w.flip ? -1 : 1);
        const m = w.reflMesh.matrix;
        // local x along the camera's right (mirrored like the emote), local y from the feet toward the viewer on the floor
        m.makeBasis(v3.copy(E.stageRightFlat).multiplyScalar(wid), flatFwd.copy(E.towardViewer).multiplyScalar(len), UPV);
        const p = v3.copy(feet).addScaledVector(E.stageRightFlat, dx * k).addScaledVector(E.towardViewer, len / 2 + (riding ? seatHeight*s*k*1.72 : bob * k / E.sinElev * 0.5));
        // V3: a leaning guest's floor copy leans with it, about the feet (Limbo, the fight's loser). The mirror image turns the
        // other way; the floor's depth is stretched by 1/sin(elevation), so the turn is made in picture pixels
        if (REFL_LEAN && Math.abs(tilt) > 1 && !riding) {
          const r = tilt * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), e = E.sinElev;
          // width axis (px right, px down) and length axis, both turned by the mirrored angle
          m.makeBasis(reflX.copy(E.stageRightFlat).multiplyScalar(wid * c).addScaledVector(E.towardViewer, -wid * n / e),
            flatFwd.copy(E.stageRightFlat).multiplyScalar(len * e * n).addScaledVector(E.towardViewer, len * c), UPV);
          p.copy(feet).addScaledVector(E.stageRightFlat, dx * k).addScaledVector(flatFwd, 0.5).addScaledVector(E.towardViewer, bob * k / e * 0.5);
        }
        p.y = (w.fy ?? 0.008) + 0.012;
        m.setPosition(p);
        w.reflMesh.matrixWorldNeedsUpdate = true;
      }
    }
    const wantSea = SEA_REFL && (w.wade || 0) > .02 && show && !over && !riding && reflOn() && !E.quickdraw?.moving;
    if (wantSea && !w.seaMesh) { w.seaMesh = new THREE.Mesh(reflGeo, seaMaterial()); w.seaMesh.layers.set(2); w.seaMesh.renderOrder = -6; w.seaMesh.material.uniforms.ph.value = Math.floor(Math.random() * 90); E.scene3.add(w.seaMesh); }
    if (w.seaMesh) {
      w.seaMesh.visible = wantSea;
      if (wantSea) {
        const U = w.seaMesh.material.uniforms, map = sp.material.map, cut = w.wade, H = Math.abs(sp.scale.y), L = H * (1 - cut) * SEA_LEN;
        if (map.matrixAutoUpdate) map.updateMatrix();
        U.map.value = map; U.mt.value.copy(map.matrix); U.cut.value = cut; U.t.value = t / 1000 % 3600; U.a.value = Math.min(1, cut / .22);
        U.box.value.set(Math.max(2, Math.abs(sp.scale.x) / k), Math.max(2, L / k));
        w.seaMesh.quaternion.copy(viewCam.quaternion); w.seaMesh.scale.set(sp.scale.x, L, 1);
        w.seaMesh.position.copy(sp.position).addScaledVector(camUp, H * (cut - sp.center.y) - L / 2);
      }
    }
    // M46: a beach duel's ring (the page's .w[data-duel]::before): in the room's depth, flat on the sand at the feet, so the
    // cutout covers its back half as the page's emote covers it (M45 drew it over the cutout in the names' layer)
    const duelOn = !!w.duel && show && !over;
    if (duelOn && !w.duelRing) { w.duelRing = new THREE.Mesh(reflGeo, duelMatOf(w)); w.duelRing.layers.set(2); w.duelRing.matrixAutoUpdate = false; w.duelRing.renderOrder = 5; (E.hd ? E.hd.scene : E.scene3).add(w.duelRing); }
    if (w.duelRing) {
      if (!w.duel) { w.duelRing.removeFromParent(); w.duelRing = null; w.duelMat?.dispose(); w.duelMat = null; }
      else {
        w.duelRing.visible = duelOn;
        if (w.duelRing.material !== duelMatOf(w)) w.duelRing.material = duelMatOf(w);
        if (w.duelRing.material.uniforms?.hdWz) w.duelRing.material.uniforms.hdWz.value = w.wz8;   // M47d: the duelist's line (HD_GLSL)
        if (duelOn) {
          // the page's ring box: 44 x 12 px from (-22, -5) at the feet, + its shadow: a 48 x 18 px quad, centre 1 px down
          const m = w.duelRing.matrix, dz = k / E.sinElev;
          m.makeBasis(v3.copy(E.stageRightFlat).multiplyScalar(48 * k), flatFwd.copy(E.towardViewer).multiplyScalar(-18 * dz), UPV);
          const p = v3.copy(feet).addScaledVector(E.towardViewer, 1 * dz); p.y = (w.fy ?? 0.008) + 0.012;
          m.setPosition(p); w.duelRing.matrixWorldNeedsUpdate = true;
        }
      }
    }
    // seated drinks (F2): the bar's on the counter's front edge beside them, a booth's or a table's on the table
    seatedDrink(w, t, k);
    // names and the overlay points
    if (named !== w.named) { w.named = named; }
    w.shown = show;
    w.s = s;
    w.hPx = hPx;   // (the overlay's anchors are projected after the frame, overlay())
  }
  function seatedDrink(w, t, k) {
    const D = art.drinks, on = ctl.drinks !== false;
    const p = D?.tex && on && w.seat && w.seat.kind === 'seat' && w.pause > 0 && t - (w.satAt || 0) >= (w.drinkWait ?? 4000) ? D.spots.get(w.seat.name) : null;
    if (!p) { if (w.seatDrink) w.seatDrink.visible = false; return; }
    if (!w.seatDrink) { w.seatDrink = new THREE.Sprite(drinkMat(w.drinkIdx || 0)); w.seatDrink.layers.set(2); w.seatDrink.center.set(0.5, 0); E.scene3.add(w.seatDrink); }
    const dw = D.w || 22, dh = D.h || 32, sd = w.seatDrink;
    sd.visible = true; sd.scale.set(dw * k, dh * k, 1);
    // (M47c: the page's bar drink is a piece just in front of its chatter, z-index + 1; booth and table drinks are painted
    // into its room picture, so here they keep the room's depth)
    const bar = /^Bar stool/.test(w.seat.name), su = sd.material.userData;
    if (su.occlUse) { su.occlUse.value = bar ? 1 : 0; su.occlWz.value = (w.wz8 ?? 1e9) + 1; }
    if (bar) {   // at the bar: just in front of its chatter, on the counter's edge beside them
      sd.position.copy(w.feet).addScaledVector(E.stageRight, (p.x + 16 - w.x) * k).addScaledVector(E.stageUp, (w.y - (p.y + 12)) * k).addScaledVector(E.viewDir, -0.08);
    } else {   // booths and tables: standing on the table (its depth line z)
      const z = p.z ?? p.y, h = E.heightAt(p.x, z);
      E.posAt(p.x, z, h ?? 0.008, sd.position);
      sd.position.addScaledVector(E.stageUp, (z - p.y) * k);
    }
  }

  // R3: the return camera estimates walking time with the same pace as the walkers.
  const walkSpeed = (y, scripted) => personH(y) * 0.55 * (scripted ? 1.8 : 1);
  // ---------- the frame ----------
  let viewCam = null;
  const SEAT_UP = 9;   // V3: a standing cutout sits this much higher, clear of the near wheel
  function step(t, dt, camera) {
    viewCam = camera;
    E.basis(camera, camRight, camUp, camFwd);
    if (now2() - (step.retry || 0) > 2000) {   // emotes that waited for the emote list
      step.retry = now2();
      for (const w of walkers.values()) if (w.tex?.pending && SB.emotes.imageUrls?.size) {
        if (w.jan) picture(w, SB.emotes.css && SB.emotes.names.has(JAN_EMOTE) ? { t: 'emote', name: JAN_EMOTE } : { t: 'img', src: JAN_IMG, name: 'cpMOP' });
        else if (w.emote?.t === 'emote' && !SB.emotes.imageUrls.has(w.emote.name)) { w.emote = null; setEmote(w, poolEmote(w.nick)); }
        else if (w.emote) picture(w, w.emote);
      }
      // M45: a picture that failed to load at all: the chatter wears their pool emote (no empty cutout with a ring)
      for (const w of walkers.values()) if (w.tex?.failed && !w.jan && w.pic?.t === 'img' && !w.costume) { w.emote = null; setEmote(w, poolEmote(w.nick)); }
    }
    for (const w of [...walkers.values()]) {
      if (w.removed) continue;
      if (w.waitingForChair && !window.Beach?.waitForChair(w)) updateRide(w);
      if (!w.qChecked) { w.qChecked = true; maybeQueue(w); }
      if (w.hold > 0) { w.hold -= dt; continue; }
      // U1: leave conversation groups, even if the emote was already worn.
      // Show casts, door lines and the beach release walkers on their own clocks.
      if (ctl.partyLights && w.group && isDancer(w) && isFree(w) && !w.beach && !w.held && !w.l3Held && !E.quickdraw?.running) leaveGroup(w);
      soloSpeech(w, dt);
      if (w.couple && window.Beach?.ending?.active) continue;   // (21 Dec 2026: beach chatters keep walking through the live Sunset)
      if ((w.held || (w.l3Held && !w.script && !w.leaving)) && w.pause < 0.5) w.pause = 0.5; // Q5A
      if (w.pause > 0) {
        w.pause -= dt;
        if (w.pause <= 0 && w.seat) freeSeat(w);
        if (w.pause <= 0 && !(w.jan || w.leaving) && hangOut(w)) { /* off to talk */ }
        else if (w.pause <= 0) go(w, w.jan ? janTarget(w) : newTarget(w));
      } else {
        const v = walkSpeed(w.y, w.script) * dt * (w.slow || 1) * (w.mopping ? 0.42 : 1);
        if (w.path?.length) {
          const [px, py] = w.path[0], pdx = px - w.x, pdy = py - w.y, pd = Math.hypot(pdx, pdy);
          if (pd <= v) { w.x = px; w.y = py; w.path.shift(); }
          else { w.x += (pdx / pd) * v; w.y += (pdy / pd) * v; if (Math.abs(pdx) > 0.5) face(w, pdx); }
          continue;
        }
        const dx = w.tx - w.x, dy = w.ty - w.y, d = Math.hypot(dx, dy);
        if (d <= v && w.leaving) { freeSeat(w); if (w.group) leaveGroup(w); removeWalker(w); continue; }
        if (d <= v && w.goSeat && w.goSeat.taken === w && w.tx === w.goSeat.x && w.ty === w.goSeat.y && !w.script) {
          const sp = w.goSeat; w.goSeat = null; w.seat = sp;
          w.zy = sp.y; w.x = sp.anchor[0]; w.y = sp.anchor[1]; w.tx = w.x; w.ty = w.y;
          w.pause = sp.kind === 'seat' ? rnd(25, 70) : rnd(15, 40);
          w.satAt = t; w.drinkIdx = Math.floor(Math.random() * 64); w.drinkWait = rnd(3, 9) * 1000;
          if (w.seatDrink) { w.seatDrink.removeFromParent(); w.seatDrink = null; }
          continue;
        }
        if (d <= v && w.goSeat) { if (w.goSeat.taken === w) w.goSeat.taken = null; w.goSeat = null; }
        if (d <= v && w.script) { w.x = w.tx; w.y = w.ty; w.atMark = true; w.pause = 9999; continue; }
        if (d <= v && w.group) { w.x = w.tx; w.y = w.ty; w.arrived = true; w.pause = 9999; continue; }
        if (d <= v && w.jan && w.mopping) { w.mopping = false; w.x = w.tx; w.y = w.ty; w.pause = rnd(1, 3.5); continue; }
        if (d <= v && w.jan && !w.leaving && !w.held && !w.script && !w.group) {
          const st = mopStrokes(w);
          if (st.length > 2) { w.mopping = true; const end = st.pop(); w.path = st; [w.tx, w.ty] = end; continue; }
        }
        if (d <= v && onDance(w.tx, w.ty)) w.move = ['bounce', 'sway', 'spin', 'jump', 'shuffle', 'bounce'][Math.floor(Math.random() * 6)];
        if (d <= v) { w.x = w.tx; w.y = w.ty; w.pause = w.jan ? rnd(3, 6) : onDance(w.x, w.y) ? rnd(8, 25) : rnd(3, 12); }
        else { w.x += (dx / d) * v; w.y += (dy / d) * v; if (Math.abs(dx) > 0.5) face(w, dx); }
      }
    }
    chairs?.begin();
    reactions.step(t); // L1: after routes advance, before either partner is drawn
    for (const w of walkers.values()) {
      pose(w, t, dt, camera);
      // (for the room's life, 3d-life.js: where each chatter is and where they are going)
      w.at.x = w.x; w.at.y = depthY(w);
      const walking = w.pause <= 0 && !(w.hold > 0) && (w.path?.length || Math.hypot(w.tx - w.x, w.ty - w.y) > 0.5);
      w.to = walking ? { x: w.path?.length ? w.path[w.path.length - 1][0] : w.tx, y: w.path?.length ? w.path[w.path.length - 1][1] : w.ty } : null;
    }
    chairs?.end();
    stepGroups(dt);
    stepQueue(t);
    stepConfetti(dt, t);
    picks.step(t); // Q5A
    stepEvents(t);
    stepDirector(t);
    try { window.Beach?.step?.(t, dt); } catch (e) { console.warn('beach', e); }   // M44
    stepCamera(dt);
    const now = Date.now();
    for (const e of [...bubbles]) if (now - e.at > (e.ms || BUBBLE_MS) || !walkers.has(e.w.key)) dropBubble(e);
  }
  const now2 = () => performance.now();
  // the page's markHoldouts boxes: each chatter's emote, name pill and a bubble's tail room, with its depth line
  function holdBoxes() {
    const bx = [];
    for (const w of walkers.values()) {
      const sc = scaleAt(w), hw = (MAXW * sc) / 2 + 40;
      // Include the free corner at full extension and through a turn.
      const flag = w.riding && chairs?.withFlag;
      const half = flag ? Math.max(hw, 110 * sc) : hw;
      const top = flag ? 190 : (w.emH || H0) + (w.riding ? seatHeight : 0);
      bx.push([w.x - half, w.y - top * sc - 20, w.x + half, w.y + (w.riding ? 120 * sc : 26), Math.round(depthY(w))]);   // (V3: a chair's floor copy reaches the furniture in front)
    }
    return bx;
  }
  // after the picture: names, bubbles, floats, the events' layer (the page camera's own transform)
  function overlay(camera, dt, pageMode) {
    E.basis(camera, camRight, camUp, camFwd);
    const t = performance.now();
    // M45: the names zoom with the room (the page's name boxes are in its zoomed people layer; its bubbles are not)
    const zN = pageMode ? E.zoomOf() : 1, zT = `translate(-50%, 0) scale(${zN.toFixed(3)})`;
    // M47: which of the page's walk-behind pieces are drawn now (index.html markHoldouts: a piece shows while a chatter's
    // box, the emote, the name pill and a bubble's tail room, stands behind it and overlaps it)
    if (pageMode && E.namePrep && NAMES !== 'never') E.namePrep(holdBoxes);
    for (const w of walkers.values()) {
      if (!w.feet) continue;
      const ending = window.Beach?.ending;
      const label = ending?.active && ending.labels.get(w);
      const p = ending?.active ? label?.xy : E.project(w.feet);
      const on = p && w.shown;
      w.onScreen = !!on;
      // F1: foreground props can hide a name with its owner, never cut individual letters.
      const showTag = on && !w.hideForMop && w.named && (NAMES !== 'never' || w.sup || w.gold || gifts.now?.w === w) && !label?.covered &&
        !(pageMode && !w.over && !w.couple && !w.sup && E.nameHidden?.(w));
      if (w.tagOn !== showTag) { w.tagOn = showTag; w.tag.style.display = showTag ? '' : 'none'; }   // (P4: styles written only when they change)
      if (label || w.sunsetLabel) {
        w.tag.style.opacity = label ? String(label.alpha) : '';
        w.sunsetLabel = !!label;
      }
      if (showTag) {
        // M46: the page's box sits 7 px under the feet, 15 px when the admission ring is on (armband.js
        // .has-admission-band .nm); the box's top is 8 px into the .tag (its mask margin)
        const T = w.riding ? 24*w.s : w.banded ? 15 : 7;
        const tl = p[0].toFixed(1), tt = (p[1] + T * zN - 8).toFixed(1);
        if (w.tagL !== tl) { w.tagL = tl; w.tag.style.left = `${tl}px`; }
        if (w.tagY !== tt) { w.tagY = tt; w.tag.style.top = `${tt}px`; }
        const zMin = Math.max(w.sup ? 1.9 : 0, TEXT > 1 ? 1.2 * TEXT : 0), zW = zN < zMin ? `translate(-50%, 0) scale(${zMin.toFixed(3)})` : zT;   // (a supporter's name is readable from the wide view)
        if (w.tagT !== zW) { w.tagT = zW; w.tag.style.transform = zW; }
        if (!!w.gold !== !!w.tagGold) {
          w.tagGold = !!w.gold; w.tag.classList.toggle('gold', w.tagGold);   // (the page's .w.gold .nm)
          // (owner, 13 Dec 2026) Dear Leader's name box says his name (Destiny) with a North Korean state-media title under it
          // (owner, 22 Dec 2026: the titles rotate, and the name glows red as in the DSA script)
          let sub = w.tag.querySelector('.leadsub');
          if (w.tagGold && !sub) {
            sub = w.leadSub = document.createElement('i'); sub.className = 'leadsub';
            w.leadIx = Math.floor(Math.random() * LEADER_TITLES.length); w.leadAt = t; w.leadSwap = 0;
            sub.textContent = LEADER_TITLES[w.leadIx].join('\n'); w.tag.append(sub);
            const name = w.tag.firstChild;
            w.leadGlow = document.createElement('b'); w.leadGlow.textContent = name.textContent; w.leadK = null; name.append(w.leadGlow);
          } else if (!w.tagGold && sub) { sub.remove(); w.leadGlow?.remove(); w.leadSub = w.leadGlow = null; }
        }
        if (w.leadSub) stepLeaderTag(w, t);
      }
      // M45: the duel's marks (the page's .w[data-duel]: a ring at the feet and the role under the name, beach duels)
      // F1: both beach duels keep their rings. Only Quickdraw gets text.
      if (w.duel && on && events.running?.kind === 'quickdraw') {
        if (!w.duelEl) { w.duelEl = document.createElement('div'); w.duelEl.innerHTML = '<b></b>'; E.labels.append(w.duelEl); }   // (M46: the ring is in the 3D picture, pose())
        const cls = `duel${/^(PEPE|YEEHAW)$/.test(w.duel) ? ' pd' : ''}${w.named && NAMES !== 'never' ? '' : ' noname'}`;
        if (w.duelEl.className !== cls) w.duelEl.className = cls;
        if (w.duelEl.lastChild.textContent !== w.duel) w.duelEl.lastChild.textContent = w.duel;
        w.duelEl.style.display = '';
        w.duelEl.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) scale(${zN.toFixed(3)})`;
      } else if (w.duelEl) { if (w.duel) w.duelEl.style.display = 'none'; else { w.duelEl.remove(); w.duelEl = null; } }
      const head = ending?.active ? label?.head : E.project(v3.copy(w.riding ? w.sprite.position : w.feet).addScaledVector(camUp, (w.hPx * (w.headGrows && w.headK || 1) + 10) * E.k));
      w.head = head ? [head[0], w.headGrows && p && p[1] > 0 ? Math.max(head[1], 0) : head[1]] : null;   // (a big supporter's /die stays in the picture at the top edge)
      if (w.floats?.length) {
        w.floats = w.floats.filter((f) => f.el.isConnected);
        const top = ending?.active ? label?.head : E.project(v3.copy(w.feet).addScaledVector(camUp, (w.hPx + 30) * E.k));
        for (const f of w.floats) {
          if (f.life) { // Q5A: the regular call plate follows the projected head
            const k = Math.min(1, (t - f.at) / 2600);
            f.el.style.display = head && on ? '' : 'none';
            if (head) f.el.style.transform = `translate(${head[0]}px, ${head[1] - f.rise * k * (2 - k)}px) translate(-50%, -100%)`;
            f.el.style.opacity = String(clamp((2800 - t + f.at) / 500, 0, 1));
            continue;
          }
          const u = Math.min(1, (t - f.at) / 2200);
          if (!top) { f.el.style.display = 'none'; continue; }
          f.el.style.display = '';
          f.el.style.left = `${top[0].toFixed(1)}px`; f.el.style.top = `${(top[1] - 46 * u).toFixed(1)}px`; f.el.style.opacity = String(1 - u * u);
        }
      }
    }
    layoutBubbles(dt);
    evLayer.style.display = pageMode ? '' : 'none';
    if (pageMode) {
      const z = E.zoomOf(), k = `translate(${(960 - cam.x * z).toFixed(2)}px, ${(540 - cam.y * z).toFixed(2)}px) scale(${z.toFixed(4)})`;
      if (k !== evLayer.dataset.k) { evLayer.dataset.k = k; evLayer.style.transform = k; }
    }
  }

  // ---------- start: the walk grid, the hang-out spots, the server link ----------
  buildNav(); buildHangSpots();
  function kickListen(chat) {
    const es = new EventSource('/kick/events');
    es.onopen = () => { onCtl.fresh = true; };
    es.onerror = () => { if (es.readyState !== EventSource.CLOSED) ack('live link to the panel dropped, reconnecting', true); };
    es.addEventListener('ctl', (ev) => { try { const m = JSON.parse(ev.data); onCtl(m); E.onCtl?.(m); } catch (e) { console.warn('ctl', e); } });
    es.addEventListener('supporters', (ev) => { if (chat) setTimeout(() => { try { recallSupport(JSON.parse(ev.data)); } catch (e) { console.warn('supporters', e); } }, 4000); });   // (after the settings and the emote lists)
    es.addEventListener('support', (ev) => { if (!chat) return; try { onSupport('k', JSON.parse(ev.data)); } catch (e) { console.warn('support', e); } });
    es.onmessage = (ev) => {
      if (!chat) return;
      let m; try { m = JSON.parse(ev.data); } catch { return; }
      if (!m?.nick || !m.text) return;
      const color = /^#[0-9a-f]{6}$/i.test(m.color) ? m.color : SB.nickColor(m.nick);
      const mod = Array.isArray(m.badges) && m.badges.includes('moderator');
      const meta = { ts: Date.now(), bot: Array.isArray(m.badges) && m.badges.includes('bot') };   // OPUS-Q1 (Kick lines carry no id or time)
      if (mod) onModMessage('k', m.nick, color, m.text, kickTokens(m.text), meta); else onChat('k', m.nick, color, m.text, kickTokens(m.text), false, meta);
    };
  }
  async function start() {
    if (q.get('dgg') !== '0') SB.on('msg', (m) => {
      const meta = { ts: m.ts, bot: Array.isArray(m.features) && m.features.includes('bot') };   // OPUS-Q1
      const rk = `d:${String(m.nick).toLowerCase()}`;
      if (m.rainbow) rainbows.add(rk); else rainbows.delete(rk);
      if (isDggMod(m)) onModMessage('d', m.nick, m.color || SB.nickColor(m.nick), m.text, m.tokens, meta);
      else onChat('d', m.nick, m.color || SB.nickColor(m.nick), m.text, m.tokens, false, meta);
    });
    kickListen(q.get('kick') !== '0');
    await pollCtl(); setInterval(pollCtl, 120_000);
    const loadSeven = async () => { try { const s7 = await (await fetch('/7tv/set.json')).json(); if (s7 && typeof s7 === 'object' && Object.keys(s7).length) { seven = s7; return true; } } catch { /* again later */ } return false; };
    if (!await loadSeven()) { const t7 = setInterval(async () => { if (await loadSeven()) clearInterval(t7); }, 120_000); }
    for (let i = 0; i < 100 && !SB.emotes.names.size; i++) await new Promise((r) => setTimeout(r, 100));
    pool = POOL_WANT.filter((n) => SB.emotes.names.has(n));
    if (pool.length < 4) pool = [...SB.emotes.names].slice(0, 40);
    await pollMods(); setInterval(pollMods, 60_000);
    setTimeout(janDuty, 4000); setInterval(janDuty, 5000);
    findBoxyEmotes();
  }
  // "Now" on the panel: the page reports what it shows every 2 s (?state=0 off)
  function startState(getStats) {
    if (q.get('state') === '0') return;
    let closed = false;
    const send = () => {
      if (closed) return;
      let st; try { st = getStats(); } catch { return; }
      const body = { id: PAGE_ID, obs: !!window.obsstudio, path: location.pathname, chatters: { dgg: [...walkers.values()].filter((w) => w.src === 'd' && !w.jan).length, kick: [...walkers.values()].filter((w) => w.src === 'k' && !w.jan).length },
        jannies: activeJannies().length, camera: st.cam, event: [events.running?.name, ...picks.lifeNow()].filter(Boolean).join(' + '), evstatus: events.status, hidden: document.hidden,
        scene: window.Beach?.ending?.reversing ? 'reversing Sunset' : window.Beach ? { club: 'in the club', toBeach: 'going down to the beach', beach: 'at the beach', toClub: 'going back up to the club', ending: 'playing Sunset', ended: 'Sunset loop' }[window.Beach.mode] || window.Beach.mode : 'in the club (3D page)', look: window.ClubLook?.current?.() ?? '', rain: (st.rain || 0) > 0.05, poll: E.screen?.()?.livePoll?.()?.question || '', mascots: st.mascots || '', fps: st.fps, res: st.res || '' };
      fetch('/ctl/state', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => {});
    };
    setInterval(send, 2000);
    addEventListener('visibilitychange', send);
    addEventListener('pagehide', (e) => { if (e.persisted) return; closed = true; fetch('/ctl/state', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: PAGE_ID, closed: true }), keepalive: true }).catch(() => {}); });
  }
  const camText = () => `${cam.z.toFixed(2)}${director.follow ? ' follow ' + director.follow.w.nick : director.spot ? ' spot ' + director.spot.name + (director.spot.hold ? ` [held ${director.spot.key}]` : '') : events.camera ? ' show' : ''}${director.on ? '' : ' (director off)'}`;
  function stats() {
    const all = [...walkers.values()];
    return { walkers: walkers.size, dancers: all.filter(isDancer).length, onFloor: all.filter((w) => onDance(w.x, w.y)).length,
      wrongSide: all.filter((w) => w.pause > 0 && onDance(w.x, w.y) !== isDancer(w)).length, dgg: counts.d, kick: counts.k, bubbles: bubbles.length,
      jannies: activeJannies().map((j) => `${j.src}:${j.nick}${j.auto ? ' (stand-in)' : ''}`), seated: all.filter((w) => w.seat).length,
      groups: groups.map((g) => `${g.spot?.name || 'janny ' + g.jan?.nick}:${g.members.filter((m) => m.arrived).length}/${g.members.length}`).join(' | '),
      queuedLines: all.reduce((n, w) => n + (w.lines?.length || 0), 0), routed: all.filter((w) => w.path?.length).length, leaving: all.filter((w) => w.leaving).length,
      moves: all.filter((w) => onDance(w.x, w.y) && w.pause > 0).map((w) => w.move).join(','), nav: nav ? `${nav.cols}x${nav.rows}` : '', doorQueue: queue.length,
      sup: all.filter((w) => w.sup).length, event: events.status, eventLog: (events.log || []).join(' | '), cam: camText(),
      danceZoom: DANCE_ZOOM.spot ? `on, ${Math.round((DANCE_ZOOM.spot.until - performance.now()) / 1000)} s left` : DANCE_ZOOM.since ? 'arming' : 'off',
      names: NAMES, bubmode: BUB_MODE, bubstyle: BUB_STYLE, max: MAX, size: SIZE, fpsCap: FPS };
  }
  // M44: what club/3d-beach.js drives (the club page's window.__club for club/beach.js)
  const beatAt = (t) => (t / 60000) * BPM;
  // rest(): the wheelchairs are drawn in one batch per frame; while the crowd rests (3d-addon.js) none is left standing.
  // Confetti and waiting chat lines go too: nothing steps them until the crowd is back
  const rest = () => {
    chairs?.begin(); chairs?.end();
    confetti.length = 0; if (confG) { confG.clearRect(0, 0, 960, 540); confCv.dirty = false; }
    for (const w of walkers.values()) if (w.lines) w.lines.length = 0;
  };
  const clubApi = { rest, rides, walkers, deckCopy, deckCopies, people: E.evLayer, cam, get weather() { return life()?.weather || { rain: 0 }; }, get scene() { return scene; }, go, cast, release, nearestClear,
    walkSpeed, inClubFloor, // R3: distinguish the sidewalk from the floor on a change of direction
    events, director, startFollow, endFollow, damp, SB, K, H0, scaleAt, isDancer, beatAt, get SIZE() { return SIZE; }, get MAX() { return MAX; },
    get WIDE_Z() { return WIDE_Z; }, get JAN_MIN() { return JAN_MIN; }, wear, unwear, tierOf, face, removeWalker, emHOf, ack, restartPoint, onDeath, deaths, noGoAt, dieFx };
  // Q5A. Bind after buildNav so a spill blocks the same mask and grid go() uses.
  const showHelpers = {
    q, rnd, clamp, frac, tx, screenNote, life, freeSeat, makeWalker, setEmote, entryPoint, isFree, poolEmote,
    slotOf, groupCenter, joinGroup, leaveGroup, groups, onDance, inClubFloor, personH, reachable, activeJannies,
    JAN_EMOTE, KICK_EMOTE, MOD_LIST, addJanny, janLeave, janTarget, floatAt, clearPx, cellAt, CELL, DIRS, mask, nav,
    SHOWS, EVENT_NAMES, DANCE_RE, cheer, emoteHits, startShow, newTarget, labels: E.labels,
    get serverMods() { return serverMods; }, get seven() { return seven; },
    isMod: (n) => seenMods.has('d:' + n.toLowerCase()) || [...serverMods.dgg || [], ...MOD_LIST].some((m) => m.toLowerCase() === n.toLowerCase()),
    clearCue: (ms) => screen()?.clearConga(ms),
  };
  const picks = makeClubShows(clubApi, showHelpers);
  // the owner's four events of 30 Dec 2026, one file each (club/3d-ev-*.js)
  const evHelpers = Object.defineProperties({ showCast, showRelease, fillRole, wear, unwear, evEl, evLayer, beachShows, showCandidates, gatherBeach,
    openPoint, closest, onFloor, ctl, bigText, bubbleFocus, noGo, keepNoGo, cine: (...a) => E.quickdraw?.cine(...a) }, Object.getOwnPropertyDescriptors(showHelpers));
  SHOWS.glorp = makeGlorp(clubApi, evHelpers, E); EVENT_NAMES.glorp = 'Glorp abduction';
  SHOWS.kisscam = makeKissCam(clubApi, evHelpers); EVENT_NAMES.kisscam = 'Kiss Cam';
  SHOWS.dancebattle = makeDanceBattle(clubApi, evHelpers, E); EVENT_NAMES.dancebattle = 'Dance battle';
  SHOWS.bouncer = makeBouncer(clubApi, Object.assign(evHelpers, { E })); EVENT_NAMES.bouncer = 'The bouncer';
  const reactions = clubApi.reactions = makeCrowdLife(clubApi, { q, ctl, onDance, life, floatAt, picks, art, zoom: E.zoomOf }); // L1
  window.__club = clubApi;
  return {
    clubApi,
    walkers, cam, director, events, ctl, queue, groups, stats, step, overlay, start, startState, onDance, inPoly, personH, scaleAt, holdBoxes,
    get floorFlash() { return floorFlash; }, get FPS() { return FPS; }, get clubName() { return clubName; },
    activeJannies, floatAt, celebrate, cheer, peek, followSomeone, run: (k) => events.request(k), hangSpots: () => hangSpots.map((h) => h.name),
    wide: () => { director.spot = null; endFollow(); }, dancersNow,
    debug: { findPath, segClear, clearPx, onFloor, nav: () => nav, newTarget },
  };
}
