// Dance battle (owner, 30 Dec 2026): "two chatters in a spotlight circle; chat's emotes decide who wins."
// makeDanceBattle(C, H, E): C = the crowd's own API (3d-crowd.js clubApi), H = the shows' helpers (makeClubShows' H plus showCast, showRelease,
// fillRole, evEl, beachShows, showCandidates, openPoint, bigText, ...), E = the crowd's stage (scene3, posAt, heightAt, labels, evLayer).
// In the club it plays on the medallion, at the beach on the sand. The floor clears, two chatters step into a ring with a blue and a pink
// spotlight and the crowd stands round it. Three rounds of 16 beats (one alone, the other alone, both), 5 s for the stream's delay, the result.
// Voting is open from the ring's lights to the result: 1 or 2, left or right, a dancer's name or the emote they wear; at most 5 a person.
// Everything it adds goes in end(); the layer, the lights' two meshes and the confetti canvas are made once and only hidden between battles.
import * as THREE from 'three';

const ROUND = 16, GRACE_MS = 5000, CAP = 5, AFTER_MS = 6800, COOL_MS = 15 * 60_000;   // beats a round; votes a person; on its own at most every 15 min
const HOME = 66, SOLO_OFF = 112;                     // stage px from the ring's middle: both dancing; the one who waits
const TALL = 1.75;                                   // the dancers' size (a supporter who is already bigger isn't blown up further)
const COL = [[0.16, 0.6, 1], [1, 0.24, 0.66]], GOLD = [1, 0.76, 0.25];
const FONT = "'Bebas Neue', Oswald, Impact, 'Arial Narrow', sans-serif";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, frac = (v) => v - Math.floor(v);
const ease = (v) => { const u = clamp(v, 0, 1); return u * u * (3 - 2 * u); }, hop = (f) => Math.sin(Math.PI * clamp(f, 0, 1));

// ---------- the moves ----------
// u = the beat of a 16-beat round, h = the emote's height, o = the pose to fill (3d-crowd.js pose(): dx, bob in the emote's px, tilt in degrees
// clockwise about the feet, sx = width, k = size). A cutout can't bend, so the moves are big: squash, turns, flips, lying down, standing on its head.
const flat = (o) => { o.tilt = o.bob = o.dx = 0; o.sx = o.k = 1; return o; };
const squash = (o, q) => { o.k *= 1 - 0.22 * q; o.sx *= (1 + 0.24 * q) / (1 - 0.22 * q); };
// turned about its own middle, which stays `mid` of its height above the floor (a flip in the air, a windmill low on the floor)
const about = (o, deg, h, mid = 0.5, lift = 0) => { const a = deg * Math.PI / 180; o.tilt = deg; o.dx -= Math.sin(a) * h / 2; o.bob += h * mid - Math.cos(a) * h / 2 + lift; };
// the breaker: top rock, the worm, windmills, a headspin and a one-hand freeze
export function breaker(u, h, o) {
  flat(o);
  const f = frac(u);
  if (u < 4) {   // top rock: a hard step on every beat, side to side
    const side = Math.floor(u) % 2 ? 1 : -1;
    o.dx = side * lerp(-17, 17, ease(f * 2.2)); o.tilt = side * 17 * hop(f * 1.3); o.bob = 11 * hop(f * 1.6); squash(o, 0.55 * (1 - clamp(f * 3.5, 0, 1)));
  } else if (u < 8) {   // the worm: down on the floor and rippling across it, back again on the second half
    const v = u - 4, down = ease(v / 0.5), wave = Math.sin(Math.PI * 2 * v), go = v < 2 ? lerp(-26, 26, ease(v / 2)) : lerp(26, 0, ease((v - 2) / 2));
    o.tilt = 84 * down + 15 * wave * down; o.dx = go * down - h / 2 * down; o.bob = h * 0.2 * down + 11 * Math.abs(wave) * down + 16 * hop(v / 0.5);
    o.sx = 1 - 0.18 * down * Math.cos(Math.PI * 4 * v); o.k = 1 + 0.1 * down * Math.sin(Math.PI * 4 * v);
  } else if (u < 12) {   // windmills, faster and faster, low on the floor
    const v = (u - 8) / 4;
    about(o, 84 + 360 * 5 * (0.45 * v + 0.55 * v * v) - 84 * v, h, lerp(0.36, 0.5, ease((v - 0.75) / 0.25)));
  } else if (u < 14) {   // the headspin
    const up = ease((u - 12) / 0.35), c = Math.cos(Math.PI * 2 * 1.75 * (u - 12));
    o.tilt = 180 * up; o.bob = h * up * 0.98; o.sx = Math.sign(c || 1) * Math.max(0.14, Math.abs(c));
  } else {   // the freeze: held on one hand, then a kick up
    const v = u - 14, hold = ease(v / 0.25), back = ease((v - 1.45) / 0.55), a = lerp(lerp(180, 146, hold), 360, back), r = a * Math.PI / 180;
    if (back <= 0) { o.tilt = a; o.dx = -Math.sin(r) * h * 0.65; o.bob = -Math.cos(r) * h * 0.98; o.k = 1 + 0.16 * hold; o.tilt += Math.sin(v * 40) * 0.8; }
    else about(o, a, h, 0.5, 22 * hop(back));
  }
  return o;
}
// the show-off: twirls, star jumps, a moonwalk, two backflips and a big pose
export function showoff(u, h, o) {
  flat(o);
  const f = frac(u);
  if (u < 4) {   // twirls that speed up
    const c = Math.cos(Math.PI * 2 * (u * 0.5 + u * u * 0.19));
    o.sx = Math.sign(c || 1) * Math.max(0.14, Math.abs(c)); o.bob = 9 * hop(f); o.tilt = 9 * Math.sin(Math.PI * u / 2); o.dx = 12 * Math.sin(Math.PI * u / 2);
  } else if (u < 8) {   // star jumps: crouch, up with a full turn, land
    const g = frac(u / 2), air = clamp((g - 0.2) / 0.6, 0, 1);
    if (g < 0.2) squash(o, 1.25 * hop(g / 0.24)); else if (g > 0.8) squash(o, 1.1 * hop((g - 0.8) / 0.2));
    if (air > 0 && air < 1) { const c = Math.cos(Math.PI * 2 * air); o.bob = 22 * hop(air); o.k = 1 + 0.18 * hop(air); o.sx = Math.sign(c || 1) * Math.max(0.16, Math.abs(c)); o.tilt = (u < 6 ? 12 : -12) * hop(air); }
  } else if (u < 12) {   // the moonwalk: gliding one way while leaning the other
    const v = (u - 8) / 4, way = v < 0.5 ? 1 : -1, p = v < 0.5 ? v * 2 : 2 - v * 2;
    o.dx = lerp(-34, 34, ease(p)) * ease((u - 8) * 3) * ease((12 - u) * 3) ; o.tilt = -way * 17 * hop(v < 0.5 ? v * 2 : v * 2 - 1) ** 0.4; o.bob = 3.5 * Math.abs(Math.sin(Math.PI * u * 2)); o.sx = way;
  } else if (u < 14) about(o, -360 * ease(f), h, 0.5, 22 * hop(f));   // two backflips (22 here and in the star jumps: higher, and the head goes behind the score bar)
  else {   // down into the splits, then up big and held
    const v = u - 14;
    if (v < 0.7) squash(o, 1.9 * hop(v / 0.7)); else { const up = ease((v - 0.7) / 0.2) * (1 - ease((v - 1.6) / 0.4)); o.k = 1 + 0.32 * up; o.tilt = -13 * up; o.bob = 10 * hop((v - 0.7) / 0.35) + 1.2 * Math.sin(v * 30) * up; }
  }
  return o;
}
// both at once: each their best eight beats, then star jumps and flips together, mirrored
function together(u, h, o, style, side) {
  if (u < 8) return style === breaker ? breaker(u + 8, h, o) : showoff(u + 4, h, o);
  showoff(u < 12 ? u - 4 : u, h, o);
  if (side) { o.dx = -o.dx; o.tilt = -o.tilt; }
  return o;
}
const groove = (b, o, amount = 1) => { flat(o); const f = frac(b), s = Math.floor(b) % 2 ? 1 : -1; o.bob = 6 * amount * hop(f); o.tilt = s * 6 * amount * hop(f); squash(o, 0.18 * amount * (1 - hop(f))); return o; };

