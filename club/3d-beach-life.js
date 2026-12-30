// Life on the beach, in the stream ending and in the club room (owner, 10 Dec 2026: "more animations, more life to the
// club beach and ending ... plants swaying some lights flickering ... you decide", then "Yes, club too"). Kept apart from
// beach.js: beach.js draws the pack, this file adds pieces and changes how the pack's lights behave. Off with ?life=0;
// ?lifesprites=0 keeps the lights only. Art: Astra M29 (life-a: beach and ending) and M31 (club-life-a: club room),
// both passed an independent review. The sea oats' sway is in the beach pack itself (beach-i).
//   sprites (beach)   gulls that fly off when a chatter comes close, a sanderling flock on the wet band, the tower's
//                     yellow flag on a gusty wind, bonfire embers, a paddleboarder now and then, a splash
//   sprites (ending)  over loop.mp4: a banner plane ("ANYTHING ELSE?"), pelicans over the glitter, a dolphin now and
//                     then, gulls high up, a sailboat passing the sun once per loop
//   sprites (club)    a raccoon server for seated chatters, a bongo frog in phrases, a white ibis that gives up its seat,
//                     balloons, a flamingo skater on the sidewalk, a pelican on the waterside lamp (the lamp stays steady)
//   lights  the pack's still light layers get a life of their own: the park lamps hum and one now and then buzzes
//           (soft dips, never dark), the tower's roof neon buzzes, the umbrellas' string bulbs
//           twinkle out of step, the monument's star glints at night. beach.js multiplies each piece's alpha by its
//           `gain` (1 when this file is off), so the walk-behind masks and both looks follow on their own.
// M44 (11 Dec 2026): club/beach-life.js on the 3D page, unchanged but for one thing: the club room's pieces (raccoon,
// frog, ibis, balloons, skater, pelican) are left out here, because club/3d-life.js already has them in 3D. The beach's
// sprites and the ending's banner shot are the page's, in the layer that moves with the page camera (3d-beach.js).
(() => {
  'use strict';
  const q = new URLSearchParams(location.search);
  if (q.get('beach') === '0' || q.get('life') === '0') return;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const L = { lights: [], debug: null };
  window.BeachLife = L;

  // ---------- lights ----------
  // Each model returns a gain 0..1 for a time t (ms). Pieces that belong together (a lamp's night and sunset layers)
  // share one model, so the crossfade never shows two different flickers.
  function lampModel(bad) {
    // a street lamp: a faint hum; a buzz every so often (the "bad" one more often): a few soft dips for 0.4-1.2 s.
    // Never dark (owner, 8 Dec 2026, on a club lamp that dipped: it "flickers like black" and read as a glitch), so
    // the light never drops below about half
    const m = { ph: rnd(0, 6.3), per: rnd(1700, 2600), next: 0, ev: null };
    const gap = () => (bad ? rnd(20_000, 50_000) : rnd(120_000, 300_000));
    return (t) => {
      if (!m.next) m.next = t + (bad ? rnd(6_000, 15_000) : gap());
      if (!m.ev && t >= m.next) m.ev = { t0: t, dur: rnd(400, 1200), segEnd: t, g: 1 };
      let g = 1 + 0.02 * Math.sin((t / m.per) * 6.283 + m.ph) - 0.02;
      const e = m.ev;
      if (e) {
        if (t - e.t0 < e.dur) {
          if (t >= e.segEnd) { e.g = Math.random() < 0.4 ? rnd(0.55, 0.72) : rnd(0.85, 1); e.segEnd = t + rnd(60, 140); }
          g *= e.g;
        } else { m.ev = null; m.next = t + gap(); }
      }
      return clamp(g, 0, 1);
    };
  }
  function neonModel() {
    // tube neon: steady, then now and then a buzz of 3-6 quick blinks inside half a second
    const m = { next: 0, ev: null };
    return (t) => {
      if (!m.next) m.next = t + rnd(8_000, 25_000);
      if (!m.ev && t >= m.next) {
        const n = 3 + Math.floor(Math.random() * 4), ts = [];
        let at = 0;
        for (let i = 0; i < n; i++) { ts.push([at, at + rnd(30, 90), rnd(0.2, 0.55)]); at += rnd(70, 160); }
        m.ev = { t0: t, ts, end: at + 60 };
      }
      const e = m.ev;
      if (!e) return 1;
      const u = t - e.t0;
      if (u > e.end) { m.ev = null; m.next = t + rnd(20_000, 60_000); return 1; }
      for (const [a, b, g] of e.ts) if (u >= a && u < b) return g;
      return 1;
    };
  }
  function bulbsModel() {
    // a string of party bulbs: breathes a little on its own pace, and a quick twinkle now and then
    const m = { ph: rnd(0, 6.3), per: rnd(2600, 4200), next: 0, tw: null };
    return (t) => {
      if (!m.next) m.next = t + rnd(1_500, 9_000);
      let g = 0.9 + 0.1 * Math.sin((t / m.per) * 6.283 + m.ph);
      if (!m.tw && t >= m.next) m.tw = { t0: t, d: rnd(160, 380), g: rnd(0.55, 0.8) };
      if (m.tw) {
        const u = (t - m.tw.t0) / m.tw.d;
        if (u >= 1) { m.tw = null; m.next = t + rnd(3_000, 11_000); } else g *= 1 - (1 - m.tw.g) * Math.sin(u * Math.PI);
      }
      return clamp(g, 0, 1);
    };
  }
  function starModel() {
    // the monument's star at night: a slow glint that swells and settles, two waves out of step
    const a = rnd(0, 6.3), b = rnd(0, 6.3);
    return (t) => clamp(0.82 + 0.1 * Math.sin(t / 1300 + a) + 0.08 * Math.sin(t / 470 + b), 0, 1);
  }
  function wireLights(assets) {
    const models = new Map();
    const bad = 1 + Math.floor(Math.random() * 4);   // the lamp that sputters often (a different one each load)
    const modelFor = (key, make) => { if (!models.has(key)) models.set(key, make()); return models.get(key); };
    for (const a of assets) {
      if (a.kind !== 'light' || (a.frames || 1) > 1) continue;   // flames carry their own flicker in their frames
      const id = a.id;
      let m = null, key = '';
      let r = /park-lamp-(\d+)/.exec(id);
      if (r) { key = `lamp-${r[1]}`; m = modelFor(key, () => lampModel(Number(r[1]) === bad)); }
      else if (/tower-neon/.test(id)) { key = 'tower-neon'; m = modelFor(key, neonModel); }
      else if ((r = /umbrella-(\d+)/.exec(id))) { key = `bulbs-${r[1]}`; m = modelFor(key, bulbsModel); }
      else if (/monument-star/.test(id)) { key = 'star'; m = modelFor(key, starModel); }
      if (!m) continue;
      const f = m;
      Object.defineProperty(a, 'gain', { configurable: true, get: () => f(performance.now()) });
      L.lights.push({ id, key });
    }
    L.badLamp = bad;
  }

  // ---------- sprites (Astra M29b, pack life-a) ----------
  // One element per actor: an outer box moved by transform (the anchor at 0,0) holding the sheet cell. Sheets follow the
  // pack's layout: with firstRow, column = phase and row = firstRow + facing (0 right, 1 left); else row-major. Beach
  // pieces are pixel art (nearest-neighbor, 2x), ending pieces smooth. Each piece moves on the beach's own frame step
  // (Beach.step is wrapped below), so nothing runs while the page is idle and it follows the club's fps cap.
  const LIFE = (q.get('lifepack') || '/club/art/life-a/').replace(/\/?$/, '/');
  let S = null;   // { byId, img } once the pack is loaded
  function sprite(parent, a, z = 0, smooth = false) {
    const im = S.img.get(a.file), sc = a.scale || 1, cw = a.cell[0] * sc, ch = a.cell[1] * sc;
    const wrap = document.createElement('div');
    wrap.style.cssText = `position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;will-change:transform;display:none;z-index:${z}`;
    const el = document.createElement('div');
    el.style.cssText = `position:absolute;left:${-a.anchor.x}px;top:${-a.anchor.y}px;width:${cw}px;height:${ch}px;` +
      `background:url("${im.src}") 0 0/${im.width * sc}px ${im.height * sc}px no-repeat;image-rendering:${smooth ? 'auto' : 'pixelated'}`;
    wrap.append(el); parent.append(wrap);
    return { wrap, el, a, on: false, bp: '', tr: '', z, op: '' };
  }
  function show(s, on) { if (s.on !== on) { s.on = on; s.wrap.style.display = on ? 'block' : 'none'; } }
  // put a sprite: asset a (an action of the same sheet), phase, facing 0/1, at x,y, depth z (null keeps), extra transform
  function put(s, a, phase, face, x, y, z = null, opacity = 1, extra = '') {
    const sc = a.scale || 1, n = a.frames || 1, p = ((phase % n) + n) % n;
    const col = a.firstRow != null ? p : p % (a.cols || 1), row = a.firstRow != null ? a.firstRow + (face || 0) : Math.floor(p / (a.cols || 1));
    const bp = `${-col * a.cell[0] * sc}px ${-row * a.cell[1] * sc}px`;
    if (bp !== s.bp) { s.bp = bp; s.el.style.backgroundPosition = bp; }
    if (a.anchor !== s.anc) { s.anc = a.anchor; s.el.style.left = `${-a.anchor.x}px`; s.el.style.top = `${-a.anchor.y}px`; }   // (a clip's own anchor)
    const tr = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${extra}`;
    if (tr !== s.tr) { s.tr = tr; s.wrap.style.transform = tr; }
    if (z != null && z !== s.z) { s.z = z; s.wrap.style.zIndex = String(z); }
    const op = opacity >= 0.995 ? '' : opacity.toFixed(2);
    if (op !== s.op) { s.op = op; s.wrap.style.opacity = op; }
    show(s, opacity > 0.003);
  }
  const zAt = (y) => Math.round(y * 8) + 12;   // the walkers' 1/8 px depth layers (index.html Z8)
  const ph = (a, t0, t) => Math.floor(((t - t0) / 1000) * (a.fps || 12));
  async function loadLife() {
    const m = await (await fetch(LIFE + 'manifest.json', { cache: 'no-store' })).json();
    const files = [...new Set(m.assets.filter((a) => a.cell && !/^(loop|depth)\./.test(a.id)).map((a) => a.file))];
    const imgs = await Promise.all(files.map((f) => new Promise((ok) => { const i = new Image(); i.onload = () => ok([f, i]); i.onerror = () => ok(null); i.src = LIFE + f; })));
    const S0 = { byId: new Map(m.assets.map((a) => [a.id, a])), img: new Map(imgs.filter(Boolean)) };
    // the club room's pieces (Astra M31b, pack club-life-a): one sheet per piece, one row per clip; each clip becomes an
    // action in the same form as the beach's ('<piece>.<clip>', firstRow = its row), drawn at 2x, pixel art
    try {
      const cm = await (await fetch(CLUBLIFE + 'manifest.json', { cache: 'no-store' })).json();
      for (const a of cm.assets) {
        const i = await new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = CLUBLIFE + a.file; });
        if (!i) continue;
        S0.img.set(`club:${a.file}`, i);
        S0.byId.set(a.id, a);
        for (const c of a.clips) S0.byId.set(`${a.id}.${c.name}`, { id: `${a.id}.${c.name}`, file: `club:${a.file}`, cell: a.cell_px, scale: cm.stage_scale || 2,
          cols: a.cols, firstRow: c.row, frames: c.frames, fps: c.fps || 1, loop: c.loop,
          anchor: { x: (c.anchor_stage_px || a.anchor_stage_px)[0], y: (c.anchor_stage_px || a.anchor_stage_px)[1] } });
      }
    } catch (e) { console.warn('club life pack', e); }
    return S0;
  }
  const CLUBLIFE = (q.get('clublifepack') || '/club/art/club-life-a/').replace(/\/?$/, '/');

  // ---------- beach actors ----------
  const FIRE_BOX = [930, 2140, 1180, 2310];   // the bonfire ring: gulls don't stand in it
  const inBox = (x, y, b) => x > b[0] && x < b[2] && y > b[1] && y < b[3];
  let C = null, water = null, shoreY = null;
  const beachWalkers = () => [...C.walkers.values()].filter((w) => w.beach && C.walkers.get(w.key) === w);
  function nearestWalker(x, y) {
    let best = Infinity;
    for (const w of beachWalkers()) { const d = Math.hypot(w.x - x, w.y - y); if (d < best) best = d; }
    return best;
  }
  function makeShore() {   // the first water row under each x (8 px steps), from beach.js's own shore table
    if (!water) return;
    shoreY = new Map();
    for (let x = 0; x <= 1920; x += 8) { let y = 2200; while (y < 2688 && !water(x, y)) y += 4; if (y < 2688) shoreY.set(x, y); }
  }
  const edgeAt = (x) => shoreY?.get(Math.round(clamp(x, 0, 1920) / 8) * 8) ?? null;

  // B1 gulls: stand, peck, look and hop about; take off when a chatter comes close (or now and then on their own),
  // fly 160-260 px and land elsewhere on the sand
  function makeGull(i) {
    const g = { s: sprite(C.people, S.byId.get('B1-idle')), sh: sprite(C.people, S.byId.get('B1-idle-shadow')), i,
      act: 'idle', t0: 0, until: 0, face: i % 2, x: 0, y: 0, alt: 0, fly: null, armed: true };
    placeGull(g, performance.now(), true);
    return g;
  }
  function gullSpot(away) {
    const R = S.byId.get('B1-idle').motion.groundRegionStage;
    for (let k = 0; k < 40; k++) {
      const x = rnd(R[0], R[2]), y = rnd(R[1], R[3]);
      if (inBox(x, y, FIRE_BOX) || nearestWalker(x, y) < 90 || (water && water(x, y + 10))) continue;
      if (away && Math.hypot(x - away[0], y - away[1]) < 120) continue;
      return [x, y];
    }
    return [rnd(R[0], R[2]), R[1] + 10];
  }
  function placeGull(g, t, first) { [g.x, g.y] = gullSpot(); g.act = 'idle'; g.t0 = t; g.until = t + rnd(3000, 9000); if (first) g.until -= rnd(0, 3000); }
  function setGull(g, act, t, ms) { g.act = act; g.t0 = t; g.until = t + ms; }
  function stepGull(g, t, dt) {
    const M = S.byId.get('B1-idle').motion;
    if (g.act === 'fly') {
      const f = g.fly, u = clamp((t - f.t0) / f.ms, 0, 1);
      g.x = f.x0 + (f.x1 - f.x0) * u; g.y = f.y0 + (f.y1 - f.y0) * u;
      g.alt = Math.sin(u * Math.PI) * f.peak + (1 - u) * 10;
      if (u >= 1) { g.alt = 0; setGull(g, 'land', t, 500); }
    } else if (g.act === 'take-off') {
      const u = clamp((t - g.t0) / 500, 0, 1); g.alt = u * 10;
      g.x += (g.fly.x1 > g.fly.x0 ? 1 : -1) * 40 * dt;
      if (u >= 1) { g.fly.x0 = g.x; g.fly.y0 = g.y; g.fly.t0 = t; setGull(g, 'fly', t, g.fly.ms); }
    } else if (g.act === 'land') {
      if (t >= g.until) { setGull(g, 'idle', t, rnd(3000, 9000)); g.armed = false; }
    } else {
      const near = nearestWalker(g.x, g.y);
      if (near > M.rearmDistanceStage) g.armed = true;
      const scared = g.armed && near < M.triggerDistanceStage;
      if (scared || (t >= g.until && Math.random() < 0.08)) {   // off: away from the chatter (or a stretch of the legs)
        const [x1, y1] = gullSpot([g.x, g.y]), d = Math.hypot(x1 - g.x, y1 - g.y);
        g.face = x1 >= g.x ? 0 : 1;
        g.fly = { x0: g.x, y0: g.y, x1, y1, t0: t, ms: (d / rnd(M.cruiseSpeedStagePerSecond[0], M.cruiseSpeedStagePerSecond[1])) * 1000, peak: rnd(M.peakAltitudeStage[0], M.peakAltitudeStage[1]) };
        setGull(g, 'take-off', t, 500);
      } else if (t >= g.until) {
        const r = Math.random();
        if (r < 0.35) setGull(g, 'peck', t, 8 / 12 * 1000 * (1 + Math.floor(rnd(0, 2))));
        else if (r < 0.6) setGull(g, 'look', t, 8 / 5 * 1000);
        else if (r < 0.8) { g.face = Math.random() < 0.5 ? 0 : 1; setGull(g, 'hop', t, 500); g.hopDx = (g.face ? -1 : 1) * rnd(8, 14); }
        else setGull(g, 'idle', t, rnd(3000, 9000));
      }
      if (g.act === 'hop') { const u = clamp((t - g.t0) / 500, 0, 1); g.alt = Math.sin(u * Math.PI) * 5; if (u < 1) g.x += g.hopDx * dt * 2; else { g.alt = 0; setGull(g, 'idle', t, rnd(3000, 9000)); } }
    }
    // the action's sheet row; in flight flap, with glides of 0.6-1.6 s
    let act = g.act;
    if (act === 'fly') act = Math.floor((t - g.fly.t0) / 1100) % 2 ? 'glide' : 'flap';
    const a = S.byId.get(`B1-${act}`), as = S.byId.get(`B1-${act}-shadow`), once = act === 'take-off' || act === 'land';
    let p = ph(a, g.t0, t); if (once) p = Math.min(p, a.frames - 1);
    put(g.s, a, p, g.face, g.x, g.y - g.alt, zAt(g.y));
    put(g.sh, as, p, g.face, g.x, g.y, zAt(g.y) - 1, clamp(1 - g.alt / 120, 0.4, 1));
  }

  // B2 sanderlings: a little flock running along the wet band above the foam, up the beach as the wash comes in and
  // back down after it, stopping to probe
  function makeFlock(n) {
    const run = S.byId.get('B2-run');
    const F = { cx: rnd(560, 900), dir: Math.random() < 0.5 ? 1 : -1, v: 0, next: 0, birds: [] };
    for (let i = 0; i < n; i++) F.birds.push({ s: sprite(C.people, run), off: (i - (n - 1) / 2) * rnd(12, 26), lag: rnd(0.1, 0.35), x: 0, y: 0, face: 0, run: false, t0: 0, back: rnd(8, 16) });
    return F;
  }
  function stepFlock(F, t, dt) {
    const run = S.byId.get('B2-run'), probe = S.byId.get('B2-probe'), v0 = run.motion.speedStagePerSecond;
    if (t > F.next) { F.v = Math.random() < 0.55 ? rnd(v0[0], v0[1]) * 0.4 : 0; if (Math.random() < 0.3) F.dir *= -1; F.next = t + rnd(1500, 4500); }
    F.cx += F.dir * F.v * dt;
    if (F.cx < 420 || F.cx > 1500) { F.dir = F.cx < 420 ? 1 : -1; F.cx = clamp(F.cx, 420, 1500); }
    const wash = Math.max(0, Math.sin(((t / 1000) * 2 * Math.PI) / 4));   // the surf's 4 s clock: the wash runs up the sand
    for (const b of F.birds) {
      const tx = F.cx + b.off, e = edgeAt(tx);
      if (e == null) { show(b.s, false); continue; }
      const lagW = Math.max(0, Math.sin((((t / 1000) - b.lag) * 2 * Math.PI) / 4));
      const ty = e - b.back - 12 * lagW;
      if (!b.x) { b.x = tx; b.y = ty; }
      const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy), sp = v0[1] * dt;
      const moving = d > 1.5;
      if (moving) { const k = Math.min(1, sp / d); b.x += dx * k; b.y += dy * k; if (Math.abs(dx) > 0.5) b.face = dx > 0 ? 0 : 1; }
      if (moving !== b.run) { b.run = moving; b.t0 = t; }
      put(b.s, b.run ? run : probe, ph(b.run ? run : probe, b.t0, t), b.face, b.x, b.y, zAt(b.y));
    }
    void wash;
  }

  // B4 the tower's yellow flag: limp to full on a gusty wind of its own (calm and windy spells, gusts)
  const wind = { gusts: [], next: 0 };
  function windNow(t) {
    if (t > wind.next) { wind.next = t + rnd(4500, 14000); wind.gusts.push({ t0: t, s: rnd(0.2, 0.5), d: rnd(1100, 2600) }); if (wind.gusts.length > 6) wind.gusts.shift(); }
    let w = 0.45 + 0.18 * Math.sin(t / 37000 + 2.1) + 0.1 * Math.sin(t / 15000 + 0.9);
    for (const g of wind.gusts) { const u = (t - g.t0) / g.d - 1; if (u > -3 && u < 3) w += g.s * Math.exp(-u * u * 2); }
    return clamp(w, 0, 1);
  }
  function stepFlag(fl, t) {
    const a = S.byId.get('B4-warning-flag'), [x, y] = a.motion.attachmentStage;
    const f = Math.round(windNow(t) * 9 + 1.5 * Math.sin(t / 160) + 0.8 * Math.sin(t / 61));
    put(fl.s, a, clamp(f, 0, a.frames - 1), 0, x, y, zAt(2062));   // in front of the tower's cabin and rail pieces
  }

  // B6 embers: a few sparks over the bonfire, rising at most ~40 px and fading out
  function stepEmbers(E, t, dt) {
    const a = S.byId.get('B6-ember'), M = a.motion;
    if (t > E.next) {
      E.next = t + 1000 / rnd(M.spawnPerSecond[0], M.spawnPerSecond[1]);
      const s = E.pool.find((p) => !p.live);
      if (s) Object.assign(s, { live: true, t0: t, life: rnd(M.lifetimeSeconds[0], M.lifetimeSeconds[1]) * 1000,
        x: M.spawnStage[0] + rnd(-14, 14), y: M.spawnStage[1] + rnd(-6, 6), vy: rnd(M.riseStagePerSecond[0], M.riseStagePerSecond[1]), vx: rnd(-1, 1) * rnd(M.driftStagePerSecond[0], M.driftStagePerSecond[1]), y0: 0 });
    }
    for (const p of E.pool) {
      if (!p.live) { show(p.s, false); continue; }
      const u = (t - p.t0) / p.life;
      if (u >= 1) { p.live = false; show(p.s, false); continue; }
      const rise = Math.min(M.maxRiseStage, p.vy * (t - p.t0) / 1000);
      put(p.s, a, Math.floor(u * a.frames), 0, p.x + p.vx * (t - p.t0) / 1000, p.y - rise, zAt(2250));
    }
  }

  // B8 the paddleboarder: a slow crossing in front of the reflection columns, then a wait of at least a minute
  function stepPaddler(P, t, dt) {
    const a = S.byId.get('B8-paddleboarder'), M = a.motion, path = M.examplePathStage, y = path[0][1] - 18; // U2: inshore of the yacht
    const x0 = path[0][0], x1 = path[path.length - 1][0];
    if (!P.go) {
      if (t < P.next || window.Beach?.l5?.busy() || window.Beach?.sup?.holdBackground(t)) { show(P.s, false); return; } // R2: alternate with riders and yacht
      P.go = true; P.dir = Math.random() < 0.5 ? 1 : -1; P.x = P.dir > 0 ? x0 : x1; P.v = rnd(M.speedStagePerSecond[0], M.speedStagePerSecond[1]); P.t0 = t;
    }
    P.x += P.dir * P.v * dt;
    if ((P.dir > 0 && P.x > x1) || (P.dir < 0 && P.x < x0)) { P.go = false; P.next = t + rnd(M.minimumSecondsBetweenPasses, M.minimumSecondsBetweenPasses * 2) * 1000; show(P.s, false); return; }
    const edge = Math.min((P.x - x0) / 80, (x1 - P.x) / 80, 1);   // fades in and out at the ends of its run
    put(P.s, a, ph(a, P.t0, t), P.dir > 0 ? 0 : 1, P.x, y, zAt(y), clamp(edge, 0, 1));
  }

  // B9 a splash on open water now and then (a pelican's dive or a jumping fish)
  function stepSplash(Sp, t) {
    const a = S.byId.get('B9-splash'), M = a.motion;
    if (!Sp.t0 || t - Sp.t0 > 1000 * a.frames / a.fps) {
      if (Sp.t0 && t < Sp.next) { show(Sp.s, false); return; }
      if (!Sp.t0) { Sp.t0 = -1e9; Sp.next = t + rnd(8000, 25000); show(Sp.s, false); return; }
      for (let k = 0; k < 20; k++) { const x = rnd(260, 1680), y = rnd(2500, 2650); if (water?.(x, y) && water(x, y - 30)) { Sp.x = x; Sp.y = y; break; } }
      Sp.t0 = t; Sp.next = t + 1000 * a.frames / a.fps + rnd(M.intervalSeconds[0], M.intervalSeconds[1]) * 1000;
    }
    put(Sp.s, a, ph(a, Sp.t0, t), 0, Sp.x ?? M.exampleWaterlineStage[0], Sp.y ?? M.exampleWaterlineStage[1], zAt(Sp.y ?? 2540));
  }

  // ---------- the ending's banner shot (drawn over loop.mp4 while it holds the sunset) ----------
  // E1 banner plane, E2 a line of pelicans over the glitter, E3 a dolphin now and then, E4 gulls drifting high, E5 a
  // sailboat passing in front of the low sun once per loop (timed by the loop video itself)
  let endLayer = null, endOn = false, endShown = 0;
  function makeEnding() {
    endLayer = document.createElement('div');
    endLayer.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:55;pointer-events:none;overflow:hidden;opacity:0;display:none;transition:opacity 1.2s ease-in-out';
    document.getElementById('stage').append(endLayer);
    const sp = (id) => sprite(endLayer, S.byId.get(id), 0, true);
    return {
      clips: ['E1','E2','E3','E4','E5'].map(id => S.byId.get(id)),
      plane: { s: sp('E1'), go: false, next: 0 },
      pel: { birds: [0, 1, 2, 3].map(() => ({ s: sp('E2') })), go: false, next: 0 },
      dol: { s: sp('E3'), t0: 0, next: 0 },
      gulls: [0, 1, 2].map((i) => ({ s: sp('E4'), x: rnd(1000, 1450), y: rnd(95, 175), v: rnd(7, 14), ph0: rnd(0, 9e3), on: i < 2 + (Math.random() < 0.5 ? 1 : 0) })),
      boat: { s: sp('E5') },
    };
  }
  // Use elapsed time for every approach, flap, bank and fade. A reverse
  // crossing never rolls a new flock or starts another wall-clock timer.
  function sunsetLife(E, ending) {
    const hold = ending.seconds - ending.duration;
    const t = ending.ambient - ending.fade - ending.duration;
    const visible = ending.active && t >= 0 && hold > -1.2;
    if (visible !== endOn) {
      endOn = visible;
      endLayer.style.transition = 'none';
      endLayer.style.display = visible ? 'block' : 'none';
    }
    if (!visible) return;
    endLayer.style.opacity = String(Math.min(1,t/1.2,1+hold/1.2));
    const [plane,pel,dol,gull,boat] = E.clips;
    const frame = (a,s) => Math.floor(s*a.fps);
    const flight = (a,s,period,glide) => {
      const m = a.motion, phase = (s+period)%period;
      if (phase < glide) return m.glideFrames[Math.floor(phase*2)%m.glideFrames.length];
      return m.flapFrames[frame(a,phase-glide)%m.flapFrames.length];
    };
    const cross = (a,x,margin) => clamp(Math.min(x-a.motion.path.x[0],a.motion.path.x[1]-x)/margin,0,1);
    const p = (t-4)%150, x = plane.motion.path.x[0]+47*p;
    if (p<0 || x>plane.motion.path.x[1]) show(E.plane.s,false);
    else put(E.plane.s,plane,frame(plane,p),0,x,110+2*Math.sin(p/1.4),3);
    const f = (t-8)%62;
    E.pel.birds.forEach(({s},i) => {
      const x = pel.motion.path.x[0]+41*f-i*58, opacity = cross(pel,x,40);
      if (!opacity) show(s,false);
      else put(s,pel,flight(pel,f-i*.2,5,3.2),0,x,623+5*Math.sin(i*2)+3*Math.sin(f/.7+i),2,opacity);
    });
    const jump = (t-15)%75;
    if (jump<0 || jump>dol.motion.durationSeconds) show(E.dol.s,false);
    else put(E.dol.s,dol,Math.min(dol.frames-1,frame(dol,jump)),0,602,715,1);
    E.gulls.forEach((g,i) => {
      const [a,b] = gull.motion.path.x, s = t+i*1.6;
      const x = a+(g.x-a+g.v*t)%(b-a);
      put(g.s,gull,flight(gull,s,6,4.2),0,x,g.y+4*Math.sin(s/1.9),2,cross(gull,x,60),
        ' rotate('+(6*Math.sin(s/2.3)).toFixed(1)+'deg)');
    });
    const m = boat.motion, c = t % m.periodSeconds, {fadeInSeconds:a,fadeOutSeconds:b} = m.visibility;
    const opacity = clamp(Math.min((c-a[0])/(a[1]-a[0]),(b[1]-c)/(b[1]-b[0])),0,1);
    put(E.boat.s,boat,frame(boat,c),0,m.path.x[0]+m.speedStagePxPerSecond*c,m.path.y,1,opacity);
  }
  function stepEnding(E, t, dt) {
    if (window.Beach?.ending) return sunsetLife(E,window.Beach.ending);
    const want = window.Beach?.mode === 'ended';
    if (want !== endOn) {
      endOn = want; endShown = t;
      if (want) { endLayer.style.display = 'block'; void endLayer.offsetWidth; endLayer.style.opacity = '1';
        E.plane.next = t + rnd(4000, 12000); E.pel.next = t + rnd(8000, 20000); E.dol.next = t + rnd(15000, 35000); E.dol.t0 = 0; }
      else { endLayer.style.opacity = '0'; setTimeout(() => { if (!endOn) endLayer.style.display = 'none'; }, 1300); }
    }
    if (!endOn) return;
    // E1
    const a1 = S.byId.get('E1'), M1 = a1.motion, P = E.plane;
    if (!P.go && t > P.next) Object.assign(P, { go: true, x: M1.path.x[0], y: rnd(98, 122), v: rnd(M1.speedStagePxPerSecond[0], M1.speedStagePxPerSecond[1]), t0: t });
    if (P.go) {
      P.x += P.v * dt;
      if (P.x > M1.path.x[1]) { P.go = false; P.next = t + rnd(M1.intervalAfterExitSeconds[0], M1.intervalAfterExitSeconds[1]) * 1000; show(P.s, false); }
      else put(P.s, a1, ph(a1, P.t0, t), 0, P.x, P.y + 2 * Math.sin((t - P.t0) / 1400), 3);
    }
    // E2
    const a2 = S.byId.get('E2'), M2 = a2.motion, L2 = E.pel;
    if (!L2.go && t > L2.next) {
      L2.go = true; L2.t0 = t; L2.v = rnd(M2.speedStagePxPerSecond[0], M2.speedStagePxPerSecond[1]); L2.y = rnd(M2.path.y[0] + 8, M2.path.y[1] - 8);
      const n = Math.floor(rnd(M2.flockSize[0], M2.flockSize[1] + 1));
      let off = 0, lag = 0;
      L2.birds.forEach((b, i) => { b.use = i < n; b.off = -off; b.lag = lag; b.dy = rnd(-6, 6); b.hp = rnd(0, 6); off += rnd(M2.followerSpacingStagePx[0], M2.followerSpacingStagePx[1]); lag += rnd(M2.followerDelaySeconds[0], M2.followerDelaySeconds[1]); });
    }
    if (L2.go) {
      const head = M2.path.x[0] + (t - L2.t0) / 1000 * L2.v;
      let any = false;
      for (const b of L2.birds) {
        if (!b.use) { show(b.s, false); continue; }
        const x = head + b.off;
        if (x < M2.path.x[0] - 2 || x > M2.path.x[1] + 2) { show(b.s, false); if (x <= M2.path.x[1]) any = true; continue; }
        any = true;
        const fade = clamp(Math.min(x - M2.path.x[0], M2.path.x[1] - x) / 40, 0, 1);
        const cyc = ((t - L2.t0) / 1000 - b.lag) % 5, flap = cyc > 3.2;   // glide ~3 s, then a few wingbeats
        const fr = flap ? M2.flapFrames[Math.floor((cyc - 3.2) * a2.fps) % M2.flapFrames.length] : M2.glideFrames[Math.floor(cyc * 2) % M2.glideFrames.length];
        put(b.s, a2, fr, 0, x, L2.y + b.dy + 3 * Math.sin((t - L2.t0) / 700 + b.hp), 2, fade);
      }
      if (!any) { L2.go = false; L2.next = t + rnd(M2.intervalSeconds[0], M2.intervalSeconds[1]) * 1000; }
    }
    // E3
    const a3 = S.byId.get('E3'), M3 = a3.motion, D = E.dol, dur = M3.durationSeconds * 1000;
    if (!D.t0 && t > D.next) { D.t0 = t; D.x = rnd(M3.path.x[0] + 20, M3.path.x[1] - 40); D.y = rnd(M3.path.y[0] + 10, M3.path.y[1] - 10); }
    if (D.t0) {
      if (t - D.t0 > dur) { D.t0 = 0; D.next = t + rnd(M3.intervalSeconds[0], M3.intervalSeconds[1]) * 1000; show(D.s, false); }
      else put(D.s, a3, Math.min(a3.frames - 1, ph(a3, D.t0, t)), 0, D.x, D.y, 1);
    }
    // E4
    const a4 = S.byId.get('E4'), M4 = a4.motion;
    for (const g of E.gulls) {
      if (!g.on) { show(g.s, false); continue; }
      g.x += g.v * dt;
      if (g.x > M4.path.x[1]) { g.x = M4.path.x[0]; g.y = rnd(95, 175); g.v = rnd(M4.speedStagePxPerSecond[0], M4.speedStagePxPerSecond[1]); }
      const fade = clamp(Math.min(g.x - M4.path.x[0], M4.path.x[1] - g.x) / 60, 0, 1);
      const cyc = ((t + g.ph0) / 1000) % 6, flap = cyc > 4.2;
      const fr = flap ? M4.flapFrames[Math.floor((cyc - 4.2) * a4.fps * 2) % M4.flapFrames.length] : M4.glideFrames[Math.floor(cyc) % M4.glideFrames.length];
      const bank = 6 * Math.sin((t + g.ph0) / 2300);
      put(g.s, a4, fr, 0, g.x, g.y + 4 * Math.sin((t + g.ph0) / 1900), 2, fade, ` rotate(${bank.toFixed(1)}deg)`);
    }
    // E5 (the loop video's own clock, so it passes the sun at the same place each loop)
    const a5 = S.byId.get('E5'), M5 = a5.motion, lv = document.querySelector('video[src$="loop.mp4"]');
    const ct = window.Beach?.ending?.loopTime ?? (lv && lv.style.display !== 'none' ? lv.currentTime % M5.periodSeconds : null);
    if (ct == null) show(E.boat.s, false);
    else {
      const vis = clamp(Math.min((ct - M5.visibility.fadeInSeconds[0]) / (M5.visibility.fadeInSeconds[1] - M5.visibility.fadeInSeconds[0]),
        (M5.visibility.fadeOutSeconds[1] - ct) / (M5.visibility.fadeOutSeconds[1] - M5.visibility.fadeOutSeconds[0])), 0, 1);
      put(E.boat.s, a5, Math.floor(ct * a5.fps), 0, M5.path.x[0] + M5.speedStagePxPerSecond * ct, M5.path.y, 1, vis);
    }
  }

  // ---------- the club room (Astra M31b) ----------
  // raccoon server: serves a table on its route when a chatter has settled there (one trip at a time, 35-65 s apart);
  // frog: plays the bongos in 16-beat phrases on the club's BPM, holds still between; white ibis: sits in its booth and
  // fans itself, hops off and walks out the door when a chatter comes for the seat, back once the seat is free a while;
  // balloons sway at their table; a flamingo skater glides along the Ocean Drive sidewalk every 1-2 min; a pelican on
  // the waterside lamp stretches now and then (the lamp itself stays steady)
  const BPM = Number(q.get('bpm') || 118);
  const clubWalkers = () => [...C.walkers.values()].filter((w) => !w.beach && C.walkers.get(w.key) === w);
  const settledNear = (x, y, r) => clubWalkers().some((w) => !w.jan && w.x === w.tx && w.y === w.ty && Math.hypot(w.x - x, w.y - y) < r);
  // a chatter headed for (or standing on) this very spot: its walk target within r, or itself within r / 2 (people
  // walking past or using the next cushion don't count; 10 Dec 2026, the ibis left at once for passers-by at r 55)
  const comingTo = (x, y, r) => clubWalkers().some((w) => Math.hypot(w.x - x, w.y - y) < r / 2 || Math.hypot((w.tx ?? w.x) - x, (w.ty ?? w.y) - y) < r);
  const clip = (id) => S.byId.get(id);
  const dirOf = (dx, dy) => `${dy < 0 ? 'n' : 's'}${dx < 0 ? 'w' : 'e'}`;
  function makeClub() {
    const has = () => false;   // M44: the club room's life is club/3d-life.js's on the 3D page
    const K = {};
    if (has('raccoon')) {
      const R = S.byId.get('raccoon');
      K.raccoon = { s: sprite(C.people, clip('raccoon.walk_se_loaded')), R, st: 'home', next: performance.now() + rnd(10000, 30000), route: null };
    }
    if (has('frog')) { const F = S.byId.get('frog'); K.frog = { s: sprite(C.people, clip('frog.idle')), F, t0: performance.now(), rest: 1 }; }
    if (has('ibis')) { const I = S.byId.get('ibis'); K.ibis = { s: sprite(C.people, clip('ibis.idle')), I, st: 'sit', next: performance.now() + rnd(11000, 25000), t0: 0, free: 0 }; }
    if (has('balloons')) K.balloons = { s: sprite(C.people, clip('balloons.sway')), P: S.byId.get('balloons') };
    if (has('skater')) K.skater = { s: sprite(C.people, clip('skater.stride_left')), P: S.byId.get('skater'), st: 'off', next: performance.now() + rnd(15000, 45000) };
    if (has('pelican')) K.pelican = { s: sprite(C.people, clip('pelican.idle')), P: S.byId.get('pelican'), act: 'idle', t0: performance.now(), next: performance.now() + rnd(14000, 30000) };
    return K;
  }
  function walkPath(o, t, dt, speed) {   // along o.path (stage px) at speed; returns [x, y, dx, dy, done]
    let [x, y] = o.at; let left = speed * dt, dx = 0, dy = 0;
    while (o.i < o.path.length && left > 0) {
      const [tx, ty] = o.path[o.i], ex = tx - x, ey = ty - y, d = Math.hypot(ex, ey);
      if (d > 0.01) { dx = ex; dy = ey; }
      if (d <= left) { x = tx; y = ty; left -= d; o.i++; } else { x += (ex / d) * left; y += (ey / d) * left; left = 0; }
    }
    o.at = [x, y]; if (dx || dy) o.dir = [dx, dy];
    return o.i >= o.path.length;
  }
  function stepRaccoon(K, t, dt) {
    const o = K, R = o.R, T = R.timing || {}, routes = R.placement.routes;
    if (o.st === 'home') {
      show(o.s, false);
      if (t < o.next) return;
      const r = routes.find((x) => settledNear(x.table_drink_xy_stage[0], x.table_drink_xy_stage[1], 75));
      if (!r) { o.next = t + 4000; return; }
      Object.assign(o, { st: 'out', route: r, path: r.outbound_xy_stage.slice(1), i: 0, at: r.outbound_xy_stage[0].slice(), t0: t, dir: [1, 1] });
    }
    const v = T.walking_speed_stage_px_s || 52;
    if (o.st === 'out' || o.st === 'back') {
      const done = walkPath(o, t, dt, v);
      const loaded = o.st === 'out', d = dirOf(o.dir[0], o.dir[1]);
      const a = clip(`raccoon.walk_${d}_${loaded ? 'loaded' : 'return'}`);
      const fade = o.st === 'out' ? clamp((t - o.t0) / 400, 0, 1) : clamp(Math.hypot(o.at[0] - o.home[0], o.at[1] - o.home[1]) / 24, 0, 1);
      put(o.s, a, ph(a, o.t0, t), 0, o.at[0], o.at[1], zAt(o.at[1]), fade);
      if (done && o.st === 'out') { o.st = 'serve'; o.t1 = t; }
      else if (done) { o.st = 'home'; o.next = t + rnd(...(T.cooldown_s || [35, 65])) * 1000; show(o.s, false); }
    } else if (o.st === 'serve') {
      const f = (o.route.service_facing || 'NE').toLowerCase(), a = clip(`raccoon.handoff_${f}`);
      put(o.s, a, Math.min(a.frames - 1, ph(a, o.t1, t)), 0, o.at[0], o.at[1], zAt(o.at[1]));
      if (t - o.t1 > (T.handoff_s || 1.2) * 1000 + 300) {
        o.home = o.route.outbound_xy_stage[0];
        Object.assign(o, { st: 'back', path: o.route.outbound_xy_stage.slice(0, -1).reverse(), i: 0, t0: t });
      }
    }
  }
  function stepFrog(K, t) {
    const o = K, [x, y] = o.F.placement.feet_xy_stage;
    const beat = ((t - o.t0) / 60000) * BPM, phrase = Math.floor(beat / 16);
    const playing = phrase % 3 !== 2 && clubWalkers().length >= 3;   // two phrases on, one off (and only with a crowd)
    if (playing) { const a = clip('frog.play'); put(o.s, a, Math.floor(((beat % 2) / 2) * a.frames), 0, x, y, zAt(y)); }
    else put(o.s, clip('frog.idle'), 0, 0, x, y, zAt(y));
  }
  function stepIbis(K, t, dt) {
    const o = K, P = o.I.placement, T = o.I.timing || {}, [sx, sy] = P.seat_xy_stage, sitZ = zAt(o.I.depth?.seated_sort_y || sy + 37);
    if (o.st === 'sit' || o.st === 'fan') {
      if (comingTo(sx, sy, 32)) { o.st = 'hop'; o.t0 = t; }
      else if (o.st === 'sit' && t > o.next) { o.st = 'fan'; o.t0 = t; }
      else if (o.st === 'fan' && t - o.t0 > (T.fan_s || 1.8) * 1000) { o.st = 'sit'; o.next = t + rnd(...(T.fan_interval_s || [11, 25])) * 1000; }
      const a = clip(o.st === 'fan' ? 'ibis.fan' : 'ibis.idle');
      if (o.st !== 'hop') put(o.s, a, o.st === 'fan' ? Math.min(a.frames - 1, ph(a, o.t0, t)) : 0, 0, sx, sy, sitZ, clamp((t - (o.back || 0)) / 1000, 0, 1));
    }
    if (o.st === 'hop') {
      const a = clip('ibis.hop_off'), [[x0, y0], [x1, y1]] = P.hop_from_to_xy_stage, u = clamp((t - o.t0) / ((T.hop_s || 0.7) * 1000), 0, 1);
      put(o.s, a, Math.min(a.frames - 1, ph(a, o.t0, t)), 0, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 10, u < 0.5 ? sitZ : zAt(y1));
      if (u >= 1) Object.assign(o, { st: 'walk', path: P.walk_away_xy_stage.slice(1), i: 0, at: P.walk_away_xy_stage[0].slice(), t0: t });
    } else if (o.st === 'walk') {
      const done = walkPath(o, t, dt, T.walking_speed_stage_px_s || 48), a = clip('ibis.walk_away');
      const end = P.walk_away_xy_stage[P.walk_away_xy_stage.length - 1];
      put(o.s, a, ph(a, o.t0, t), 0, o.at[0], o.at[1], zAt(o.at[1]), clamp(Math.hypot(o.at[0] - end[0], o.at[1] - end[1]) / 30, 0, 1));
      if (done) { o.st = 'away'; o.free = 0; show(o.s, false); }
    } else if (o.st === 'away') {   // back on its cushion once the seat has been free for 60-120 s
      if (comingTo(sx, sy, 40)) o.free = 0; else if (!o.free) o.free = t + rnd(60000, 120000);
      if (o.free && t > o.free) { o.st = 'sit'; o.back = t; o.next = t + rnd(5000, 15000); }
    }
  }
  function stepBalloons(K, t) {
    const o = K, [x, y] = o.P.placement.tie_xy_stage, a = clip('balloons.sway');
    put(o.s, a, ph(a, 0, t), 0, x, y, zAt(o.P.depth?.preview_y || y) + 1);
  }
  function stepSkater(K, t, dt) {
    const o = K, P = o.P.placement, T = o.P.timing || {}, lane = P.lane_west_to_east_xy_stage, ext = P.east_clip_extension_xy_stage;
    if (o.st === 'off') {
      show(o.s, false);
      if (t < o.next) return;
      const inbound = [...ext].reverse().concat([...lane].reverse());   // from off stage east, west to the turn
      Object.assign(o, { st: 'in', path: inbound.slice(1), i: 0, at: inbound[0].slice(), t0: t });
    }
    const v = T.glide_speed_stage_px_s || 92;
    if (o.st === 'turn') {
      put(o.s, clip('skater.stride_left'), 0, 0, o.at[0], o.at[1], zAt(o.at[1]));
      if (t - o.t1 > (T.turnaround_pause_s || 0.4) * 1000) Object.assign(o, { st: 'out', path: lane.slice(1).concat(ext.slice(1)), i: 0, t0: t });
      return;
    }
    // eases to a stop at the turn: the last 60 px slow down
    const turn = lane[0], dTurn = Math.hypot(o.at[0] - turn[0], o.at[1] - turn[1]);
    const done = walkPath(o, t, dt, o.st === 'in' ? Math.max(18, v * Math.min(1, dTurn / 60)) : v);
    const a = clip(o.st === 'in' ? 'skater.stride_left' : 'skater.stride_right');
    put(o.s, a, ph(a, o.t0, t), 0, o.at[0], o.at[1], zAt(o.at[1]));
    if (done && o.st === 'in') { o.st = 'turn'; o.t1 = t; }
    else if (done) { o.st = 'off'; o.next = t + rnd(...(T.interval_s || [60, 120])) * 1000; show(o.s, false); }
  }
  function stepPelican(K, t) {
    const o = K, P = o.P, [x, y] = P.placement.perch_xy_stage, z = zAt(P.depth?.post_base_y || y) + 1;
    if (o.act === 'idle' && t > o.next) { o.act = ['shift', 'pouch', 'wing'][Math.floor(Math.random() * 3)]; o.t0 = t; }
    const a = clip(`pelican.${o.act}`);
    if (o.act !== 'idle' && ph(a, o.t0, t) >= a.frames) { o.act = 'idle'; o.t0 = t; o.next = t + rnd(...(P.timing?.gesture_interval_s || [14, 30])) * 1000; }
    const b = clip(`pelican.${o.act}`);
    put(o.s, b, ph(b, o.t0, t), 0, x, y, z);
  }
  const clubSprites = (K) => Object.values(K).filter((o) => o?.s).map((o) => o.s);
  function stepClub(K, t, dt) {
    const B = window.Beach;
    const on = !B || (!B.clubHidden && B.mode !== 'ending' && B.mode !== 'ended');
    if (!on) { if (K.shown) { for (const s of clubSprites(K)) show(s, false); K.shown = false; } return; }
    K.shown = true;
    if (K.raccoon) stepRaccoon(K.raccoon, t, dt);
    if (K.frog) stepFrog(K.frog, t);
    if (K.ibis) stepIbis(K.ibis, t, dt);
    if (K.balloons) stepBalloons(K.balloons, t);
    if (K.skater) stepSkater(K.skater, t, dt);
    if (K.pelican) stepPelican(K.pelican, t);
  }

  // ---------- running them ----------
  let A = null, lastT = 0;
  function build() {
    C = window.__club;
    water = window.Beach?.debug?.().water || null;
    makeShore();
    A = {
      gulls: [makeGull(0), makeGull(1)],
      flock: makeFlock(4),
      flag: { s: sprite(C.people, S.byId.get('B4-warning-flag')) },
      embers: { next: 0, pool: Array.from({ length: 6 }, () => ({ s: sprite(C.people, S.byId.get('B6-ember')), live: false })) },
      paddler: { s: sprite(C.people, S.byId.get('B8-paddleboarder')), go: false, next: performance.now() + rnd(5000, 20000) },
      splash: { s: sprite(C.people, S.byId.get('B9-splash')) },
      ending: makeEnding(),
      club: makeClub(),
    };
    L.sprites = true;
  }
  const beachSprites = () => A ? [...A.gulls.flatMap((g) => [g.s, g.sh]), ...A.flock.birds.map((b) => b.s), A.flag.s, ...A.embers.pool.map((p) => p.s), A.paddler.s, A.splash.s] : [];
  function step(t) {
    if (!A) return;
    const dt = clamp((t - (lastT || t)) / 1000, 0, 0.1); lastT = t;
    const B = window.Beach, cam = C.cam;
    // on the beach (on the way, there, on the way back) and only while the camera sees the sand
    const atBeach = B && (B.mode === 'beach' || B.mode === 'toBeach' || B.mode === 'toClub' ||
      (B.mode === 'ending' && B.ending && B.ending.opacity < 1)) && cam.y + 540 / cam.z > 1080 + 300;
    if (!atBeach) { if (A.shown) { for (const s of beachSprites()) show(s, false); A.shown = false; } }
    else {
      A.shown = true;
      if (!shoreY && water) makeShore();
      for (const g of A.gulls) stepGull(g, t, dt);
      stepFlock(A.flock, t, dt);
      stepFlag(A.flag, t);
      stepEmbers(A.embers, t, dt);
      stepPaddler(A.paddler, t, dt);
      stepSplash(A.splash, t);
    }
    stepEnding(A.ending, t, dt);
    stepClub(A.club, t, dt);
  }

  // ---------- start ----------
  (async () => {
    let B = null;
    for (let i = 0; i < 900; i++) {
      B = window.Beach;
      if (B?.assets && B.ready) break;
      await new Promise((r) => setTimeout(r, 500));
    }
    if (!B?.assets) return;
    try { wireLights(B.assets); } catch (e) { console.warn('beach-life lights', e); }
    if (q.get('lifesprites') === '0') return;   // (?lifesprites=0: lights only)
    try { S = await loadLife(); build(); } catch (e) { console.warn('beach-life sprites', e); return; }
    const inner = B.step;   // the beach's frame step, called by the club's own frame loop
    B.step = (t, dt) => { inner(t, dt); try { step(t); } catch (e) { console.warn('beach-life', e); } };
  })();
  L.flockX = () => A?.flock.cx; // L2: no per-frame debug snapshots
  L.paddlerX = () => (A?.paddler.go ? A.paddler.x : null);   // (the director's look at the paddleboarder)
  L.debug = () => ({ lights: L.lights.length, badLamp: L.badLamp, sprites: !!A,
    gains: Object.fromEntries((window.Beach?.assets || []).filter((a) => 'gain' in a).map((a) => [a.id, +a.gain.toFixed(2)])),
    beach: A ? { gulls: A.gulls.map((g) => `${g.act}@${Math.round(g.x)},${Math.round(g.y)}`), flock: Math.round(A.flock.cx), shore: shoreY?.size || 0,
      paddler: A.paddler.go ? Math.round(A.paddler.x) : 'waiting', splash: A.splash.s.on, embers: A.embers.pool.filter((p) => p.live).length } : null,
    ending: A ? { on: endOn, plane: A.ending.plane.go ? Math.round(A.ending.plane.x) : 'waiting', pelicans: A.ending.pel.go, dolphin: !!A.ending.dol.t0 } : null,
    club: A ? { raccoon: A.club.raccoon?.st, ibis: A.club.ibis?.st, skater: A.club.skater?.st, pelican: A.club.pelican?.act,
      frog: A.club.frog?.s.bp, shown: !!A.club.shown } : null });
})();
