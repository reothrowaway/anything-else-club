// The beach below the club (look-02, owner 7 Dec 2026). One tall scene: the club (pack-i, stage y 0-1079) and, below
// it, the park strip and the beach (the beach pack, stage y 1080-2687). Panel commands:
//   beach   the first chatters set off while the camera rests on the club for 10 s; the two scroll legs take ~15 s
//           with a 2 s hold at the monument between them; the rest keep leaving a few at a time and trickle onto
//           the sand long after the camera is there (owner: walk, not run, not all at once); night turns to the banner
//           sunset during the scroll (a crossfade)
//   club    the same back up; chatters walk back into the club
//   ending  the stream-ending video (pre-rendered, starts on the live beach view); chatters are drawn over it from its
//           per-frame spot table when there is one
// The lifeguard on the tower is a random emote with binoculars (owner: never the penguin).
// Off with ?beach=0. ?beachpack=<url> picks the pack, ?beachsecs= the scroll length, ?ending=<folder> the video.
(() => {
  'use strict';
  const q = new URLSearchParams(location.search);
  if (q.get('beach') === '0') return;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoother = (t) => { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };   // no jump in speed at either end
  const band = (a, b, t) => smoother((t - a) / (b - a));
  // beach-b = beach-a without the wading sheep (owner 7 Dec: "don't make sense"); beach-a stays as the fallback
  // beach-c (Sol M19, 8 Dec 2026; ball and binoculars passed the independent review) = beach-b without the painted-in
  // ball, plus the ball and binocular sprites the page draws; beach-b and beach-a stay as fallbacks
  // beach-d (Sol M20) = beach-c with the front high tables in the club-at-sunset picture
  // beach-e (Sol M21) = beach-d with palm-18 on the sidewalk in the club-at-sunset picture
  // beach-f (Sol M22) = palms 19-20 in planters in the club-at-sunset picture; beach-e rollback
  // beach-g (Sol M23, owner 8 Dec 2026) = umbrellas and towels on the right-hand sand instead of the raked patch, the
  // lifeguard stair up to the deck; beach-f rollback
  // beach-h (Astra M25, Sol QA1 25-26, 9 Dec 2026) = the frisbee as its own sprite (flies between the disc players), the
  // bonfire's reflection broken up by the waves instead of a hard column; beach-g rollback
  // beach-i (Astra M29, 10 Dec 2026) = beach-h byte for byte + the sea oats at the park's sand edge swaying (4 dune clumps
  // seen at the monument stop: animated walk-behind pieces and 8 sway loops; tools/make-beach-i.mjs); beach-h rollback
  const PACKS = [q.get('beachpack'), '/club/art/beach-j/', '/club/art/beach-i/'].filter(Boolean);   // (older packs: build PC only)
  const ENDING = (q.get('ending') || '/club/art/ending/').replace(/\/?$/, '/');   // the live copy of packs/ending-a
  const SCROLL_MS = clamp(Number(q.get('beachsecs')) || 15, 8, 40) * 1000;
  const HOLD_MS = 5000;   // first group of walkers sets off during this window
  // (owner, 9 Dec 2026) the camera stays with the club for five more seconds.
  const CAM_HOLD_MS = HOLD_MS + 5000;
  const STATUE = [906, 1345];   // the monument's middle, stage px (beach-g park picture)
  // (owner, 9 Dec 2026) the camera zooms in 37.5% (first 25%, then "50% more") while it slows into the monument, holds 2 s,
  // zooms back out on the way on
  const STATUE_ZOOM = 1.375, STATUE_MS = 2000;
  const TRIP = clamp(Number(q.get('beachpace')) || 1, 0.6, 3);   // walkers' speed on the way (x their normal walk: a walk, not a run)
  // when each chatter sets off after "beach": about a third in the first 5 s (camera still resting), the rest a few at a
  // time over the next ~55 s, thinning out, so people keep trickling onto the sand after the camera has landed
  const departDelay = () => Math.random() < 0.32 ? rnd(300, HOLD_MS) : HOLD_MS + 55_000 * Math.pow(Math.random(), 1.4);
  const CLUB_H = 1080;
  const BOX = [1259.2, 2234.4];
  const BOX_ART = '/club/art/boombox-a/';
  // Fill the flanks and the near arc within 150 landing pixels first.
  // Fill the far north next, then open the foreground last.
  const DANCE_MARKS = [
    [1207.2, 2208], [1328, 2212], [1158.4, 2206.4], [1282.4, 2160.8],
    [1232, 2164], [1332.8, 2164], [1181.6, 2165.6], [1221.6, 2109.6],
    [1322.4, 2109.6], [1171.2, 2116], [1272, 2116], [1131.2, 2164],
    [1221.6, 2069.6], [1304, 2069.6], [1185.6, 2252.8], [1312, 2255.2],
    [1161.6, 2292], [1360, 2252], [1151, 2340], [1320, 2300],
  ].map(([x, y], i) => ({ x, y, kind: 'dance', key: `music-${i + 1}` }));
  const overlap = (x, y, otherX, otherY) => Math.abs(x - otherX) < 40 && Math.abs(y - otherY) < 32;
  const MOVES = ['bounce', 'sway', 'spin', 'jump', 'shuffle'];

  const B = { active: false, mode: 'club', ready: false, sun: 0, ph: 0, clubHidden: false, pack: null, log: [], logCount: 0 };
  window.Beach = B;
  let C = null, P = null, cv = null, ctx = null, clubSun = null, occl = [], lifeguard = null;
  let props = {};
  let camFrom = null, t0 = 0, landing = null, spotsTaken = new Map(), pending = null;
  let video = null, overlay = null, anchors = null, clones = new Map();
  const note = (s) => { B.logCount++; B.log.push(`${new Date().toTimeString().slice(0, 8)} ${s}`); if (B.log.length > 30) B.log.shift(); };

  // ---------- the pack ----------
  const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  let boxArt = null;
  const raisedNames = new Map();
  async function loadBox() {
    const response = await fetch(BOX_ART + 'manifest.json');
    if (!response.ok) throw Error(`boombox manifest HTTP ${response.status}`);
    const m = await response.json();
    const files = Object.fromEntries(await Promise.all(Object.entries(m.assets).map(async ([name, a]) =>
      [name, { ...a, im: await img(BOX_ART + a.file) }])));
    const el = document.createElement('div'), cv = document.createElement('canvas');
    const x = Math.round(BOX[0] / 2), y = Math.round((BOX[1] - CLUB_H) / 2);
    el.id = 'beach-boombox';
    el.style.cssText = `position:absolute;left:${x * 2}px;top:${y * 2 + CLUB_H}px;width:0;height:0;
      z-index:${Math.round(BOX[1] * 8) + 12};pointer-events:none;display:none`;
    cv.width = 98; cv.height = 59;
    cv.style.cssText = `position:absolute;left:-98px;top:-110px;width:196px;height:118px;image-rendering:pixelated`;
    el.append(cv); C.people.append(el);
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    boxArt = { el, cv, g, x, y, frames: m.frames.map((name) => files[name]),
      shadow: files.shadow, notes: [files['note-single'], files['note-double']],
      voices: [], idleAt: 0, lastBeat: -1, phase: '', index: 0, count: 0, cut: false };
  }
  function paintBox(t) {
    if (!boxArt) return;
    const box = boxArt;
    const party = !!partyMarks;
    const count = [...C.walkers.values()].filter((w) =>
      w.beach?.spot?.kind === 'dance' && w.beach.there && w.atMark && wantsDance(w)).length;
    const phase = party ? 'party' : count ? 'dancing' : 'idle';
    const beat = C.beatAt(t), tick = Math.floor(beat), f = beat - tick;
    if (box.phase !== phase) {
      box.phase = phase; box.voices.length = 0;
      box.idleAt = phase === 'idle' ? beat + rnd(11.8, 15.7) : beat;
    }
    box.count = count;
    const kick = party || count > 0;
    const index = kick ? (f < 0.19 ? 1 : f < 0.42 ? 2 : f < 0.82 ? 3 : 0) : 0;
    box.index = index;
    const g = box.g, a = box.frames[index];
    g.clearRect(0, 0, box.cv.width, box.cv.height);
    g.drawImage(a.im, 49 + a.offset[0], 55 + a.offset[1]);
    // Repeat just the falling strokes across opaque prop pixels, at the same
    // world positions and time as the beach rain behind this depth layer.
    if (!box.cut) {
      g.save();
      g.globalCompositeOperation = 'source-atop';
      g.translate(49 - box.x, 55 - box.y);
      const left = box.x + a.offset[0], top = box.y + a.offset[1];
      drawDrops(g, t, left, left + a.size[0], top, top + a.size[1]);
      g.restore();
    }
    box.voices = box.voices.filter((v) => beat - v.from < v.life);
    if (!party && !box.cut && box.voices.length < 3 &&
        (count ? tick !== box.lastBeat : beat >= box.idleAt)) {
      const i = tick % 3;
      box.voices.push({ from: beat, life: count ? 2.45 : 4.1, x: [-25, 19, -4][i],
        y: i === 2 ? 24 : 30, shape: count ? tick % 2 : 0, drift: i - 1 });
      if (!count) box.idleAt = beat + rnd(11.8, 15.7);
    }
    box.lastBeat = tick;
    for (const v of box.voices) {
      const age = (beat - v.from) / v.life;
      g.globalAlpha = Math.min(1, age * 10, (1 - age) * 2.3);
      g.drawImage(box.notes[v.shape].im, 49 + v.x + Math.round(4 * v.drift * age), v.y - Math.round(12 * age));
    }
    g.globalAlpha = 1;
  }
  function lowerName(w) {
    const h = raisedNames.get(w);
    if (!h) return;
    w.el.append(w.nm);
    h.remove();
    raisedNames.delete(w);
  }
  function liftNames() {
    for (const w of C.walkers.values()) {
      const projected = overlay && w.el.parentNode === overlay;
      const near = w.nm && w.beach && w.placed && (projected || w.l5ride ||   // (L5) the yacht's riders: their names over the hull and cover
        (Math.abs(w.x - BOX[0]) < 115 && Math.abs(w.y - BOX[1]) < 58));
      if (!near) { lowerName(w); continue; }
      let h = raisedNames.get(w);
      if (!h) {
        h = document.createElement('div');
        h.style.zIndex = '970000';
        h.append(w.nm);
        raisedNames.set(w, h);
      }
      const layer = projected ? overlay : C.people;
      if (h.parentNode !== layer) layer.append(h);
      h.className = `w${w.src === 'k' ? ' k' : ''}${w.named ? '' : ' noname'}`;
      h.style.transform = w.el.style.transform;
      h.style.display = w.el.style.display;
      h.style.opacity = w.el.style.opacity;
    }
  }
  async function loadPack() {
    for (const base of PACKS) {
      try {
        const m = await (await fetch(base + 'manifest.json', { cache: 'no-store' })).json();
        const s = await (await fetch(base + (m.scene || 'scene.json'), { cache: 'no-store' })).json();
        const assets = [];
        for (let i = 0; i < m.assets.length; i += 24) {
          await Promise.all(m.assets.slice(i, i + 24).map(async (a) => { assets.push({ ...a, im: await img(base + a.file) }); }));
        }
        assets.sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
        note(`pack ${base}: ${assets.length} assets`);
        return { base, m, s: adaptScene(s), assets };
      } catch (e) { note(`pack ${base}: ${e.message || e}`); }
    }
    return null;
  }
  // the beach data: the dev pack's own shape ({beach:{...}}) or the production pack's (flat or under "beach")
  function adaptScene(s) {
    const b = s.beach || s;
    const pt = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
    const lv = b.landing || b.landing_view || b.landingView;
    const box = Array.isArray(lv) ? lv : lv?.stage || [192, 1800, 1728, 2664];
    const KIND = { 'open sand': 'open', towels: 'towel', towel: 'towel', court: 'court', frisbee: 'frisbee', bonfire: 'bonfire', wading: 'wading' };
    const spots = b.beach_spots || b.spots || [];
    // the sand (and the shallow water): where beach chatters and jannies may stand (walk region "sand-and-wading")
    const ri = (b.walk_regions || []).findIndex((r) => /sand/.test(r?.name || r?.id || ''));
    const sand = (ri >= 0 ? b.walk?.[ri] : (b.walk || []).at(-1))?.map(pt) || null;
    return {
      landing: box, sand, crosswalk: b.walk_regions?.find((r) => r.id === 'crosswalk')?.polygon?.map(pt),
      sandObstacles: (b.avoid || []).filter((poly) => poly.some((p) => pt(p)[1] > 1782)).map((poly) => poly.map(pt)),
      route: (b.crossing_route || b.route || b.crossing || []).map(pt),
      spots: spots.map((p, i) => ({ i: p.id || i, x: pt(p)[0], y: pt(p)[1], kind: KIND[p.activity || p.kind] || 'open', facing: p.facing || null })),
      rake: (b.janny_spots || b.rake || b.rake_spots || []).map(pt),
      overflow: (b.overflow_spots || b.overflow || []).map(pt),
      lifeguard: b.lifeguard ? pt(b.lifeguard) : null,
      lifeguardH: b.lifeguard?.height_stage_px || 0,
    };
  }
  function build() {
    const cam = document.getElementById('cam'), bgc = document.getElementById('bgc');
    // the club at sunset over pack-i's room (crossfaded), and one canvas for everything below the club
    const cs = P.assets.find((a) => a.kind === 'base' && a.state === 'sunset' && a.y < CLUB_H);
    if (cs) {
      clubSun = cs.im.cloneNode();
      clubSun.style.cssText = `position:absolute;left:${cs.x}px;top:${cs.y}px;width:${cs.w}px;height:${cs.h}px;z-index:0;opacity:0;display:none;image-rendering:pixelated;pointer-events:none`;
      bgc.after(clubSun);
    }
    const H = (P.m.stage?.[1] || 2688) - CLUB_H;
    cv = document.createElement('canvas'); cv.width = 960; cv.height = Math.round(H / 2);
    cv.style.cssText = `position:absolute;left:0;top:${CLUB_H}px;width:1920px;height:${H}px;z-index:0;display:none;image-rendering:pixelated;pointer-events:none`;
    (clubSun || bgc).after(cv);
    ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    // walk-behind pieces, as the club's holdouts: each is a small canvas in the walkers' layer at its depth (1/8 px
    // layers), cut every frame from the composed picture below the club with the piece's own shape, so a palm that
    // sways or a flame that flickers stays the same in front of a walker as behind
    for (const a of P.assets) {
      if (a.y < CLUB_H || !(a.role === 'walker-holdout' || (a.kind === 'depth' && Number.isFinite(a.base_y)))) continue;
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(a.w / 2)); c.height = Math.max(1, Math.round(a.h / 2));
      c.style.cssText = `position:absolute;left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px;image-rendering:pixelated;pointer-events:none;display:none`;
      c.style.zIndex = String(Math.round((a.base_y ?? a.y + a.h) * 8));
      C.people.append(c);
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      occl.push({ a, c, g }); a.dom = true;
    }
    B.ph = C.scene?.person?.hBottom || 70;
    removedActors.observe(C.people, { childList: true });
    moreSpots();
    showPaths = buildShowPaths();
    prepareRain();
    addRippleStyle();
    landing = P.s.landing;
    crossingBox = roadCrossing(P.s.route);
    props = Object.fromEntries(P.assets.filter((x) => x.draw === 'page').map((x) => [x.id, x]));
    B.assets = P.assets;   // (club life session, 10 Dec 2026: beach-life.js sets a light's .gain for its flicker)
    makeBall(); makeFrisbee();
    l5Load();   // (L5) club/art/life-b, read only
    B.ready = true;
    setTimeout(() => { if (window.requestIdleCallback) requestIdleCallback(() => loadAnchors(), { timeout: 4000 }); else loadAnchors(); }, 4000);   // (see prepEnding)
    note(`ready: ${P.s.spots.length} spots, route ${P.s.route.length} points, ${occl.length} walk-behind pieces`);
  }

  // ---------- drawing below the club ----------
  const holdoutOn = (a) => a.state !== (B.sun >= 0.5 ? 'night' : 'sunset');   // pieces of the state mostly on screen
  function stateAlpha(a) { return a.state === 'night' ? 1 - B.sun : a.state === 'sunset' ? B.sun : 1; }
  let lastDraw = 0;
  // the frame of an animated piece (8x6 sheets at 12 fps on the shared beach-wind clock)
  // (8 Dec 2026, owner: the palms all moved alike) Palms: the rendered loop is one lean (frame 0 upright, n/2 fully
  // over), so the frame shows each palm's own lean from a beach wind (calm and windy spells, gusts sweeping in from the
  // left) through its own spring; its walk-behind mask uses the same frame (same key: palm-NN). Umbrellas flutter each
  // on its own phase and pace. Flames and surf keep the shared clock.
  const keyOf = (a) => /(palm|umbrella)-\d+/.exec(a.id)?.[0] || null;
  const wind = { gusts: [], next: 0 };
  function windAt(t, x) {
    if (t > wind.next) { wind.next = t + rnd(4500, 14000); wind.gusts.push({ t0: t, s: rnd(0.18, 0.5), d: rnd(1100, 2600), v: rnd(0.22, 0.42) }); if (wind.gusts.length > 6) wind.gusts.shift(); }
    let w = 0.24 + 0.12 * Math.sin(t / 37000 + 2.1) + 0.08 * Math.sin(t / 15000 + 0.9);
    for (const g of wind.gusts) { const u = (t - (g.t0 + x / g.v)) / g.d; if (u > -3 && u < 3) w += g.s * Math.exp(-u * u * 2); }
    return clamp(w, 0, 1.1);
  }
  const sway = new Map();
  function swayOf(key, a, t) {
    let s = sway.get(key);
    if (!s) {
      const big = clamp((a.w * a.h) / 30000, 0, 1);
      s = { t, x: a.x + a.w / 2, f: rnd(0.32, 0.5) - 0.14 * big, z: rnd(0.12, 0.32), k: rnd(0.6, 1.15), l: 0.2, v: 0, fl: rnd(0.008, 0.014), fp: rnd(0, 6.3), ph: rnd(0, 48), sp: rnd(0.75, 1.25) };
      sway.set(key, s);
    }
    if (t !== s.t) {
      const dt = Math.min(0.5, Math.max(0, (t - s.t) / 1000)); s.t = t;
      const target = 0.04 + s.k * windAt(t, s.x) + 0.025 * Math.sin(t * s.fl + s.fp), om = 2 * Math.PI * s.f;
      for (let i = 0, h = dt / 4; i < 4; i++) { s.v += (om * om * (target - s.l) - 2 * s.z * om * s.v) * h; s.l += s.v * h; }
      if (s.l < 0) { s.l = 0; s.v = Math.abs(s.v) * 0.3; }
    }
    return s;
  }
  function frameOf(a, t) {
    const n = a.frames || 1;
    if (n <= 1) return 0;
    const key = keyOf(a);
    if (key?.startsWith('palm')) { const s = swayOf(key, a, t); return Math.round((Math.acos(clamp(1 - 2 * Math.min(s.l, 1), -1, 1)) / Math.PI) * (n / 2)) % n; }
    if (key) { const s = swayOf(key, a, t); return Math.floor((t / 1000) * (a.fps || 12) * s.sp + s.ph) % n; }
    return Math.floor((t / 1000) * (a.fps || 12)) % n;
  }
  function sheetDraw(g, a, f, dx, dy, dw, dh) {
    const cols = a.cols || 1, fw = a.im.width / cols, fh = a.im.height / (a.rows || 1);
    g.drawImage(a.im, (f % cols) * fw, Math.floor(f / cols) * fh, fw, fh, dx, dy, dw, dh);
  }

  // Rain uses world pixels, like the club's 12 fps road sheets. Their drops span
  // 2–4 native pixels and move about two native pixels between successive exposures.
  // Keeping the rain on the tall scene makes a camera pan travel through it.
  const rainColors = ['#d3d9ff', '#ffd2ec', '#a7dded', '#ffe1a0'];
  let drops = [], rings = [];
  function prepareRain() {
    let seed = 93743;
    const sample = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    for (let row = 0; row < cv.height + 38; row += 25) for (let col = -8; col < cv.width; col += 29) {
      const x = col + sample() * 29, y = row + sample() * 25;
      const nearFire = Math.hypot(x - FIRE[0] / 2, y - (FIRE[1] - CLUB_H) / 2) < 80;
      drops.push({ x, y, phase: sample(), speed: 18 + sample() * 14, span: 25 + sample() * 20,
        length: 2 + Math.floor(sample() * 3), color: nearFire && sample() < 0.6 ? 3 : Math.floor(sample() * 3),
        alpha: 0.28 + sample() * 0.42 });
    }
    if (!shore) return;
    // Sample the measured shore independently at each landing point. Some drops
    // hit wet sand just above the break, the others land farther out in the water.
    for (let x = 4; x < cv.width; x += 16) {
      const xx = Math.round(x + sample() * 13);
      const edge = shore.cols[clamp(Math.round((xx * 2 - shore.x0) / shore.sx / 4), 0, shore.cols.length - 1)];
      if (!Number.isFinite(edge)) continue;
      const top = (edge - CLUB_H) / 2;
      for (let y = top - 13 + sample() * 8; y < cv.height; y += 14 + sample() * 16) {
        rings.push({ x: xx, y: Math.round(y), sand: y < top, speed: 0.38 + sample() * 0.26,
          phase: sample(), width: 3 + sample() * 5 });
      }
    }
  }
  function drawRain(t, x0, x1, y0, y1) {
    const rain = C.weather.rain;
    if (rain < 0.006) return;
    const seconds = Math.floor(t * 0.012) / 12;
    for (const r of rings) {
      if (r.x < x0 - 8 || r.x > x1 + 8 || r.y < y0 - 2 || r.y > y1 + 2) continue;
      const p = (seconds * r.speed + r.phase) % 1;
      if (p > 0.42) continue;
      const u = p / 0.42, rx = Math.round(1 + r.width * u), ry = Math.max(1, Math.round(rx * 0.29));
      ctx.globalAlpha = rain * (1 - u) * (r.sand ? 0.66 : 0.83);
      ctx.fillStyle = r.sand ? '#ffd6aa' : '#f6d2f3';
      ctx.fillRect(r.x - rx + 1, r.y + ry, rx * 2 - 1, 1);
      ctx.fillRect(r.x - rx, r.y, 1, ry);
      ctx.fillRect(r.x + rx, r.y, 1, ry);
      ctx.globalAlpha *= 0.55;
      ctx.fillRect(r.x - rx + 1, r.y - ry, rx * 2 - 1, 1);
    }
    drawDrops(ctx, t, x0, x1, y0, y1);
  }
  function drawDrops(g, t, x0, x1, y0, y1) {
    const rain = C.weather.rain;
    if (rain < 0.006) return;
    const seconds = Math.floor(t * 0.012) / 12;
    for (const d of drops) {
      if (d.x < x0 - 8 || d.x > x1 + 8 || d.y < y0 - d.span || d.y > y1 + d.span) continue;
      const p = (seconds * d.speed / d.span + d.phase) % 1;
      const x = Math.round(d.x + p * d.span * 0.17), y = Math.round(d.y + (p - 0.5) * d.span);
      const a = rain * d.alpha * Math.min(1, p * 7, (1 - p) * 7, Math.max(0, y / 16));
      g.fillStyle = rainColors[d.color];
      g.globalAlpha = a * 0.55; g.fillRect(x - 1, y - d.length, 1, 2);
      g.globalAlpha = a; g.fillRect(x, y - d.length + 2, 1, d.length - 1);
    }
    g.globalAlpha = 1;
  }
  function draw(t) {
    if (!cv || t - lastDraw < 1000 / 24) return;
    // only what the camera sees (8 Dec 2026: on the way back up the beach redrew all 147 pieces, both looks during the
    // sunset fade, though most were already off screen; that and the club's first redraw were the stutter)
    const cam = C.cam, hw = 960 / cam.z + 40, hh = 540 / cam.z + 40;
    const vx0 = cam.x - hw, vx1 = cam.x + hw, vy0 = cam.y - hh, vy1 = cam.y + hh;
    if (vy1 <= CLUB_H) return;
    lastDraw = t - (t - lastDraw) % (1000 / 24);
    const seen = (a) => a.x < vx1 && a.x + a.w > vx0 && a.y < vy1 && a.y + a.h > vy0;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const cy0 = Math.max(0, Math.floor((vy0 - CLUB_H) / 2)), cy1 = Math.min(cv.height, Math.ceil((vy1 - CLUB_H) / 2));
    ctx.clearRect(0, cy0, cv.width, cy1 - cy0);
    for (const a of P.assets) {
      if (a.dom || a.draw === 'page' || a.y + a.h <= CLUB_H || !seen(a)) continue;
      const al = stateAlpha(a);
      if (al <= 0.003) continue;
      ctx.globalAlpha = clamp(al * (a.gain ?? 1), 0, 1);   // (the pack's light circuits carry their own flicker, phase-locked to the loops)
      ctx.globalCompositeOperation = a.kind === 'light' || a.blend === 'lighter' || a.blend === 'add' ? 'lighter' : 'source-over';
      sheetDraw(ctx, a, frameOf(a, t), a.x / 2, (a.y - CLUB_H) / 2, a.w / 2, a.h / 2);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (boxArt && !boxArt.onVideo) ctx.drawImage(boxArt.shadow.im, boxArt.x + boxArt.shadow.offset[0], boxArt.y + boxArt.shadow.offset[1]);
    drawRain(t, vx0 / 2, vx1 / 2, cy0, cy1);
    paintBox(t);
    for (const o of occl) {
      const on = holdoutOn(o.a);
      if (on !== o.on) { o.on = on; o.c.style.display = on ? 'block' : 'none'; }
      if (!on || !seen(o.a)) continue;
      const { a, c, g } = o;
      g.globalCompositeOperation = 'copy';
      g.drawImage(cv, a.x / 2, (a.y - CLUB_H) / 2, c.width, c.height, 0, 0, c.width, c.height);
      g.globalCompositeOperation = 'destination-in';
      // the piece's own shape at this frame: a swaying palm, a fluttering umbrella and a flame have 48-frame sheets
      // (8 Dec 2026, owner: the umbrellas looked dotted: the whole 8x6 sheet was squeezed into one piece's mask)
      sheetDraw(g, a, frameOf(a, t), 0, 0, c.width, c.height);
    }
  }

  // ---------- chatters ----------
  // (8 Dec 2026, owner's beach list: new chatters come straight onto the beach, they hang out at the fire, the net, the
  // towels and in the water and move between them now and then, the quietest walk off the beach when it is full,
  // waders stand waist-deep with a ripple, and only the panel's number of jannies rake the sand, walking about)
  const free = (w) => !w.leaving && C.walkers.get(w.key) === w && !(w.hold > 0);
  // (Terra QA2, 9 Dec 2026: nine returning chatters stacked on the one exit point) with a lane, everyone steps in on
  // their own side of the door and a little way into the room
  function clubExit(lane) {
    const r = P.s.route[0];
    if (!r) return [560, 1000];
    const y = Math.min(r[1], CLUB_H - 20);
    return C.nearestClear(lane === undefined ? [r[0], y] : [r[0] + lane * 60 + rnd(-12, 12), y - rnd(0, 60)]);
  }
  function inPoly(x, y, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  const inSand = (x, y) => (P.s.sand ? inPoly(x, y, P.s.sand) : true);
  // where the water starts, per 8 stage px column (8 Dec 2026): the first height from which the beach picture stays
  // water (blue over red, or blue well over green: the sunset's magenta shallows) for the next 40 px; single pixels
  // lie (shadows, torch reflections). (owner, 8 Dec 2026: chatters waded on dry sand mid-screen and at the top) The
  // water is the block that reaches the picture's bottom edge, counted upwards until it stops: the topmost blue-ish
  // patch anywhere in a column (the lifeguard tower's glass and shade) had made x 990-1140 "sea" from y ~1930 down,
  // the bonfire included. Then a median over 13 columns irons out the tower's legs and the foam.
  let shore = null;
  function findShore() {
    // the beach's own picture, the lowest sunset base (the park's sunset picture also lies below the club and was taken
    // first: the "sea" came from the park's blue paths and lawns)
    const a = P.assets.filter((x) => x.kind === 'base' && x.state === 'sunset' && x.y >= CLUB_H && x.h > 400).sort((p, q) => q.y - p.y)[0];
    if (!a) return;
    const W = a.im.width, H = a.im.height, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(a.im, 0, 0);
    const d = g.getImageData(0, 0, W, H).data, sy = a.h / H, sx = a.w / W, win = Math.round(40 / sy);
    shore = { x0: a.x, sx, cols: [] };
    for (let cx = 0; cx < W; cx += 4) {
      const wet = new Uint8Array(H);
      for (let y = 0; y < H; y++) { const i = (y * W + cx) * 4, r = d[i], gg = d[i + 1], b = d[i + 2]; wet[y] = b > r || b > gg + 25 ? 1 : 0; }
      let run = 0, at = null;
      for (let y = H - 1; y >= 0; y--) {
        run += wet[y]; if (y + win < H) run -= wet[y + win];
        if (y + win > H) continue;
        if (run >= win * 0.85) at = y; else if (at != null) break;
      }
      shore.cols.push(at == null ? Infinity : a.y + at * sy);
    }
    const raw = shore.cols.slice();
    shore.cols = raw.map((_, k) => { const v = raw.slice(Math.max(0, k - 6), k + 7).sort((p, q) => p - q); return v[v.length >> 1]; });
  }
  const isWater = (x, y) => { if (!shore) return false; const k = clamp(Math.round((x - shore.x0) / shore.sx / 4), 0, shore.cols.length - 1); return y >= shore.cols[k] + 4; };
  // onto the sand: from off screen at either end of the beach, or down the timber ladder from the park
  function beachEntry() {
    const r = Math.random(), R = P.s.route;
    if (r < 0.2 && R.length > 3) return { at: R[R.length - 3], via: R.slice(-2) };
    const left = r < 0.6;
    for (let k = 0; k < 40; k++) { const x = left ? rnd(20, 120) : rnd(1800, 1900), y = rnd(1960, 2330); if (inSand(x, y)) return { at: [x, y], via: [] }; }
    return { at: [left ? 60 : 1860, 2150], via: [] };
  }
  // the big things on the sand a straight walk must go round (the fire ring, the lifeguard tower's piers)
  const ROUND = [[1053, 2238, 78], [1059, 1998, 96], [BOX[0], BOX[1] - 6, 39]];
  // A segment touching an occupied activity spot may enter its obstacle on the final
  // approach (or leave it on return). It must travel away from the center on exit.
  function clearSandPath(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], length2 = dx * dx + dy * dy;
    if (!length2) return true;
    return ROUND.every(([cx, cy, r]) => {
      const t = ((cx - a[0]) * dx + (cy - a[1]) * dy) / length2;
      if (t <= 0 || t >= 1) return true;
      return Math.hypot(a[0] + t * dx - cx, a[1] + t * dy - cy) >= r;
    });
  }
  // Neighboring points on each ring have enough clearance for the whole chord.
  const corners = ROUND.flatMap(([x, y, r]) => Array.from({ length: 12 }, (_, i) => {
    const angle = i * Math.PI / 6;
    return [x + (r + 10) * Math.cos(angle), y + (r + 10) * Math.sin(angle)];
  }));
  function detour(x0, y0, x1, y1) {
    const from = [x0, y0], to = [x1, y1];
    if (clearSandPath(from, to)) return [];
    const points = [from, ...corners, to], end = points.length - 1;
    const dist = points.map(() => Infinity), prev = [], visited = new Set();
    dist[0] = 0;
    for (;;) {
      let i = -1;
      for (let j = 0; j <= end; j++) if (!visited.has(j) && (i < 0 || dist[j] < dist[i])) i = j;
      if (i === end || i < 0 || !Number.isFinite(dist[i])) break;
      visited.add(i);
      for (let j = 1; j <= end; j++) {
        if (visited.has(j) || !clearSandPath(points[i], points[j])) continue;
        const d = dist[i] + Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
        if (d < dist[j]) { dist[j] = d; prev[j] = i; }
      }
    }
    const via = [];
    for (let i = prev[end]; i > 0; i = prev[i]) via.unshift(points[i]);
    return via;
  }
  function walkTo(w, x, y, slow = 1, via = []) {
    w.atMark = false; w.pause = 0; w.slow = slow;
    w.path = [...via, ...detour(via.at(-1)?.[0] ?? w.x, via.at(-1)?.[1] ?? w.y, x, y)];
    w.tx = x; w.ty = y;
  }
  // spot keys match the ending video's anchors.json: the beach spot ids, janny-N, overflow-N. A spot is free again
  // when its chatter left (the panel's reset, a janny off duty, the club's own removals) or went elsewhere.
  const held = (key) => { if (l5.blocked.has(key)) return true;   // (L5) under the parked coconut cart
    const w = spotsTaken.get(key); if (w && C.walkers.get(w.key) === w && w.beach?.spot?.key === key) return true; spotsTaken.delete(key); return false; };
  const ACTIVE = ['bonfire', 'court', 'towel', 'wading', 'frisbee'];
  let partyMarks = null;
  let danceSpots = [];
  const atParty = (x, y) => partyMarks?.some(([px, py]) => overlap(x, y, px, py));
  const danceOpen = () => boxArt && !partyMarks && !pending && ['beach', 'toBeach'].includes(B.mode);
  const wantsDance = (w) => free(w) && !w.jan && !w.performer && !w.couple && C.isDancer(w);
  function spotAvailable(key, x, y, not, moving) {
    if (key === not || key === 'overflow-62' || held(key) || atParty(x, y)) return false;
    if (!key.startsWith('music-')) {
      return !danceSpots.some((spot) => overlap(x, y, spot.x, spot.y) && held(spot.key));
    }
    for (const [otherKey, other] of spotsTaken) {
      if (other === moving || !held(otherKey)) continue;
      const spot = other.beach.spot;
      if (overlap(x, y, spot.x, spot.y)) return false;
    }
    return true;
  }
  function takeDance(w) {
    if (!danceOpen() || !wantsDance(w)) return null;
    const spot = danceSpots.find((s) => spotAvailable(s.key, s.x, s.y, w.beach?.spot?.key, w));
    if (!spot) return null;
    spotsTaken.set(spot.key, w);
    return spot;
  }
  function pickSpot(w, not) {
    const dance = takeDance(w);
    if (dance) return dance;
    const open = P.s.spots.filter((s) => spotAvailable(String(s.i), s.x, s.y, not));
    const act = open.filter((s) => ACTIVE.includes(s.kind));
    const list = act.length && Math.random() < 0.85 ? act : open;   // mostly something to do, sometimes just standing about
    if (list.length) { const s = list[Math.floor(Math.random() * list.length)]; spotsTaken.set(String(s.i), w); return { ...s, key: String(s.i) }; }
    const o = P.s.overflow.map((p, k) => [p, `overflow-${k + 1}`]).filter(([p, key]) => spotAvailable(key, ...p, not));
    if (o.length) { const [p, key] = o[Math.floor(Math.random() * o.length)]; spotsTaken.set(key, w); return { key, x: p[0], y: p[1], kind: isWater(p[0], p[1]) ? 'wading' : 'open' }; }
    const key = `extra-${Math.random().toString(36).slice(2, 7)}`;
    spotsTaken.set(key, w);
    return { key, x: rnd(280, 715), y: rnd(1990, 2300), kind: 'open' };
  }
  // more to do than the pack's 32 activity spots (8 Dec 2026: with 100+ chatters most stood about on open sand): a
  // second ring standing round the bonfire and two deeper rows of waders behind the pack's line, all on the sand/water
  function moreSpots() {
    findShore();
    danceSpots = DANCE_MARKS.filter((s) => dryMark([s.x, s.y]));
    const S = P.s.spots, add = [];
    for (const s of S) if (s.kind === 'open' && isWater(s.x, s.y)) s.kind = 'wading';   // an "open sand" spot in the water
    const fire = S.filter((s) => s.kind === 'bonfire');
    if (fire.length) {
      const cx = fire.reduce((a, s) => a + s.x, 0) / fire.length, cy = fire.reduce((a, s) => a + s.y, 0) / fire.length;
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + 0.3; add.push({ i: `fire-outer-${k + 1}`, x: cx + Math.cos(a) * 150, y: cy + Math.sin(a) * 70, kind: 'bonfire' }); }
    }
    const wade = S.filter((s) => s.kind === 'wading').sort((a, b) => a.x - b.x);
    for (let r = 1; r <= 2; r++) for (let k = 0; k < wade.length - 1; k++) {
      const a = wade[k], b = wade[k + 1], x = (a.x + b.x) / 2 + (r === 2 ? -20 : 0), y = (a.y + b.y) / 2 + 26 * r;
      add.push({ i: `wade-${r}-${k + 1}`, x, y, kind: 'wading' });
    }
    for (const s of add) if (inSand(s.x, s.y) && (s.kind !== 'wading' || isWater(s.x, s.y)) && !S.some((o) => Math.hypot(o.x - s.x, o.y - s.y) < 26)) S.push(s);
  }
  // a janny's next patch of sand: a free overflow point (they have keys in the ending's spot table), not in the water
  function rakeSpot(w) {
    const o = P.s.overflow.map((p, k) => [p, `overflow-${k + 1}`]).filter(([p, key]) => spotAvailable(key, ...p) && !isWater(p[0], p[1] + 10) && inSand(p[0], p[1]));
    const near = o.filter(([p]) => Math.hypot(p[0] - w.x, p[1] - w.y) < 520);
    const pool = near.length ? near : o;
    if (!pool.length) return null;
    const [p, key] = pool[Math.floor(Math.random() * pool.length)];
    spotsTaken.set(key, w);
    return { key, x: p[0], y: p[1], kind: 'rake' };
  }
  // (owner, 8 Dec 2026: "when emotes are on the water, they just stand there ... they should move around the water a
  // little bit ... from 10 seconds to 1 minute") a wader's next point: somewhere near where they went in, still in the
  // water, not on top of someone
  function wadeStep(w) {
    const b = w.beach, [hx, hy] = b.home;
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2, r = rnd(35, 130), x = hx + Math.cos(a) * r, y = hy + Math.sin(a) * r * 0.45;
      if (Math.hypot(x - w.x, y - w.y) < 30 || !isWater(x, y) || !isWater(x, y - 10)) continue;
      if ([...C.walkers.values()].some((o) => o !== w && Math.hypot(o.x - x, o.y - y) < 34)) continue;
      return [x, y];
    }
    return null;
  }
  // Join the current lane segment when a transfer changes direction. On the sand
  // everyone returns through the foot of the ladder, including people far off to one side.
  function routeSegment(w, route) {
    if (P.s.sand && inSand(w.x, w.y)) return route.length - 1;
    let nearest = 0, best = Infinity;
    for (let i = 0; i < route.length - 1; i++) {
      const a = route[i], b = route[i + 1], dx = b[0] - a[0], dy = b[1] - a[1];
      const u = clamp(((w.x - a[0]) * dx + (w.y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const d = Math.hypot(w.x - a[0] - dx * u, w.y - a[1] - dy * u);
      if (d < best) { best = d; nearest = i; }
    }
    return nearest;
  }
  const inClub = (w) => w.y < CLUB_H - 30 && !(P.s.crosswalk && inPoly(w.x, w.y, P.s.crosswalk));
  const FIRE = [1053, 2238];
  const POSES = {
    // ready stance, a jump as they hit the ball (stepBall sets cheerUntil)
    court: (ph, w) => (t) => (w.cheerUntil > t ? { bob: Math.sin(Math.PI * clamp(1 - (w.cheerUntil - t) / 450, 0, 1)) * 14, tilt: Math.sin(t / 90) * 3 } : { bob: Math.abs(Math.sin(t / 380 + ph)) * 2.5, tilt: Math.sin(t / 760 + ph) * 3 }),
    frisbee: (ph) => (t) => ({ bob: Math.abs(Math.sin(t / 420 + ph)) * 5, tilt: Math.sin(t / 840 + ph) * 6 }),
    // sun lounging: lying on the towel (owner, 8 Dec 2026), breathing
    towel: (ph, w) => { const side = w.lie || (w.lie = Math.random() < 0.5 ? -1 : 1); return (t) => ({ bob: -1 + Math.abs(Math.sin(t / 2600 + ph)) * 0.5, tilt: side * 74 }); },
    bonfire: (ph) => (t) => ({ bob: Math.abs(Math.sin(t / 700 + ph)) * 1.5, tilt: Math.sin(t / 1400 + ph) * 6 }),
    open: (ph) => (t) => ({ bob: Math.abs(Math.sin(t / 950 + ph)) * 1, tilt: Math.sin(t / 1900 + ph) * 2 }),
    rake: (ph) => (t) => ({ bob: Math.abs(Math.sin(t / 230 + ph)) * 1.5, tilt: Math.sin(t / 230 + ph) * 7 }),
  };
  // waders (owner, 8 Dec 2026): half under water, standing, a ripple round them; deeper as they walk in
  const WADE = 0.45;
  function wadePose(w) {
    const ph = Math.random() * 6.3;
    return (t) => {
      const sp = w.beach?.spot;
      const d = sp ? Math.hypot(sp.x - w.x, sp.y - w.y) : 99;
      const k = WADE * (w.beach?.wet && isWater(w.x, w.y) ? 1 : clamp(1 - d / 70, 0, 1));
      setWade(w, k);
      return { bob: -k * (w.emH || 64) + (k > 0.3 ? Math.sin(t / 650 + ph) * 1.2 : 0), tilt: Math.sin(t / 1300 + ph) * 2.5 };
    };
  }
  function setWade(w, k) {
    k = Math.round(k * 40) / 40;
    if (k === (w.wade || 0)) return;
    w.wade = k;
    const cut = -k * (w.emH || 64);
    w.bsc.style.clipPath = k > 0 ? `polygon(-600px -2000px, 600px -2000px, 600px ${cut.toFixed(1)}px, -600px ${cut.toFixed(1)}px)` : '';
    w.sh.style.display = k > 0.12 ? 'none' : '';
    let r = w.el.querySelector('.bw-rip');
    if (k > 0.12 && !r) {
      r = document.createElement('div'); r.className = 'bw-rip';
      r.innerHTML = '<i></i><i></i><b></b>';
      w.el.insertBefore(r, w.el.firstChild);
    } else if (k <= 0.12 && r) r.remove();
    if (r) r.style.setProperty('--rw', `${Math.round(((w.em?.offsetWidth || 60) * C.SIZE * 0.95) / 2) * 2}px`);
  }
  function unwade(w) { if (w.wade) setWade(w, 0); w.wade = 0; }
  function addRippleStyle() {
    if (document.getElementById('bw-rip-css')) return;
    const st = document.createElement('style'); st.id = 'bw-rip-css';
    st.textContent = `.bw-rip{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}
.bw-rip i,.bw-rip b{position:absolute;left:calc(var(--rw,56px)/-2);top:-5px;width:var(--rw,56px);height:10px;border-radius:50%;box-sizing:border-box}
.bw-rip b{border:2px solid rgba(255,236,214,.75);border-top-color:rgba(255,236,214,.35);background:rgba(120,210,230,.18)}
.bw-rip i{border:2px solid rgba(255,240,225,.55);animation:bwrip 2.4s linear infinite;opacity:0}
.bw-rip i+i{animation-delay:1.2s}
@keyframes bwrip{0%{transform:scale(.85);opacity:.8}100%{transform:scale(1.9,1.6);opacity:0}}`;
    document.head.append(st);
  }
  function face(w, dir) { if (w.em && w.emote?.name && dir) C.SB.faceEmote(w.em, w.emote.name, dir); }
  function arrive(w, t = performance.now()) {   // on their spot: their activity
    const b = w.beach; b.there = true; w.slow = 1;
    const sp = b.spot;
    b.until = t + (w.jan ? rnd(7, 15) : rnd(70, 180)) * 1000;   // how long before they may move on
    if (sp.kind === 'wading') { b.wet = true; b.home = [sp.x, sp.y]; b.wander = t + rnd(10, 60) * 1000; return; }   // (its pose is on since they set off)
    if (sp.kind === 'dance') {
      w.pose = null;
      b.danceEmote = w.emote.name;
      w.move = MOVES[Math.floor(Math.random() * MOVES.length)];
      face(w, BOX[0] - w.x);
      return;
    }
    w.pose = (POSES[sp.kind] || POSES.open)(Math.random() * 6.3, w);
    if (sp.kind === 'bonfire') { face(w, FIRE[0] - sp.x); if (!/outer/.test(sp.i)) w.zy = sp.y + 18; }   // on the stump: in front of it, not buried behind
    else if (sp.facing === 'left' || sp.facing === 'right') face(w, sp.facing === 'left' ? -1 : 1);
  }
  function setOff(w, spot, slow, via) {   // head for a beach spot along the sand
    w.beach = { spot, there: false };
    unwade(w); w.zy = undefined;
    walkToSpot(w, spot, slow, via);
    w.pose = spot.kind === 'wading' ? wadePose(w) : null;
  }
  function walkToSpot(w, spot, speed, via = []) {
    const from = via.at(-1) || [w.x, w.y];
    if ((spot.kind === 'dance' || limboLane) && inSand(...from)) stageWalk(w, [spot.x, spot.y], speed, via);
    else walkTo(w, spot.x, spot.y, speed, via);
  }

  // The beach already scripts each chatter. A show temporarily owns that same walker,
  // with no regular spot reserved, until the regular beach activity takes over again.
  const onSand = (w) => !!w.beach && !w.beach.back && !w.beach.gone && !w.leaving && inSand(w.x, w.y);
  const canCast = (w) => onSand(w) && free(w) && !w.beach.show && !w.jan && !w.couple && !w.performer;
  // The park pack gives each post, stair and the volleyball net its own convex
  // footprint. A crowd coming from all sides needs to pass around those as well
  // as the two large obstacles in the ordinary beach routes.
  let showPaths;
  function buildShowPaths(extra = []) {
    const nodes = [...corners], obstacles = [...P.s.sandObstacles, ...extra].map((poly) => {
      const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
      const bounds = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      const cx = (bounds[0] + bounds[2]) / 2, cy = (bounds[1] + bounds[3]) / 2;
      const stride = Math.max(1, Math.floor(poly.length / 8));
      for (let i = 0; i < poly.length; i += stride) {
        const dx = xs[i] - cx, dy = ys[i] - cy, k = 1.12 + 3 / (Math.hypot(dx, dy) || 1);
        nodes.push([cx + dx * k, cy + dy * k]);
      }
      return { poly, bounds };
    });
    const side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const clear = (a, b) => {
      if (!clearSandPath(a, b)) return false;
      for (const { poly, bounds: [left, top, right, bottom] } of obstacles) {
        if (Math.max(a[0], b[0]) < left || Math.min(a[0], b[0]) > right ||
            Math.max(a[1], b[1]) < top || Math.min(a[1], b[1]) > bottom) continue;
        // A seated guest may start inside their own activity's footprint.
        if (inPoly(...a, poly) || inPoly(...b, poly)) continue;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
          const v = poly[j], w = poly[i];
          if (side(a, b, v) * side(a, b, w) < 0 && side(v, w, a) * side(v, w, b) < 0) return false;
        }
      }
      return true;
    };
    // Overlapping stair and tower footprints share a perimeter. Interior vertices
    // are never used as shortcuts through the footprint they happen to lie inside.
    const valid = nodes.filter((p) => ROUND.every(([cx, cy, r]) => Math.hypot(p[0] - cx, p[1] - cy) >= r) &&
      obstacles.every(({ poly }) => !inPoly(...p, poly)));
    const links = valid.map(() => []);
    for (let i = 0; i < valid.length; i++) for (let j = 0; j < i; j++) if (clear(valid[i], valid[j])) {
      const len = Math.hypot(valid[i][0] - valid[j][0], valid[i][1] - valid[j][1]);
      links[i].push([j, len]); links[j].push([i, len]);
    }
    return { clear, nodes: valid, links };
  }
  function showDetour(from, to, paths = showPaths) {
    const { clear, nodes, links } = paths;
    if (clear(from, to)) return [];
    const prev = nodes.map(() => -1), used = new Set();
    const dist = nodes.map((p) => clear(from, p) ? Math.hypot(from[0] - p[0], from[1] - p[1]) : Infinity);
    let best = Infinity, end = -1;
    for (;;) {
      let i = -1;
      for (let j = 0; j < nodes.length; j++) if (!used.has(j) && (i < 0 || dist[j] < dist[i])) i = j;
      if (i < 0 || dist[i] >= best) break;
      used.add(i);
      const p = nodes[i], through = dist[i] + Math.hypot(p[0] - to[0], p[1] - to[1]);
      if (through < best && clear(p, to)) { best = through; end = i; }
      for (const [j, len] of links[i]) if (dist[i] + len < dist[j]) { dist[j] = dist[i] + len; prev[j] = i; }
    }
    if (end < 0) return detour(...from, ...to);
    const path = [];
    for (let i = end; i >= 0; i = prev[i]) path.unshift(nodes[i]);
    return path;
  }
  function stageWalk(w, to, speed = 1, via = []) {
    const from = via.at(-1) || [w.x, w.y];
    w.atMark = false; w.pause = 0; w.slow = speed;
    const paths = limboLane && w !== limboLane.w ? limboLane.paths : showPaths;
    w.path = [...via, ...showDetour(from, to, paths)];
    [w.tx, w.ty] = to;
  }
  const dryMark = ([x, y]) => inSand(x, y) && !isWater(x, y + 12) &&
    ROUND.every(([cx, cy, r]) => Math.hypot(x - cx, y - cy) > r + 12) &&
    P.s.sandObstacles.every((poly) => !inPoly(x, y, poly));
  function showPoint(p) {
    if (dryMark(p)) return p;
    for (let r = 12; r <= 300; r += 12) {
      for (let i = 0; i < 24; i++) {
        const a = i * Math.PI / 12, near = [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)];
        if (dryMark(near)) return near;
      }
    }
    return showCenter('sand');
  }
  function showCenter(kind) {
    if (kind === 'party') return FIRE.slice();
    if (kind === 'leader') {
      // Turn west at the foot of the park ladder. The welcoming crowd fits
      // above the court here, in front of the camera and clear of tower masks.
      const [x, y] = P.s.route.at(-1) || [904, 1846];
      return [x - 296, y + 46];
    }
    if (kind === 'limbo') {
      const s = P.s.spots.find((sp) => sp.i === 'open-sand-9');
      return s ? [s.x, s.y] : [824, 2173];
    }
    // The full duel horseshoe needs 424 px of clear frontage. North of the
    // east disc court it fits above the painted cones and away from the tower
    // stairs and umbrella canopies, including spectators' heads and names.
    const disc = P.s.spots.find((sp) => sp.i === 'frisbee-3');
    return disc ? [disc.x + 13, disc.y - 48] : [1552, 1896];
  }
  function holdForShow(w) {
    if (!w || w.beach?.show || C.walkers.get(w.key) !== w) return;
    actorElements.set(w.el, w);
    const former = w.beach?.spot;
    if (former) release(former.key, w);
    else C.cast(w, [w.x, w.y]); // also frees a seat/group for a newly arrived VIP
    unwade(w);
    w.beach = { show: true, former };
    w.script = true; w.queued = false; w.upAt = 0; w.departAt = null;
    w.pose = null; w.zy = undefined; w.path = [];
    w.tx = w.x; w.ty = w.y; w.atMark = true; w.pause = 9999; w.slow = 1;
  }
  function releaseFromShow(w) {
    if (!w?.beach?.show || C.walkers.get(w.key) !== w) return;
    const former = w.beach.former;
    C.release(w);
    w.script = true;
    const dance = takeDance(w);
    const available = former && former.kind !== 'dance' && spotAvailable(former.key, former.x, former.y);
    const spot = dance || (available ? former : (w.jan && rakeSpot(w)) || pickSpot(w));
    spotsTaken.set(spot.key, w);
    const route = spread(P.s.route, w.lane ?? 0);
    const via = inSand(w.x, w.y) ? [] : route.slice(routeSegment(w, route) + 1);
    setOff(w, spot, 1, via);
  }

  // A low contestant disappears behind someone standing just past the bar.
  // Route walkers around the set and temporarily give up a spot inside the
  // crossing lane. Jannies use their own walker, emote and reservation rules.
  let limboLane = null, savedLimboPaths = null;
  function beginLimbo(w, marks) {
    endLimbo();
    const [x, y] = marks.under;
    const left = x - 112, right = x + 112;
    const top = Math.min(marks.from[1], marks.to[1]) - 33, bottom = Math.max(marks.from[1], marks.to[1]) + 58;
    if (!savedLimboPaths || savedLimboPaths.x !== x || savedLimboPaths.top !== top || savedLimboPaths.bottom !== bottom) {
      const poly = [[left, top], [right, top], [right, bottom], [left, bottom]];
      savedLimboPaths = { x, top, bottom, paths: buildShowPaths([poly]) };
    }
    limboLane = { w, left, right, top, bottom, paths: savedLimboPaths.paths,
      inside: ([px, py]) => px >= left && px <= right && py >= top && py <= bottom,
      displaced: new Set(), rerouted: new Map(), checked: new WeakMap() };
  }
  function clearLimboLane() {
    const lane = limboLane;
    if (!lane) return;
    const intersects = (a, b) => {
      let enter = 0, leave = 1;
      for (const [axis, low, high] of [[0, lane.left, lane.right], [1, lane.top, lane.bottom]]) {
        const delta = b[axis] - a[axis];
        if (!delta) { if (a[axis] < low || a[axis] > high) return false; continue; }
        const u = (low - a[axis]) / delta, v = (high - a[axis]) / delta;
        enter = Math.max(enter, Math.min(u, v)); leave = Math.min(leave, Math.max(u, v));
        if (enter > leave) return false;
      }
      return true;
    };
    for (const w of C.walkers.values()) {
      const b = w.beach;
      if (!b || b.show || b.back || w.couple || lane.checked.get(w) === w.path || !inSand(w.x, w.y)) continue;
      const to = [w.tx, w.ty], at = [w.x, w.y];
      if (lane.inside(to)) {
        holdForShow(w);
        lane.displaced.add(w);
        if (lane.inside(at)) {
          // Use the nearest side with clear footing. Spread multiple displaced
          // guests along the perimeter just as we do for the show audience.
          const xx = clamp(w.x, lane.left, lane.right), yy = clamp(w.y, lane.top, lane.bottom);
          const exits = [[xx, lane.top - 20], [xx, lane.bottom + 20], [lane.left - 20, yy], [lane.right + 20, yy]];
          const score = (p) => Math.hypot(w.x - p[0], w.y - p[1]) +
            90 * [...lane.displaced].filter(o => o !== w && Math.hypot(o.tx - p[0], o.ty - p[1]) < 45).length;
          exits.sort((a, b) => score(a) - score(b));
          stageWalk(w, exits.find(dryMark) || showPoint(exits[0]), 1.4);
        }
      } else {
        // Avoid changing a walk that already goes around the set. A steady
        // walker retains their reservation, pose and intended destination.
        const path = [at, ...(w.path || []), to];
        const crosses = path.some((p, i) => i && intersects(path[i - 1], p));
        if (crosses) {
          stageWalk(w, to, w.slow || 1);
          lane.rerouted.set(w, w.path);
        }
      }
      lane.checked.set(w, w.path);
    }
  }
  function limboReady() {
    return !limboLane || ![...C.walkers.values()].some(w => w !== limboLane.w && w.beach &&
      limboLane.inside([w.x, w.y]));
  }
  function endLimbo() {
    const lane = limboLane;
    if (!lane) return;
    limboLane = null;
    for (const w of lane.displaced) releaseFromShow(w);
    for (const [w, path] of lane.rerouted) {
      if (C.walkers.get(w.key) !== w || w.path !== path || w.atMark) continue;
      if (w.beach?.spot?.kind === 'dance') walkToSpot(w, w.beach.spot, w.slow || 1);
      else walkTo(w, w.tx, w.ty, w.slow || 1);
    }
  }
  B.show = {
    candidates: () => [...C.walkers.values()].filter(canCast),
    hold: holdForShow, release: releaseFromShow, point: showPoint, center: showCenter,
    move: stageWalk, beginLimbo, limboReady, endLimbo,
    beginParty: (marks) => { partyMarks = marks; },
    endParty: () => { partyMarks = null; },
    entry: () => P.s.route.slice(-4),
    tower: () => P.s.lifeguard || [1128, 2007],
  };
  // send one chatter down to the beach: out of the club by its own routes, then the crossing (from where they are if
  // already outside); instant = straight onto their spot (a page reloaded at the beach)
  function toBeach(w, instant = false) {
    actorElements.set(w.el, w);
    if (w.queued) w.queued = false;
    const old = w.beach?.spot?.key;
    if (old != null) release(old, w);
    const spot = w.jan ? (rakeSpot(w) || pickSpot(w)) : pickSpot(w);
    w.lane = w.lane ?? rnd(-1, 1);
    if (instant) {
      C.cast(w, [w.x, w.y]); w.path = []; w.x = w.tx = spot.x; w.y = w.ty = spot.y;
      w.beach = { spot, there: false }; w.atMark = true; w.pause = 9999;
      if (spot.kind === 'wading') w.pose = wadePose(w);
      arrive(w); return;
    }
    const route = spread(P.s.route, w.lane);
    let via;
    if (inClub(w)) {
      const exit = clubExit();
      C.cast(w, exit);
      via = [...w.path, exit, ...route];
    } else {
      C.cast(w, [w.x, w.y]);
      via = route.slice(routeSegment(w, route) + 1);
    }
    walkToSpot(w, spot, TRIP, via);
    w.beach = { spot, there: false };
    w.pose = spot.kind === 'wading' ? wadePose(w) : null;
  }
  // someone who comes into chat while the stream is at the beach: onto the sand at once (owner, 8 Dec 2026), not out
  // of the club and down the park
  function arriveDirect(w) {
    actorElements.set(w.el, w);
    if (w.queued) w.queued = false;
    const e = beachEntry(), spot = w.jan ? (rakeSpot(w) || pickSpot(w)) : pickSpot(w);
    C.cast(w, e.at);
    w.x = e.at[0]; w.y = e.at[1];
    setOff(w, spot, 1, e.via);
  }
  // full beach: the quietest walks off the nearer end of the beach and is gone there (instead of fading on the spot)
  function walkOff(w) {
    if (w.beach?.spot) release(w.beach.spot.key, w);
    unwade(w); w.pose = null; w.zy = undefined;
    const x = w.x < 960 ? -40 : 1960;
    w.beach = { gone: true };
    walkTo(w, x, clamp(w.y, 1960, 2330), 1.15);
  }
  // Club removals detach the element and delete its map entry in the same turn.
  // Moving an actor between the people and ending layers keeps the entry intact.
  const actorElements = new WeakMap();
  const removedActors = new MutationObserver((changes) => {
    for (const change of changes) for (const el of change.removedNodes) {
      const w = actorElements.get(el);
      if (w && C.walkers.get(w.key) !== w) forgetWalker(w);
    }
  });
  function forgetWalker(w) {
    lowerName(w);
    if (w.beach?.spot) release(w.beach.spot.key, w);
    w.beach = null; w.upAt = 0; w.departAt = null;
    wanted.delete(w);
    if (ball?.fly?.to === w) ball.fly = null;
    if (couple?.who.includes(w)) couple.who = couple.who.filter((actor) => actor !== w);
    w.couple = null; w.headOn = null;
    actorElements.delete(w.el);
  }
  B.forgetWalker = forgetWalker;
  function remove(w) {
    forgetWalker(w);
    C.walkers.delete(w.key);
    w.el.style.transition = 'opacity 0.6s'; w.el.style.opacity = '0';
    setTimeout(() => w.el.remove(), 700);
  }
  function toClub(w) {
    if (!w.beach) return;
    if (w.beach.gone) { finishExit(w); return; }
    if (w.beach.spot) release(w.beach.spot.key, w);
    unwade(w); w.zy = undefined;
    w.pose = null; w.atMark = false; w.pause = 0;
    if (inClub(w)) { w.beach = null; w.slow = 1; w.path = []; w.tx = w.x; w.ty = w.y; C.release(w); return; }   // never left
    const lane = w.lane ??= rnd(-1, 1), route = spread(P.s.route, lane);
    const via = route.slice(0, routeSegment(w, route) + 1).reverse();
    const exit = clubExit(lane);
    w.path = via.length ? [...detour(w.x, w.y, ...via[0]), ...via] : [];
    [w.tx, w.ty] = exit; w.slow = TRIP;
    w.beach = { back: true };
  }
  function release(key, w) { if (spotsTaken.get(key) === w) spotsTaken.delete(key); }
  // The crosswalk is 46 px wide; the park path and ladder are about 60 px wide.
  // Keep the lane continuous at their joins. The first point lies on the crosswalk's end cap.
  function spread(route, lane) {
    return route.map((p, i) => {
      const a = route[Math.max(0, i - 1)], b = route[Math.min(route.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      const off = lane * (i < 6 ? 18 : 24), inset = i === 0 ? 2 : 0;
      return [p[0] + (dx * inset - dy * off) / d, p[1] + (dy * inset + dx * off) / d];
    });
  }
  function finishExit(w) { if (w.beach.jan) janBack(w); else remove(w); }
  // a janny the beach no longer needs, at the end of the beach: back in the club (out of sight), where the club's own
  // janny rounds take over (8 Dec 2026, Terra QA finding 5: it was deleted instead)
  function janBack(w) { restoreActorLayer(w); w.beach = null; [w.x, w.y] = clubExit(); w.tx = w.x; w.ty = w.y; w.path = []; w.slow = 1; C.release(w); }
  // (Terra QA finding 1, 8 Dec 2026) the camera is back in the club before everyone has walked back up: keep handing
  // the late ones back to the club (and anyone still waiting to set off) until nobody is left from the beach
  function settleReturns(t) {
    for (const w of C.walkers.values()) {
      if (!w.beach && !w.upAt) continue;
      if (C.walkers.get(w.key) !== w) continue;
      if (w.upAt && t >= w.upAt) { w.upAt = 0; toClub(w); }
      const b = w.beach;
      if (!b) continue;
      if (b.gone) { if (w.atMark) { finishExit(w); } }
      else if (b.back) { if (w.atMark) { w.beach = null; w.slow = 1; C.release(w); } }
      else if (!w.upAt) toClub(w);
    }
  }
  // jannies on the beach: as many as the panel's "jannies" setting (the most recently chatting first); the others wait
  // in the club (out of sight) and swap in when they talk
  function wantedJannies() {
    const n = Number.isFinite(C.JAN_MIN) ? C.JAN_MIN : 2;
    // (L3) a janny on call stays on the beach until the call is over
    return new Set([...C.walkers.values()].filter((w) => w.jan && !w.leaving && C.walkers.get(w.key) === w).sort((a, b) => (!!b.beach?.l3jan - !!a.beach?.l3jan) || b.last - a.last).slice(0, n));
  }
  let janCheck = 0, wanted = new Set();
  function refreshDance(w) {
    const b = w.beach, spot = b.spot;
    if (!spot || !onSand(w) || !['toBeach', 'beach'].includes(B.mode)) return false;
    if (atParty(spot.x, spot.y) || (spot.kind === 'dance' && (!danceOpen() || !wantsDance(w)))) {
      release(spot.key, w);
      setOff(w, (w.jan && rakeSpot(w)) || pickSpot(w, spot.key), w.jan ? 0.8 : 1);
      return true;
    }
    if (spot.kind === 'dance') {
      if (!b.there || b.danceEmote === w.emote.name) return false;
      b.danceEmote = w.emote.name;
    }
    const next = takeDance(w);
    if (!next) return false;
    release(spot.key, w);
    setOff(w, next, 1);
    return true;
  }
  function stepWalkers(t) {
    const goingDown = B.mode === 'toBeach' || B.mode === 'beach' || B.mode === 'ending' || B.mode === 'ended';
    const landed = B.mode === 'beach' || B.mode === 'ending' || B.mode === 'ended';
    const playing = (B.mode === 'ending' || B.mode === 'ended') && !live;   // (live ending: the beach goes on under the video)
    if (goingDown && t > janCheck) { janCheck = t + 1000; wanted = wantedJannies(); }
    for (const w of C.walkers.values()) {
      if (C.walkers.get(w.key) !== w) continue;
      if (w.upAt && t >= w.upAt) { w.upAt = 0; if (!goingDown) toClub(w); }
      if (goingDown && !w.beach && !w.couple) {
        if (!free(w)) continue;
        if (w.jan && !wanted.has(w)) continue;   // over the beach's janny number: stays in the club
        const instant = B.mode === 'beach' && t < (B.instantUntil || 0);   // a page reloaded at the beach: everyone straight on their spots
        // came into chat after the camera left the club: straight onto the sand
        if (!instant && w.born > t0 && (landed || t > t0 + CAM_HOLD_MS + SCROLL_MS * 0.5)) { w.departAt = null; arriveDirect(w); continue; }
        if (t - w.born < 1200) continue;
        // not all at once: on the way down each has their own moment (see departDelay), counted from the command;
        // a chatter who comes in later than that walks down right away
        if (w.departAt == null) w.departAt = instant ? t : Math.max(t, t0 + departDelay());
        if (t >= w.departAt) { w.departAt = null; toBeach(w, instant); }
        continue;
      }
      const b = w.beach;
      if (!b || b.show || w.couple) continue;   // the show and the ending's couple walk their own paths
      if (b.gone) { if (w.atMark) { finishExit(w); } continue; }
      if (refreshDance(w)) continue;
      if (b.spot && !b.there && w.atMark) arrive(w, t);
      if (b.back && w.atMark) { w.beach = null; w.slow = 1; C.release(w); continue; }   // back in the club: the club takes over
      if (!landed || playing || !b.there) continue;
      // (8 Dec 2026 test: a chatter stood in the club for minutes while holding a wading spot on the beach; a club
      // routine had moved them) whoever is "on the beach" but in the club walks down again
      if (inClub(w) && !w.script && !w.performer && !w.couple) { toBeach(w); continue; }
      if (b.wet && t > b.wander && w.atMark && t < b.until) {
        b.wander = t + rnd(10, 60) * 1000;
        const p = wadeStep(w);
        if (p) { b.spot.x = p[0]; b.spot.y = p[1]; w.atMark = false; w.pause = 0; w.slow = 0.6; w.path = []; w.tx = p[0]; w.ty = p[1]; }
      }
      // a janny the beach doesn't need now: off the end of the beach, then back in the club (out of sight)
      if (w.jan && !wanted.has(w)) { walkOff(w); w.beach = { gone: true, jan: true }; continue; }
      if (b.l3 || b.l3jan) continue;   // (L3) talking to someone they were named by, or raking by a caller: stepL3Calls
      if (l3.talks.length && b.until === Infinity) continue;   // (L3) named: stays put while someone talks to them
      if (t > b.until && b.spot.kind !== 'dance') {
        if (w.jan) { const s = rakeSpot(w); if (s) { release(b.spot.key, w); setOff(w, s, 0.8); } else b.until = t + 5000; }
        else if (Math.random() < 0.45) { const s = pickSpot(w, b.spot.key); if (s && s.kind !== 'open') { release(b.spot.key, w); setOff(w, s, 1); } else { if (s) release(s.key, w); b.until = t + rnd(40, 90) * 1000; } }
        else b.until = t + rnd(40, 90) * 1000;
      }
    }
    // a janny who walked off: back in the club, where the club's own janny rounds take over
    // (only while more are here than the limit, not counting those already walking off: one at a time)
    const off = [...C.walkers.values()].filter((w) => w.beach?.gone).length;
    if (landed && !playing && C.walkers.size - off > C.MAX + 2) {
      const quiet = [...C.walkers.values()].filter((w) => w.beach?.there && !w.jan && !w.couple && !C.tierOf?.(w)).sort((a, b) => a.last - b.last)[0];   // (VIPs and supporters stay; owner 10 Dec 2026)
      if (quiet) walkOff(quiet);
    }
  }

  // the crosswalk is busy while anyone walks between the club side and the park side of Ocean Drive
  let crossingBox = null;
  function roadCrossing(r) {
    if (r.length < 3) return null;
    const pts = r.slice(0, 3), x0 = Math.min(...pts.map((p) => p[0])) - 50, x1 = Math.max(...pts.map((p) => p[0])) + 50;
    return { x0, x1, y0: Math.min(...pts.map((p) => p[1])) - 200, y1: Math.max(...pts.map((p) => p[1])) + 140 };
  }
  function stepCrossing() {
    B.crossing = null;
    if (!crossingBox) return;
    const { x0, x1, y0, y1 } = crossingBox;
    for (const w of C.walkers.values()) {
      if (w.beach && !w.beach.there && w.x >= x0 - 40 && w.x <= x1 + 40 && w.y >= y0 && w.y <= y1) {
        B.crossing = crossingBox; return;
      }
    }
  }

  // ---------- the lifeguard: a random emote with binoculars ----------
  function makeLifeguard() {
    dropLifeguard();
    const a = P.s.lifeguard; if (!a) return;
    const names = [...(C.SB.emotes?.names || [])].filter((n) => !/^(nathanWeeWoo|SPY)$/.test(n) && !/gun|blicky|knife|nuke|bomb|shoot|pistol|mop|peng|pingu/i.test(n));   // no weapons and no penguins (owner) on lifeguard duty
    if (!names.length) return;
    const name = names[Math.floor(Math.random() * names.length)];
    const h = Math.round((P.s.lifeguardH || B.ph * C.K) * C.SIZE);
    const d = document.createElement('div');
    d.className = 'beach-lifeguard';
    // on the deck: in front of the cabin, behind the front railing (the pack's tower pieces), else just below the anchor
    const cabin = P.assets.find((x) => /tower-cabin/.test(x.id)), rail = P.assets.find((x) => /tower-rail/.test(x.id));
    const zy = cabin && rail ? (cabin.base_y + rail.base_y) / 2 : cabin ? cabin.base_y + 4 : a[1] + 44;
    d.style.cssText = `position:absolute;left:${a[0]}px;top:${a[1]}px;width:0;height:0;pointer-events:none;z-index:${Math.round(zy * 8)}`;
    const em = C.SB.emoteEl(name, h);
    em.style.position = 'absolute'; em.style.left = `${-Number(em.dataset.w || h) / 2}px`; em.style.top = `${-h}px`;
    const u = Math.max(2, Math.round(h / 14));
    let bi = null, spr = null;
    const BI = { left: props['binoculars-left'], right: props['binoculars-right'], front: props['binoculars-front'] };
    if (BI.left && BI.right) {
      // the pack's binoculars (Sol M19, 8 Dec 2026: rendered in Blender, isometric, three facings), held at the face;
      // drawn for a 50 px emote, scaled with the panel's emote size
      const k = h / 50;
      spr = { k, BI };
      bi = document.createElement('img');
      bi.style.cssText = 'position:absolute;image-rendering:pixelated;pointer-events:none';
    } else {
      // (no sprites in the pack: two dark barrels with a lens glint, held in front of the face)
      bi = document.createElement('div');
      bi.style.cssText = `position:absolute;left:${-3.2 * u}px;top:${-h * 0.62}px;width:${6.4 * u}px;height:${2.6 * u}px;`;
      for (const x of [0, 3.6 * u]) {
        const b = document.createElement('div');
        b.style.cssText = `position:absolute;left:${x}px;top:0;width:${2.8 * u}px;height:${2.6 * u}px;background:#1d2433;border:${Math.max(1, u / 2)}px solid #0b0f18;border-radius:${u}px;box-shadow:inset ${u / 2}px ${u / 2}px 0 #5b7fb0`;
        bi.append(b);
      }
      const bridge = document.createElement('div');
      bridge.style.cssText = `position:absolute;left:${2.6 * u}px;top:${0.8 * u}px;width:${1.2 * u}px;height:${u}px;background:#0b0f18`;
      bi.append(bridge);
    }
    d.append(em, bi);
    C.people.append(d);
    lifeguard = { el: d, em, bi, u, h, spr, name, ph: Math.random() * 6.3, dir: Math.random() < 0.5 ? -1 : 1, next: 0 };
    note(`lifeguard: ${name}`);
  }
  function dropLifeguard() { lifeguard?.el.remove(); lifeguard = null; }
  function lookWith(L, side) {   // the binocular sprite for 'left' | 'right' | 'front', its anchor on the face
    const a = L.spr.BI[side] || L.spr.BI.right, k = L.spr.k;
    if (L.bi.dataset.side === side) return;
    L.bi.dataset.side = side;
    L.bi.src = a.im.src;
    L.bi.style.width = `${(a.w * k).toFixed(1)}px`; L.bi.style.height = `${(a.h * k).toFixed(1)}px`;
    L.bi.style.left = `${(-(a.anchor?.x ?? a.w / 2) * k + L.dir * L.h * 0.06).toFixed(1)}px`;
    L.bi.style.top = `${(-L.h * 0.6 - (a.anchor?.y ?? a.h / 2) * k).toFixed(1)}px`;
  }
  // scans the water (owner, 8 Dec 2026): looks right, then left, then right..., holding each way 2 to 4 s (never the
  // same rhythm twice); an emote with a side turns to look, the binoculars go with it; now and then straight ahead
  // at the water; a slow sway on top
  function stepLifeguard(t) {
    const L = lifeguard;
    if (!L) return;
    if (t > L.next) {
      const front = L.spr?.BI.front && L.side !== 'front' && Math.random() < 0.2;
      if (!front) L.dir = L.side === 'front' ? (Math.random() < 0.5 ? -1 : 1) : -L.dir;
      L.side = front ? 'front' : L.dir > 0 ? 'right' : 'left';
      L.next = t + rnd(2000, 4200);
      if (!front) C.SB.faceEmote(L.em, L.name, L.dir);
      if (L.spr) lookWith(L, L.side);
      else L.bi.style.transform = `translateX(${(L.dir * L.u * 0.9).toFixed(1)}px)`;
    }
    const s = Math.sin(t / 2600 + L.ph), lean = L.side === 'front' ? 0 : L.dir;
    L.el.style.transform = `translateX(${(s * 2 + lean * 1.5).toFixed(1)}px) rotate(${(s * 2 + lean * 2).toFixed(1)}deg)`;
  }

  // ---------- the volleyball (owner, 8 Dec 2026: the ball was painted into the beach, floating still over the net) ----
  // With two or more chatters at the court the ball goes back and forth over the net in arcs (to the other side when
  // someone is there), spinning; the one it comes to hops. Fewer players: it lies on the sand by the net.
  let ball = null;
  const NET_SIDE = (sp) => (/court-[12]$/.test(String(sp.i)) ? 0 : 1);
  function makeBall() {
    const A = props.ball, S = props['ball-shadow'];
    if (!A || ball) return;
    const el = document.createElement('div'), sh = document.createElement('div');
    const ax = A.anchor?.x ?? A.w / 2, ay = A.anchor?.y ?? A.h / 2;
    el.style.cssText = `position:absolute;left:${-ax}px;top:${-ay}px;width:${A.w}px;height:${A.h}px;background:url("${A.im.src}") 0 0/${A.w * (A.cols || 1)}px ${A.h}px;image-rendering:pixelated;pointer-events:none;display:none`;
    if (S) sh.style.cssText = `position:absolute;left:${-(S.anchor?.x ?? S.w / 2)}px;top:${-(S.anchor?.y ?? S.h / 2)}px;width:${S.w}px;height:${S.h}px;background:url("${S.im.src}") 0 0/100% 100%;image-rendering:pixelated;pointer-events:none;display:none`;
    const wrap = (c) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;will-change:transform'; d.append(c); C.people.append(d); return d; };
    const court = P.s.spots.filter((s) => s.kind === 'court');
    const rest = court.length ? [court.reduce((a, s) => a + s.x, 0) / court.length + 30, court.reduce((a, s) => a + s.y, 0) / court.length + 52] : [560, 2100];
    ball = { A, el: wrap(el), img: el, sh: S ? wrap(sh) : null, shImg: sh, fly: null, rest, at: rest, on: false };
  }
  function stepBall(t) {
    if (!ball) return;
    const show = B.mode !== 'club';
    if (show !== ball.on) { ball.on = show; ball.img.style.display = show ? 'block' : 'none'; if (ball.sh) ball.shImg.style.display = show ? 'block' : 'none'; }
    if (!show) { ball.fly = null; ball.pos = null; return; }
    const ending = (B.mode === 'ending' || B.mode === 'ended') && !live;   // (live ending: the rally goes on)
    const players = ending ? [] : [...C.walkers.values()].filter((w) => w.beach?.there && w.beach.spot?.kind === 'court' && C.walkers.get(w.key) === w);
    let gx, gy, hgt = 0, spin = false;
    const F = ball.fly;
    if (ending) {
      // the stream ending (8 Dec 2026, with the club-look session): the rally stops and the ball glides down to its
      // rest spot on the sand, where the video's 'ball' anchor (if any) picks it up (buildClones)
      const p = ball.pos || { x: ball.rest[0], y: ball.rest[1], h: 0 }, k = Math.min(1, (t - (ball.lastT || t)) / 1000 * 5);
      ball.pos = { x: lerp(p.x, ball.rest[0], k), y: lerp(p.y, ball.rest[1], k), h: lerp(p.h, 0, k) };
      ball.lastT = t;
      ({ x: gx, y: gy, h: hgt } = ball.pos);
      ball.fly = null;
    } else if (F && players.includes(F.to) && t < F.t0 + F.dur) {
      const k = (t - F.t0) / F.dur;
      gx = lerp(F.a[0], F.to.x, k); gy = lerp(F.a[1], F.to.y, k);
      hgt = lerp(F.h0, 46, k) + 4 * F.peak * k * (1 - k);   // from the hitter's hands over the net to the next one's
      spin = true;
    } else if (players.length >= 2) {
      const from = F && players.includes(F.to) ? F.to : players[Math.floor(Math.random() * players.length)];
      const other = players.filter((w) => w !== from && NET_SIDE(w.beach.spot) !== NET_SIDE(from.beach.spot));
      const pool = other.length ? other : players.filter((w) => w !== from);
      const to = pool[Math.floor(Math.random() * pool.length)];
      ball.fly = { a: [from.x, from.y], to, t0: t, dur: rnd(1100, 1600), peak: rnd(80, 130), h0: 46 };
      from.cheerUntil = t + 450;   // a hop as they hit it
      face(from, to.x - from.x);
      gx = from.x; gy = from.y; hgt = 46; spin = true;
    } else {
      ball.fly = null; [gx, gy] = ball.rest;
    }
    if (!ending) { ball.pos = { x: gx, y: gy, h: hgt }; ball.lastT = t; }
    const f = spin ? Math.floor((t / 1000) * (ball.A.fps || 12)) % (ball.A.frames || 1) : 0;
    const bp = `${-f * ball.A.w}px 0`;
    if (ball.img.style.backgroundPosition !== bp) ball.img.style.backgroundPosition = bp;
    const half = ball.A.h / 2 - 2;   // resting: the ball's bottom on the sand
    ball.el.style.transform = `translate(${gx.toFixed(1)}px, ${(gy - hgt - (hgt > 0.5 ? 0 : half)).toFixed(1)}px)`;
    ball.el.style.zIndex = String(Math.round(gy * 8) + 12);
    if (ball.sh) {
      const sc = clamp(1 - hgt / 300, 0.45, 1);
      ball.sh.style.transform = `translate(${gx.toFixed(1)}px, ${gy.toFixed(1)}px) scale(${sc.toFixed(2)})`;
      ball.sh.style.opacity = (0.35 + 0.65 * sc).toFixed(2);
      ball.sh.style.zIndex = String(Math.round(gy * 8) - 40);
    }
  }

  // ---------- the frisbee (Sol QA1 25, 9 Dec 2026: the disc was painted into the beach, hanging in the air; beach-h,
  // Astra M25, has it as its own three-cell sprite) ----------
  // With two chatters at the disc spots it flies between their hands (18 px in front of them, 32 px up) in a flat arc,
  // 0.92 s, then the catcher holds it 0.48 s and throws it back; it banks -8 / 0 / +8 degrees (the sprite's cells) along
  // the way and the other way back. Fewer players: it lies on the sand.
  let disc = null;
  function makeFrisbee() {
    const A = props.frisbee;
    if (!A || disc) return;
    const F = A.flight || {};
    const el = document.createElement('div');
    const ax = A.anchor?.x ?? A.w / 2, ay = A.anchor?.y ?? A.h / 2;
    el.style.cssText = `position:absolute;left:${-ax}px;top:${-ay}px;width:${A.w}px;height:${A.h}px;background:url("${A.im.src}") 0 0/${A.w * (A.cols || 1)}px ${A.h}px;image-rendering:pixelated;pointer-events:none;display:none`;
    const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;will-change:transform'; d.append(el); C.people.append(d);
    const a = F.points?.[0] || { x: 1333, y: 1954 };
    disc = { A, F, el: d, img: el, on: false, hold: null, fly: null, rest: [a.x + 6, a.y + 30],
      dur: F.duration_ms || 920, holdMs: F.hold_ms || 480, arc: F.arc_height || 32, breaks: F.frame_breaks || [0, 0.24, 0.76] };
  }
  function stepFrisbee(t) {
    if (!disc) return;
    // (Terra QA3 6, 10 Dec 2026) an ending rendered without the painted disc (its anchors carry frisbee-a) keeps the
    // live disc going over the video, projected like the volleyball; an older ending has the disc in its frames
    const over = discOver();
    // (and while the ending's video is still loading, the live beach is on show: the disc stays with it)
    const loading = B.mode === 'ending' && !(video && video.style.display === 'block');
    const show = B.mode === 'beach' || B.mode === 'toBeach' || B.mode === 'toClub' || loading || over;
    if (show !== disc.on) { disc.on = show; disc.img.style.display = show ? 'block' : 'none'; }
    if (!show) { disc.fly = disc.hold = null; disc.pos = null; return; }
    const players = [...C.walkers.values()].filter((w) => w.beach?.there && w.beach.spot?.kind === 'frisbee' && C.walkers.get(w.key) === w);
    const hand = (w, other) => [w.x + Math.sign((other?.x ?? w.x + 1) - w.x || 1) * 18, w.y - 32];
    let x, y, gy, f = 1;
    const F = disc.fly;
    if (F && players.includes(F.from) && players.includes(F.to) && t < F.t0 + disc.dur) {
      const k = (t - F.t0) / disc.dur, a = hand(F.from, F.to), b = hand(F.to, F.from);
      x = lerp(a[0], b[0], k); y = lerp(a[1], b[1], k) - 4 * disc.arc * k * (1 - k); gy = lerp(F.from.y, F.to.y, k);
      const ph = k < disc.breaks[1] ? 0 : k < disc.breaks[2] ? 1 : 2;
      f = b[0] >= a[0] ? ph : 2 - ph;   // (left to right: -8, 0, +8 degrees; the other way mirrored)
    } else if (players.length >= 2) {
      if (F && players.includes(F.to)) { disc.hold = { w: F.to, until: t + disc.holdMs, f: F.f }; disc.fly = null; face(F.to, F.from.x - F.to.x); }
      const H = disc.hold && players.includes(disc.hold.w) ? disc.hold : null;
      if (H && t < H.until) {
        const other = players.find((w) => w !== H.w);
        [x, y] = hand(H.w, other); gy = H.w.y; f = H.f ?? 1;
      } else {
        const from = H ? H.w : players[Math.floor(Math.random() * players.length)];
        const pool = players.filter((w) => w !== from && Math.sign(w.x - from.x) !== 0);
        const to = pool.length ? pool[Math.floor(Math.random() * pool.length)] : players.find((w) => w !== from);
        disc.hold = null;
        disc.fly = { from, to, t0: t, f: to.x >= from.x ? 2 : 0 };
        face(from, to.x - from.x); from.cheerUntil = t + 300;
        [x, y] = hand(from, to); gy = from.y; f = 1;
      }
    } else {
      disc.fly = disc.hold = null; [x, y] = disc.rest; gy = y; f = 1;
    }
    const bp = `${-f * disc.A.w}px 0`;
    if (disc.img.style.backgroundPosition !== bp) disc.img.style.backgroundPosition = bp;
    disc.pos = { x, y, gy };
    if (!over) disc.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;   // (over the video: stepOverlay places it)
    disc.el.style.zIndex = String(Math.round(gy * 8) + 12);
  }
  const discOver = () => !!(disc && live && video && overlay && (B.mode === 'ending' || B.mode === 'ended') && anchors?.frames?.[0]?.['frisbee-a']);

  // ---------- chat reactions at the beach (L3; owner, 10 Dec 2026: "Yes, add them") ----------
  // The club page decides who named whom and who called a janny (index.html, l3OnChat); here the beach carries them
  // out on the sand, plus the third pick, the beach ball over the crowd. Only the calls in progress are looked at each
  // frame (none most of the time); the ball's crowd is looked up once per hit.
  //   namecall   the speaker walks to a free point next to the named chatter (sand or water, as the named one stands),
  //              both face each other for 15-30 s, then the speaker goes back into the normal spot rotation
  //   jancall    the nearest raking janny comes over and rakes by the caller for 10-15 s (two patches, either side)
  //   beachball  ?beachball=0 off. On a combo or a chat burst a second ball (the volleyball's sprite and shadow) is batted
  //              head to head over the bonfire and boombox crowd for 15-25 s, each hitter hopping as at the court, then
  //              a long hit into the surf; 2-4 min between rounds; not in a show, a party, limbo, the trip or the ending
  const l3 = { talks: [], rakes: [], ballOn: q.get('beachball') !== '0', ball: null, ballNext: 0, log: [] };
  const l3note = (s) => { l3.log.push(`${new Date().toTimeString().slice(0, 8)} ${s}`); if (l3.log.length > 30) l3.log.shift(); note(s); };
  const l3Ok = (w) => !!w && onSand(w) && free(w) && w.beach.there && w.atMark && !w.beach.show && !w.couple && !w.performer && C.director.follow?.w !== w;
  const l3Busy = (w) => !!(w.beach?.l3 || w.beach?.l3jan || l3.talks.some((c) => c.o === w));
  // somewhere to stand next to someone: dry sand beside a dry chatter, water beside a wader; not on a prop, a dance mark
  // or another chatter
  function l3Beside(o, from, near = 58) {
    const wet = !!o.beach?.wet || isWater(o.x, o.y);
    const side = Math.sign(from[0] - o.x) || 1;
    const offs = [[near, 8], [near * 0.9, -20], [near * 1.1, 26], [near * 0.8, 34], [near * 1.2, -6]];
    for (const sg of [side, -side]) for (const [dx, dy] of offs) {
      const p = [o.x + sg * dx, o.y + dy];
      if (wet ? !(isWater(p[0], p[1]) && isWater(p[0], p[1] - 10)) : !dryMark(p)) continue;
      if (atParty(p[0], p[1]) || danceSpots.some((d) => overlap(p[0], p[1], d.x, d.y) && held(d.key))) continue;
      let crowded = false;
      for (const w of C.walkers.values()) if (w !== o && Math.abs(w.x - p[0]) < 30 && Math.abs(w.y - p[1]) < 22) { crowded = true; break; }
      if (!crowded) return { p, wet };
    }
    return null;
  }
  let l3Seq = 0;
  function l3NameCall(s, o) {
    if (B.mode !== 'beach' || !l3Ok(s) || !l3Ok(o) || s.jan || C.isDancer(s) || l3Busy(s) || l3Busy(o)) return null;
    if (o.beach.spot?.kind === 'dance') return null;   // (the boombox marks are the dancers')
    const at = l3Beside(o, [s.x, s.y]);
    if (!at) return null;
    const t = performance.now(), spot = { key: `talk-${++l3Seq}`, x: at.p[0], y: at.p[1], kind: at.wet ? 'wading' : 'open' };
    release(s.beach.spot.key, s);
    spotsTaken.set(spot.key, s);
    setOff(s, spot, 1);
    const call = { s, o, spot, end: 0, dur: rnd(15, 30) * 1000, deadline: t + 30_000 };
    s.beach.l3 = call;
    o.beach.until = Infinity; o.beach.wander = Infinity;   // the named one stays on their spot (and a wader where they wade)
    l3.talks.push(call);
    return call;
  }
  function l3EndTalk(c, t) {
    const { s, o } = c;
    l3.talks.splice(l3.talks.indexOf(c), 1);
    if (C.walkers.get(o.key) === o && o.beach && !o.beach.show && o.beach.until === Infinity) {
      o.beach.until = t + rnd(20, 60) * 1000;
      if (o.beach.wet) o.beach.wander = t + rnd(10, 40) * 1000;
      if (o.beach.spot?.kind === 'bonfire') face(o, FIRE[0] - o.beach.spot.x);   // back to the fire
    }
    if (C.walkers.get(s.key) !== s || s.beach?.l3 !== c) return;
    s.beach.l3 = null;
    if (!['beach', 'ending'].includes(B.mode) || !onSand(s)) return;
    release(c.spot.key, s);
    setOff(s, pickSpot(s, c.spot.key), 1);   // back into the normal spot rotation
  }
  // ----- the janny on call: rakes by the caller -----
  function l3CallJanny(c) {
    if (B.mode !== 'beach' || !l3Ok(c) || c.jan) return null;
    const js = [...C.walkers.values()].filter((j) => j.jan && C.walkers.get(j.key) === j && !j.leaving && onSand(j) && !j.beach.show && !j.beach.gone && !j.beach.l3jan && wanted.has(j));
    if (!js.length) return null;
    js.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
    const j = js[0], at = l3Beside(c, [j.x, j.y], 64);
    if (!at || at.wet) return null;   // (jannies rake the sand, never the water)
    const t = performance.now(), call = { j, c, end: 0, half: 0, side: Math.sign(at.p[0] - c.x) || 1, dur: rnd(10, 15) * 1000, deadline: t + 30_000, spot: null };
    l3Rake(call, at.p);
    l3.rakes.push(call);
    return j;
  }
  function l3Rake(call, p) {
    const { j } = call;
    if (j.beach?.spot) release(j.beach.spot.key, j);
    call.spot = { key: `rake-call-${++l3Seq}`, x: p[0], y: p[1], kind: 'rake' };
    spotsTaken.set(call.spot.key, j);
    setOff(j, call.spot, 1.1);
    j.beach.l3jan = call;
  }
  function l3EndRake(c) {
    l3.rakes.splice(l3.rakes.indexOf(c), 1);
    const { j } = c;
    if (C.walkers.get(j.key) !== j || j.beach?.l3jan !== c) return;
    j.beach.l3jan = null;
    if (B.mode !== 'beach' || !onSand(j)) return;
    release(c.spot.key, j);
    const s = rakeSpot(j);
    if (s) setOff(j, s, 0.8); else j.beach.until = performance.now() + 5000;
  }
  // per frame, only while a call runs
  function stepL3Calls(t) {
    for (let i = l3.talks.length - 1; i >= 0; i--) {
      const c = l3.talks[i], { s, o } = c;
      const ok = B.mode === 'beach' && C.walkers.get(s.key) === s && s.beach?.l3 === c && C.walkers.get(o.key) === o && onSand(o) && !o.beach.show && !o.couple;
      if (!ok || (!c.end && t > c.deadline) || (c.end && t > c.end)) { c.why = !ok ? (B.mode !== 'beach' ? `${B.mode}` : C.walkers.get(s.key) !== s ? 'speaker gone' : s.beach?.l3 !== c ? 'speaker moved on' : 'the named chatter moved on') : c.end ? 'talked out' : 'never got there'; l3EndTalk(c, t); continue; }
      if (!c.end && s.beach.there) {   // arrived: they turn to each other and talk
        c.end = t + c.dur;
        s.beach.until = Infinity; s.beach.wander = Infinity;
        face(s, o.x - s.x); face(o, s.x - o.x);
      }
    }
    for (let i = l3.rakes.length - 1; i >= 0; i--) {
      const c = l3.rakes[i], { j } = c;
      const ok = B.mode === 'beach' && C.walkers.get(j.key) === j && j.beach?.l3jan === c && !j.beach.show && !j.beach.gone && C.walkers.get(c.c.key) === c.c && onSand(c.c);
      if (!ok || (!c.end && t > c.deadline) || (c.end && t > c.end)) { l3EndRake(c); continue; }
      if (!c.end && j.beach.there) {
        c.end = t + c.dur; c.half = t + c.dur * rnd(0.4, 0.55);
        if (C.floatAt) { C.floatAt(j, '🧹 on call', '#7ff7f0'); l3Salute(c.c); }
      } else if (c.half && t > c.half && j.beach.there) {   // then the other side of the caller
        c.half = 0;
        const other = l3Beside(c.c, [c.c.x - c.side * 100, c.c.y], 64);
        if (other && !other.wet) { const keep = c.end; l3Rake(c, other.p); c.end = keep; }
      }
      if (j.beach?.there && j.beach.l3jan === c) j.beach.until = Infinity;
    }
  }
  function l3Salute(caller) {
    let n = 0;
    for (const w of [caller, ...C.walkers.values()]) {
      if (n >= 6 || w.jan || (n && w === caller) || !onSand(w)) continue;
      if (Math.hypot(w.x - caller.x, (w.y - caller.y) * 1.4) > 170) continue;
      const k = n++;
      setTimeout(() => C.walkers.get(w.key) === w && C.floatAt(w, 'o7', '#cfe8ff'), 200 + k * 140);
    }
  }
  // ----- the beach ball over the crowd -----
  // the crowd's box: the brief's x 900-1450, y 330-550 at the rest (landing) view, in stage px, with the bottom taken to
  // 630 so the front half of the bonfire ring (screen y 550-630 at the rest view) is in the crowd too
  function l3BallBox() {
    const L = landingCam();
    return [L.x + (900 - 960) / L.z, L.y + (330 - 540) / L.z, L.x + (1450 - 960) / L.z, L.y + (630 - 540) / L.z];
  }
  function l3Crowd() {
    const [x0, y0, x1, y1] = l3BallBox();
    return [...C.walkers.values()].filter((w) => w.x >= x0 && w.x <= x1 && w.y >= y0 && w.y <= y1 && l3Ok(w) && !w.jan && !w.beach.wet && w.beach.spot?.kind !== 'towel' && !w.beach.l3);
  }
  function l3BallMake() {
    const A = props.ball, S = props['ball-shadow'];
    if (!A) return null;
    const el = document.createElement('div'), sh = document.createElement('div');
    el.style.cssText = `position:absolute;left:${-(A.anchor?.x ?? A.w / 2)}px;top:${-(A.anchor?.y ?? A.h / 2)}px;width:${A.w}px;height:${A.h}px;background:url("${A.im.src}") 0 0/${A.w * (A.cols || 1)}px ${A.h}px;image-rendering:pixelated;pointer-events:none`;
    if (S) sh.style.cssText = `position:absolute;left:${-(S.anchor?.x ?? S.w / 2)}px;top:${-(S.anchor?.y ?? S.h / 2)}px;width:${S.w}px;height:${S.h}px;background:url("${S.im.src}") 0 0/100% 100%;image-rendering:pixelated;pointer-events:none`;
    const wrap = (c) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;will-change:transform;display:none'; d.append(c); C.people.append(d); return d; };
    return { A, el: wrap(el), img: el, sh: S ? wrap(sh) : null, on: false, fly: null, end: 0, hits: 0 };
  }
  const headH = (w) => (w.emH || 60) * (C.scaleAt ? C.scaleAt(w) : 1);
  // a hit: the hitter hops (as at the court; a pose of their own gets the hop on top) and turns to the next one
  function l3Hop(w, t) {
    w.cheerUntil = t + 450;
    if (!w.pose || w.pose.l3hop) return;
    const p0 = w.pose;
    const f = (tt, s) => {
      const o = p0(tt, s) || {};
      if (tt < w.cheerUntil) return { ...o, bob: (o.bob || 0) + Math.sin(Math.PI * clamp(1 - (w.cheerUntil - tt) / 450, 0, 1)) * 14, tilt: Math.sin(tt / 90) * 3 };
      if (w.pose === f) w.pose = p0;
      return o;
    };
    f.l3hop = true; w.pose = f;
  }
  function l3BallStart(why, force = false) {
    if (!l3.ballOn || !B.ready || B.mode !== 'beach' || l3.ball?.on) return false;
    const t = performance.now();
    if (!force && t < l3.ballNext) return false;
    if (C.events.running || C.events.queue || partyMarks || limboLane) return false;
    const crowd = l3Crowd();
    if (crowd.length < 3) return false;
    if (!l3.ball) l3.ball = l3BallMake();
    const b = l3.ball;
    if (!b) return false;
    b.on = true; b.end = t + rnd(15, 25) * 1000; b.hits = 0; b.fly = null; b.why = why;
    b.el.style.display = 'block'; b.el.style.opacity = '1'; if (b.sh) { b.sh.style.display = 'block'; b.sh.style.opacity = '1'; }
    l3BallHit(crowd[Math.floor(Math.random() * crowd.length)], t, crowd);
    l3note(`beach ball: ${why}, ${crowd.length} in the crowd`);
    return true;
  }
  // the next hit from w: to someone else in the crowd, not right next to them; when the time is up, long into the surf
  function l3BallHit(w, t, crowd) {
    const b = l3.ball;
    b.hits++;
    l3Hop(w, t);
    const from = [w.x, w.y], h0 = headH(w) + 6;
    const pool = (crowd || l3Crowd()).filter((o) => o !== w);
    let to = null;
    if (t < b.end && pool.length) {
      const fine = pool.filter((o) => { const d = Math.hypot(o.x - w.x, o.y - w.y); return d > 70 && d < 320; });
      const list = fine.length ? fine : pool;
      to = list[Math.floor(Math.random() * list.length)];
    }
    if (to) {
      face(w, to.x - w.x);
      b.fly = { a: from, h0, to, t0: t, dur: rnd(900, 1350), peak: rnd(70, 120) };
    } else {   // the long one into the surf, a little to one side, and gone
      let x = clamp(w.x + rnd(-160, 160), 200, 1720), y = w.y + 80;
      for (; y < (P.m.stage?.[1] || 2688) - 20 && !isWater(x, y); y += 8);
      const p = [x, Math.min(y + rnd(30, 70), (P.m.stage?.[1] || 2688) - 30)];
      face(w, p[0] - w.x);
      b.fly = { a: from, h0, to: null, p, t0: t, dur: rnd(1700, 2100), peak: rnd(170, 230), final: true };
    }
  }
  function l3BallStop(t, splash) {
    const b = l3.ball;
    b.on = false; b.fly = null;
    l3.ballNext = t + rnd(120, 240) * 1000;
    if (splash && b.pos) {   // a ring where it hits the water, then the ball is gone
      const r = document.createElement('div');
      r.className = 'bw-rip'; r.innerHTML = '<i></i><i></i>';
      r.style.cssText = `--rw:44px;transform:translate(${b.pos[0].toFixed(1)}px, ${b.pos[1].toFixed(1)}px);z-index:${Math.round(b.pos[1] * 8)}`;
      C.people.append(r); setTimeout(() => r.remove(), 2600);
      b.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).onfinish = () => { if (!b.on) b.el.style.display = 'none'; };
      if (b.sh) b.sh.style.display = 'none';
    } else { b.el.style.display = 'none'; if (b.sh) b.sh.style.display = 'none'; }
    l3note(`beach ball: over after ${b.hits} hits${splash ? ', into the surf' : ''}`);
  }
  function stepL3Ball(t) {
    const b = l3.ball;
    if (!b?.on) return;
    // a show, the party, limbo, the ending or the way up: the round stops (into the surf if still at the beach)
    const stop = B.mode !== 'beach' || C.events.running || partyMarks || limboLane;
    if (stop && (B.mode !== 'beach' || !b.fly?.final)) {
      if (B.mode !== 'beach') { l3BallStop(t, false); return; }
      b.end = 0;
    }
    const F = b.fly;
    if (!F) { l3BallStop(t, false); return; }
    let tx, ty, th;
    if (F.final) { [tx, ty] = F.p; th = 0; }
    else {
      const ok = C.walkers.get(F.to.key) === F.to && l3Ok(F.to);
      if (!ok) { F.final = true; F.p = [F.to.x, F.to.y + 40]; }   // the one it went to left: it drops where they were
      [tx, ty] = F.final ? F.p : [F.to.x, F.to.y]; th = F.final ? 0 : headH(F.to) + 6;
    }
    const k = clamp((t - F.t0) / F.dur, 0, 1);
    const gx = lerp(F.a[0], tx, k), gy = lerp(F.a[1], ty, k), hgt = lerp(F.h0, th, k) + 4 * F.peak * k * (1 - k);
    b.pos = [gx, gy];
    const f = Math.floor((t / 1000) * (b.A.fps || 12)) % (b.A.frames || 1), bp = `${-f * b.A.w}px 0`;
    if (b.img.style.backgroundPosition !== bp) b.img.style.backgroundPosition = bp;
    b.el.style.transform = `translate(${gx.toFixed(1)}px, ${(gy - hgt).toFixed(1)}px)`;
    b.el.style.zIndex = String(Math.round(gy * 8) + 12);
    if (b.sh) {
      const sc = clamp(1 - hgt / 300, 0.45, 1);
      b.sh.style.transform = `translate(${gx.toFixed(1)}px, ${gy.toFixed(1)}px) scale(${sc.toFixed(2)})`;
      b.sh.style.opacity = (0.35 + 0.65 * sc).toFixed(2);
      b.sh.style.zIndex = String(Math.round(gy * 8) - 40);
    }
    if (k < 1) return;
    if (F.final) { l3BallStop(t, isWater(tx, ty)); return; }
    l3BallHit(F.to, t);
  }
  addEventListener('club-moment', (e) => { if (e.detail?.kind === 'combo') l3BallStart(`combo ${e.detail.name || ''}`.trim()); });
  B.l3 = {
    nameCall: l3NameCall, callJanny: l3CallJanny, live: (c) => l3.talks.includes(c),
    moment: (kind) => l3BallStart(kind),
    ball: () => l3BallStart('test hook', true),   // (test only: a round now, cooldown ignored; still needs 3+ in the crowd)
    state: () => ({ talks: l3.talks.map((c) => `${c.s.nick}->${c.o.nick}${c.end ? ' talking' : ' walking'}`), rakes: l3.rakes.map((c) => `${c.j.nick}->${c.c.nick}${c.end ? ' mopping' : ' coming'}`),
      ball: l3.ball?.on ? `${l3.ball.hits} hits` : 'off', pos: l3.ball?.on && l3.ball.pos ? l3.ball.pos.map(Math.round) : null, ballNextS: Math.max(0, Math.round((l3.ballNext - performance.now()) / 1000)),
      crowd: B.mode === 'beach' && landing ? l3Crowd().length : null, box: landing ? l3BallBox().map(Math.round) : null, log: l3.log.slice(-10) }),
  };

  // ---------- life picks at the beach (L5; owner, 10-11 Dec 2026: the party yacht and the coconut cart) ----------
  // (the conga line and the janny spill are the club's: index.html, "life picks in the club (L5)")
  //   yacht  ?yacht=0 off. B1 (club/art/life-b, NOTES-L4): the 520x200 party yacht on the lane at waterline y 2625,
  //          either direction, x -300 to 2220 at 65 px/s (~30 s in frame); reflection, wake, hull, riders, cover, the
  //          group bobbing 1 px every 2.4 s. 3-4 real recent chatters ride on deck at the manifest's deck spots (owner):
  //          chatters on the sand who chatted in the last 3 min walk off the end of the beach the yacht comes from,
  //          board out of sight, ride past, and come back down the beach access after it has gone. Waders and chatters
  //          by the water wave while it is within 350 px of them; its wash reaches the shore ~6 s after the stern
  //          passes and the waders bob 2.5x for 2 s. Beach-only timer (first pass 90-180 s after landing, then every
  //          6-10 min) plus the panel. Takes turns with the paddleboarder (beach-life.js): the timer's yacht sets off
  //          right after a paddleboarder's pass ends (its next one is 60 s or more later; the pass takes ~40 s); the
  //          panel's waits up to 90 s for one on the water. Never starts once the ending is asked for; gone at once if
  //          the ending or the trip back starts. The automatic camera takes no new turn while it is in frame.
  //   cart   ?cart=0 off. B2: a stand-in walker wearing DGG's FLIPMYBURGER (owner) pushes the coconut cart in by the
  //          beach access, stops at A (900, 2140) 90 s and B (1265, 1925) 60 s (NOTES-L2), leaves east; 35 px/s, one
  //          anchor (48, 82) for both facings, the vendor at the manifest's vendor spot behind the handle cover. At each
  //          stop "COCO FRÍO!": chatters who chat within 30 s (free, on open sand or a towel) queue, up to 3, each gets a
  //          coconut ("+1 🥥") and steps back to their spot; nobody after 20 s: the 2 nearest idle ones come. Beach-only
  //          timer (first 3-5 min after landing, then every 8-12 min) plus the panel; doesn't set off during a beach
  //          show, the party or limbo; a show releases the queue; limbo or the party at A sends it on to B, a duel at B
  //          off east; gone at once on the trip back or the ending. The spots under the parked cart are taken.
  const L5B = '/club/art/life-b/';
  const l5 = { yachtOn: q.get('yacht') !== '0', cartOn: q.get('cart') !== '0', art: null, yacht: null, cart: null, yachtNext: 0, cartNext: 0,
    landed: false, seq: 0, blocked: new Set(), log: [] };
  const l5note = (s) => { l5.log.push(`${new Date().toTimeString().slice(0, 8)} ${s}`); if (l5.log.length > 40) l5.log.shift(); note(s); };
  async function l5Load() {
    try {
      const m = await (await fetch(L5B + 'manifest.json', { cache: 'no-store' })).json();
      l5.art = Object.fromEntries(m.assets.filter((a) => a.room === 'beach').map((a) => [a.id, a]));
    } catch { l5.art = null; }
  }
  // a sheet sprite at the stage's 2x pixels (nearest neighbour), drawn at a pin minus its anchor
  function l5Sprite(a, z) {
    const W = a.cell_stage_px[0], H = a.cell_stage_px[1], el = document.createElement('div');
    el.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;background:url("${L5B}${a.file}") 0 0/${a.cols * W}px ${a.rows * H}px no-repeat;image-rendering:pixelated;pointer-events:none;z-index:${z}`;
    C.people.append(el);
    const S = { el, bp: '', tr: '', z,
      frame(col, row) { const bp = `${-col * W}px ${-row * H}px`; if (bp !== S.bp) { S.bp = bp; el.style.backgroundPosition = bp; } },
      at(x, y, z2, anc = a.anchor_stage_px) {
        const tr = `translate(${Math.round(x - anc[0])}px, ${Math.round(y - anc[1])}px)`;
        if (tr !== S.tr) { S.tr = tr; el.style.transform = tr; }
        if (z2 != null && z2 !== S.z) { S.z = z2; el.style.zIndex = String(z2); }
      } };
    return S;
  }
  const l5Free = (w) => canCast(w) && w.beach.there && !w.beach.l3 && !w.beach.l3jan && !l3Busy(w) && !w.l5coco && !w.l5ride && C.director.follow?.w !== w && ball?.fly?.to !== w && l3.ball?.fly?.to !== w;
  // waving at the yacht and the wash on top of the chatter's own pose (as l3Hop); a chatter without a pose cheers
  function l5Wrap(w, t) {
    if (!w.pose) { w.cheerUntil = Math.max(w.cheerUntil || 0, w.l5wave || 0); return; }
    if (w.pose.l5) return;
    const p0 = w.pose;
    const f = (tt, s) => {
      const o = p0(tt, s) || {};
      let bob = o.bob || 0, tilt = o.tilt || 0, on = false;
      if (tt < (w.l5wave || 0)) { on = true; tilt += Math.sin(tt / 105) * 13; bob += Math.abs(Math.sin(tt / 210)) * 4; }
      if (w.l5washAt && tt >= w.l5washAt - 50) { if (tt < w.l5washAt + 2000) { on = true; bob += Math.sin(((tt - w.l5washAt) / 2000) * Math.PI * 3) * 4.5; } }
      if (!on && tt > (w.l5wave || 0) && (!w.l5washAt || tt > w.l5washAt + 2000) && w.pose === f) w.pose = p0;
      return { ...o, bob, tilt };
    };
    f.l5 = true; w.pose = f;
  }
  // ----- the party yacht -----
  // (L5b, review of the L5 videos) The riders now meet at the waterline at the end the yacht comes from, in view (the
  // camera peeks there), wave out to sea and walk off that end; the yacht comes in at once from that edge with them on
  // deck (no dead seconds), the peek lets go once it is well in, and the riders come back down the beach access under a
  // second peek. No beach show starts or takes the camera from boarding until the riders are back on their spots
  // (B.l5.busy, read by the club's stepEvents). The aft-deck rider stands AFT_LIFT higher so they show over the
  // bulwark; the waders' waves are bubble-size plates.
  const YACHT_Y = 2625, YACHT_X0 = -260, YACHT_X1 = 2180, YACHT_V = 65, AFT_LIFT = 14;
  const paddlerOut = () => { const p = window.BeachLife?.debug?.()?.beach?.paddler; return p == null ? null : p !== 'waiting'; };   // null: no paddleboarder
  const showOn = () => !!(C.events.running || C.events.queue || partyMarks || limboLane);
  // a peek the life pick owns (l5: the club's dance zoom leaves it alone); a show running keeps its camera
  function l5Peek(owner, name, x, y, z, ms) {
    const d = C.director;
    if (!d.on || C.events.running) return null;
    C.endFollow(); d.turnAt = 0;
    owner.peek = d.spot = { name, l5: true, x, y, z, until: performance.now() + ms };
    return owner.peek;
  }
  function l5Unpeek(owner) {
    const d = C.director;
    if (owner.peek && d.spot === owner.peek) { d.spot = null; d.next = Math.max(d.next, performance.now() + d.every * 1000 * rnd(0.4, 0.7)); }
    owner.peek = null;
  }
  const shoreY = (x) => { let y = 2150; while (y < 2660 && !isWater(x, y)) y += 4; return y; };
  function yachtRun(manual, dir) {   // a pass from the timer or the panel: first the paddleboarder's turn, then the riders board
    if (!l5.yachtOn) return 'off (?yacht=0)';
    if (!l5.art?.yacht) return 'not ready yet';
    if (B.mode !== 'beach' || pending === 'ending') return `only at the beach (now: ${B.mode})`;
    if (l5.yacht) return 'already out';
    const t = performance.now();
    l5.yacht = { id: ++l5.seq, phase: 'wait', manual, t0: t, check: 0, padSeen: false, riders: [], waves: 0, want: dir === 1 || dir === -1 ? dir : 0 };
    if (manual) C.lifeStatus('Party yacht', 'waiting for its turn with the paddleboarder');
    return paddlerOut() ? 'waiting for the paddleboarder to finish (up to 90 s)' : showOn() ? 'waiting for the show to end' : 'setting off';
  }
  function yachtBoard(Y, t) {
    Y.phase = 'board'; Y.tb = t; Y.dir = Y.want || (Math.random() < 0.5 ? 1 : -1);
    const gx = Y.dir > 0 ? 300 : 1620, gy = shoreY(gx) - 44, now = Date.now();
    Y.gather = [gx, gy];
    const ok = [...C.walkers.values()].filter(l5Free), near = (a, b) => Math.abs(a.x - gx) - Math.abs(b.x - gx);
    const n = Math.random() < 0.5 ? 3 : 4;
    let pick = ok.filter((w) => now - w.last < 180_000).sort(near).slice(0, n);   // chatted in the last 3 min, nearest the end it comes from
    if (pick.length < 3) pick = [...pick, ...ok.filter((w) => !pick.includes(w)).sort((a, b) => b.last - a.last)].slice(0, n);
    pick.forEach((w, i) => {
      holdForShow(w);
      w.l5ride = Y.id;
      const m = showPoint([gx + (i - (pick.length - 1) / 2) * 46, gy - (i % 2) * 26]);
      walkTo(w, m[0], m[1], 1.5);
    });
    Y.riders = pick;
    l5Peek(Y, 'party yacht', gx, 2390, 1.8, 90_000);   // (the camera's bounds put the stage edge in view)
    C.lifeStatus('Party yacht', 'playing');
    l5note(`yacht: ${Y.manual ? 'panel' : 'timer'}, sailing ${Y.dir > 0 ? 'left to right' : 'right to left'}; riders ${pick.map((w) => w.nick).join(', ') || 'none'} meet at the ${Y.dir > 0 ? 'west' : 'east'} end to board`);
  }
  function yachtOff(Y, t) {   // gathered: a wave out to sea, then off the end of the beach to the boat, one after another
    Y.phase = 'off'; Y.to = t;
    Y.riders.forEach((w, i) => {
      if (C.walkers.get(w.key) !== w || w.l5ride !== Y.id) return;
      face(w, -Y.dir);
      w.l5offAt = t + 1500 + i * 450; w.l5off = false;
      setTimeout(() => { if (C.walkers.get(w.key) === w && w.l5ride === Y.id) C.l5Float(w, i % 2 ? '🛥️' : '👋', '#ffe9a8', { emoji: true }); }, 150 + i * 280);
    });
  }
  function yachtSail(Y, t) {
    Y.phase = 'sail'; Y.ts = t; Y.x0 = Y.dir > 0 ? YACHT_X0 : YACHT_X1;
    const A = l5.art, Zb = Math.round(YACHT_Y * 8);
    Y.refl = l5Sprite(A['yacht-reflection'], Zb - 3); Y.wake = l5Sprite(A['yacht-wake'], Zb - 2);
    Y.hull = l5Sprite(A.yacht, Zb); Y.cover = l5Sprite(A.yacht, Zb + 60);
    Y.cover.frame(0, Y.dir > 0 ? 2 : 3);
    // the riders who made it off the end board (out of sight); anyone not there yet goes back to their spot
    const side = Y.dir > 0 ? 'right' : 'left', spots = A.yacht.deck_spots[side];
    const on = Y.riders.filter((w) => C.walkers.get(w.key) === w && w.l5ride === Y.id && (Y.dir > 0 ? w.x < -10 : w.x > 1930));
    for (const w of Y.riders) if (!on.includes(w) && C.walkers.get(w.key) === w && w.l5ride === Y.id) { w.l5ride = null; releaseFromShow(w); }
    // three ride the flybridge and one aft deck spot; four take all four (NOTES-L4 deck spots)
    const order = on.length >= 4 ? [0, 1, 2, 3] : [2, 3, 0];
    Y.riders = on.map((w, i) => ({ w, spot: spots[order[i]], lift: spots[order[i]].level === 'aft deck' ? AFT_LIFT : 0 }));
    for (const r of Y.riders) {
      const w = r.w;
      w.zy = YACHT_Y + (r.spot.level === 'flybridge' ? 0.25 : 3.75);   // between the hull and the cover; the aft deck in front
      w.pose = (tt) => { const b = C.beatAt(tt); return { bob: Math.abs(Math.sin(Math.PI * b)) * 3.5, tilt: Math.sin((Math.PI * b) / 2) * 6 }; };
      face(w, Y.dir);
    }
    l5note(`yacht: sails with ${Y.riders.length} on deck (${Y.riders.map((r) => r.w.nick).join(', ')})`);
  }
  function yachtEnd(Y, why) {
    l5.yacht = null;
    l5Unpeek(Y);
    for (const k of ['refl', 'wake', 'hull', 'cover']) Y[k]?.el.remove();
    const top = P.s.route[P.s.route.length - 3] || P.s.route.at(-1) || [904, 1846];
    for (const r of Y.riders || []) {
      const w = r.w || r;
      if (C.walkers.get(w.key) !== w || w.l5ride !== Y.id) continue;
      w.l5ride = null; w.zy = undefined; w.pose = null; w.path = []; w.el.style.visibility = '';
      if (B.mode === 'toClub' || B.mode === 'club') { [w.x, w.y] = top; w.tx = w.x; w.ty = w.y; w.beach = {}; continue; }   // the trip back takes them up
      if (w.x < -20 || w.x > 1940 || Y.phase === 'sail' || Y.phase === 'return') { [w.x, w.y] = top; w.tx = w.x; w.ty = w.y; }
      releaseFromShow(w);
      if (B.mode === 'ending' || B.mode === 'ended') { const sp = w.beach?.spot; if (sp) { w.path = []; w.x = w.tx = sp.x; w.y = w.ty = sp.y; } }   // straight back on their spot
    }
    l5.yachtNext = performance.now() + rnd(360, 600) * 1000;
    if (Y.phase !== 'wait' || Y.manual) C.lifeStatus('Party yacht', why, Y.t0);
    l5note(`yacht: ${why}`);
  }
  function stepYacht(Y, t) {
    if (B.mode !== 'beach') { yachtEnd(Y, `gone (${B.mode === 'toClub' ? 'the trip back' : B.mode})`); return; }
    if (Y.phase === 'wait') {
      if (pending === 'ending') { yachtEnd(Y, 'not now (the ending was asked for)'); return; }
      if (t < Y.check) return;
      Y.check = t + 1000;
      const out = paddlerOut();
      if (out) Y.padSeen = true;
      // the timer's: right after a paddleboarder's pass (or none there); the panel's: when none is on the water, 90 s at
      // most; both only when no beach show is on or asked for (L5b)
      // (and not while the coconut cart is out: the two would take the camera from each other)
      if (showOn() || l5.cart) { if (t - Y.t0 > (Y.manual ? 200_000 : 240_000)) yachtEnd(Y, `not now (${l5.cart ? 'the coconut cart is out' : 'a show is on'})`); return; }
      const go2 = out === null || (Y.manual ? !out || t - Y.t0 > 90_000 : Y.padSeen && !out);
      if (go2) yachtBoard(Y, t);
      return;
    }
    C.director.next = Math.max(C.director.next, t + 3000);   // no new automatic camera turn from boarding to the riders' return
    const mine = (w) => C.walkers.get(w.key) === w && w.l5ride === Y.id;
    if (Y.phase === 'board') {
      const left = Y.riders.filter((w) => mine(w) && !w.atMark).length;
      if (!left || t - Y.tb > 16_000) yachtOff(Y, t);
      return;
    }
    if (Y.phase === 'off') {
      const ex = Y.dir > 0 ? -70 : 1990;
      for (const w of Y.riders) if (mine(w) && !w.l5off && t > w.l5offAt) { w.l5off = true; walkTo(w, ex, clamp(w.y + rnd(-14, 14), 1960, 2480), 1.5); }
      const gone = Y.riders.every((w) => !mine(w) || (Y.dir > 0 ? w.x < -10 : w.x > 1930));
      if (gone || t - Y.to > 14_000) yachtSail(Y, t);
      return;
    }
    if (Y.phase === 'sail') {
      const e = (t - Y.ts) / 1000, x = Y.x0 + Y.dir * YACHT_V * e, y = YACHT_Y - Math.round(Math.sin((2 * Math.PI * e) / 2.4));
      const row = Y.dir > 0 ? 0 : 1, hf = Math.floor(e * 6) % 4, wf = Math.floor(e * 8) % 6, A = l5.art;
      Y.refl.frame(hf, row); Y.refl.at(x, y);
      Y.wake.frame(wf, row); Y.wake.at(x + Y.dir * -222.3, y - 21.9, null, Y.dir > 0 ? A['yacht-wake'].anchor_stage_px : A['yacht-wake'].mirrored_left_anchor_stage_px);
      Y.hull.frame(hf, row); Y.hull.at(x, y); Y.cover.at(x, y);
      for (const r of Y.riders) {
        const w = r.w;
        if (C.walkers.get(w.key) !== w) continue;
        w.x = w.tx = x + r.spot.feet_stage_px[0]; w.y = w.ty = y + r.spot.feet_stage_px[1] - r.lift; w.path = []; w.pause = 9999; w.atMark = true;
      }
      if (Y.peek && (Y.dir > 0 ? x > 560 : x < 1360)) l5Unpeek(Y);   // well in, riders on deck seen: back to the wide view
      if (t > (Y.waveAt || 0)) {   // ~4 times a second: who waves, whose wash is on its way
        Y.waveAt = t + 250;
        for (const w of C.walkers.values()) {
          const b = w.beach;
          if (!b || b.show || !b.there || w.jan || w.couple || w.l5ride || C.walkers.get(w.key) !== w) continue;
          if (!b.wet && !isWater(w.x, w.y + 120)) continue;
          if (Math.abs(w.x - x) < 350 && w.l5waved !== Y.id && Y.waves < 14) {
            w.l5waved = Y.id; Y.waves++; w.l5wave = t + rnd(1800, 2800); face(w, x - w.x); l5Wrap(w, t);
            if (Y.waves <= 7) setTimeout(() => C.walkers.get(w.key) === w && C.l5Float(w, Math.random() < 0.7 ? '👋' : '🎉', '#ffe9a8', { emoji: true }), rnd(0, 700));
          }
          if (b.wet && w.l5washed !== Y.id && (Y.dir > 0 ? x - 222 > w.x : x + 222 < w.x)) { w.l5washed = Y.id; w.l5washAt = t + 6000; l5Wrap(w, t); }
        }
      }
      if (Y.dir > 0 ? x > YACHT_X1 : x < YACHT_X0) {
        Y.phase = 'return'; Y.tr = t;
        for (const k of ['refl', 'wake', 'hull', 'cover']) { Y[k].el.remove(); Y[k] = null; }
        for (const r of Y.riders) if (C.walkers.get(r.w.key) === r.w) { r.w.pose = null; r.w.el.style.visibility = 'hidden'; }   // off the stage with it
        const top = P.s.route[P.s.route.length - 3] || P.s.route.at(-1) || [904, 1846];
        if (Y.riders.length) l5Peek(Y, 'party yacht riders back', top[0] + 30, top[1] + 200, 1.7, 40_000);
      }
      return;
    }
    if (Y.phase === 'return') {   // back down the beach access one after another, 2.5 s after it has gone
      const k = Math.floor((t - Y.tr - 2500) / 1400);
      const top = P.s.route[P.s.route.length - 3] || P.s.route.at(-1) || [904, 1846];
      Y.riders.forEach((r, i) => {
        const w = r.w;
        if (i > k || r.back || C.walkers.get(w.key) !== w) return;
        r.back = true; w.el.style.visibility = ''; w.l5ride = null; w.zy = undefined; w.pose = null; w.path = [];
        [w.x, w.y] = top; w.tx = w.x; w.ty = w.y; w.hold = 0.2;
        releaseFromShow(w);
      });
      if (Y.riders.every((r) => r.back || C.walkers.get(r.w.key) !== r.w)) { Y.phase = 'home'; Y.th = t; }
      return;
    }
    if (Y.phase === 'home') {   // back on the sand: until they are at their spots (15 s at most), still no show
      if (Y.peek && t - Y.th > 5000) l5Unpeek(Y);
      const there = Y.riders.every((r) => C.walkers.get(r.w.key) !== r.w || r.w.beach?.there || !r.w.beach?.spot);
      if (there || t - Y.th > 15_000) yachtEnd(Y, 'finished');
    }
  }
  // ----- the coconut cart -----
  // (L5b, review of the L5 videos) The vendor walks on the cart's west side down and up the gap by the lifeguard tower
  // (east of the cart they were inside the stairs' footprint and popped in front); the cart waits for a chatter standing
  // in its way and asks them to step aside (it had rolled over one); stop B is lower (off the top edge of the wide view,
  // still on clear sand east of the tower) and gets a peek like A; at either stop it moves on once nobody has queued
  // for 20 s; its calls are bubble-size plates with a page-drawn pixel coconut.
  const CART_V = 35, CART_B = [1290, 1975];
  function cartRun(manual) {
    if (!l5.cartOn) return 'off (?cart=0)';
    if (!l5.art?.['coconut-cart']) return 'not ready yet';
    if (B.mode !== 'beach' || pending === 'ending') return `only at the beach (now: ${B.mode})`;
    if (l5.cart) return 'already here';
    if (showOn()) return manual ? 'a show is on, it comes after (up to 90 s)' : 'a show is on';
    if (l5.yacht && l5.yacht.phase !== 'wait') return manual ? 'the party yacht is out, it comes after (up to 150 s)' : 'the party yacht is out';
    const A = l5.art['coconut-cart'], S = A.spots_from_notes_l2, t = performance.now();
    // stop B (L5b): the approved spot moved down to CART_B with its queue places, if all of it is clear dry sand
    const sb = S.stop_b, dq = sb.queue.map((q) => [q[0] - sb.cart[0] + CART_B[0], q[1] - sb.cart[1] + CART_B[1]]);
    const stopB = [CART_B, ...dq].every(dryMark) ? { cart: CART_B, queue: dq, hold_s: sb.hold_s } : sb;
    const vendor = C.standIn('flipmyburger', 'FLIPMYBURGER', 'FLIPMYBURGER', '#ff6a5a', S.enter[0]);
    actorElements.set(vendor.el, vendor);
    vendor.beach = { show: true, l5: 'vendor' }; vendor.pause = 9999; vendor.atMark = true; vendor.zy = S.enter[0][1];
    const Zc = Math.round(S.enter[0][1] * 8);
    const c = { id: ++l5.seq, manual, t0: t, vendor, A, S, B: stopB, leg: [S.enter[0], S.enter[1], S.gap[0], S.gap[1], S.stop_a.cart], s: 0, lastT: t, stop: null, queue: [], served: 0,
      shadow: l5Sprite(l5.art['coconut-cart-shadow'], 6), body: l5Sprite(A, Zc), wheels: l5Sprite(A, Zc + 1), cover: l5Sprite(A, Zc + 30), parasol: l5Sprite(A, Zc + 31), pin: S.enter[0].slice(), face: 'west', moving: true };
    vendor.pose = (tt) => {
      if ((c.chopUntil || 0) > tt) return { tilt: Math.sin(tt / 65) * 11, bob: Math.abs(Math.sin(tt / 130)) * 3 };   // chop, chop
      return c.moving ? { bob: Math.abs(Math.sin(tt / 170)) * 3, tilt: Math.sin(tt / 340) * 2 } : { bob: Math.abs(Math.sin(tt / 900)) * 1, tilt: Math.sin(tt / 1800) * 2 };
    };
    l5.cart = c;
    C.lifeStatus('Coconut cart', 'playing');
    l5note(`coconut cart: ${manual ? 'panel' : 'timer'}, in by the beach access${stopB.cart === CART_B ? '' : ' (stop B at the L2 spot: the lower one is not clear)'}`);
    return 'coming in by the beach access';
  }
  const legLen = (L) => L.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - L[i][0], p[1] - L[i][1]), 0);
  function legAt(L, s) {
    for (let i = 1; i < L.length; i++) {
      const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
      if (s <= d || i === L.length - 1) { const k = d ? clamp(s / d, 0, 1) : 1; return [[L[i - 1][0] + (L[i][0] - L[i - 1][0]) * k, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k], L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]]; }
      s -= d;
    }
    return [L.at(-1).slice(), 0, 0];
  }
  function cartDraw(c, t) {
    const [x, y] = c.pin, A = c.A, row0 = c.face === 'east' ? 0 : 4, Zc = Math.round(y * 8) + 12, CA = A.clips[row0].anchor_stage_px;   // (48, 82) both facings
    const wf = c.moving ? Math.floor((t / 1000) * 16) % 4 : 0, pf = Math.floor((t / 1000) * 4) % 4;
    c.shadow.frame(0, c.face === 'east' ? 0 : 1); c.shadow.at(x, y);
    c.body.frame(0, row0); c.body.at(x, y, Zc, CA);
    c.wheels.frame(wf, row0 + 1); c.wheels.at(x, y, Zc + 1, CA);
    c.cover.frame(0, row0 + 2); c.cover.at(x, y, Zc + 30, CA);
    c.parasol.frame(pf, row0 + 3); c.parasol.at(x, y, Zc + 31, CA);
    // the vendor stands at the handle end; when the cart turns round they walk round its front to the other end (1.4 s)
    const v = c.vendor, tgt = A.vendor[c.face].feet_stage_px;
    if (c.voTo !== c.face) { c.voFrom = c.vo ? c.vo.slice() : tgt.slice(); c.voTo = c.face; c.voAt = t; }
    const k = smoother((t - c.voAt) / 1400), f = [lerp(c.voFrom[0], tgt[0], k), lerp(c.voFrom[1], tgt[1], k) + Math.sin(Math.PI * k) * 20];
    c.vo = f;
    v.x = v.tx = x + f[0]; v.y = v.ty = y + f[1]; v.zy = y + 1.75 + Math.sin(Math.PI * k) * 24; v.path = []; v.pause = 9999; v.atMark = true;
    const look = k < 1 ? Math.sign(tgt[0] - c.voFrom[0]) || 1 : c.face === 'east' ? -1 : 1;
    if (v.l5look !== look && v.em && v.emote?.name) { v.l5look = look; C.SB.faceEmote(v.em, v.emote.name, look); }
  }
  // the spots under the parked cart (and its queue's places) are taken while it stands; (L5c, re-review: a janny stood
  // right behind the cart at B and bystanders in front of it hid the serve) the keep-clear area is now the cart, the
  // vendor and the sand right behind and in front of them (x -115..+120, y -95..+70 from its ground point); anyone on a
  // spot there (jannies' rake spots included) moves to another one; the queue's own places stay for the queue
  const cartHit = (c, px, py) => { const [x, y] = c.pin; return (px - x > -115 && px - x < 120 && py - y > -95 && py - y < 70) || cartSlots(c).some((s) => Math.hypot(px - s[0], (py - s[1]) * 1.4) < 28); };
  function cartBlock(c, on) {
    l5.blocked.clear();
    if (!on) return;
    const hit = (px, py) => cartHit(c, px, py);
    for (const s of P.s.spots) if (hit(s.x, s.y)) l5.blocked.add(String(s.i));
    P.s.overflow.forEach((p, k) => { if (hit(p[0], p[1])) l5.blocked.add(`overflow-${k + 1}`); });
    cartClear(c);
  }
  function cartClear(c) {   // anyone whose spot is in the keep-clear area (any kind of spot) moves to another one
    for (const w of C.walkers.values()) {
      const b = w.beach;
      if (!b || b.show || !b.spot || b.l3 || b.l3jan || w.l5coco || C.walkers.get(w.key) !== w || !cartHit(c, b.spot.x, b.spot.y)) continue;
      const key = b.spot.key;
      release(key, w);
      setOff(w, (w.jan && rakeSpot(w)) || pickSpot(w, key), 1);
    }
  }
  function cartLeg(c, L, t) { c.leg = L; c.s = 0; c.lastT = t; c.stop = null; c.moving = true; cartBlock(c, false); }
  // (L5b) someone standing where the cart is about to roll (its body, 40 px on): it waits; after 1.2 s they are asked to
  // step aside (a spot elsewhere); a show's chatter is waited for
  function cartBlocker(c, s) {
    const pts = [0, 14, 28, 42].map((d) => legAt(c.leg, s + d)[0]);
    for (const w of C.walkers.values()) {
      if (w === c.vendor || w.l5ride || w.el.style.visibility === 'hidden' || C.walkers.get(w.key) !== w || !w.beach) continue;
      if (!(w.pause > 0 || w.atMark || w.beach.there)) continue;   // walking past: they go on by
      if (pts.some((p) => Math.abs(w.x - p[0]) < 56 && w.y - p[1] > -36 && w.y - p[1] < 18)) return w;
    }
    return null;
  }
  function cartAside(c, w, t) {
    if (w.l5asideAt && t - w.l5asideAt < 4000) return;
    w.l5asideAt = t;
    const b = w.beach;
    if (b.show || !b.spot) return;
    const key = b.spot.key;
    release(key, w);
    l5.blocked.add(key);   // (not straight back onto it while the cart passes)
    setOff(w, (w.jan && rakeSpot(w)) || pickSpot(w, key), 1.2);
    l5.blocked.delete(key);
    l5note(`coconut cart: ${w.nick} steps aside`);
  }
  function cartStop(c, which, t) {
    c.stop = which; c.moving = false; c.face = 'east'; c.stopAt = t; c.lastAct = t; c.callUntil = t + 30_000; c.fillAt = t + 20_000; c.servedHere = 0; c.showSeen = false;
    cartBlock(c, true);
    C.l5Float(c.vendor, 'COCO FRÍO! {coco}', '#9dff7a');
    const d = C.director;
    l5Peek(c, 'coconut cart', c.pin[0] + 10, c.pin[1] - 42, clamp(d.zoom * 0.72, 1.6, 2.4), 10_000);
    l5note(`coconut cart: stop ${which} (${Math.round(c.pin[0])}, ${Math.round(c.pin[1])}): COCO FRÍO!`);
  }
  const cartSlots = (c) => (c.stop === 'A' ? c.S.stop_a.queue : c.B.queue);
  const cartFree = (w) => l5Free(w) && ['open', 'towel'].includes(w.beach.spot?.kind) && !w.beach.wet;
  function cartJoin(c, w, why) {
    if (c.queue.length >= 3 || c.queue.includes(w)) return false;
    holdForShow(w);
    w.l5coco = c.id;
    c.queue.push(w);
    c.lastAct = performance.now();
    stageWalk(w, cartSlots(c)[c.queue.length - 1], 1.2);
    l5note(`coconut cart: ${w.nick} queues (${why})`);
    return true;
  }
  function cartLeave(c, w) {
    if (C.walkers.get(w.key) !== w || w.l5coco !== c.id) return;
    w.l5coco = null;
    if (B.mode === 'beach') releaseFromShow(w);
  }
  function cartEnd(c, why) {
    l5.cart = null;
    l5Unpeek(c);
    for (const w of c.queue) cartLeave(c, w);
    c.queue = [];
    cartBlock(c, false);
    for (const k of ['shadow', 'body', 'wheels', 'cover', 'parasol']) c[k].el.remove();
    if (C.walkers.get(c.vendor.key) === c.vendor) { c.vendor.beach = { show: true }; remove(c.vendor); }
    l5.cartNext = performance.now() + rnd(480, 720) * 1000;
    C.lifeStatus('Coconut cart', why, c.t0);
    l5note(`coconut cart: ${why} (${c.servedAll || 0} coconuts)`);
  }
  function stepCart(c, t) {
    if (B.mode !== 'beach') { cartEnd(c, `gone (${B.mode === 'toClub' ? 'the trip back' : B.mode})`); return; }
    if (C.walkers.get(c.vendor.key) !== c.vendor) { cartEnd(c, 'the vendor was removed'); return; }
    c.queue = c.queue.filter((w) => C.walkers.get(w.key) === w && w.l5coco === c.id && w.beach?.show);
    const S = c.S;
    if (!c.stop) {   // rolling along the leg (waiting for anyone standing in its way)
      const dt = clamp((t - c.lastT) / 1000, 0, 0.1); c.lastT = t;
      const bl = cartBlocker(c, c.s);
      if (bl) { if (!c.waitAt) c.waitAt = t; c.moving = false; if (t - c.waitAt > 1200) cartAside(c, bl, t); if (t - c.waitAt > 9000) { c.waitAt = 0; c.s += dt * CART_V; } }
      else { c.waitAt = 0; c.moving = true; c.s += dt * CART_V; }
      const [p, dx, dy] = legAt(c.leg, c.s);
      c.pin = p;
      // the gap by the lifeguard tower (and the way in down the access): the vendor walks on the west side, clear of
      // the stairs; elsewhere: rolling east = handle west, rolling west = handle east
      if (p[0] < 990 && p[1] < 2135 && Math.abs(dy) >= Math.abs(dx)) c.face = 'west';
      else if (Math.abs(dx) > Math.abs(dy)) c.face = dx > 0 ? 'west' : 'east';
      if (c.s >= legLen(c.leg)) {
        const end = c.leg.at(-1);
        if (end === S.stop_a.cart) cartStop(c, 'A', t);
        else if (end === c.B.cart) cartStop(c, 'B', t);
        else { cartDraw(c, t); cartEnd(c, 'finished'); return; }
      }
      cartDraw(c, t);
      return;
    }
    // parked: shows, the party and limbo come first
    const run = C.events.running;
    if (run && !c.showSeen) { c.showSeen = true; for (const w of c.queue) cartLeave(c, w); c.queue = []; c.callUntil = 0; l5note(`coconut cart: a show (${run.kind}) started, the queue goes`); }
    if (c.peek && t - c.stopAt > 10_000) l5Unpeek(c);
    if (t > (c.clearAt || 0)) { c.clearAt = t + 1000; cartClear(c); }   // (L5c) and anyone who has picked a spot there since
    const hold = c.stop === 'A' ? S.stop_a.hold_s : c.B.hold_s;
    let leave = t - c.stopAt > hold * 1000 && !c.serving;
    // (L5b) nobody has queued for 20 s (after the call and the fill): on to the next stop
    if (!leave && !c.serving && !c.queue.length && !c.fillAt && t - c.lastAct > 20_000) { leave = true; c.why = 'nobody queued for 20 s, moves on'; }
    if (c.stop === 'A' && (partyMarks || limboLane)) { leave = true; c.why = 'packs up for the party / limbo'; }
    if (c.stop === 'B' && run && (run.kind === 'fight' || run.kind === 'quickdraw')) { leave = true; c.why = 'off east before the duel'; }
    if (leave) {
      if (c.serving) { cartLeave(c, c.serving.w); c.serving = null; }
      for (const w of c.queue) cartLeave(c, w);
      c.queue = [];
      if (c.why) l5note(`coconut cart: ${c.why}`);
      c.why = '';
      l5Unpeek(c);
      if (c.stop === 'A') cartLeg(c, [S.stop_a.cart, S.gap[1], S.gap[0], [c.B.cart[0] - 100, S.gap[0][1]], c.B.cart], t);   // (a duel at B: it moves straight on from there)
      else cartLeg(c, [c.pin.slice(), [1990, c.pin[1]]], t);
      cartDraw(c, t);
      return;
    }
    // nobody came after the call: the two nearest idle ones on open sand
    if (t > c.fillAt && c.fillAt && !c.queue.length && !c.servedHere && !run) {
      c.fillAt = 0;
      const near = [...C.walkers.values()].filter((w) => cartFree(w) && w.beach.spot.kind === 'open').sort((a, b) => Math.hypot(a.x - c.pin[0], a.y - c.pin[1]) - Math.hypot(b.x - c.pin[0], b.y - c.pin[1])).slice(0, 2);
      for (const w of near) cartJoin(c, w, 'nearest idle');
    } else if (c.fillAt && (c.queue.length || c.servedHere)) c.fillAt = 0;
    // the front of the queue: chop, hand over, step away (~4 s each); the others move up
    const front = c.queue[0];
    if (!c.serving && front?.atMark && Math.hypot(front.x - cartSlots(c)[0][0], front.y - cartSlots(c)[0][1]) < 6) {
      c.serving = { w: front, t0: t }; c.chopUntil = t + 1600;
      face(front, c.vendor.x - front.x);
    }
    if (c.serving) {
      const sv = c.serving, e = t - sv.t0;
      if (!sv.handed && e > 2000) { sv.handed = true; C.l5Float(sv.w, '+1 {coco}', '#9dff7a'); sv.w.cheerUntil = t + 600; }
      if (e > 4000) {
        c.serving = null; c.servedHere++; c.servedAll = (c.servedAll || 0) + 1; c.lastAct = t;
        c.queue.shift(); cartLeave(c, sv.w);
        c.queue.forEach((w, i) => stageWalk(w, cartSlots(c)[i], 1));
      }
    }
    for (const w of c.queue) if (w.atMark && w.l5faced !== c.stopAt) { w.l5faced = c.stopAt; face(w, c.vendor.x - w.x); }
    cartDraw(c, t);
  }
  // a chat line (index.html onChat): someone at the beach chatting within 30 s of the call queues
  function cartChat(w) {
    const c = l5.cart;
    if (!c || !c.stop || performance.now() > c.callUntil || c.queue.length >= 3 || !cartFree(w)) return;
    if (Math.hypot(w.x - c.pin[0], w.y - c.pin[1]) > 1000) return;
    cartJoin(c, w, 'chatted after the call');
  }
  function l5Stop(why) {
    if (l5.yacht) yachtEnd(l5.yacht, why);
    if (l5.cart) cartEnd(l5.cart, why);
  }
  function stepL5(t) {
    if (B.mode === 'beach' && !l5.landed) {   // landed: the first yacht in 90-180 s, the first cart in 3-5 min
      l5.landed = true; l5.yachtNext = t + rnd(90, 180) * 1000; l5.cartNext = t + rnd(180, 300) * 1000;
    } else if (B.mode === 'club' || B.mode === 'toClub') l5.landed = false;
    if (l5.yacht) stepYacht(l5.yacht, t);
    if (l5.cart) stepCart(l5.cart, t);
    if (B.mode !== 'beach' || !l5.art || t < (l5.tryAt || 0)) return;
    l5.tryAt = t + 1000;
    if (l5.yachtOn && !l5.yacht && t > l5.yachtNext) { yachtRun(false); if (!l5.yacht) l5.yachtNext = t + 15_000; }
    if (l5.cartOn && !l5.cart && t > l5.cartNext) { cartRun(false); if (!l5.cart) l5.cartNext = t + 15_000; }
    const W = l5.cartWant;   // the panel asked during a show: up to 90 s
    if (W && !l5.cart) { const r = cartRun(true); if (l5.cart || t - W.at > 150_000 || !/comes after/.test(r)) { l5.cartWant = null; if (!l5.cart) l5note(`coconut cart (panel): ${r}`); } }
  }
  function l5Cmd(m) {   // the panel's Run event for the four life picks (the club's two answer from the club)
    const names = { yacht: 'Party yacht', cart: 'Coconut cart', conga: 'Conga line', spill: 'Janny spill' };
    if (m.event === 'conga' || m.event === 'spill') { if (!B.active) return false; l5note(`${names[m.event]}: only in the club`); return true; }
    if (B.mode !== 'beach') { l5note(`${names[m.event]}: only at the beach (now: ${B.mode})`); return true; }
    let r;
    if (m.event === 'yacht') r = yachtRun(true);
    else { r = cartRun(true); if (/comes after/.test(r)) l5.cartWant = { at: performance.now() }; }
    l5note(`${names[m.event]}: ${r}`);
    return true;
  }
  B.l5 = {
    chat: cartChat, busy: () => (l5.yacht && l5.yacht.phase !== 'wait' ? 'party yacht' : ''), now: () => [l5.yacht && l5.yacht.phase !== 'wait' ? 'Party yacht' : '', l5.cart ? 'Coconut cart' : ''].filter(Boolean),
    yacht: (dir) => yachtRun(true, dir), cart: () => cartRun(true),   // (test hooks; dir 1 / -1 picks the direction)
    geo: () => ({ landing, spots: P.s.spots.map((s) => [s.kind, Math.round(s.x), Math.round(s.y), String(s.i)]), overflow: P.s.overflow.map((p) => p.map(Math.round)),
      obstacles: P.s.sandObstacles.map((p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round); }),
      shore: Array.from({ length: 39 }, (_, i) => { const x = i * 50; let y = 1900; while (y < 2688 && !isWater(x, y)) y += 4; return [x, y]; }),
      pieces: occl.map((o) => [o.a.id, o.a.x, o.a.y, o.a.w, o.a.h, o.a.base_y]).filter((r) => /tower|net|court|fire|post/.test(r[0])), route: P.s.route }),
    state: () => ({ yacht: l5.yacht ? { phase: l5.yacht.phase, dir: l5.yacht.dir, x: l5.yacht.ts ? Math.round(l5.yacht.x0 + l5.yacht.dir * YACHT_V * (performance.now() - l5.yacht.ts) / 1000) : null, riders: (l5.yacht.riders || []).map((r) => (r.w || r).nick), paddler: paddlerOut() } : null,
      yachtInS: Math.max(0, Math.round((l5.yachtNext - performance.now()) / 1000)), cart: l5.cart ? { stop: l5.cart.stop, pin: l5.cart.pin.map(Math.round), queue: l5.cart.queue.map((w) => w.nick), served: l5.cart.servedAll || 0 } : null,
      cartInS: Math.max(0, Math.round((l5.cartNext - performance.now()) / 1000)), landed: l5.landed, log: l5.log.slice(-12) }),
  };

  // ---------- modes ----------
  function show(on) {
    if (cv) cv.style.display = on ? 'block' : 'none';
    if (boxArt) boxArt.el.style.display = on ? 'block' : 'none';
    if (clubSun) clubSun.style.display = on ? 'block' : 'none';
    for (const o of occl) o.c.style.display = on && holdoutOn(o.a) ? 'block' : 'none';
  }
  let gen = 0;   // each command starts a new generation; a slower step of an older one (the ending's fade) stops itself
  let turn = null;
  const clubCam = () => ({ x: 960, y: 540, z: C.WIDE_Z });
  function beginTrip(toBeach) {
    const now = performance.now(), reversing = B.mode === 'toClub' || B.mode === 'toBeach';
    const from = reversing ? B.camAt(now) : C.cam;
    const before = reversing ? B.camAt(now - 1) : from;
    camFrom = { x: from.x, y: from.y, z: from.z }; t0 = now;
    clearBeachShot();
    turn = null;
    if (!reversing) return;
    const to = toBeach ? landingCam() : clubCam();
    const distance = Math.hypot(to.x - from.x, to.y - from.y, 500 * (to.z - from.z));
    const duration = Math.max(1, SCROLL_MS * Math.sqrt(Math.min(1, distance / (landingCam().y - 540))));
    turn = { to, duration, sun: B.sun, vx: from.x - before.x, vy: from.y - before.y, vz: from.z - before.z };
  }
  function turnCam(now) {
    const elapsed = Math.max(0, now - t0), u = clamp(elapsed / turn.duration, 0, 1);
    // Carry the incoming velocity through the command. Brake its contribution over
    // the first 0.6 s while the direct move eases toward the new destination.
    const e = smoother(u), a = camFrom, b = turn.to;
    const brakeMs = Math.min(600, turn.duration);
    const blend = brakeMs / 3 * (1 - (1 - clamp(elapsed / brakeMs, 0, 1)) ** 3) * (1 - e);
    return { x: lerp(a.x, b.x, e) + turn.vx * blend, y: lerp(a.y, b.y, e) + turn.vy * blend,
      z: lerp(a.z, b.z, e) + turn.vz * blend };
  }
  function go(mode) {
    if (!B.ready) { pending = mode; note(`${mode}: waiting for the pack`); return; }
    if (mode === 'beach' && (B.mode === 'ending' || B.mode === 'ended')) {
      gen++; pending = null; stopEnding(); B.mode = 'beach';
      beachShot = { x: C.cam.x, y: C.cam.y, z: C.cam.z, vx: 0, vy: 0, vz: 0 };
      note('at the beach'); return;
    }
    if (mode === 'beach' && (B.mode === 'club' || B.mode === 'toClub')) {
      gen++;
      C.events.interrupt('beach'); C.director.spot = null; C.endFollow();
      beginTrip(true);
      B.mode = 'toBeach'; B.active = true; show(true); if (!lifeguard) makeLifeguard();
      prepEnding();   // (the ending's players load while the camera travels)
      for (const w of C.walkers.values()) { w.upAt = 0; if (w.beach?.back) { w.beach = null; w.departAt = 0; } }   // on the way up: turn round now
      note('to the beach');
    } else if (mode === 'club' && ['beach', 'toBeach', 'ending', 'ended'].includes(B.mode)) {
      gen++; pending = null;
      C.events.interrupt('club');
      stopEnding();
      beginTrip(false);
      B.mode = 'toClub';
      // they set off up over ~6 s, not all in one frame (8 Dec 2026: that frame took ~0.1 s); the walkers off the end
      // of the beach go at once
      for (const w of C.walkers.values()) { w.departAt = null; if (w.beach?.gone) toClub(w); else if (w.beach && !w.beach.back) w.upAt = t0 + rnd(0, 6000); }
      note('back to the club');
    } else if (mode === 'ending') {
      if (B.mode === 'ending') return;   // already playing
      if (B.mode === 'beach' || B.mode === 'ended') playEnding();
      else { pending = 'ending'; if (B.mode !== 'toBeach') go('beach'); }   // from the club: down to the beach first
    }
  }
  const KEEP = 'club.beach';
  const remember = (mode) => { try { localStorage.setItem(KEEP, JSON.stringify({ mode, at: Date.now() })); } catch { /* private mode */ } };
  function recall() {   // the page was reloaded at the beach (OBS reloads sources now and then): back there, no scroll
    let k = null; try { k = JSON.parse(localStorage.getItem(KEEP) || 'null'); } catch { /* none */ }
    if (!k || k.mode !== 'beach' || Date.now() - k.at > 3 * 3600_000) return;
    B.mode = 'beach'; B.active = true; B.sun = 1; show(true); makeLifeguard();
    B.instantUntil = performance.now() + 30_000;   // chatters already here and those arriving right after: straight on their spots
    note('reloaded at the beach');
  }
  // The park trip and the ending own their cameras. A landed beach uses the ordinary
  // club director's follow / spot and event camera state, in beach world coordinates.
  const CAMERA_COMMANDS = ['next', 'random', 'wide', 'follow', 'peek'];
  let beachShot = null, nextArrivals = null, endingLanding = null;
  const followSeconds = clamp(Number(q.get('followmax')) || 22, 8, 150);
  const beachCrowd = () => [...C.walkers.values()].filter((w) => onSand(w) && free(w) && !w.performer && !w.l5ride);
  function clearBeachShot() {
    C.endFollow(); C.director.spot = null; C.director.wantNext = false; C.director.turnAt = 0;
    nextArrivals = null; beachShot = null; endingLanding = null;
  }
  function busyGroup(list) {
    let best = [];
    for (const w of list) {
      const near = list.filter((v) => Math.hypot(v.x - w.x, (v.y - w.y) * 1.4) <= 165);
      if (near.length > best.length) best = near;
    }
    return best.length ? [best.reduce((n, w) => n + w.x, 0) / best.length,
      best.reduce((n, w) => n + w.y, 0) / best.length] : showCenter('sand');
  }
  function peekBeach(name, crowd) {
    const spots = ['dance', 'dj', 'bar', 'jukebox', 'screen', 'talk'];
    const pick = spots.includes(name) ? name : spots[Math.floor(Math.random() * spots.length)];
    let at, label;
    if (pick === 'dance') { at = showCenter('party'); label = 'bonfire dance circle'; }
    else if (pick === 'dj') { at = B.show.tower(); label = 'lifeguard tower'; }
    else if (pick === 'bar') {
      const cart = [445, 1002], cam = C.cam;
      const visible = Math.abs(cart[0] - cam.x) <= 960 / cam.z && Math.abs(cart[1] - cam.y) <= 540 / cam.z;
      at = visible ? cart : FIRE; label = visible ? 'cafecito cart' : 'bonfire';
    } else { at = busyGroup(crowd); label = crowd.length ? 'busiest beach group' : 'open sand'; }
    C.endFollow();
    C.director.turnAt = 0;
    C.director.spot = { name: label, x: at[0], y: at[1] - 42, z: C.director.zoom, until: performance.now() + 7000 };
    return label;
  }
  // The page owns the director's settings, interval and choice of turn. Pick from walkers physically on the sand.
  B.autoCamera = (cmd) => {
    const crowd = beachCrowd();
    if (cmd === 'peek') return peekBeach(null, crowd);
    if (cmd === 'next') nextArrivals = new WeakSet(crowd);
    else if (cmd === 'random' && crowd.length) {
      nextArrivals = null;
      C.startFollow(crowd[Math.floor(Math.random() * crowd.length)]);
    }
  };
  function beachCameraCommand(m) {
    const d = C.director, crowd = beachCrowd();
    C.events.interrupt('panel ' + m.cmd);
    if (m.cmd === 'next') {
      d.wantNext = true; nextArrivals = new WeakSet(crowd);
      note('next: waiting for the next beach arrival');
    } else if (m.cmd === 'wide') {
      d.wantNext = false; nextArrivals = null; C.endFollow(); d.spot = null;
      d.turnAt = 0; d.next = performance.now() + d.every * 1000 * rnd(0.85, 1.2);
      note('wide: beach landing view');
    } else if (m.cmd === 'peek') {
      d.wantNext = false; nextArrivals = null;
      note('peek: ' + peekBeach(m.spot, crowd));
    } else {
      const w = m.cmd === 'follow' ? crowd.find((v) => v.nick.toLowerCase() === String(m.nick).toLowerCase()) :
        crowd[Math.floor(Math.random() * crowd.length)];
      if (w) { nextArrivals = null; C.startFollow(w); note(m.cmd + ': following ' + w.nick + ' at the beach'); }
      else note(m.cmd + ': ' + (m.cmd === 'follow' ? m.nick + ' is not at the beach' : 'no beach chatters yet'));
    }
  }
  function stepBeachCamera(t, dt) {
    const d = C.director;
    const autoNext = d.on && d.turnAt && t >= d.next && !d.follow && !d.spot;
    if ((d.wantNext || autoNext) && nextArrivals && !C.events.running) {
      const w = beachCrowd().find((v) => !nextArrivals.has(v));
      if (w) {
        const manual = d.wantNext;
        C.startFollow(w); nextArrivals = null;
        if (manual) note('next: following ' + w.nick + ' at the beach');
      }
    }
    if (d.follow && (!onSand(d.follow.w) || C.walkers.get(d.follow.w.key) !== d.follow.w ||
        t - d.follow.since > (d.follow.max || followSeconds * 1000))) C.endFollow();
    const L = landingCam(), f = d.follow;
    const target = C.events.camera || (f && { x: f.w.x, y: f.w.y - (f.w.emH || 60) * C.SIZE * 0.6, z: f.z || d.zoom }) || d.spot || L;
    if (!beachShot) beachShot = { ...L, vx: 0, vy: 0, vz: 0 };
    const s = beachShot, z = clamp(target.z, 1, 3), h = P.m.stage?.[1] || 2688;
    const bounded = (x, y, zoom) => [clamp(x, 960 / zoom, 1920 - 960 / zoom), clamp(y, 540 / zoom, h - 540 / zoom)];
    const [x, y] = bounded(target.x, target.y, z);
    [s.z, s.vz] = C.damp(s.z, s.vz, z, 1.5, dt);
    [s.x, s.vx] = C.damp(s.x, s.vx, x, f ? 0.75 : 1.4, dt);
    [s.y, s.vy] = C.damp(s.y, s.vy, y, f ? 0.75 : 1.4, dt);
    [s.x, s.y] = bounded(s.x, s.y, s.z);
  }
  B.onCmd = (m) => {
    if (m.cmd === 'beach' || m.cmd === 'club' || m.cmd === 'ending') { if (m.cmd !== 'ending') pending = null; go(m.cmd); remember(m.cmd === 'club' ? 'club' : 'beach'); return true; }   // (the ending is at the beach too: a reload during it stays there)
    if (m.cmd === 'runEvent' && ['yacht', 'cart', 'conga', 'spill'].includes(m.event)) return l5Cmd(m);   // (L5)
    if (B.active && (CAMERA_COMMANDS.includes(m.cmd) || m.cmd === 'runEvent')) {
      if (B.mode !== 'beach') { note(m.cmd + ': unavailable during ' + B.mode); return true; }
      if (m.cmd === 'runEvent') return false;
      beachCameraCommand(m); return true;
    }
    return false;
  };
  // panel "Restart the scene" (owner, 11 Dec 2026, M48b): back to the club at once from wherever the stream is (the trip
  // either way, the beach, the ending), no scroll. The page has already stopped its show; this ends the beach's part:
  // the ending's video, a limbo or party set, the trip, and everyone at or on the way to the beach stands in the club
  // (placed there, not a long walk up). Nobody is removed; the club's camera and director take over.
  B.restart = () => {
    const was = B.mode;
    gen++; pending = null; turn = null;
    if (!C) { remember('club'); return was; }   // (the club isn't up yet: drop a waiting trip and remember the club, so recall() at build() doesn't go back to the beach; review of M48b)
    stopEnding(); endLimbo(); partyMarks = null; clearBeachShot();
    let back = 0;
    for (const w of [...C.walkers.values()]) {
      if (C.walkers.get(w.key) !== w) continue;
      w.upAt = 0; w.departAt = null;
      if (!w.beach && !w.couple) continue;
      lowerName(w); restoreActorLayer(w);
      if (w.beach?.spot) release(w.beach.spot.key, w);
      if (ball?.fly?.to === w) ball.fly = null;
      unwade(w);
      w.beach = null; w.couple = null; w.headOn = null; w.zy = undefined; w.pose = null;
      if (!inClub(w)) { [w.x, w.y] = C.restartPoint?.(w) || clubExit(w.lane); back++; }
      w.tx = w.x; w.ty = w.y; w.path = []; w.slow = 1;
      C.release(w);
    }
    couple = null;
    B.mode = 'club'; B.active = false; B.sun = 0; B.instantUntil = 0; B.clubHidden = false; B.crossing = null;
    show(false); dropLifeguard();
    if (clubSun) clubSun.style.opacity = '0';
    remember('club');
    note(`restart: in the club at once (was ${was}${back ? `, ${back} chatter${back === 1 ? '' : 's'} back in from outside` : ''})`);
    return was;
  };
  // the camera while the beach owns it (null = the club's own camera)
  const landingCam = () => ({ x: (landing[0] + landing[2]) / 2, y: (landing[1] + landing[3]) / 2, z: 1920 / (landing[2] - landing[0]) });
  // the way down: rest on the club, scroll to the monument zooming in as it slows, hold, scroll on to the landing zooming
  // back out (each scroll eases in and out; together they take SCROLL_MS, split by how far down the monument lies)
  function downCam(now, L) {
    const a = camFrom, k = clamp((STATUE[1] - a.y) / (L.y - a.y), 0.05, 0.95);
    const S = { x: STATUE[0], y: STATUE[1], z: lerp(a.z, L.z, k) * STATUE_ZOOM };
    const d1 = SCROLL_MS * k, d2 = SCROLL_MS - d1;
    let t = now - t0 - CAM_HOLD_MS;
    if (t <= 0) return { x: a.x, y: a.y, z: a.z, done: false };
    if (t < d1) { const e = smoother(t / d1); return { x: lerp(a.x, S.x, e), y: lerp(a.y, S.y, e), z: lerp(a.z, S.z, e), done: false }; }
    t -= d1;
    if (t < STATUE_MS) return { x: S.x, y: S.y, z: S.z, done: false };
    t -= STATUE_MS;
    const e = smoother(t / d2);
    return { x: lerp(S.x, L.x, e), y: lerp(S.y, L.y, e), z: lerp(S.z, L.z, e), done: t >= d2 };
  }
  B.camAt = (now) => {
    if (B.mode === 'club' || !landing) return null;
    const L = landingCam();
    if (turn && (B.mode === 'toClub' || B.mode === 'toBeach')) return turnCam(now);
    if (B.mode === 'toBeach') { const c = downCam(now, L); return { x: c.x, y: c.y, z: c.z }; }
    if (B.mode === 'toClub') {
      const e = smoother(clamp((now - t0) / SCROLL_MS, 0, 1)), to = { x: 960, y: 540, z: C.WIDE_Z };
      return { x: lerp(camFrom.x, to.x, e), y: lerp(camFrom.y, to.y, e), z: lerp(camFrom.z, to.z, e) };
    }
    if (B.mode === 'ending' && endingLanding) {
      const { from, at, duration } = endingLanding, e = smoother((now - at) / duration);
      return { x: lerp(from.x, L.x, e), y: lerp(from.y, L.y, e), z: lerp(from.z, L.z, e) };
    }
    return B.mode === 'beach' && beachShot ? beachShot : L;
  };
  B.step = (t, dt) => {
    if (!C) return;
    if (B.mode === 'club') { settleReturns(t); if (P) stepCrossing(); return; }
    const rest = B.mode === 'toBeach' && !turn ? CAM_HOLD_MS : 0;
    const f = clamp((t - t0 - rest) / (turn?.duration ?? SCROLL_MS), 0, 1);
    if (B.mode === 'toBeach') {
      B.sun = turn ? lerp(turn.sun, 1, smoother(f)) : Math.max(B.sun, band(0.12, 0.5, f));
      if (turn ? f >= 1 : landing && downCam(t, landingCam()).done) {
        turn = null; B.mode = 'beach'; note('at the beach');
        if (pending === 'ending') { pending = null; playEnding(); }
      }
    } else if (B.mode === 'toClub') {
      B.sun = turn ? lerp(turn.sun, 0, smoother(f)) : Math.min(B.sun, 1 - band(0.3, 0.92, f));
      if (f >= 1) { turn = null; B.mode = 'club'; B.active = false; B.sun = 0; show(false); dropLifeguard(); B.clubHidden = false; note('in the club'); }
    }
    else B.sun = 1;
    if (clubSun) clubSun.style.opacity = B.sun.toFixed(3);
    const cam = C.cam, half = 540 / cam.z;
    B.clubHidden = B.mode !== 'club' && cam.y - half > CLUB_H + 4;   // the club's room isn't on screen: it needn't draw
    stepWalkers(t);
    if (limboLane) clearLimboLane();
    if (B.mode === 'beach') stepBeachCamera(t, dt);
    stepCrossing();
    stepLifeguard(t);
    stepBall(t); stepFrisbee(t);
    if (l3.talks.length || l3.rakes.length) stepL3Calls(t);
    stepL3Ball(t);
    if (l5.yacht || l5.cart || B.mode === 'beach' || l5.landed) stepL5(t);   // (L5) the yacht and the coconut cart
    if (B.mode !== 'club') draw(t);
    if (B.mode === 'ending' || B.mode === 'ended') { stepOverlay(); stepCouple(t); stepTitle(); }
    if (boxArt) liftNames();
  };

  // ---------- the stream-ending video ----------
  // the ending: the live beach fades into the video's first frame, paused, with the chatters drawn over it at the same
  // places; then it plays (no sheep in either since beach-b).
  // (owner via the club-look session, 8 Dec 2026) With a ground grid in anchors.json the chatters over the video are
  // the LIVE walkers, still doing what they do on the beach: each frame every beach walker, the ball and the lifeguard
  // is placed by interpolating the grid's projected ground points (and their visibility) at its stage position. After
  // the video, loop.mp4 (if there) keeps the final banner shot moving; anchors.couple adds two chatters walking in
  // from the right and standing together looking at the sunset, hearts rising above them. Without a grid: the old
  // frozen copies placed from the spot table.
  const FADE_MS = 1400;
  let loopVideo = null, live = false, couple = null, frontImg = null;
  const mkVideo = (src, z) => {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.style.cssText = `position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:${z};display:none;background:transparent;object-fit:cover`;
    v.src = src;
    document.getElementById('stage').append(v);
    return v;
  };
  // (9 Dec 2026, M24 stream-load baseline: the longest stall, ~0.3 s, came right before the ending, while the page made
  // the video players and fetched and parsed the 13.8 MB anchors.json) the players are made when the trip down starts,
  // and anchors.json is parsed a few seconds after the page loads, before anything is on show
  let anchorsP = null, prepP = null;
  const loadAnchors = () => (anchorsP ||= fetch(ENDING + 'anchors.json', { cache: 'no-store' }).then((r) => r.json()).catch(() => { anchorsP = null; return null; }));   // (a failed load is tried again next time)
  const prepEnding = () => (prepP ||= (async () => {
      video = mkVideo(ENDING + 'ending.mp4', 50);
      overlay = document.createElement('div');
      removedActors.observe(overlay, { childList: true });
      overlay.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:60;display:none;pointer-events:none;overflow:hidden';
      document.getElementById('stage').append(overlay);
      const endingAnchors = await loadAnchors();
      if (endingAnchors && !endingAnchors.grid && !endingAnchors.loop) return; // the original anchor-key pack holds the last frame
      try { const r = await fetch(ENDING + 'loop.mp4', { method: 'HEAD', cache: 'no-store' }); if (r.ok) { loopVideo = mkVideo(ENDING + 'loop.mp4', 49); loopVideo.loop = true; } } catch { /* no loop */ }
  })());
  async function playEnding() {
    C.events.interrupt('ending');
    l5Stop('gone (the ending)');   // (L5) the yacht and the cart go; riders and customers back on their spots
    clearBeachShot();
    if (B.mode === 'ended') stopEnding();
    const L = landingCam(), from = { x: C.cam.x, y: C.cam.y, z: C.cam.z };
    if (Math.hypot(L.x - from.x, L.y - from.y, 500 * (L.z - from.z)) > 2) {
      endingLanding = { from, at: performance.now(), duration: 1800 };
    }
    const my = ++gen;
    const active = (mode = 'ending') => gen === my && B.mode === mode;
    B.mode = 'ending'; hideTitle();
    await prepEnding();
    if (!active()) return;
    const data = await loadAnchors();
    if (!active()) return;
    anchors = data;
    const failed = (error) => {
      if (!active()) return;
      note(`ending: ${error?.message || 'playback failed'}`);
      stopEnding(); B.mode = 'beach';
    };
    video.onerror = () => { if (video.error) failed(video.error); };
    video.pause();
    try { video.currentTime = 0; } catch { /* not loaded yet */ }
    if (loopVideo) { loopVideo.pause(); loopVideo.style.display = 'none'; }
    if (video.readyState < 2) await new Promise((resolve) => {
      const ready = () => { clearTimeout(timeout); video.removeEventListener('loadeddata', ready); resolve(); };
      const timeout = setTimeout(ready, 4000);
      video.addEventListener('loadeddata', ready);
    });
    if (!active()) return;
    if (endingLanding) {
      const remaining = endingLanding.at + endingLanding.duration - performance.now();
      if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
      if (!active()) return;
      endingLanding = null;
    }
    video.onended = async () => {
      if (!active() || !video.ended) return;
      B.mode = 'ended';
      if (!loopVideo) { note('ending: holding the last frame'); return; }
      const loopFailed = (error) => {
        if (!active('ended') || loopVideo.style.display === 'none') return;
        loopVideo.style.display = 'none'; video.style.display = 'block';
        note(`loop: ${error?.message || 'playback failed'}`);
      };
      loopVideo.onerror = () => { if (loopVideo.error) loopFailed(loopVideo.error); };
      loopVideo.currentTime = 0; loopVideo.style.display = 'block';
      try {
        await loopVideo.play();
        if (active('ended') && !loopVideo.error) { video.style.display = 'none'; note('ending: looping the banner shot'); }
      } catch (e) { loopFailed(e); }
    };
    live = !!(anchors?.grid && anchors.frames?.[0]?.g);
    buildClones();
    // the copies take over at once (live figures hidden), the picture under them fades from the live beach to the video
    video.style.transition = 'none'; video.style.opacity = '0'; video.style.display = 'block';
    overlay.style.transition = 'none'; overlay.style.opacity = '1'; overlay.style.display = anchors ? 'block' : 'none';
    putBoxOnEnding();
    stepOverlay();
    if (anchors) C.people.style.visibility = 'hidden';
    document.getElementById('bubbles').style.visibility = 'hidden';
    void video.offsetWidth;   // start the fade from 0
    video.style.transition = `opacity ${FADE_MS}ms ease-in-out`; video.style.opacity = '1';
    await new Promise((r) => setTimeout(r, FADE_MS + 100));
    if (B.mode !== 'ending' || gen !== my) return;   // "club" came in during the fade
    document.getElementById('bubbles').style.visibility = 'hidden';
    try { await video.play(); if (active()) note(`ending: playing${anchors ? (live ? ' with the live chatters' : ' with chatters') : ''}`); }
    catch (e) { failed(e); }
  }
  function restoreActorLayer(w) {
    if (!overlay || w.el.parentNode !== overlay) return;
    C.people.append(w.el); w.el.style.display = ''; w.el.style.opacity = ''; w.elT = '';
  }
  function stopEnding() {
    if (!video) return;
    hideTitle();
    video.onended = video.onerror = null; video.pause(); video.style.display = 'none'; overlay.style.display = 'none';
    if (loopVideo) { loopVideo.onerror = null; loopVideo.pause(); loopVideo.style.display = 'none'; }
    if (live) {   // the live figures go back to the beach
      for (const w of C.walkers.values()) {
        restoreActorLayer(w);
        if (w.couple) {
          const saved = w.couple.saved;
          if (w.costume !== saved.costume || w.emote !== saved.emote) C.unwear?.(w);
          w.costume = saved.costume; w.pose = saved.pose; w.zy = saved.zy;
          w.el.style.zIndex = saved.zIndex; w.zI = undefined;
          setWade(w, saved.wade);
          w.couple = null; w.headOn = null;
        }
      }
      if (lifeguard?.holder) {
        const a = P.s.lifeguard;
        lifeguard.el.style.left = `${a[0]}px`; lifeguard.el.style.top = `${a[1]}px`;
        C.people.append(lifeguard.el); lifeguard.holder.remove(); lifeguard.holder = null;
      }
      if (ball) for (const el of [ball.el, ball.sh]) if (el) {
        el.style.display = ''; el.style.opacity = ''; C.people.append(el);
      }
      if (disc && disc.el.parentNode === overlay) { disc.el.style.display = ''; disc.el.style.opacity = ''; C.people.append(disc.el); }
    }
    restoreBoxFromEnding();
    live = false; couple = null; frontImg = null;
    overlay.replaceChildren(); clones.clear();
    C.people.style.visibility = '';
    document.getElementById('bubbles').style.visibility = '';
  }
  function putBoxOnEnding() {
    if (!boxArt) return;
    const box = boxArt, el = box.el;
    box.cut = true;
    box.voices.length = 0;
    if (!live) {
      // The old table lacks a prop key. Keep it in world space under the
      // incoming video and let the existing cut fade it out.
      el.style.zIndex = '3';
      C.people.parentNode.append(el);
      return;
    }
    box.onVideo = true;
    el.style.left = el.style.top = '0px';
    overlay.append(el);
    const shadow = box.shadow.im.cloneNode();
    shadow.style.cssText = `position:absolute;left:${box.shadow.offset[0] * 2}px;top:${box.shadow.offset[1] * 2}px;
      width:${box.shadow.size[0] * 2}px;height:${box.shadow.size[1] * 2}px;image-rendering:pixelated`;
    const holder = document.createElement('div');
    holder.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:0';
    holder.append(shadow); overlay.prepend(holder);
    box.videoShadow = holder;
  }
  function restoreBoxFromEnding() {
    if (!boxArt?.cut) return;
    const box = boxArt, el = box.el;
    box.onVideo = box.cut = false;
    box.videoShadow?.remove(); box.videoShadow = null;
    el.style.left = `${box.x * 2}px`; el.style.top = `${box.y * 2 + CLUB_H}px`;
    el.style.transform = ''; el.style.display = 'block';
    el.style.zIndex = String(Math.round(BOX[1] * 8) + 12);
    C.people.append(el);
  }
  // each chatter at a beach spot gets one copy of their whole figure (emote, shadow, name box, as the page draws it
  // at the beach) over the video, placed per frame from the spot table; at the cut the live figures hide and the copies
  // take over in the same places, so nobody doubles or jumps (without a grid)
  function buildClones() {
    overlay.replaceChildren(); clones.clear();
    if (!anchors) return;
    if (live) {
      if (lifeguard) {   // the lifeguard keeps scanning the sea: its element rides a holder placed by its own anchor
        const h = document.createElement('div');
        h.style.cssText = `position:absolute;left:0;top:0;width:0;height:0;z-index:${lifeguard.el.style.zIndex}`;
        lifeguard.el.style.left = '0px'; lifeguard.el.style.top = '0px';
        h.append(lifeguard.el); overlay.append(h); lifeguard.holder = h;
      }
      if (ball) { overlay.append(ball.el); if (ball.sh) overlay.append(ball.sh); }
      if (disc && anchors.frames?.[0]?.['frisbee-a']) overlay.append(disc.el);
      couple = anchors.couple ? { data: anchors.couple, state: 'wait', who: [], hearts: [], nextHeart: 0 } : null;
      return;
    }
    const copy = (el) => {
      const c = el.cloneNode(true);
      c.style.transform = ''; c.style.transition = ''; c.style.left = '0px'; c.style.top = '0px';
      c.style.zIndex = ''; c.style.opacity = ''; c.style.visibility = 'visible';
      return c;
    };
    const list = [...C.walkers.values()].filter((w) => w.beach?.spot && w.el.isConnected).sort((a, b) => a.y - b.y);   // back to front
    // a spot the video's table doesn't know (the page's extra fire ring and wading rows, 8 Dec 2026): the nearest free
    // spot it does know
    // (Terra QA finding 2, 8 Dec 2026: the current video marks bonfire-1..8 and towels-4 invisible in every frame, so
    // their occupants vanished at the cut) a spot that isn't visible in the first frame counts as unknown too
    const f0 = anchors.frames?.[0] || {}, seen = (k) => !!(f0[k] && f0[k][3]);
    const used = new Set(list.map((w) => String(w.beach.spot.key)).filter(seen));
    const known = [...P.s.spots.map((s) => [String(s.i), s.x, s.y]), ...P.s.overflow.map((p, k) => [`overflow-${k + 1}`, p[0], p[1]])].filter(([k]) => k !== 'overflow-62' && seen(k));
    for (const w of list) {
      let key = String(w.beach.spot.key);
      if (!seen(key)) {
        const near = known.filter(([k]) => !used.has(k)).sort((a, b) => Math.hypot(a[1] - w.x, a[2] - w.y) - Math.hypot(b[1] - w.x, b[2] - w.y))[0];
        if (!near) continue;
        key = near[0]; used.add(key);
      }
      const d = document.createElement('div');
      d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;will-change:transform';
      const who = copy(w.el);
      if (raisedNames.has(w)) who.append(w.nm.cloneNode(true));
      d.append(who); overlay.append(d);
      clones.set(d, { key });
    }
    // the ball at its rest spot, placed per frame from the video's 'ball' anchor (the ground point under it, as for
    // the chatters); no such anchor: no ball over the video
    if (ball && anchors.frames?.[0]?.ball) {
      const d = document.createElement('div');
      d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0';
      if (ball.sh) { const sh = ball.shImg.cloneNode(true); sh.style.display = 'block'; d.append(sh); }
      const b = ball.img.cloneNode(true);
      b.style.display = 'block'; b.style.backgroundPosition = '0px 0px';
      b.style.top = `${-(ball.A.anchor?.y ?? ball.A.h / 2) - (ball.A.h / 2 - 2)}px`;
      d.append(b); overlay.append(d);
      clones.set(d, { key: 'ball' });
    }
    if (lifeguard && anchors.frames?.[0]?.lifeguard) {
      const d = document.createElement('div');
      d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0';
      d.append(copy(lifeguard.el)); overlay.append(d);
      clones.set(d, { key: 'lifeguard' });
    }
  }
  // the anchor frame on screen now: the ending's frame, the last one once it has ended, or the loop's own frames
  function frameNow() {
    const L = anchors.loop;
    if (B.mode === 'ended' && loopVideo && loopVideo.style.display !== 'none' && L?.frames?.length) return L.frames[Math.floor(loopVideo.currentTime * (L.fps || 30)) % L.frames.length] || {};
    const n = anchors.frames?.length || 1, fps = anchors.fps || 30;
    return anchors.frames?.[B.mode === 'ended' ? n - 1 : Math.min(n - 1, Math.floor(video.currentTime * fps))] || {};
  }
  // a stage ground point -> [x, y, scale, visible] in video px, from the 4 grid points around it (visibility of the
  // nearest); outside the grid: not visible
  function project(fr, x, y) {
    const G = anchors.grid, g = fr.g;
    if (!G || !g) return null;
    const fx = (x - G.x0) / G.step, fy = (y - G.y0) / G.step;
    if (fx < 0 || fy < 0 || fx > G.cols - 1 || fy > G.rows - 1) return null;
    const i = Math.min(G.cols - 2, Math.floor(fx)), j = Math.min(G.rows - 2, Math.floor(fy)), u = fx - i, v = fy - j;
    const p00 = g[j * G.cols + i], p10 = g[j * G.cols + i + 1], p01 = g[(j + 1) * G.cols + i], p11 = g[(j + 1) * G.cols + i + 1];
    if (!p00 || !p10 || !p01 || !p11) return null;
    const bl = (k) => (p00[k] * (1 - u) + p10[k] * u) * (1 - v) + (p01[k] * (1 - u) + p11[k] * u) * v;
    const near = u < 0.5 ? (v < 0.5 ? p00 : p01) : (v < 0.5 ? p10 : p11);
    return [bl(0), bl(1), bl(2), near[3]];
  }
  // (owner, 10 Dec 2026: no fade) a chatter close to the camera stays fully drawn at their true size; only a point
  // the video marks hidden (behind something, or off the ground grid) hides them
  const fadeAt = (a) => (a && a[3] ? 1 : 0);
  function putAt(el, a, extraY = 0) {
    const fade = fadeAt(a);
    if (fade <= 0) { if (el.style.display !== 'none') el.style.display = 'none'; return null; }
    if (el.style.display === 'none') el.style.display = '';
    el.style.opacity = fade < 1 ? fade.toFixed(2) : '';
    const k = a[2] * C.cam.z;
    const tr = `translate(${a[0].toFixed(1)}px, ${(a[1] + extraY * k).toFixed(1)}px) scale(${k.toFixed(3)})`;
    el.style.transform = tr;
    return tr;
  }
  function stepOverlay() {
    if (!anchors || !video) return;
    const fr = frameNow();
    if (!live) {
      for (const [d, c] of clones) {
        const a = fr[c.key];   // [x, y, scale, visible] in 1920x1080 video px; scale = 1 at the live landing view
        const fade = fadeAt(a);
        if (fade <= 0) { d.style.display = 'none'; continue; }
        d.style.display = 'block'; d.style.opacity = fade.toFixed(2);
        // the copies keep their own stage-px size (the walker's scale is inside them); the camera's zoom times the table's
        d.style.transform = `translate(${a[0].toFixed(1)}px, ${a[1].toFixed(1)}px) scale(${(a[2] * C.cam.z).toFixed(3)})`;
      }
      return;
    }
    if (boxArt?.onVideo) {
      const a = project(fr, ...BOX);
      putAt(boxArt.el, a); putAt(boxArt.videoShadow, a);
    }
    for (const w of C.walkers.values()) {
      if (!w.beach || w.couple) continue;   // (chatters in the club stay hidden with the people layer)
      if (w.el.parentNode !== overlay) overlay.append(w.el);
      const tr = putAt(w.el, project(fr, w.x, w.y));
      if (tr) w.elT = tr;   // (so the club's own place() doesn't skip its next write and leave a stale frame)
    }
    if (lifeguard?.holder) putAt(lifeguard.holder, fr.lifeguard || null);
    if (ball?.pos) {
      const a = project(fr, ball.pos.x, ball.pos.y), half = ball.A.h / 2 - 2;
      putAt(ball.el, a, -(ball.pos.h > 0.5 ? ball.pos.h : half));
      if (ball.sh) { const s = putAt(ball.sh, a); if (s) ball.sh.style.transform = `${s} scale(${clamp(1 - ball.pos.h / 300, 0.45, 1).toFixed(2)})`; }
    }
    if (disc?.pos && disc.el.parentNode === overlay) putAt(disc.el, project(fr, disc.pos.x, disc.pos.gy), disc.pos.y - disc.pos.gy);
  }
  // two chatters walk in from the right along the sand and stand together looking at the sunset, hearts rising
  function stepCouple(t) {
    if (!live || !couple) return;
    const D = couple.data, vt = B.mode === 'ending' ? video.currentTime : Infinity;
    if (couple.state === 'wait') {
      if (vt < (D.rest_s || 0)) return;
      // who (owner, 8 Dec 2026): the two most recently active chatters on the beach; too few there: recently active
      // chatters from the club (their own names); only one in chat: just them. Always wearing ComfYEE and pepoComfy.
      const ok = (w) => !w.jan && !w.leaving && C.walkers.get(w.key) === w;
      const byLast = (a, b) => b.last - a.last;
      const pick = [...C.walkers.values()].filter((w) => ok(w) && w.beach?.there).sort(byLast).slice(0, 2);
      if (pick.length < 2) pick.push(...[...C.walkers.values()].filter((w) => ok(w) && !w.beach && !pick.includes(w)).sort(byLast).slice(0, 2 - pick.length));
      if (!pick.length || !D.enter?.length || !D.stops?.length) { couple.state = 'none'; return; }
      // left to right along the stops; each walks the enter path shifted sideways by its stop's offset from the pair's
      // middle, so they come in side by side as they will stand
      const stops = D.stops.slice(0, pick.length).map((p, k) => ({ p, k })).sort((a, b) => a.p[0] - b.p[0]);
      const midX = stops.reduce((a, s) => a + s.p[0], 0) / stops.length, sMid = stops.reduce((a, s) => a + (s.p[2] || 1), 0) / stops.length;
      const LOOK = ['ComfYEE', 'pepoComfy'];
      pick.forEach((w, i) => {
        actorElements.set(w.el, w);
        const stop = stops[i].p, dx = (stop[0] - midX) / sMid;
        const saved = { pose: w.pose, zy: w.zy, wade: w.wade || 0, zIndex: w.el.style.zIndex, costume: w.costume, emote: w.emote };
        unwade(w); w.zy = undefined;
        C.wear?.(w, LOOK[i % 2]);
        const s0 = D.enter[0][2] || 1;
        const pts = (Array.isArray(D.enter[0][0]) ? D.enter[i] : D.enter).map(([x, y, s]) => [Array.isArray(D.enter[0][0]) ? x : x + dx * (s || 1), y, s || 1]).concat([stop]);
        let len = 0; const cum = [0];
        for (let k = 1; k < pts.length; k++) { len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); cum.push(len); }
        const meanS = pts.reduce((a, p) => a + (p[2] || 1), 0) / pts.length;
        const dur = (D.walk_s ? D.walk_s * 1000 : (len / (70 * meanS * C.cam.z)) * 1000) + i * 350;
        w.couple = { saved, i, pts, cum, len, t0: t + i * 350, dur, s0 };
        // (owner, 9 Dec 2026) what they say in chat shows as a normal bubble over their head (index.html headOf)
        // (the emote's own drawn box, in stage px: the page can be scaled to fit its window)
        w.headOn = () => {
          if (!w.couple?.at || w.el.style.display === 'none' || !w.em) return [-999, -999];
          const st = document.getElementById('stage').getBoundingClientRect(), r = w.em.getBoundingClientRect(), z = st.width / 1920 || 1;
          return [(r.left + r.width / 2 - st.left) / z, (r.top - st.top) / z - 10];
        };
        if (w.el.parentNode !== overlay) overlay.append(w.el);
        w.el.style.zIndex = '900000';
        w.pose = (tt) => ({ bob: Math.abs(Math.sin(tt / 160 + i)) * 3, tilt: 0 });   // walking
      });
      couple.who = pick; couple.state = 'walk';
      if (D.front !== false && !frontImg) {
        frontImg = new Image(); frontImg.src = ENDING + 'couple-front.png';
        frontImg.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:950000;pointer-events:none';
        frontImg.onerror = (e) => e.currentTarget.remove();
        overlay.append(frontImg);
      }
    }
    if (couple.state === 'walk' || couple.state === 'stand') {
      let arrived = 0;
      for (const w of couple.who) {
        const c = w.couple;
        if (!c || C.walkers.get(w.key) !== w) { arrived++; continue; }
        const f = clamp((t - c.t0) / c.dur, 0, 1), at = f * c.len;
        let k = 1; while (k < c.cum.length - 1 && c.cum[k] < at) k++;
        const a = c.pts[k - 1], b = c.pts[k], seg = (c.cum[k] - c.cum[k - 1]) || 1, u = clamp((at - c.cum[k - 1]) / seg, 0, 1);
        const p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2] || 1, b[2] || 1, u), 1];
        putAt(w.el, p);
        w.el.style.zIndex = '900000';
        if (f >= 1) { arrived++; if (!c.still) { c.still = true; w.pose = (tt) => ({ bob: Math.abs(Math.sin(tt / 1400 + c.i)) * 0.6, tilt: Math.sin(tt / 2600 + c.i) * 2 }); } }
        c.at = p;
        // (owner, 8 Dec 2026, after watching the ending) walking in they face where they walk (a path straight up or
        // down keeps the last side); once they stand, both look left, at the sunset
        if (c.still) c.dir = -1;
        else { const dx = b[0] - a[0], dy = b[1] - a[1]; if (Math.abs(dx) > Math.abs(dy) * 0.2) c.dir = Math.sign(dx); }
        face(w, c.dir || -1);
      }
      // (owner, 8 Dec 2026) the first heart 3 s after both have turned to the sun
      if (arrived >= couple.who.length && couple.state === 'walk') { couple.state = 'stand'; couple.nextHeart = t + 3000; }
      if (couple.state === 'stand' && t >= couple.nextHeart) { heart(); couple.nextHeart = t + rnd(8000, 10000); }
    }
  }
  // "Stream ending" in the club sign's neon script, top left just above the sun (owner, 8 Dec 2026): drawn by the page,
  // not in the video. Native club pixels shown at 2x (tools/stream-ending-title.py); it lights up with a neon flicker
  // once the camera has settled and stays on, softly buzzing, over the loop.
  const TITLE_SRC = '/club/assets/stream-ending.png', TITLE_AT = [120, 200], TITLE_LEAD_S = 4.5;
  let title = null;
  function stepTitle() {
    if (!title) {
      title = new Image(); title.src = TITLE_SRC; title.alt = '';
      title.style.cssText = `position:absolute;left:${TITLE_AT[0]}px;top:${TITLE_AT[1]}px;z-index:61;display:none;pointer-events:none;image-rendering:pixelated`;
      document.getElementById('stage').append(title);
    }
    if (title.style.display !== 'none' || !title.naturalWidth) return;
    const settled = B.mode === 'ended' || (video && video.duration > 0 && video.currentTime >= video.duration - TITLE_LEAD_S);
    if (!settled) return;
    title.style.width = `${title.naturalWidth * 2}px`; title.style.height = `${title.naturalHeight * 2}px`;
    title.style.display = 'block';
    title.animate([   // the tube strikes: a few stutters, then on
      { opacity: 0 }, { opacity: 0.9, offset: 0.08 }, { opacity: 0.1, offset: 0.13 }, { opacity: 1, offset: 0.2 },
      { opacity: 0.25, offset: 0.25 }, { opacity: 0.25, offset: 0.33 }, { opacity: 1, offset: 0.4 }, { opacity: 1 },
    ], { duration: 1600, easing: 'steps(1, end)' }).finished.then(() => {
      if (title.style.display === 'none') return;
      title.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.12)' }, { filter: 'brightness(0.96)' }, { filter: 'brightness(1)' }],
        { duration: 3100, iterations: Infinity });
    }, () => {});
    note('ending: title on');
  }
  function hideTitle() {
    if (!title) return;
    for (const a of title.getAnimations()) a.cancel();
    title.style.display = 'none';
  }
  function heart() {
    const ps = couple.who.map((w) => w.couple?.at).filter(Boolean);
    if (!ps.length) return;
    const x = ps.reduce((a, p) => a + p[0], 0) / ps.length, s = ps.reduce((a, p) => a + p[2], 0) / ps.length * C.cam.z;
    const top = Math.min(...couple.who.map((w, k) => ps[k] ? ps[k][1] - (w.emH || 64) * C.SIZE * s : 1e9));
    const h = document.createElement('div');
    h.textContent = '❤️';
    h.style.cssText = `position:absolute;left:${x.toFixed(0)}px;top:${(top - 14 * s).toFixed(0)}px;font-size:${Math.round(30 * s)}px;line-height:1;transform:translate(-50%,-50%) scale(0);z-index:960000;pointer-events:none;filter:drop-shadow(0 0 6px rgba(255,120,160,.8))`;
    overlay.append(h);
    h.animate([
      { transform: 'translate(-50%,-50%) scale(0)', opacity: 0 },
      { transform: 'translate(-50%,-60%) scale(1.25)', opacity: 1, offset: 0.12 },
      { transform: 'translate(-50%,-75%) scale(1)', opacity: 1, offset: 0.3 },
      { transform: 'translate(-50%,-260%) scale(0.9)', opacity: 0 },
    ], { duration: 3200, easing: 'ease-out' }).finished.then(() => h.remove(), () => h.remove());
  }

  // ---------- start ----------
  (async () => {
    for (let i = 0; i < 600 && !(window.__club && window.READY); i++) await new Promise((r) => setTimeout(r, 200));
    C = window.__club;
    if (!C) return;
    await new Promise((r) => setTimeout(r, 2500));   // after the club's own start
    P = await loadPack();
    B.pack = P?.base || null;
    if (!P) { note('no beach pack'); return; }
    try { await loadBox(); } catch (e) { note(`boombox: ${e.message || e}`); }
    try { build(); } catch (e) { note(`build: ${e.message || e}`); return; }
    if (pending) { const p = pending; pending = null; go(p); } else recall();
  })();
  B.debug = () => ({ mode: B.mode, ready: B.ready, pack: B.pack, sun: +B.sun.toFixed(2), clubHidden: B.clubHidden,
    onBeach: C ? [...C.walkers.values()].filter((w) => w.beach?.there).length : 0,
    walking: C ? [...C.walkers.values()].filter((w) => w.beach && !w.beach.there).length : 0,
    spots: spotsTaken.size, lifeguard: lifeguard?.name || null, video: video ? { t: +video.currentTime.toFixed(2), paused: video.paused } : null,
    showHeld: C ? [...C.walkers.values()].filter((w) => w.beach?.show).length : 0,
    rain: C?.weather?.rain || 0, cameraTarget: C?.events.camera || C?.director.spot?.name || C?.director.follow?.w.nick || null,
    boombox: boxArt && { marks: danceSpots.length, dancing: boxArt.count, notes: boxArt.voices.length, frame: boxArt.index,
      phase: boxArt.phase, projected: !!boxArt.onVideo, party: !!partyMarks },
    anchors: !!anchors, log: B.log.slice(-8), water: (x, y) => isWater(x, y) });
})();
