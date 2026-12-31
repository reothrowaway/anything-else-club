// Glorp abduction (owner, 30 Dec 2026: "a UFO hovers over the dance floor or the beach, beams up a chatter and drops them
// back as Glorp"). The saucer is DinkDonk Cinema's (standby/special-events/ufo, club/art/ev-a/ufo.glb); the look is the club's:
// it is drawn small into a picture of its own (one texel = Q stage px) and shown with hard pixels, an ink outline and the
// room's pink and blue on its edges. Four quads in all: the dimmed room and the glow on the floor (in the room's pass, so the
// glow blooms), the beam (at the chatter's own depth line: who stands in front covers it), and the saucer over everybody.
//   (owner, 31 Dec 2026: "it should be anywhere the emote already is": nobody walks to a place for it, they are taken where they stand, sit or walk)
//   0-2.6 s the lights flicker, a green glow grows; 2.2-5 the saucer slides in, the crowd looks up and backs away;
//   5.6 the beam; 6.6-10.4 up; silence; 11.7 it shakes, 13.5 burps; 14.7 the beam; 15-18 down as Glorp; 21.7 off; 24.6 over
// The chatter stays Glorp for 3 minutes or until they post another emote (their name and everything else stays theirs).
// makeGlorp(C, H, E): C = the crowd's own API (3d-crowd.js clubApi), H = the shows' helpers, E = the page's 3D side.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { LIT } from './3d-light.js';

const secs = (v) => Math.max(1, Math.min(3600, v));
const ART = '/club/art/ev-a/', Q = 1.5, TW = 168, TH = 112;   // the saucer's picture, px
const UP = 268, STAY = secs(Number(new URLSearchParams(location.search).get('glorpstay')) || 180) * 1000 /* ?glorpstay=<seconds> for a test */, EVERY = 15 * 60_000;   // the saucer's middle above the chatter's feet (stage px)
const T = { ship: 2200, there: 5000, beam: 5600, up: 6600, gone: 10_400, shake: 11_700, burp: 13_500, back: 14_700, down: 15_000, land: 18_000, off: 18_700, zip: 21_700, end: 24_600 };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ramp = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const rand = (a, b) => a + Math.random() * (b - a);
const KEEP = { transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };   // (the picture's own alpha stays)

