// The club street's vehicles as real 3D models (owner, 22 Dec 2026: "remake the vehicles, and add more"; drafts VH1).
// club/art/vehicles-a/vehicles.glb is built by blender/vehicles/build.py. Its material names say how a face is drawn
// (<kind>.<colour>[.<tag>], see kit.py), so a vehicle is one mesh with the look in vertex attributes, no textures:
//   body     paint and chrome with the club's neon in them, lit cabins, lamps, wheels turning in the vertex shader
//   ink      the dark outline (the hull pushed out, back faces)
//   glass    see-through panes
//   mirror   the vehicle upside down in the wet road, at the road's own depth, so curbs and palms cover it
//   streaks  every lamp smeared down the wet road, the headlight beams and the underglow
//   glow     a small halo on each lamp
import * as T from 'three';
import { LIT } from './3d-light.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const KIND = { matte: 0, paint: 1, chrome: 2, gold: 2.5, glass: 3, window: 4, lamp: 5, cozy: 3.2, tile: 6, eq: 7 }, TAG = { h: 1, t: 2, m: 3, r: 4, b: 5, u: 6, a: 7, z: 8, f: 9, c: 10, l: 11, w: 12, e0: 20, e1: 21, e2: 22, e3: 23, e4: 24, e5: 25, e6: 26, e7: 27 };
const LEAN = new URLSearchParams(location.search).get('lean') !== '0';   // P6: ?lean=0 = as before
const LIGHT = `
  uniform float sun, time, beat;
  // what a shiny surface sees on Ocean Drive: violet sky, the club's pink and blue tubes, lamp globes sliding past, the dark road
  vec3 street(vec3 r, vec3 p) {
    vec3 sky = mix(vec3(.10, .03, .30), vec3(.05, .05, .30), smoothstep(0., .9, r.y));
    vec3 c = r.y > 0. ? sky : mix(vec3(.05, .02, .13), vec3(.012, .008, .05), smoothstep(0., .5, -r.y));
    float club = smoothstep(-.1, .35, -r.z);
    c += vec3(1.7, .16, 1.25) * club * step(.10, r.y) * step(r.y, .27);
    c += vec3(.10, .75, 1.5) * club * step(.40, r.y) * step(r.y, .50);
    float n = fract((p.x + r.x * 5. - r.z * 1.2) / 5.6);
    c += vec3(1.5, 1.0, .72) * step(n, .085) * step(.30, r.y) * step(r.y, .92);
    c += vec3(.9, .10, .95) * step(.5, n) * step(n, .56) * step(.22, r.y);
    vec3 day = r.y > 0. ? mix(vec3(1.5, .72, .42), vec3(.42, .36, .80), smoothstep(0., .8, r.y)) : vec3(.30, .20, .28);
    return mix(c, day, sun);
  }
  float steps(float x) { return floor(x * 5. + .5) / 5.; }
  float hash1(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
  float flash(float tag, vec3 p) {   // the police bar's two halves, amber beacons; the statics' own lights (blender/statics)
    if (tag > 11.5) return .72 + .28 * sin(time * 2.1 + p.x * 3. + p.z * 5.);                        // w: a slow breath
    if (tag > 10.5) { float n = p.x * 7.3 + p.z * 3.1; return .84 + .10 * sin(time * 1.3 + n) + .06 * sin(time * 7.7 + n * 2.); }   // l: a dim table lamp
    if (tag > 9.5) return .42 + .85 * smoothstep(.45, .62, fract((p.x * .94 - p.z * .34 + p.y * .5) * .93 - beat * .5));   // c: chasing bulbs, two steps a bar
    if (tag > 8.5) return 1.;
    float f = fract(time * 1.25);
    if (tag > 3.5 && tag < 4.5) return f < .5 ? .35 + .65 * step(.5, fract(f * 6.)) : .10;
    if (tag > 4.5 && tag < 5.5) return f >= .5 ? .35 + .65 * step(.5, fract(f * 6.)) : .10;
    if (tag > 7.5) return 1.;
    if (tag > 6.5) return .30 + .70 * smoothstep(.35, .5, fract(time * .9)) * (1. - smoothstep(.75, .95, fract(time * .9)));
    if (tag > 5.5) return .80 + .20 * exp(-fract(beat) * 4.);
    return 1.;
  }`;
