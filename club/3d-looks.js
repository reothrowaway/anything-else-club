// Looks that redraw the whole 3D picture (owner, 22 Dec 2026: the old filters "don't change the scene that much ... make 5
// filters or something like that as a test"). The old ones (look.js) are colour curves in one SVG filter. These take the
// finished picture off the canvas and draw it again: lines, ink, heat, four shades of green, trails, a security camera.
// The names, the speech bubbles and the shows' page pictures lie over the canvas and stay as they are, so chat stays readable.
// Nothing here moves the picture more than a few pixels: the names must still sit under their chatters.
// The choice is look.js's (#stage data-cinema-filter: the panel's setting or ?look=); this file only draws it.
import * as THREE from 'three';

const W = 1920, H = 1080;
const VS = 'varying vec2 st; void main() { st = uv; gl_Position = vec4(position.xy, 0., 1.); }';
// s = a point in stage pixels, from the top left
const HEAD = `varying vec2 st;
  uniform sampler2D pic, bare, buf, hud; uniform float t, beat, dt, masked;
  #define STAGE vec2(st.x * 1920., (1. - st.y) * 1080.)
  vec2 uvOf(vec2 s) { return vec2(s.x / 1920., 1. - s.y / 1080.); }
  vec3 P(vec2 s) { return texture2D(pic, uvOf(s)).rgb; }
  vec3 soft(vec2 s, float r) { return .25 * (P(s + vec2(-r, -r)) + P(s + vec2(r, -r)) + P(s + vec2(-r, r)) + P(s + vec2(r, r))); }
  float luma(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
`;
const shader = (body) => `${HEAD}${body}`;
// how much of a chatter is at a point: the picture with them against the picture just before they were drawn (0 without it: Sunset)
const BODY = `float body(vec2 s) { vec3 d = abs(P(s) - texture2D(bare, uvOf(s)).rgb); return masked * smoothstep(.05, .17, max(d.r, max(d.g, d.b))); }`;

// ---------- 1 · Neon lines: only the glowing outlines of everything, on black, with a wave of light on the beat ----------
const LINES = shader(`
  ${BODY}
  void main() {
    vec2 s = STAGE; const float r = 2.;
    vec3 c = soft(s, 1.), l = soft(s - vec2(r, 0.), 1.), q = soft(s + vec2(r, 0.), 1.), u = soft(s - vec2(0., r), 1.), d = soft(s + vec2(0., r), 1.);
    vec3 gx = q - l, gy = d - u;
    float e = smoothstep(.20, .72, sqrt(dot(gx, gx) + dot(gy, gy)));
    // the line takes the brighter side's colour, washed clean of grey
    vec3 m = max(c, max(max(l, q), max(u, d)));
    float hi = max(m.r, max(m.g, m.b)), lo = min(m.r, min(m.g, m.b));
    vec3 hue = (m - lo * .8) / max(hi - lo * .8, .05);
    // chatters: their own colours and a third of the light, so a crowd doesn't burn out into one white patch
    float who = body(s);
    hue = mix(hue, min(m * 1.25, vec3(1.)), who * .8);
    gl_FragColor = vec4(hue * e * mix(1., .34, who), e * (1. - who));
  }`);
const BLUR = (dir) => shader(`
  void main() {
    vec2 d = vec2(${dir}) / vec2(480., 270.);
    vec4 c = texture2D(buf, st) * .227;
    c += (texture2D(buf, st + d * 1.385) + texture2D(buf, st - d * 1.385)) * .316;
    c += (texture2D(buf, st + d * 3.231) + texture2D(buf, st - d * 3.231)) * .0703;
    gl_FragColor = c;
  }`);
const NEON = shader(`
  ${BODY}
  uniform sampler2D glow;
  void main() {
    vec2 s = STAGE;
    vec4 e = texture2D(buf, st), g = texture2D(glow, st);
    float far = length((s - vec2(620., 700.)) * vec2(1., 1.5));
    float wave = exp(-pow((far - fract(beat / 4.) * 2100.) / 150., 2.));
    float who = body(s);
    vec3 c = vec3(.010, .005, .030) + P(s) * mix(vec3(.055, .045, .085), vec3(.42), who);
    c += e.rgb * mix(.85 + 1.0 * wave, 2.1, who) + vec3(.30 * e.a * e.a) * (.6 + wave);
    c += g.rgb * (.95 + 1.6 * wave) * mix(1., .25, who);
    gl_FragColor = vec4(c, 1.);
  }`);

