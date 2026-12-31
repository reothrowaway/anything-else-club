// Small things that move (owner, 22 Dec 2026: "small little animations that when you make a bunch, add up and make it all more alive").
// Every one is a quad whose whole life runs in the vertex shader from the clock and its own seed, so a thousand of them cost two draws
// per area and no script time. Areas: club, street (with Dear Leader Park), beach; only those in the picture are drawn.
// What stands where: the lists at the bottom, in the room's coordinates (x right, y up, z toward the camera). ?details=0 leaves them out.
import * as T from 'three';

import { LIT } from './3d-light.js';
import { house } from './3d-crossfade.js';

const K = { spark: 0, firefly: 1, moth: 2, dust: 3, bubble: 4, puff: 5, blink: 6, glint: 7, leaf: 8, note: 10, beam: 12, laser: 13, pool: 14, wire: 16, fish: 17, ring: 18, drop: 20, shadow: 21, fairy: 22, butterfly: 23, cloth: 24 };
const VERT = `
  attribute vec4 at, par, tint, how; attribute vec2 corner;   // at: place, seed; par: by kind; tint: colour, kind; how: size, period, gate, open
  uniform float ltDown; uniform vec4 ltLevels;
  uniform float time, beat, sun, px, zup; varying vec2 st; varying vec4 vC; varying float vK, vE;
  float h(float n) { return fract(sin(n * 91.345 + 47.853) * 43758.5453); }
  float open(float t) { return how.z <= 0. ? 1. : step(mod(t + par.w, how.z), how.w); }   // things that come now and then
  void main() {
    float k = tint.w, s = at.w, per = how.y, run = time / per + s, cyc = floor(run), ph = fract(run), r1 = h(cyc + s * 57.), r2 = h(cyc * 1.7 + s * 31.), r3 = h(cyc * 2.3 + s * 83.);
    vec3 p = at.xyz, c = tint.rgb; vec2 size = vec2(how.x); float a = 1.; vec2 q = corner * 2. - 1.; st = q; vK = k; vE = 0.;
    vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); if (zup > .5) { R = vec3(R.x, R.z, -R.y); U = vec3(U.x, U.z, -U.y); } bool flat_ = false, done = false; vec3 w = vec3(0.);
    if (k < .5) {   // spark: up, out and down again, a short streak along its flight
      float t = ph * per, an = r1 * 6.2832, v0 = par.x * (.72 + .28 * r2); vec3 v = vec3(cos(an) * par.y * r3, v0, sin(an) * par.y * r3); a = open(time - t) * (1. - ph) * (.7 + .3 * r2);
      p += v * t; p.y -= .5 * par.z * t * t; v.y -= par.z * t; vec2 d = vec2(dot(v, R), dot(v, U)); float L = length(d); d /= max(L, .001); q = vec2(d.y, -d.x) * q.x * how.x + d * q.y * (how.x + L * .035); w = p + R * q.x + U * q.y; done = true; c = mix(c, vec3(1., .97, .86), .55 * (1. - ph) * (1. - ph));
    } else if (k < 1.5) { p += par.xyz * vec3(sin(time * .31 + s * 40.) + .4 * sin(time * .83 + s * 17.), sin(time * .47 + s * 23.) * .6 + .5, cos(time * .27 + s * 61.)); a = pow(max(0., sin(time * 1.7 + s * 50.)), 3.);
    } else if (k < 2.5) { float g = time * (1.6 + s * 1.7) + s * 30.; p += vec3(cos(g) * par.x * (1. + .4 * sin(g * 2.7)), par.y * sin(g * 1.9), sin(g) * par.x); size.x *= .35 + .65 * abs(sin(time * 21. + s * 9.));
    } else if (k < 3.5) { p += vec3(sin(time * .13 + s * 33.) * par.x, mod(time * .05 + s * 9., 1.) * par.y, cos(time * .11 + s * 71.) * par.x); a = .35 + .65 * pow(.5 + .5 * sin(time * .9 + s * 44.), 4.);
    } else if (k < 4.5) { p.y += ph * par.y; p.x += par.x * sin(ph * 14. + s * 20.); a = open(time) * smoothstep(0., .1, ph) * (1. - smoothstep(.85, 1., ph)); size *= .6 + .6 * r1;
    } else if (k < 5.5) { p += vec3(par.x * ph * (.6 + .8 * r1) + .10 * sin(ph * 5. + s * 9.), par.y * ph, par.z * ph); size *= .45 + 1.7 * ph; a = open(time - ph * per) * smoothstep(0., .15, ph) * pow(1. - ph, 1.4); vE = r2;
    } else if (k < 6.5) { a = par.y > 0. ? step(fract(beat * par.y + s), par.x) : step(ph, par.x); a = max(a, par.z);
    } else if (k < 7.5) { float g = (ph - .86) / .14; p += par.xyz * (vec3(r1, r2, r3) - .5) * 2.; a = open(time) * (g < 0. ? 0. : sin(g * 3.1416)); size *= .6 + .7 * r2;
    } else if (k < 8.5) { float t = ph; p += vec3(par.x * t + .35 * sin(t * 11. + s * 8.), -par.y * t, par.z * t + .2 * cos(t * 9.)); a = open(time - ph * per) * smoothstep(0., .06, t) * (1. - smoothstep(.92, 1., t)); size *= vec2(.35 + .65 * abs(cos(t * 17. + s * 5.)), .6 + .4 * abs(sin(t * 13.))); vE = t * 9. + s * 6.;
    } else if (k < 10.5) { p += vec3(.22 * sin(ph * 6. + s * 9.) + par.x * ph, par.y * ph, 0.); a = open(time) * smoothstep(0., .12, ph) * (1. - smoothstep(.6, 1., ph)); vE = r1;
    } else if (k < 14.5) {   // beam, laser, pool: from a head to a wandering spot on the floor
      float g = beat * 6.2832 / per + s * 6.2832; vec3 e = vec3(par.x + how.z * sin(g) * .9, .03, par.y + how.w * sin(g * 1.37 + s * 4.)); float bar = floor(beat / 4. + s * 3.); vec3 hue = h(bar) < .34 ? vec3(1., .22, .85) : h(bar) < .67 ? vec3(.15, .85, 1.) : vec3(1., .70, .22); c = mix(c, hue, par.w);
      if (k < 12.5) { vec3 d = e - p; vec2 z = vec2(dot(d, R), dot(d, U)); z = normalize(vec2(z.y, -z.x)); float wd = mix(how.x * .22, how.x, corner.y); w = mix(p, e, corner.y) + (R * z.x + U * z.y) * q.x * wd; done = true; vE = corner.y; a = par.z * (.70 + .45 * exp(-fract(beat) * 4.)); }
      else if (k < 13.5) { float g2 = beat * .39 + s * 5.; e = vec3(par.x + 9.5 * sin(g2 * .7 + s * 2.4) , .05, par.y + 4.5 * cos(g2)); vec3 d = e - p; vec2 z = vec2(dot(d, R), dot(d, U)); z = normalize(vec2(z.y, -z.x)); w = mix(p, e, corner.y) + (R * z.x + U * z.y) * q.x * how.x; done = true; vE = corner.y; a = step(mod(beat + 16., par.z), par.w * 32.) * step(.12, fract(beat * 2. + s)); c = tint.rgb; }
      else { p = e; flat_ = true; size = vec2(how.x * 1.25, how.x * .95); a = par.z * (.70 + .45 * exp(-fract(beat) * 4.)); }
    } else if (k < 16.5) { vec3 b = vec3(par.xyz), m = mix(p, b, corner.y); float sg = 4. * corner.y * (1. - corner.y); m.y -= par.w * sg; w = m + U * q.x * how.x; done = true;
    } else if (k < 17.5) { float t = ph * per / 1.1; a = step(t, 1.) * step(.45, r3); float dir = r1 < .5 ? -1. : 1.; p += vec3((r2 - .5) * par.x + dir * (t - .5) * .9, par.y * 4. * t * (1. - t), (r1 - .5) * par.z); float an = dir * (1. - 2. * t) * 1.1; mat2 m2 = mat2(cos(an), sin(an), -sin(an), cos(an)); q = m2 * (q * vec2(how.x * dir, how.x * .5)); w = p + R * q.x + U * q.y; done = true;
    } else if (k < 18.5) { p.xz += (vec2(r1, r2) - .5) * par.xy; flat_ = true; size *= .15 + ph; a = open(time) * (1. - ph) * step(par.z, r3);
    } else if (k < 20.5) {   // sprinkler: a turning jet of drops
      float t = ph * per, an = (time - t) * par.x + floor(s * 3.) * 2.0944, v0 = par.y * (.75 + .25 * r2); vec3 v = vec3(cos(an) * v0, par.z, sin(an) * v0); p += v * t; p.y = max(at.y, p.y - 4.9 * t * t); a = open(time - t) * (1. - .5 * ph) * step(at.y + .001, p.y);
    } else if (k < 21.5) { float t = fract(time / per + s); p += vec3(par.x * (t - .5), 0., par.z * (t - .5) + .5 * sin(t * 9.)); flat_ = true; vE = abs(sin(time * 3.2 + s * 40.)); a = open(time);
    } else if (k < 22.5) { a = .40 + .60 * pow(.5 + .5 * sin(time * (1.1 + s) + s * 70.), 2.); a *= mix(1., .45, step(.985, h(floor(time * 9.) + s * 99.)));
    } else if (k < 23.5) { p += par.xyz * vec3(sin(time * .37 + s * 30.) + .3 * sin(time * 1.9 + s), .5 + .5 * sin(time * 1.3 + s * 12.) + .12 * sin(time * 7. + s * 5.), cos(time * .29 + s * 50.)); size.x *= .25 + .75 * abs(sin(time * 9. + s * 20.)); a = 1.;
    } else {   // cloth: a strip of a flag, corner.x along it
      float u = (par.x + corner.x) / par.y, f = sin(u * 7. - time * 5.5 + s * 9.) * u; w = p + vec3(u * how.x, -(corner.y) * how.z * (1. - .10 * u) + f * how.z * .16 - u * u * how.z * .15, f * .22); vE = f; done = true; st = corner;
    }
    // (23 Dec 2026: Sunset's camera passes close over the sea: a glint there never gets larger than about 26 px, it was a big white cross)
    if (zup > .5 && k > 6.5 && k < 7.5) size *= min(1., 26. * (projectionMatrix * viewMatrix * vec4(p.x, -p.z, p.y, 1.)).w / (960. * projectionMatrix[0][0] * max(size.x, .001)));
    if (!done) w = flat_ ? p + vec3(q.x * size.x, 0., q.y * size.y) : p + R * q.x * size.x + U * q.y * size.y;
    if (zup > .5) w = vec3(w.x, -w.z, w.y);   // Sunset's world
    ${LIT ? `if (at.z < 32. && zup < .5) {
      if (k == 22. || k == 6.) a *= mix(1.,ltLevels.y,ltDown);
      if (k == 7. || k == 3.) a *= 1.-.85*ltDown;
      if (k == 2. && at.z < 7.) c *= 1.-.88*ltDown;
    }` : ''}
    vC = vec4(c, a); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); if (a <= .004 || (projectionMatrix[2][3] != 0. && distance(w, cameraPosition) < 3.2)) gl_Position = vec4(3., 3., 3., 1.);   /* (Quickdraw's camera on the sand: no butterfly across the whole lens) */
  }`;