// wheels: attribute axle = centre (x, y, z) and radius; body: suspension (front lift, rear lift, roll)
const MOVE = `
  attribute vec4 axle; uniform float roll; uniform vec4 ride;
  vec3 moved(vec3 p) {
    if (axle.w > 0.) { float a = roll / axle.w, c = cos(a), s = sin(a); vec2 d = p.xy - axle.xy; return vec3(axle.xy + vec2(d.x * c + d.y * s, d.y * c - d.x * s), p.z); }
    p.y += mix(ride.y, ride.x, clamp(p.x / ride.w + .5, 0., 1.)) + p.z * ride.z; return p;
  }
  vec3 turned(vec3 n) { if (axle.w > 0.) { float a = roll / axle.w, c = cos(a), s = sin(a); n.xy = vec2(n.x * c + n.y * s, n.y * c - n.x * s); } return n; }`;
const LOOK = `
  varying vec3 vN, vP, vC; varying vec2 vK;
  uniform float roadY, zup; vec3 yUp(vec3 v) { return zup > .5 ? vec3(v.x, v.z, -v.y) : v; }
  ${LIGHT}
  vec3 toEye(vec3 p) { return isOrthographic ? normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])) : normalize(yUp(cameraPosition) - p); }
  vec3 shade(vec3 n, vec3 v) {
    float kind = vK.x, nv = abs(dot(n, v)); if (dot(n, v) < 0.) n = -n;
    vec3 r = reflect(-v, n), c; r = normalize(r + vec3(0., .17 * sin(vP.x * 1.15 + vP.z * .9 + vP.y * 1.7), 0.)); vec3 e = street(r, vP);   // (a flat hood still gets a band of neon, not one flat colour)
    if (kind > 6.5) {   // the console's equalizer: tag 20 + row, the column from its place along the panel
      float row = vK.y - 20., col = floor(dot(vP.xz, vec2(.9397, -.3420)) * 6.515), k = floor(beat * 4.);
      float a = mix(hash1(col * 3.1 + k), hash1(col * 3.1 + k + 1.), fract(beat * 4.)), env = 1. - abs(fract(col * .055 + .5) - .5) * .5, lvl = 8. * env * (.18 + .55 * a + .34 * exp(-fract(beat) * 3.5) * (.5 + .5 * hash1(col)));
      c = vC * (row < lvl ? 1.05 : .07);
    } else if (kind > 5.5) { float b = fract(beat * .5 + (vK.y > 2.5 ? 0. : .5)); c = vC * (.55 + .75 * step(b, .5)) + e * .22; }   // the party bus's light tiles
    else if (kind > 4.5) c = vC * (.95 + .28 * nv) * flash(vK.y, vP);
    else if (kind > 3.5) { float g = fract((vP.x * .8 + vP.y * 1.1) * .55 - .1); c = vC * (.78 + .30 * steps(n.y * .5 + .5)) + e * .22 + vec3(.34, .16, .42) * step(.55, g) * step(g, .72); }
    else if (kind > 3.1) c = vC * mix(vec3(1.30, .80, .52), vec3(.75, .62, .60), sun) * (.42 + .58 * steps(max(0., dot(n, normalize(vec3(.1, .85, .5))))));   // inside a lit cabin
    else {
      vec3 night = mix(vec3(.09, .05, .22), vec3(.25, .17, .50), n.y * .5 + .5)
        + vec3(1., .28, .92) * .48 * steps(max(0., dot(n, normalize(vec3(-.25, .45, -.86)))))
        + vec3(1., .82, .76) * .62 * steps(max(0., dot(n, normalize(vec3(.30, .62, .72)))))
        + vec3(.10, .60, 1.) * .42 * steps(max(0., dot(n, normalize(vec3(-.92, .30, .24)))));
      vec3 day = mix(vec3(.34, .24, .32), vec3(.62, .50, .62), n.y * .5 + .5) + vec3(1.05, .72, .46) * .85 * steps(max(0., dot(n, normalize(vec3(.35, .55, .62)))));
      vec3 lit = mix(night, day, sun) * mix(.62, 1., smoothstep(.15, 1.05, vP.y - roadY)); float f = pow(1. - nv, 3.);   // (darker toward the road)
      if (kind > 2.2) {   // polished brass: warm and bright, dark only underneath, a hard glint on the edges
        float d = clamp(.5 + .5 * dot(n, normalize(vec3(-.18, .62, .76))), 0., 1.), band = sin(vP.y * 2.6 + vP.x * 1.3 - vP.z * .7) * .5 + sin(vP.y * 5.9 - vP.x * 2.1) * .3;   // soft bands, as a rolled moulding shows
        float s = steps(clamp(d * .82 + band * .17, 0., 1.));
        c = mix(vC * vC, vC, .25 + .45 * s) * mix(vec3(.10, .05, .20), vec3(.92, .84, .86), s) + vC * vec3(.10, .055, .06) + e * vC * .50 * mix(1., .6, sun) + vec3(1., .86, .56) * .60 * step(.93, d * .82 + band * .2);
      } else if (kind > 1.5) c = vC * (e * 1.15 + mix(vec3(.36, .31, .50), vec3(.55, .48, .74), smoothstep(-.2, .8, n.y)) * (.55 + .45 * lit));
      else {
        c = vC * lit + e * (kind > .5 ? .11 + .42 * f : .08 * f) + vec3(1., .92, .98) * .5 * step(.5, kind) * step(.965, dot(r, normalize(vec3(.22, .74, .55))));
        c += mix(vec3(.10, .75, 1.), vec3(1., .20, .85), smoothstep(-.4, .4, n.x)) * smoothstep(.66, .88, 1. - nv) * .55 * (1. - sun);
        c = max(vec3(0.), mix(vec3(dot(c, vec3(.299, .587, .114))), c, 1.16));
      }
    }
    return c;
  }`;