// ---------- the votes ----------
// [for the left dancer, for the right one, nothing but votes]. sides = [{ nick, emote }, ...]; emote null = both wear the same one
export function readVotes(tokens, sides) {
  const n = [0, 0], num = [0, 0]; let other = false;
  const words = (tokens || []).filter((k) => k.t !== 'emote' && k.t !== 'img').map((k) => String(k.v ?? '')).join(' ').toLowerCase().split(/\s+/).map((v) => v.replace(/^[^\p{L}\p{N}_]+|[^\p{L}\p{N}_]+$/gu, '')).filter(Boolean);
  const side = (v) => (/^(1+|left)$/.test(v) ? 0 : /^(2+|right)$/.test(v) ? 1 : -1), talk = words.filter((v) => side(v) < 0).length;
  const is = (i, v) => v === sides[i].nick || (!!sides[i].emote && v === sides[i].emote);
  for (const k of tokens || []) if (k.t === 'emote' || k.t === 'img') { const v = String(k.name || '').split(':')[0].toLowerCase(), i = [0, 1].find((j) => sides[j].emote && sides[j].emote === v); if (i == null) other = true; else n[i]++; }
  for (const v of words) {
    // (a number or a side counts in a short message only: "I have 2 dogs at home" isn't a vote)
    const i = is(0, v) ? 0 : is(1, v) ? 1 : -1, s = talk > 3 ? -1 : side(v);
    if (i >= 0) n[i]++; else if (s >= 0) num[s]++; else other = true;
  }
  if (num[0] && num[1]) other = true; else { n[0] += num[0]; n[1] += num[1]; }   // ("1 or 2?" is a question)
  return [n[0], n[1], n[0] + n[1] > 0 && !other];
}