const FRAG = (light) => `
  uniform float sun, time, zup; varying vec2 st; varying vec4 vC; varying float vK, vE;
  float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return step(max(d.x, d.y), 0.); }
  void main() {
    float k = vK, r = length(st), a = vC.a; vec3 c = vC.rgb;
    ${light ? `
    if (k < .5) a *= (1. - abs(st.x)) * (1. - smoothstep(.4, 1., abs(st.y)));
    else if (k < 1.5) a *= max(1. - smoothstep(.10, .30, r), .35 * pow(max(0., 1. - r), 2.));
    else if (k < 3.5) a *= 1. - smoothstep(.3, .9, r);
    else if (k < 4.5) a *= smoothstep(.45, .75, r) * (1. - smoothstep(.85, 1., r)) + .8 * (1. - smoothstep(.12, .28, length(st - vec2(-.35, .4))));
    else if (k < 6.5) a *= max(1. - smoothstep(.28, .42, r), .45 * pow(max(0., 1. - r), 2.));
    else if (k < 7.5) a *= max(0., 1. - r) * (max(0., 1. - abs(st.x) * 9.) + max(0., 1. - abs(st.y) * 9.) + .6 * (1. - smoothstep(.0, .3, r)));
    else if (k < 12.5) { float e = 1. - abs(st.x); a *= e * e * (1. - vE * .55) * 1.05 * (.85 + .15 * sin(vE * 40. - time * 3.)); }
    else if (k < 13.5) a *= (1. - abs(st.x)) * (1. - vE * .5) * .85;
    else if (k < 14.5) a *= pow(max(0., 1. - r), 1.05) * 2.1;
    else if (k < 18.5) a *= smoothstep(.72, .86, r) * (1. - smoothstep(.90, 1., r)) * .7;
    else if (k < 20.5) a *= 1. - smoothstep(.3, .9, r);
    else a *= max(1. - smoothstep(.22, .36, r), .5 * pow(max(0., 1. - r), 2.));
    a *= mix(1., (k > 11.5 && k < 14.5) ? .15 : .85, sun);
    gl_FragColor = vec4(c * a, 0.);` : `
    if (k < 2.5) { a *= step(abs(st.y), .8 - .5 * abs(st.x)); }                                                    // moth
    else if (k < 5.5) { float n = .75 + .25 * sin(st.x * 5. + vE * 20.) * sin(st.y * 4. + vE * 9.); a *= pow(max(0., 1. - r * (1.1 - .1 * n)), 1.2) * n * .55; c = mix(c, vec3(.95, .80, .74), sun * .5); }
    else if (k < 8.5) { float an = vE; vec2 p = mat2(cos(an), sin(an), -sin(an), cos(an)) * st; float e = 1. - p.x * p.x; a *= step(abs(p.y), .52 * e); c *= .8 + .4 * step(p.y, 0.) - .35 * step(abs(p.y), .07); }
    else if (k < 10.5) { float n = step(length((st - vec2(-.35, -.62)) * vec2(1., 1.35)), .32) + box(st - vec2(-.08, .10), vec2(.06, .72)) + (vE > .5 ? box(st - vec2(.22, .74), vec2(.30, .12)) + box(st - vec2(.48, .20), vec2(.06, .55)) + step(length((st - vec2(.22, -.42)) * vec2(1., 1.35)), .32) : box(st - vec2(.10, .62), vec2(.18, .13))); a *= min(1., n); }
    else if (k < 16.5) a *= .9;
    else if (k < 17.5) { float b = step(length(st * vec2(1., 1.9) - vec2(.15, 0.)), .72), f = step(abs(st.y), (-.45 - st.x) * 1.4) * step(-1., st.x); a *= max(b, f); c = mix(c, vec3(.95, 1., 1.), step(st.y, -.05) * .6); }
    else if (k < 21.5) { float x = abs(st.x), y = st.y + x * (.7 * vE) - .1; a *= step(abs(y), .16 * (1.05 - x)) + step(length(st * vec2(3.2, 1.6)), .5); a = min(a, 1.) * .30; }
    else if (k < 23.5) { float x = abs(st.x); a *= step(length(vec2(x - .5, st.y - .28) * vec2(1., 1.1)), .46) + step(length(vec2(x - .42, st.y + .38)), .30); a = min(1., a); c = mix(c, vec3(.08, .05, .12), step(x, .07) + .55 * step(.80, length(vec2(x, st.y)))); }
    else { c *= .82 + .5 * vE; }
    if (a < .02) discard;
    gl_FragColor = vec4(c, a);`}
    #include <colorspace_fragment>
    if (zup > .5) gl_FragColor.rgb = sRGBTransferOETF(gl_FragColor).rgb;
  }`;