export function makeGlorp(C, H, E) {
  const { SB, walkers, events, director } = C;
  const { seven, beachShows, evEl } = H, k = E.k;
  let rig = null, last = -Infinity;
  const glorped = new Map();   // walker -> { e: the Glorp picture they wear, own: what they wore, timer }

  // ---------- the pieces, made once in the background ----------
  const time = { value: 0 }, power = { value: 0 }, spot = { value: new THREE.Vector3() };
  // the hull as the club's vehicles: violet steel with the room's pink and blue tubes in it, in steps (the model has no normals:
  // flat facets from the picture, so glints run round while it turns)
  const hull = (m, colors) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, defines: { ...(m.map && { MAPPED: 1 }), ...(colors && { COLORED: 1 }) }, uniforms: { map: { value: m.map || null }, tint: { value: m.color.clone() }, lit: power },
    vertexShader: `varying vec3 vC, vP; varying vec2 vUv; uniform vec3 tint;
      #ifdef COLORED
        attribute vec3 color;
      #endif
      void main() { vC = tint;
      #ifdef COLORED
        vC *= color;
      #endif
      vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `varying vec3 vC, vP; varying vec2 vUv; uniform sampler2D map; uniform float lit; void main() { vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); if (n.z < 0.) n = -n; vec3 c = vC;
      #ifdef MAPPED
        c *= texture2D(map, vUv).rgb;
      #endif
      vec3 r = reflect(vec3(0., 0., -1.), n); float y = dot(c, vec3(.299, .587, .114)), up = r.y * .5 + .5;
      vec3 e = mix(vec3(.05, .02, .14), vec3(.30, .16, .62), smoothstep(.35, 1., up));
      e += vec3(1.5, .12, 1.) * smoothstep(-.12, -.55, r.x) * smoothstep(-.2, .5, r.y); e += vec3(.06, .72, 1.45) * smoothstep(.12, .6, r.x) * smoothstep(-.2, .5, r.y);
      e += vec3(1.2, .95, 1.3) * smoothstep(.10, .03, abs(r.x + .16)) * step(.2, r.y) * .8; e += vec3(.10, 1., .35) * smoothstep(.1, -.6, r.y) * (.25 + 1.1 * lit);
      gl_FragColor = vec4(mix(c, y * vec3(.95, .72, 1.45), .7) * .95 + e * (.22 + y * 1.1), 1.); }` });
  async function build() {
    const { scene: model } = await new GLTFLoader().loadAsync(`${ART}ufo.glb`);
    // the saucer's own little scene: the paint and the light are baked into the model (vertex colors and a brush map)
    const own = new THREE.Scene(), ship = new THREE.Group(), cam = new THREE.OrthographicCamera(-1.6, 1.6, 1.6 * TH / TW, -1.6 * TH / TW, 0.1, 20);
    const el = 0.16; cam.position.set(0, Math.sin(el) * 8, Math.cos(el) * 8); cam.lookAt(0, 0, 0);
    const mats = new Map(), iris = [];
    model.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (!mats.has(m.name)) mats.set(m.name, /titanium|armor/.test(m.name) ? hull(m, o.geometry.hasAttribute('color')) : new THREE.MeshBasicMaterial({ name: m.name, color: m.color, map: m.map, vertexColors: o.geometry.hasAttribute('color') }));
      m.dispose(); o.material = mats.get(m.name);
      const n = /^Iris_(\d\d)$/.exec(o.name); if (n) { const a = Number(n[1]) * Math.PI / 4; iris.push([o, Math.cos(a), -Math.sin(a)]); }
    });
    ship.add(model); ship.rotation.order = 'ZYX'; own.add(ship);
    const rt = new THREE.WebGLRenderTarget(TW, TH, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
    const geo = new THREE.PlaneGeometry(1, 1), meshes = [];
    const add = (name, mat, parent, order) => { const o = new THREE.Mesh(geo, mat); o.name = `glorp ${name}`; o.layers.set(2); o.renderOrder = order; o.frustumCulled = false; o.visible = false; parent.add(o); meshes.push(o); return o; };
    // the room goes dark around the chatter
    const dim = add('dark', new THREE.ShaderMaterial({ ...KEEP, depthTest: false, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, uniforms: { spot, a: { value: 0 }, lit: power, px: { value: k } },
      vertexShader: 'uniform vec3 spot; uniform float px; varying vec2 vP; void main() { vec4 c = projectionMatrix * viewMatrix * vec4(spot, 1.); vP = (position.xy * 2. - c.xy / c.w) / (vec2(projectionMatrix[0][0], projectionMatrix[1][1]) * px); gl_Position = vec4(position.xy * 2., 0., 1.); }',
      fragmentShader: `uniform float a, lit; varying vec2 vP; void main() { float r = length(vP * vec2(1., 1.5)); float s = 1. - floor(smoothstep(60., 330., r) * 18. + .5) / 18.;
        gl_FragColor = vec4(mix(vec3(1.), mix(vec3(.22, .27, .40), vec3(.46, .74, .56), s * (.35 + .65 * lit)), a), 1.); }` }), E.room, 900);
    // the green glow on the floor, and the beam's streak in the wet floor toward the viewer (club only)
    const pool = add('floor', new THREE.ShaderMaterial({ ...KEEP, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { a: { value: 0 }, lit: power, time, wet: { value: 1 } },
      vertexShader: 'varying vec2 vP; void main() { vP = vec2(position.x * 360., (position.y + .5) * 300. - 90.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float a, lit, time, wet; varying vec2 vP; void main() { vec2 p = floor(vP / 2.) * 2. + 1.;
        float r = length(p * vec2(1., 2.05)), g = pow(max(0., 1. - r / 165.), 2.) * (.5 + .7 * lit), ring = smoothstep(5., 0., abs(r - 64. - 3. * sin(time * 5.))) * (.25 + .6 * lit);
        float row = fract(sin(floor(p.y / 2.) * 12.98) * 4375.5), s = (1. - smoothstep(16., 50. + 20. * row, abs(p.x + (row - .5) * 16.))) * smoothstep(12., 40., p.y) * (1. - smoothstep(70., 205., p.y)) * (.35 + .65 * step(.35, row)) * wet * lit;
        float l = floor((g + ring + s * .55) * 14.) / 14. * a; gl_FragColor = vec4(l * vec3(.05, .92, .20), min(.6, l * .8));
        #include <colorspace_fragment>
      }` }), E.room, 901);
    // the beam: a cone of light with bands and motes going up
    const BW = 190, BH = UP + 10, beamMat = new THREE.ShaderMaterial({ ...KEEP, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { a: { value: 0 }, dir: { value: 1 }, time },
      vertexShader: `varying vec2 vP; void main() { vP = vec2(position.x * ${BW}., (position.y + .5) * ${BH + 22}. - 22.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `uniform float a, time, dir; varying vec2 vP; void main() { vec2 p = (floor(vP / ${Q}) + .5) * ${Q}; float v = clamp(p.y / ${BH}., 0., 1.), half_ = mix(66., 19., pow(v, .8)) * a, x = abs(p.x) / max(half_, 1.);
        if (x > 1. || p.y < -21. * sqrt(max(0., 1. - x * x))) discard;
        float edge = smoothstep(.72, 1., x), band = step(.62, fract(p.y / 34. - time * 1.5 * dir)), cx = floor(p.x / 6.), rnd = fract(sin(cx * 78.2) * 437.5);
        float mote = step(.62, rnd) * step(.955, fract((p.y / 150. - time * dir * (.5 + rnd)) + rnd * 7.));
        float l = .20 + .16 * edge + .07 * band + .30 * smoothstep(.55, 1., v) + .55 * mote;
        gl_FragColor = vec4(floor(l * 12. + .5) / 12. * a * mix(vec3(.06, .92, .20), vec3(.60, 1., .62), mote + .35 * v), (.34 + .2 * edge) * a);
        #include <colorspace_fragment>
      }` }); E.occl?.patch(beamMat);
    const beam = add('beam', beamMat, E.scene3, 0);
    // the saucer: hard pixels, an ink outline, pink light from the left and blue from the right, its green under the belly
    const disc = add('saucer', new THREE.ShaderMaterial({ ...KEEP, depthTest: false, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { map: { value: rt.texture }, lit: power, hot: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D map; uniform float lit, hot; varying vec2 vUv; const vec2 S = vec2(${TW}., ${TH}.);
        vec4 at(vec2 p) { return texture2D(map, (p + .5) / S); }
        void main() { vec2 p = floor(vUv * S); vec4 c = at(p); float l = at(p - vec2(1., 0.)).a, r = at(p + vec2(1., 0.)).a, u = at(p + vec2(0., 1.)).a, d = at(p - vec2(0., 1.)).a;
          if (c.a < .5) { if (max(max(l, r), max(u, d)) > .5) gl_FragColor = vec4(.012, .005, .035, 1.);
            else { vec2 h = (p - S * vec2(.5, .33)) / vec2(46., 24.); float g = floor(pow(max(0., 1. - length(h)), 1.6) * 7. + .5) / 7. * lit; gl_FragColor = vec4(vec3(.12, .85, .34) * g * .55, 0.); } }
          else { vec3 k = c.rgb; float y = dot(k, vec3(.299, .587, .114)); k = max(vec3(0.), mix(vec3(y), k, 1.35)) * 1.12;
            float l2 = min(l, at(p - vec2(3., -1.)).a), r2 = min(r, at(p + vec2(3., 1.)).a), d2 = min(d, at(p - vec2(0., 3.)).a);
            k += vec3(1., .10, .72) * .55 * (1. - l2) + vec3(.05, .55, 1.) * .60 * (1. - r2) + vec3(.10, .95, .36) * (1. - d2) * (.15 + .6 * lit);
            k += vec3(.25, .8, .2) * hot * .16; gl_FragColor = vec4(floor(sqrt(k) * 14. + .5) / 14., 1.); gl_FragColor.rgb *= gl_FragColor.rgb; }
          #include <colorspace_fragment>
        }` }), E.scene3, 60);
    // where they stand in the page camera's picture
    const X = E.stageRight.clone(), Y = E.stageUp.clone(), m4 = new THREE.Matrix4(), quat = new THREE.Quaternion().setFromRotationMatrix(m4.makeBasis(X, Y, X.clone().cross(Y)));
    beam.quaternion.copy(quat); disc.quaternion.copy(quat); beam.scale.set(BW * k, (BH + 22) * k, 1); disc.scale.set(TW * Q * k, TH * Q * k, 1);
    pool.matrixAutoUpdate = false;
    const V = new THREE.Vector3(), teal = new THREE.Color(0x79eee2), amber = new THREE.Color(0xffb366), green = new THREE.Color(0x6dff9e), clear = new THREE.Color();
    const basisM = new THREE.Matrix4().makeBasis(E.stageRightFlat.clone().multiplyScalar(360 * k), E.towardViewer.clone().multiplyScalar(300 * k / E.sinElev), new THREE.Vector3(0, 1, 0));
    // (its programs for this picture, not for the canvas, and one draw now: the saucer's first frame stopped the page for 0.06 s)
    const R = E.renderer, was = R.getRenderTarget(); R.setRenderTarget(rt); const made = R.compileAsync(own, cam); R.setRenderTarget(was); await made;
    { const w = R.getRenderTarget(); R.setRenderTarget(rt); R.render(own, cam); R.setRenderTarget(w); }
    rig = {
      dim, pool, beam, disc,
      // feet: the chatter's place in the world; x, y: the saucer's middle from there (stage px, y up)
      place(feet, wz, wet) {
        spot.value.copy(feet);
        pool.matrix.copy(basisM); pool.matrix.setPosition(V.copy(feet).addScaledVector(E.towardViewer, 60 * k / E.sinElev).setY(feet.y + 0.014)); pool.matrixWorldNeedsUpdate = true; pool.material.uniforms.wet.value = wet;
        beam.position.copy(feet).addScaledVector(Y, (BH / 2 - 11) * k).addScaledVector(E.viewDir, -9.9);   // (just behind the chatter, who is drawn in front of everybody)
        if (beamMat.userData.occlWz) beamMat.userData.occlWz.value = 1e9;
      },
      ship(on, x, y, turn, lean, sx, sy, open, t) {
        disc.visible = on; if (!on) return;
        disc.position.copy(spot.value).addScaledVector(X, x * k).addScaledVector(Y, y * k);
        ship.rotation.set(0, turn, lean); ship.scale.set(sx, sy, sx);
        for (const [b, bx, bz] of iris) { b.position.set(bx * .277 * open, 0, bz * .277 * open); b.rotation.y = -.21 * open; }
        const p = power.value; mats.get('Running lamps')?.color.copy(teal).multiplyScalar(1.5 + .6 * p + .5 * Math.sin(t * 9)); mats.get('Amber markers')?.color.copy(amber).multiplyScalar(1.5 + .6 * Math.sin(t * 6)); mats.get('Emitter power')?.color.copy(green).multiplyScalar(.6 + 3 * p);
        const R = E.renderer, was = R.getRenderTarget(), a = R.getClearAlpha(); R.getClearColor(clear);
        R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.clear(); R.render(own, cam); R.setRenderTarget(was); R.setClearColor(clear, a);
      },
      hide() { for (const m of meshes) m.visible = false; power.value = 0; },
    };
  }
  setTimeout(() => build().catch((e) => console.warn('glorp', e)), 9000);

  // ---------- Glorp ----------
  function glorpPicture() {
    const names = SB.emotes.names, name = ['glorp', 'Glorp', 'GLORP'].find((n) => names.has(n)); if (name) return { t: 'emote', name };
    const id = H.seven && (H.seven.glorp || H.seven.Glorp); return { t: 'img', src: id ? `/7tv/img/${id}` : `${ART}glorp.png`, name: 'glorp' };
  }
  const isGlorp = (w) => /^glorp$/i.test((w.costume || w.emote)?.name || '');
  function toGlorp(w) {
    const own = w.costume || w.emote, e = glorpPicture(); w.costume = null;
    H.setEmote(w, e); if (w.emote !== e) return;
    clearTimeout(glorped.get(w)?.timer);
    glorped.set(w, { e, own, timer: setTimeout(() => back(w), STAY) });
  }
  // their own emote again, unless they posted another one meanwhile (dressFromChat has dressed them already)
  function back(w) {
    const g = glorped.get(w); if (!g) return; glorped.delete(w);
    if (w.removed || walkers.get(w.key) !== w) return;
    if (w.costume === g.e) w.costume = g.own; else if (w.emote === g.e) H.setEmote(w, g.own || H.poolEmote(w.nick));
  }

  // ---------- who, and where ----------
  function choose(who) {
    const ok = (w) => w.feet && w.shown && !w.riding && !w.gold && !isGlorp(w) && !w.over && !(w.wade > 0), all = H.showCandidates().filter(ok);
    if (who) { const n = String(who.nick || who).toLowerCase(), w = all.find((o) => o.nick.toLowerCase() === n); if (w) return w; }
    // someone who chatted in the last minutes, wherever they are; if there is a choice, not at the very edge of the picture
    const now = Date.now(), rank = (w) => (now - (w.last || 0) < 180_000 ? 0 : now - (w.last || 0) < 600_000 ? 1 : 2) * 2 + (w.x > 260 && w.x < 1660 ? 0 : 1);
    const sorted = all.map((w) => [rank(w), Math.random(), w]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return sorted[0]?.[2] || null;
  }

  // ---------- small pictures in the events' layer ----------
  const PIX = 'font:900 30px/1 "Courier New",monospace;letter-spacing:1px;color:#b8ff9c;text-shadow:0 0 3px #04140a,0 2px 0 #04140a,2px 0 0 #04140a,-2px 0 0 #04140a,0 -2px 0 #04140a,0 0 12px #2cff6a';
  function word(s, text, x, y, { ms = 1500, rise = 26, size = 30, turn = 0 } = {}) {
    const d = evEl('', '', x, y, 96500); d.style.cssText += `;${PIX};font-size:${size}px`; d.textContent = text;
    const at = (dy, sc) => `translate(${x}px, ${y - dy}px) translate(-50%, -50%) rotate(${turn}deg) scale(${sc})`; bits(s, d, [{ transform: at(0, .3), opacity: 0 }, { transform: at(rise * .3, 1.2), opacity: 1, offset: .14 }, { transform: at(rise * .5, 1), opacity: 1, offset: .75 }, { transform: at(rise, 1), opacity: 0 }], ms);
  }
  function bits(s, d, keys, ms) { s.dom.add(d); d.animate(keys, { duration: ms, easing: 'ease-out', fill: 'both' }).onfinish = () => { d.remove(); s.dom.delete(d); }; }
  // puffs of a few hard pixels: n of them out from a point (flat = along the floor, else a cloud downward out of the saucer)
  function puff(s, x, y, n, reach, flat, colors) {
    for (let i = 0; i < n; i++) {
      const a = flat ? (i / n) * Math.PI * 2 : rand(.12, .88) * Math.PI, r = reach * rand(.7, 1.1), dx = Math.cos(a) * r, dy = Math.sin(a) * r * (flat ? .42 : .8) - (flat ? 8 : 0), z = Math.round(rand(2, 4)) * 2, q = colors[i % colors.length], d = evEl('', '', x, y, 95500);
      d.style.cssText += `;width:${z}px;height:${z}px;background:${q};box-shadow:0 -${z}px ${q},0 ${z}px ${q},-${z}px 0 ${q},${z}px 0 ${q}`;
      const at = (u, sc) => `translate(${x + dx * u}px, ${y + dy * u}px) translate(-50%, -50%) scale(${sc})`;
      bits(s, d, [{ transform: at(.1, .5), opacity: 1 }, { transform: at(.75, 1.25), opacity: .95, offset: .4 }, { transform: at(1, .3), opacity: 0 }], rand(650, 1050));
    }
  }

  // ---------- the crowd around ----------
  const near = (w, o, r) => Math.hypot(w.x - o.x, (w.y - o.y) * 1.6) < r;
  function backAway(s, r) {   // whoever is free and too close walks a few steps off (their normal life goes on from there)
    const v = s.c.w, beach = beachShows();
    if (beach) {   // everybody on the sand has a place there: whoever stands in the way is held outside until the end (the show's audience is outside already)
      for (const w of beach.candidates()) {
        if (w === v || !near(w, v, r)) continue;
        const dx = w.x - v.x, dy = (w.y - v.y) * 1.6, l = Math.hypot(dx, dy) || 1, side = Math.sign(dx) || 1, front = dy > -20;   // (in front: to the side, or they would stand before the beam)
        H.showCast(w, front ? [v.x + side * (r + 40 + 46 * (s.moved.length % 3)), v.y + 26 + 22 * (s.moved.length % 2)] : [v.x + dx / l * (r + 40), v.y + dy / l * (r + 40) / 1.6]); s.moved.push(w);
      }
      return;
    }
    for (const w of walkers.values()) {
      if (w === v || !H.isFree(w) || w.seat || w.goSeat || w.riding || !near(w, v, r)) continue;
      if (w.group) H.leaveGroup(w);
      let dx = w.x - v.x, dy = (w.y - v.y) * 1.6; const l = Math.hypot(dx, dy) || 1; if (l < 4) { dx = Math.random() < .5 ? -4 : 4; dy = 1; }
      const to = [v.x + dx / Math.max(l, 4) * (r + 36), v.y + dy / Math.max(l, 4) * (r + 36) / 1.6];
      if (H.onFloor(...to) || H.onDance(...to)) { w.pause = 0; C.go(w, to); }
    }
  }
  function lookUp(s) {
    const v = s.c.w; let n = 0;
    for (const w of walkers.values()) {
      if (w === v || w.jan || w.seat || w.riding || w.pose || w.leaving || w.hidden || w.over || w.wade > 0 || !near(w, v, 430)) continue;
      if (++n > 16) break;
      const side = Math.sign(w.x - v.x) || 1, ph = Math.random() * 6, born = performance.now() + rand(0, 700);
      const f = (t) => (w.pause <= 0 ? { tilt: 0, bob: Math.abs(Math.sin(t / 160 + ph)) * 3 } : { tilt: side * 11 * clamp((t - born) / 350), bob: Math.max(0, Math.sin((t - born) / 260 + ph)) ** 6 * 5 });   // leaning back, a startled hop now and then
      w.pose = f; s.eyes.push([w, f]); C.face(w, v.x - w.x);
      if (n % 3 === 1) H.floatAt(w, ['👀', '😮', '🛸', '👽', '😱'][n % 5], '#c8ffb0');
    }
  }
  function eyesDown(s) { for (const [w, f] of s.eyes) if (w.pose === f) w.pose = null; s.eyes.length = 0; }
  // the crowd's own light goes down with the room's (the cutouts get their light anew every frame, 3d-crowd.js pose)
  function crowdLight(s, dark, lit) {
    const v = s.c.w;
    for (const w of walkers.values()) {
      const m = w.sprite?.material; if (!m) continue;
      const g = w === v ? 1 : Math.max(0, 1 - Math.hypot(w.x - v.x, (w.y - v.y) * 1.6) / 260) * (.3 + .3 * lit), c = LIT ? m.color.r : 1, d = 1 - dark * (.52 - .40 * g);
      if (w === v) { const b = c * (1 + .22 * dark); m.color.setRGB(b, b, b); continue; }   // (bright in the dark room)
      m.color.setRGB(c * d * (1 - .25 * g * dark * lit), c * d, c * d * (1 - .18 * g * dark * lit));
    }
  }

  return {
    automatic: true, small: true, ownCrowd: true,   // (nobody is called over: who is around looks up)
    cast(manual, who) {
      if (!rig || (!manual && performance.now() - last < EVERY)) return null;
      const beach = beachShows(); let w = choose(who);
      if (!w && manual && !beach) { w = H.fillRole(() => true, '', [], [960, 660]); if (w && (w.riding || w.gold || isGlorp(w))) w = null; }
      if (!w) return null;
      return w.feet && w.shown ? { w, near: [w.x, w.y] } : { w, near: beach ? beach.center('sand') : H.openPoint(960, 680), walk: true };   // (walk: only a stand-in who isn't in the room yet)
    },
    start(c) {
      const { w } = c, from = [w.x, w.y]; last = performance.now();
      if (c.walk) H.showCast(w, c.near);
      else if (beachShows()) beachShows().hold(w);
      else {
        H.freeSeat(w); if (w.group) H.leaveGroup(w);
        w.script = true; w.pause = 9999; w.path = []; w.tx = w.x; w.ty = w.y; w.atMark = true;
      }
      c.near = c.walk ? c.near : [w.x, w.y];
      const zone = { x: c.near[0], y: c.near[1], rx: 84, ry: 58, w }; H.noGo.add(zone);   // (their place stays empty while they are up there)
      w.reeducating = true;   // (what they type meanwhile shows in a bubble, their look waits)
      w.upFront = w.onTop = true;   // (and nobody passing by, no light stand covers them, 3d-crowd.js pose)
      w.sunsetName = true;   // (their name shows, 3d-crowd.js pose)
      const note = H.screenNote({ big: H.tx('glorp1', 'UNIDENTIFIED GUEST'), small: H.tx('glorp2', 'NOT ON THE LIST'), ms: 65_000 });   // (until the landing's own note)
      H.evLayer.style.zIndex = '1';   // (the words over the chat bubbles)
      from[0] -= w.x; from[1] -= w.y;   // (a seat's floor point is beside it: they ease over while the lights flicker)
      return { c, note, zone, from: c.walk ? [0, 0] : from, roomAt: 0, t0: 0, phase: 'walk', step: 0, eyes: [], moved: [], dom: new Set(), side: Math.random() < .5 ? -1 : 1, lift: 0, k: 1, spin: 0, drop: 0 };
    },
    step(s, t) {
      const { w } = s.c, [nx, ny] = s.c.near, z = director.zoom / 2.5;
      if (walkers.get(w.key) !== w || w.leaving) return 'end';
      if (t > s.roomAt) { s.roomAt = t + 150; H.keepNoGo(s.moved); }
      if (!s.t0) {
        events.camera = { x: nx, y: ny - 70, z: clamp(1.6 * z, 1.3, H.closest()) };
        if (!w.atMark || !w.feet) {   // on the way there: the room is already a little darker and a green ring waits for them (30 Dec 2026)
          const on = ramp(t - s.start, 400, 2200); s.wait = on * .6; s.ring = on * (.66 + .14 * Math.sin(t / 260));
          time.value = t / 1000; power.value = 0;
          rig.place(E.posAt(nx, ny, E.heightAt(nx, ny) ?? 0.008, s.at ||= new THREE.Vector3()), 1e9, beachShows() ? 0 : 1);
          rig.dim.visible = on > .01; rig.dim.material.uniforms.a.value = s.wait; rig.pool.visible = on > .01; rig.pool.material.uniforms.a.value = s.ring;
          crowdLight(s, s.wait, 0);
          return t - s.start < 45_000 ? 'wait' : 'end';
        }
        s.t0 = t; w.pose = (tt) => ({ bob: (s.bob || 0) - s.from[1] * s.off, tilt: s.tilt || 0, sx: s.sx ?? 1, k: s.k, dx: (s.dx || 0) + s.from[0] * s.off, look: [0, 0, 1 + .12 * Math.min(1, s.lift * 6), 1], glow: [.75, 1, .7, .85 * Math.min(1, s.lift * 6)], op: 1 });   // (a pale outline in the beam)
      }
      const e = t - s.t0, sec = e / 1000, sc = w.s || 1; s.off = (1 - ramp(e, 200, 1900)) / sc;
      const once = (n, at) => s.step === n && e >= at && (s.step = n + 1);
      s.phase = e < T.ship ? 'lights' : e < T.beam ? 'arrive' : e < T.gone ? 'up' : e < T.back ? 'inside' : e < T.land ? 'down' : e < T.zip ? 'landed' : 'off';

      // the lights: three flickers, then down until the saucer has left
      const flick = e < 1900 ? ([[150, 300], [520, 610], [700, 980], [1300, 1400], [1480, 1900]].some(([a, b]) => e > a && e < b) ? .75 : .12) : 1;
      const dark = Math.max(flick, s.wait || 0) * (1 - ramp(e, T.zip + 200, T.zip + 1500)), leave = clamp((e - T.zip) / 620);
      const lit = Math.max(ramp(e, T.beam, T.beam + 500) * (1 - ramp(e, T.gone, T.gone + 350)), ramp(e, T.back, T.back + 350) * (1 - ramp(e, T.off, T.off + 500)));
      time.value = sec; power.value = lit;
      rig.place(w.feet, w.wz8 ?? 1e9, beachShows() ? 0 : 1);
      rig.dim.visible = dark > .01; rig.dim.material.uniforms.a.value = dark;
      const glow = Math.max(ramp(e, 500, 3200) * (.55 + .12 * Math.sin(sec * 7)), (s.ring || 0) * (1 - ramp(e, 2400, 3200))) * (1 - ramp(e, T.zip, T.zip + 700)) + .5 * lit;
      rig.pool.visible = glow > .01; rig.pool.material.uniforms.a.value = glow;
      rig.beam.visible = lit > .01; rig.beam.material.uniforms.a.value = lit; rig.beam.material.uniforms.dir.value = e < T.shake ? 1 : -1;
      crowdLight(s, dark, lit);

      // the saucer: in from above with a wobble, a slow sway, the shake and the burp, a dip and gone
      const inn = 1 - (1 - clamp((e - T.ship) / (T.there - T.ship))) ** 3, wob = 1 - ramp(e, T.there - 900, T.there + 1300);
      const shake = ramp(e, T.shake, T.shake + 900) * (1 - ramp(e, T.burp - 120, T.burp)), burp = e > T.burp ? Math.exp(-(e - T.burp) / 260) * Math.cos((e - T.burp) / 62) : 0;
      const dip = ramp(e, T.zip - 450, T.zip) * (1 - leave), jit = Math.sin(e / 21) * 5 * shake;
      const sx = s.side * (300 * (1 - inn) + 1500 * leave ** 2.2) + Math.sin(sec * 1.25) * 7 * (1 - leave) + Math.sin(sec * 4.4) * 20 * wob * inn + jit;
      const sy = UP + 330 * (1 - inn) + Math.sin(sec * 1.9) * 4 + 560 * leave ** 1.7 + 52 * ramp(e, T.land - 300, T.off + 500) - 18 * dip + Math.sin(e / 27) * 3 * shake + 14 * burp;
      const open = ramp(e, T.beam - 500, T.beam) * (1 - ramp(e, T.gone + 100, T.gone + 600)) + ramp(e, T.back - 450, T.back) * (1 - ramp(e, T.off, T.off + 600));
      rig.disc.material.uniforms.hot.value = shake * (.5 + .5 * Math.sin(e / 45)) + Math.max(0, burp) * .6;
      rig.ship(e > T.ship && leave < 1, sx, sy, sec * .9, -s.side * (.34 * (1 - inn) + .38 * leave - .1 * dip) + Math.sin(sec * 4.4 + 1) * .13 * wob + Math.sin(sec * 1.25 + 1) * .035 + Math.sin(e / 33) * .07 * shake,
        1 + .07 * Math.sin(e / 38) * shake + .16 * burp, 1 - .09 * Math.sin(e / 38) * shake - .2 * burp, open, sec);

      // the chatter: up spinning and shrinking, down again as Glorp
      const hh = w.emH ? w.emH * sc : 60, roof = sy - 34;   // (the belly hides them from here)
      if (e < T.up) { s.lift = 0; s.k = 1; s.bob = e > T.beam ? Math.abs(Math.sin(e / 90)) * 3 : 0; s.tilt = e > T.beam ? Math.sin(e / 70) * 5 : e > T.there - 900 ? Math.sin(e / 300) * 4 : 0; s.sx = 1; }
      else if (e < T.gone) {
        const u = (e - T.up) / (T.gone - T.up), v = u * u * (2.2 - 1.2 * u); s.lift = v; s.k = 1 - .58 * v; s.bob = v * roof / sc; s.dx = v * sx / sc + Math.sin(u * 13) * 7 * (1 - v) * u;
        const a = 2 * Math.PI * (u * 1.2 + u * u * 4); s.sx = Math.sign(Math.cos(a) || 1) * Math.max(.16, Math.abs(Math.cos(a))); s.tilt = Math.sin(u * 9) * 16;
      } else if (e >= T.down && e < T.land) {
        const u = (e - T.down) / (T.land - T.down), v = 1 - u * u * (3 - 2 * u); s.lift = v; s.k = 1 - .58 * v; s.bob = v * roof / sc; s.dx = v * sx / sc;
        const a = 2 * Math.PI * (2 * (1 - u) ** 2); s.sx = Math.sign(Math.cos(a) || 1) * Math.max(.16, Math.abs(Math.cos(a))); s.tilt = Math.sin(u * 8) * 9 * (1 - u);
      } else if (e >= T.land) { const q = (e - T.land) / 1000, b = Math.exp(-q * 4) * Math.abs(Math.sin(q * 9)); s.lift = 0; s.k = 1; s.dx = 0; s.sx = 1 + .3 * Math.exp(-q * 5) * Math.cos(q * 18); s.bob = b * 26 + (e > T.off ? Math.abs(Math.sin(e / 330)) * 4 : 0); s.tilt = Math.sin(e / 480) * 5; }
      w.hushed = e >= T.up && e < T.land + 3200;   // (what they write meanwhile: Glorp's first words)
      const drop = (e >= T.beam - 300 && e < T.gone + 300) || (e >= T.down && e < T.land + 900); if (drop !== !!s.focus) { s.focus = drop; H.bubbleFocus(drop ? [w] : null); }   // (nobody's line over the way up and down)
      w.hidden = e >= T.gone && e < T.down; w.hideForMop = s.lift > .06 || w.hidden;   // (no name on the empty floor)

      // the crowd and the words
      const x = w.x, y = w.y;
      if (once(0, 900)) backAway(s, 80);
      if (once(1, T.ship + 700)) { backAway(s, 125); lookUp(s); }
      if (once(2, T.beam + 250)) word(s, '?!', x + 34, y - hh - 22, { ms: 1500, size: 34 });
      if (once(3, T.up + 900)) { backAway(s, 125); for (const o of s.moved) if (o.atMark) C.face(o, x - o.x); word(s, '?!', x - 62, y - 120, { turn: -12, size: 30 }); }
      if (e > T.up + 2000 && e < T.zip && e > (s.clear || 0)) { s.clear = e + 1200; backAway(s, 105); }   // whoever wanders in
      if (once(4, T.up + 2100)) word(s, '👽', x + 64, y - 170, { size: 32, rise: 40 });
      if (once(5, T.gone + 60)) puff(s, x + sx, y - sy + 36, 7, 34, false, ['#baffb0', '#5dff8a']);
      if (once(6, T.gone + 550)) { eyesDown(s); word(s, '. . .', x, y - 84, { ms: 1100, rise: 6 }); }
      if (once(7, T.shake + 350)) word(s, '✶', x - 104, y - sy - 22, { ms: 520, size: 34 });
      if (once(8, T.shake + 850)) word(s, '✦', x + 108, y - sy + 2, { ms: 520, size: 34 });
      if (once(9, T.shake + 1300)) { word(s, '✶', x + 84, y - sy - 44, { ms: 520, size: 38 }); toGlorp(w); }
      if (once(10, T.burp)) { word(s, '*BURP*', x + s.side * 4, y - sy + 78, { ms: 1500, size: 40, rise: -14, turn: -6 }); puff(s, x + sx, y - sy + 34, 16, 74, false, ['#d6ff9c', '#8dff6a', '#4fd86a']); }
      if (once(11, T.land)) {
        puff(s, x, y - 4, 18, 92, true, ['#e6ffe0', '#a6ffb4', '#6fe08c']);
        for (const o of walkers.values()) if (o !== w && !o.jan && !o.seat && near(o, w, 620)) { o.cheerUntil = t + rand(2200, 3800); if (Math.random() < .3) H.floatAt(o, ['👽', '💚', '👏', '😂', '🛸'][Math.floor(Math.random() * 5)], '#c8ffb0'); }
        H.screenNote({ big: H.tx('glorp3', 'GLORP'), small: H.tx('glorp4', 'IS ONE OF US NOW'), ms: 8000 });
      }
      if (once(12, T.land + 900)) word(s, 'glorp', x, y - hh - 26, { ms: 2300, size: 36, rise: 12 });
      if (once(13, T.zip + 520)) word(s, '✦', x + s.side * 170, y - UP - 60, { ms: 700, size: 46, rise: 0 });

      // the camera: the saucer and the floor below it in one picture (also in the small window), close on Glorp, back for the exit
      const full = clamp(1.9 * z, 1.5, 2.1), close = clamp(2.75 * z, 1.8, H.closest());
      if (e < T.ship) events.camera = { x, y: y - 70, z: clamp(1.75 * z, 1.4, H.closest()) };
      else if (e < T.land - 700 || e > T.zip - 1600) events.camera = { x, y: y - (e < T.land ? 138 : 158), z: full };
      else events.camera = { x, y: y - 62, z: close };
      return e > T.end ? 'end' : 'play';
    },
    end(s) {
      H.screenNote({ drop: s.note });
      const { w } = s.c; H.noGo.delete(s.zone);
      H.evLayer.style.zIndex = ''; H.bubbleFocus(null); w.hushed = false;
      rig?.hide(); eyesDown(s); for (const d of s.dom) d.remove(); s.dom.clear();
      for (const o of walkers.values()) o.sprite?.material?.color.setRGB(1, 1, 1);
      w.reeducating = false; w.sunsetName = w.upFront = w.onTop = false; w.hideForMop = false; w.hidden = false; w.pose = null;
      for (const o of s.moved) if (o.beach?.show) H.showRelease(o);
      H.showRelease(w);
    },
  };
}
