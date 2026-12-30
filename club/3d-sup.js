// R2 • Sunset paddleboards. Stage coordinates, like the beach spots. The sea is
// foreshortened by the 26° camera, so measure distance and heading on the water.
const ROOT = '/club/art/sup-a/';
const foreshorten = Math.sin(26 * Math.PI / 180);
const tau = 2 * Math.PI;
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => x * x * (3 - 2 * x);

const LAUNCH = 700;
const DECK = 9; // stage pixels from the waterline to the grip pad

function course(shore, deep) {
  // A rounded west hook, long glide, wide eastern U-turn, then the inshore leg.
  const path = [{ x: LAUNCH, y: shore + 30, d: 0 }];
  function bend(ax, ay, bx, by, x, y) {
    const start = path.at(-1);
    for (let i = 1; i <= 80; i++) {
      const t = i / 80, u = 1 - t, prev = path.at(-1);
      const at = (p, a, b, q) => u*u*u*p + 3*u*t*(u*a + t*b) + t*t*t*q;
      const X = at(start.x, ax, bx, x), Y = at(start.y, ay, by, y);
      const dx = X - prev.x, dy = (Y - prev.y) / foreshorten;
      path.push({ x: X, y: Y, d: prev.d + Math.hypot(dx, dy), angle: Math.atan2(dy, dx) });
    }
  }
  // Head straight out through the gap. Keep the west turn and the full
  // reflection above the landing label (its top is at stage y 2630).
  bend(LAUNCH, shore + 97, 608, 2526, 522, 2528);
  // U2: keep the lap inshore even if the yacht launches mid-stroke.
  bend(353, 2532, 353, 2550, 522, 2548);
  bend(850, 2546, 1040, deep, 1440, deep);
  bend(1660, deep, 1660, 2450, 1440, 2465);
  bend(1210, 2481, 1000, 2514, 850, 2514);
  bend(756, 2514, LAUNCH, shore + 74, LAUNCH, shore + 30);
  return path;
}

async function load() {
  const { sheets } = await (await fetch(ROOT + 'manifest.json')).json();
  await Promise.all(Object.entries(sheets).map(async ([name, s]) => {
    s.im = new Image();
    s.im.src = ROOT + name + '.png';
    await s.im.decode();
  }));
  return sheets;
}

