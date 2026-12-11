// M47c (11 Dec 2026): at the page camera the chatters are covered as the club page covers them, by its own walk-behind
// pieces and rules, not by the 3D room's depth. On the club page a chatter is an element in its people layer over the
// room picture; only a walk-behind piece drawn over it (a piece in front of it, shown while someone or a vehicle stands
// behind it, a mover's piece at its current frame, the beach pack's pieces while the beach shows) hides part of it.
// Here (club/3d-pieces.js has the pieces and those rules, checked one-to-one against the page in M47):
//   - every frame the pieces drawn now go into a cover map, one float per 2x2 stage cells of the tall stage (club and
//     beach, 960x1344): the highest depth line (the page's z-index, 1/8 px) of the drawn pieces whose pixel (alpha >= 128)
//     lies there. The pieces' pictures sit in two R8 atlases (club pieces with their movers' sheets; beach sheets), and
//     the map is drawn on the GPU with the depth test keeping the highest line, again only when a piece or a frame changed;
//   - everything that lives in the page's people layer (the chatter's cutout, glow, hat, drink, shadow, rings and floor
//     copy; the vehicles; the club-life sprites; the beach's page pieces; the boombox) is patched (`patch`): at the page
//     camera its depth is squeezed into the nearest 1/128 of the depth range (the same order among themselves, in front
//     of the whole room), and a fragment whose stage cell has a drawn piece with a higher line than its own is dropped,
//     so the room behind shows there, as the page's piece. Things the page draws into its room picture (mascots, loops,
//     lights) keep the room's depth and stay under the people layer, as on the page;
//   - free fly and orbit keep the real 3D depth (the switch is a uniform, set only while the page camera's picture is
//     drawn). The final pass's outlines and the full-resolution rings read the squeezed depth back (`dec`).
// `?occl=depth` goes back to the room's depth (M47b, with its west-wall pull).
export const OCCL_EPS = 1 / 128;
const CW = 960, CH = 1344;   // the cover map: 2x2 stage px cells of the tall stage (1920 x 2688)
const MAXQ = 1024;

function packer(W = 4096) {
  const items = [];
  return {
    items,
    add(a, w, h) { const it = { a, w, h, x: 0, y: 0 }; items.push(it); return it; },
    // shelves, tallest first; R8 rows top down (data row 0 = v 0)
    build(THREE) {
      let x = 0, y = 0, sh = 0;
      for (const it of [...items].sort((a, b) => b.h - a.h)) {
        if (x + it.w > W) { x = 0; y += sh; sh = 0; }
        it.x = x; it.y = y; x += it.w; sh = Math.max(sh, it.h);
      }
      const H = Math.max(4, Math.ceil((y + sh) / 4) * 4), data = new Uint8Array(W * H);
      for (const it of items) for (let r = 0; r < it.h; r++) data.set(it.a.subarray(r * it.w, (r + 1) * it.w), (it.y + r) * W + it.x);
      const t = new THREE.DataTexture(data, W, H, THREE.RedFormat, THREE.UnsignedByteType);
      t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.unpackAlignment = 1; t.flipY = false; t.needsUpdate = true;
      this.W = W; this.H = H; this.tex = t;
      return t;
    },
  };
}

