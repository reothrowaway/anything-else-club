// /die in DGG chat (owner, 31 Dec 2026: "rework it so its not the same as the reeducation event but something unique"). DGG answers a /die
// with a line of its own ("got stomped by a dino"): the death plays out the way that line tells it. DGG doesn't publish its lines, so a
// line this file doesn't know gets one of the deaths at random, and DGG's words are always shown. Slapstick only, never anything
// a person would do to themselves.
//   dino       footsteps come closer, a giant foot comes down, the emote is a pancake
//   piano      a shadow grows, they look up too late
//   lightning  a cloud of their own, two bolts, a charred emote falls to ash
//   shark      a fin goes round them (through any floor), jaws come up and close
// All of them end the same: a small ghost goes up, the people around press F, a gravestone with their face stays for a while.
// makeDeaths(X): X = { THREE, scene (the people's scene), k (m per stage px), layer (the events' pictures), stage, near(w, n) }
export const DIE_MS = 7200;
const KINDS = ['dino', 'piano', 'lightning', 'shark'];
const TELL = [['dino', /dino|stomp|squash|trampl|crush|flatten|elephant|foot|step(ped)? on|t-?rex/i], ['shark', /shark|eaten|\beat|bit(ten)?\b|devour|swallow|drown|gator|croc|\bbear|wolf|whale|chomp/i],
  ['lightning', /light(n|en)ing|zap|electr|shock|struck|burn|fire|fried|toast|smit|\bash|lava|explo|blew|blown/i], ['piano', /piano|anvil|fell on|falling|crash|dropped|hit by|run over|\bbus\b|truck|\bcar\b|train|safe\b/i]];
export const deathKind = (line, wet) => TELL.find(([, re]) => re.test(line || ''))?.[0] || (wet ? 'shark' : null);

const clamp01 = (v) => Math.max(0, Math.min(1, v)), ease = (a, b, v) => { const x = clamp01((v - a) / (b - a)); return x * x * (3 - 2 * x); }, rnd = (a, b) => a + Math.random() * (b - a);

