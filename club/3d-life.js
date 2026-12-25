// M41 (10 Dec 2026): the room's life on the 3D page, ported from the real club page (club/index.html stepMotion /
// stepMascots / stepTraffic and the light director's clocks; club/beach-life.js stepClub for the club-life-a pieces).
// Every moving piece is the club's own rendered art (pack-m motion loops, club-life-a sheets) on a sprite that stands at
// its place in the 3D room: its anchor pixel is found in the room by the page camera's ray (or on the road plane), and the
// sprite's size and centre are set so that, from the page camera, it covers exactly the stage rectangle the club page
// draws it in. In free fly it stands there in the room, turned to the viewer like the chatters.
//   pack-m: DJ sheep (groove, scratch now and then) and cat bartender (idle, shake and pour when someone is at the bar,
//   wipe now and then), traffic on both lanes (car, taxi with its drop-off stop, scooter, police cruiser, pedicab, with
//   head and tail lights), the mirror ball's sparkles on the floor (on the beat), the decks and speakers (on the music
//   clock), the jukebox bubbles, the table candles, the bouncer and the vendor, the bay searchlight.
//   club-life-a: the bongo frog (16-beat phrases with a crowd), the white ibis (fans itself; hops off and walks out the
//   door when a chatter comes for its seat, back later), balloons, the pelican on the waterside lamp, the flamingo skater
//   on the sidewalk, the raccoon server (takes a drink to a table where a chatter has settled).
// `?life=0` turns it all off.
import * as THREE from 'three';
import { LIT } from './3d-light.js';
import { house } from './3d-crossfade.js';
import { enabled, library, root } from './3d-life-c.js'; // L2

// F1: use the same clean silhouettes for the room, sand and their depth masks.
export const limboImage = id => '/club/assets/limbo-f1-' + id.split('limbo-')[1] + '.png';