export function makeOccl({ THREE, renderer, U, viewRect }) {
  // U: { on, dec } shared with 3d-test.js (the final pass and the full-resolution rings read `dec`)
  const rt = new THREE.WebGLRenderTarget(CW, CH, { type: THREE.FloatType, format: THREE.RedFormat, depthBuffer: true,
    minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
  const cover = { value: rt.texture }, vr = { value: viewRect };
  // ---------- the patch for the people layer's materials ----------
  // wz: the thing's depth line (1/8 stage px, the page's z-index); use: 0 = this one stays in the room's depth now
  function patch(mat, { attr = false } = {}) {
    const wz = { value: 1e9 }, use = { value: 1 };
    mat.userData.occlWz = wz; mat.userData.occlUse = use;
    const prev = mat.onBeforeCompile, k0 = mat.customProgramCacheKey();
    mat.onBeforeCompile = function (s, r) {
      prev.call(this, s, r);
      s.uniforms.occlOn = U.on; s.uniforms.occlCover = cover; s.uniforms.occlVR = vr; s.uniforms.occlUse = use;
      if (!attr) s.uniforms.occlWz = wz;
      s.vertexShader = `uniform float occlOn, occlUse; varying vec2 occlNdc;${attr ? ' attribute float occlWzA; varying float occlWzV;' : ''}\n` +
        s.vertexShader.replace(/}\s*$/, `  occlNdc = gl_Position.xy / gl_Position.w;${attr ? ' occlWzV = occlWzA;' : ''}
  if (occlOn * occlUse > .5) gl_Position.z = (-1. + (gl_Position.z / gl_Position.w + 1.) * ${OCCL_EPS.toFixed(8)}) * gl_Position.w;
}`);
      s.fragmentShader = `uniform float occlOn, occlUse; uniform sampler2D occlCover; uniform vec4 occlVR; varying vec2 occlNdc;${attr ? ' varying float occlWzV;' : ' uniform float occlWz;'}\n` +
        s.fragmentShader.replace('void main() {', `void main() {
  if (occlOn * occlUse > .5) {
    vec2 occlC = floor(vec2(occlVR.x + (occlNdc.x * .5 + .5) * occlVR.z, occlVR.y + (.5 - occlNdc.y * .5) * occlVR.w) / 2.);
    if (occlC.x >= 0. && occlC.y >= 0. && occlC.x < ${CW}. && occlC.y < ${CH}.) {
      float occlZ = texture2D(occlCover, vec2((occlC.x + .5) / ${CW}., 1. - (occlC.y + .5) / ${CH}.)).r;
      if (${attr ? 'occlWzV' : 'occlWz'} < occlZ - .5) discard;
    }
  }`);
    };
    mat.customProgramCacheKey = () => `${k0}|occl${attr ? 'A' : ''}`;
    mat.needsUpdate = true;
    return wz;
  }
  // ---------- the cover map ----------
  const mesh = (tex) => {
    const pos = new Float32Array(MAXQ * 12), uv = new Float32Array(MAXQ * 8), idx = new Uint32Array(MAXQ * 6);
    for (let i = 0; i < MAXQ; i++) { const b = i * 4; idx.set([b, b + 1, b + 2, b, b + 2, b + 3], i * 6); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    const mat = new THREE.ShaderMaterial({ uniforms: { atlas: { value: tex } }, side: THREE.DoubleSide, depthTest: true, depthWrite: true,
      // stage (x, y) to the map; depth 1 - z8 / 32768: the highest line nearest, the depth test keeps it
      vertexShader: 'varying vec2 vUv; varying float vZ; void main() { vUv = uv; vZ = position.z; gl_Position = vec4(position.x / 960. - 1., 1. - position.y / 1344., 1. - position.z / 16384., 1.); }',
      fragmentShader: 'uniform sampler2D atlas; varying vec2 vUv; varying float vZ; void main() { if (texture2D(atlas, vUv).r < .5) discard; gl_FragColor = vec4(vZ, 0., 0., 1.); }' });
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.visible = false;
    const last = { pos: new Float32Array(MAXQ * 12), uv: new Float32Array(MAXQ * 8), n: -1 };
    let n = 0;
    return { m, g, pos, uv, last, begin() { n = 0; }, get n() { return n; },
      // stage rectangle x0..x1, y0..y1 at atlas px u0..u1, v0..v1 (rows), line z8
      add(A, x0, y0, x1, y1, u0, v0, u1, v1, z8) {
        if (n >= MAXQ) return;
        const p = n * 12, q = n * 8;
        pos[p] = x0; pos[p + 1] = y0; pos[p + 2] = z8; pos[p + 3] = x1; pos[p + 4] = y0; pos[p + 5] = z8;
        pos[p + 6] = x1; pos[p + 7] = y1; pos[p + 8] = z8; pos[p + 9] = x0; pos[p + 10] = y1; pos[p + 11] = z8;
        const a0 = u0 / A.W, a1 = u1 / A.W, b0 = v0 / A.H, b1 = v1 / A.H;
        uv[q] = a0; uv[q + 1] = b0; uv[q + 2] = a1; uv[q + 3] = b0; uv[q + 4] = a1; uv[q + 5] = b1; uv[q + 6] = a0; uv[q + 7] = b1;
        n++;
      },
      // true when the quads differ from the last drawn ones
      end() {
        let same = n === last.n;
        for (let i = 0; same && i < n * 12; i++) if (pos[i] !== last.pos[i]) same = false;
        for (let i = 0; same && i < n * 8; i++) if (uv[i] !== last.uv[i]) same = false;
        if (same) return false;
        last.n = n; last.pos.set(pos.subarray(0, n * 12)); last.uv.set(uv.subarray(0, n * 8));
        g.setDrawRange(0, n * 6); g.attributes.position.needsUpdate = true; g.attributes.uv.needsUpdate = true; m.visible = n > 0;
        return true;
      } };
  };
  const scene = new THREE.Scene(), cam = new THREE.Camera();
  let pieces = null, clubA = null, clubM = null, beachA = null, beachM = null, beachList = null;
  const strips = new Map(), sheets = new Map(), bItems = new Map();
  // the club atlas: every piece's own alpha (3d-pieces.js) and every mover's whole sheet, once all sheets are loaded
  async function setPieces(p) {
    pieces = p;
    const L = p.list(), movers = new Map();
    for (const P of L) if (P.mover) movers.set(P.mover.id, P.mover);
    for (const mv of movers.values()) p.sheetOf(mv);
    for (let i = 0; i < 200; i++) {   // (3d-pieces.js loads the sheets on its own)
      if ([...movers.values()].every((mv) => p.sheetOf(mv))) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    const A = packer();
    for (const P of L) strips.set(P, A.add(P.a, P.iw, P.ih));
    for (const mv of movers.values()) { const S = p.sheetOf(mv); if (S) sheets.set(mv.id, { S, it: A.add(S.a, S.W, S.a.length / S.W) }); }
    A.build(THREE);
    clubA = A; clubM = mesh(A.tex); scene.add(clubM.m);
  }
  // the beach atlas: beach.js's walk-behind sheets, a few a frame (the first trip finds them ready)
  let beachQ = null;
  function stepBeachAtlas() {
    if (beachA || !pieces) return;
    const BP = window.Beach?.namePieces?.();
    if (!BP?.list) return;
    if (!beachQ) { beachList = BP.list; beachQ = { i: 0, A: packer() }; }
    const t0 = performance.now();
    while (beachQ.i < beachList.length && performance.now() - t0 < 4) {
      const a = beachList[beachQ.i++], S = a.im ? pieces.sheetOf(a, a.im) || pieces.sheetOf(a, a.im) : null;   // (the first call fills it)
      if (S) bItems.set(a, { S, it: beachQ.A.add(S.a, S.W, S.a.length / S.W) });
    }
    if (beachQ.i < beachList.length) return;
    beachQ.A.build(THREE); beachA = beachQ.A; beachM = mesh(beachA.tex); scene.add(beachM.m);
  }
  const ready = () => !!clubM;
  const stats = { draws: 0, quads: 0, ms: 0 };
  // markHoldouts (3d-pieces.js prep) with the chatters' and the vehicles' boxes, then the cover map if anything changed.
  // Returns false while the beach shows and its atlas isn't built yet (the room's depth is used for that frame).
  function update(t, boxes) {
    stepBeachAtlas();
    if (!clubM) return false;
    const t0 = performance.now();
    pieces.prep(boxes);
    clubM.begin();
    for (const P of pieces.list()) {
      if (!P.need) continue;
      const it = strips.get(P), z8 = P.z * 8;
      clubM.add(clubA, P.x, P.y, P.x + P.w, P.y + P.h, it.x, it.y, it.x + P.iw, it.y + P.ih, z8);
      if (!P.mover) continue;
      const f = pieces.moverFrame(P.mover, t), sh = f == null ? null : sheets.get(P.mover.id);
      if (!sh) continue;
      // the mover's frame inside the piece's rectangle (3d-pieces.js covers: the piece's box, then the sheet's cell)
      const mv = P.mover, S = sh.S, fx = sh.it.x + (f % S.cols) * S.fw, fy = sh.it.y + Math.floor(f / S.cols) * S.fh;
      const x0 = Math.max(P.x, mv.x), x1 = Math.min(P.x + P.w, mv.x + mv.w), y0 = Math.max(P.y, mv.y), y1 = Math.min(P.y + P.h, mv.y + mv.h);
      if (x1 <= x0 || y1 <= y0) continue;
      const u = (X) => fx + ((X - mv.x) / mv.w) * S.fw, v = (Y) => fy + ((Y - mv.y) / mv.h) * S.fh;
      clubM.add(clubA, x0, y0, x1, y1, u(x0), v(y0), u(x1), v(y1), z8);
    }
    let changed = clubM.end();
    const BP = window.Beach?.namePieces?.();
    if (BP?.active && !beachM) return false;
    if (beachM) {
      beachM.begin();
      if (BP?.active) for (const a of beachList) {
        if (!BP.on(a)) continue;
        const f = BP.frame(a, t), b = f == null ? null : bItems.get(a);
        if (!b) continue;
        const S = b.S, fx = b.it.x + (f % S.cols) * S.fw, fy = b.it.y + Math.floor(f / S.cols) * S.fh;
        beachM.add(beachA, a.x, a.y, a.x + a.w, a.y + a.h, fx, fy, fx + S.fw, fy + S.fh, Math.round((a.base_y ?? a.y + a.h) * 8));
      }
      changed = beachM.end() || changed;
    }
    if (changed) {
      const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), prevT = renderer.getRenderTarget();
      renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(rt); renderer.clear(true, true, false);
      renderer.render(scene, cam);
      renderer.setRenderTarget(prevT); renderer.setClearColor(cc, ca);
      stats.draws++;
    }
    stats.quads = clubM.n + (beachM?.n || 0); stats.t = t;
    stats.ms = +(performance.now() - t0).toFixed(3);
    return true;
  }
  // (debug: the cover map's line at a stage point, read back from the GPU)
  function at(x, y) {
    const b = new Float32Array(4), c = Math.floor(x / 2), r = Math.floor(y / 2);
    renderer.readRenderTargetPixels(rt, c, CH - 1 - r, 1, 1, b);
    return b[0];
  }
  function readAll() { const b = new Float32Array(CW * CH);   // (RED float: one value a cell)
    renderer.readRenderTargetPixels(rt, 0, 0, CW, CH, b); return b; }
  return { patch, setPieces, update, ready, at, readAll, stats, rt, get atlases() { return { club: clubA && [clubA.W, clubA.H], beach: beachA && [beachA.W, beachA.H] }; } };
}