export function makeDeaths(X) {
  const { THREE, k, layer, stage } = X, PULL = X.viewDir.clone().multiplyScalar(-10);   // (toward the page camera: in front of light stands and people, at the same place in the picture)
  const st = document.createElement('style');
  st.textContent = `.die-cap { position: absolute; left: 0; top: 0; text-align: center; white-space: nowrap; font: 800 15px/1.15 Verdana, 'Segoe UI', sans-serif; color: #fff; -webkit-text-stroke: 4px #12081f; paint-order: stroke fill; }
  .die-cap b { font: 900 17px/1.1 Verdana, 'Segoe UI', sans-serif; }
  .die-word { position: absolute; left: 0; top: 0; font: 900 26px/1 'Arial Black', Verdana, sans-serif; white-space: nowrap; -webkit-text-stroke: 6px #12081f; paint-order: stroke fill; }`;
  document.head.append(st);
  // ---------- shapes: a few plain solids with the light painted on (the room is unlit) ----------
  const L = new THREE.Vector3(-0.62, 0.66, 0.42).normalize();
  function paint(g, dark, light, flat = true) {
    g = g.index ? g.toNonIndexed() : g; if (flat) g.computeVertexNormals();
    const n = g.attributes.normal, c = new Float32Array(n.count * 3), a = new THREE.Color(dark), b = new THREE.Color(light), o = new THREE.Color();
    for (let i = 0; i < n.count; i++) { const v = clamp01(0.42 + 0.58 * (n.getX(i) * L.x + n.getY(i) * L.y + n.getZ(i) * L.z)); o.lerpColors(a, b, Math.round(v * 5) / 5); o.toArray(c, i * 3); }
    for (const key of Object.keys(g.attributes)) if (key !== 'position') g.deleteAttribute(key);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
  }
  function join(list) {
    const pos = [], col = [];
    for (const g of list) { pos.push(...g.attributes.position.array); col.push(...g.attributes.color.array); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
  }
  const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); g.translate(x, y, z); return g; };
  const ball = (r, sx, sy, sz, d = 9) => { const g = new THREE.SphereGeometry(r, d, 7); g.scale(sx, sy, sz); return g; };
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  let G = null;
  function shapes() {
    if (G) return G;
    const D = ['#123f2c', '#7fcf57'], C = ['#a89468', '#fff6d2'];
    const foot = [paint(at(ball(1, 1.15, 0.62, 1.3), 0, 0.5, 0.1), ...D), paint(at(new THREE.CylinderGeometry(1.15, 0.82, 13, 10), 0.25, 7.2, -0.55, -0.05, 0, -0.04), ...D), paint(at(ball(0.55, 1, 0.7, 1), 0, 0.35, -1.25), ...D)];
    for (let i = 0; i < 9; i++) foot.push(paint(at(box(1.25 + 0.06 * i, 0.14, 0.5), 0.1 + 0.05 * i, 1.7 + i * 0.95, 0.5, -0.2), '#0f3524', '#3f8a45'));   // (the folds of the skin)
    for (const [x, a] of [[-0.95, -0.42], [0, 0], [0.95, 0.42]]) {
      foot.push(paint(at(ball(0.52, 0.85, 0.75, 1.7), x + Math.sin(a) * 0.4, 0.38, 1.25, 0, a), ...D));
      foot.push(paint(at(new THREE.ConeGeometry(0.27, 0.85, 7), x + Math.sin(a) * 1.05, 0.26, 2.3 - Math.abs(a) * 0.35, Math.PI / 2 + 0.15, 0, -a), ...C));
    }
    // an old upright piano, its keyboard to the viewer
    const W = ['#3a180c', '#c9793c'], W2 = ['#2a1008', '#8f4f28'], piano = [paint(at(box(2.7, 2.1, 0.75), 0, 1.15, -0.2), ...W), paint(at(box(2.9, 0.16, 0.95), 0, 2.26, -0.2), '#4a2010', '#e09a58'),
      paint(at(box(2.1, 0.62, 0.06), 0, 1.72, 0.2), ...W2), paint(at(box(2.1, 0.55, 0.06), 0, 0.55, 0.2), ...W2), paint(at(box(2.7, 0.2, 0.78), 0, 1.06, 0.5), ...W), paint(at(box(2.4, 0.08, 0.56), 0, 1.2, 0.58), '#cfc8dc', '#ffffff')];
    for (const x of [-1.24, 1.24]) piano.push(paint(at(box(0.18, 0.34, 0.8), x, 1.24, 0.5), ...W), paint(at(box(0.2, 1.0, 0.2), x, 0.5, 0.78), ...W), paint(at(box(0.1, 0.12, 0.1), x * 0.8, 1.72, 0.27), '#a87414', '#ffe08a'));
    for (let i = 0; i < 14; i++) { piano.push(paint(at(box(0.014, 0.02, 0.56), -1.12 + i * 0.172, 1.245, 0.58), '#6d6880', '#6d6880')); if (![2, 6, 9, 13].includes(i)) piano.push(paint(at(box(0.095, 0.1, 0.34), -1.12 + i * 0.172, 1.29, 0.46), '#07050c', '#2a2138')); }
    // the shark: a fin, and a head that comes straight up with its mouth open
    const f = new THREE.Shape(); f.moveTo(-0.75, 0); f.quadraticCurveTo(-0.1, 0.5, 0.45, 1.25); f.quadraticCurveTo(0.35, 0.5, 0.62, 0); f.closePath();
    const fin = paint(at(new THREE.ExtrudeGeometry(f, { depth: 0.14, bevelEnabled: false }), 0, 0, -0.07), '#2f4a6b', '#9cc4e4');
    // m = 1 the half toward the viewer: the snout with the eyes; -1 the white under jaw behind. Both lean in to a point when they shut
    const jaw = (m) => {
      const from = m > 0 ? -Math.PI / 2 : Math.PI / 2, tube = (r0, r1, h, y, cols, inside) => { let g = new THREE.CylinderGeometry(r1, r0, h, 14, 2, true, from, Math.PI); g.translate(0, y, 0); g = g.toNonIndexed();
        if (inside) { const q = g.attributes.position; for (let i = 0; i < q.count; i += 3) { const a = [q.getX(i), q.getY(i), q.getZ(i)]; q.setXYZ(i, q.getX(i + 1), q.getY(i + 1), q.getZ(i + 1)); q.setXYZ(i + 1, ...a); } } return paint(g, ...cols); };
      const skin = m > 0 ? ['#1d3a5c', '#7fb4e0'] : ['#8494a8', '#f4f8ff'];
      const list = [tube(1.5, 1.42, 1.5, 0.75, skin), tube(1.42, 1.12, 1.25, 2.12, skin), tube(1.38, 1.3, 1.5, 0.76, ['#4a0c1e', '#b83350'], true), tube(1.3, 1.0, 1.25, 2.12, ['#5a0f24', '#e8607a'], true)];
      for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI, x = Math.cos(a) * 1.05, z = Math.sin(a) * 1.02 * m; list.push(paint(at(new THREE.ConeGeometry(0.2, 0.62, 4), x, 2.98, z, -0.3 * m * Math.sin(a), 0, 0.3 * Math.cos(a)), '#cfcbe0', '#ffffff')); }
      if (m > 0) {
        for (const x of [-0.78, 0.78]) { list.push(paint(at(ball(0.3, 1, 1.1, 0.8), x, 1.72, 1.12), '#ffffff', '#ffffff'), paint(at(ball(0.16, 1, 1.1, 1), x * 0.94, 1.76, 1.36), '#050308', '#050308'), paint(at(box(0.62, 0.13, 0.2), x, 2.05, 1.26, 0, 0, x > 0 ? 0.42 : -0.42), '#0c1c30', '#24476c')); }
        for (const x of [-1, 1]) for (let i = 0; i < 3; i++) list.push(paint(at(box(0.07, 0.5, 0.12), x * (1.18 - 0.02 * i), 0.62, 0.86 - i * 0.24, 0, x * 0.9), '#0c1c30', '#0c1c30'));   // (gills)
        for (const x of [-0.22, 0.22]) list.push(paint(at(ball(0.07, 1, 1, 1, 6), x, 2.55, 1.2), '#0c1c30', '#0c1c30'));
      }
      return join(list);
    };
    const cloud = join([[0, 0, 0, 0.8], [0.85, -0.1, 0.1, 0.6], [-0.85, -0.05, 0.05, 0.65], [0.4, 0.35, -0.1, 0.6], [-0.4, 0.3, 0.1, 0.55]].map(([x, y, z, r]) => paint(at(ball(r, 1.1, 0.8, 1, 10), x, y, z), '#1f1836', '#8a80b8')));
    const stone = new THREE.Shape(); stone.moveTo(-0.62, 0); stone.lineTo(-0.62, 0.95); stone.absarc(0, 0.95, 0.62, Math.PI, 0, true); stone.lineTo(0.62, 0); stone.closePath();
    G = { foot: join(foot), piano: join(piano), fin, jawA: jaw(1), jawB: jaw(-1), cloud,
      stone: join([paint(at(new THREE.ExtrudeGeometry(stone, { depth: 0.26, bevelEnabled: false, curveSegments: 9 }), 0, 0, -0.13), '#3f3a58', '#b9b4d2'), paint(at(box(1.6, 0.16, 0.6), 0, 0.08, 0.02), '#35304c', '#8f89ad')]),
      pile: paint(at(new THREE.ConeGeometry(0.75, 0.5, 9), 0, 0.25, 0), '#0f0c16', '#5b566c'), halo: paint(at(new THREE.TorusGeometry(0.34, 0.06, 6, 16), 0, 0, 0, Math.PI / 2), '#e0a020', '#fff2a0'),
      key: paint(box(0.1, 0.1, 0.5), '#b9b2cf', '#ffffff'), keyB: paint(box(0.1, 0.1, 0.34), '#07050c', '#3a3050') };
    return G;
  }
  const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.fillStyle = '#fff'; for (const [x, y, w, h] of [[5, 1, 6, 14], [1, 5, 14, 6], [3, 3, 10, 10]]) g.fillRect(x, y, w, h); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; return t; })();
  const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 8, 32, 32, 31); r.addColorStop(0, 'rgba(10,3,20,.85)'); r.addColorStop(0.7, 'rgba(10,3,20,.6)'); r.addColorStop(1, 'rgba(10,3,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(0.55, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  // at the page camera the people's materials share a depth of their own (3d-occl.js): without it everything here was drawn behind everybody
  const pt = (m) => { X.occl?.patch(m); return m; };
  const solid = (planes) => pt(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, clippingPlanes: planes }));
  const graves = [];

  // ---------- one death ----------
  function create(w, kind, line, big) {
    shapes();
    const root = new THREE.Group(), feet = w.feet.clone(), H = Math.max(0.9, (w.hPx || 60) * k), S = H / 1.65, floor = (w.fy ?? feet.y);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -floor - PULL.y - 0.01), mat = solid([plane]), own = [mat], els = [];
    kind = KINDS.includes(kind) ? kind : KINDS[Math.floor(Math.random() * KINDS.length)];
    root.position.set(feet.x, floor, feet.z).add(PULL); root.name = 'die ' + kind;
    const mesh = (g, sc = S) => { const m = new THREE.Mesh(g, mat); m.scale.setScalar(sc); m.layers.set(2); m.visible = false; m.frustumCulled = false; root.add(m); return m; };
    const sprite = (map, color, blending) => { const m = pt(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, toneMapped: false, ...(blending ? { blending } : {}) })), s = new THREE.Sprite(m); own.push(m); s.layers.set(2); s.visible = false; root.add(s); return s; };
    const dust = Array.from({ length: 26 }, () => ({ s: sprite(dotTex, '#fff'), at: 0 }));
    let dn = 0;
    const puff = (t, n, colors, o = {}) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = (o.speed || 2) * rnd(0.4, 1), d = dust[dn++ % dust.length]; Object.assign(d, { at: t, life: rnd(500, 1100) * (o.life || 1), p: [Math.cos(a) * (o.r || 0.3), o.y || 0.1, Math.sin(a) * (o.r || 0.3)], v: [Math.cos(a) * v, rnd(0.2, 1) * (o.up ?? 1.6), Math.sin(a) * v], g: o.g ?? 2.5, z: (o.size || 0.28) * rnd(0.6, 1.3) * S }); d.s.material.color.set(colors[i % colors.length]); } };
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pt(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }))); own.push(shadow.material); shadow.layers.set(2); shadow.visible = false; shadow.position.y = 0.03; root.add(shadow);
    // the emote itself, flat on the floor
    const flatMat = pt(new THREE.MeshBasicMaterial({ map: w.sprite.material.map, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, toneMapped: false })); own.push(flatMat);
    const pancake = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), flatMat); pancake.layers.set(2); pancake.visible = false; pancake.position.y = 0.05; root.add(pancake);
    const wide = Math.abs(w.sprite.scale.x) || H, mirror = w.sprite.scale.x < 0 ? -1 : 1;
    const ghost = sprite(w.sprite.material.map, '#b8dcff'); ghost.center.set(0.5, 0); ghost.renderOrder = 12;
    const shine = sprite(glowTex, '#cfe6ff', THREE.AdditiveBlending); shine.renderOrder = 11; ghost.material.depthTest = shine.material.depthTest = false;   // (a pale light round the ghost: it reads against anything)
    const parts = {};
    if (kind === 'dino') parts.foot = mesh(G.foot, S * 1.25);
    else if (kind === 'piano') { parts.piano = mesh(G.piano, S * 1.15); parts.keys = Array.from({ length: 14 }, (_, i) => { const m = mesh(i % 3 ? G.key : G.keyB, S * 1.6), a = rnd(0, 6.28); m.userData.v = [Math.cos(a) * rnd(1, 3.2), rnd(3, 6.5), Math.sin(a) * rnd(0.6, 2.4), rnd(-9, 9), rnd(-9, 9)]; return m; }); }
    else if (kind === 'shark') { parts.fin = mesh(G.fin, S * 1.1); parts.head = new THREE.Group(); parts.a = mesh(G.jawA, 1); parts.b = mesh(G.jawB, 1); parts.head.add(parts.a, parts.b); parts.head.scale.setScalar(S * 1.05); root.add(parts.head); }
    else { parts.cloud = mesh(G.cloud, S); parts.pile = mesh(G.pile, S); const bolt = (seed) => { const c = document.createElement('canvas'); c.width = 24; c.height = 96; const g = c.getContext('2d'); let x = 12; const pts = [[12, 0]]; for (let y = 12; y < 96; y += 12) { x = 12 + (((seed * 7 + y) * 13) % 17) - 8; pts.push([x, y]); } pts.push([12, 95]); for (const [lw, col] of [[7, '#8f7bff'], [4, '#fff2a8'], [2, '#ffffff']]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); } const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; own.push(t); const s = sprite(t, '#fff'); s.center.set(0.5, 0); s.material.depthTest = false; s.renderOrder = 8; return s; }; parts.bolts = [bolt(1), bolt(5)]; }
    X.scene.add(root);
    // ---------- words ----------
    const word = (text, x, y, color, ms, size = 26, rise = -22) => { const d = document.createElement('div'); d.className = 'die-word'; d.textContent = text; d.style.color = color; d.style.fontSize = `${size}px`; layer.append(d); els.push(d);
      const T = (dy, s) => `translate(${x}px, ${y + dy}px) translate(-50%, -50%) scale(${s})`; d.animate([{ transform: T(6, 0.3), opacity: 0 }, { transform: T(0, 1.2), opacity: 1, offset: 0.12 }, { transform: T(rise * 0.4, 1), opacity: 1, offset: 0.75 }, { transform: T(rise, 1), opacity: 0 }], { duration: ms, fill: 'both' }).onfinish = () => d.remove(); };
    const caption = () => { const d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('div'); d.className = 'die-cap'; b.textContent = w.nick; b.style.color = w.color || '#fff'; s.textContent = line || { dino: 'got stomped by a dino', piano: 'should have looked up', lightning: 'had bad weather', shark: 'was lunch' }[kind]; d.append(b, s); layer.append(d); els.push(d);
      const T = (dy, sc) => `translate(${w.x}px, ${w.y + 22 + dy}px) translate(-50%, 0) scale(${sc})`; d.animate([{ transform: T(8, 0.5), opacity: 0 }, { transform: T(0, 1.08), opacity: 1, offset: 0.6 }, { transform: T(0, 1), opacity: 1 }], { duration: 320, fill: 'both' }); return d; };
    const jolt = (a) => { if (big) stage?.animate([{ translate: '0 0' }, { translate: `${-a}px ${a * 0.7}px` }, { translate: `${a * 0.8}px ${-a * 0.6}px` }, { translate: `${-a * 0.5}px ${a * 0.4}px` }, { translate: `${a * 0.25}px 0` }, { translate: '0 0' }], { duration: 420, easing: 'ease-out' }); };
    const done = new Set(), once = (id, f) => { if (!done.has(id)) { done.add(id); f(); } };
    const HIT = { dino: 1900, piano: 1950, lightning: 1700, shark: 2350 }[kind], GHOST = { dino: 3700, piano: 3500, lightning: 3600, shark: 3700 }[kind], hp = w.hPx || 60;
    const vanish = () => { w.hidden = true; w.shown = w.tagOn = false; w.tag.style.display = 'none'; if (w.lines) w.lines.length = 0; };
    const flatten = (t) => { vanish(); pancake.visible = true; pancake.scale.set(wide * 1.45 * mirror, 1, H * 1.5); pancake.position.z = 0.1; };
    const shiver = (e) => ({ tilt: 3 * Math.sin(e / 38), bob: 0, dx: 1.4 * Math.sin(e / 31) });
    let cap = null;
    w.pose = () => { const e = performance.now() - o.at; if (kind === 'dino') { const h = [380, 1000].map((q) => clamp01(1 - Math.abs(e - q - 110) / 110)); return { ...shiver(e * (e > 1300 ? 1 : 0.4)), bob: 9 * Math.max(...h) }; }
      if (kind === 'piano') return e < 1100 ? { tilt: 2 * Math.sin(e / 300), bob: 0 } : { tilt: (mirror > 0 ? -1 : 1) * 14 * ease(1100, 1350, e), bob: 5 * clamp01(1 - Math.abs(e - 1450) / 120) };
      if (kind === 'shark') return { ...shiver(e * 0.5), sx: Math.cos(e / 900 * Math.PI) > 0 ? 1 : -1, bob: 4 * Math.abs(Math.sin(e / 160)) * ease(1200, 1900, e) };
      const z = e > HIT; return { ...(z ? { tilt: 0, bob: 0 } : shiver(e * 0.5 * ease(700, 1500, e))), ...(z ? { look: [1, 0, 0.16, 1.1], glow: [1, 0.75, 0.2, 0.6 * (1 - ease(HIT, HIT + 1100, e))], op: 1 } : {}) }; };
    const o = { w, kind, at: performance.now(), hit: HIT, step(t) {
      const e = t - o.at;
      if (kind === 'dino') {
        for (const [i, q] of [[0, 380], [1, 1000]]) if (e > q) once('boom' + i, () => { jolt(3 + 3 * i); word('boom', w.x + (i ? 70 : -80), w.y - hp * 0.9, '#cfe8a0', 700, 18 + 8 * i); });
        const f = parts.foot, down = clamp01((e - 1620) / (HIT - 1620)), up = ease(2950, 3650, e), grind = e > 2150 && e < 2900 ? Math.sin((e - 2150) / 120) * 0.16 : 0;
        shadow.visible = e > 1100 && e < 3500; shadow.scale.setScalar(S * 5.2 * (0.25 + 0.75 * ease(1100, HIT, e)) * (1 - 0.8 * up)); shadow.material.opacity = 1 - up;
        f.visible = e > 1600 && up < 1; f.position.set(0, S * (13 * (1 - down * down) + 13 * up), -0.15 * S); f.rotation.y = grind;
        if (e > HIT) once('hit', () => { flatten(t); jolt(13); puff(t, 22, ['#fff4dc', '#d9c7a8', '#b79f86'], { r: 1.3 * S, speed: 4.2, up: 1.1, size: 0.42 }); word('STOMP!', w.x, w.y - hp * 2.1, '#9be36a', 1300, 34); cap = caption(); });
      } else if (kind === 'piano') {
        const p = parts.piano, down = clamp01((e - 1250) / (HIT - 1250)), sink = ease(4300, 5000, e);
        if (e > 1150) once('q', () => word('?', w.x, w.y - hp * 1.35, '#ffffff', 700, 26));
        shadow.visible = e > 700 && sink < 1; shadow.scale.setScalar(S * 4.6 * (0.2 + 0.8 * ease(700, HIT, e))); shadow.material.opacity = 1 - sink;
        const b = e > HIT ? Math.exp(-(e - HIT) / 140) * Math.abs(Math.sin((e - HIT) / 75)) * 0.4 : 0;
        p.visible = e > 1200 && sink < 1; p.position.set(0, S * (14 * (1 - down * down) + b - 3.0 * sink), 0); p.rotation.set(-0.16 * (1 - down) + (e > HIT ? 0.05 : 0), -0.28, 0.22 * (1 - down) + (e > HIT ? -0.13 : 0));
        if (e > HIT) once('hit', () => { flatten(t); pancake.scale.multiplyScalar(1.12); jolt(12); puff(t, 20, ['#fff4dc', '#cbb9e0', '#8f7cc0'], { r: 1.4 * S, speed: 3.8, up: 1.2, size: 0.38 }); word('CRASH!', w.x, w.y - hp * 2.35, '#e3d2ff', 1300, 34); cap = caption(); for (let i = 0; i < 5; i++) setTimeout(() => { if (!o.gone) word(['♪', '♫', '♩'][i % 3], w.x + rnd(-80, 80), w.y - rnd(60, 130), '#ffd76a', 1500, 24, -60); }, i * 170); });
        if (e > HIT) for (const m of parts.keys) { const s = (e - HIT) / 1000, v = m.userData.v, y = 0.8 + v[1] * s - 7 * s * s; m.visible = s < 2.3; const s2 = y < 0.06 ? (v[1] + Math.sqrt(v[1] ** 2 + 28 * 0.75)) / 14 : s; m.position.set(v[0] * s2 * S, Math.max(0.06, y) * S, v[2] * s2 * S); m.rotation.set(v[3] * s2, v[4] * s2, 0); }
      } else if (kind === 'shark') {
        const f = parts.fin, a = e / 1000, ang = 1.2 + 3.1 * a + 1.5 * a * a, r = (2.1 - 0.35 * a) * S, on = ease(150, 450, e) * (1 - ease(1900, 2060, e));
        f.visible = on > 0; f.position.set(Math.cos(ang) * r, (on - 1) * 1.3 * S, Math.sin(ang) * r); f.rotation.y = -ang - Math.PI / 2;
        if (on > 0.5 && t - (o.wake || 0) > 70) { o.wake = t; const d = dust[dn++ % dust.length]; Object.assign(d, { at: t, life: 520, p: [f.position.x, 0.08, f.position.z], v: [0, 0.7, 0], g: 2, z: 0.26 * S }); d.s.material.color.set(dn % 2 ? '#dff6ff' : '#7fd3ff'); }
        const rise = ease(2020, HIT - 60, e), sink = ease(2950, 3450, e), shut = ease(HIT - 90, HIT + 60, e), h = parts.head, chew = e > HIT + 60 && e < 2950 ? Math.sin((e - HIT) / 85) * 0.05 : 0;
        parts.a.visible = parts.b.visible = rise > 0 && sink < 1; h.position.set(0, S * (-3.6 + 3.55 * rise - 3.9 * sink), 0); h.scale.set(S * 1.05 * (1 + chew), S * 1.05 * (1 - chew), S * 1.05 * (1 + chew));
        parts.a.rotation.x = 0.20 * (1 - shut) - 0.30 * shut; parts.b.rotation.x = -0.24 * (1 - shut) + 0.30 * shut;
        if (e > 2020) once('splash', () => { puff(t, 20, ['#dff6ff', '#7fd3ff', '#3fa3e0'], { r: 1.3 * S, speed: 2.6, up: 4.2, g: 7, size: 0.3 }); jolt(5); });
        if (e > HIT) once('hit', () => { vanish(); jolt(10); word('CHOMP!', w.x, w.y - hp * 2.2, '#8fdcff', 1300, 34); cap = caption(); });
        if (e > 3450) once('burp', () => { puff(t, 8, ['#dff6ff', '#7fd3ff'], { r: 0.5 * S, speed: 1, up: 2.4, g: 6, size: 0.24 }); word('burp', w.x + 34, w.y - 26, '#bfe9c0', 1100, 19); });
      } else {
        const c = parts.cloud, on = ease(350, 900, e) * (1 - ease(2900, 3500, e)), rum = e > 1150 && e < HIT ? 0.06 * Math.sin(e / 22) : 0, zap = (e > HIT && e < HIT + 170) ? 0 : (e > HIT + 330 && e < HIT + 560) ? 1 : -1, top = H * 2.5;
        c.visible = on > 0.02; c.scale.setScalar(S * 1.05 * on); c.position.set(rum * S, top + 0.12 * Math.sin(e / 400), 0);
        parts.bolts.forEach((b, i) => { b.visible = zap === i; b.scale.set(1.9 * S, top * 0.98, 1); b.position.set(0, 0.02, 0.25); });
        if (e > 1150) once('rumble', () => { jolt(3); word('rumble', w.x + 84, w.y - hp * 2.4, '#b9aef0', 800, 17); });
        if (e > HIT) once('hit', () => { w.hideForMop = true; jolt(9); puff(t, 12, ['#fff2a8', '#ffc04a', '#ffffff'], { r: 0.4 * S, speed: 3.4, up: 2.6, g: 5, size: 0.2, y: 0.8 * S }); word('ZAP!', w.x - 78, w.y - hp * 1.2, '#fff2a8', 1000, 36); cap = caption(); });
        if (e > HIT + 400 && e < 3300 && t - (o.wake || 0) > 130) { o.wake = t; puff(t, 1, ['#6d6880', '#4a465c'], { r: 0.25 * S, y: H * 0.9, speed: 0.2, up: 1.4, g: -0.6, size: 0.36, life: 1.3 }); }
        const fall = ease(3050, 3420, e); if (e > HIT) w.qdCut = fall * 1.02; if (fall > 0) once('ash', () => puff(t, 18, ['#2a2635', '#5b566c', '#16131e'], { r: 0.4 * S, y: 0.9 * S, speed: 1.3, up: 0.6, g: 5, size: 0.24 }));
        parts.pile.visible = e > 3050 && e < 5300; parts.pile.scale.setScalar(S * fall * (1 - ease(4900, 5300, e)) || 0.001); if (e > 3420) once('dust', vanish);
      }
      if (pancake.visible) { const g = 1 - ease(4300, 4900, e); pancake.visible = g > 0; flatMat.opacity = g; flatMat.alphaTest = 0.4 * g; }
      // the ghost, the F, the stone
      const u = (e - GHOST) / (DIE_MS - 300 - GHOST);
      ghost.visible = u > 0 && u < 1; if (!parts.halo) { parts.halo = mesh(G.halo, S); } parts.halo.visible = ghost.visible && u < 0.93;
      if (ghost.visible) { const y = (0.35 + 3.4 * u) * S, x = 0.32 * S * Math.sin(u * 9), z = 0.72; ghost.position.set(x, y, 0.3); ghost.scale.set(Math.abs(wide) * z, H * z, 1); ghost.material.opacity = 0.78 * Math.min(1, u * 8) * Math.min(1, (1 - u) * 4); ghost.material.rotation = 0.12 * Math.cos(u * 9); parts.halo.position.set(x, y + H * z + 0.22 * S + 0.05 * Math.sin(e / 160), 0.3); shine.position.set(x, y + H * z * 0.5, 0.2); shine.scale.setScalar(H * 1.9); shine.material.opacity = ghost.material.opacity * 0.7; } shine.visible = ghost.visible;
      if (e > GHOST + 300) once('stone', () => { if (!o.stone) o.stone = grave(o, t, DIE_MS - e); puff(t, 8, ['#c9b79a', '#8d7b66'], { r: 0.5 * S, speed: 1.2, up: 1.6, g: 6, size: 0.2 }); });
if (e > GHOST + 700) once('F', () => {   // (not over the stone and the words; at least two, beside the stone, however few are around)
        const from = X.near(w, 12).map((p) => [p.x, p.y - (p.hPx || 60) - 16]).filter(([x, y]) => !(Math.abs(x - w.x) < 130 && y > w.y - hp * 3.4 && y < w.y + 78)).slice(0, 6);
        if (from.length < 4) from.unshift([w.x - 104, w.y - 34], [w.x + 104, w.y - 46]);
        from.forEach(([x, y], i) => setTimeout(() => { if (!o.gone) word('F', x, y, '#e6ecff', 1700, 26, -30); }, i * 210));
      });
      if (cap && e > DIE_MS - 500) { cap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' }); cap = null; }
      for (const d of dust) { const s = d.at ? (t - d.at) / 1000 : 9; d.s.visible = !!d.at && s * 1000 < d.life; if (!d.s.visible) { d.at = 0; continue; } const q = s * 1000 / d.life, dr = (1 - Math.exp(-2.2 * s)) / 2.2; d.s.position.set(d.p[0] + d.v[0] * dr, Math.max(0.05, d.p[1] + d.v[1] * dr - d.g * s * s * 0.5), d.p[2] + d.v[2] * dr); d.s.scale.setScalar(d.z * (1 + 0.6 * q)); d.s.material.opacity = 1 - q * q; }
      return e >= DIE_MS;
    }, drop() { if (o.gone) return; o.gone = true; w.qdCut = null; w.hideForMop = false; for (const d of els) d.remove(); root.removeFromParent(); shadow.geometry.dispose(); pancake.geometry.dispose(); for (const m of own) m.dispose(); } };
    return o;
  }
  // ---------- the gravestone: it stays when the show is over, and sinks after a while ----------
  function grave(o, t, front_) {   // front_: ms in front of everything, until the show is over
    const w = o.w, feet = w.feet.clone(), S = Math.max(0.9, (w.hPx || 60) * k) / 1.65, floor = w.fy ?? feet.y, wz = Math.round(w.y * 8), c = document.createElement('canvas'); c.width = 120; c.height = 150;
    const g = c.getContext('2d'); g.textAlign = 'center'; g.fillStyle = '#2a2440'; g.font = '900 25px Georgia, serif'; g.fillText('R.I.P.', 60, 40);
    const cv = w.tex?.cv; if (cv?.width > 3) { const a = Math.min(76 / cv.height, 104 / cv.width), dw = cv.width * a, dh = cv.height * a; g.imageSmoothingEnabled = false; g.filter = 'grayscale(1) contrast(.9) brightness(.85)'; g.drawImage(cv, 60 - dw / 2, 88 - dh / 2, dw, dh); g.filter = 'none'; }
    let fs = 17; do g.font = `900 ${fs}px Verdana, sans-serif`; while (g.measureText(w.nick).width > 112 && --fs > 8); g.fillText(w.nick, 60, 143);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -floor - 0.01), mat = solid([plane]), front = pt(new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false, clippingPlanes: [plane] }));
    const root = new THREE.Group(), body = new THREE.Mesh(shapes().stone, mat), face = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.45), front);
    face.position.set(0, 0.8, 0.135); face.renderOrder = 2; root.add(body, face); for (const m of [body, face]) m.layers.set(2);
    root.scale.setScalar(S * 1.05); root.position.set(feet.x, floor, feet.z); root.rotation.set(-0.06, rnd(-0.12, 0.12), rnd(-0.05, 0.05)); X.scene.add(root);
    const s = { at: t, until: t + 26_000, step(n) { const up = ease(0, 360, n - s.at), hop = 0.14 * Math.sin(Math.PI * clamp01((n - s.at - 240) / 320)); const p = n - s.at < front_ ? 1 : 0; root.position.set(feet.x + PULL.x * p, floor + PULL.y * p + S * (1.75 * (up - 1 - ease(s.until - 700, s.until, n)) + hop), feet.z + PULL.z * p); plane.constant = -floor - PULL.y * p - 0.01; for (const m of [mat, front]) if (m.userData.occlWz) m.userData.occlWz.value = p ? 1e9 : wz; return n >= s.until; },
      drop() { root.removeFromParent(); face.geometry.dispose(); mat.dispose(); front.dispose(); tex.dispose(); } };
    root.position.y = floor - S * 1.75; graves.push(s);
    while (graves.length > 6) graves.shift().drop();
    return s;
  }
  const step = (t) => { for (let i = graves.length - 1; i >= 0; i--) if (graves[i].step(t)) graves.splice(i, 1)[0].drop(); };
  // the first one shouldn't stall the picture: its materials are made when the page has loaded
  function warm(renderer, cam) {
    try {
      shapes(); const g = new THREE.Group(), p = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), m = solid([p]), f = pt(new THREE.MeshBasicMaterial({ map: dotTex, transparent: true, toneMapped: false, depthWrite: false, clippingPlanes: [p] })), a = pt(new THREE.MeshBasicMaterial({ map: dotTex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, toneMapped: false })), b = pt(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }));
      for (const q of [m, f, a, b]) { const x = new THREE.Mesh(q === m ? G.key : new THREE.PlaneGeometry(1, 1), q); x.layers.set(2); g.add(x); } const s = new THREE.Sprite(pt(new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false, toneMapped: false }))); s.layers.set(2); g.add(s);
      X.scene.add(g); renderer.compile(X.scene, cam); g.removeFromParent();
    } catch (e) { console.warn('die warm', e); }
  }
  return { create, step, warm, kinds: KINDS, get graves() { return graves.length; } };
}