export async function makeVehicles({ url = '/club/art/vehicles-a/vehicles.glb', scene, layer = 0, road = -0.36, scale = .92, px = () => 1, occl = null, sun = { value: 0 }, beat = { value: 0 }, still = false, zup = false }) {   // zup: in Sunset's own scene (its world has z up and takes display colours)
  const gltf = await new GLTFLoader().loadAsync(url); gltf.scene.updateMatrixWorld(true);
  const shared = { sun, beat, time: { value: 0 }, roadPlane: { value: new T.Vector4() }, roadY: { value: still ? -99 : road }   /* (no darkening toward the road indoors) */, block: { value: 2 }, nf: { value: new T.Vector2(.1, 400) }, zup: { value: zup ? 1 : 0 } };
  const kinds = new Map(), col = new T.Color();

  const near = (a, i) => Math.imul(Math.round(a[i] * 500), 73856093) ^ Math.imul(Math.round(a[i + 1] * 500), 19349663) ^ Math.imul(Math.round(a[i + 2] * 500), 83492791);
  function read(root) {
    const solid = { p: [], n: [], c: [], k: [], a: [] }, glass = { p: [], n: [], c: [], k: [], a: [] }, inv = root.matrixWorld.clone().invert(), m = new T.Matrix4(), v = new T.Vector3(), at = new T.Vector3();
    let len = 0, high = 0;
    root.traverse((o) => {
      if (!o.isMesh) return;
      const [kind, hex, tag] = o.material.name.split('.'), out = kind === 'glass' ? glass : solid, P = o.geometry.attributes.position, N = o.geometry.attributes.normal, I = o.geometry.index;
      const r = o.userData.r ?? o.parent.userData.r ?? 0, own = o.userData.r != null ? o : o.parent; m.multiplyMatrices(inv, o.matrixWorld); if (r) at.setFromMatrixPosition(own.matrixWorld).applyMatrix4(inv);
      col.setStyle('#' + hex);
      for (let i = 0; i < (I ? I.count : P.count); i++) {
        const j = I ? I.getX(i) : i; v.fromBufferAttribute(P, j).applyMatrix4(m); out.p.push(v.x, v.y, v.z); len = Math.max(len, Math.abs(v.x) * 2); high = Math.max(high, v.y);
        v.fromBufferAttribute(N, j).transformDirection(m); out.n.push(v.x, v.y, v.z); out.c.push(col.r, col.g, col.b); out.k.push(KIND[kind] ?? 0, TAG[tag] || 0); out.a.push(at.x, at.y, at.z, r);
      }
    });
    const geo = (s) => { const g = new T.BufferGeometry(); for (const [k, n, a] of [['position', 3, s.p], ['axle', 4, s.a]]) g.setAttribute(k, new T.Float32BufferAttribute(a, n));
      const small = (k, n, a, A, m) => { const N = a.length / n, d = new A(N * 4); for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) d[i * 4 + j] = Math.round(a[i * n + j] * m); g.setAttribute(k, new T.BufferAttribute(d, 4, k !== 'kind')); };
      small('normal', 3, s.n, Int8Array, 127); small('color', 3, s.c.map((x) => Math.sqrt(x)), Uint8Array, 255); small('kind', 2, s.k, Uint8Array, 10); if (s.s) small('soft', 3, s.s, Int8Array, 127); return g; };
    // the outline needs one direction per corner, whatever the shading's hard edges are
    const sum = new Map(), N = solid.p.length / 3; solid.s = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const k = near(solid.p, i * 3); let q = sum.get(k); if (!q) sum.set(k, q = [0, 0, 0]); for (let j = 0; j < 3; j++) q[j] += solid.n[i * 3 + j]; }
    for (let i = 0; i < N; i++) { const q = sum.get(near(solid.p, i * 3)), l = Math.hypot(q[0], q[1], q[2]) || 1; for (let j = 0; j < 3; j++) solid.s[i * 3 + j] = q[j] / l; }
    const body = geo(solid);
    const lamps = JSON.parse(root.userData.lamps || '[]').map(([x, y, z, size, hex, tag]) => ({ p: [x, z, -y], size, c: new T.Color('#' + hex), tag }));
    let reach = 0; for (let i = 0; i < solid.p.length; i += 3) reach = Math.max(reach, Math.hypot(solid.p[i], solid.p[i + 1], solid.p[i + 2]));
    for (let i = 0; i < glass.p.length; i += 3) reach = Math.max(reach, Math.hypot(glass.p[i], glass.p[i + 1], glass.p[i + 2]));
    for (const l of lamps) reach = Math.max(reach, Math.hypot(...l.p));
    return { body, glass: glass.p.length ? geo(glass) : null, lamps, len, high, reach, ...lights(lamps, len) };
  }
  // quads: at = lamp point, corner = (across, along), info = (size, type 0 streak / 1 beam / 2 underglow / 3 halo, tag)
  function lights(lamps, len) {
    const make = (list) => {
      const g = new T.BufferGeometry(), P = [], C = [], K = [], I = [];
      for (const { p, c, size, type, tag } of list) for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { P.push(...p); K.push(a, b); C.push(c.r, c.g, c.b); I.push(size, type, TAG[tag] || 0); }
      for (const [k, n, a] of [['position', 3, P], ['corner', 2, K], ['color', 3, C], ['info', 3, I]]) g.setAttribute(k, new T.Float32BufferAttribute(a, n));
      return g;
    };
    const flat = [], halo = [];
    for (const l of lamps) {
      if (l.tag === 'z') { if (l.size > .6) flat.push({ ...l, type: 0 }); continue; }   // (lit signs and letters: no halo over the writing)
      if (l.tag !== 'u') { flat.push({ ...l, type: 0 }); halo.push({ ...l, type: 3 }); }
      if (l.tag === 'h') flat.push({ ...l, type: 1 });
    }
    const u = lamps.find((l) => l.tag === 'u'); if (u) flat.push({ ...u, p: [0, 0, 0], size: len, type: 2 });
    return { flat: make(flat), halo: make(halo) };
  }
  for (const root of [...gltf.scene.children]) { kinds.set(root.userData.name || root.name, read(root)); await new Promise((r) => setTimeout(r, 0)); }   // (one at a time: the room is running)

  const own = () => ({ roll: { value: 0 }, ride: { value: new T.Vector4(0, 0, 0, 5) }, dim: { value: 1 } });
  const base = {
    body: new T.ShaderMaterial({ side: T.DoubleSide,
      vertexShader: `attribute vec3 color; attribute vec2 kind; varying vec3 vN, vP, vC; varying vec2 vK; uniform float zup; ${MOVE}
        vec3 yUp(vec3 v) { return zup > .5 ? vec3(v.x, v.z, -v.y) : v; }
        void main() { vec4 w = modelMatrix * vec4(moved(position), 1.); vN = yUp(normalize(mat3(modelMatrix) * turned(normal))); vP = yUp(w.xyz); vC = color * color; vK = kind * .1; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `${LOOK}
        void main() { gl_FragColor = vec4(shade(normalize(vN), toEye(vP)), .99);
          ${LIT && still && /\/(beach|fire)\.glb$/.test(url) ? `
            vec3 normalW = normalize(vN);
            float beachSide = smoothstep(68.,82.,vP.z);
            vec3 key = normalize(mix(vec3(-.69,.42,1.),vec3(1.,.36,.24),beachSide));
            float rim = smoothstep(.18,.92,dot(normalW,key));
            vec3 warm = mix(vec3(1.,.43,.045),vec3(1.,.43,.29),beachSide);
            gl_FragColor.rgb = mix(gl_FragColor.rgb,gl_FragColor.rgb*mix(vec3(1.09,.73,.75),vec3(.89,.52,.78),beachSide)
              + warm*rim*(.12+.64*gl_FragColor.r),sun);
          ` : ''}
          #include <colorspace_fragment>
          if (zup > .5) gl_FragColor = vec4(sRGBTransferOETF(gl_FragColor).rgb, 1.);
        }` }),
    ink: new T.ShaderMaterial({ side: T.BackSide,
      vertexShader: `attribute vec3 soft; attribute vec2 kind; uniform float line; ${MOVE}
        void main() { vec4 w = modelMatrix * vec4(moved(position), 1.); vec3 n = normalize(mat3(viewMatrix) * mat3(modelMatrix) * turned(soft)); gl_Position = projectionMatrix * viewMatrix * w;
          gl_Position.xy += normalize(n.xy + vec2(1e-5)) * line * vec2(1. / 960., 1. / 540.) * gl_Position.w; if (kind.x > 45. || kind.y > 85.) gl_Position = vec4(3., 3., 3., 1.); }`,
      fragmentShader: `uniform float sun, zup; void main() { gl_FragColor = vec4(mix(vec3(.012, .005, .035), vec3(.06, .025, .06), sun), .99);
          #include <colorspace_fragment>
          if (zup > .5) gl_FragColor = vec4(sRGBTransferOETF(gl_FragColor).rgb, 1.);
        }` }),
    glass: new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      vertexShader: `attribute vec3 color; attribute vec2 kind; varying vec3 vN, vP, vC; varying vec2 vK; ${MOVE}
        void main() { vec4 w = modelMatrix * vec4(moved(position), 1.); vN = normalize(mat3(modelMatrix) * normal); vP = w.xyz; vC = color * color; vK = kind * .1; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `${LOOK}
        void main() { vec3 n = normalize(vN), v = toEye(vP); if (dot(n, v) < 0.) n = -n; vec3 e = street(reflect(-v, n), vP);
          float s = step(.55, fract((vP.x * .8 + vP.y * 1.1) * .55 - .1)) * step(fract((vP.x * .8 + vP.y * 1.1) * .55 - .1), .72);
          gl_FragColor = vec4(vC * vec3(.012, .010, .030) + e * .07 + vec3(.50, .16, .75) * s * .15, .16);
          #include <colorspace_fragment>
        }` }),
    // upside down under the road, at the road's depth: near curbs, palms and the vehicle itself cover it by the room's own depth
    mirror: new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      vertexShader: `attribute vec3 color; attribute vec2 kind; varying vec3 vN, vP, vC; varying vec2 vK; varying float vH; uniform vec4 roadPlane; uniform float roadY; uniform vec2 nf; ${MOVE}
        void main() { vec4 w = modelMatrix * vec4(moved(position), 1.); vN = normalize(mat3(modelMatrix) * turned(normal)); vP = w.xyz; vC = color * color; vK = kind * .1; vH = w.y - roadY;
          w.y = 2. * roadY - w.y; vec4 q = projectionMatrix * viewMatrix * w; vec2 n = q.xy / q.w; float z = -(roadPlane.x * n.x + roadPlane.y * n.y + roadPlane.w) / roadPlane.z;
          float m = isOrthographic ? 2. / (nf.y - nf.x) : 2. * nf.x * nf.y / ((nf.y - nf.x) * q.w * q.w);   // depth units per metre
          q.z = (z - m * .09 + (q.z / q.w - z) * .012) * q.w; gl_Position = q; }`,
      fragmentShader: `varying float vH; uniform float block, high, dim; ${LOOK}
        float h1(float x) { return fract(sin(x * 3.91) * 1573.3); }
        void main() { vec3 v = toEye(vP); v.y = -v.y;   // seen from below, as in the puddle
          vec3 c = shade(normalize(vN), v);
          float row = floor(gl_FragCoord.y / block), col = floor(gl_FragCoord.x / (block * 7.) + h1(row) * 9.), g = fract(sin(dot(vec2(col, row), vec2(17.2, 81.1))) * 4234.1);
          float d = clamp(vH / high, 0., 1.), a = mix(.74, .30, d) * mix(1., .25 + .75 * step(d * .85, g), smoothstep(.04, .30, d)) * (1. - smoothstep(.80, 1.05, d));
          a *= mix(1., .30, smoothstep(.55, .9, -normalize(vN).y));   // (the dark underside hardly shows)
          gl_FragColor = vec4(c * vec3(.80, .72, 1.) + vec3(.006, .002, .023), a * dim * (1. - .55 * sun));
          #include <colorspace_fragment>
        }` }),
    streaks: new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      vertexShader: `attribute vec3 color, info; attribute vec2 corner; varying vec3 vC; varying vec2 vS; varying float vT, vA; uniform float roadY; ${LIGHT}
        void main() { vec4 w = modelMatrix * vec4(position, 1.); vec3 side = vec3(1., 0., 0.), away = normalize(vec3(viewMatrix[0][2], 0., viewMatrix[2][2])); float h = w.y - roadY, back = h * 2.05;   // where the lamp's mirror image lies on the road, toward the viewer
          if (!isOrthographic) { vec3 d = cameraPosition - w.xyz; away = normalize(vec3(d.x, 0., d.z)); back = length(d.xz) * h / max(.2, h + cameraPosition.y - roadY); }
          side = vec3(away.z, 0., -away.x); vS = corner; vT = info.y; vA = .09 + .86 * smoothstep(.04, .20, info.x);
          if (info.y < .5) { float r = .05 + .62 * min(info.x, .34); w.xyz = vec3(w.x, roadY, w.z) + side * corner.x * r + away * (back * .50 + corner.y * (back * 1.15 + .55)); }
          else if (info.y < 1.5) { vec3 f = normalize(mat3(modelMatrix) * vec3(1., 0., 0.)), s = vec3(-f.z, 0., f.x); w.xyz = vec3(w.x, roadY, w.z) + f * (.10 + corner.y * 4.6) + s * corner.x * (.18 + 1.05 * corner.y); }
          else { vec4 o = modelMatrix * vec4((corner.y - .5) * (info.x + 1.7), 0., corner.x * 1.9, 1.); w.xyz = vec3(o.x, roadY, o.z); }
          w.y += .13; vC = color * flash(info.z, w.xyz) * (1. - sun * .8) * (info.y > .5 && info.y < 1.5 ? vec3(.85, .62, .36) : vec3(1.)); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec3 vC; varying vec2 vS; varying float vT, vA; uniform float block, dim;
        void main() { float row = floor(gl_FragCoord.y / block), g = fract(sin(row * 12.98) * 4375.5), a;
          if (vT < .5) { float x = abs(vS.x + (g - .5) * .5); a = (1. - smoothstep(.30, 1., x)) * smoothstep(0., .14, vS.y) * pow(1. - vS.y, 1.4) * (.45 + .55 * step(.30, g)) * vA; }
          else if (vT < 1.5) a = (1. - smoothstep(.10, 1., abs(vS.x))) * pow(1. - vS.y, 1.8) * smoothstep(0., .06, vS.y) * (.7 + .3 * g) * .30;
          else { vec2 q = vec2(vS.x, vS.y * 2. - 1.); a = (1. - smoothstep(.45, 1., length(q * q))) * (.7 + .3 * g) * .75; }
          gl_FragColor = vec4((vT > 1.5 ? a : floor(a * 7. + .5) / 7.) * vC * dim, 0.);
          #include <colorspace_fragment>
        }` }),
    glow: new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
      vertexShader: `attribute vec3 color, info; attribute vec2 corner; varying vec3 vC; varying vec2 vS; uniform vec4 ride; ${LIGHT}
        void main() { vec3 p = position; p.y += mix(ride.y, ride.x, clamp(p.x / ride.w + .5, 0., 1.)); vec4 w = viewMatrix * modelMatrix * vec4(p, 1.); vS = vec2(corner.x, corner.y * 2. - 1.); w.xyz += vec3(vS * (.09 + min(info.x, .35) * .95), .30); vC = color * flash(info.z, (modelMatrix * vec4(position, 1.)).xyz) * (1. - sun * .6); gl_Position = projectionMatrix * w; }`,
      fragmentShader: `varying vec3 vC; varying vec2 vS; uniform float dim; void main() { float a = pow(max(0., 1. - length(vS)), 2.2); gl_FragColor = vec4(a * vC * .46 * dim, 0.);
          #include <colorspace_fragment>
        }` }),
  };
  const made = [], free = new Map(), pv = new T.Matrix4(), pl = new T.Vector4();
  function aim(renderer, s, cam) {   // the road's plane in this camera's picture, for the mirror's depth
    pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert().transpose(); shared.roadPlane.value.copy(pl.set(0, 1, 0, -road)).applyMatrix4(pv); shared.nf.value.set(cam.near, cam.far);
  }
  function build(id) {
    const K = kinds.get(id), group = new T.Group(), u = own(), mats = {}; u.ride.value.w = K.len;
    const add = (key, geo, order, patched) => {
      if (!geo) return null; const m = base[key].clone(); m.uniforms = { ...shared, ...u, line: { value: 1.7 }, high: { value: K.high * scale } };
      if (patched && occl) mats[key] = occl.patch(m);
      const o = new T.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = order; o.layers.set(layer); group.add(o); return o;
    };
    // the mirror twice: its nearest faces first (depth only), then their colours, so see-through parts don't add up
    if (still) { const cut = !!occl; add('body', K.body, 0, cut); add('ink', K.body, 0, cut); add('glass', K.glass, 1, cut); const h = add('glow', K.halo, 2); h?.layers.set(zup ? 0 : 2);
      if (zup) { group.rotation.x = Math.PI / 2; for (const m of group.children) if (m !== h) Object.assign(m.material, { stencilWrite: true, stencilRef: 1, stencilZPass: T.ReplaceStencilOp }); }   // (the chatters' rings stop at them, as at its other props)
      scene.add(group); return { id, group, busy: true }; }
    const pre = add('mirror', K.body, -3); pre.material.colorWrite = false; pre.onBeforeRender = aim;
    const mir = add('mirror', K.body, -2); mir.material.depthWrite = false; mir.onBeforeRender = aim;
    add('streaks', K.flat, -1); add('body', K.body, 0, true); add('ink', K.body, 0, true); add('glass', K.glass, 1, true); add('glow', K.halo, 2, true);
    // P6: what is out of the picture isn't drawn (up to 7 layers and 40,000 triangles a vehicle, most of them off screen in a close shot). One ball
    // round the point on the road: it holds the vehicle, its mirror image below the road, the springs, the outline and the halos.
    // The streaks stay as they were: how far they reach depends on the camera.
    if (LEAN) for (const o of group.children) if (o.geometry !== K.flat) { o.geometry.boundingSphere ??= new T.Sphere(new T.Vector3(), K.reach + 1.2); o.frustumCulled = true; }
    group.scale.setScalar(scale); group.visible = false; scene.add(group);
    const v = { id, group, len: K.len * scale, high: K.high * scale, u, busy: false,
      place(x, z, yaw, dist) { group.position.set(x, road, z); group.rotation.y = yaw; u.roll.value = dist / scale; },
      wz(z8) { for (const k in mats) mats[k].value = z8; }, show(on) { group.visible = on; }, free() { group.visible = false; v.busy = false; } };
    made.push(v); return v;
  }
  return { ids: [...kinds.keys()], kinds, shared,
    get(id) { const v = made.find((x) => x.id === id && !x.busy) || build(id); v.busy = true; return v; },
    // every program and every model once, beside the running picture: no stop when the first one drives in
    async warm(renderer, cam, target) {
      const all = [...kinds.keys()].map((id) => made.find((x) => x.id === id) || build(id));
      renderer.setRenderTarget(target); for (const v of all) v.group.visible = true; const done = renderer.compileAsync(all[0].group, cam, scene); for (const v of all) if (!v.busy) v.group.visible = false; renderer.setRenderTarget(null);
      await done;
    },
    tick(seconds) { shared.time.value = seconds % 3600; shared.block.value = Math.max(1, 2 / px()); } };
}