export function makeDanceBattle(C, H, E) {
  const { walkers, events, beatAt, face, damp } = C, { beachShows, showCast, showRelease, floatAt, screenNote, rnd, tx } = H;
  const alive = (w) => walkers.get(w.key) === w && !w.removed;
  let lastRun = -Infinity;

  // ---------- the lights: the ring and two pools flat on the floor, two beams behind the dancers (two draws over the room).
  // Light on the dark club floor (added); on the bright sand the pools and the ring cover it with their color, or they were only white there (cover) ----------
  const U = { px: { value: [new THREE.Vector2(), new THREE.Vector2()] }, col: { value: [new THREE.Vector3(...COL[0]), new THREE.Vector3(...COL[1])] }, lv: { value: new THREE.Vector2() },
    ring: { value: 0 }, cover: { value: 0 }, beat: { value: 0 }, R: { value: 150 }, size: { value: new THREE.Vector2() } };
  const VERT = 'uniform vec2 size; varying vec2 p; void main() { p = (uv - .5) * size; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
  const light = (frag, w, h, order) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { ...U, size: { value: new THREE.Vector2(w, h) } }, vertexShader: VERT, fragmentShader: frag,
      transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true, blending: THREE.NormalBlending, premultipliedAlpha: true }));
    m.layers.set(2); m.renderOrder = order; m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; E.scene3.add(m);   // (its program is made in the background: 3d-ready.js)
    return m;
  };
  const HEAD = 'uniform vec2 px[2]; uniform vec3 col[2]; uniform vec2 lv; uniform float ring, beat, R, cover; varying vec2 p;\n';
  const floor = light(`${HEAD}
    void main() {
      float k = 1. - fract(beat); k *= k;
      vec3 c = vec3(0.);
      for (int i = 0; i < 2; i++) {
        float d = length(p - vec2(px[i].x, 0.)), l = i == 0 ? lv.x : lv.y;
        c += col[i] * l * (.62 * smoothstep(58., 34., d) + .55 * smoothstep(5., 1.5, abs(d - 50.)) + .16 * smoothstep(100., 40., d));
      }
      float r = length(p), a = atan(p.y, p.x), side = smoothstep(-24., 24., p.x);
      vec3 rc = mix(col[0], col[1], side);
      float dash = .45 + .55 * smoothstep(.1, .3, abs(fract(a * 24. / 6.2831853 + beat * .5) - .5));   // (the ring's lamps run round on the beat)
      c += ring * rc * (smoothstep(4.5, 1.5, abs(r - R)) * dash * (.85 + .6 * k) + .3 * smoothstep(26., 0., abs(r - R)) * (.5 + .5 * k) + .07 * step(r, R));
      float over = cover * min(1., max(c.r, max(c.g, c.b)));   // (cover 0: light only)
      gl_FragColor = vec4(c * (1. - .15 * cover), over);
    }`, 400, 400, -8);
  const beams = light(`${HEAD}
    void main() {
      vec3 c = vec3(0.); float y = clamp((p.y + 210.) / 420., 0., 1.);
      for (int i = 0; i < 2; i++) {
        float top = i == 0 ? -70. : 70., l = i == 0 ? lv.x : lv.y, m = mix(px[i].x, px[i].x * .4 + top, y), w = mix(46., 9., y), d = abs(p.x - m) / w;
        c += col[i] * l * smoothstep(1., .25, d) * mix(.13, .5, y * y) * smoothstep(1., .8, y) * smoothstep(0., .04, y);
      }
      gl_FragColor = vec4(c * (1. - .4 * cover), cover * .6 * min(1., max(c.r, max(c.g, c.b))));
    }`, 640, 420, -7);
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  function placeLights([x, y]) {
    const k = E.k, h = E.heightAt(x, y) ?? 0.008;
    E.posAt(x, y, h + 0.012, P);
    floor.matrix.makeBasis(X.copy(E.stageRightFlat).multiplyScalar(400 * k), Y.copy(E.towardViewer).multiplyScalar(-400 * k), UP).setPosition(P);
    beams.matrix.makeBasis(X.copy(E.stageRight).multiplyScalar(640 * k), Y.copy(E.stageUp).multiplyScalar(420 * k), Z.copy(E.viewDir)).setPosition(P.addScaledVector(E.stageUp, 205 * k));
    floor.matrixWorldNeedsUpdate = beams.matrixWorldNeedsUpdate = true;
  }

  // ---------- the page side: the dark round the ring, the meter ----------
  let M = null;
  function build() {
    if (M) return M;
    const css = document.createElement('style');
    css.textContent = `
  #dbdark { position: absolute; left: 0; top: 0; width: 480px; height: 270px; transform: scale(4); transform-origin: 0 0; pointer-events: none; opacity: .001; will-change: opacity; transition: opacity .9s;
    background: radial-gradient(ellipse 40% 52% at 50% 62%, rgba(6, 2, 20, 0) 45%, rgba(6, 2, 20, .62) 100%); }
  /* (the small window under his camera shows x 460-1460, y 190-890: the meter is inside it, where the result's big text comes afterwards) */
  #dbmeter { position: absolute; left: 490px; top: 197px; width: 940px; height: 150px; z-index: 150000; pointer-events: none; opacity: .001; will-change: opacity, transform; transform: translateY(-26px); transition: opacity .35s, transform .35s;
    border-radius: 16px; background: rgba(12, 5, 28, .9); font-family: ${FONT}; color: #fff; }
  #dbmeter.on { opacity: 1; transform: none; }
  #dbmeter .s { position: absolute; top: 9px; width: 132px; height: 132px; border-radius: 12px; box-sizing: border-box; border: 5px solid #35a8ff; background: #0d2145; display: flex; align-items: center; justify-content: center; transition: opacity .3s; }
  #dbmeter .s.l { left: 9px; } #dbmeter .s.r { right: 9px; border-color: #ff4fb0; background: #3a0f30; }
  #dbmeter .s.off { opacity: .4; }
  #dbmeter .e { display: flex; align-items: center; justify-content: center; }
  #dbmeter .n { position: absolute; bottom: -20px; width: 62px; height: 62px; border-radius: 50%; background: #35a8ff; border: 5px solid #0c051c; box-sizing: border-box; font-size: 50px; line-height: 55px; text-align: center; }
  #dbmeter .l .n { left: -14px; } #dbmeter .r .n { right: -14px; background: #ff4fb0; }
  #dbmeter .w { position: absolute; top: 8px; width: 270px; height: 40px; font-size: 38px; line-height: 42px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #9ad6ff; }
  #dbmeter .w.l { left: 158px; } #dbmeter .w.r { right: 158px; text-align: right; color: #ffb0dc; }
  #dbmeter .t { position: absolute; left: 430px; width: 80px; top: 6px; font-size: 44px; line-height: 46px; text-align: center; }
  #dbmeter .b { position: absolute; left: 156px; right: 156px; top: 52px; height: 42px; border-radius: 8px; overflow: hidden; background: #ff4fb0; }
  #dbmeter .f { position: absolute; inset: 0; background: #35a8ff; transform: scaleX(.5); transform-origin: 0 50%; transition: transform .25s ease-out; }
  #dbmeter .c { position: absolute; top: 52px; font-size: 40px; line-height: 45px; } #dbmeter .c.l { left: 170px; } #dbmeter .c.r { right: 170px; }
  #dbmeter .h { position: absolute; left: 150px; right: 150px; bottom: 5px; font-size: 44px; line-height: 46px; text-align: center; white-space: nowrap; letter-spacing: .03em; }
  #dbmeter .h b { font-weight: 400; color: #5cbcff; } #dbmeter .h b + b { color: #ff7cc6; }
  .dbvote { position: absolute; top: 372px; font: 400 32px/1 ${FONT}; white-space: nowrap; pointer-events: none; opacity: 0; z-index: 149999; -webkit-text-stroke: 6px #0c051c; paint-order: stroke fill; color: #7ccbff; max-width: 250px; overflow: hidden; text-overflow: ellipsis; }
  .dbvote.r { color: #ff93d0; }
  .ev.dbcoin { width: 22px; height: 22px; border-radius: 50%; background: #35a8ff; border: 2px solid #0c051c; font: 400 20px/23px ${FONT}; color: #fff; text-align: center; }
  .ev.dbcoin.r { background: #ff4fb0; }`;
    document.head.append(css);
    const stage = E.evLayer.parentNode, el = (id, html) => { const d = document.createElement('div'); d.id = id; d.innerHTML = html; d.style.display = 'none'; return d; };
    const dark = el('dbdark', ''), box = el('dbmeter', '<div class="s l"><div class="e"></div><div class="n">1</div></div><div class="s r"><div class="e"></div><div class="n">2</div></div><div class="w l"></div><div class="w r"></div><div class="t"></div><div class="b"><div class="f"></div></div><div class="c l"></div><div class="c r"></div><div class="h"></div>');
    stage.insertBefore(dark, E.labels); stage.append(box);   // (the dark is under the names and bubbles)
    const $ = (q) => box.querySelector(q);
    const chips = [0, 1].map((i) => Array.from({ length: 4 }, () => { const d = document.createElement('div'); d.className = `dbvote ${i ? 'r' : 'l'}`; d.style[i ? 'right' : 'left'] = '496px'; d.style.display = 'none'; stage.append(d); return d; }));
    icons.forEach((I, i) => $(i ? '.r .e' : '.l .e').append(I.c));
    M = { dark, box, chips, at: [0, 0], s: [$('.s.l'), $('.s.r')], e: [$('.l .e'), $('.r .e')], w: [$('.w.l'), $('.w.r')], c: [$('.c.l'), $('.c.r')], t: $('.t'), f: $('.f'), h: $('.h'), k: new Map() };
    return M;
  }
  const put = (el, v, html) => { if (M.k.get(el) === v) return; M.k.set(el, v); if (html) el.innerHTML = v; else el.textContent = v; };
  // the dancer's own cutout as it is drawn in the room, frame by frame, cropped to its figure (as an element, wide emotes sat off the middle)
  const icons = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = 116; c.height = 108; return { c, g: c.getContext('2d'), tex: null, drawn: null, box: null }; });
  function figure(cv) {
    const c = document.createElement('canvas'), W = c.width = Math.min(160, cv.width), hh = c.height = Math.max(1, Math.round(cv.height * W / cv.width));
    let d; try { const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(cv, 0, 0, W, hh); d = k.getImageData(0, 0, W, hh).data; } catch { return [0, 0, cv.width, cv.height]; }
    let x0 = W, x1 = -1, y0 = hh, y1 = -1;
    for (let y = 0; y < hh; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 50) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const k = cv.width / W;
    return x1 < 0 ? null : [x0 * k, y0 * k, (x1 - x0 + 1) * k, (y1 - y0 + 1) * k];
  }
  function icon(w, i) {
    const I = icons[i], T = w.tex;
    if (!T?.cv || T.pending || T.failed || (I.tex === T && I.drawn === T.drawn)) return;
    if (I.tex !== T || !I.box) { I.tex = T; I.box = figure(T.cv); if (!I.box) return; }
    I.drawn = T.drawn;
    const [x, y, bw, bh] = I.box, k = Math.min(I.c.width / bw, I.c.height / bh);
    I.g.clearRect(0, 0, I.c.width, I.c.height); I.g.drawImage(T.cv, x, y, bw, bh, (I.c.width - bw * k) / 2, (I.c.height - bh * k) / 2, bw * k, bh * k);
  }
  // while the two walk to the ring the meter is drawn once, nearly invisible (shown all at once it was a 120 ms frame)
  // what counts as a vote, as short as it can be said (both in the same emote: only the numbers tell them apart)
  const howTo = (s) => `TYPE <b>1</b>${s.sides[0].emote && s.sides[1].emote ? ', <b>2</b> OR THEIR EMOTE' : ' OR <b>2</b> TO VOTE'}`;
  function meterReady(s) {
    clearTimeout(M.rest); M.rest = 0; M.k.clear();
    s.cast.forEach((w, i) => { const I = icons[i]; I.tex = I.box = I.drawn = null; I.g.clearRect(0, 0, I.c.width, I.c.height); put(M.w[i], w.nick); });
    for (const v of M.s) v.classList.remove('off');
    put(M.c[0], '0'); put(M.c[1], '0'); put(M.t, '30'); put(M.h, howTo(s), true); M.f.style.transform = 'scaleX(0.5)';
    for (const d of [M.dark, M.box]) d.style.display = '';
  }
  function meterOn() { M.box.classList.add('on'); M.dark.style.opacity = '1'; E.bubbleLayer.style.transition = 'opacity .5s'; E.bubbleLayer.style.opacity = '.55'; }   // (the crowd's bubbles stand right over the dancers: see-through until the end)
  function meterOff() {
    if (!M) return;
    M.box.classList.remove('on'); M.dark.style.opacity = ''; E.bubbleLayer.style.opacity = '';
    clearTimeout(M.rest);
    M.rest = setTimeout(() => { M.rest = 0; M.dark.style.display = M.box.style.display = 'none'; for (const I of icons) I.tex = I.box = I.drawn = null; }, 1000);
  }
  function meter(s, left, html) {
    s.cast.forEach(icon);
    const [a, b] = s.votes, tot = a + b;
    put(M.c[0], String(a)); put(M.c[1], String(b)); put(M.t, left > 0 ? String(left) : ''); put(M.h, html, true);
    const f = `scaleX(${(tot ? clamp(a / tot, 0.06, 0.94) : 0.5).toFixed(3)})`;
    if (M.k.get(M.f) !== f) { M.k.set(M.f, f); M.f.style.transform = f; }
  }
  function voteSeen(i, nick, n) {   // the voter's name rises into their side of the meter, and the emote there jumps
    M.e[i].animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22) translateY(-5px)', offset: 0.35 }, { transform: 'scale(1)' }], { duration: 260 });
    const list = M.chips[i], ix = M.at[i]++ % list.length, d = list[ix], y = ix * 34;
    d.textContent = `+${n} ${nick}`; d.style.display = '';
    d.getAnimations().forEach((v) => v.cancel());
    d.animate([{ opacity: 0, transform: `translateY(${y + 26}px)` }, { opacity: 1, transform: `translateY(${y}px)`, offset: 0.15 }, { opacity: 1, transform: `translateY(${y - 4}px)`, offset: 0.75 }, { opacity: 0, transform: `translateY(${y - 26}px)` }], { duration: 1700 }).onfinish = () => { d.style.display = 'none'; };
  }

  // ---------- the winner's confetti: three bursts from both sides, in the winner's color and gold ----------
  let cv = null, g = null; const bits = [];
  function burst(i) {
    if (!cv) {
      cv = document.createElement('canvas'); cv.width = 960; cv.height = 540; g = cv.getContext('2d');
      Object.assign(cv.style, { position: 'absolute', left: '0', top: '0', width: '1920px', height: '1080px', pointerEvents: 'none', imageRendering: 'pixelated', display: 'none' });
      E.evLayer.parentNode.insertBefore(cv, E.evLayer);
    }
    const cols = i ? ['#ff4fb0', '#ffb0dc', '#ffe36b', '#ffc23f', '#ffffff'] : ['#35a8ff', '#9ad6ff', '#ffe36b', '#ffc23f', '#ffffff'];
    for (let n = 0; n < 150; n++) { const l = n % 2, a = rnd(0.9, 1.45), v = rnd(300, 860); bits.push({ x: l ? 236 : 724, y: rnd(425, 450), vx: (l ? 1 : -1) * Math.cos(a) * v, vy: -Math.sin(a) * v, ph: rnd(0, 6.3), c: cols[n % cols.length] }); }
    cv.style.display = '';
  }
  function stepBits(dt, t) {
    if (!bits.length) return;
    g.clearRect(0, 0, 960, 540);
    const drag = Math.exp(-1.7 * dt);
    for (let i = bits.length - 1; i >= 0; i--) {
      const p = bits[i];
      p.vx *= drag; p.vy = p.vy * drag + 230 * dt; p.x += (p.vx + Math.sin(t / 240 + p.ph) * 16) * dt; p.y += p.vy * dt;
      if (p.y > 545) { bits[i] = bits[bits.length - 1]; bits.pop(); continue; }
      const flip = Math.sin(t / 110 + p.ph) > 0;
      g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), flip ? 5 : 2, flip ? 3 : 5);
    }
    if (!bits.length) cv.style.display = 'none';
  }
  const noBits = () => { bits.length = 0; if (cv) { g.clearRect(0, 0, 960, 540); cv.style.display = 'none'; } };

  // ---------- who dances, who watches ----------
  const free = (w) => H.isFree(w) && !w.performer && !w.queued && !w.beach && w.placed && !w.l3Held && !(w.l3Group && w.group === w.l3Group) && H.inClubFloor(w.x, w.y);
  const guests = () => (beachShows() ? beachShows().candidates() : [...walkers.values()].filter(free));
  const far = (w, p) => Math.hypot(w.x - p[0], (w.y - p[1]) * 1.4);
  const name = (w) => String(w.emote?.name || '').split(':')[0].toLowerCase();
  function cast(manual) {
    const beach = beachShows();
    if (!beach && window.Beach?.active) return null;
    if (!manual && performance.now() - lastRun < COOL_MS) return null;
    const sand = beach?.center('sand'), near = beach ? beach.point([sand[0] - 105, sand[1] - 22]) : [1185, 652], all = guests(), now = Date.now();
    const talks = (w) => now - (w.last || 0) < 4 * 60_000;
    if (!manual && all.length < 8) return null;   // (at the beach: left of the disc court's cone, board and players)
    // a dancing emote first, then who talked lately; near enough to be there soon; an emote in a wheelchair can't do the moves
    const score = (w) => (C.isDancer(w) ? 3 : 0) + (talks(w) ? 2 : 0) - (w.riding ? 6 : 0) - far(w, near) / 500 - (w.seat ? 0.5 : 0) + Math.random() * 1.2;
    const list = all.filter((w) => manual || ((C.isDancer(w) || talks(w)) && !w.riding)).map((w) => [score(w), w]).sort((a, b) => b[0] - a[0]).map((v) => v[1]);
    let a = list[0], b = list.find((w) => w !== a && name(w) !== name(a)) || list[1];
    if (!manual && (!a || !b)) return null;
    // the panel with too few people about: filled from the chat as the fight does (nobody changes their emote)
    a ||= H.fillRole(() => true, null, [], near); if (!a) return null;
    b ||= H.fillRole(() => true, null, [a], near); if (!b) { if (!beach) showRelease(a); return null; }   // (at the beach nobody is held yet)
    if (a.x > b.x) [a, b] = [b, a];   // (their paths don't cross)
    return { near, a, b };
  }
  const RING = [[-150, -24], [150, -24], [-104, -66], [104, -66], [-52, -88], [52, -88], [0, -98], [-192, 14], [192, 14], [-178, -62], [178, -62], [-172, 56], [172, 56]];
  // in the club: whoever is near stands round the ring (the beach has gatherBeach); max: later on one at a time, as people come in
  function gather(s, max = RING.length) {
    const list = guests().filter((w) => !s.cast.includes(w) && far(w, s.near) < 620 && !s.passed.has(w) && !(s.t0 && w.seat)), out = s.audience;
    for (let i = 0; i < RING.length && max > 0; i++) {
      if (s.spots[i] && alive(s.spots[i])) continue;
      const m = C.nearestClear([s.near[0] + RING[i][0], s.near[1] + RING[i][1]]);
      let best = -1, d = Infinity;
      list.forEach((w, j) => { const v = far(w, m) + (w.seat ? 160 : 0); if (v < d) { d = v; best = j; } });
      if (best < 0) return;
      const w = list.splice(best, 1)[0]; C.cast(w, m);
      if (s.t0 && crosses(s, w)) { s.passed.add(w); C.release(w); max--; continue; }   // (a latecomer whose way goes through the ring stays where they are)
      s.spots[i] = w; out.push(w); max--;
    }
  }
  // nobody stands in the ring or walks through it. Two at a time (each way out is a route search); passers-by stop and watch
  // (k: that much wider; the front reaches further: whoever stands there covers the dancers)
  const inRing = (s, x, y, k = 1) => ((x - s.near[0]) / (142 * k)) ** 2 + ((y - s.near[1]) / ((y > s.near[1] ? 104 : 68) * k)) ** 2 < 1;
  function crosses(s, w) {   // does their way go through it?
    let x = w.x, y = w.y; const P = w.path || [];
    for (let i = 0; i <= P.length; i++) {
      const [nx, ny] = P[i] || [w.tx, w.ty], n = Math.min(12, Math.ceil(Math.hypot(nx - x, ny - y) / 36));
      for (let j = 1; j <= n; j++) if (inRing(s, x + (nx - x) * j / n, y + (ny - y) * j / n)) return true;
      x = nx; y = ny;
    }
    return false;
  }
  function clearRing(s, t) {
    if (t < (s.clearAt || 0)) return;
    s.clearAt = t + 200;
    let sent = 0;
    if (s.beach) {   // on the sand (a raking janny, someone on the way to their towel): held at the edge until the end, as the limbo does
      for (const w of walkers.values()) {
        const b = w.beach;
        if (!b || b.show || b.paddling || b.back || b.gone || w.couple || w.leaving || w.performer || !inRing(s, w.x, w.y, 1.45)) continue;
        const here = inRing(s, w.x, w.y);
        if (!(here ? w.atMark || inRing(s, w.tx, w.ty) : !w.atMark && crosses(s, w)) || sent++ > 1) continue;
        const show = beachShows(), side = w.x < s.near[0] ? -1 : 1;
        show.hold(w); s.moved.push(w);
        if (here) show.move(w, show.point([s.near[0] + side * rnd(195, 250), s.near[1] + rnd(-40, 70)]), 1.4); else face(w, s.near[0] - w.x);
      }
      return;
    }
    for (const w of walkers.values()) {
      if (w.script || w.leaving || w.beach || w.seat || w.hold > 0 || w.performer || w.removed || !inRing(s, w.x, w.y, 1.45)) continue;
      const here = inRing(s, w.x, w.y), still = w.pause > 0;
      if (here && (still || inRing(s, w.tx, w.ty))) {
        if (sent++ > 1) continue;
        if (w.group) H.leaveGroup(w);
        const side = w.x < s.near[0] ? -1 : 1;
        w.mopping = false; w.pause = 0; C.go(w, C.nearestClear([s.near[0] + side * rnd(205, 270), s.near[1] + rnd(-50, 50)]));
      } else if (!here && !still && crosses(s, w)) {
        if (w.group) H.leaveGroup(w);
        H.freeSeat(w); w.mopping = false; w.path = []; w.tx = w.x; w.ty = w.y; w.pause = rnd(5, 9); face(w, s.near[0] - w.x);
      }
    }
  }

  function later(w, was, next, tries = 0) {
    setTimeout(() => {
      if (!alive(w) || w.emote !== was || w.costume) return;   // gone, or dressed anew meanwhile
      if (w.reeducating || w.beach?.show || (w.script && !w.beach)) { if (tries < 20) later(w, was, next, tries + 1); return; }   // in the next show already
      H.setEmote(w, next);
    }, 3200);
  }
  const pct = (s) => `${Math.max(...s.votes)} TO ${Math.min(...s.votes)} VOTES`;
  function decide(s, t) {
    const [a, b] = s.votes, tie = a === b;
    s.win = tie ? (Math.random() < 0.5 ? 0 : 1) : a > b ? 0 : 1; s.wonAt = t;
    const w = s.cast[s.win], how = tie ? (a ? `TIE ${a}-${b} · COIN FLIP` : 'NO VOTES · THE CROWD PICKED') : pct(s), who = String(w.nick).toUpperCase();
    M.box.classList.remove('on');
    s.big = H.bigText(`${who} WINS!`, { tone: 'gold', small: how, ms: 5600 });
    screenNote({ big: `${who.slice(0, 16)} WINS!`, small: how, ms: 9000, cls: 'live' });
    U.col.value[s.win].set(...GOLD);
    burst(s.win); floatAt(w, '👑', '#ffe27a');
    s.knees = Math.random() < 0.5; s.hype = t + 5000;
    face(s.cast[1 - s.win], s.win ? 1 : -1);
    H.cheer('__dance');
  }

  // the dancers' poses for the phase they are in; one object a dancer, filled again each frame
  function poseFor(s, i) {
    const w = s.cast[i], o = { tilt: 0, bob: 0, dx: 0, sx: 1, k: 1 };
    return (t) => {
      const h = w.emH || 60, b = beatAt(t), u = b - s.b0;
      s.grow[i] = clamp(s.grow[i] + (s.closing ? -1 : 1) * Math.min(0.1, (t - (s.poseAt[i] || t)) / 1000) * 2.2, 0, 1); s.poseAt[i] = t;
      if (s.wonAt) {
        const e = (t - s.wonAt) / 1000, up = s.closing ? 1 - ease((t - s.closing) / 700) : 1;   // (back on their feet before the camera lets go)
        if (i === s.win) { showoff(4 + (b % 4), h, o); o.bob *= 0.7; if (s.closing) groove(b, o, up); }
        else if (s.knees) { groove(b, o, 0); const d = ease(e / 0.5) * up; o.bob = 0; o.tilt = (s.win ? 1 : -1) * 13 * d; o.k = 1 - 0.3 * d; o.sx = 1 + 0.32 * d; }   // (down on their knees)
        else { groove(b, o, 0.7 * up); }
      } else if (u >= 0 && u < ROUND * 3) {
        const r = Math.floor(u / ROUND), v = u - r * ROUND;
        if (r === 2) together(v, h, o, s.style[i], i); else if (r === i) s.style[i](v, h, o); else groove(b, o, 0.6);
      } else groove(b, o, u < 0 ? 0.8 : 1.3);
      const size = lerp(1, w.riding ? 1 : Math.max(1, TALL * Math.min(1, 1.45 / (w.figA || 1)) / Math.max(1, w.big || 1)), ease(s.grow[i]));
      o.k *= size; o.dx *= size; o.bob *= size;
      return o;
    };
  }
  function watch(s, w, n) {   // the crowd round the ring bobs on the beat, higher for the big moves
    const o = { tilt: 0, bob: 0 }, off = (n % 3) * 0.06, amt = 0.8 + (n % 4) * 0.14;
    return (t) => { const b = beatAt(t) - off, up = hop(frac(b)), hy = s.hype > t ? 1 : 0; o.bob = up * (5 + 10 * hy) * amt; o.tilt = (Math.floor(b) % 2 ? 1 : -1) * up * (4 + 4 * hy); return o; };
  }

  return {
    automatic: true, small: true, cast,
    start(c) {
      const beach = !!beachShows(), near = c.near;
      lastRun = performance.now(); build(); noBits();
      const two = [c.a, c.b], same = name(c.a) === name(c.b);
      const s = { c, near, beach, cast: two, votes: [0, 0], by: new Map(), sides: two.map((w) => ({ nick: String(w.nick).toLowerCase(), emote: same ? null : name(w) || null })),
        style: Math.random() < 0.5 ? [breaker, showoff] : [showoff, breaker], b0: Infinity, grow: [0, 0], poseAt: [0, 0], x: [-HOME, HOME], v: [0, 0], lv: [0, 0], ring: 0, hype: 0, coins: [], moved: [], passed: new Set() };
      two.forEach((w, i) => { w.partyDance = true; if (!w.costume && w.emote) w.costume = w.emote; showCast(w, [near[0] + (i ? HOME : -HOME), near[1]]); if (!beach) w.slow = 1.5; });   // (costume: what they type now changes their emote after the battle, not in it; released with the walker, 3d-crowd.js)
      if (!beach) { s.audience = []; s.spots = []; s.audienceCenter = near; gather(s); }   // (3d-crowd.js turns them to the ring and lets them go afterwards)
      for (const [i, c0] of COL.entries()) U.col.value[i].set(...c0);
      U.cover.value = beach ? 1 : 0; placeLights(near); meterReady(s);
      s.note = screenNote({ big: tx('dance1', 'DANCE BATTLE'), small: tx('dance2', 'TYPE 1 OR 2 TO VOTE'), ms: 48_000, cls: 'live' });
      return s;
    },
    step(s, t) {
      const [x, y] = s.near, dt = s.last ? Math.min(0.1, (t - s.last) / 1000) : 0; s.last = t;
      if (!s.beach || beachShows()) clearRing(s, t);
      if (!s.beach) { if (!s.wonAt && t > (s.moreAt ||= t + 3000)) { s.moreAt = t + 1200; gather(s, 1); } }
      stepBits(dt, t);
      const cam = (dx, z, feet) => { const o = s.cam ||= { x, y, z: 2.5 }; o.x = x + dx; o.y = y - (feet - 540) / z; o.z = z; events.camera = o; };   // feet = where the dancers' feet are in the picture
      if (!s.wonAt && s.cast.some((w) => !alive(w))) return 'end';
      if (s.wonAt && !alive(s.cast[s.win])) return 'end';
      // the crowd starts bobbing as each of them gets to their place
      for (const [n, w] of (s.audience || []).entries()) if (w.atMark && !w.dbWatch) { w.dbWatch = s; w.pose = watch(s, w, n); }
      if (!s.t0) {
        const e = t - s.start;
        if (e > 500) icon(s.cast[0], 0); if (e > 900) icon(s.cast[1], 1);
        cam(0, 2.2, 780); s.ring = ease(e / 1200); lights(s, t);
        if (!s.beach && e > 11_000) for (const w of s.cast) if (!w.atMark) { w.x = w.tx; w.y = w.ty; w.path = []; w.atMark = true; w.pause = 9999; }   // (stuck on the way)
        if (e > 45_000) return 'end';
        const there = (s.audience || []).filter((w) => w.atMark).length;
        if (!s.cast.every((w) => w.atMark) || (e < 9000 && there < (s.audience?.length || 0) * 0.6)) return 'wait';
        s.t0 = t; s.b0 = Math.ceil((beatAt(t) + 5) / 4) * 4;   // round 1 starts on a bar, 2.5 to 4.5 s from now
        s.endAt = t + (s.b0 + ROUND * 3 - beatAt(t)) / beatAt(60_000) * 60_000 + GRACE_MS;
        s.cast.forEach((w, i) => { w.slow = 1; face(w, i ? -1 : 1); s.poseAt[i] = t; w.pose = poseFor(s, i);
          const d = H.evEl(`dbcoin ${i ? 'r' : 'l'}`, i ? '2' : '1', w.x, y + 24, Math.round(y) + 4); s.coins.push(d); });
        meterOn();
        // no line over the dancers, their own included: the middle of the ring up to the top of a jump
        const c = C.cam, way = [0, 0, 0, 0];
        H.bubbleFocus([], () => { way[0] = (x - 105 - c.x) * c.z + 960; way[1] = (y - 168 - c.y) * c.z + 540; way[2] = (x + 105 - c.x) * c.z + 960; way[3] = (y + 4 - c.y) * c.z + 540; return way; });
      }
      const u = beatAt(t) - s.b0, r = u < 0 ? -1 : Math.min(3, Math.floor(u / ROUND));
      if (r !== s.round) {
        s.round = r;
        if (!s.wonAt) M.s.forEach((d, i) => d.classList.toggle('off', (r === 0 || r === 1) && r !== i));
      }
      const v = u - r * ROUND;
      if (r >= 0 && r < 3 && (v > 13.9 || (v > 3.9 && v < 4.4))) s.hype = Math.max(s.hype, t + 500);   // the big moments
      // where each dancer stands: the one whose round it is in the middle, the other one further out
      for (let i = 0; i < 2; i++) {
        const w = s.cast[i], sg = i ? 1 : -1, solo = s.wonAt ? s.win : r === 0 || r === 1 ? r : -1;
        [s.x[i], s.v[i]] = damp(s.x[i], s.v[i], solo < 0 ? sg * HOME : solo === i ? 0 : sg * SOLO_OFF, 0.45, dt);
        if (alive(w)) { w.x = w.tx = x + s.x[i]; w.y = w.ty = y; w.path = []; w.atMark = true; w.pause = 9999; }
        s.coins[i].style.transform = `translate(${(x + s.x[i]).toFixed(1)}px, ${y + 24}px) translate(-50%, -50%)`;
        s.lv[i] += ((s.wonAt ? (i === s.win ? 1.25 : 0.12) : solo < 0 ? 1 : solo === i ? 1.15 : 0.3) - s.lv[i]) * (1 - Math.exp(-7 * dt));
      }
      lights(s, t);
      if (!s.wonAt) {
        const left = (s.endAt - t) / 1000;
        cam(0, r === 0 || r === 1 ? 2.7 : 2.6, r === 0 || r === 1 ? 805 : 800);
        if (t > (s.shout || 0) && s.audience?.length) { s.shout = t + rnd(700, 1300); const w = s.audience[Math.floor(Math.random() * s.audience.length)]; if (w.atMark) floatAt(w, ['🔥', '👏', '🙌', '😮'][Math.floor(Math.random() * 4)], '#ffe9a8'); }
        meter(s, Math.ceil(left), u < -1.5 ? 'DANCE BATTLE!' : left > 5.2 ? howTo(s) : left > 0 ? 'LAST VOTES! <b>1</b> OR <b>2</b>' : 'AND THE WINNER IS...');
        if (left < -0.9) decide(s, t);
        return 'play';
      }
      const e = t - s.wonAt;
      cam(0, 3, 868);
      if (e > 900 * (s.bursts ||= 1) && s.bursts < 3) { s.bursts++; burst(s.win); }
      if (!s.knees && e > (s.clapAt || 500) && e < 5000) { s.clapAt = e + 900; if (alive(s.cast[1 - s.win])) floatAt(s.cast[1 - s.win], '👏', '#ffe9a8'); }
      if (e > AFTER_MS - 900 && !s.closing) { s.closing = t; M.dark.style.opacity = ''; }
      if (s.closing) { s.fade = (s.fade ?? 1) * Math.exp(-5 * dt); for (const d of s.coins) d.style.opacity = s.fade.toFixed(2); }
      return e > AFTER_MS ? 'end' : 'play';
    },
    // finished or cut short: everything back
    end(s) {
      screenNote({ drop: s.note }); H.bubbleFocus(null);
      floor.visible = beams.visible = false; U.lv.value.set(0, 0); U.ring.value = 0;
      if (s.wonAt && !s.closing) s.big?.remove();
      meterOff(); noBits();
      for (const d of s.coins) d.remove();
      for (const w of s.audience || []) if (w.dbWatch) { delete w.dbWatch; w.pose = null; }
      for (const w of s.moved) showRelease(w);
      for (const w of s.cast) {
        const next = w.costume, now = w.emote;   // (another emote posted during the battle: put on once the camera is out, not in its face)
        w.pose = null; w.partyDance = false; w.slow = 0;
        if (next && now && next.name !== now.name) { w.costume = null; later(w, now, next); }
        showRelease(w);
      }
    },
    // every live chat line while it runs (3d-crowd.js onChat; the moderators' too)
    chat(s, m) {
      if (!s.t0 || s.wonAt) return;
      const [a, b, only] = readVotes(m.tokens?.length ? m.tokens : [{ t: 'text', v: m.text }], s.sides);
      if (!(a + b)) return;
      if (only) queueMicrotask(() => { const w = walkers.get(m.key); if (w?.lines) w.lines = w.lines.filter((l) => l.tokens !== m.tokens); });   // (a line that is only a vote gets no speech bubble)
      const had = s.by.get(m.key) || 0, na = Math.min(a, CAP - had), nb = Math.min(b, CAP - had - na);
      s.by.set(m.key, had + na + nb);
      s.votes[0] += na; s.votes[1] += nb;
      if (na) voteSeen(0, m.nick, na);
      if (nb) voteSeen(1, m.nick, nb);
    },
  };
  function lights(s, t) {
    const on = !E.pageMode || E.pageMode(), f = s.fade ?? 1;
    floor.visible = beams.visible = on;
    if (M.dark.style.visibility !== (on ? '' : 'hidden')) M.dark.style.visibility = on ? '' : 'hidden';
    U.lv.value.set(s.lv[0] * f, s.lv[1] * f); U.ring.value = s.ring * f; U.beat.value = beatAt(t) % 1024;
    for (let i = 0; i < 2; i++) U.px.value[i].x = s.x[i];
  }
}