const PACK = '/club/art/pack-m/', LIFE = '/club/art/club-life-a/';
const q = new URLSearchParams(location.search);
const BPM = 118;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const frac = (x) => x - Math.floor(x);
const kickEnv = (b) => Math.exp(-frac(b) * 4);   // 1 on the beat, falls off before the next
const loadImage = (u) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = u; });
const getJson = async (u) => { try { const r = await fetch(u, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; } };

export async function makeLife({ vehicles: makeCars = null, THREE: T = THREE, scene, meshes, pageCam, W, H, walkers, layer = 2, occl = null, loungeFlame = null, roadSun = null }) {
  const t0 = performance.now();
  const tick12 = (t) => ((t - t0) / 1000) * 12;
  const musicTick = (t) => tick12(t) * (BPM / 120);
  const beatAt = (t) => ((t - t0) / 60000) * BPM;
  const k = (pageCam.right - pageCam.left) / W;   // world units per stage pixel (page camera, zoom 1)
  const view = pageCam.getWorldDirection(new THREE.Vector3());
  const ray = new THREE.Raycaster();
  const hits = new Map();
  // P4: three.js's own raycast, but only at the triangles near this stage pixel. A walking animal asks for a new pixel nearly
  // every frame and testing the whole room (3,500 meshes, 1.1 million triangles) took several ms each time. The camera never
  // moves here, so each mesh knows its rectangle in the picture, and a big one its triangles per 16 px cell (made on first use)
  const V = new THREE.Vector3(), CELL = 16;
  let rects = null, sorted = 0;
  function meshRects() {
    return meshes.map((m) => {
      const g = m.geometry, b = g.boundingBox || (g.computeBoundingBox(), g.boundingBox), r = [Infinity, Infinity, -Infinity, -Infinity];
      for (let i = 0; i < 8; i++) {
        V.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld).project(pageCam);
        const x = (V.x + 1) / 2 * W, y = (1 - V.y) / 2 * H;
        r[0] = Math.min(r[0], x - 1); r[1] = Math.min(r[1], y - 1); r[2] = Math.max(r[2], x + 1); r[3] = Math.max(r[3], y + 1);
      }
      const n = (g.index || g.attributes.position).count / 3;
      return { m, r, n, cells: null, plain: n < 150 || Array.isArray(m.material) || !!m.isSkinnedMesh || !!m.morphTargetInfluences };
    });
  }
  function cellsOf(e) {   // cell -> its triangles, in their own order
    const g = e.m.geometry, P = g.attributes.position, I = g.index, xy = new Float32Array(P.count * 2), cells = new Map();
    for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i).applyMatrix4(e.m.matrixWorld).project(pageCam); xy[i * 2] = (V.x + 1) / 2 * W; xy[i * 2 + 1] = (1 - V.y) / 2 * H; }
    for (let t = 0; t < e.n; t++) {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let j = 0; j < 3; j++) { const v = (I ? I.getX(t * 3 + j) : t * 3 + j) * 2; x0 = Math.min(x0, xy[v]); x1 = Math.max(x1, xy[v]); y0 = Math.min(y0, xy[v + 1]); y1 = Math.max(y1, xy[v + 1]); }
      // (the picture only: lookups off it test the whole mesh, below)
      x0 = Math.max(0, Math.floor((x0 - 1) / CELL)); x1 = Math.min(W / CELL, Math.floor((x1 + 1) / CELL)); y0 = Math.max(0, Math.floor((y0 - 1) / CELL)); y1 = Math.min(H / CELL, Math.floor((y1 + 1) / CELL));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = y * 1000 + x, l = cells.get(k); if (l) l.push(t); else cells.set(k, [t]); }
    }
    return cells;
  }
  if (pageCam.isOrthographicCamera) {
    rects = meshRects();
    const sortSome = () => {   // the big meshes' cells, a few ms at a time after the reveal
      const t = performance.now();
      while (sorted < rects.length && performance.now() - t < 2) { const e = rects[sorted++]; if (!e.plain) e.cells ||= cellsOf(e); }
      if (sorted < rects.length) setTimeout(sortSome, 50);
    };
    setTimeout(sortSome, 5000);
  }
  function firstHit(x, y) {   // (the ray is already set)
    if (!pageCam.isOrthographicCamera) return ray.intersectObjects(meshes, false)[0];
    const out = [], inside = x >= 0 && y >= 0 && x <= W && y <= H, k = Math.floor(y / CELL) * 1000 + Math.floor(x / CELL);
    for (const e of rects) {
      const { m, r } = e;
      if (!m.layers.test(ray.layers)) continue;
      if (m.userData.door) { m.raycast(ray, out); continue; }   // (the leaves swing: their rectangle doesn't hold)
      if (x < r[0] || x > r[2] || y < r[1] || y > r[3]) continue;
      if (e.plain || !inside) { m.raycast(ray, out); continue; }
      const list = (e.cells ||= cellsOf(e)).get(k);
      if (!list) continue;
      const D = m.geometry.drawRange, s0 = D.start, c0 = D.count;
      for (let i = 0; i < list.length;) {   // (runs of neighbouring triangles together)
        let j = i + 1; while (j < list.length && list[j] === list[j - 1] + 1) j++;
        D.start = list[i] * 3; D.count = (j - i) * 3; m.raycast(ray, out); i = j;
      }
      D.start = s0; D.count = c0;
    }
    let best = out[0];
    for (const h of out) if (h.distance < best.distance) best = h;
    return best;
  }
  // the room point under a stage pixel (first surface), pushed `back` metres along the view (negative: toward the viewer)
  function roomAt(x, y, back = 0) {
    const key = `${Math.round(x)},${Math.round(y)}`;
    let p = hits.get(key);
    if (p === undefined) {
      ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, 1 - (y / H) * 2), pageCam);
      p = firstHit(x, y)?.point || null;
      hits.set(key, p);
    }
    return p ? p.clone().addScaledVector(view, back) : null;
  }
  // a point under stage pixel (x, y) halfway between the surface seen at `back` (the wall behind a mascot) and the one
  // seen at `front` (the counter or console in front of it): where a mascot stands behind its counter
  function between(x, y, back, front) {
    const dist = ([px, py]) => { ray.setFromCamera(new THREE.Vector2((px / W) * 2 - 1, 1 - (py / H) * 2), pageCam); return ray.intersectObjects(meshes, false)[0]?.distance; };
    const a = dist(back), b = dist(front);
    if (a == null || b == null) return roomAt(x, y);
    ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, 1 - (y / H) * 2), pageCam);
    return ray.ray.origin.clone().addScaledVector(ray.ray.direction, (a + b) / 2);
  }
  // a stage pixel on a level plane (the road, the club floor), also off the picture
  function planeAt(x, y, h) {
    ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, 1 - (y / H) * 2), pageCam);
    const r = ray.ray;
    return r.origin.clone().addScaledVector(r.direction, (h - r.origin.y) / r.direction.y);
  }
  // ---------- one sprite per piece ----------
  const sheets = new Map();
  async function sheet(url) {
    if (!sheets.has(url)) sheets.set(url, loadImage(url).then((img) => {
      if (!img) return null;
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
      tex.needsUpdate = true;
      return tex;
    }));
    return sheets.get(url);
  }
  const all = [];
  // cut: M42, the lower part of each frame left out (a fraction of the frame from the bottom): the bouncer's and the
  // vendor's loops carry their own wet-sidewalk reflection under the feet, which matches the club page's base art but
  // showed as a translucent ghost on the 3D sidewalk
  // soft (M42): see-through art (rain streaks, ripples, clouds) blends instead of being cut at alpha 0.5
  // people (M47c): the card is in the page's people layer (a vehicle, a club-life sprite), not its room picture: at the page
  // camera it is covered by the page's walk-behind pieces (3d-occl.js); c.wz(line) sets its depth line (1/8 px)
  function card(base, cols, rows, additive = false, cut = 0, soft = false, people = false, shareFrame = false) {
    const tex = shareFrame ? base : base.clone();
    if (!shareFrame) tex.repeat.set(1 / cols, 1 / rows);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: !additive && !soft, alphaTest: additive ? 0 : soft ? 0.01 : 0.5,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false });
    // M42b: additive light adds colour only and leaves the picture's alpha alone. The alpha carries the final pass's
    // markers (club floor 0.96, chatters and art 0.99, sign bloom weight); AdditiveBlending also added to it, so every
    // additive sprite's whole rectangle (transparent part included) lost the floor marker and was graded darker: the
    // hard vertical seam at x 1185 was the right edge of the spot.2.3 beam's rectangle
    if (additive) Object.assign(mat, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneFactor, blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    // M45: see-through art blends by its own alpha and leaves the picture's alpha (the room's marker under it) alone. The
    // alpha 0.99 below had made every pixel over the 0.01 cut nearly opaque: the drain steam and the truss haze showed as
    // hard multicoloured speckle (review of pass A)
    else if (soft) Object.assign(mat, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor, blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    // like the chatters: alpha 0.99 in the picture, so the outline and stepped shading leave the finished art alone
    mat.onBeforeCompile = (s) => {
      if (!soft) s.fragmentShader = s.fragmentShader.replace(/}\s*$/, ' gl_FragColor.a = .99;\n}');
      if (cut > 0) {   // (the height as a uniform: one program for every cut)
        s.uniforms.cardCut = { value: cut };
        s.vertexShader = 'varying float clubV;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n clubV = uv.y;');
        s.fragmentShader = 'varying float clubV; uniform float cardCut;\n' + s.fragmentShader.replace('void main() {', 'void main() { if (clubV < cardCut) discard;');
      }
    };
    mat.customProgramCacheKey = () => `club-card-${cut > 0 ? 'cut' : 0}-${soft ? 's' : ''}`;
    const wzU = people && occl ? occl.patch(mat) : null;
    const sp = new THREE.Sprite(mat);
    sp.layers.set(layer);
    sp.renderOrder = additive ? 2 : 0;
    sp.visible = false;
    scene.add(sp);
    const c = { sp, tex, cols, rows, f: -1, level: 1,
      frame(f) { f = ((f % (cols * rows)) + cols * rows) % (cols * rows); if (f === c.f) return; c.f = f; tex.offset.set((f % cols) / cols, 1 - (Math.floor(f / cols) + 1) / rows); },
      // stage rectangle x0,y0,w,h drawn around the anchor (3D point p, seen at stage ax,ay)
      place(p, ax, ay, x0, y0, w, h) {
        if (!p) { sp.visible = false; return; }
        sp.position.copy(p);
        sp.scale.set(w * k, h * k, 1);
        sp.center.set((ax - x0) / w, 1 - (ay - y0) / h);
      },
      show(on, level = 1) { sp.visible = on && level > 0.003; if (additive) mat.opacity = clamp(level, 0, 1.5); else mat.opacity = clamp(level, 0, 1); },
      wz(v) { if (wzU) wzU.value = v; } };
    all.push(c);
    return c;
  }

  const manifest = await getJson(PACK + 'manifest.json');
  const lifeM = await getJson(LIFE + 'manifest.json');
  if (!manifest) return null;
  const byId = new Map(manifest.assets.map((a) => [a.id, a]));
  // F2 keeps pack-m's frame grid, clocks and masks. Only the vinyl has a tighter stage rectangle.
  const staffRoot = '/club/art/club-life-b/';
  const staff = q.get('staffart') === 'old' ? null : await getJson(staffRoot + 'manifest.json');
  const replacements = new Map(staff?.assets.map((a) => [a.id, a]));
  // a pack-m motion loop as a fixed piece: anchor = the room under (ax, ay), pushed `back`
  const fixed = [];
  async function packPiece(id, ax, ay, back = 0, opts = {}) {
    if (Array.isArray(back)) { opts = { ...opts, at: between(ax, ay, back[0], back[1]) }; back = 0; }
    const original = byId.get(id);
    if (!original) return null;
    // F1's explicit image (the clean Limbo art) wins; otherwise F2's upgraded staff sheet, else pack-m
    const entry = opts.image ? null : replacements.get(id);
    const upgraded = entry && await sheet(staffRoot + entry.file);
    const tex = opts.image ? await sheet(opts.image) : (upgraded || await sheet(PACK + original.file));
    if (!tex) return null;
    const a = upgraded && entry.rect ? { ...original, ...entry.rect } : original;
    // Sample depth at the record, not the wall or speaker inside the old reflection bounds.
    if (upgraded && entry.rect) { ax = a.x + a.w / 2; ay = a.y + a.h / 2; }
    const c = card(tex, a.cols || 1, a.rows || 1, a.blend === 'plus-lighter', opts.cut || 0, !!opts.soft);
    c.a = a;
    c.place(opts.at || (opts.plane != null ? planeAt(ax, ay, opts.plane) : roomAt(ax, ay, back)), ax, ay, a.x, a.y, a.w, a.h);
    c.frame(0);
    return c;
  }
  // ---------- the mascots: one loop per state, one state at a time, changing at the loop's frame 0 ----------
  const mascots = {};
  async function mascot(who, ax, ay, back, cut = 0) {
    const states = manifest.assets.filter((a) => a.group === `mascot.${who}` && a.kind === 'loop');
    if (!states.length) return;
    const m = { who, states: new Map(), cur: null, want: null, t0: 0, until: 0, next: performance.now() + rnd(20, 40) * 1000 };
    for (const a of states) { const c = await packPiece(a.id, ax, ay, back, { cut }); if (c) m.states.set(a.state, c); }
    m.cur = m.want = m.states.has('groove') ? 'groove' : 'idle';
    mascots[who] = m;
  }
  const want = (m, st, t, ms) => { if (m.states.has(st)) { m.want = st; m.until = t + ms; } };
  // M43: the page's mascot rules (club/index.html stepMascots): big moments (combos, subs, the party, the welcome) make the
  // sheep hype and the cat cheer; the cat serves people seated on bar stools (shake, pour, the drink reaches one of them);
  // the vendor holds out a cup to someone walking past (panel `vendor`); the bouncer waves only for the door queue
  let momentUntil = 0, mirrorOn = true, vendorOn = true;
  addEventListener('club-moment', () => { momentUntil = performance.now() + 6000; });
  const hooks = {};
  const clockOf = (c, t) => (c.a.clock === 'music' ? musicTick(t) : tick12(t));
  const walkerList = () => [...walkers.values()];
  const settled = (w) => !w.to && w.pause > 0;
  const posOf = (w) => [w.at.x, w.at.y];
  const goalOf = (w) => (w.to ? [w.to.x, w.to.y] : [w.at.x, w.at.y]);
  // Match the staff cutouts to the tile bounce without dimming the text
  // or changing the opacity used by the depth masks.
  function staffLight(card, side) {
    const d = house.ltDown.value*(1-(window.Beach?.sun || 0));
    const c = side.value;
    card.sp.material.color.setRGB(1+d*(.26*c.x-.72),1+d*(.26*c.y-.72),1+d*(.26*c.z-.72));
  }
  function stepMascots(t) {
    for (const [who, m] of Object.entries(mascots)) {
      const base = m.states.has('groove') ? 'groove' : 'idle';
      if (t < momentUntil) want(m, who === 'cat' ? 'cheer' : 'hype', t, 4000);
      else if (t > m.until) {
        if (who === 'sheep') { if (t > m.next) { m.next = t + rnd(20, 40) * 1000; want(m, 'scratch', t, rnd(4, 8) * 1000); } else m.want = base; }
        else if (who === 'vendor') {   // someone walks past the cart: a little white cup held out
          const sp = vendorSpot, ph0 = hooks.personH || (() => 60);
          const near = sp && vendorOn && t > m.next && walkerList().find((w) => !w.seat && !w.jan && w.pause <= 0 && Math.hypot(w.x - sp[0], (w.y - sp[1]) * 1.8) < ph0(sp[1]) * 2.4);
          if (near) { m.next = t + rnd(14, 30) * 1000; want(m, 'serve', t, 3500); if (Math.random() < 0.6) setTimeout(() => walkers.get(near.key) === near && hooks.floatAt?.(near, '☕', '#ffe9a8'), 1400); }
          else m.want = base;
        }
        else if (who === 'bouncer') m.want = base;
        else if (who === 'cat') {
          const atBar = walkerList().some((w) => w.seat && /stool/i.test(w.seat.name || '') && w.pause > 0);
          if (m.drink && m.cur === 'pour') {   // the drink reaches someone on a bar stool
            m.drink = false;
            const ws = walkerList().filter((w) => w.seat && /stool/i.test(w.seat.name || ''));
            const w = ws[Math.floor(Math.random() * ws.length)];
            if (w) setTimeout(() => { if (walkers.get(w.key) !== w) return; hooks.floatAt?.(w, ['🍹', '🍸', '🥂', '🍺'][Math.floor(Math.random() * 4)], '#ffe9a8'); w.drinkWait = 0; }, 2200);
          }
          if ((m.serve || m.drink) && t - (m.serveAt || 0) > 20_000) { m.serve = m.drink = false; }
          if (m.serve && m.cur === 'shake') { m.serve = false; m.drink = true; want(m, 'pour', t, 3000); }
          else if (m.serve) m.want = 'shake';
          else if (m.drink) m.want = 'pour';
          else if (atBar && t > m.next && m.states.has('shake') && m.states.has('pour')) { m.next = t + rnd(12, 25) * 1000; m.serve = true; m.serveAt = t; want(m, 'shake', t, 3500); }
          else if (t > m.next + 8000 && Math.random() < 0.002) want(m, 'wipe', t, 6000);
          else m.want = base;
        }
      }
      if (m.want !== m.cur) {
        const c = m.states.get(m.cur), n = c?.a.frames || 1, f = c ? Math.floor(clockOf(c, t) - m.t0) : 0;
        if (!c || f % n === 0 || f >= n) { m.cur = m.want; m.t0 = clockOf(m.states.get(m.cur), t); if (who === 'cat' && m.cur === 'pour') pressAt.t = t + 250; }
      }
      // L1: one four-beat hype loop from its first frame, even if a combo already has the sheep hyping.
      const cue = who === 'sheep' && hooks.sheepCue != null ? beatAt(t) - hooks.sheepCue : -1;
      if (cue >= 0 && cue < 4 && m.states.has('hype')) {
        for (const [st, c] of m.states) c.show(st === 'hype');
        if (LIT) staffLight(m.states.get('hype'), house.ltLeft);
        m.states.get('hype').frame(Math.floor(cue * 6));
        continue;
      }
      if (who === 'bouncer' && check) { // L2: exactly one check, no wait for an idle cycle
        const f = Math.floor((t - street.checked) * .016);
        check.show(f >= 0 && f < 24);
        if (check.sp.visible) {
          check.frame(f);
          for (const c of m.states.values()) c.show(false);
          continue;
        }
      }
      if (who === 'vendor' && m.cur === 'serve' && m.t0 !== street.sale) {
        street.sale = m.t0;
        if (paper && vendorOn && !window.Beach?.active && !street.flight && t >= street.nextFlight) street.sold = t + 1400;
      }
      for (const [st, c] of m.states) {
        const on = st === m.cur;
        c.show(on);
        if (LIT && on && (who === 'cat' || who === 'sheep')) staffLight(c, who === 'cat' ? house.ltRight : house.ltLeft);
        if (on) c.frame(Math.max(0, Math.floor(clockOf(c, t) - m.t0)) % (c.a.frames || 1));
      }
    }
  }
  // ---------- traffic (stepTraffic): a car, taxi, scooter, police cruiser or pedicab now and then, both ways ----------
  const lanes = new Map((manifest.lanes || []).map((l) => [l.id, l]));
  const vehicles = new Map();   // "vehicle.car.1" -> { lane, body, head, tail, ... assets }
  for (const a of manifest.assets) {
    if (a.role !== 'traffic') continue;
    const id = a.group, part = a.id.split('.').pop();
    if (!vehicles.has(id)) vehicles.set(id, { id, lane: a.lane, anchor: a.anchor });
    vehicles.get(id)[part] = a;
  }
  const traffic = [], laneNext = new Map();
  const cardPool = new Map();   // asset id -> free cards
  // A5. One outline per pack-m body, in native frame pixels. Wheel frames
  // share the cabin. Leave the taxi sign and cruiser light bar out of the roof.
  const cabins = {
    'vehicle.car.1':    ['M13 16L23 7 32 16 22 26Z', 'M23 7L45 2 55 11 32 16Z'],
    'vehicle.car.2':    ['M19 17L28 8 37 17 28 26Z', 'M28 8L51 2 60 11 37 17Z'],
    'vehicle.taxi.1':   ['M15 16L25 7 34 16 25 26Z', 'M25 7L46 2 57 11 34 16Z', 'M35 4L48 2 50 8 36 10Z'],
    'vehicle.taxi.2':   ['M21 18L30 9 39 18 31 27Z', 'M30 9L53 3 62 12 39 18Z', 'M41 6L54 3 56 9 42 11Z'],
    'vehicle.police.1': ['M15 19L25 10 34 19 25 29Z', 'M25 10L45 5 56 14 34 19Z', 'M35 6L43 4 52 13 44 15Z'],
    'vehicle.police.2': ['M21 20L30 12 39 21 31 29Z', 'M30 12L53 4 63 15 39 21Z', 'M38 6L47 4 55 14 47 16Z'],
  };
  const cabinMasks = new Map();
  function cabinMask(a) {
    if (cabinMasks.has(a.id)) return cabinMasks.get(a.id);
    const [glass, roof, fixture] = cabins[a.group];
    const mask = document.createElement('canvas');
    mask.width = a.w / 2; mask.height = a.h / 2;
    const g = mask.getContext('2d');
    g.fillRect(0, 0, mask.width, mask.height);
    g.fillStyle = '#f00'; g.fill(new Path2D(glass));
    g.fillStyle = '#0f0'; g.fill(new Path2D(roof));
    if (fixture) { g.fillStyle = '#000'; g.fill(new Path2D(fixture)); }
    const tex = new THREE.CanvasTexture(mask);
    tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
    cabinMasks.set(a.id, tex);
    return tex;
  }
  function neonBand(c, a) {
    const tex = cabinMask(a);
    const mat = c.sp.material, patch = mat.onBeforeCompile, key = mat.customProgramCacheKey();
    const offset = c.neon = { value: 0 };
    mat.customProgramCacheKey = () => key + '|neon';
    mat.onBeforeCompile = function (s, r) {
      patch.call(this, s, r);
      s.uniforms.cabin = { value: tex }; s.uniforms.neonX = offset;
      s.uniforms.roadSun = roadSun; // same crossfade as the street, even when traffic steps less often
      s.vertexShader = 'varying vec2 cabinUV;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n cabinUV = uv;');
      s.fragmentShader = 'varying vec2 cabinUV; uniform sampler2D cabin; uniform float neonX, roadSun;\n' +
        s.fragmentShader.replace('#include <opaque_fragment>', `
          float night = (1. - roadSun) * (1. - smoothstep(30., 40., abs(neonX)));
          if (night > 0.) {
            vec2 size = vec2(textureSize(cabin, 0));
            vec2 p = floor(cabinUV * size) + .5;
            vec2 panel = texture2D(cabin, cabinUV).rg;
            // Bend the reflected tube at the glass seam, on the art's pixel grid.
            float d = abs(p.x - .5*size.x - neonX + (p.y-size.y+16.) * mix(.32,-.46,panel.r));
            float band = 1.-smoothstep(.6, 4.8, d);
            float spill = 1.-smoothstep(1., 9., d);
            float shine = night * (.72*band + .28*spill) * dot(panel,vec2(.72,.48));
            outgoingLight = mix(outgoingLight, vec3(.09,.84,1.), shine);
          }
          #include <opaque_fragment>`);
    };
  }
  // V3FX: reflect the live wheel frame about the line through both tire
  // contacts, in pack-m texels. Pedicabs have baked streaks below the axles.
  function roadCopy(c, a) {
    const pedicab = a.group.includes('pedicab'), scooter = a.group.includes('scooter');
    const left = a.lane === 'lane.1';
    const pivot = pedicab ? (left ? 29 : 11) : scooter ? 6 : a.w === 172 ? 26 : 28;
    const bottom = pedicab ? (left ? 47 : 50) : a.h / 2;
    const slope = pedicab ? (left ? .34 : .14) : scooter ? .24 : .19;
    const copy = card(c.tex, c.cols, c.rows, false, 0, true, true, true); // share the live frame, including the taxi stop
    const mat = copy.sp.material, patch = mat.onBeforeCompile, key = mat.customProgramCacheKey();
    copy.sp.renderOrder = -1;
    mat.customProgramCacheKey = () => key + '|road-copy';
    mat.onBeforeCompile = function (s, r) {
      patch.call(this, s, r);
      s.uniforms.tires = { value: new THREE.Vector4(pivot, bottom, slope, a.h / 2) };
      s.uniforms.frameWidth = { value: a.w / 2 };
      s.vertexShader = 'varying vec2 roadUV;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n roadUV = uv;');
      s.fragmentShader = 'varying vec2 roadUV; uniform vec4 tires; uniform float frameWidth; uniform mat3 mapTransform;\n' +
        s.fragmentShader.replace('#include <map_fragment>', `
          float x = floor(roadUV.x * frameWidth) + .5;
          float y = floor((1. - roadUV.y) * 2. * tires.w) + .5;
          float d = y - floor(tires.y - (x - tires.x) * tires.z + .5);
          if (d < 0.) discard;
          float grain = fract(sin(dot(vec2(floor(x*.18), y),vec2(17.2,81.1))) * 4234.);
          float row = fract(sin(y * 3.91) * 1573.);
          vec2 src = vec2(x + floor((row - .5) * min(5., d*.5) + .5), y - 2.45*d);
          if (min(src.x,src.y) < 0. || src.x >= frameWidth || src.y >= tires.w) discard;
          vec2 uv = vec2(src.x/frameWidth, 1.-src.y/tires.w);
          diffuseColor *= texture2D(map, (mapTransform * vec3(uv, 1.)).xy);
          diffuseColor.rgb = diffuseColor.rgb * vec3(.79,.74,1.) + vec3(.006,.002,.023);
          diffuseColor.a *= (1.-smoothstep(2.,tires.w*.68,d)) *
            mix(.59, .13+.38*step(.33,grain)*(.48+.52*row), smoothstep(0.,5.,d));
        `);
    };
    return copy;
  }
  async function vehicleCard(a) {
    const free = cardPool.get(a.id);
    if (free?.length) return free.pop();
    const tex = await sheet(PACK + a.file);
    if (!tex) return null;
    const c = card(tex, a.cols || 1, a.rows || 1, a.blend === 'plus-lighter', 0, false, true);
    c.a = a;
    if (q.get('carrefl') !== '0' && /\.(body|dropoff)$/.test(a.id)) c.copy = roadCopy(c, a);
    if (roadSun && q.get('a5') !== '0' && a.id.endsWith('.body') && cabins[a.group]) neonBand(c, a);
    return c;
  }
  async function spawnVehicle(lane, t) {
    const opts = [...vehicles.values()].filter((v) => v.lane === lane.id && v.body);
    if (!opts.length) return;
    const roll = Math.random();
    const kind = roll < 0.4 ? 'car' : roll < 0.62 ? 'taxi' : roll < 0.76 ? 'scooter' : roll < 0.88 ? 'police' : 'pedicab';
    const v = opts.find((o) => o.id.includes(`.${kind}.`)) || opts.find((o) => o.id.includes('.car.')) || opts[0];
    const parts = [];
    for (const key of ['body', 'dropoff', 'head', 'tail', 'red', 'blue']) if (v[key]) { const c = await vehicleCard(v[key]); if (c) parts.push({ k: key, c }); }
    traffic.push({ v, lane, parts, t0: t, held: 0, holding: false, done: false });
  }
  const ROAD = -0.36;
  // ---------- the 3D vehicles (3d-vehicles.js; owner, 22 Dec 2026: "remake the vehicles, and add more"). ?cars=old: the sprites ----------
  // speed against the lane's own, how often it comes (in a bag of 17+), what it does on the way
  const FLEET = { convertible: [1.05, 2], taxi: [1, 2, 'hold'], police: [1.12, 1], scooter: [1.05, 2], pedicab: [.52, 1], wedge: [1.35, 1], lowrider: [.62, 1], limo: [.8, 1], partybus: [.66, 1],
    cafecito: [.78, 1, 'hold'], icecream: [.72, 1, 'hold'], lifeguard: [1, 1], surfvan: [.9, 1], golfcart: [.62, 1], sidecar: [1.05, 1], baaexpress: [.92, 1], towtruck: [.8, 1] };
  let fleet = null, bag = [];
  if (makeCars) makeCars({ layer, road: ROAD, occl, sun: roadSun || { value: 0 } }).then((f) => { fleet = f; }).catch((e) => console.warn('vehicles', e));
  const rides = [];
  function drive(lane, t, id) {
    if (!id) { if (!bag.length) { for (const k of fleet.ids) for (let i = 0; i < (FLEET[k]?.[1] ?? 1); i++) bag.push(k); bag.sort(() => Math.random() - .5); }
      let i = bag.findIndex((k) => !rides.some((r) => r.car.id === k)); id = bag.splice(Math.max(0, i), 1)[0]; }
    const [q0, q1] = lane.path, a = planeAt(q0[0], q0[1], ROAD), b = planeAt(q1[0], q1[1], ROAD), len = a.distanceTo(b), car = fleet.get(id), out = car.len / 2 + 1;
    const [pace, , stop] = FLEET[id] || [1];
    const top = len / ((lane.duration_frames || 120) / (lane.fps || 12)) * pace;
    let from = -out; for (const r of rides) if (r.lane === lane) from = Math.min(from, r.s - (r.car.len + car.len) / 2 - 1.5);   // (never inside the last one in)
    rides.push({ car, lane, a, dir: b.clone().sub(a).divideScalar(len), len, s: from, out, v: top, top, yaw: Math.atan2(-(b.z - a.z), b.x - a.x), hold: stop ? len * (.40 + .22 * Math.random()) : Infinity, wait: id === 'taxi' ? 2.6 : 5, t0: t, seed: Math.random() * 9 });
  }
  const px = new THREE.Vector3();
  function stepRides(t, dt) {
    const xing = window.Beach?.crossing; fleet.shared.beat.value = beatAt(t); fleet.tick(t / 1000);
    for (const r of rides) {
      const { car } = r; let room = Infinity;   // free road ahead: the vehicle in front, the crosswalk with people on it, its own stop
      for (const o of rides) if (o !== r && o.lane === r.lane && o.s > r.s) room = Math.min(room, o.s - r.s - (o.car.len + car.len) / 2 - 1.1);
      const cx = r.lane.path[0][0] + (r.lane.path[1][0] - r.lane.path[0][0]) * r.s / r.len, cy = r.lane.path[0][1] + (r.lane.path[1][1] - r.lane.path[0][1]) * r.s / r.len, right = r.dir.x > 0;
      if (xing) { const gap = ((right ? xing.x0 - cx : cx - xing.x1) * k - car.len / 2 * .92) / .92; if (gap > -1 && cy > xing.y0 - 60 && cy < xing.y1 + 60) room = Math.min(room, gap - .5); }
      if (r.s < r.hold && r.wait > 0) room = Math.min(room, r.hold - r.s); else if (r.wait > 0) { r.wait -= dt; room = 0; }
      const want = room <= .02 ? 0 : Math.min(r.top, Math.sqrt(2 * 5 * Math.max(0, room))), was = r.v; r.v = want < r.v ? Math.max(want, r.v - 14 * dt) : Math.min(want, r.v + 4.5 * dt); if (r.hold - r.s < .06 && r.wait > 0) r.hold = r.s;
      r.waiting = r.v < .3; r.s += r.v * dt; if (r.s > r.len + r.out) { r.done = true; continue; }
      const x = r.a.x + r.dir.x * r.s, z = r.a.z + r.dir.z * r.s, T_ = t / 1000 + r.seed, move = Math.min(1, r.v / 3), acc = dt > 0 ? (r.v - was) / dt : 0;
      r.pitch = (r.pitch || 0) + (Math.max(-6, Math.min(6, acc)) * .010 - (r.pitch || 0)) * Math.min(1, dt * 7);
      let front = r.pitch + .012 * Math.sin(T_ * 9.1) * move, rear = -r.pitch + .012 * Math.sin(T_ * 9.1 - 1.3) * move, roll = .004 * Math.sin(T_ * 3.7) * move;
      if (car.id === 'lowrider') { const b = beatAt(t), h = Math.pow(Math.abs(Math.sin(Math.PI * b / 2)), .7), on = Math.sin(T_ * .55) > -.35 ? 1 : 0; r.lift = (r.lift || 0) + (on - (r.lift || 0)) * Math.min(1, dt * 3); front += r.lift * .30 * h; rear += .03 * r.lift; }
      if (car.id === 'partybus') { const h = .035 * Math.exp(-(beatAt(t) % 1) * 4); front += h; rear += h; }
      car.u.ride.value.set(front, rear, roll, car.len); car.place(x, z, r.yaw, r.s); car.show(true); car.wz(Math.round(cy) * 8);
      const w = (car.len * .92 + 1.9) / k, h = (car.high + 1.1) / k; r.box = [cx - w / 2, cy + 40 - h, cx + w / 2, cy + 40, Math.round(cy)];
    }
    for (let i = rides.length - 1; i >= 0; i--) if (rides[i].done) { rides[i].car.free(); rides.splice(i, 1); }
  }
  function stepTraffic(t, dt) {
    if (makeCars) {
      if (!fleet) return;
      for (const lane of lanes.values()) {
        if (!laneNext.has(lane.id)) laneNext.set(lane.id, t + rnd(1, 7) * 1000);
        if (t > laneNext.get(lane.id) && !window.Beach?.crossing && !rides.some((r) => r.lane === lane && r.s < r.out + 6)) { drive(lane, t); laneNext.set(lane.id, t + rnd(6, 16) * 1000); }
      }
      stepRides(t, dt); return;
    }
    for (const lane of lanes.values()) {
      if (!laneNext.has(lane.id)) laneNext.set(lane.id, t + rnd(2, 10) * 1000);
      if (t > laneNext.get(lane.id) && !window.Beach?.crossing) { spawnVehicle(lane, t); laneNext.set(lane.id, t + rnd(7, 22) * 1000); }
    }
    // M45: chatters crossing to the beach (the page's look-02, index.html stepTraffic): cars wait before the crosswalk
    const xing = window.Beach?.crossing;
    for (const tr of traffic) {
      const L = tr.lane, dur = (L.duration_frames || 120) / (L.fps || 12) * 1000 / (tr.v.body?.speed || 1), hold = tr.v.dropoff && L.taxi_hold;
      let u = (t - tr.t0 - tr.held) / dur;
      if (xing && !tr.holding) {
        const [q0, q1] = L.path, dir = Math.sign(q1[0] - q0[0]) || 1, cx = q0[0] + (q1[0] - q0[0]) * u, cy = q0[1] + (q1[1] - q0[1]) * u;
        const gap = dir > 0 ? xing.x0 - cx : cx - xing.x1;
        if (gap > 0 && gap < 260 && cy > xing.y0 && cy < xing.y1) { tr.held += dt * 1000; u = (t - tr.t0 - tr.held) / dur; tr.waiting = true; } else tr.waiting = false;
      } else tr.waiting = false;
      if (hold && !tr.holdDone && u >= hold.at) { if (!tr.holding) { tr.holding = true; tr.hs = t; } u = hold.at; if (t - tr.hs > (hold.frames / 12) * 1000) { tr.holdDone = true; tr.holding = false; tr.held += t - tr.hs; } }
      if (u > 1) { tr.done = true; continue; }
      const [p0, p1] = L.path, x = p0[0] + (p1[0] - p0[0]) * u, y = p0[1] + (p1[1] - p0[1]) * u;
      const ax = tr.v.anchor?.[0] ?? L.anchor[0], ay = tr.v.anchor?.[1] ?? L.anchor[1], dx = x - ax, dy = y - ay;
      // the sprites stand at the road point under the body's lowest row, so the road never covers their wheels
      const by = tr.v.body.y + dy + tr.v.body.h - 4, p = planeAt(x, by, ROAD);
      const roll = Math.floor(((t - tr.t0) / 1000) * 12);
      for (const { k: key, c } of tr.parts) {
        const a = c.a;
        let f = 0, show = true;
        if (key === 'body') { show = !tr.holding; f = tr.holding ? 0 : roll % (a.frames || 1); }
        else if (key === 'dropoff') { show = tr.holding; f = tr.holding ? Math.min(a.frames - 1, Math.floor(((t - tr.hs) / 1000) * 12)) : 0; }
        else if (key === 'red' || key === 'blue') f = roll % (a.frames || 1);
        c.show(show);
        c.frame(f);
        // The two blue road apertures in makeFixtureField, in stage pixels.
        // Follow position rather than time so a stopped car holds the glint.
        if (c.neon) c.neon.value = ((x < 1242 ? 824 : 1660) - x) * .5;
        c.place(p, x, by, a.x + dx, a.y + dy, a.w, a.h);
        if (c.copy) {
          c.copy.show(show);
          c.copy.wz(Math.round(y) * 8 - 1);
          // Keep the same top and extend by one frame below it.
          c.copy.place(p, x, by, a.x + dx, a.y + dy, a.w, a.h * 2);
        }
        c.box = show ? [a.x + dx, a.y + dy, a.x + dx + a.w, a.y + dy + a.h, Math.round(y)] : null;   // (M47: the page's markHoldouts box)
        c.wz(Math.round(y) * 8);   // (M47c: the page's z-index, index.html stepTraffic)
      }
    }
    for (let i = traffic.length - 1; i >= 0; i--) if (traffic[i].done) {
      for (const { c } of traffic[i].parts) { c.show(false); c.copy?.show(false); c.box = null; (cardPool.get(c.a.id) || cardPool.set(c.a.id, []).get(c.a.id)).push(c); }
      traffic.splice(i, 1);
    }
  }
  // ---------- club-life-a pieces (beach-life.js stepClub) ----------
  const life = {};
  const clips = new Map();
  async function lifePiece(id) {
    const a = lifeM?.assets?.find((x) => x.id === id);
    if (!a) return null;
    const tex = await sheet(LIFE + a.file);
    if (!tex) return null;
    for (const cl of a.clips) clips.set(`${id}.${cl.name}`, { ...cl, anchor: cl.anchor_stage_px || a.anchor_stage_px, cellW: a.cell_px[0] * 2, cellH: a.cell_px[1] * 2, cols: a.cols });
    const c = card(tex, a.cols, a.rows, false, 0, false, true);
    return { c, a };
  }
  const ph = (cl, from, t) => Math.floor(((t - from) / 1000) * (cl.fps || 12));
  // draw clip `name` frame `f` with its anchor at stage (x, y); the 3D anchor `p` (default: the room under x, y)
  // wz (M47c): the sprite's depth line as beach-life.js puts it (zAt: 1/8 px + 12; null: at y)
  const zAt = (y) => Math.round(y * 8) + 12;
  function put(o, name, f, x, y, p, level = 1, wz = null) {
    const cl = clips.get(name);
    if (!cl) return;
    if (LIT && (o === life.ibis || o === life.frog)) staffLight(o.c, o === life.ibis ? house.ltRight : house.ltLeft);
    o.c.wz(wz ?? zAt(y));
    const n = cl.frames || 1, i = ((f % n) + n) % n;
    o.c.frame(cl.row * cl.cols + i);
    o.c.place(p || roomAt(x, y), x, y, x - cl.anchor[0], y - cl.anchor[1], cl.cellW, cl.cellH);
    o.c.show(true, level);
  }
  const floorP = (x, y) => roomAt(x, y);
  const comingTo = (x, y, r) => walkerList().some((w) => { const [px, py] = posOf(w), [gx, gy] = goalOf(w); return Math.hypot(px - x, py - y) < r / 2 || Math.hypot(gx - x, gy - y) < r; });
  const settledNear = (x, y, r) => walkerList().some((w) => !w.jan && settled(w) && Math.hypot(w.at.x - x, w.at.y - y) < r);
  function walkPath(o, dt, speed) {
    let [x, y] = o.at; let left = speed * dt, dx = 0, dy = 0;
    while (o.i < o.path.length && left > 0) {
      const [tx, ty] = o.path[o.i], ex = tx - x, ey = ty - y, d = Math.hypot(ex, ey);
      if (d > 0.01) { dx = ex; dy = ey; }
      if (d <= left) { x = tx; y = ty; left -= d; o.i++; } else { x += (ex / d) * left; y += (ey / d) * left; left = 0; }
    }
    o.at = [x, y]; if (dx || dy) o.dir = [dx, dy];
    return o.i >= o.path.length;
  }
  const dirOf = (dx, dy) => `${dy < 0 ? 'n' : 's'}${dx < 0 ? 'w' : 'e'}`;
  function stepFrog(o, t) {
    const [x, y] = o.a.placement.feet_xy_stage;
    const beat = ((t - o.t0) / 60000) * BPM, phrase = Math.floor(beat / 16);
    const playing = phrase % 3 !== 2 && walkers.size >= 3;   // two phrases on, one off (and only with a crowd)
    if (playing) put(o, 'frog.play', Math.floor(((beat % 2) / 2) * clips.get('frog.play').frames), x, y, o.p);
    else put(o, 'frog.idle', 0, x, y, o.p);
  }
  function stepBalloons(o, t) { const [x, y] = o.a.placement.tie_xy_stage; put(o, 'balloons.sway', ph(clips.get('balloons.sway'), 0, t), x, y, o.p, 1, zAt(o.a.depth?.preview_y || y) + 1); }
  function stepPelican(o, t) {
    const P = o.a, [x, y] = P.placement.perch_xy_stage;
    if (o.act === 'idle' && t > o.next) { o.act = ['shift', 'pouch', 'wing'][Math.floor(Math.random() * 3)]; o.t0 = t; }
    const cl = clips.get(`pelican.${o.act}`);
    if (o.act !== 'idle' && ph(cl, o.t0, t) >= cl.frames) { o.act = 'idle'; o.t0 = t; o.next = t + rnd(...(P.timing?.gesture_interval_s || [14, 30])) * 1000; }
    put(o, `pelican.${o.act}`, ph(clips.get(`pelican.${o.act}`), o.t0, t), x, y, o.p, 1, zAt(o.a.depth?.post_base_y || y) + 1);
  }
  function stepIbis(o, t, dt) {
    const P = o.a.placement, T = o.a.timing || {}, [sx, sy] = P.seat_xy_stage, sitZ = zAt(o.a.depth?.seated_sort_y || sy + 37);
    if (o.st === 'sit' || o.st === 'fan') {
      if (comingTo(sx, sy, 32)) { o.st = 'hop'; o.t0 = t; }
      else if (o.st === 'sit' && t > o.next) { o.st = 'fan'; o.t0 = t; }
      else if (o.st === 'fan' && t - o.t0 > (T.fan_s || 1.8) * 1000) { o.st = 'sit'; o.next = t + rnd(...(T.fan_interval_s || [11, 25])) * 1000; }
      if (o.st !== 'hop') { const cl = clips.get(o.st === 'fan' ? 'ibis.fan' : 'ibis.idle'); put(o, cl === clips.get('ibis.fan') ? 'ibis.fan' : 'ibis.idle', o.st === 'fan' ? Math.min(cl.frames - 1, ph(cl, o.t0, t)) : 0, sx, sy, o.p, clamp((t - (o.back || 0)) / 1000, 0, 1), sitZ); }
    }
    if (o.st === 'hop') {
      const cl = clips.get('ibis.hop_off'), [[x0, y0], [x1, y1]] = P.hop_from_to_xy_stage, u = clamp((t - o.t0) / ((T.hop_s || 0.7) * 1000), 0, 1);
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 10;
      put(o, 'ibis.hop_off', Math.min(cl.frames - 1, ph(cl, o.t0, t)), x, y, o.p.clone().lerp(floorP(x1, y1) || o.p, u), 1, u < 0.5 ? sitZ : zAt(y1));
      if (u >= 1) Object.assign(o, { st: 'walk', path: P.walk_away_xy_stage.slice(1), i: 0, at: P.walk_away_xy_stage[0].slice(), t0: t });
    } else if (o.st === 'walk') {
      const done = walkPath(o, dt, T.walking_speed_stage_px_s || 48), end = P.walk_away_xy_stage[P.walk_away_xy_stage.length - 1];
      put(o, 'ibis.walk_away', ph(clips.get('ibis.walk_away'), o.t0, t), o.at[0], o.at[1], floorP(o.at[0], o.at[1]), clamp(Math.hypot(o.at[0] - end[0], o.at[1] - end[1]) / 30, 0, 1));
      if (done) { o.st = 'away'; o.free = 0; o.c.show(false); }
    } else if (o.st === 'away') {   // back on its cushion once the seat has been free for 60-120 s
      if (comingTo(sx, sy, 40)) o.free = 0; else if (!o.free) o.free = t + rnd(60000, 120000);
      if (o.free && t > o.free) { o.st = 'sit'; o.back = t; o.next = t + rnd(5000, 15000); }
    }
  }
  function stepSkater(o, t, dt) {
    const P = o.a.placement, T = o.a.timing || {}, lane = P.lane_west_to_east_xy_stage, ext = P.east_clip_extension_xy_stage;
    if (o.st === 'off') {
      o.c.show(false);
      if (t < o.next) return;
      const inbound = [...ext].reverse().concat([...lane].reverse());
      Object.assign(o, { st: 'in', path: inbound.slice(1), i: 0, at: inbound[0].slice(), t0: t });
    }
    const v = T.glide_speed_stage_px_s || 92;
    const feet = (x, y) => roomAt(x, y) || planeAt(x, y, ROAD + .15);
    if (o.st === 'turn') {
      put(o, 'skater.stride_left', 0, o.at[0], o.at[1], feet(o.at[0], o.at[1]));
      if (t - o.t1 > (T.turnaround_pause_s || 0.4) * 1000) Object.assign(o, { st: 'out', path: lane.slice(1).concat(ext.slice(1)), i: 0, t0: t });
      return;
    }
    const turn = lane[0], dTurn = Math.hypot(o.at[0] - turn[0], o.at[1] - turn[1]);
    const done = walkPath(o, dt, o.st === 'in' ? Math.max(18, v * Math.min(1, dTurn / 60)) : v);
    const name = o.st === 'in' ? 'skater.stride_left' : 'skater.stride_right';
    put(o, name, ph(clips.get(name), o.t0, t), o.at[0], o.at[1], feet(o.at[0], o.at[1]));
    if (done && o.st === 'in') { o.st = 'turn'; o.t1 = t; }
    else if (done) { o.st = 'off'; o.next = t + rnd(...(T.interval_s || [60, 120])) * 1000; o.c.show(false); }
  }
  function stepRaccoon(o, t, dt) {
    const R = o.a, T = R.timing || {}, routes = R.placement.routes;
    if (o.st === 'home') {
      o.c.show(false);
      if (t < o.next) return;
      const r = routes.find((x) => settledNear(x.table_drink_xy_stage[0], x.table_drink_xy_stage[1], 75));
      if (!r) { o.next = t + 4000; return; }
      Object.assign(o, { st: 'out', route: r, path: r.outbound_xy_stage.slice(1), i: 0, at: r.outbound_xy_stage[0].slice(), t0: t, dir: [1, 1] });
    }
    const v = T.walking_speed_stage_px_s || 52;
    if (o.st === 'out' || o.st === 'back') {
      const done = walkPath(o, dt, v), loaded = o.st === 'out', d = dirOf(o.dir[0], o.dir[1]);
      const name = `raccoon.walk_${d}_${loaded ? 'loaded' : 'return'}`;
      const fade = o.st === 'out' ? clamp((t - o.t0) / 400, 0, 1) : clamp(Math.hypot(o.at[0] - o.home[0], o.at[1] - o.home[1]) / 24, 0, 1);
      put(o, name, ph(clips.get(name), o.t0, t), o.at[0], o.at[1], floorP(o.at[0], o.at[1]), fade);
      if (done && o.st === 'out') { o.st = 'serve'; o.t1 = t; }
      else if (done) { o.st = 'home'; o.next = t + rnd(...(T.cooldown_s || [35, 65])) * 1000; o.c.show(false); }
    } else if (o.st === 'serve') {
      const f = (o.route.service_facing || 'NE').toLowerCase(), name = `raccoon.handoff_${f}`, cl = clips.get(name);
      put(o, name, Math.min(cl.frames - 1, ph(cl, o.t1, t)), o.at[0], o.at[1], floorP(o.at[0], o.at[1]));
      if (t - o.t1 > (T.handoff_s || 1.2) * 1000 + 300) {
        o.home = o.route.outbound_xy_stage[0];
        Object.assign(o, { st: 'back', path: o.route.outbound_xy_stage.slice(0, -1).reverse(), i: 0, t0: t });
      }
    }
  }

  // ---------- build ----------
  await Promise.all([
    mascot('sheep', 513, 470, [[513, 420], [513, 528]]),     // between the sign wall and the DJ console
    mascot('cat', 1234, 380, [[1234, 335], [1234, 412]]),    // between the backbar and the bar counter
    mascot('bouncer', 946, 920, -0.15, 1 - 38 / 49),   // (M42: without the reflection under the feet, see card())
    mascot('vendor', 448, 1018, -0.15, 1 - 55 / 82),
  ]);
  const vIdle = byId.get(manifest.assets.find((a) => a.group === 'mascot.vendor' && a.state === 'idle')?.id);
  const vendorSpot = vIdle ? [vIdle.x + vIdle.w / 2, vIdle.y + vIdle.h] : null;
  // L2: use the same fixed ray and cropped reflection as F2. The reach needs 16 extra pixels at right.
  const street = { checked: -Infinity, checks: 0, flights: 0, sold: 0, flight: 0, nextFlight: 0 };
  const art = enabled('wristband') || enabled('napkin') ? await library() : null;
  async function piece(id, cut = 0, soft = false) {
    const a = art?.[id], tex = a && await sheet(root + a.file);
    return tex && card(tex, a.cols, a.rows, false, cut, soft, !cut);
  }
  const check = enabled('wristband') && await piece('wristband', 1 - 44 / 55);
  if (check) check.place(roomAt(946, 920, -.15), 946, 920, 902, 816, 104, 110);
  function wristband(t) {
    if (!check || !mascots.bouncer) return false;
    street.checked = t; street.checks++;
    return true;
  }
  const paper = enabled('napkin') && await piece('napkin');
  const shade = paper && await piece('shadow', 0, true);
  function napkin(t) {
    if (!paper || !shade) return;
    if (!vendorOn || window.Beach?.active) street.sold = street.flight = 0;
    if (street.sold && t > street.sold && !street.flight && hooks.gust?.(t, 461) > .18) {
      street.flight = t; street.sold = 0; street.flights++;
      street.nextFlight = t + 180_000 + Math.random() * 120_000; // L2: only a new sale after 3–5 min can arm another
    }
    const age = t - street.flight;
    if (!street.flight || age > 4900) {
      street.flight = 0; paper.show(false); shade.show(false); return;
    }
    // Two hops over the rail, then fold up against the cane. Keep the shadow on the ground.
    const u = Math.min(1, age / 2800), first = u < .54;
    const v = first ? u / .54 : (u - .54) / .46;
    // At the snag, in front of the cane (905) but still behind the rail (934).
    const x = 469 + 92 * u, y = first ? 963 - 46 * v : 917 - 8 * v;
    const h = (first ? 41 * (1 - v) : 68 * v) + (first ? 77 : 51) * Math.sin(Math.PI * v);
    const z = Math.round(y * 8);
    paper.place(planeAt(x, y, 0), x, y, x - 13, y - h - 13, 26, 26);
    paper.wz(z); paper.frame(u < 1 ? Math.round(1.5 - 1.5 * Math.cos(age / 124)) : 0);
    paper.show(age < 4900);
    shade.place(planeAt(x, y, 0), x, y, x - 13, y - 7, 26, 14);
    shade.wz(z - 1); shade.show(true, .52 - Math.min(.38, h / 180));
  }
  // music-clock and ambient loops on the room's own props (pulled a little toward the viewer, over the model's prop)
  const loops = [];
  for (const [id, ax, ay, back, plane] of [
    ['loop.deck-1-platter', 495, 550, -0.25], ['loop.deck-2-platter', 589, 458, -0.25], ['loop.deck-speaker-1', 490, 547, -0.25], ['loop.deck-speaker-2', 603, 527, -0.25],
    ['loop.jukebox-bubble-1-1', 659, 515, -0.2], ['loop.jukebox-bubble-1-2', 662, 477, -0.2], ['loop.jukebox-bubble-1-3', 660, 463, -0.2],
    ['loop.jukebox-bubble-2-1', 713, 520, -0.2], ['loop.jukebox-bubble-2-2', 706, 478, -0.2], ['loop.jukebox-bubble-2-3', 708, 463, -0.2],
    ['loop.table-flame-1385', 1390, 410, -0.2], ['loop.table-flame-1479', 1479, 537, -0.2], ['loop.table-flame-1503', 1492, 642, -0.2], ['loop.table-flame-1769', 1761, 569, -0.2],
    ['loop.bay-searchlight', 1601, 70, 0], ['loop.mirror-ball-dots', 647, 790, 0, 0.012],
  ]) {
    // F3: the lounge reflection has partial alpha. Preserve the flame clock and anchor.
    const opts = loungeFlame && id === 'loop.table-flame-1479' ? { image: loungeFlame, soft: true } : { plane };
    const c = await packPiece(id, ax, ay, back, opts); if (c) loops.push(c);
  }
  if (lifeM) {
    const make = async (id, extra) => { const o = await lifePiece(id); if (o) life[id] = Object.assign(o, extra); };
    await make('frog', { t0: performance.now() });
    await make('balloons', {});
    await make('pelican', { act: 'idle', t0: performance.now(), next: performance.now() + rnd(14000, 30000) });
    await make('ibis', { st: 'sit', next: performance.now() + rnd(11000, 25000), t0: 0, free: 0 });
    await make('skater', { st: 'off', next: performance.now() + rnd(15000, 45000) });
    await make('raccoon', { st: 'home', next: performance.now() + rnd(10000, 30000) });
    if (life.frog) life.frog.p = roomAt(...life.frog.a.placement.feet_xy_stage);
    if (life.balloons) life.balloons.p = roomAt(...life.balloons.a.placement.tie_xy_stage, 0.05);
    if (life.pelican) life.pelican.p = roomAt(...life.pelican.a.placement.perch_xy_stage, 0.05);
    if (life.ibis) life.ibis.p = roomAt(...life.ibis.a.placement.seat_xy_stage, 0.1);
  }

  // ---------- M42: the rest of the club page's moving pieces (stepMotion, the light director's sweeps, stepWeather) ----------
  // A piece lying on a level surface (a truss beam on the floor, rain over the road, boat lights on the bay) is anchored at
  // the middle of its rectangle's bottom row on that plane and pulled a little toward the viewer, so it stands in front of
  // the surface and behind anything nearer.
  async function flatPiece(id, h, back = -0.3, soft = false) {
    const a = byId.get(id); if (!a) return null;
    const ax = a.x + a.w / 2, ay = a.y + a.h - 1;
    return packPiece(id, ax, ay, 0, { at: planeAt(ax, ay, h).addScaledVector(view, back), soft });
  }
  // a piece on a prop (the jukebox, the booth table, the press), anchored on the prop at (ax, ay); far: the sky
  async function propPiece(id, ax, ay, back = -0.25, soft = false) {
    const a = byId.get(id); if (!a) return null;
    ax ??= a.x + a.w / 2; ay ??= a.y + a.h / 2;
    let at = roomAt(ax, ay, back);
    if (!at) { ray.setFromCamera(new THREE.Vector2((ax / W) * 2 - 1, 1 - (ay / H) * 2), pageCam); at = ray.ray.origin.clone().addScaledVector(ray.ray.direction, 220); }
    return packPiece(id, ax, ay, 0, { at, soft });
  }
  const extra = { sweeps: [], rain: [], boats: [], clouds: [], moths: [] };
  const FLOOR = 0.008, BAY = -1.5;
  // the six truss heads sweep the floor (48-frame loops on the 12 fps clock, each head 7 frames on), the beams pulse on the
  // beat (0.6 + 0.4 kick); the head art turns over the model's head, the additive beam lies on the floor. The sweeps'
  // `undercolor` (the club page's pre-lit floor under the beam) is left out: it would paint the page's floor over the 3D one
  if (!LIT) for (const g of ['spot.1.1', 'spot.1.2', 'spot.1.3', 'spot.2.1', 'spot.2.2', 'spot.2.3']) {
    const head = await propPiece(`sweep.${g}.head`, undefined, undefined, -0.3), beam = await flatPiece(`sweep.${g}.beam`, FLOOR, -0.4);
    // M42b: the beam's light lies on the floor under everyone standing in it, as on the club page (its sweeps are drawn
    // into the room canvas, under the frog and the chatters): drawn before the other sprites, which cover it. Pulled
    // toward the viewer it had been drawn over the bongo frog and washed it out
    if (beam) beam.sp.renderOrder = -1;
    if (head || beam) extra.sweeps.push({ head, beam });
  }
  for (let i = 1; i <= 8; i++) { const c = await flatPiece(`loop.road-rain-shower-strip-${i}`, ROAD, -0.4, true); if (c) extra.rain.push(c); }
  for (let i = 1; i <= 3; i++) { const c = await flatPiece(`loop.road-ripple-${i}`, ROAD, -0.2, true); if (c) extra.rain.push(c); }
  for (let i = 1; i <= 2; i++) { const c = await flatPiece(`loop.bay-boat-lights-${i}`, BAY, -0.3); if (c) extra.boats.push(c); }
  for (let i = 1; i <= 3; i++) { const c = await propPiece(`loop.sky-cloud-${i}`, undefined, undefined, 0, true); if (c) extra.clouds.push(c); }
  for (let i = 1; i <= 2; i++) { const c = await propPiece(`loop.lamp-moth-${i}`, undefined, undefined, -0.4); if (c) extra.moths.push(c); }
  const record = await propPiece('loop.jukebox-record', 678, 500, -0.3);
  const sparkler = await propPiece('loop.vip-sparkler', undefined, undefined, -0.25);
  const dominoes = await propPiece('loop.booth-dominoes-hand', undefined, undefined, -0.25);
  const press = await propPiece('loop.bar-lime-press', undefined, undefined, -0.25);
  for (const c of [record, sparkler, dominoes]) if (c) c.level = 0;
  // M43: the limbo set (the page's event.limbo loops: the near stand, the set and the crossbar) stands on the dance floor
  // while the limbo event plays; the drain steam rises off the road and the haze hangs under the truss (the page's two
  // see-through overlays, here soft cards standing in the room at the drain and over the middle of the dance floor, so
  // nearer chatters are in front of them and the room behind is hazed)
  const limboSet = [];
  // F1: the reflection belongs to the wet floor. It never writes depth or contributes to a holdout.
  const bar = byId.get('loop.limbo-crossbar');
  if (bar) {
    const reflection = await packPiece(bar.id, bar.x + bar.w / 2, bar.y + bar.h - 2, -0.1,
      { image: limboImage('limbo-reflection'), soft: true });
    if (reflection) {
      reflection.a = { ...bar, id: 'limbo-reflection' }; reflection.level = 0; reflection.sp.renderOrder = -1;
      limboSet.push(reflection);
    }
  }
  for (const id of ['loop.limbo-set', 'loop.limbo-crossbar', 'loop.limbo-near-stand']) {
    const a = byId.get(id); if (!a) continue;
    const c = await packPiece(id, a.x + a.w / 2, a.y + a.h - 2, -0.1, { image: limboImage(id) });
    if (c) { c.level = 0; limboSet.push(c); }
  }
  let limboOn = false;
  const steam = q.get('steam') === '0' ? null : await packPiece('loop.road-drain-steam', 1217, 905, 0, { plane: ROAD, soft: true });
  const haze = q.get('haze') === '0' ? null : await packPiece('loop.truss-floor-haze', 650, 650, 0, { soft: true });
  // M45: as the page draws them into its room picture (index.html stepArt, under the chatters and the walk-behind pieces):
  // over the room, under every chatter, shadow, reflection and sprite, with no depth test, so the cards no longer cut
  // through the truss, the DJ booth and the road (the dark cyan bar at the truss foot was that cut)
  for (const c of [steam, haze]) if (c) { c.sp.renderOrder = -2; c.sp.material.depthTest = false; }
  // M46: the page draws a walk-behind piece over the room picture (so over the steam and the haze) only while someone stands
  // behind it (index.html markHoldouts: a chatter's box behind the piece and overlapping it); then the lamp post's base is
  // over the steam, the truss over the haze. Here each card carries a mask: the shown pieces' own pixels over its
  // rectangle, redrawn when the set of shown pieces changes (checked twice a second)
  const HOLD_SKIP = /bar-stair-[0-9]|Bar stair|west-return|West return|mascot-vendor/i;
  async function holdMask(c) {
    if (!c) return null;
    const a = c.a, pieces = [];
    for (const h of manifest.assets) {
      if ((h.role || h.kind) !== 'walker-holdout' || HOLD_SKIP.test(`${h.id} ${h.name || ''}`)) continue;
      if (h.x >= a.x + a.w || h.x + h.w <= a.x || h.y >= a.y + a.h || h.y + h.h <= a.y) continue;
      const img = await loadImage(PACK + h.file);
      if (img) pieces.push({ h, img, z: Math.round(h.base_y ?? h.y + h.h), need: false });
    }
    const cv = document.createElement('canvas'); cv.width = Math.ceil(a.w / 2); cv.height = Math.ceil(a.h / 2);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace; tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
    const mat = c.sp.material, prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      prev(sh, r);
      sh.uniforms.clubHold = { value: tex };
      sh.vertexShader = 'varying vec2 clubHoldUv;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n clubHoldUv = uv;');
      sh.fragmentShader = 'uniform sampler2D clubHold; varying vec2 clubHoldUv;\n' + sh.fragmentShader.replace(/}\s*$/, ' gl_FragColor.a *= 1. - texture2D(clubHold, clubHoldUv).a;\n}');
    };
    const key0 = mat.customProgramCacheKey();
    mat.customProgramCacheKey = () => `${key0}-hold-${a.id}`;
    mat.needsUpdate = true;
    let drawn = '';
    const st = function step() {
      const boxes = [];
      for (const w of walkerList()) {
        if (!w.feet || w.hidden || w.over) continue;
        const sc = w.s || 1, hw = (88 * sc) / 2 + 40, dy = w.at?.y ?? w.y;
        boxes.push([w.x - hw, w.y - (w.emH || 60) * sc - 20, w.x + hw, w.y + 26, Math.round(dy)]);
      }
      let key = '';
      for (const p of pieces) {
        const h = p.h;
        p.need = boxes.some((b) => b[4] < p.z && b[0] < h.x + h.w && b[2] > h.x && b[1] < h.y + h.h && b[3] > h.y);
        key += p.need ? '1' : '0';
      }
      if (key === drawn) return;
      drawn = key;
      const g = cv.getContext('2d');
      g.clearRect(0, 0, cv.width, cv.height);
      for (const p of pieces) if (p.need) g.drawImage(p.img, (p.h.x - a.x) / 2, (p.h.y - a.y) / 2, p.h.w / 2, p.h.h / 2);
      tex.needsUpdate = true;
    };
    st.shown = () => pieces.filter((p) => p.need).map((p) => p.h.id);   // (debug: the pieces over the card now)
    st.id = a.id;
    return st;
  }
  const holdSteps = q.get('holdmask') === '0' ? [] : (await Promise.all([holdMask(steam), holdMask(haze)])).filter(Boolean);
  let holdAt = 0;
  // weather (stepWeather): a light shower now and then (45-90 s, fading in and out), then dry for 8-20 min; `?rain=1` keeps
  // it raining; the panel's `showers` setting off = no new showers
  const weather = { rain: 0, next: performance.now() + rnd(4, 12) * 60_000, until: 0, showers: true };
  const RAIN_Q = new URLSearchParams(location.search).get('rain') === '1';
  const pressAt = { t: -1e9 };
  let vipUntil = 0;
  const jukeSpot = [754, 529];
  function stepExtra(t, dt) {
    const k = tick12(t);
    let i = 0;
    for (const s of extra.sweeps) {
      const n = s.beam?.a.frames || s.head?.a.frames || 48, f = Math.floor(k + i * 7) % n, lv = 0.6 + 0.4 * kickEnv(beatAt(t) + i * 0.25);
      if (s.head) { s.head.frame(f); s.head.show(true); }
      if (s.beam) { s.beam.frame(f); s.beam.show(true, lv); }
      i++;
    }
    if (RAIN_Q) weather.until = t + 10_000;
    else if (!weather.showers && t >= weather.until) weather.next = t + rnd(8, 20) * 60_000;
    else if (t > weather.next) { weather.until = t + rnd(45, 90) * 1000; weather.next = weather.until + rnd(8, 20) * 60_000; }
    weather.rain += ((t < weather.until ? 1 : 0) - weather.rain) * (1 - 0.96 ** (dt * 30));
    for (const c of extra.rain) { c.frame(Math.floor(k) % (c.a.frames || 1)); c.show(weather.rain > 0.01, weather.rain); }
    for (const c of [...extra.boats, ...extra.clouds, ...extra.moths]) { c.frame(Math.floor(k) % (c.a.frames || 1)); c.show(true); }
    // the jukebox's record turns while someone stands at the jukebox
    const atJuke = walkerList().some((w) => !w.jan && w.pause > 0 && !w.to && Math.hypot(w.at.x - jukeSpot[0], w.at.y - jukeSpot[1]) < 130);
    const ease = (c, on, r) => { if (!c) return; c.level += ((on ? 1 : 0) - c.level) * r; c.frame(Math.floor(k) % (c.a.frames || 1)); c.show(c.level > 0.01, c.level); };
    ease(record, atJuke, 0.2);
    ease(sparkler, t < vipUntil, 0.15);   // F5: a gifted sub brings the VIP bottle's sparkler for 25 s
    ease(dominoes, settledNear(1761, 569, 95), 0.2);   // someone settled at booth 1769: a hand plays dominoes
    for (const c of limboSet) ease(c, limboOn, 0.12);
    if (t - holdAt > 500) { holdAt = t; for (const f of holdSteps) f(); }   // M46
    if (steam) { steam.frame(Math.floor(k) % (steam.a.frames || 1)); steam.show(true, 0.85); }
    if (haze) { haze.frame(Math.floor(k) % (haze.a.frames || 1)); haze.show(true, (0.55 + 0.25 * Math.sin(t / 7000)) * (LIT ? 1-house.ltDown.value : 1)); }
    if (press) {   // the lime press plays once when the cat pours
      const f = Math.floor(((t - pressAt.t) / 1000) * (press.a.fps || 12)), n = press.a.frames || 1;
      if (f >= 0 && f < n) { press.frame(f); press.show(true); } else press.show(false);
    }
  }

  let last = performance.now();
  function step(t) {
    const dt = Math.min(0.1, (t - last) / 1000); last = t;
    stepMascots(t);
    napkin(t); // L2
    stepTraffic(t, dt);
    for (const c of loops) {
      const a = c.a, n = a.frames || 1;
      c.frame(Math.floor(a.clock === 'music' ? musicTick(t) : tick12(t)) % n);
      if (LIT && a.id.startsWith('loop.table-flame-')) c.show(true, 1-house.ltDown.value);
      else if (LIT && a.id.startsWith('loop.jukebox-')) c.show(true, 1-.95*house.ltDown.value);
      else if (a.group === 'mirrorball') c.show(mirrorOn && (!LIT || house.ltDown.value < 1), (LIT ? 1-house.ltDown.value : 1) * (0.7 + 0.3 * kickEnv(beatAt(t))));
      else c.show(true);
    }
    if (life.frog) stepFrog(life.frog, t);
    if (life.balloons) stepBalloons(life.balloons, t);
    if (life.pelican) stepPelican(life.pelican, t);
    if (life.ibis) stepIbis(life.ibis, t, dt);
    if (life.skater) stepSkater(life.skater, t, dt);
    if (life.raccoon) stepRaccoon(life.raccoon, t, dt);
    stepExtra(t, dt);
  }
  // M42: hooks for the page: a gifted sub (VIP sparkler), the panel's showers switch, the bouncer's wave (door queue)
  const vip = () => { vipUntil = performance.now() + 25_000; };
  const setShowers = (on) => { weather.showers = on !== false; };
  const wave = () => { const m = mascots.bouncer; if (m) want(m, 'wave', performance.now(), 2600); };
  const states = () => ({ carsWaiting: traffic.filter((x) => x.waiting).length + rides.filter((r) => r.waiting).length, cars: traffic.length + rides.length, skater: life.skater?.st, raccoon: life.raccoon?.st, ibis: life.ibis?.st, cat: mascots.cat?.cur, sheep: mascots.sheep?.cur, bouncer: mascots.bouncer?.cur, vendor: mascots.vendor?.cur });
  // M43: the panel's switches (mirror ball, vendor), the limbo set, a mascot state asked for by an event, the page's hooks
  const settings = (v) => { mirrorOn = v.mirrorBall !== false; vendorOn = v.vendor !== false; };
  const setLimbo = (on) => { limboOn = !!on; };
  const hasLimbo = () => limboSet.length > 0;
  const wantState = (who, st, ms) => { const m = mascots[who]; if (m) want(m, st, performance.now(), ms); };
  // M47: for the names (3d-pieces.js, the page's walk-behind pieces): a pack loop's card now (the page's mover of a piece:
  // shown, and its frame), and the vehicles' boxes (the page's markHoldouts counts a vehicle behind a piece too)
  const cardById = new Map();
  const mover = (id) => {
    let c = cardById.get(id);
    if (c === undefined) { c = all.find((x) => x.a?.id === id && x.a.role !== 'traffic') || null; cardById.set(id, c); }
    return c ? { on: c.sp.visible, f: Math.max(0, c.f) } : null;
  };
  const trafficBoxes = () => {
    const out = [];
    for (const tr of traffic) if (!tr.done) for (const { c } of tr.parts) if (c.box) out.push(c.box);
    for (const r of rides) if (!r.done && r.box) out.push(r.box);
    if (street.flight) out.push([455, 796, 575, 973, 908]); // L2: keep rail masks active even on an empty sidewalk
    return out;
  };
  return { get fleet() { return fleet; }, rides, sendCar: (id, lane = 1) => fleet?.ids.includes(id) && drive([...lanes.values()][lane - 1], performance.now(), id), mover, trafficBoxes, holdMasks: () => holdSteps.map((f) => [f.id, f.shown()]), step, beatAt, kickEnv, musicTick, vip, setShowers, wave, weather, states, settings, setLimbo, hasLimbo, want: wantState, hooks, street, wristband, // L2
    count: () => all.filter((c) => c.sp.visible).length, sprites: all };
}