export function makeDetails({ scene, sun, beat, px = () => 1, layer = 2, occl = null, zup = false }) {
  const uni = { ...house, time: { value: 0 }, beat, sun, px: { value: 1 }, zup: { value: zup ? 1 : 0 } }, areas = {};
  const corner = new T.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2), index = new T.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1), LIGHT = new Set(['spark', 'firefly', 'dust', 'bubble', 'blink', 'glint', 'beam', 'laser', 'pool', 'ring', 'drop', 'fairy']);
  const mats = [false, true].map((over) => [true, false].map((light) => { const m = new T.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG(light), transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, blending: T.CustomBlending,
    blendSrc: light ? T.OneFactor : T.SrcAlphaFactor, blendDst: light ? T.OneFactor : T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }); if (over && occl) occl.patch(m); return m; }));   // over: the beach's, in front of its tower and torches (their depth is the people layer's)
  // one stage pixel is about .026 m: the smallest things need a few of them to be seen on a stream
  const BIG = { spark: 2.3, firefly: 1.8, moth: 1.9, dust: 2.2, bubble: 2., blink: 2.1, fairy: 2.1, laser: 2., drop: 1.9, glint: 1.35, note: 1.35, leaf: 1.35, butterfly: 1.5, puff: 1.2, wire: 1.5 }, HOT = { spark: 1.3, fairy: 1.35, blink: 1.3, glint: 1.4, firefly: 1.3, dust: 1.2 };
  let n = 0; const col = new T.Color(), rnd = (i) => { const x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453; return x - Math.floor(x); };
  function add(area, kind, at, o = {}) {
    const A = areas[area] ||= { list: [[], []], meshes: [] }; col.set(o.c || '#ffffff');
    A.list[LIGHT.has(kind) ? 0 : 1].push([...at, o.seed ?? rnd(++n), ...(o.p || [0, 0, 0, 0]), ...[col.r, col.g, col.b].map((v) => v * (o.k ?? 1) * (HOT[kind] ?? 1)), K[kind], (o.size ?? .05) * (BIG[kind] ?? 1), o.per ?? 1, o.gate ?? 0, o.open ?? 0]);
  }
  function build() {
    for (const [area, A] of Object.entries(areas)) A.list.forEach((L, i) => {
      if (!L.length) return; const g = new T.InstancedBufferGeometry(); g.setAttribute('corner', corner); g.setIndex(index); g.instanceCount = L.length; const buf = new T.InstancedInterleavedBuffer(new Float32Array(L.flat()), 16);
      ['at', 'par', 'tint', 'how'].forEach((k, j) => g.setAttribute(k, new T.InterleavedBufferAttribute(buf, 4, j * 4)));
      const m = new T.Mesh(g, mats[area === 'beach' ? 1 : 0][i]); m.frustumCulled = false; m.layers.set(layer); m.renderOrder = 3 - i; scene.add(m); A.meshes.push(m);
    });
  }
  return { add, build, areas, count: () => Object.fromEntries(Object.entries(areas).map(([k, a]) => [k, a.list[0].length + a.list[1].length])),
    show(area, on) { for (const m of areas[area]?.meshes || []) m.visible = on; }, tick(t) { uni.time.value = t % 7200; uni.px.value = px(); } };
}