export function makeSup(E, H) {
  const { THREE, C } = E;
  const { B, canCast, held, walkTo, setOff, unwade, face, shoreAt, toClub, rnd } = H;
  let art, next = 0, second = 0, firstUntil = 0, last;
  const riders = new Set(), pool = [];
  const shore = shoreAt(LAUNCH), dock = [LAUNCH, shore + 30];
  // Applies to the pack, overflow and subsequent movement in the shallows.
  const reserved = (x, y) => Math.abs(x - LAUNCH) < 112 && y >= shoreAt(x) - 16;
  load().then(s => { art = s; }).catch(e => H.note('paddleboards: ' + e.message));

  // Same depth-tested layer, camera and frame as the emote. Keep the deck
  // just aft of the cutout in camera depth, with the paddle between them.
  function layer(s, solid) {
    const map = new THREE.Texture(s.im);
    map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = map.minFilter = THREE.NearestFilter;
    map.generateMipmaps = false;
    map.repeat.set(1 / s.cols, s.cols / s.frames);
    map.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map, transparent: true, alphaTest: .004,
      depthWrite: solid, toneMapped: false });
    E.occl?.patch(mat);
    const sp = new THREE.Sprite(mat);
    sp.center.set(.5, 1 - s.anchor[1] / s.height);
    sp.scale.set(s.width * 2 * E.SR.k, s.height * 2 * E.SR.k, 1);
    sp.layers.set(2);
    sp.visible = false;
    E.people.add(sp);
    return sp;
  }
  function kit() {
    return pool.pop() || { board: layer(art.board, true), stroke: layer(art.stroke, true),
      glint: layer(art.glint, false), wake: layer(art.wake, false) };
  }
  function frame() {
    for (const r of riders) {
      const { w, parts, dir, cycle, angle, alpha, power } = r;
      const riding = r.phase === 'ride' || r.phase === 'return' || r.phase === 'fade';
      const anchor = parts.board.position;
      if (riding) anchor.copy(w.feet).addScaledVector(E.SR.up, -DECK * E.SR.k);
      else E.posAt(r.x, r.y, E.hAt(r.x, r.y) ?? 0, anchor);
      const heading = Math.round(angle / tau * art.board.frames + art.board.frames) % art.board.frames;
      function place(name, f, depth, opacity, flip = false) {
        const sp = parts[name], s = art[name], mat = sp.material, map = mat.map;
        sp.visible = opacity > 0;
        if (!sp.visible) return;
        mat.opacity = opacity;
        if (mat.userData.occlWz) mat.userData.occlWz.value = Math.round(r.y * 8);
        // Three takes the absolute sprite scale. Mirror one atlas cell only.
        map.repeat.x = (flip ? -1 : 1) / s.cols;
        map.offset.set((f % s.cols + (flip ? 1 : 0)) / s.cols,
          1 - (1 + Math.floor(f / s.cols)) * map.repeat.y);
        sp.position.copy(anchor).addScaledVector(E.SR.d, depth);
      }
      place('glint', Math.floor(cycle * art.glint.frames), .29, alpha);
      place('wake', heading, .25, alpha * power * (.74 + .18 * Math.sin(tau * cycle)));
      place('stroke', Math.floor(cycle * art.stroke.frames), .05, alpha * power, dir < 0);
      if (parts.stroke.visible) {
        // Keep even the tilted cutout inside the grip throughout the stroke.
        const edge = Math.abs(w.sprite.scale.x) / 2 + Math.abs(Math.sin(w.sprite.material.rotation) * w.sprite.scale.y);
        parts.stroke.position.addScaledVector(E.SR.right, dir * edge);
      }
      place('board', heading, .2, alpha);
    }
  }
  function launch(t) {
    // Keep the walker's spot reserved. Do not recruit performers, jannies,
    // dancers, players in a rally or chatters already busy with another pick.
    const options = [...C.walkers.values()].filter(w => canCast(w) && !w.riding && w.shown &&
      w.beach.there && w.atMark && !held(w.beach) && !w.l5coco &&
      ['open', 'towel', 'bonfire'].includes(w.beach.spot?.kind));
    if (!options.length) return false;
    const score = w => Math.hypot(w.x - dock[0], w.y - dock[1]) + (w === last ? 2000 : 0);
    options.sort((a,b) => score(a) - score(b));
    if (options.length > 1 && options.at(-1) === last) options.pop();
    const w = options[Math.floor(Math.random() * Math.min(options.length, 3))];
    last = w;
    const path = course(shore, rnd(2548, 2556));
    const r = { w, parts: kit(), path, phase: 'walk', at: t, cycle: 0, dir: -1,
      angle: path[1].angle, index: 1, x: dock[0], y: dock[1], power: 0, alpha: 0 };
    riders.add(r);
    w.beach = { spot: w.beach.spot, paddling: true, boardParts:r.parts };
    w.pose = null; w.zy = undefined; unwade(w);
    walkTo(w, dock[0], shore - 32, 1.4);
    w.path.push([w.tx, w.ty]);
    w.tx = dock[0]; w.ty = dock[1] - DECK;
    return true;
  }
  function drop(r) {
    riders.delete(r);
    for (const sp of Object.values(r.parts)) sp.visible = false;
    pool.push(r.parts);
    r.dispose?.();
  }
  // Release the chat identity, spot, labels and speech immediately. Keep
  // only the visible cutout and its texture until the deck fades with it.
  function retire(w, dispose) {
    for (const r of riders) if (r.w === w && (r.phase === 'ride' || r.phase === 'return')) {
      r.phase = 'fade'; r.at = performance.now(); r.dispose = dispose;
      return true;
    }
    return false;
  }
  // Only restart and the ending cut directly to the reserved spot.
  function clear() {
    for (const r of riders) {
      const w = r.w;
      if (w.beach?.paddling) {
        const { spot } = w.beach;
        w.x = spot.x; w.y = spot.y;
        setOff(w, spot, 1);
        w.atMark = true; w.pause = 9999;
      }
      drop(r);
    }
    next = second = firstUntil = 0; last = null;
  }
  function land(r, t) {
    r.phase = 'land'; r.at = t; r.power = 0;
    r.w.pose = null;
    walkTo(r.w, r.x, shoreAt(r.x) - 32, 1);
  }
  function position(r) {
    const w = r.w;
    r.dir = Math.cos(r.angle) < 0 ? -1 : 1;
    face(w, r.dir);
    w.x = w.tx = r.x; w.y = w.ty = r.y - DECK;
    w.zy = r.y;
  }
  function move(r, t) {
    const { w, path } = r;
    const age = Math.max(0, (t - r.at) / 1000);
    if (r.phase === 'fade') {
      w.sprite.material.opacity = r.alpha = 1 - ease(clamp(age / .8));
      if (!r.alpha) drop(r);
      return;
    }
    if (C.walkers.get(w.key) !== w || !w.beach?.paddling) return drop(r);
    // Take the shorter arc of the same deep-water course to the launch gap.
    // Leave time to dismount even on the shortest eight-second club trip.
    if (B.mode === 'toClub' && r.phase === 'ride') {
      r.phase = 'return'; r.at = t; r.fromAngle = r.angle;
      r.backtrack = r.d < path.at(-1).d / 2;
      r.remaining = r.backtrack ? r.d : path.at(-1).d - r.d;
      r.seconds = Math.min(5.8, r.remaining / 145 + .45);
      return;
    }
    if (r.phase === 'return') {
      if (r.backtrack && age < .55) {
        r.angle = r.fromAngle + Math.PI * ease(age / .55);
        position(r);
        return;
      }
      const k = clamp((age - (r.backtrack ? .55 : 0)) / r.seconds);
      const left = r.remaining * (1 - k);
      r.power = clamp(left / 55);
      r.cycle = (age / 1.15) % 1;
      follow(r, r.backtrack ? left : path.at(-1).d - left);
      if (k === 1) land(r, t);
      return;
    }
    if (r.phase === 'walk') {
      r.alpha = Math.hypot(w.x - r.x, w.y - r.y) <= 35 ? 1 : 0;
      // Share the board's depth while stepping on and off the near rail.
      // setOff and toClub restore the usual feet-based sort on dry land.
      if (r.alpha > .5) w.zy = r.y;
      if (!w.atMark) {
        if (age > 30 || B.mode === 'toClub') {
          if (B.mode === 'toClub') toClub(w);
          else setOff(w, w.beach.spot, 1);
          drop(r);
        }
        return;
      }
      r.phase = 'ride'; r.at = t; r.d = 0; position(r);
      w.pose = () => ({ tilt: r.dir * (2 + 5 * Math.cos(tau * r.cycle)) * r.power });
      return;
    }
    if (r.phase === 'land') {
      r.alpha = clamp(1 - age / 1.1);
      if (age >= 1.1 || w.atMark) {
        if (B.mode === 'toClub') toClub(w);
        else setOff(w, w.beach.spot, 1);
        drop(r);
      }
      return;
    }
    const length = path.at(-1).d, duration = length / 107 + 1;
    if (age >= duration) return land(r, t);
    // One second to accelerate and brake. Integrate the power pulse so
    // stroke timing changes speed smoothly without accumulating position error.
    const tail = duration - age;
    const sec = age < 1 ? age * age / 2 : tail < 1 ? duration - 1 - tail * tail / 2 : age - .5;
    const phase = sec / 1.5;
    r.cycle = phase % 1;
    r.power = ease(clamp(Math.min(age, tail) * 2));
    const d = 107 * (sec + .053 * (1 - Math.cos(tau * phase)) * clamp(tail));
    follow(r, d);
  }
  function follow(r, d) {
    const { path } = r;
    r.d = d;
    while (r.index > 1 && path[r.index - 1].d > d) r.index--;
    while (r.index < path.length - 1 && path[r.index].d < d) r.index++;
    const b = path[r.index], a = path[r.index - 1], k = clamp((d - a.d) / (b.d - a.d));
    r.x = a.x + (b.x - a.x) * k;
    r.y = a.y + (b.y - a.y) * k + 1.6 * Math.sin(tau * r.cycle) * r.power;
    r.angle = b.angle + (r.backtrack ? Math.PI : 0);
    position(r);
  }
  function step(t) {
    for (const r of riders) move(r, t);
    if (B.mode !== 'beach') { next = second = firstUntil = 0; return; }
    if (!next) { next = t + 3500; firstUntil = t + 30000; }
    if (!art || shore >= 2500 || t < (second || next)) return;
    if (B.l5.busy() || C.events.running || H.pending() || Number.isFinite(window.BeachLife?.debug()?.beach?.paddler)) {
      second = 0; next = t + 3500; return;
    }
    if (second) {
      if ([...riders].some(r => r.phase === 'ride')) launch(t);
      second = 0;
    } else if (!riders.size && launch(t)) {
      if (C.walkers.size >= 16) second = t + rnd(12500, 15500);
      next = t + rnd(65000, 92000);
    } else next = t + 2500;
  }
  return { step, frame, clear, reserved, retire, get busy() { return riders.size > 0; },
    // Let the first walkers reach the beach before the long ambient pass.
    holdBackground: t => B.mode === 'toBeach' || t < firstUntil || riders.size > 0,
    // the rider the director follows (30 Dec 2026), and whether they are still out on the water
    lead: () => { for (const r of riders) if (r.phase === 'ride') return r; return null; }, riding: r => riders.has(r) && r.phase === 'ride',
    state: () => [...riders].map(r => ({ phase: r.phase, x: r.x, y: r.y, dir: r.dir, cycle: r.cycle })) };
}