// ---------- 2 · Comic book: ink outlines, flat print colours and halftone dots ----------
const COMIC = shader(`
  ${BODY}
  float dots(vec2 s, float size) { vec2 h = mat2(.7071, -.7071, .7071, .7071) * s / 8.; return smoothstep(size + .07, size - .07, length(fract(h) - .5)); }
  float ring(vec2 s, float r) { float m = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .7854; m = max(m, body(s + r * vec2(cos(a), sin(a)))); } return m; }
  void main() {
    vec2 s = STAGE;
    vec3 c = .4 * P(s) + .6 * soft(s, 2.2);
    vec3 l = soft(s - vec2(2., 0.), 1.), q = soft(s + vec2(2., 0.), 1.), u = soft(s - vec2(0., 2.), 1.), d = soft(s + vec2(0., 2.), 1.);
    vec3 gx = q - l, gy = d - u;
    float ink = smoothstep(.26, .52, sqrt(dot(gx, gx) + dot(gy, gy)));
    float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)), sat = (hi - lo) / max(hi, .02), L = luma(c);
    const vec3 INK = vec3(.055, .035, .13), NAVY = vec3(.13, .17, .47), BLUE = vec3(.16, .52, .86), SUN = vec3(1., .80, .24), PAPER = vec3(1., .955, .85), PINK = vec3(1., .13, .48), AQUA = vec3(.10, .84, .90);
    vec3 o;
    if (masked > .5) {
      // the room in five flat inks, dots only where one goes over into the next
      float v = pow(L, .72);
      o = mix(NAVY, BLUE, max(step(.44, v), dots(s, clamp((v - .24) * 2.9, 0., .52))));
      o = mix(o, SUN, max(step(.74, v), dots(s, clamp((v - .56) * 2.6, 0., .52)) * step(.56, v)));
      o = mix(o, PAPER, step(.88, v));
      // the neon keeps its own two inks, solid to the core (whose own colour is nearly white: ask a little around it)
      vec3 w = .5 * soft(s, 3.) + .5 * soft(s, 6.);
      float wh = max(w.r, max(w.g, w.b)), wl = min(w.r, min(w.g, w.b)), ws = (wh - wl) / max(wh, .02);
      float neon = max(step(.72, hi) * step(.42, sat), step(.80, hi) * step(.58, wh) * step(.40, ws));
      float letter = step(.045, L - luma(soft(s, 8.))) * step(.50, sat) * step(.34, hi) * step(luma(w), .34);
      neon = max(neon, letter);
      o = mix(o, PINK, neon * step(w.g, w.r * .82) * step(w.g, w.b));
      o = mix(o, AQUA, neon * step(w.r, w.g * .86));
      o = mix(o, INK, ink * (1. - neon));
      // the chatters: flat full colours, no dots, a black line and a white sticker edge
      float m = body(s), near = ring(s, 2.5), far = ring(s, 6.);
      vec3 man = pow(P(s), vec3(.80)); float ml = luma(man);
      man = clamp(mix(vec3(ml), man, 1.45), 0., 1.); man = mix(man, floor(man * 5. + .5) / 5., .75);
      o = mix(o, PAPER, step(.5, far)); o = mix(o, INK, step(.5, near)); o = mix(o, man, step(.5, m));
    } else {
      // Sunset (chatters and scene come as one picture): its own colours, lifted and flat
      o = pow(c, vec3(.62)) * 1.06; float k = luma(o);
      o = max(vec3(0.), mix(vec3(k), o, 1.55)) * clamp((floor(k * 5. + .35) + .5) / 5.5 / max(k, .04), .55, 1.6);
      o = mix(o, o * vec3(.34, .22, .52), dots(s, .60 * sqrt(clamp(1.05 - k * 1.45, 0., 1.))) * .7);
      o = mix(o, INK, ink * .9);
    }
    gl_FragColor = vec4(o, 1.);
  }`);