// ---------- what stands where ----------
export function furnish(D, M, only) {
  if (only) { const add = D.add; D = { ...D, add: (area, ...a) => (area === only ? add(area, ...a) : 0) }; }
  const R = (a, b) => a + (b - a) * Math.random(), many = (n, f) => { for (let i = 0; i < n; i++) f(i, i / n); }, rot = (x, z, d) => { const a = d * Math.PI / 180; return [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)]; };
  // ---- the club ----
  const C = 'club', floor = [-7.9, 6.9];
  // moving heads: from both trusses and the crown over the sign down to the dance floor, with their spots on the tiles
  if (!LIT) for (const [x, y, z, c, s] of [[-17.24, 2.84, 10.2, '#30e4ff', .0], [-16.03, 2.84, 9.9, '#ff5ad8', .3], [-2.02, 2.7, 2.7, '#30e4ff', .55], [-.82, 2.7, 2.7, '#ff5ad8', .8], [-12.6, 9.2, 1.6, '#ffc060', .15], [-7.6, 9.4, -.4, '#c060ff', .65]])
    for (const k of ['beam', 'pool']) D.add(C, k, [x, y, z], { c, seed: s, p: [floor[0], floor[1], k === 'beam' ? .62 : .8, .75], size: k === 'beam' ? .95 : 1.05, per: 22 + s * 9, gate: 5.2, open: 3.4 });
  // lasers: a fan of ten from over the screen, eight bars in every thirty-two
  if (!LIT) many(10, (i, f) => D.add(C, 'laser', [-10.4, 6.0, .3], { c: i % 2 ? '#40ffb0' : '#ff40e0', seed: f, p: [-7, 8, 128, .5], size: .022, k: 1.5 }));
  // cold sparks: two fountains at the stage every ninety seconds, little ones on the lounge tables now and then
  for (const [x, z] of [[-14.7, 3.0], [-5.6, -.35]]) many(170, () => D.add(C, 'spark', [x, .25, z], { c: '#ffc060', p: [6.9, 1.35, 6.8, 0], size: .026, per: R(1.0, 1.75), gate: 90, open: 6.5, k: 1.7 }));
  for (const [x, y, z, w] of [[13.9, 1.0, .1, 11], [21.5, 1.3, 4.3, 47], [14.5, 1.0, 8.4, 71], [11.3, 1.55, -5.3, 29]]) many(26, () => D.add(C, 'spark', [x, y + .3, z], { c: '#ffe0a0', p: [1.9, .7, 5.2, w], size: .014, per: R(.45, .85), gate: 84, open: 9, k: 1.4 }));
  // glints on brass, bottles, glass, the mirror ball
  for (const [x, y, z, sx, sy, sz, c, m] of [[-10.6, 5.6, .1, 4.4, .2, 1.8, '#fff0c0', 9], [-17.7, 5.5, 2.3, 1.2, 2.6, .5, '#fff0c0', 8], [-3.8, 5.0, -3.4, 1.2, 2.4, .5, '#fff0c0', 8], [5.6, 6.2, -2.4, 2.8, .8, .6, '#ffe8f4', 10], [5.55, 2.8, -4.5, 1.1, .8, .05, '#ffffff', 16], [5.9, 1.95, -4.2, 2.8, .02, .3, '#fff0c0', 8], [1.0, 6.6, -6.2, 2.4, 1.0, .9, '#fff0c0', 5], [9.2, 7.2, -7.8, 2.3, .9, .8, '#fff0c0', 5], [14.3, 6.8, -5.1, 2.1, .9, 1.4, '#fff0c0', 5], [19.2, 6.0, -1.3, 2.0, .8, 1.8, '#fff0c0', 5], [-2.3, 3.9, 2.3, .4, .4, .3, '#d8f0ff', 9], [-7.25, 3.4, 1.0, .8, .8, .2, '#fff0c0', 4], [-7.9, .08, 6.9, 6.5, .0, 5.2, '#ffffff', 14]])
    many(m, () => D.add(C, 'glint', [x, y, z], { c, p: [sx, sy, sz, 0], size: R(.16, .30), per: R(4, 11) }));
  // fairy lights wound round the club's palms and along the bar steps; dust in the light over the floor
  for (const [x, y0, y1, z, r] of M.palms.club) many(26, (i, f) => { const a = f * 6.283 * 5; D.add(C, 'fairy', [x + r * Math.cos(a), y0 + (y1 - y0) * f, z + r * Math.sin(a)], { c: '#ffc878', size: .055, k: .9 }); });
  for (let s = 0; s < 4; s++) many(15, (i, f) => { const a = Math.PI * (.10 + .80 * f), rr = 1.95 - .28 * s; D.add(C, 'blink', [6.34 + rr * Math.cos(a), .12 + .24 * s, -2.55 + (2.45 - .36 * s) * Math.sin(a)], { c: '#ff70d0', seed: 1 - (f * .5 + s * .12), p: [.35, .5, .18, 0], size: .06 }); });
  many(70, () => { const [dx, dz] = rot(R(-6, 6), R(-5, 5), -20); D.add(C, 'dust', [floor[0] + dx, R(.3, 1), floor[1] + dz], { c: Math.random() < .5 ? '#ffb0f0' : '#a0e8ff', p: [.8, 3.4, 0, 0], size: R(.018, .034), k: .8 }); });
  // the DJ's mixer lights, music from the console and the jukebox, bubbles over the bar, a puff from the haze machine and two CO2 jets
  many(14, (i) => D.add(C, 'blink', [-11.5 + (i % 7) * .12, 1.82, -.05 + Math.floor(i / 7) * .16 - (i % 7) * .043], { c: ['#40ff90', '#ffd040', '#ff4060'][i % 3], p: [.5, [1, 2, .5][i % 3], .1, 0], size: .035 }));
  many(7, (i) => D.add(C, 'note', [-11.0 + i * .3, 2.3, .4], { c: ['#ff8ae0', '#7ae8ff', '#ffe08a'][i % 3], p: [R(-.5, .5), 1.7, 0, i * 7], size: .15, per: R(3.5, 5), gate: 40, open: 16 }));
  many(4, (i) => D.add(C, 'note', [-7.2 + i * .15, 3.7, .7], { c: ['#ffd070', '#ff9ac8'][i % 2], p: [R(.1, .5), 1.4, 0, i * 5 + 22], size: .13, per: R(3.5, 5), gate: 46, open: 12 }));
  many(16, () => D.add(C, 'bubble', [R(4.2, 7.4), 2.0, -4.45], { c: '#d8f4ff', p: [.05, R(.5, 1.0), 0, 0], size: R(.025, .045), per: R(2.5, 4.5) }));
  many(12, () => D.add(C, 'puff', [-15.6, .15, 9.0], { c: '#b48aff', p: [2.6, .35, -.8, 5], size: .8, per: R(4, 6.5), gate: 34, open: 5 }));
  for (const [x, z] of [[-14.2, 3.3], [-6.2, 0]]) many(16, () => D.add(C, 'puff', [x, .5, z], { c: '#dff4ff', p: [R(-.25, .25), 5.2, 0, 45], size: .42, per: R(.9, 1.5), gate: 90, open: 1.6 }));
  // moths round the bar's globes, drips from the canopy edge ringing on the wet floor
  for (const [x, z, y] of M.globes.slice(0, 7)) many(2, () => D.add(C, 'moth', [x, y + .3, z], { c: '#fff0d0', p: [.38, .22, 0, 0], size: .045 }));
  many(14, () => D.add(C, 'ring', [R(-1, 11), .03, R(1, 12)], { c: '#8fb8ff', p: [2, 2, .35, 0], size: .42, per: R(3, 6), k: .5 }));
  // second pass: a light strip under the counter, a flamed cocktail, confetti and camera flashes with the sparks, soap bubbles over the floor,
  // red pilot lights on the walls, a row of tea lights on the terrace wall
  many(44, (i, f) => { const u = -3.0 + 6.0 * f, o = .74 - .062 * u * u - .004 * u * u * u * u; D.add(C, 'blink', [5.87 + u, .98, -4.86 + o], { c: i % 2 ? '#ff50c8' : '#40d8ff', seed: 1 - f, p: [.45, .25, .30, 0], size: .07, k: .9 }); });
  many(34, () => D.add(C, 'spark', [7.35, 2.05, -4.25], { c: '#ff8a30', p: [2.3, .45, .6, 17], size: .030, per: R(.35, .75), gate: 38, open: 1.3, k: 1.3 }));
  many(120, (i) => D.add(C, 'leaf', [floor[0] + R(-7, 7), 7.0 + R(0, 1.5), floor[1] + R(-5, 5)], { c: ['#ff5ac8', '#40d8ff', '#ffd040', '#8affa0', '#ffffff'][i % 5], p: [R(-1, 1), 8.0, R(-.5, .5), 88.5], size: .085, per: R(4.5, 8), gate: 90, open: 5 }));
  many(16, () => { const [dx, dz] = rot(R(-6, 6), R(-5, 5), -20); D.add(C, 'glint', [floor[0] + dx, R(.7, 1.3), floor[1] + dz], { c: '#ffffff', p: [.8, .2, .8, 0], size: R(.45, .7), per: R(9, 24), k: 1.2 }); });
  many(26, () => D.add(C, 'bubble', [R(-16.6, -13), R(.6, 1.2), R(8.4, 10.4)], { c: ['#ffc8f4', '#c8f0ff', '#e0ffd8'][Math.floor(R(0, 3))], p: [R(.5, 1.4), R(2.4, 4.2), 0, 9], size: R(.05, .10), per: R(5, 9), gate: 62, open: 34 }));
  for (const [x, y, z] of [[-21.5, 5.2, 3.9], [-1.2, 5.6, -5.2], [12.9, 6.6, -6.4], [22.6, 4.4, 1.6]]) D.add(C, 'blink', [x, y, z + .4], { c: '#ff3040', p: [.12, 0, 0, 0], size: .07, per: 2.4 });
  for (const [x, z, d, l, y] of [[2.45, -2.72, 50, 4.2, 1.02], [10.83, -3.22, -39, 5.2, 1.02]]) many(7, (i, f) => { const [dx, dz] = rot((f + .07 - .5) * l, 0, d); D.add(C, 'fairy', [x + dx, y + .12, z + dz + .25], { c: '#ffa850', size: .10 }); });
  // ---- Ocean Drive ----
  const S = 'street';
  for (const [x, z, y] of M.street_lamps) many(4, () => D.add(S, 'moth', [x, y + .35, z], { c: '#fff4dc', p: [R(.35, .6), .3, 0, 0], size: .055 }));
  // string lights from pillar to pillar along the front, over the tables, and lamp to lamp
  const posts = M.globes.slice(7).map(([x, z, y]) => [x, y + .75, z]); const tie = (area, a, b, sag, m, c) => { let prev = null; for (let i = 0; i <= 10; i++) { const f = i / 10, q = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - 4 * sag * f * (1 - f), a[2] + (b[2] - a[2]) * f]; if (prev) D.add(area, 'wire', prev, { c: '#1a1030', p: [...q, 0], size: .012 }); prev = q; }
    many(m, (i) => { const f = (i + .5) / m; D.add(area, 'fairy', [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - 4 * sag * f * (1 - f) - .07, a[2] + (b[2] - a[2]) * f], { c: c[i % c.length], size: .15, k: 1.3 }); }); };
  for (let i = 0; i + 1 < posts.length; i++) { const [a, b] = [posts[i], posts[i + 1]]; D.add(S, 'wire', [a[0], a[1] - .6, a[2]], { c: '#2a1c48', p: [a[0], a[1], a[2], 0], size: .02 }); tie(S, a, b, .32, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / .55), ['#ffd080', '#ff80c8', '#80e0ff', '#ffd080']); }
  D.add(S, 'wire', [posts.at(-1)[0], posts.at(-1)[1] - .6, posts.at(-1)[2]], { c: '#2a1c48', p: [...posts.at(-1), 0], size: .02 });
  for (const [x, y0, y1, z, r] of M.palms.street) many(22, (i, f) => { const a = f * 6.283 * 5; D.add(S, 'fairy', [x + r * Math.cos(a), y0 + (y1 - y0) * f, z + r * Math.sin(a)], { c: i % 2 ? '#ffd48a' : '#ffb0e0', size: .055, k: .85 }); });
  // coffee steam from the cart, leaves and a page of newspaper skipping along the sidewalk, rain drops left in the gutter
  for (let i = 0; i < 14; i++) D.add(S, 'puff', [-12.72, 1.0, 25.2], { c: '#fff2ff', p: [.12, 1.15, 0, 0], size: .13, per: 2.6, seed: i / 14 });   // (one wisp from the cup)
  many(9, (i) => D.add(S, 'leaf', [R(-14, 0), .25, R(26, 21)], { c: ['#58b060', '#d89040', '#e8e0d0'][i % 3], p: [R(9, 16), R(-.05, .1), R(-5, -3.4), i * 9], size: R(.10, .17), per: R(7, 11), gate: 50, open: 14 }));
  many(30, () => { const f = R(-34, 26); D.add(S, 'ring', [f, -.33, 31 - f * .43 + R(-3.5, 3.5)], { c: '#9ab0ff', p: [2.5, 1.2, .5, 0], size: .34, per: R(2.5, 5), k: .55 }); });
  // second pass: steam from a manhole, lamps' halos of dust, a loose page, a phone booth's worth of neon buzz on the hotels
  many(9, () => D.add(S, 'puff', [-20.5, -.3, 36.5], { c: '#b8a8d8', p: [.7, 1.9, 0, 0], size: .42, per: R(2.4, 4.2) }));
  for (const [x, z, y] of M.street_lamps) many(7, () => D.add(S, 'dust', [x, y - .3, z], { c: '#ffe0b0', p: [.75, .9, 0, 0], size: R(.022, .035) }));
  // ---- Dear Leader Park (seen on the way to the beach) ----
  for (const [x, z] of [[-20.37, 63.94], [-11.42, 59.79], [5.63, 55.15], [17.95, 47.95]]) many(4, () => D.add(S, 'moth', [x, 3.0, z], { c: '#fff4dc', p: [R(.4, .7), .35, 0, 0], size: .06 }));
  many(60, () => D.add(S, 'firefly', [R(-24, 26), .4, R(50, 70)], { c: '#e8ff70', p: [1.4, .7, 1.0, 0], size: .13 }));
  for (const [x, z, w] of [[-8.2, 63.2, 0], [10.6, 58.0, 9], [-18.6, 58.6, 18]]) { many(90, () => D.add(S, 'drop', [x, .12, z], { c: '#d8f0ff', p: [1.6, 2.7, 3.6, w], size: .032, per: R(.62, .78), gate: 40, open: 24, k: .8 })); many(5, () => D.add(S, 'ring', [x, .06, z], { c: '#c8e8ff', p: [4, 4, .3, 0], size: .3, per: R(1, 2), k: .4 })); }
  // (none in front of the monument's lettering)
  many(9, (i) => D.add(S, 'butterfly', [i % 2 ? R(-16, -8.6) : R(5.8, 15), .7, R(54, 66)], { c: ['#ff9a40', '#ffe070', '#8ad0ff', '#ff8ac8'][i % 4], p: [1.8, .8, 1.2, 0], size: .13 }));
  many(10, (i) => D.add(S, 'leaf', [i % 2 ? R(-20, -9.4) : R(5, 22), 4.2, R(50, 60)], { c: ['#78a058', '#c89048', '#ff9ac0'][i % 3], p: [R(.8, 2.2), 4.1, R(.3, 1), 0], size: .13, per: R(8, 14) }));
  many(12, () => D.add(S, 'glint', [-1.39, 2.6, 53.9], { c: '#fff0c0', p: [2.2, 1.6, .1, 0], size: R(.2, .34), per: R(5, 10) }));
  many(9, (i) => D.add(S, 'fairy', [-1.39 - 2.0 + i * .5, .30 + (i % 2) * .05, 54.42 + (i % 3) * .08], { c: '#ffb050', size: .13, k: 1.2 }));   // tea lights at the monument
  many(5, (i) => D.add(S, 'leaf', [R(-10, 6), .3, R(60, 63)], { c: '#f4ecd8', p: [R(5, 9), .05, R(-2, -1), i * 13], size: .20, per: 9, gate: 70, open: 10 }));
  // ---- the beach ----
  const B = 'beach', torches = [[-18.58, 115.14, 1.55], [-12.89, 114.06, 1.6], [-2.11, 111.78, 1.75], [8.32, 110.1, 1.68], [16.32, 109.02, 1.5]];
  for (const [x, z, y] of torches) many(9, () => D.add(B, 'spark', [x, y + .2, z], { c: '#ffb050', p: [1.0, .35, -.4, 0], size: .020, per: R(1.0, 2.0) }));
  many(46, () => D.add(B, 'spark', [2.48 + R(-.3, .3), .8, 102.53 + R(-.3, .3)], { c: '#ff9a40', p: [1.9, .55, -.35, 0], size: .024, per: R(1.4, 2.8) }));
  many(8, () => D.add(B, 'puff', [2.48, 1.9, 102.4], { c: '#8a6a80', p: [.9, 2.4, 0, 0], size: .55, per: R(3.5, 6) }));
  many(70, () => { const x = R(-24, 24); D.add(B, 'glint', [x, .1, 117.5 - x * .17 + R(0, 13)], { c: Math.random() < .6 ? '#fff0c8' : '#ffb0d8', p: [1.5, 0, .8, 0], size: R(.16, .34), per: R(3, 9) }); });
  many(26, () => D.add(B, 'glint', [R(-22, 22), .06, R(84, 108)], { c: '#fff4e0', p: [2, 0, 2, 0], size: R(.08, .14), per: R(5, 12) }));   // shells and wet sand
  many(5, (i) => D.add(B, 'fish', [-16 + i * 8, .05, 124 - i], { c: '#7a9ac8', p: [6, .85, 3, 0], size: .30, per: 7 + i * 1.7 })); many(5, (i) => D.add(B, 'ring', [-16 + i * 8, .04, 124 - i], { c: '#e8f4ff', p: [6, 3, .4, 0], size: .7, per: 3.5 + i * .6, k: .5 }));
  many(7, (i) => D.add(B, 'shadow', [0, .12, 92 + (i % 3) * .8 + Math.abs(i - 3) * .7], { c: '#2a1030', seed: .5 - Math.abs(i - 3) * .012, p: [64, 0, 16, 0], size: .62, per: 26, gate: 0 }));   // a flight of pelicans overhead
  many(6, (i) => D.add(B, 'butterfly', [R(-20, 20), .8, R(80, 88)], { c: ['#ff9a40', '#ffe070', '#ff8ac8'][i % 3], p: [2, .8, 1.4, 0], size: .13 }));
  many(5, (i) => D.add(B, 'note', [7.55 + i * .16, 1.75, 101.4], { c: ['#ffffff', '#ffd070', '#ff9ac8'][i % 3], p: [R(-.2, .3), 1.5, 0, 0], size: .17, per: R(3, 4.5) }));   // the boombox
  // second pass: a pair of dolphins far out, a kite on its string, drinks in the sand catching the light, warm air over the bowl
  for (const dx of [0, 1.1]) { D.add(B, 'fish', [7 + dx, .1, 129.5 + dx * .5], { c: '#54708c', seed: .2, p: [14, 1.7, 2, 0], size: .85, per: 13 }); D.add(B, 'ring', [7 + dx, .05, 129.5], { c: '#e8f4ff', p: [10, 2, .5, 0], size: 1.3, per: 6.5, k: .5 }); }
  const kite = [23.6, 5.2, 91.8], hand = [20.6, .9, 96.2];   /* (31 Dec 2026: 7 m further east, it flew right through Quickdraw's duel) */ { let prev = hand; for (let i = 1; i <= 10; i++) { const f = i / 10, q = [hand[0] + (kite[0] - hand[0]) * f, hand[1] + (kite[1] - hand[1]) * f - .9 * Math.sin(Math.PI * f) * .6, hand[2] + (kite[2] - hand[2]) * f]; D.add(B, 'wire', prev, { c: '#fff4e0', p: [...q, 0], size: .012 }); prev = q; } }
  many(12, (i) => D.add(B, 'cloth', kite, { c: ['#ff4a7a', '#ffd040', '#30c8d8'][Math.floor(i / 4)], seed: .7, p: [i, 12, 0, 0], size: 1.5, gate: .85 })); many(12, (i) => D.add(B, 'cloth', [kite[0] + .1, kite[1] - .85, kite[2]], { c: i % 4 < 2 ? '#ffd040' : '#ff4a7a', seed: .2, p: [i, 12, 0, 0], size: 2.3, gate: .14 }));
  // flags: the tower's, two pennants on the net posts
  const flag = (area, x, y, z, len, h, c) => many(12, (i) => D.add(area, 'cloth', [x, y, z], { c: c[Math.floor(i / 12 * c.length)], seed: .3, p: [i, 12, 0, 0], size: len, gate: h }));
  flag(B, -12.36, 2.98, 86.47, .62, .30, ['#ff5a7a', '#fff0d4']); flag(B, -9.32, 2.98, 94.83, .62, .30, ['#2a9ac0', '#fff0d4']);
}
