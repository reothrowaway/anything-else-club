// The beach below the club (look-02, owner 7 Dec 2026). One tall scene: the club (pack-i, stage y 0-1079) and, below
// it, the park strip and the beach (the beach pack, stage y 1080-2687). Panel commands:
//   beach   the first chatters set off while the camera rests on the club for 10 s; the two scroll legs take ~15 s
//           with a 2 s hold at the monument between them; the rest keep leaving a few at a time and trickle onto
//           the sand long after the camera is there (owner: walk, not run, not all at once); night turns to the banner
//           sunset during the scroll (a crossfade)
//   club    the same back up; chatters walk back into the club
//   ending  the reversible WebGL sunset. ?ending=video or a folder selects the movie with projected chatters.
//           While active, Beach.ending.play(-1) returns along the sampled track, play(1) continues forward.
// The lifeguard on the tower is a random emote with binoculars (owner: never the penguin).
// Off with ?beach=0. ?beachpack=<url> picks the pack, ?beachsecs= the scroll length, ?ending=<folder> the video.
// M44 (11 Dec 2026, owner: "reach full parity"): club/beach.js on the 3D page. Port, don't invent: the code below is
// beach.js's own (the trip and its camera, who sets off when, the routes, the spots and activities, the shows' hooks,
// the lifeguard, the volleyball, the frisbee, the boombox, the ending), with the same rules, timings and switches. Only the
// drawing is 3D (marked "3D:"): the pack's picture below the club is composed as on the page and projected onto the beach
// model (club/art/beach3d-a) from the page camera (3d-test.js), the chatters are the crowd's 3D cutouts (walk-behind
// pieces: the model's depth), waders sink into the water (its depth cuts them at the waterline) with a ripple on the water,
// the boombox stands in the room as a cutout, and the ending's video is drawn in the 3D picture under the chatters, who are
// placed per frame from its spot table. The lifeguard, the ball and the frisbee stay page pieces in the layer that moves
// with the page camera (as the events' pictures, M43).
import { LIT, shoreUniforms } from './3d-light.js';
import { bakeShore } from './3d-shore.js';
import { makeBeachShows } from './3d-shows-beach.js'; // Q5A
import { emoteTexture } from './3d-emotes.js';
import { makeSup } from './3d-sup.js'; // R2
import { power as partyPower, makeBoxLights, lightBox } from './3d-party.js'; // U1

export const R3_PACK = '/club/art/beach-j/r3/';
export const F3_PACK = '/club/art/beach-j/r4/'; // F3

// The owner's Yee side is shared by the Sunset cast and the 3D crowd.
// The panel changes how they travel, never which side they're on.
const YEE_ALSO = new Set(['diNoThanks','diNOWAY','FeelsPeekMan','KYEK','YAM']);
export const isYee = n => /yee/i.test(n) || YEE_ALSO.has(n);