// ---------- 3 · Heat camera: the room is cold, the chatters are hot ----------
const HEAT = shader(`
  vec3 iron(float v) {
    v = clamp(v, 0., 1.);
    vec3 c = mix(vec3(.01, .0, .07), vec3(.16, .02, .46), smoothstep(0., .20, v));
    c = mix(c, vec3(.62, .04, .52), smoothstep(.18, .42, v));
    c = mix(c, vec3(.95, .33, .08), smoothstep(.40, .62, v));
    c = mix(c, vec3(1., .78, .10), smoothstep(.60, .80, v));
    return mix(c, vec3(1., 1., .90), smoothstep(.80, 1., v));
  }
  ${BODY}
  void main() {
    vec2 s = STAGE;
    float m = 0.;
    if (masked > .5) {
      m = body(s) * 2.;
      for (int i = 0; i < 8; i++) { float a = float(i) * .7854; m += body(s + 3.5 * vec2(cos(a), sin(a))); }
      m = smoothstep(.12, .62, m / 10.);
    }
    float L = luma(.4 * P(s) + .6 * soft(s, 3.));
    float room = .05 + .50 * pow(L, .85);
    float v = mix(room, .66 + .36 * L, m);
    v += (hash(floor(s / 2.) + floor(t * 12.)) - .5) * .035;
    gl_FragColor = vec4(iron(v), 1.);
  }`);

// ---------- 4 · Pocket console: four shades of green on a 480 x 270 screen ----------
const POCKET = shader(`
  float bayer(vec2 p) {
    p = mod(p, 4.); vec2 a = mod(p, 2.), b = floor(p / 2.);
    float lo = mod(3. * a.x + 2. * a.y, 4.) , hi = mod(3. * b.x + 2. * b.y, 4.);
    return (4. * lo + hi + .5) / 16.;
  }
  ${BODY}
  float who(vec2 m) { return .25 * (body(m + vec2(-1., -1.)) + body(m + vec2(1., -1.)) + body(m + vec2(-1., 1.)) + body(m + vec2(1., 1.))); }
  void main() {
    vec2 s = STAGE, cell = floor(s / 4.), mid = cell * 4. + 2.;
    vec3 c = soft(mid, 1.);
    float v = .62 * luma(c) + .38 * max(c.r, max(c.g, c.b));
    v = clamp((v - .10) * 1.32, 0., 1.);
    // the room keeps to the darker shades; the lightest one belongs to the chatters, who aren't dithered: light with dark
    // features and a dark outline (Sunset has no such split: all four shades for everything)
    float m = step(.5, who(mid)), near = max(max(who(mid + vec2(4., 0.)), who(mid - vec2(4., 0.))), max(who(mid + vec2(0., 4.)), who(mid - vec2(0., 4.))));
    float room = masked > .5 ? min(2., floor(clamp((v - .24) * 2.5 + .1 + bayer(cell) * .55, 0., 2.9))) : floor(clamp(v * 3. + bayer(cell) * .8, 0., 3.));
    float k = luma(c), cut = length(vec2(luma(soft(mid + vec2(4., 0.), 1.)) - luma(soft(mid - vec2(4., 0.), 1.)), luma(soft(mid + vec2(0., 4.), 1.)) - luma(soft(mid - vec2(0., 4.), 1.))));
    float y = .5 * k + .5 * v, man = y > .47 ? 3. : y > .27 ? 2. : y > .14 ? 1. : 0.;
    man = max(0., man - step(.46, cut));
    float q = m > .5 ? man : near > .5 ? 0. : room;
    vec3 o = q < .5 ? vec3(.043, .125, .075) : q < 1.5 ? vec3(.153, .345, .192) : q < 2.5 ? vec3(.498, .659, .235) : vec3(.800, .878, .420);
    vec2 f = abs(fract(s / 4.) - .5);
    o *= 1. - .16 * step(.38, max(f.x, f.y));
    gl_FragColor = vec4(o, 1.);
  }`);

// ---------- 5 · Rave trails: everything bright leaves a trail that drifts outward and changes colour ----------
const HUE = `vec3 turn(vec3 c, float a) { const vec3 k = vec3(.57735); float n = cos(a); return max(vec3(0.), c * n + cross(k, c) * sin(a) + k * dot(k, c) * (1. - n)); }`;
const TRAIL = shader(`${HUE}
  ${BODY}
  void main() {
    vec2 s = STAGE, o = vec2(900., 640.);
    vec3 c = soft(s, 1.);
    float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)), m = body(s);
    // the chatters smear in full colour, the room only with its strongest neon
    vec3 room = c * smoothstep(.80, 1., hi) * smoothstep(.45, .85, hi - lo) * .55;
    vec3 man = max(vec3(0.), mix(vec3(luma(c)), c, 1.7)) * (.35 + .65 * hi);
    c = mix(room, man, m);
    vec2 back = o + (s - o) * (1. - .20 * dt) + vec2(sin(t * .9 + s.y * .008) * 60., cos(t * .7 + s.x * .006) * 46. + 34.) * dt;
    vec3 old = turn(texture2D(buf, uvOf(back)).rgb, 2.6 * dt) * exp(-1.25 * dt);
    gl_FragColor = vec4(max(c, old), 1.);
  }`);