export function makeBeach(E) {
  const { q, THREE } = E;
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
  // R3: the clean crossing shares unchanged sprites with beach-j, which remains selectable for rollback.
  // F3: R4 adds the sharper tower roof, net and umbrellas. Keep ?beachpack= first for rollback.
  const PACKS = new Set([q.get('beachpack'), F3_PACK, R3_PACK, '/club/art/beach-j/', '/club/art/beach-i/'].filter(Boolean));
  const source = q.get('ending');
  const webgl = !source || source === 'live';
  const ENDING = (webgl || source === 'video' ? '/club/art/ending/' : source).replace(/\/?$/, '/');
  const SCROLL_MS = clamp(Number(q.get('beachsecs')) || 15, 8, 40) * 1000;
  const HOLD_MS = 5000;   // first group of walkers sets off during this window
  // (owner, 9 Dec 2026) the camera stays with the club for five more seconds.
  const CAM_HOLD_MS = HOLD_MS + 5000;
  const STATUE = [906, 1345];   // the monument's middle, stage px (beach-g park picture)
  // U2: increase the previous 37.5% push-in by half, as on 9 Dec (25% to 37.5%).
  const STATUE_ZOOM = 1 + 0.375 * 1.5, STATUE_MS = 2000;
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
  let plateTex = null, details = null;   // 3D: the composed picture below the club, projected onto the beach model
  let C = null, P = null, cv = null, ctx = null, clubSun = null, occl = [], lifeguard = null;
  let props = {}, picks; // Q5A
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
    const cv = document.createElement('canvas');
    const x = Math.round(BOX[0] / 2), y = Math.round((BOX[1] - CLUB_H) / 2);
    cv.width = 98; cv.height = 59;
    // 3D: the page's 196x118 canvas, its anchor 98 px from the left and 110 px down: a cutout on the sand at its depth
    const el = boxSprite(cv, x * 2, y * 2 + CLUB_H);
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    boxArt = { el, cv, g, x, y, frames: m.frames.map((name) => files[name]),
      shadow: files.shadow, notes: [files['note-single'], files['note-double']],
      lights: makeBoxLights(), voices: [], idleAt: 0, lastBeat: -1, phase: '', index: 0, count: 0, cut: false };
  }
  function paintBox(t) {
    if (!boxArt) return;
    const box = boxArt;
    const party = !!partyMarks || (partyPower.value > 0 && !B.ending?.active); // U1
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
    if (!B.ending?.active) lightBox(g, box.lights); // U1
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
    el3(box).tex.needsUpdate = true;
  }
  // 3D: a page piece drawn as a cutout standing in the 3D room (the boombox): its canvas as a texture on a sprite whose
  // foot is the piece's anchor on the floor; .style.display / zIndex / left / top kept so the page's code runs unchanged
  function boxSprite(cv, ax, ay) {
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
    const mat = new THREE.SpriteMaterial({ map: tex, alphaTest: 0.5, transparent: false, toneMapped: false });
    mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace(/}\s*$/, ' gl_FragColor.a = .99;\n}'); };   // (the art marker: own colours)
    E.occl?.patch(mat);   // (M47c: a piece of the page's people layer: covered by its walk-behind pieces, 3d-occl.js)
    const sp = new THREE.Sprite(mat); sp.center.set(0.5, 8 / 118); sp.layers.set(2); sp.visible = false;
    E.scene.add(sp);
    const style = { display: 'none', zIndex: '', left: '', top: '', transform: '' };
    const el = { sp, tex, style, ax, ay, remove() { sp.removeFromParent(); }, place() {
      const h = E.hAt(this.ax, this.ay) ?? 0;
      E.posAt(this.ax, this.ay, h, sp.position);
      sp.scale.set(196 * E.SR.k, 118 * E.SR.k, 1);
    } };
    el.place();
    return el;
  }
  const el3 = (box) => box.el;
  function lowerName(w) {
    const h = raisedNames.get(w);
    if (!h) return;
    w.el.append(w.nm);
    h.remove();
    raisedNames.delete(w);
  }
  function liftNames() {
    return;   // 3D: the names are tags over the whole picture (the crowd's overlay); nothing to raise over the boombox
    for (const w of C.walkers.values()) {
      const projected = overlay && w.el.parentNode === overlay;
      const near = w.nm && w.beach && w.placed && (projected ||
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
        // F1: both road bases share z. Decode completion order must never put night over sunset.
        const nightBase = a => a.kind === 'base' && a.state === 'night' ? 1 : 0;
        assets.sort((a, b) => (a.z ?? 0) - (b.z ?? 0) || nightBase(b) - nightBase(a));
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
    // the club at sunset (crossfaded in the 3D page's final pass, under the chatters), and one canvas for everything
    // below the club (3D: projected onto the beach model)
    const cs = P.assets.find((a) => a.kind === 'base' && a.state === 'sunset' && a.y < CLUB_H);
    if (cs) { E.setClubSun(cs.im); clubSun = true; }
    const H = (P.m.stage?.[1] || 2688) - CLUB_H;
    cv = document.createElement('canvas'); cv.width = 960; cv.height = Math.round(H / 2);
    ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    if (P.base === F3_PACK && P.m.detailSize) details = makeDetails();
    plateTex = E.setBeachPlate(cv, P.base, details);
    // walk-behind pieces, as the club's holdouts: each is a small canvas in the walkers' layer at its depth (1/8 px
    // layers), cut every frame from the composed picture below the club with the piece's own shape, so a palm that
    // sways or a flame that flickers stays the same in front of a walker as behind
    // 3D: no walk-behind pieces: the beach model's own depth puts palms, the tower and the umbrellas in front of chatters
    for (const a of []) {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(a.w / 2)); c.height = Math.max(1, Math.round(a.h / 2));
      c.style.cssText = `position:absolute;left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px;image-rendering:pixelated;pointer-events:none;display:none`;
      c.style.zIndex = String(Math.round((a.base_y ?? a.y + a.h) * 8));
      C.people.append(c);
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      occl.push({ a, c, g }); a.dom = true;
    }
    B.ph = C.scene?.person?.hBottom || 70;
    moreSpots();
    showPaths = buildShowPaths();
    sandPaths = buildShowPaths(BUSY_SAND, true);
    prepareRain();
    addRippleStyle();
    landing = P.s.landing;
    crossingBox = roadCrossing(P.s.route);
    props = Object.fromEntries(P.assets.filter((x) => x.draw === 'page').map((x) => [x.id, x]));
    B.assets = P.assets;   // (club life session, 10 Dec 2026: beach-life.js sets a light's .gain for its flicker)
    makeBall(); makeFrisbee();
    // Q5A. Use the same spot reservations, routes and cast handoff as beach shows.
    picks = makeBeachShows({ q, C, B, P, rnd, lerp, clamp, smoother, note, onSand, free, isWater, dryMark, atParty, danceSpots, overlap,
      held, spotsTaken, release, setOff, pickSpot, face, FIRE, rakeSpot, landingCam, landing, props, ball,
      canCast, holdForShow, releaseFromShow, walkTo, stageWalk, remove, windAt, shoreAt, // L2
      get wanted() { return wanted; }, get pending() { return pending; }, get partyMarks() { return partyMarks; }, get limboLane() { return limboLane; },
    });
    if (q.get('sup') !== '0') B.sup = makeSup(E, { B, canCast, held: picks.held, walkTo, setOff, unwade,
      face, shoreAt, toClub, rnd, note, pending: () => pending }); // R2
    // F3: full sunset paint fills the plate and all seven R4 tiles, even off camera.
    { const s0 = B.sun; B.sun = 1; full = true; lastDraw = -1e9; draw(performance.now()); full = false; B.sun = s0; }
    if (details) warmBeach();
    B.ready = true;
    // F3: keep the anchor parse and first video decoder setup off the departure frames.
    preparePlayers();
    note(`ready: ${P.s.spots.length} spots, route ${P.s.route.length} points, ${occl.length} walk-behind pieces`);
  }

  // F3: prime only the beach material, with F3_TILES and the actual canvas textures.
  // Use a private camera and target so this never changes the room's framing or pixels.
  function warmBeach() {
    const { renderer, BW } = E;
    const cam = E.pageCam().clone();
    cam.near = -90;
    cam.setViewOffset(1920, 1080, 0, 1608, 1920, 1080);
    cam.updateProjectionMatrix();
    const prev = renderer.getRenderTarget(), rt = new THREE.WebGLRenderTarget(64, 36);
    try {
      renderer.initTexture(plateTex);
      renderer.initTexture(details.tex);
      renderer.setRenderTarget(rt);
      renderer.render(BW.mesh, cam);
    } finally {
      renderer.setRenderTarget(prev);
      rt.dispose();
    }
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
  // M47: the walk-behind pieces for the names (3d-pieces.js): beach.js's own list (its occl pieces), shown while the beach
  // shows (its show()), the night or sunset set (holdoutOn), each at the frame it is drawn at now (frameOf, read only:
  // the palms' springs are stepped by the beach's own drawing)
  function pieceFrame(a, t) {
    const n = a.frames || 1;
    if (n <= 1) return 0;
    const key = keyOf(a), s = key ? sway.get(key) : null;
    if (key?.startsWith('palm')) return s ? Math.round((Math.acos(clamp(1 - 2 * Math.min(s.l, 1), -1, 1)) / Math.PI) * (n / 2)) % n : 0;
    if (key) return s ? Math.floor((t / 1000) * (a.fps || 12) * s.sp + s.ph) % n : 0;
    return Math.floor((t / 1000) * (a.fps || 12)) % n;
  }
  const namePieces = { get active() { return B.active; }, list: null, on: holdoutOn, frame: pieceFrame };
  // (owner, 13 Dec 2026: "The small front rail on the lifeguard tower goes behind the emote. It should be in front") The
  // tower's rail is one walk-behind piece: its front bar (the deck's fascia, a diagonal band) and the right side rail
  // above it. R3 put the lookout in front of the whole piece so the side rail stops cutting through it (owner, 12 Dec);
  // that also put the lookout's feet over the front bar. Split the piece: the side rail (right of mask col 80, above the
  // band's top edge, ~row 19 at col 85 rising one row per 6.5 cols) goes 2 lines back, behind the lookout; the front bar
  // keeps the rail's line, in front of it (makeLifeguard puts the lookout at the rail's line - 1).
  const RAIL_BACK = 2;
  function splitTowerRail(a) {
    if (!/\.tower-rail$/.test(a.id) || !(a.im?.width > 0) || a.frames > 1) return [a];
    const W = a.im.width, H = a.im.height, k = W / 106;   // the mask is 106 x 43 (2 stage px a pixel); scale if redrawn
    const cut = (keepBack) => {
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d'); g.drawImage(a.im, 0, 0);
      const d = g.getImageData(0, 0, W, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const col = x / k, row = y / k, back = col >= 80 && row < 19 - (col - 85) / 6.5;
        if (back !== keepBack) d.data[(y * W + x) * 4 + 3] = 0;
      }
      g.putImageData(d, 0, 0);
      return c;
    };
    return [{ ...a, id: a.id + '#front', im: cut(false) }, { ...a, id: a.id + '#back', im: cut(true), base_y: a.base_y - RAIL_BACK }];
  }
  B.namePieces = () => {
    if (!P) return null;
    namePieces.list ??= P.assets.filter((a) => a.y >= CLUB_H && a.im && (a.role === 'walker-holdout' || (a.kind === 'depth' && Number.isFinite(a.base_y))))
      .flatMap(splitTowerRail);
    return namePieces;
  };
  function sheetDraw(g, a, f, dx, dy, dw, dh) {
    const cols = a.cols || 1, fw = a.im.width / cols, fh = a.im.height / (a.rows || 1);
    g.drawImage(a.im, (f % cols) * fw, Math.floor(f / cols) * fh, fw, fh, dx, dy, dw, dh);
  }

  // F3: one small texture, projected by the same beach material and depth test as the plate.
  // The unlit roof and its additive tube share a tile. The wind clock and the walk-behind
  // masks still refer to the original umbrella assets. Keep the old 960 x 804 rain grid.
  function makeDetails() {
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = P.m.detailSize;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    const layers = P.assets.filter(a => a.tile);
    const tiles = layers.filter(a => a.kind !== 'light');
    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
    let rainy = false;
    function update(t, seen) {
      let dirty = rainy;
      rainy = C.weather.rain >= .006;
      for (const a of layers) {
        if (!seen(a)) continue;
        const f = frameOf(a, t), gain = a.gain ?? 1;
        if (f !== a.tileFrame || gain !== a.tileGain || rainy) dirty = true;
        a.tileFrame = f; a.tileGain = gain;
      }
      if (!dirty) return;
      g.clearRect(0, 0, canvas.width, canvas.height);
      for (const a of layers) {
        if (a.tileFrame == null) continue;
        g.globalCompositeOperation = a.kind === 'light' ? 'lighter' : 'source-over';
        g.globalAlpha = a.tileGain;
        sheetDraw(g, a, a.tileFrame, a.tile[0], a.tile[1], a.w, a.h);
      }
      // The plate carries rain through the transparent areas. Put those same drops
      // on the opaque cloth and trim too, without changing their silhouettes.
      if (rainy) for (const a of tiles) {
        if (!seen(a)) continue;
        g.save();
        g.globalCompositeOperation = 'source-atop';
        g.beginPath(); g.rect(a.tile[0], a.tile[1], a.w, a.h); g.clip();
        const x = a.x / 2, y = (a.y - CLUB_H) / 2;
        g.setTransform(2, 0, 0, 2, a.tile[0] - 2 * x, a.tile[1] - 2 * y);
        drawRain(t, x, x + a.w / 2, y, y + a.h / 2, g);
        g.restore();
      }
      tex.needsUpdate = true;
    }
    return { tex, tiles, update };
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
  function drawRain(t, x0, x1, y0, y1, ctx) {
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
  let full = false;
  function draw(t) {
    if (!cv || t - lastDraw < 1000 / 24) return;
    // only what the camera sees (8 Dec 2026: on the way back up the beach redrew all 147 pieces, both looks during the
    // sunset fade, though most were already off screen; that and the club's first redraw were the stutter)
    // 3D: in free fly (or once at the start) the whole picture
    const all = full || E.mode() !== 'page';
    const cam = C.cam, hw = all ? 2000 : 960 / cam.z + 40, hh = all ? 2000 : 540 / cam.z + 40;
    const vx0 = all ? -40 : cam.x - hw, vx1 = all ? 1960 : cam.x + hw, vy0 = all ? CLUB_H - 40 : cam.y - hh, vy1 = all ? 2728 : cam.y + hh;
    if (vy1 <= CLUB_H) return;
    lastDraw = t - (t - lastDraw) % (1000 / 24);
    if (LIT) shoreUniforms.shoreFrame.value = Math.floor(t * .012) % 48;
    const seen = (a) => a.x < vx1 && a.x + a.w > vx0 && a.y < vy1 && a.y + a.h > vy0;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const cy0 = Math.max(0, Math.floor((vy0 - CLUB_H) / 2)), cy1 = Math.min(cv.height, Math.ceil((vy1 - CLUB_H) / 2));
    ctx.clearRect(0, cy0, cv.width, cy1 - cy0);
    for (const a of P.assets) {
      if (details && a.tile) continue; // F3: painted once at stage resolution in the small atlas
      if (a.dom || a.draw === 'page' || a.y + a.h <= CLUB_H || !seen(a)) continue;
      // F1: sunset is source-over. Only its night base must stay opaque throughout the fade.
      const al = a.kind === 'base' && a.state === 'night' ? 1 : stateAlpha(a);
      if (al <= 0.003) continue;
      ctx.globalAlpha = clamp(al * (a.gain ?? 1), 0, 1);   // (the pack's light circuits carry their own flicker, phase-locked to the loops)
      ctx.globalCompositeOperation = a.kind === 'light' || a.blend === 'lighter' || a.blend === 'add' ? 'lighter' : 'source-over';
      sheetDraw(ctx, a, frameOf(a, t), a.x / 2, (a.y - CLUB_H) / 2, a.w / 2, a.h / 2);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (scuffs) drawScuffs(t);
    if (boxArt && !boxArt.onVideo) ctx.drawImage(boxArt.shadow.im, boxArt.x + boxArt.shadow.offset[0], boxArt.y + boxArt.shadow.offset[1]);
    drawRain(t, vx0 / 2, vx1 / 2, cy0, cy1, ctx);
    if (details) {
      E.BW.mat.uniforms.detailSun.value = B.sun;
      if (B.sun > .003) details.update(t, seen);
    }
    paintBox(t);
    if (plateTex) plateTex.needsUpdate = true;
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
  // R3: [404,972] is the old crossing cap against the cart, not a way through
  // the railing. Turn at the curb, pass between the cart and lamp, then follow
  // the sidewalk past the planter to the gap between posts at x 741 and 893.
  const clubExit = (lane = 0) => [810 + lane * 82, rnd(754, 810)];
  // The timber ladder starts after the bend at (784,1508). Wheels
  // follow the beach promenade west to the off-camera level access.
  function accessRoute(lane, riding) {
    const route = spread(P.s.route,lane);
    if (riding) route.splice(8,route.length, [640,1538+lane*10],
      [-70,1677+lane*10],[-70,1930],[55,1930+lane*18]);
    return route;
  }
  function tripRoute(lane, riding) {
    return [[812 + lane * 32, 854], [812 + lane * 32, 901], [753, 932 + lane * 4],
      [633, 949 + lane * 4], [518 + lane * 8, 974 + lane * 3], [507 + lane * 5, 1004],
      [502 + lane * 6, 1029], ...accessRoute(lane, riding).slice(1)];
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
  // (owner, 12 Dec 2026: waders "half appear covered ... like they're drowning ... it should just be that they go just on
  // the shore, where the teal or blue part of the water starts ... only 1/4 of their total size gets covered") waders keep
  // to a band just past the waterline; going further out is for the paddleboarders
  const SHALLOW = [10, 42];
  const shoreAt = (x) => { if (!shore) return Infinity; return shore.cols[clamp(Math.round((x - shore.x0) / shore.sx / 4), 0, shore.cols.length - 1)]; };
  const inShallows = (x, y) => { const s = shoreAt(x); return Number.isFinite(s) && y >= s + SHALLOW[0] && y <= s + SHALLOW[1]; };
  const toShallows = (x, y) => { const s = shoreAt(x); return Number.isFinite(s) ? clamp(y, s + SHALLOW[0], s + SHALLOW[1]) : y; };
  // onto the sand: from off screen at either end of the beach, or down the timber ladder from the park
  function beachEntry(w) {
    const r = Math.random(), R = P.s.route;
    if (!w.riding && r < 0.2 && R.length > 3) return { at: R[R.length - 3], via: R.slice(-2) };
    const left = r < 0.6;
    for (let k = 0; k < 40; k++) { const x = left ? rnd(20, 120) : rnd(1800, 1900), y = rnd(1960, 2330); if (inSand(x, y) && !isWater(x, y + 24)) return { at: [x, y], via: [] }; }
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
  const held = (key) => { if (picks?.blocked(key)) return true; // Q5A
    const w = spotsTaken.get(key); if (w && C.walkers.get(w.key) === w && w.beach?.spot?.key === key) return true; spotsTaken.delete(key); return false; };
  const ACTIVE = ['bonfire', 'court', 'towel', 'wading', 'frisbee'];
  let partyMarks = null;
  let danceSpots = [];
  let ringSpots = [], ringCursor = 0; // U1
  const atParty = (x, y) => partyMarks?.some(([px, py]) => overlap(x, y, px, py));
  const ringOn = () => E.crowd.ctl.partyLights && ringSpots.length > 0;
  const danceOpen = () => (boxArt || ringOn()) && !partyMarks && !pending && ['beach', 'toBeach'].includes(B.mode);
  const wantsDance = (w) => free(w) && !w.jan && !w.performer && !w.couple && C.isDancer(w);
  function spotAvailable(key, x, y, not, moving) {
    if (B.sup?.reserved(x, y)) return false; // R2: leave the launch gap open
    if (key === not || key === 'overflow-62' || held(key) || atParty(x, y) || C.noGoAt?.(x, y, moving)) return false;   // (noGoAt: the spot a /die leaves empty)
    for (const w of spotsTaken.values()) { const s = w.beach?.spot; if ((s?.loose || s?.kind === 'wading') && w !== moving && overlap(x, y, s.x, s.y)) return false; }   // (30 Dec 2026: someone out for a stroll stopped here, or a wader drifted here)
    if (!key.startsWith('music-')) {
      return !danceSpots.some((spot) => overlap(x, y, spot.x, spot.y) && held(spot.key)) &&
        !ringSpots.some((spot) => overlap(x, y, spot.x, spot.y) && held(spot.key));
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
    // U1: reserve dry marks around the fire. Once the ring fills, share
    // the same arc with a small offset, never send a dancer to a towel.
    if (ringOn()) {
      let mark = ringSpots.find(s => spotAvailable(s.key, s.x, s.y, null, w));
      if (!mark) {
        let s = ringSpots[ringCursor++ % ringSpots.length];
        for (let i = 0; i < ringSpots.length && C.noGoAt?.(s.x, s.y, w); i++) s = ringSpots[ringCursor++ % ringSpots.length];
        const x = s.x + rnd(-6, 6), y = s.y + rnd(-3, 3);
        mark = { ...s, key: 'ring-' + w.key };
        if (dryMark([x, y])) { mark.x = x; mark.y = y; }
      }
      spotsTaken.set(mark.key, w);
      return mark;
    }
    const spot = danceSpots.find((s) => spotAvailable(s.key, s.x, s.y, w.beach?.spot?.key, w));
    if (!spot) return null;
    spotsTaken.set(spot.key, w);
    return spot;
  }
  const parkable = (w,s) => !w.riding || (s.kind !== 'wading' && s.kind !== 'towel' &&
    (s.kind !== 'bonfire' || /outer/.test(s.i)) && !isWater(s.x,s.y+18));
  function pickSpot(w, not) {
    const dance = takeDance(w);
    if (dance) return dance;
    // L1: let arriving spectators use the pack's two open-sand marks beyond the far sideline.
    if (!not && C.reactions.dodge && !w.jan && !w.performer && held('court-1') && held('court-3')) {
      for (const n of [18, 16]) {
        const key = `overflow-${n}`, p = P.s.overflow[n - 1];
        if (!p || !C.reactions.outside(...p) || !spotAvailable(key, ...p)) continue;
        spotsTaken.set(key, w);
        return { key, x: p[0], y: p[1], kind: 'open', facing: n === 18 ? 'right' : 'left' };
      }
    }
    const open = P.s.spots.filter((s) => parkable(w,s) && spotAvailable(String(s.i), s.x, s.y, not));
    const act = open.filter((s) => ACTIVE.includes(s.kind));
    const list = act.length && Math.random() < 0.85 ? act : open;   // mostly something to do, sometimes just standing about
    if (list.length) { const s = list[Math.floor(Math.random() * list.length)]; spotsTaken.set(String(s.i), w); return { ...s, key: String(s.i) }; }
    const o = P.s.overflow.map((p, k) => [p, `overflow-${k + 1}`]).filter(([p, key]) => (!w.riding || !isWater(p[0],p[1]+18)) && spotAvailable(key, ...p, not));
    const off = o.filter(([p]) => !BUSY_SAND.some((poly) => inPoly(...p, poly)));   // (30 Dec 2026) not in the middle of the court while there is room elsewhere
    if (off.length) o.splice(0, o.length, ...off);
    if (o.length) { const [p, key] = o[Math.floor(Math.random() * o.length)]; spotsTaken.set(key, w); const wet = isWater(p[0], p[1]); return { key, x: p[0], y: wet ? toShallows(p[0], p[1]) : p[1], kind: wet ? 'wading' : 'open' }; }
    const key = `extra-${Math.random().toString(36).slice(2, 7)}`;
    spotsTaken.set(key, w);
    return { key, x: rnd(280, 715), y: rnd(1990, 2300), kind: 'open' };
  }
  // more to do than the pack's 32 activity spots (8 Dec 2026: with 100+ chatters most stood about on open sand): a
  // second ring standing round the bonfire and two deeper rows of waders behind the pack's line, all on the sand/water
  function moreSpots() {
    findShore();
    danceSpots = DANCE_MARKS.filter((s) => dryMark([s.x, s.y]));
    ringSpots = []; // U1: offset rows, with room for the fire pit and the boombox
    for (const [n, rx, ry] of [[16, 140, 96], [22, 201, 140]]) for (let i = 0; i < n; i++) {
      const a = (i + .5) * 2 * Math.PI / n;
      const x = FIRE[0] + rx*Math.cos(a), y = FIRE[1] + ry*Math.sin(a);
      if (dryMark([x, y])) ringSpots.push({ x, y, key: 'music-fire-' + ringSpots.length, kind: 'dance', ring: true });
    }
    const S = P.s.spots, add = [];
    for (const s of S) if (s.kind === 'open' && isWater(s.x, s.y)) s.kind = 'wading';   // an "open sand" spot in the water
    for (const s of S) if (s.kind === 'wading') s.y = toShallows(s.x, s.y);   // (12 Dec 2026) only at the water's edge
    const fire = S.filter((s) => s.kind === 'bonfire');
    if (fire.length) {
      const cx = fire.reduce((a, s) => a + s.x, 0) / fire.length, cy = fire.reduce((a, s) => a + s.y, 0) / fire.length;
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + 0.3; add.push({ i: `fire-outer-${k + 1}`, x: cx + Math.cos(a) * 150, y: cy + Math.sin(a) * 70, kind: 'bonfire' }); }
    }
    const wade = S.filter((s) => s.kind === 'wading').sort((a, b) => a.x - b.x);
    for (let r = 1; r <= 2; r++) for (let k = 0; k < wade.length - 1; k++) {
      // (12 Dec 2026: no longer two deeper rows: two more along the edge, staggered inside the shallow band)
      const a = wade[k], b = wade[k + 1], x = (a.x + b.x) / 2 + (r === 2 ? -20 : 0), y = toShallows(x, (a.y + b.y) / 2 + (r === 1 ? 14 : -14));
      add.push({ i: `wade-${r}-${k + 1}`, x, y, kind: 'wading' });
    }
    for (const s of add) if (inSand(s.x, s.y) && (s.kind !== 'wading' || inShallows(s.x, s.y)) && !S.some((o) => Math.hypot(o.x - s.x, o.y - s.y) < 26)) S.push(s);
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
      if (Math.hypot(x - w.x, y - w.y) < 30 || !inShallows(x, y) || B.sup?.reserved(x, y)) continue; // R2
      if ([...C.walkers.values()].some((o) => o !== w && (Math.hypot(o.x - x, o.y - y) < 34 || (o.beach?.spot && Math.hypot(o.beach.spot.x - x, o.beach.spot.y - y) < 34)))) continue;   // (nor on the mark of somebody on the way)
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
  // B2: hard-edged plum wedges like the torch shadows. Rows fade with distance, so
  // the beach and the moving Sunset camera can share the same floor batch.
  function fireMap() {
    const sheet = document.createElement('canvas');
    sheet.width = 32; sheet.height = 16 * 16;
    const g = sheet.getContext('2d');
    g.fillStyle = '#572742';
    for (let row = 0; row < 16; row++) {
      for (let x = 0; x < 32; x++) {
        const radius = x < 27 ? 3 + Math.floor(x / 8) : 32 - x;
        g.globalAlpha = (x < 24 ? .43 : .34) * (1 - row / 16);
        g.fillRect(x, row * 16 + 8 - radius, 1, 2 * radius);
      }
    }
    const map = new THREE.CanvasTexture(sheet);
    map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = map.minFilter = THREE.NearestFilter; map.generateMipmaps = false;
    return map;
  }
  function castFire(batch, w, dc, ax, ay) {
    const b = w.beach;
    if (!b || b.paddling || w.riding) return;
    const spot = b.there && b.spot;
    if (spot && (spot.kind === 'towel' || spot.kind === 'wading')) return;
    const { rightFlat, toward, k, sinElev } = E.SR;
    const dx = w.x - FIRE[0], dy = (w.y - FIRE[1]) / sinElev;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < 35 || d >= 270) return;
    const x = dx / d, y = dy / d, len = 76;
    if (isWater(w.x, w.y) || isWater(w.x + x * len, w.y + Math.max(0, y * len * sinElev) + 10)) return;
    ax.copy(rightFlat).multiplyScalar(x).addScaledVector(toward, y).multiplyScalar(k * len);
    ay.copy(rightFlat).multiplyScalar(-y).addScaledVector(toward, x).multiplyScalar(k * 38);
    dc.copy(w.feet).addScaledVector(ay, -.5);
    dc.y = (w.fy ?? .008) + .009;
    const v = 1 - Math.floor(16 * THREE.MathUtils.smoothstep(d, 160, 270)) / 16;
    batch.add(dc, ax, ay, 0, v - 1/16, 1, v, w.wz8, w);
  }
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
  // waders (owner, 8 Dec 2026): standing in the water, a ripple round them; deeper as they walk in. (owner, 12 Dec 2026:
  // was half under (0.45) and read as drowning: a quarter of their height under water)
  const WADE = 0.25;
  function wadePose(w, k = 0) {   // k: how far in they are, 0-1; eased, also on the way out of the water (30 Dec 2026: they popped up and walked on it)
    const ph = Math.random() * 6.3;
    const me = (t) => {
      const sp = w.beach?.spot, wet = isWater(w.x, w.y), stays = sp?.kind === 'wading';
      k += clamp((wet ? 1 : stays ? clamp(1 - Math.hypot(sp.x - w.x, sp.y - w.y) / 70, 0, 1) : 0) - k, -0.09, 0.09);
      if (!stays && !wet && k < 0.01) { unwade(w); if (w.pose === me) w.pose = null; return null; }
      setWade(w, WADE * k);
      return { bob: -WADE * k * (w.emH || 64), tilt: Math.sin(t / 1300 + ph) * 2.5 };
    };
    return me;
  }
  function setWade(w, k) {
    k = Math.round(k * 40) / 40;
    if (k === (w.wade || 0)) return;
    w.wade = k;
    // 3D: the pose lowers the cutout by k of its height and the water in front of it hides what is under the waterline
    // (the page's clip); no contact shadow or ring while wading (3d-test.js stepDecals); the ripple: stepRipples
  }
  function unwade(w) { if (w.wade) setWade(w, 0); w.wade = 0; }
  function addRippleStyle() {
    // Q5A: the crowd ball splashes here. Waders still use stepRipples.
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
  function face(w, dir) { if (w.emote?.name && dir) C.face(w, dir); }   // 3D: the crowd's mirroring (emote-facing.json)
  function arrive(w, t = performance.now()) {   // on their spot: their activity
    const b = w.beach; b.there = true; w.slow = 1;
    const sp = b.spot;
    const stay = w.jan ? STAY.rake : /outer/.test(sp.i) ? STAY.outer : STAY[sp.kind] || STAY.open;
    b.until = t + rnd(stay[0], stay[1]) * 1000;   // how long before they move on
    b.heard = w.last;
    if (sp.kind === 'wading') { b.wet = true; b.home = [sp.x, sp.y]; b.wander = t + rnd(...WADE_ON) * 1000; return; }   // (its pose is on since they set off)
    unwade(w);
    if (sp.kind === 'dance') {
      w.pose = null;
      b.danceEmote = w.emote.name;
      w.move = MOVES[Math.floor(Math.random() * MOVES.length)];
      face(w, (sp.ring ? FIRE : BOX)[0] - w.x);
      return;
    }
    w.pose = (POSES[sp.kind] || POSES.open)(Math.random() * 6.3, w);
    if (sp.kind === 'bonfire') { face(w, FIRE[0] - sp.x); if (!/outer/.test(sp.i)) w.zy = sp.y + 18; }   // on the stump: in front of it, not buried behind
    else if (sp.facing === 'left' || sp.facing === 'right') face(w, sp.facing === 'left' ? -1 : 1);
    if (sp.visit) meet(w, sp.visit, t);
  }
  function setOff(w, spot, slow, via) {   // head for a beach spot along the sand
    w.beach = { spot, there: false };
    const k = (w.wade || 0) / WADE;
    if (!k || w.jan) unwade(w);
    w.zy = undefined;
    walkToSpot(w, spot, slow, via);
    w.pose = spot.kind === 'wading' || w.wade ? wadePose(w, k) : null;
  }
  // ---------- moving about (owner, 30 Dec 2026: "people are pretty static on the beach compared to the club") ----------
  // Everyone used to stay 70-180 s and then mostly stay on. Now the stay depends on what they do, and then they stroll
  // along the waterline, cross the sand, join someone or find a new spot. One of them sets off at a time (moveAt).
  const STAY = { open: [11, 28], outer: [18, 42], bonfire: [28, 65], towel: [35, 80], wading: [35, 75], court: [40, 90], frisbee: [40, 90], rake: [7, 15] };   // s
  const WADE_ON = [20, 48];   // s between a wader's few steps
  // the volleyball court, the disc players' lane and the two groups of towels: a walk goes round them
  const BUSY_SAND = [
    [[208, 2028], [782, 1938], [886, 2062], [312, 2152]], [[1330, 1982], [1545, 1930], [1590, 1985], [1345, 2042]],
    [[290, 2240], [735, 2208], [765, 2330], [300, 2384]], [[1345, 2178], [1770, 2162], [1775, 2236], [1350, 2288]],
  ];
  const GAMES = ['court', 'frisbee'];
  let moveAt = 0, looseN = 0;
  // room to stop: dry, off the games and the towels, not on or next to anybody's mark
  function roomAt(x, y, w) {
    if (x < 215 || x > 1705 || !dryMark([x, y]) || isWater(x, y + 24) || atParty(x, y) || B.sup?.reserved(x, y)) return false;
    if (BUSY_SAND.some((poly) => inPoly(x, y, poly))) return false;
    for (const o of spotsTaken.values()) { const s = o !== w && o.beach?.spot; if (s && Math.abs(s.x - x) < 54 && Math.abs(s.y - y) < 34) return false; }
    return true;
  }
  const looseSpot = (w, x, y, extra) => { const s = { key: `stroll-${++looseN}`, x, y, kind: 'open', loose: true, ...extra }; spotsTaken.set(s.key, w); return s; };
  // along the wet sand, a step above the water
  function shoreWalk(w) {
    if (!shore) return null;
    for (let k = 0; k < 4; k++) {
      const x0 = clamp(w.x + rnd(-70, 70), 250, 1670), dir = x0 < 520 ? 1 : x0 > 1400 ? -1 : Math.random() < 0.5 ? -1 : 1;
      const x1 = clamp(x0 + dir * rnd(260, 760), 250, 1670), off = rnd(38, 62), n = Math.max(3, Math.round(Math.abs(x1 - x0) / 45)), pts = [];
      for (let i = 0; i <= n; i++) {
        const x = lerp(x0, x1, i / n); let y = shoreAt(x) - off;
        for (let up = 0; up < 5 && !dryMark([x, y]); up++) y -= 9;   // round a torch
        pts.push([x, y]);
      }
      if (!pts.every((p, i) => Number.isFinite(p[1]) && dryMark(p) && (!i || sandPaths.clear(pts[i - 1], p)))) continue;
      const end = pts.pop();
      if (!roomAt(end[0], end[1], w)) continue;
      return { spot: looseSpot(w, end[0], end[1]), via: [...showDetour([w.x, w.y], pts[0], sandPaths), ...pts], speed: rnd(0.42, 0.56) };
    }
    return null;
  }
  // a wander over the open sand
  function amble(w) {
    for (let k = 0; k < 14; k++) {
      const a = Math.random() * Math.PI * 2, r = rnd(220, 600), x = w.x + Math.cos(a) * r, y = w.y + Math.sin(a) * r * 0.6;
      if (y > 1850 && roomAt(x, y, w)) return { spot: looseSpot(w, x, y), speed: rnd(0.48, 0.64) };
    }
    return null;
  }
  // over to somebody standing about: beside them, and they turn to each other
  function visit(w) {
    let best = null, score = Infinity;
    for (const o of C.walkers.values()) {
      if (o === w || !free(o) || !o.beach?.there || !o.atMark || o.jan || o.beach.show || o.beach.wet || picks.held(o.beach) || !['open', 'bonfire'].includes(o.beach.spot?.kind)) continue;
      const d = Math.hypot(o.x - w.x, o.y - w.y); if (d < 90 || d > 900) continue;
      const v = d * rnd(0.6, 1.4) + (Date.now() - o.last < 60_000 ? 0 : 200);   // rather someone who is chatting
      if (v < score) { score = v; best = o; }
    }
    if (!best) return null;
    const side = Math.sign(w.x - best.x) || 1;
    for (const sg of [side, -side]) for (const [dx, dy] of [[60, 6], [57, -18], [62, 24]]) {
      const x = best.x + sg * dx, y = best.y + dy;
      if (roomAt(x, y, w)) return { spot: looseSpot(w, x, y, { visit: best }), speed: rnd(0.65, 0.85) };
    }
    return null;
  }
  function meet(w, o, t) {
    if (C.walkers.get(o.key) !== o || !o.beach?.there || Math.hypot(o.x - w.x, o.y - w.y) > 120) return;
    face(w, o.x - w.x);
    if (o.beach.spot?.kind === 'open' && o.atMark) { face(o, w.x - o.x); if (Number.isFinite(o.beach.until)) o.beach.until = Math.max(o.beach.until, t + rnd(6, 12) * 1000); }
    w.beach.until = t + rnd(11, 24) * 1000;
  }
  const inGame = (kind) => { let n = 0; for (const w of spotsTaken.values()) if (w.beach?.spot?.kind === kind) n++; return n; };
  // a free place in a game: opposite a lone player first (the two sides look at each other)
  function gamePlace(w, kind, facing) {
    const open = P.s.spots.filter((s) => s.kind === kind && parkable(w, s) && spotAvailable(String(s.i), s.x, s.y, null, w));
    const s = open.find((o) => o.facing === facing) || open[0];
    if (!s) return null;
    spotsTaken.set(String(s.i), w);
    return { ...s, key: String(s.i) };
  }
  // players leave one at a time and only when the game goes on without them: with two left somebody comes in first
  function leaveGame(w, t) {
    const b = w.beach, kind = b.spot.kind;
    if (ball?.fly?.to === w || disc?.fly?.to === w || disc?.fly?.from === w || disc?.hold?.w === w) { b.until = t + 300; return false; }
    let mates = 0; for (const o of C.walkers.values()) if (o !== w && o.beach?.there && o.beach.spot?.kind === kind) mates++;
    if (mates !== 1) return true;   // (alone there is no game to keep)
    if (inGame(kind) < 3) {
      let sub = null, near = Infinity;
      for (const o of C.walkers.values()) {
        if (o === w || !canCast(o) || !o.beach.there || !o.atMark || picks.held(o.beach) || C.isDancer(o) || !['open', 'bonfire'].includes(o.beach.spot?.kind)) continue;
        const d = Math.hypot(o.x - w.x, o.y - w.y); if (d < near) { near = d; sub = o; }
      }
      const s = sub && gamePlace(sub, kind, b.spot.facing);
      if (s) { release(sub.beach.spot.key, sub); setOff(sub, s, 1); }
    }
    b.asked = (b.asked || 0) + 1; b.until = t + rnd(8, 14) * 1000;
    return b.asked > 5;   // nobody else to play
  }
  function moveOn(w, t) {
    const b = w.beach, from = b.spot;
    // a show on the sand: most of the others stay where they are
    if ((C.events.running || limboLane || partyMarks) && Math.random() < 0.7) { b.until = t + rnd(6, 14) * 1000; return; }
    if (GAMES.includes(from.kind) && !leaveGame(w, t)) return;
    let to = null;
    if (!C.isDancer(w) && !limboLane && !partyMarks) {
      const r = Math.random();
      if (r < 0.32) to = shoreWalk(w);
      else if (r < 0.5) to = amble(w);
      else if (r < 0.62) to = visit(w);
      else if (r < 0.74 && !GAMES.includes(from.kind)) {
        const kind = GAMES[Math.random() < 0.6 ? 0 : 1], n = inGame(kind);
        if (n < 3) { const mate = [...spotsTaken.values()].find((o) => o.beach?.spot?.kind === kind), s = gamePlace(w, kind, mate?.beach.spot.facing === 'right' ? 'left' : 'right'); if (s) to = { spot: s, speed: 0.85 }; }
      }
    }
    to ||= { spot: pickSpot(w, from.key), speed: rnd(0.55, 0.78) };   // (0.55 = the club's own walking pace)
    release(from.key, w);
    setOff(w, to.spot, to.speed, to.via);
  }
  // a wader makes room (30 Dec 2026, the spot of a /die): some steps along the shallows, still in the water, and stays there
  function wadeAside(w, x) {
    const from = w.beach?.spot; if (!from || !(w.wade > 0) || w.jan) return;
    const side = Math.sign(w.x - x) || (Math.random() < 0.5 ? -1 : 1);
    const near = (p, x1, y1) => p && Math.hypot(p.x - x1, p.y - y1) < 34;   // (someone stands there, or is on the way there)
    for (const d of [84, 112, 140, 170, 200]) for (const sg of [side, -side]) {
      const nx = x + sg * d, ny = toShallows(nx, w.y);
      if (nx < 215 || nx > 1705 || !isWater(nx, ny) || C.noGoAt(nx, ny, w) || B.sup?.reserved(nx, ny)) continue;
      if ([...C.walkers.values()].some((o) => o !== w && (near(o, nx, ny) || near(o.beach?.spot, nx, ny)))) continue;
      release(from.key, w);
      setOff(w, looseSpot(w, nx, ny, { kind: 'wading' }), 1.1);
      return;
    }
  }
  function walkToSpot(w, spot, speed, via = []) {
    const from = via.at(-1) || [w.x, w.y];
    if ((spot.kind === 'dance' || limboLane) && inSand(...from)) stageWalk(w, [spot.x, spot.y], speed, via);
    else if (inSand(...from)) stageWalk(w, [spot.x, spot.y], speed, via, sandPaths);
    else walkTo(w, spot.x, spot.y, speed, via);
  }

  // The beach already scripts each chatter. A show temporarily owns that same walker,
  // with no regular spot reserved, until the regular beach activity takes over again.
  const onSand = (w) => !!w.beach && !w.beach.back && !w.beach.gone && !w.leaving && inSand(w.x, w.y);
  const canCast = (w) => onSand(w) && free(w) && !w.beach.show && !w.beach.paddling && !w.jan && !w.couple && !w.performer; // R2
  // The park pack gives each post, stair and the volleyball net its own convex
  // footprint. A crowd coming from all sides needs to pass around those as well
  // as the two large obstacles in the ordinary beach routes.
  let showPaths, sandPaths;   // sandPaths: the everyday walks (30 Dec 2026), also round the games and the towels
  function buildShowPaths(extra = [], dry = false) {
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
      !(dry && isWater(p[0], p[1] + 12)) && obstacles.every(({ poly }) => !inPoly(...p, poly)));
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
  function stageWalk(w, to, speed = 1, via = [], calm = showPaths) {
    const from = via.at(-1) || [w.x, w.y];
    w.atMark = false; w.pause = 0; w.slow = speed;
    const paths = limboLane && w !== limboLane.w ? limboLane.paths : calm;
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
    const available = former && parkable(w,former) && former.kind !== 'dance' && spotAvailable(former.key, former.x, former.y);
    const spot = dance || (available ? former : (w.jan && rakeSpot(w)) || pickSpot(w));
    spotsTaken.set(spot.key, w);
    const route = accessRoute(w.lane ?? 0,w.riding);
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
      if (!b || b.show || b.paddling || b.back || w.couple || lane.checked.get(w) === w.path || !inSand(w.x, w.y)) continue; // R2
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
    candidates: () => [...C.walkers.values()].filter(canCast), onSand,
    hold: holdForShow, release: releaseFromShow, point: showPoint, center: showCenter,
    move: stageWalk, aside: wadeAside, beginLimbo, limboReady, endLimbo,
    beginParty: (marks) => { partyMarks = marks; },
    endParty: () => { partyMarks = null; },
    entry: () => P.s.route.slice(-4),
    tower: () => P.s.lifeguard || [1128, 2007],
  };
  // send one chatter down to the beach: out of the club by its own routes, then the crossing (from where they are if
  // already outside); instant = straight onto their spot (a page reloaded at the beach)
  function toBeach(w, instant = false) {
    if (w.queued) w.queued = false;
    const old = w.beach?.spot?.key;
    if (old != null) release(old, w);
    const spot = w.jan ? (rakeSpot(w) || pickSpot(w)) : pickSpot(w);
    w.lane = w.lane ?? rnd(-1, 1);
    if (instant) {
      C.cast(w, [w.x, w.y]); w.path = []; w.x = w.tx = spot.x; w.y = w.ty = spot.y;
      w.beach = { spot, there: false }; w.atMark = true; w.pause = 9999;
      if (spot.kind === 'wading') w.pose = wadePose(w, 1);
      arrive(w); return;
    }
    const route = tripRoute(w.lane,w.riding);
    let via;
    if (inClub(w)) {
      // R3: the club grid routes people already on the sidewalk to the same turn.
      const start = C.inClubFloor(w.x, w.y) ? 0 : 4;
      C.cast(w, route[start]);
      via = [...w.path, ...route.slice(start)];
    } else {
      C.cast(w, [w.x, w.y]);
      via = route.slice(routeSegment(w, route) + 1);
    }
    walkToSpot(w, spot, TRIP, via);
    w.beach = { spot, there: false };
    w.pose = spot.kind === 'wading' ? wadePose(w) : null;
  }
  // Finish the board trip or the timber ladder in either direction.
  // The existing route takes the walker to dry sand or the upper landing.
  B.waitForChair = w => !!w.beach && (w.beach.paddling ||
    (!w.beach.there && w.y > 1508 && w.y < 1846 && w.x > 750 && w.x < 955));
  B.mountChair = w => {
    const b=w.beach;
    if (!b || b.gone || b.show) return;
    if (b.back) { toClub(w); return; }
    if (!b.there && w.y < 1782) { toBeach(w); return; }
    if (!b.spot || parkable(w,b.spot)) return;
    if (isWater(w.x,w.y+18)) w.y = Math.min(w.y, shoreAt(w.x)-35);
    release(b.spot.key,w);
    setOff(w,pickSpot(w,b.spot.key),1);
  };
  // someone who comes into chat while the stream is at the beach: onto the sand at once (owner, 8 Dec 2026), not out
  // of the club and down the park
  function arriveDirect(w) {
    if (w.queued) w.queued = false;
    const e = beachEntry(w), spot = w.jan ? (rakeSpot(w) || pickSpot(w)) : pickSpot(w);
    C.cast(w, e.at);
    w.x = e.at[0]; w.y = e.at[1];
    setOff(w, spot, 1, e.via);
  }
  // full beach: the quietest walks off the nearer end of the beach and is gone there (instead of fading on the spot)
  function walkOff(w) {
    if (w.beach?.spot) release(w.beach.spot.key, w);
    const x = w.x < 960 ? -40 : 1960, wet = isWater(w.x, w.y);
    w.beach = { gone: true }; w.zy = undefined;
    if (w.wade && !w.jan) w.pose = wadePose(w, w.wade / WADE); else { unwade(w); w.pose = null; }   // (out of the water first, not on top of it)
    walkTo(w, x, clamp(w.y, 1960, Math.min(2330, shoreAt(x) - 30)), 1.15, wet ? [[w.x, shoreAt(w.x) - 30]] : []);   // (not off through the surf)
  }
  // Club removals detach the element and delete its map entry in the same turn.
  // Moving an actor between the people and ending layers keeps the entry intact.
  // 3D: the crowd's removeWalker calls B.forgetWalker (no elements to watch)
  const removedActors = { observe() {} };
  function forgetWalker(w) {
    lowerName(w);
    if (w.beach?.spot) release(w.beach.spot.key, w);
    w.beach = null; w.upAt = 0; w.departAt = null;
    wanted.delete(w);
    if (ball?.fly?.to === w) ball.fly = null;
    if (couple?.who.includes(w)) couple.who = couple.who.filter((actor) => actor !== w);
    w.couple = null; w.headOn = null; w.over = null;
  }
  B.forgetWalker = forgetWalker;
  function remove(w) {
    forgetWalker(w);
    C.removeWalker(w);   // 3D: off the end of the beach, out of sight
  }
  function toClub(w) {
    if (!w.beach) return;
    if (w.beach.gone) { finishExit(w); return; }
    if (w.beach.spot) release(w.beach.spot.key, w);
    unwade(w); w.zy = undefined;
    w.pose = null; w.atMark = false; w.pause = 0;
    if (C.inClubFloor(w.x, w.y)) { w.beach = null; w.slow = 1; w.path = []; w.tx = w.x; w.ty = w.y; C.release(w); return; }   // never left
    const lane = w.lane ??= rnd(-1, 1), route = tripRoute(lane,w.riding);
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
    return new Set([...C.walkers.values()].filter((w) => w.jan && !w.leaving && C.walkers.get(w.key) === w).sort((a, b) => (!!b.l5spill - !!a.l5spill) || (!!b.beach?.l3jan - !!a.beach?.l3jan) || b.last - a.last).slice(0, n)); // L2: finish cleanup first
  }
  let janCheck = 0, wanted = new Set();
  function refreshDance(w) {
    const b = w.beach, spot = b.spot;
    if (!spot || !onSand(w) || !['toBeach', 'beach'].includes(B.mode)) return false;
    if (atParty(spot.x, spot.y) || (spot.kind === 'dance' && (!danceOpen() || !wantsDance(w) ||
        !!spot.ring !== !!ringOn()))) { // U1
      release(spot.key, w);
      setOff(w, (w.jan && rakeSpot(w)) || pickSpot(w, spot.key), w.jan ? 0.8 : 1);
      return true;
    }
    if (spot.kind === 'dance') {
      if (spot.ring || !b.there || b.danceEmote === w.emote.name) return false;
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
    const sunset = B.ending?.active;
    let onSand = 0;
    if (sunset) for (const w of C.walkers.values()) if (w.beach) onSand++;
    if (goingDown && t > janCheck) { janCheck = t + 1000; wanted = wantedJannies(); }
    for (const w of C.walkers.values()) {
      if (C.walkers.get(w.key) !== w) continue;
      if (w.upAt && t >= w.upAt) { w.upAt = 0; if (!goingDown) toClub(w); }
      if (goingDown && !w.beach && !w.couple) {
        if (!free(w)) continue;
        if (w.jan && !wanted.has(w)) continue;   // over the beach's janny number: stays in the club
        if (sunset) {
          if (onSand < C.MAX + 2) { toBeach(w, true); onSand++; }
          continue;
        }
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
      if (!b || b.show || b.paddling || w.couple) continue;   // R2: riders, shows and the ending's couple walk their own paths (21 Dec 2026: the rest go on through the live Sunset)
      if (b.gone) { if (w.atMark) { finishExit(w); } continue; }
      if (!picks.held(b) && refreshDance(w)) continue; // Q5A
      if (b.spot && !b.there && w.atMark) arrive(w, t);
      if (b.back && w.atMark) { w.beach = null; w.slow = 1; C.release(w); continue; }   // back in the club: the club takes over
      if (!landed || playing || !b.there || picks.held(b)) continue; // Q5A
      // (8 Dec 2026 test: a chatter stood in the club for minutes while holding a wading spot on the beach; a club
      // routine had moved them) whoever is "on the beach" but in the club walks down again
      if (inClub(w) && !w.script && !w.performer && !w.couple) { toBeach(w); continue; }
      if (b.wet && t > b.wander && w.atMark && t < b.until) {
        b.wander = t + rnd(...WADE_ON) * 1000;
        const p = wadeStep(w);
        if (p) { b.spot.x = p[0]; b.spot.y = p[1]; w.atMark = false; w.pause = 0; w.slow = 0.6; w.path = []; w.tx = p[0]; w.ty = p[1]; }
      }
      // a janny the beach doesn't need now: off the end of the beach, then back in the club (out of sight)
      if (w.jan && !wanted.has(w)) { walkOff(w); w.beach = { gone: true, jan: true }; continue; }
      // (owner, 30 Dec 2026) they just said something: now and then over to somebody, as in the club
      if (w.last !== b.heard) {
        b.heard = w.last;
        if (t > moveAt && !w.jan && w.atMark && !C.events.running && !limboLane && !partyMarks && !C.isDancer(w) && !['dance', ...GAMES].includes(b.spot.kind) && Math.random() < 0.3) {
          const v = visit(w);
          if (v) { moveAt = t + rnd(200, 450); release(b.spot.key, w); setOff(w, v.spot, v.speed); continue; }
        }
      }
      if (t > b.until && b.spot.kind !== 'dance') {
        if (w.jan) { const s = rakeSpot(w); if (s) { release(b.spot.key, w); setOff(w, s, 0.8); } else b.until = t + 5000; }
        else if (t > moveAt && w.atMark) { moveAt = t + rnd(200, 450); moveOn(w, t); }   // one at a time: no wave of walkers, no pile of routes in one frame
      }
    }
    // a janny who walked off: back in the club, where the club's own janny rounds take over
    // (only while more are here than the limit, not counting those already walking off: one at a time)
    if (landed && !playing && !sunset && C.walkers.size > C.MAX + 2) {
      let off = 0, quiet = null;
      for (const w of C.walkers.values()) {
        if (w.beach?.gone) off++;
        if (w.beach?.there && !w.jan && !w.couple && !C.tierOf?.(w) && (!quiet || w.last < quiet.last)) quiet = w;
      }
      if (quiet && C.walkers.size - off > C.MAX + 2) walkOff(quiet);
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
  const safeBeachEmote = n => !/^(nathanWeeWoo|SPY)$/.test(n) && !/gun|blicky|knife|nuke|bomb|shoot|pistol|mop|peng|pingu/i.test(n);
  function makeLifeguard() {
    dropLifeguard();
    const a = P.s.lifeguard; if (!a) return;
    const names = [...(C.SB.emotes?.names || [])].filter(n => safeBeachEmote(n) && !C.rides(n));
    if (!names.length) return;
    const name = names[Math.floor(Math.random() * names.length)];
    const h = Math.round((P.s.lifeguardH || B.ph * C.K) * C.SIZE);
    const d = document.createElement('div');
    d.className = 'beach-lifeguard';
    d.dataset.m3dFeet = '1';   // 3D (M45, 3d-mirror.js): stands at its feet on the deck (its z-index only sorts it on the page)
    // R3: the lookout and binoculars clear the side rail (owner, 12 Dec 2026); the front bar stays in front of their feet
    // (owner, 13 Dec 2026): between the split rail's two lines (splitTowerRail)
    const cabin = P.assets.find((x) => /tower-cabin/.test(x.id)), rail = P.assets.find((x) => /tower-rail/.test(x.id));
    const zy = rail ? rail.base_y - 1 : (cabin?.base_y ?? a[1] + 43) + 1;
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
  // B4: small cuts and a sunlit lip, in native plate pixels. A stamp
  // stays at push-off as the hitter jumps. The plate already redraws at 24 Hz.
  const scuffs = q.get('b4') === '0' ? null : Array.from({length:6}, () => ({t:-Infinity, x:0, y:0, dir:1}));
  let nextScuff = 0;
  function drawScuffs(t) {
    for (let i = 0; i < scuffs.length; i++) {
      const m = scuffs[i], age = (t - m.t) / 870;
      if (age < 0 || age >= 1) continue;
      const d = m.dir, x = m.x + d * 14, y = m.y;
      ctx.globalAlpha = .8 * (1 - band(.16, 1, age));
      ctx.fillStyle = '#8d484c';
      ctx.fillRect(x, y, d * 11, 1);
      ctx.fillRect(x + d * 4, y - 1, d * 9, 1);
      ctx.fillRect(x + d * 3, y + 2, d * 6, 1);
      ctx.fillStyle = '#ffcb8d';
      ctx.fillRect(x + d * 6, y + 1, d * 6, 1);
      ctx.fillRect(x + d * 11, y, d * 3, 1);
      ctx.fillRect(x + d * 13, y - 2, d * 2, 1);
      const hop = Math.min(1, age * 3), lift = Math.round(14 * hop * (1 - hop));
      ctx.fillRect(x + d * (12 + Math.round(6 * hop)), y - 1 - lift, d, 1);
      ctx.fillRect(x + d * (10 + Math.round(5 * hop)), y + 2 - lift, d * 2, 1);
    }
    ctx.globalAlpha = 1;
  }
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
      if (scuffs && !from.riding) {
        const m = scuffs[nextScuff];
        nextScuff = (nextScuff + 1) % scuffs.length;
        m.t = t; m.dir = to.x > from.x ? -1 : 1;
        m.x = Math.round(from.x / 2); m.y = Math.round((from.y - CLUB_H) / 2);
        // A same-side return from the near post kicks sand toward the net.
        if (from.beach.spot.key === 'court-3' && m.dir < 0) m.y -= 5;
      }
      face(from, to.x - from.x);
      gx = from.x; gy = from.y; hgt = 46; spin = true;
    } else {
      ball.fly = null; [gx, gy] = ball.rest;
    }
    if (!ending) { ball.pos = { x: gx, y: gy, h: hgt }; ball.lastT = t; }
    if (C.reactions.dodge) C.reactions.ball(ball.fly, gx, gy, hgt, t, picks); // L1: the actual descent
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
    const loading = B.mode === 'ending' && !B.ending?.active && video?.style.display !== 'block';
    const show = B.mode === 'beach' || B.mode === 'toBeach' || B.mode === 'toClub' || loading || over || !!B.ending?.active;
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
  const discOver = () => !!(disc && live && (video || B.ending) && overlay && (B.mode === 'ending' || B.mode === 'ended') && anchors?.frames?.[0]?.['frisbee-a']);

  // ---------- modes ----------
  function show(on) {
    if (boxArt) { boxArt.el.style.display = on ? 'block' : 'none'; boxArt.el.sp.visible = on; }
  }
  let gen = 0;   // each command starts a new generation; a slower step of an older one (the ending's fade) stops itself
  let turn = null;
  // R3: estimate when four out of five walkers will clear the gate. Use the
  // scripted walk speed from 3d-crowd and each actual start delay, once per trip.
  let returnMs = SCROLL_MS;
  function gateETA(w) {
    const route = tripRoute(w.lane ??= rnd(-1, 1),w.riding);
    let ms = w.upAt - t0, x = w.x, y = w.y;
    for (let i = routeSegment(w, route); i >= 0; i--) {
      const [px, py] = route[i];
      ms += 1000 * Math.hypot(px - x, py - y) / (C.walkSpeed(y, true) * TRIP);
      x = px; y = py;
    }
    return ms;
  }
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
      const arrivals = [];
      for (const w of C.walkers.values()) {
        w.departAt = null;
        if (w.beach?.gone) toClub(w);
        else if (w.beach && !w.beach.back && !w.beach.paddling) { // R2: riders land first
          w.upAt = t0 + rnd(0, 6000);
          if (!w.jan && !w.leaving && !inClub(w)) arrivals.push(gateETA(w));
        }
      }
      arrivals.sort((a, b) => a - b);
      // Allow a second for sand detours and stepping through the waypoints.
      returnMs = clamp((arrivals[Math.ceil(arrivals.length * 0.8) - 1] || 0) + 1000, SCROLL_MS, 40_000); // R3: bound slow walks
      if (turn && arrivals.length) turn.duration = Math.max(turn.duration, returnMs);
      note('back to the club');
    } else if (mode === 'ending') {
      if (B.ending?.reversing) { B.ending.play(1); return; }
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
  const beachCrowd = () => [...C.walkers.values()].filter((w) => onSand(w) && free(w) && !w.performer); // Q5A
  function clearBeachShot() {
    C.endFollow(); C.director.spot = null; C.director.wantNext = false; C.director.turnAt = 0;
    nextArrivals = null; beachShot = null; endingLanding = null;
  }
  function busiest(list) {
    let best = [];
    for (const w of list) {
      const near = list.filter((v) => Math.hypot(v.x - w.x, (v.y - w.y) * 1.4) <= 165);
      if (near.length > best.length) best = near;
    }
    return best;
  }
  function busyGroup(list) {
    const best = busiest(list);
    return best.length ? [best.reduce((n, w) => n + w.x, 0) / best.length,
      best.reduce((n, w) => n + w.y, 0) / best.length] : showCenter('sand');
  }
  // how close a view may go and still hold w x h stage px near the picture's middle (his small window shows about 1000 x 700)
  const fitZoom = (w, h) => clamp(Math.min(C.director.zoom, 1100 / w, 800 / h), 1.3, Math.max(3, C.director.zoom));
  // the dancing rule at the beach (stepDanceZoom, 3d-crowd.js): who dances on the marks round the bonfire or by the boombox
  // right now, and the view that holds them all
  const dancers = { name: 'bonfire dance circle', key: 'dance', n: 0, x: 0, y: 0, z: 1 };
  B.dancing = () => {
    let n = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const w of C.walkers.values()) {
      if (!w.beach?.there || w.beach.spot?.kind !== 'dance' || !free(w) || !C.isDancer(w)) continue;
      n++; x0 = Math.min(x0, w.x); x1 = Math.max(x1, w.x); y0 = Math.min(y0, w.y); y1 = Math.max(y1, w.y);
    }
    dancers.n = n;
    if (n) { dancers.x = (x0 + x1) / 2; dancers.y = (y0 + y1) / 2 - 36; dancers.z = fitZoom(x1 - x0 + 130, y1 - y0 + 150); }
    return dancers;
  };
  // (owner, 30 Dec 2026: "the director should focus on things beach related when there, like the volleyball match, the
  // people paddling around") what is going on right now, weighted by how much; nobody there = not in the list. `live`
  // returns where a moving subject is now (null = gone, the shot ends), read every frame while the camera is on it.
  const livePt = [0, 0];
  const at2 = (x, y) => { livePt[0] = x; livePt[1] = y; return livePt; };
  function beachThings(crowd) {
    const out = [], add = (name, w, x, y, z, live) => out.push({ name, w, x, y, z, live });
    const at = (kind) => crowd.filter((w) => w.beach.there && w.beach.spot?.kind === kind);
    const mid = (l, k) => l.reduce((n, w) => n + w[k], 0) / l.length, wide = (l, k) => Math.max(...l.map((w) => w[k])) - Math.min(...l.map((w) => w[k]));
    const court = at('court'), throwers = at('frisbee');
    // the ball pulls the view a little to its side
    if (court.length > 1 && ball?.fly) {
      const x = mid(court, 'x'), y = mid(court, 'y') - 55;
      add('volleyball match', 4 + court.length, x, y, fitZoom(wide(court, 'x') + 150, wide(court, 'y') + 190), () => (ball.fly && ball.pos ? at2(x + (ball.pos.x - x) * 0.25, y) : null));
    }
    if (throwers.length > 1 && (disc?.fly || disc?.hold)) {
      const x = mid(throwers, 'x'), y = mid(throwers, 'y') - 40;
      add('frisbee', 1 + throwers.length, x, y, fitZoom(wide(throwers, 'x') + 150, wide(throwers, 'y') + 160), () => (disc.fly || disc.hold ? at2(x + ((disc.pos?.x ?? x) - x) * 0.2, y) : null));
    }
    const rider = B.sup?.lead?.();
    if (rider) add('paddleboards', 6, rider.x, rider.y - 45, fitZoom(260, 200), () => (B.sup.riding(rider) ? at2(rider.x, rider.y - 45) : null));
    const px = window.BeachLife?.paddlerX?.();
    if (px != null) add('paddleboarder', 1.5, px, 2520, fitZoom(260, 200), () => { const x = window.BeachLife.paddlerX(); return x == null ? null : at2(x, 2520); });
    const cart = B.l5?.cartAt?.();
    if (cart) add('coconut cart', 3, cart[0] + 10, cart[1] - 42, fitZoom(330, 220), () => { const p = B.l5.cartAt(); return p && at2(p[0] + 10, p[1] - 42); });
    const fire = at('bonfire').length + at('dance').length;
    if (fire > 1) add('bonfire', 1 + Math.min(4, fire * 0.4), FIRE[0], FIRE[1] - 45, fitZoom(420, 260));
    if (lifeguard) { const p = B.show.tower(); add('lifeguard tower', 1, p[0], p[1] - 42, fitZoom(260, 200)); }
    const wet = crowd.filter((w) => w.beach.wet), group = busiest(crowd), bathers = busiest(wet);
    if (group.length > 2) add('busiest beach group', 1 + Math.min(3, group.length * 0.4), mid(group, 'x'), mid(group, 'y') - 42, fitZoom(Math.min(330, wide(group, 'x')) + 120, wide(group, 'y') + 150));
    if (bathers.length > 1) add('people in the water', 1 + Math.min(3, bathers.length * 0.5), mid(bathers, 'x'), mid(bathers, 'y') - 42, fitZoom(Math.min(330, wide(bathers, 'x')) + 120, wide(bathers, 'y') + 150));
    return out;
  }
  let lastThing = '';
  function peekThing(crowd) {   // the director's own turn: one of them, not the last one again
    const all = beachThings(crowd), list = all.length > 1 ? all.filter((o) => o.name !== lastThing) : all;
    if (!list.length) return '';
    let r = Math.random() * list.reduce((n, o) => n + o.w, 0);
    const p = list.find((o) => (r -= o.w) <= 0) || list[0];
    lastThing = p.name;
    C.endFollow(); C.director.turnAt = 0;
    C.director.spot = { ...p, until: performance.now() + (p.live ? 12_000 : 7000) };
    return p.name;
  }
  // a spot with a moving subject: ahead of it by what the camera's own smoothing (s.T seconds) would lag behind
  function trackSpot(s, t, dt) {
    const p = s.live();
    if (!p) { if (!s.lost) { s.lost = true; s.until = Math.min(s.until, t + 1200); } return; }
    if (s.px != null && dt > 0) { s.vx = s.vx * 0.92 + clamp((p[0] - s.px) / dt, -160, 160) * 0.08; s.vy = s.vy * 0.92 + clamp((p[1] - s.py) / dt, -160, 160) * 0.08; }
    else { s.T ??= 1.1; s.vx ??= 0; s.vy ??= 0; }
    s.px = p[0]; s.py = p[1];
    s.x = p[0] + s.vx * s.T; s.y = p[1] + s.vy * s.T;
  }
  function peekBeach(name, crowd, hold) {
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
    // Z1 (owner, 21 Dec 2026): with the director off a panel zoom-in holds until pressed again; the busiest group is re-aimed
    const re = () => { const p = pick === 'talk' || (pick !== 'dance' && pick !== 'dj' && pick !== 'bar') ? busyGroup(beachCrowd()) : at; return { x: p[0], y: p[1] - 42, z: C.director.zoom }; };
    C.director.spot = { name: label, key: pick, hold: !!hold, re, x: at[0], y: at[1] - 42, z: C.director.zoom, until: hold ? Infinity : performance.now() + 7000 };
    return label;
  }
  // The page owns the director's settings, interval, choice of turn and of chatter (pickChatter, 3d-crowd.js); here are the
  // beach's things to look at, and the arrivals: whoever reaches the sand from now on.
  B.autoCamera = (cmd) => {
    const crowd = beachCrowd();
    if (cmd === 'peek') return peekThing(crowd);
    if (cmd === 'next' && !C.director.wantNext) nextArrivals = new WeakSet(crowd);   // (the panel's own wait keeps its list)
  };
  function beachCameraCommand(m) {
    const d = C.director, crowd = beachCrowd();
    C.events.interrupt('panel ' + m.cmd);
    if (m.cmd === 'next') {
      if (d.spot?.hold) d.spot = null; if (d.follow?.hold) C.endFollow();   // Z4: a held view gives way
      d.wantNext = true; d.wantAt = performance.now(); nextArrivals = new WeakSet(crowd);
      note('next: waiting for the next beach arrival');
    } else if (m.cmd === 'wide') {
      d.wantNext = false; nextArrivals = null; C.endFollow(); d.spot = null;
      d.turnAt = 0; d.next = performance.now() + d.every * 1000 * rnd(0.85, 1.2);
      B.l5?.yachtWide?.();   // (the wide view stays while the yacht sails by)
      note('wide: beach landing view');
    } else if (m.cmd === 'peek') {
      d.wantNext = false; nextArrivals = null;
      if (!d.on && d.spot?.hold && d.spot.key === m.spot) { d.spot = null; note('peek: back to the beach view'); }
      else { const label = peekBeach(m.spot, crowd, !d.on); note('peek: ' + label + (d.on ? ' (a short look, the director is on)' : ' (holding until you press it again)')); }
    } else {
      const w = m.cmd === 'follow' ? crowd.find((v) => v.nick.toLowerCase() === String(m.nick).toLowerCase()) :
        crowd[Math.floor(Math.random() * crowd.length)];
      if (w) { nextArrivals = null; C.startFollow(w, undefined, !d.on, m.cmd === 'follow' ? 'picked' : 'random'); note(m.cmd + ': following ' + w.nick + ' at the beach' + (d.on ? '' : ' (holding: the director is off)')); }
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
        C.startFollow(w, undefined, manual && !d.on, 'arrival'); nextArrivals = null; d.last = w.key;
        if (manual) note('next: following ' + w.nick + ' at the beach');
      }
    }
    if (d.follow && (!onSand(d.follow.w) || C.walkers.get(d.follow.w.key) !== d.follow.w ||
        (!d.follow.hold && t - d.follow.since > (d.follow.max || followSeconds * 1000)))) C.endFollow();
    if (d.spot?.live) trackSpot(d.spot, t, dt);
    const L = landingCam(), f = d.follow, near = f ? 0.75 : d.spot?.live ? d.spot.T ?? 1.1 : 1.4;
    const target = (d.spot?.hold && d.spot) || (!f?.hold && C.events.camera) || (f && { x: f.w.x, y: f.w.y - C.emHOf(f.w) * C.scaleAt(f.w) * 0.6 - (f.up || 0) / (f.z || d.zoom), z: f.z || d.zoom }) || d.spot || L;
    if (!beachShot) beachShot = { ...L, vx: 0, vy: 0, vz: 0 };
    const s = beachShot, z = clamp(target.z, 1, Math.max(3, d.zoom)), h = P.m.stage?.[1] || 2688;
    const bounded = (x, y, zoom) => [clamp(x, 960 / zoom, 1920 - 960 / zoom), clamp(y, 540 / zoom, h - 540 / zoom)];
    const [x, y] = bounded(target.x, target.y, z);
    [s.z, s.vz] = C.damp(s.z, s.vz, z, 1.5, dt);
    [s.x, s.vx] = C.damp(s.x, s.vx, x, near, dt);
    [s.y, s.vy] = C.damp(s.y, s.vy, y, near, dt);
    [s.x, s.y] = bounded(s.x, s.y, s.z);
  }
  B.canFollow = (w) => onSand(w) && free(w);   // (the gifter's close-up, 3d-crowd.js)
  B.onCmd = (m) => {
    // while a private add-on holds the room (B.still) a trip waits until the room is back (B.step)
    if (B.held && (['beach', 'club', 'ending'].includes(m.cmd) || (m.cmd === 'sunsetBack' && B.later?.cmd === 'ending'))) {
      B.later = m.cmd === 'club' ? null : { cmd: m.cmd === 'sunsetBack' ? 'beach' : m.cmd, at: performance.now() };
      note(m.cmd + (B.later ? ': waits until the add-on is done' : ': already in the club'));
      return true;
    }
    // U2: a second click during the return must not reset the clock.
    if (m.cmd === 'sunsetBack') {
      if (B.mode !== 'ending' && B.mode !== 'ended' && pending !== 'ending') {
        note('sunsetBack: Sunset is not playing');
        return true;
      }
      pending = null;
      if (B.ending?.active) {
        if (!B.ending.reversing) B.ending.play(-1);
        note('sunsetBack: reversing Sunset');
      } else {
        // Also cancels a queued Sunset, a loading scene or the movie fallback.
        go('beach');
        note('sunsetBack: returning to the beach');
      }
      remember('beach');
      return true;
    }
    if (m.cmd === 'beach' || m.cmd === 'club' || m.cmd === 'ending') { if (m.cmd !== 'ending') pending = null; go(m.cmd); remember(m.cmd === 'club' ? 'club' : 'beach'); return true; }   // (the ending is at the beach too: a reload during it stays there)
    if (B.active && (CAMERA_COMMANDS.includes(m.cmd) || m.cmd === 'runEvent' || m.cmd === 'reeducate')) {
      if (B.mode !== 'beach') { note(m.cmd + ': unavailable during ' + B.mode); return true; }
      if (m.cmd === 'runEvent' || m.cmd === 'reeducate') return false;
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
    gen++; pending = null; turn = null; B.later = null;
    if (!C) { remember('club'); return was; }   // (the club isn't up yet: drop a waiting trip and remember the club, so recall() at build() doesn't go back to the beach; review of M48b)
    B.sup?.clear(); // R2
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
    // (3D: the sun is B.sun, read by the page each frame)
    remember('club');
    note(`restart: in the club at once (was ${was}${back ? `, ${back} chatter${back === 1 ? '' : 's'} back in from outside` : ''})`);
    return was;
  };
  // the camera while the beach owns it (null = the club's own camera)
  const landingCam = () => ({ x: (landing[0] + landing[2]) / 2, y: (landing[1] + landing[3]) / 2, z: 1920 / (landing[2] - landing[0]) });
  // U2: build the two legs from the actual departure and landing. Quintic
  // easing brings velocity and acceleration to zero on both sides of the stop.
  function downCam(now, L) {
    const a = camFrom, t = now - t0 - CAM_HOLD_MS;
    const split = clamp((STATUE[1] - a.y) / (L.y - a.y), 0.05, 0.95);
    const arrive = SCROLL_MS * split, leave = arrive + STATUE_MS;
    const monument = { x: STATUE[0], y: STATUE[1], z: lerp(a.z, L.z, split) * STATUE_ZOOM };
    const inbound = t < arrive, from = inbound ? a : monument, to = inbound ? monument : L;
    const u = smoother(inbound ? t / arrive : (t - leave) / (SCROLL_MS - arrive));
    return { x: lerp(from.x, to.x, u), y: lerp(from.y, to.y, u), z: lerp(from.z, to.z, u),
      done: t >= SCROLL_MS + STATUE_MS };
  }
  // R3: integrate a smoothstep speed ramp at each end. Cruise between the
  // ramps, with continuous speed and acceleration and no hold on the beach.
  function returnProgress(ms) {
    const ramp = Math.min(3000, returnMs / 5);
    const rampDistance = (u) => ramp * u ** 3 * (1 - 0.5 * u);
    const t = clamp(ms, 0, returnMs), distance = returnMs - ramp;
    if (t < ramp) return rampDistance(t / ramp) / distance;
    if (t > returnMs - ramp) return 1 - rampDistance((returnMs - t) / ramp) / distance;
    return (t - ramp / 2) / distance;
  }
  B.camAt = (now) => {
    if (B.mode === 'club' || !landing) return null;
    const L = landingCam();
    if (turn && (B.mode === 'toClub' || B.mode === 'toBeach')) return turnCam(now);
    if (B.mode === 'toBeach') { const c = downCam(now, L); return { x: c.x, y: c.y, z: c.z }; }
    if (B.mode === 'toClub') {
      const e = returnProgress(now - t0), to = clubCam();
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
    if (B.later && !B.held) {   // the trip the panel asked for while an add-on held the room, from the club's wide view (a Sunset older than 2 min is the beach, as in reconcileScene)
      const l = B.later; B.later = null;
      Object.assign(C.cam, clubCam(), { vx: 0, vy: 0, vz: 0 });
      B.onCmd({ cmd: l.cmd === 'ending' && t - l.at > 120_000 ? 'beach' : l.cmd });
    }
    if (B.mode === 'club') { settleReturns(t); if (P) stepCrossing(); return; }
    const rest = B.mode === 'toBeach' && !turn ? CAM_HOLD_MS : 0;
    const f = clamp((t - t0 - rest) / (turn?.duration ?? (B.mode === 'toClub' ? returnMs : SCROLL_MS)), 0, 1);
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
    const cam = C.cam, half = 540 / cam.z;
    B.clubHidden = B.mode !== 'club' && cam.y - half > CLUB_H + 4;   // the club's room isn't on screen: it needn't draw
    B.sup?.step(t); // R2
    stepWalkers(t);
    if (limboLane) clearLimboLane();
    if (B.mode === 'beach') stepBeachCamera(t, dt);
    stepCrossing();
    stepLifeguard(t);
    stepBall(t); stepFrisbee(t);
    picks.step(t); // Q5A
    if (B.mode !== 'club') draw(t);
    if (B.mode === 'ending' || B.mode === 'ended') {
      if (B.ending?.active) {
        if (B.ending.tick(t)) { go('beach'); return; }
        B.mode = B.ending.seconds >= B.ending.duration ? 'ended' : 'ending';
        stepPair(B.ending.seconds);
        stepTitle();
        return;
      }
      stepOverlay(); stepCouple(t); stepTitle();
    }
    if (boxArt) liftNames();
  };

  // 24 Dec 2026: for a private add-on that holds the room (3d-addon.js): the club and the beach shown together. Nobody walks,
  // the add-on owns the camera and says how far the sun is down (0 night, 1 sunset); still(null) puts everything back.
  B.still = (t, sun = 0) => {
    if (!C || !cv || B.mode !== 'club') return false;
    if (t == null) { if (B.held) { B.held = false; B.active = false; B.sun = 0; B.clubHidden = false; show(false); } return true; }
    B.held = true; B.active = true; B.sun = clamp(sun, 0, 1); B.clubHidden = C.cam.y - 540 / C.cam.z > CLUB_H + 4;
    draw(t); return true;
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
    v.muted = true; v.playsInline = true; v.preload = 'metadata'; // F3: buffer on departure
    v.style.cssText = `position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:0;display:none;background:transparent;object-fit:cover`;
    v.src = src; v.dataset.z = z;
    E.canvas.before(v);   // 3D: under the 3D picture, which draws it (videoQuad) beneath the chatters
    return v;
  };
  // F3: request player metadata and the 13.9 MB anchors at pack load. Keep the
  // full movie preload on the trip (or a direct ending command), as in M24.
  let anchorsP = null, prepP = null;
  const loadAnchors = () => (anchorsP ||= fetch(ENDING + 'anchors.json', { cache: 'no-store' }).then((r) => r.json()).catch(() => { anchorsP = null; return null; }));   // (a failed load is tried again next time)
  const preparePlayers = () => (prepP ||= (async () => {
      overlay = document.createElement('div');
      removedActors.observe(overlay, { childList: true });
      overlay.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:60;display:none;pointer-events:none;overflow:hidden';
      document.getElementById('stage').append(overlay);
      if (webgl) {
        try {
          const mod = await import('./3d-ending.js');
          const props = { get boxArt() { return boxArt; }, get lifeguard() { return lifeguard; },
            get disc() { return disc; }, get ball() { return ball; } };
          const sunset = await mod.makeEnding({ ...E, props, ripSpec, ripU, rippleClock, redesign: E.q.get('statics') !== '0' });
          await sunset.compile();
          sunset.warm();
          B.ending = sunset;
          return;
        } catch (e) {
          B.ending = null;
          note('Live sunset unavailable, using movie: ' + e.message);
        }
      }
      video = mkVideo(ENDING + 'ending.mp4', 50);
      const endingAnchors = await loadAnchors();
      if (endingAnchors && !endingAnchors.grid && !endingAnchors.loop) return; // the original anchor-key pack holds the last frame
      try { const r = await fetch(ENDING + 'loop.mp4', { method: 'HEAD', cache: 'no-store' }); if (r.ok) { loopVideo = mkVideo(ENDING + 'loop.mp4', 49); loopVideo.loop = true; } } catch { /* no loop */ }
  })());
  async function prepEnding() {
    await preparePlayers();
    if (B.ending) return;
    video.preload = 'auto';
    if (loopVideo) loopVideo.preload = 'auto';
  }
  async function playEnding() {
    if (!B.ending) B.sup?.clear(); // Keep a live rider through the handoff.
    C.events.interrupt('ending');
    E.resetCamera();   // Q5B: the movie's anchors assume the landing shot without wheel zoom.
    // (21 Dec 2026, seamless Sunset) the chatter the director was following keeps their name box through the ending
    const followed = C.director.follow?.w;
    clearBeachShot();
    if (followed && B.ending) followed.sunsetName = true;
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
    const data = B.ending ? null : await loadAnchors();
    if (!active()) return;
    anchors = data;
    const failed = (error) => {
      if (!active()) return;
      note(`ending: ${error?.message || 'playback failed'}`);
      stopEnding(); B.mode = 'beach';
    };
    if (video) {
      video.onerror = () => { if (video.error) failed(video.error); };
      video.pause();
      try { video.currentTime = 0; } catch { /* not loaded yet */ }
      if (loopVideo) { loopVideo.pause(); loopVideo.style.display = 'none'; }
      // Q5B: a paused or rewound video doesn't guarantee a new video-frame callback.
      try { await primeVideo(video, active); } catch (e) { failed(e); return; }
    }
    if (!active()) return;
    if (endingLanding) {
      const remaining = endingLanding.at + endingLanding.duration - performance.now();
      if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
      if (!active()) return;
      endingLanding = null;
    }
    if (video) video.onended = async () => {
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
        await primeVideo(loopVideo, () => active('ended'));
        if (!active('ended') || loopVideo.style.display === 'none') return;
        await loopVideo.play();
        if (active('ended') && !loopVideo.error) { video.style.display = 'none'; note('ending: looping the banner shot'); }
      } catch (e) { loopFailed(e); }
    };
    if (B.ending) {
      live = true;
      overlay.style.display = 'block';
      // (owner, 21 Dec 2026: "we should still have the chat bubbles, the name tags") the live Sunset keeps the bubbles:
      // each follows its chatter's head in the sunset camera and goes when they leave the picture
      couple = { state: 'wait', who: [], roles:preparePair() };
      B.ending.roles = couple.roles;
      B.ending.begin(FADE_MS);
      note('ending: live sunset');
      return;
    }
    live = !!(anchors?.grid && anchors.frames?.[0]?.g);
    buildClones();
    // the copies take over at once (live figures hidden), the picture under them fades from the live beach to the video
    video.style.transition = 'none'; video.style.opacity = '0'; video.style.display = 'block';
    overlay.style.transition = 'none'; overlay.style.opacity = '1'; overlay.style.display = anchors ? 'block' : 'none';
    putBoxOnEnding();
    stepOverlay();
    if (anchors) C.people.style.visibility = 'hidden';
    document.getElementById('bubbles').style.visibility = 'hidden';
    if (video) {
      void video.offsetWidth;   // start the fade from 0
      video.style.transition = `opacity ${FADE_MS}ms ease-in-out`; video.style.opacity = '1';
    }
    await new Promise((r) => setTimeout(r, FADE_MS + 100));
    if (B.mode !== 'ending' || gen !== my) return;   // "club" came in during the fade
    document.getElementById('bubbles').style.visibility = 'hidden';
    try { await video.play(); if (active()) note(`ending: playing${anchors ? (live ? ' with the live chatters' : ' with chatters') : ''}`); }
    catch (e) { failed(e); }
  }
  function restoreActorLayer(w) { w.over = null; }   // 3D: back to their own place in the room
  function stopEnding() {
    if (!video && !B.ending) return;
    for (const w of C.walkers.values()) w.sunsetName = false;
    hideTitle();
    B.ending?.stop();
    if (B.ending) B.ending.roles = null;
    if (video) { video.onended = video.onerror = null; video.pause(); video.style.display = 'none'; }
    overlay.style.display = 'none';
    if (loopVideo) { loopVideo.onerror = null; loopVideo.pause(); loopVideo.style.display = 'none'; }
    if (live) {   // the live figures go back to the beach
      for (const w of C.walkers.values()) {
        restoreActorLayer(w);
        if (w.couple) restorePair(w);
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
  // 3D: the boombox stays a cutout; over the video it is placed from the spot table like the chatters (overSprite),
  // its shadow a page piece in the overlay
  function putBoxOnEnding() {
    if (!boxArt) return;
    const box = boxArt;
    box.cut = true;
    box.voices.length = 0;
    if (!live) return;
    box.onVideo = true;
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
    const box = boxArt;
    box.onVideo = box.cut = false;
    box.videoShadow?.remove(); box.videoShadow = null;
    box.el.over = null; box.el.place(); box.el.sp.renderOrder = 0; box.el.sp.visible = B.mode !== 'club';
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
    note('ending: no ground grid in the spot table: the 3D page draws the chatters only with a grid');
    return;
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
    return anchors.frames?.[B.mode === 'ended' ? n - 1 : Math.min(n - 1, Math.floor((B.ending?.seconds ?? video.currentTime) * fps))] || {};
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
  const OFF = [0, 0, 1, 0];   // 3D: not on screen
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
    if (!anchors || (!video && !B.ending)) return;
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
      boxArt.el.over = a; putAt(boxArt.videoShadow, a);
    }
    // 3D: each beach chatter's cutout is placed per frame at its spot table point (the crowd: w.over, screen px and scale)
    for (const w of C.walkers.values()) {
      if (!w.beach || w.couple) { if (!w.couple) w.over = OFF; continue; }   // (chatters in the club stay hidden)
      w.over = project(fr, w.x, w.y) || OFF;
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
  function restorePair(w) {
    const saved = w.couple.saved;
    if (!saved) { w.couple = null; w.headOn = null; return; } // Live roles never change a walker's clothes.
    if (w.costume !== saved.costume || w.emote !== saved.emote) C.unwear?.(w);
    w.costume = saved.costume; w.pose = saved.pose; w.zy = saved.zy;
    setWade(w, saved.wade);
    if (saved.flip != null) w.flip = saved.flip;
    w.couple = null; w.headOn = null;
  }
  // (owner, 13 Dec 2026: "two pools ... One is the pool for Yee, and the other one is the full pool for Pepe ... only Yee or
  // only Pepe emotes. All of them that there are there on the chat") slot 0 = every Yee emote in chat, slot 1 = every Pepe
  // emote in chat, read from the live emote list so new ones join. The sides follow the owner's own Yee -> Pepe emote map
  // (his DSA userscript): Yee = any "yee" name plus diNoThanks, diNOWAY, FeelsPeekMan, KYEK, YAM; Pepe = the Pepe/Pepo/peepo/Feels...Man
  // names plus that map's Pepe side (NoThanks, PARDNER, KEK, monkaS) and the Pepe pictures with other names (checked in U5).
  // PepeSteer and monkaSMEGA are snowmen this season, so they stay out.
  const PEPE_ALSO = new Set(['Hmm','NODDERS','NOPERS','POGGERS','Susge','monkaS','NoThanks','PARDNER','KEK']);
  const isPepe = n => n !== 'PepeSteer' && n !== 'monkaSMEGA' && !isYee(n) && (/pepe|pepo|peepo|^feels\w*man$/i.test(n) || PEPE_ALSO.has(n));
  const partnerPool = i => [...(C.SB.emotes?.names || [])].filter(n => safeBeachEmote(n) && (i ? isPepe(n) : isYee(n)));
  const DEFAULT_PAIR = ['nathanYee', 'nathanPEPE'];
  function preparePair() {
    // Start the two selected cutouts during the fade. Keep a second choice per
    // slot in flight so a slow or broken sheet can't suppress a whole walker.
    return [0,1].map((i) => {
      const pool = partnerPool(i);
      const first = pool.splice(Math.floor(Math.random()*pool.length),1);
      // V3 (owner, 22 Dec 2026): when no fitting Yee or Pepe can be found or shown, the couple is nathanYee and nathanPEPE.
      // The default is always the second one loading, so it is ready if the first pick fails or is late
      const usual = DEFAULT_PAIR[i], at = pool.indexOf(usual);
      if (at >= 0) pool.splice(at,1);
      const choices = first[0] === usual ? first.concat(pool) : first.concat(usual, pool);
      return { i, y:2200, choices, pending:[], at:null, owner:null, f:0, sprite:{
        visible:true, scale:new THREE.Vector3(), material:{ map:null, rotation:0, opacity:1 }
      } };
    });
  }
  // With the emote relay completely unavailable, use two small, unnamed local
  // silhouettes. No chat entry, badge or invented display name is ever added.
  const reserves = [];
  function reserve(i) {
    if (reserves[i]) return reserves[i];
    const cv = document.createElement('canvas'); cv.width = cv.height = 16;
    const g = cv.getContext('2d');
    const ink = ['','#38243d',i?'#769c42':'#dc8b56','#fff4d2','#ee8663','#553757'];
    const rows = i ? [
      '','  1111 1111',' 13333133331',' 13113131131',' 13333133331','1222222222221','12222222222221',
      ' 1444444444221','  11111111221','    12222221','   1555555551','  155335553351',' 1555335553351',' 1555555555551','  11111111111'
    ] : [
      '',' 11        11',' 1211    1121',' 123211112321',' 122222222221','12222222222221','12311222211321',
      '12222344322221',' 122333333221','  1123333211','   15555551','  1553355351',' 155533553551',' 155555555551','  1111111111'
    ];
    rows.forEach((row,y) => { for(let x=0;x<row.length;x++) if(ink[row[x]]) { g.fillStyle=ink[row[x]]; g.fillRect(x,y,1,1); } });
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = tex.minFilter = THREE.NearestFilter;
    return reserves[i] = {tex,aspect:1};
  }
  function loadPartner(role,enter) {
    if (role.tex) return;
    if (C.SB.emotes.css) {
      if (!role.choices.length && !role.pending.length && !role.retried && C.SB.emotes.names.size) {
        role.retried = true;
        role.choices = [DEFAULT_PAIR[role.i], ...partnerPool(role.i).filter(n => n !== DEFAULT_PAIR[role.i])];
      }
      while (role.choices.length && role.pending.length < 2) {
        const name = role.choices.shift(), entry = emoteTexture({t:'emote',name},'sunset',()=>{});
        if (!entry.pending && !entry.failed) role.pending.push({name,entry});
      }
      for (let i=role.pending.length-1;i>=0;i--) if (role.pending[i].entry.failed) role.pending.splice(i,1);
    }
    const pick = role.pending.find(p => p.entry.img && p.entry.drawn);
    if (!enter && (!pick || pick !== role.pending[0])) return;
    role.name = pick?.name || (role.i ? 'local frog' : 'local cat');
    role.tex = pick?.entry || reserve(role.i);
    role.sprite.material.map = role.tex.tex;
    role.pending.length = role.choices.length = 0;
  }
  function stepPair(seconds) {
    const elapsed = seconds - 27.5, roles = couple.roles;
    for (const role of roles) loadPartner(role,elapsed>=0);
    if (elapsed < 0) {
      if (couple.state === 'walk') {
        for (const w of couple.who) if (w.couple) restorePair(w);
        couple.state = 'wait';
      }
      return;
    }
    const eligible = w => w && !w.jan && !w.leaving && !w.removed && C.walkers.get(w.key) === w;
    // Keep the walk and the costume independent of a chatter's mutable beach
    // pose, visibility, chat texture, retirement and route. Fill vacant slots
    // with real arrivals only, including walkers still on the way to the sand.
    for (const role of roles) {
      if (!eligible(role.owner)) {
        if (role.owner?.couple === role) restorePair(role.owner);
        let best = null;
        for (const w of C.walkers.values()) {
          if (!eligible(w) || w === roles[1-role.i].owner) continue;
          if (!best || (w.beach?.there ? 1 : 0) > (best.beach?.there ? 1 : 0) ||
            (!!w.beach?.there === !!best.beach?.there && w.last > best.last)) best = w;
        }
        role.owner = best;
      }
      if (role.owner) role.owner.couple = role;
      role.f = clamp((elapsed - .35*role.i)/(8.5 + .35*role.i),0,1);
      const h = C.emHOf(role) * C.scaleAt(role) * E.SR.k;
      role.sprite.scale.set(h*role.tex.aspect*(C.SB.emoteFacing(role.name)==='right'?-1:1),h,1);
    }
    if (couple.state === 'wait') note('Sunset couple: '+roles[0].name+' + '+roles[1].name);
    couple.state = 'walk';
    couple.who.length = 0;
    for (const r of roles) if (r.owner) couple.who.push(r.owner);
    // Heartbeats, like the waves, keep going forward. A direction change can
    // take us out of the shot but must never scrub an existing pulse backward.
    if (elapsed >= 12.2 && B.ending.ambient >= (couple.nextHeart || 0)) {
      heart();
      couple.nextHeart = B.ending.ambient + 9;
    }
  }
  function stepCouple(t) {
    if (!live || !couple) return;
    const D = couple.data, vt = B.mode === 'ending' ? (B.ending?.seconds ?? video.currentTime) : Infinity;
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
            const stop = stops[i].p, dx = (stop[0] - midX) / sMid;
        const saved = { pose: w.pose, zy: w.zy, wade: w.wade || 0, costume: w.costume, emote: w.emote };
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
        w.headOn = null;   // 3D: the crowd's own head point follows the cutout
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
        w.over = p;   // 3D: the couple's cutouts, in front (their screen point and scale)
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
  // not in the video. Fixed stage sizes for both densities (tools/stream-ending-title.py). It lights up with a neon flicker
  // once the camera has settled and stays on, softly buzzing, over the loop.
  // (owner, 12 Dec 2026) the panel picks the words: "Stream ending", "Stream starting soon" (stream-starting.png, made by the
  // same tool) or none (settings.endTitle); a title already up changes or goes at once
  const titleRoot = q.get('staffart') === 'old' ? '/club/assets/' : '/club/art/club-life-b/';
  const TITLE_SRCS = { ending: titleRoot + 'stream-ending.png', soon: titleRoot + 'stream-starting.png' }, TITLE_AT = [120, 200], TITLE_LEAD_S = 4.5;
  function sizeTitle(src) {
    const soon = src === TITLE_SRCS.soon;
    title.style.width = soon ? '1220px' : '870px';
    title.style.height = soon ? '276px' : '248px';
  }
  const titleWant = () => { const v = E.crowd?.ctl?.endTitle; return v === 'none' ? null : TITLE_SRCS[v] || TITLE_SRCS.ending; };
  let title = null;
  function stepTitle() {
    const want = titleWant();
    const age = B.ending?.active ? B.ending.seconds - (B.ending.duration - TITLE_LEAD_S) : null;
    if (age != null && age < 0) { hideTitle(); return; }
    if (!want) { hideTitle(); return; }
    if (title && title.dataset.src !== want) {
      title.dataset.src = want;
      title.onload = () => sizeTitle(want);
      title.src = want;
    }
    if (!title) {
      title = new Image(); title.src = want; title.dataset.src = want; title.alt = '';
      title.style.cssText = `position:absolute;left:${TITLE_AT[0]}px;top:${TITLE_AT[1]}px;z-index:61;display:none;pointer-events:none;image-rendering:pixelated`;
      document.getElementById('stage').append(title);
    }
    if (age != null) {
      const f = age / 1.6;
      title.style.opacity = String(f < .08 ? 0 : f < .13 ? .9 : f < .2 ? .1 : f < .25 ? 1 : f < .4 ? .25 : 1);
      title.style.filter = 'brightness(' + (age < 1.6 ? 1 : 1 + .08*Math.sin((age-1.6)*Math.PI*2/3.1)) + ')';
    }
    if (title.style.display !== 'none' || !title.naturalWidth) return;
    const settled = B.mode === 'ended' || (B.ending ? B.ending.seconds >= B.ending.duration - TITLE_LEAD_S :
      video && video.duration > 0 && video.currentTime >= video.duration - TITLE_LEAD_S);
    if (!settled) return;
    sizeTitle(want);
    title.style.display = 'block';
    if (age != null) return;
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
    if (!title || title.style.display === 'none') return;
    for (const a of title.getAnimations()) a.cancel();
    title.style.display = 'none';
  }
  function heart(manual = false) {
    const ps = couple.roles ? couple.roles.map(r => r.at).filter(Boolean) : couple.who.map((w) => w.couple?.at).filter(Boolean);
    if (!ps.length) return;
    const x = ps.reduce((a, p) => a + p[0], 0) / ps.length, s = ps.reduce((a, p) => a + p[2], 0) / ps.length * C.cam.z;
    const top = couple.roles ? Math.min(...ps.map(p => p[1]-p[3])) : Math.min(...couple.who.map((w, k) => ps[k] ? ps[k][1] - (w.emH || 64) * C.SIZE * s : 1e9));
    const h = document.createElement('div');
    h.textContent = '❤️';
    h.style.cssText = `position:absolute;left:${x.toFixed(0)}px;top:${(top - 14 * s).toFixed(0)}px;font-size:${Math.round(30 * s)}px;line-height:1;transform:translate(-50%,-50%) scale(0);z-index:960000;pointer-events:none;filter:drop-shadow(0 0 6px rgba(255,120,160,.8))`;
    overlay.append(h);
    const pulse = h.animate([
      { transform: 'translate(-50%,-50%) scale(0)', opacity: 0 },
      { transform: 'translate(-50%,-60%) scale(1.25)', opacity: 1, offset: 0.12 },
      { transform: 'translate(-50%,-75%) scale(1)', opacity: 1, offset: 0.3 },
      { transform: 'translate(-50%,-260%) scale(0.9)', opacity: 0 },
    ], { duration: 3200, easing: 'ease-out' });
    if (manual) { pulse.pause(); return pulse; }
    pulse.finished.then(() => h.remove(), () => h.remove());
  }

  // ---------- start ----------
  (async () => {
    C = E.C;
    if (!C) return;
    await new Promise((r) => setTimeout(r, 2500));   // after the club's own start
    P = await loadPack();
    B.pack = P?.base || null;
    if (!P) { note('no beach pack'); return; }
    try { await loadBox(); } catch (e) { note(`boombox: ${e.message || e}`); }
    try { if (LIT) await bakeShore(P.assets); build(); } catch (e) { note(`build: ${e.message || e}`); return; }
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

  // ---------- 3D: what the page draws with elements, in the 3D picture ----------
  // the stage point under a screen point of the current page view (the ending's spot table is in screen px)
  const scr = new THREE.Vector3();
  function screenPoint(x, y, nz, out) {
    scr.set((x / 1920) * 2 - 1, 1 - (y / 1080) * 2, nz).unproject(E.pageCam());
    return out.copy(scr);
  }
  // the ripple round a wader (the page's .bw-rip: a still ring at the waterline and two rings spreading, 2.4 s), flat on
  // the water at their feet
  // M46: drawn as the page draws its .bw-rip, in the page's pixels (a still 2 px ring, rw x 10 px, its top edge fainter, a
  // pale blue inside; two 2 px rings growing from 0.85x to 1.9 x 1.6 and fading from 0.8, 2.4 s apart by 1.2 s); rw =
  // the emote box's width x the size setting x 0.95, as the page's --rw (M45's rings were thinner and fainter)
  // M47: at full resolution (E.hd, 3d-test.js): the rings drawn over the finished 1920x1080 room like the screen, smooth as
  // the page's CSS rings, in the page's own colours (no grade), hidden where the room's depth has something in front of
  // them (the wader's cutout over the back half, a nearer chatter or prop), so they keep their place at the waterline
  const ripGeo = new THREE.PlaneGeometry(1, 1), ripPool = [];
  const HDR = E.hd || null;
  const rippleClock = {value:0};
  const ripSpec = (uniforms, sunset = false) => ({ transparent: true, depthWrite: false, depthTest: true, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true, uniforms,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `${sunset ? 'uniform float alpha;' : HDR ? HDR.glsl : ''}
      uniform float t, rw; uniform vec2 box; varying vec2 vUv;
      // inside an ellipse of radii r, anti-aliased (1 = in)
      float ell(vec2 q, vec2 r) { float f = length(q / r) - 1.; float a = max(fwidth(f), 1e-4); return 1. - smoothstep(-a, a, f); }
      vec4 over(vec4 d, vec3 c, float a) { return vec4(c * a + d.rgb * (1. - a), a + d.a * (1. - a)); }
      void main() {
        vec2 q = (vUv - .5) * box;   // page px from the feet (y up here; the page's top is +y)
        vec2 R = vec2(rw * .5, 5.);
        vec4 d = vec4(0.);
        for (int i = 0; i < 2; i++) {   // the two spreading rings (.bw-rip i), the second 1.2 s later
          float u = fract(t / 2.4 - float(i) * .5);
          vec2 sc = mix(vec2(.85), vec2(1.9, 1.6), u), p = q / sc;
          float ring = ell(p, R) - ell(p, R - 2.);
          d = over(d, vec3(1., .941, .882), .55 * .8 * (1. - u) * ring);
        }
        // the still ring (.bw-rip b): a pale blue inside, the border 0.75 white-gold, its top edge 0.35
        float inner = ell(q, R - 2.), ring = ell(q, R) - inner;
        d = over(d, vec3(.471, .824, .902), .18 * inner);
        float top = step(0., q.y) * (1. - smoothstep(R.x - 6., R.x - 3., abs(q.x)));
        d = over(d, vec3(1., .925, .839), mix(.75, .35, top) * ring);
        if (d.a < .003) discard;
        ${sunset ? 'gl_FragColor = vec4(d.rgb / d.a, d.a * alpha);' :
          HDR ? 'if (hdHidden()) discard; gl_FragColor = vec4(d.rgb / d.a, d.a);' : 'gl_FragColor = vec4(d.rgb / d.a, d.a * .99);'}
      }` });
  const ripU = () => ({ t: { value: 0 }, rw: { value: 56 }, box: { value: new THREE.Vector2(114, 24) } });
  const ripMat = new THREE.ShaderMaterial(ripSpec(ripU()));
  // (25 Dec 2026: one drawn far below the picture in the first frames and kept: the first wader's ripple stopped the picture for 0.06 s)
  {
    const keep = new THREE.Mesh(ripGeo, HDR ? HDR.material(ripSpec({ ...ripU(), ...HDR.uniforms, hdWz: { value: 1e9 } })) : ripMat.clone());
    keep.layers.set(2); keep.frustumCulled = false; keep.position.set(0, -9000, 0); (HDR ? HDR.scene : E.scene).add(keep);
    setTimeout(() => { keep.visible = false; }, 10_000);
  }
  const rR = new THREE.Vector3(), rU = new THREE.Vector3(), rF = new THREE.Vector3();
  function stepRipples(t) {
    rippleClock.value = t / 1000;
    let n = 0;
    if (B.mode !== 'club') for (const w of C.walkers.values()) {
      if (!((w.wade || 0) > 0.12) || !w.feet || !w.shown) continue;
      const ov = w.over && w.over[3] ? w.over : null;
      if (w.over && !ov) continue;
      let m = ripPool[n];
      if (!m) {
        // (M47: the full-resolution rings share the room's depth uniforms: a new material each, not a clone, which would copy them)
        m = new THREE.Mesh(ripGeo, HDR ? HDR.material(ripSpec({ ...ripU(), ...HDR.uniforms, hdWz: { value: 1e9 } })) : ripMat.clone());   // F1: lit HD ripple
        m.layers.set(2); m.matrixAutoUpdate = false; m.renderOrder = 2; (HDR ? HDR.scene : E.scene).add(m); ripPool.push(m);
      }
      n++;
      const k = E.SR.k, dz = k / E.SR.sinElev, zs = ov ? ov[2] : 1;
      const rw = Math.round(((w.emH || 60) * (w.figA || w.tex?.aspect || 1) * C.SIZE * 0.95) / 2) * 2, bw = rw * 1.9 + 8, bh = 24;
      const U = m.material.uniforms; U.t.value = t / 1000; U.rw.value = rw; U.box.value.set(bw, bh);
      if (U.hdWz) U.hdWz.value = ov ? 1e9 : (w.wz8 ?? 1e9);   // M47d: the wader's line: the page's walk-behind pieces cover the ripple at the page camera (HD_GLSL)
      let ax, ay;
      const c = new THREE.Vector3().copy(w.feet);
      if (ov) {   // M45: over the ending's video (the page's ripple on its overlay copy, beach.js setWade): flat in the picture
        // at the cutout's feet, behind the cutout (its back half hidden by the emote's depth), scaled like the cutout
        E.basis(E.pageCam(), rR, rU, rF);
        ax = rR.clone().multiplyScalar(bw * k * zs); ay = rU.clone().multiplyScalar(bh * k * zs);
        c.addScaledVector(rF, 0.02);
      } else {
        ax = new THREE.Vector3().copy(E.SR.rightFlat).multiplyScalar(bw * k); ay = new THREE.Vector3().copy(E.SR.toward).multiplyScalar(-bh * dz);
        c.y = (w.fy ?? 0) + 0.01;
      }
      m.matrix.makeBasis(ax, ay, ov ? rF.clone() : new THREE.Vector3(0, 1, 0)); m.matrix.setPosition(c); m.matrixWorldNeedsUpdate = true;
      m.visible = true;
    }
    for (let i = n; i < ripPool.length; i++) ripPool[i].visible = false;
  }
  // the ending's videos, drawn in the 3D picture over the beach and under the chatters (their own colours: the beach
  // picture's marker), fading as the page's video element fades
  let vq = null;
  // Q5B: keep the current background until the seek and the actual texture upload have finished.
  async function primeVideo(v, active) {
    const deadline = performance.now() + 4000;
    while (v.seeking || v.readyState < v.HAVE_CURRENT_DATA) {
      if (!active()) return;
      if (v.error || performance.now() >= deadline) throw new Error('first video frame unavailable');
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    const Q = videoQuad();
    let tex = Q.tex.get(v);
    if (!tex) {
      tex = new THREE.VideoTexture(v);
      tex.colorSpace = THREE.NoColorSpace; tex.minFilter = tex.magFilter = THREE.LinearFilter;
      Q.tex.set(v, tex);
    }
    let uploaded = false;
    tex.onUpdate = () => { uploaded = true; };
    tex.needsUpdate = true;
    try { E.renderer.initTexture(tex); } finally { tex.onUpdate = null; }
    if (!uploaded) throw new Error('first video frame upload failed');
  }
  function videoQuad() {
    if (vq) return vq;
    // Q5B: fade RGB with a constant blend weight. Alpha always identifies display RGB,
    // even once the opaque movie lets us skip rendering the beach underneath.
    const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: null } }, depthTest: false, depthWrite: false, toneMapped: false,
      transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor,
      blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, .9999, 1.); }',
      fragmentShader: `uniform sampler2D map; varying vec2 vUv;
        void main() { vec3 c = texture2D(map, vUv).rgb;
          gl_FragColor = ${E.BW.raw ? 'vec4(c, .97)' : 'vec4(pow(c, vec3(2.2)), 1.)'}; }` });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    m.frustumCulled = false; m.renderOrder = 1e6; m.visible = false; m.layers.enableAll();
    E.scene.add(m);
    vq = { m, mat, tex: new Map() };
    return vq;
  }
  function stepVideo() {
    const vids = [video, loopVideo].filter((v) => v && v.style.display !== 'none');
    if (!vids.length) { if (vq) vq.m.visible = false; E.BW.mesh && (E.BW.mesh.visible = true); return; }
    // (M45: as the page's z-order, ending.mp4 z 50 over loop.mp4 z 49: the ending's last frame stays on top until the loop
    // is really playing (playEnding hides it then), so the loop's start never shows an empty first frame)
    const v = vids.find((x) => x === video) || vids[0];
    const Q = videoQuad();
    Q.mat.uniforms.map.value = Q.tex.get(v);
    const op = v === video ? Number(getComputedStyle(v).opacity) : 1;
    Q.mat.blendAlpha = op; Q.m.visible = op > 0;
    if (E.BW.mesh) E.BW.mesh.visible = op < 1;
  }
  // a cutout placed by a screen point and scale (the ending): the boombox
  const tmpV = new THREE.Vector3();
  function overSprite(el, a) {
    if (!a || !a[3]) { el.sp.visible = false; return; }
    screenPoint(a[0], a[1], -0.9 - a[1] / 1080 * 0.05, tmpV);
    el.sp.position.copy(tmpV); el.sp.visible = true; el.sp.renderOrder = 2e6;
    const k = E.SR.k * a[2];
    el.sp.scale.set(196 * k, 118 * k, 1);
  }
  function frame(t) {
    if (!C) return;
    B.sup?.frame(); // R2
    stepRipples(t);
    if (boxArt) {
      const el = boxArt.el;
      if (el.over) overSprite(el, el.over);
      else el.sp.visible = B.mode !== 'club' && !boxArt.cut;
      const u = el.sp.material.userData.occlWz;   // (M47c: its z-index, as the page sets it; over the video never covered)
      if (u) u.value = el.over ? 1e9 : Number(el.style.zIndex) || Math.round(BOX[1] * 8) + 12;
    }
    stepVideo();
  }
  B.screenPoint = screenPoint;
  B.overlayEl = () => overlay;   // M45: the ending's overlay (3d-mirror.js draws its pictures in the 3D picture)
  return { B, frame, screenPoint, castFire, fireMap };
}