const RAVE = shader(`${HUE}
  ${BODY}
  void main() {
    vec2 s = STAGE;
    float kick = exp(-3.2 * fract(beat)), side = 1.5 + 5. * kick;
    vec2 d = normalize(s - vec2(900., 640.) + .01) * side;
    vec3 c = vec3(P(s + d).r, P(s).g, P(s - d).b);
    float L = luma(c), m = body(s);
    c = max(vec3(0.), mix(vec3(L), c, 1.5));
    c *= mix(.34 + .16 * kick, .95, m);   // the lights go down, the crowd stays lit
    vec3 g = turn(texture2D(buf, st).rgb, .9 * sin(t * .23)) * (.85 + .45 * kick) * (1. - .75 * m);
    gl_FragColor = vec4(1. - (1. - clamp(c, 0., 1.)) * (1. - clamp(g, 0., .95)), 1.);
  }`);

// ---------- 6 · Security camera: the DSA is watching ----------
const CCTV = shader(`
  ${BODY}
  void main() {
    vec2 s = STAGE; float f = floor(t * 15.);
    float line = floor(s.y / 3.);
    float tear = step(.9988, hash(vec2(floor(s.y / 14.), f))) * (hash(vec2(f, 3.)) - .5) * 14.;
    float roll = mod(t * 95., 1500.) - 200., bar = exp(-pow((s.y - roll) / 70., 2.));
    vec2 p = vec2(floor(s.x / 2.5) * 2.5 + tear + bar * 2.5 * sin(s.y * .35), line * 3. + 1.);
    float L = luma(.5 * P(p) + .25 * P(p + vec2(3., 0.)) + .25 * P(p - vec2(3., 0.)));
    L += .22 * max(0., L - luma(soft(p, 5.)));
    L = pow(clamp(L * 1.42, 0., 1.), .78);
    L = clamp((L - .5) * 1.16 + .47, 0., 1.);
    if (masked > .5) L = mix(L * .46, clamp(luma(P(p)) * 1.02 + .25 + (L - pow(clamp(luma(P(p)) * 1.42, 0., 1.), .78)) * .5, .05, .97), smoothstep(.3, .7, body(p)));   // the room in the dark, the people lit
    L += (hash(floor(p / 2.) + f * 7.3) - .5) * (.13 + .10 * bar) + .07 * bar;
    L *= .86 + .14 * step(.5, fract(s.y / 6.));
    vec2 v = (st - .5) * vec2(1.05, 1.);
    L *= 1. - smoothstep(.22, .62, dot(v, v) * 1.55);
    vec3 c = L * vec3(.83, 1.0, .90) + vec3(.010, .022, .018);
    // the text: the canvas's upper half along the top, its lower half along the bottom
    vec2 h = vec2(s.x / 1920., -1.);
    if (s.y > 34. && s.y < 98.) h.y = (s.y - 34.) / 128.;
    if (s.y > 982. && s.y < 1046.) h.y = .5 + (s.y - 982.) / 128.;
    if (h.y >= 0.) { vec4 x = texture2D(hud, vec2(h.x, 1. - h.y)); c = mix(c, x.rgb / max(x.a, .01), x.a * .92); }
    gl_FragColor = vec4(c, 1.);
  }`);

export function makeLooks({ renderer, bpm = 118 }) {
  const stage = document.getElementById('stage'), cam = new THREE.Camera(), quad = new THREE.PlaneGeometry(2, 2), size = new THREE.Vector2();
  const U = { pic: { value: null }, bare: { value: null }, buf: { value: null }, glow: { value: null }, hud: { value: null }, t: { value: 0 }, beat: { value: 0 }, dt: { value: 0 }, masked: { value: 0 } };
  const pass = (fragmentShader) => { const m = new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false })); m.frustumCulled = false; return m; };
  const target = (w, h) => new THREE.WebGLRenderTarget(w, h, { depthBuffer: false });
  const grab = (old) => {   // the canvas as a texture, at its size now
    renderer.getDrawingBufferSize(size);
    if (!old || old.image.width !== size.x || old.image.height !== size.y) {
      old?.dispose(); old = new THREE.FramebufferTexture(size.x, size.y); old.minFilter = old.magFilter = THREE.LinearFilter; old.generateMipmaps = false;
    }
    renderer.copyFramebufferToTexture(old);
    return old;
  };
  const draw = (mesh, to) => { renderer.setRenderTarget(to || null); renderer.render(mesh, cam); renderer.setRenderTarget(null); };
  let full = null, bare = null, last = 0, fresh = true;

  const looks = {
    neon: () => {
      const edge = pass(LINES), bx = pass(BLUR('1.6, 0.')), by = pass(BLUR('0., 1.6')), end = pass(NEON), A = target(W, H), B = target(480, 270), C = target(480, 270);
      return { parts: [edge, bx, by, end], targets: [A, B, C], bare: true, draw() {
        draw(edge, A); U.buf.value = A.texture; draw(bx, B); U.buf.value = B.texture; draw(by, C);
        U.buf.value = A.texture; U.glow.value = C.texture; draw(end);
      } };
    },
    comic: () => { const end = pass(COMIC); return { parts: [end], bare: true, draw: () => draw(end) }; },
    heat: () => { const end = pass(HEAT); return { parts: [end], bare: true, draw: () => draw(end) }; },
    pocket: () => { const end = pass(POCKET); return { parts: [end], bare: true, draw: () => draw(end) }; },
    rave: () => {
      const trail = pass(TRAIL), end = pass(RAVE); let A = target(960, 540), B = target(960, 540);
      return { parts: [trail, end], targets: [A, B], bare: true, draw() {
        if (fresh) for (const x of [A, B]) { renderer.setRenderTarget(x); renderer.clear(); renderer.setRenderTarget(null); }
        U.buf.value = A.texture; draw(trail, B); U.buf.value = B.texture; draw(end); [A, B] = [B, A];
      } };
    },
    cctv: () => {
      const end = pass(CCTV), cv = document.createElement('canvas'); cv.width = 960; cv.height = 64;
      const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
      const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
      let shown = '';
      return { parts: [end], textures: [tex], bare: true, draw(now) {
        const sec = Math.floor(Date.now() / 1000), b = window.Beach, where = b?.ending?.active ? 'CAM 07  SUNSET' : b?.clubHidden ? 'CAM 04  THE BEACH' : 'CAM 01  THE CLUB', key = sec + where;
        if (key !== shown) {
          shown = key; g.clearRect(0, 0, 960, 64); g.font = 'bold 19px Consolas, "Courier New", monospace'; g.textBaseline = 'middle';
          const put = (s, x, y, right) => { g.textAlign = right ? 'right' : 'left'; g.fillStyle = 'rgba(0,0,0,.75)'; g.fillText(s, x + 1.5, y + 1.5); g.fillStyle = '#eafff2'; g.fillText(s, x, y); };
          if (sec % 2) { g.fillStyle = '#ff4a4a'; g.beginPath(); g.arc(30, 16, 6, 0, 7); g.fill(); }
          put('REC', 44, 17); put(where, 936, 17, true); put('DALIBAN SURVEILLANCE APPARATUS', 24, 48); put(clock.format(Date.now()).toUpperCase(), 936, 48, true);
          tex.needsUpdate = true;
        }
        U.hud.value = tex; draw(end);
      } };
    },
  };
  const made = {};
  let on = null, name = '';
  function pick() {
    const want = stage.dataset.cinemaFilter || 'off';
    if (want === name) return;
    name = want; on = null; fresh = true;
    if (!looks[want]) return;
    const L = made[want] ||= looks[want]();
    // its programs are built beside the running picture, then it switches: no stop on the first use
    (L.ready ||= Promise.all(L.parts.map((m) => renderer.compileAsync(m, cam)))).then(() => { if (name === want) on = L; }).catch((e) => console.warn('look', want, e));
  }
  return {
    get current() { return on ? name : ''; }, names: Object.keys(looks),
    // the picture before the chatters are drawn into it (some looks tell them from the room by the difference)
    beforePeople() { pick(); U.masked.value = 0; if (on?.bare) { U.bare.value = bare = grab(bare); U.masked.value = 1; } },
    // the finished picture is on the canvas: draw it again in the look
    present(now) {
      pick();
      if (!on) { U.masked.value = 0; return; }
      U.dt.value = fresh ? 0 : Math.min(0.1, (now - last) / 1000); last = now;
      U.t.value = (now / 1000) % 3600; U.beat.value = (now / 60000 * bpm) % 4096;
      U.pic.value = full = grab(full);
      const auto = renderer.autoClear; renderer.autoClear = true;
      on.draw(now);
      renderer.autoClear = auto; fresh = false; U.masked.value = 0;
    },
  };
}
