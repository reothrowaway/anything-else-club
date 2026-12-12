// R2 • Sunset paddleboards. Stage coordinates, like the beach spots. The sea is
// foreshortened by the 26° camera, so measure distance and heading on the water.
const ROOT = '/club/art/sup-a/';
const foreshorten = Math.sin(26 * Math.PI / 180);
const tau = 2 * Math.PI;
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => x * x * (3 - 2 * x);

function course(shore, deep) {
  // A rounded west hook, long glide, wide eastern U-turn, then the inshore leg.
  const path = [{ x: 590, y: shore + 28, d: 0 }];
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
  bend(480, shore + 48, 335, 2500, 335, 2552);
  bend(335, 2601, 455, 2610, 650, 2600);
  bend(900, 2587, 1260, deep, 1440, deep);
  bend(1660, deep, 1660, 2450, 1440, 2465);
  bend(1210, 2481, 930, 2520, 770, 2520);
  bend(655, 2520, 619, shore + 59, 590, shore + 28);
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
  const { B, canCast, held, walkTo, setOff, unwade, face, isWater, rnd } = H;
  let art, next = 0, second = 0, firstUntil = 0, last;
  const riders = new Set(), pool = [];
  let shore = 2370;
  while (shore < 2500 && !isWater(590, shore)) shore += 2;
  const dock = [590, shore + 28];
  load().then(s => { art = s; }).catch(e => H.note('paddleboards: ' + e.message));

  // Behind the feet: Cycles board, wake and broken highlights in the beach
  // plate. In front: the stroke crosses the ring and cutout on the near side.
  function paddle() {
    if (pool.length) return pool.pop();
    const s = art.stroke, map = new THREE.Texture(s.im);
    map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = map.minFilter = THREE.NearestFilter;
    map.generateMipmaps = false;
    map.repeat.set(1 / s.cols, s.cols / s.frames);
    map.needsUpdate = true;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true,
      depthWrite: false, depthTest: false, toneMapped: false }));
    sp.center.set(0.5, 1 - s.anchor[1] / s.height);
    sp.layers.set(2);
    sp.visible = false;
    sp.renderOrder = 8;
    (E.hd?.scene || E.scene).add(sp);
    return sp;
  }
  function frame() {
    for (const r of riders) {
      const { w, sp } = r;
      sp.visible = r.phase === 'ride' && !!w.shown;
      if (!sp.visible) continue;
      const s = art.stroke, f = Math.floor(r.cycle * s.frames);
      const map = sp.material.map;
      // Sprite billboards take the absolute world scale. Flip within the
      // individual cell so a westbound rider really pulls toward the stern.
      map.repeat.x = r.dir / s.cols;
      map.offset.set((f % s.cols + (r.dir < 0 ? 1 : 0)) / s.cols,
        1 - (1 + Math.floor(f / s.cols)) * map.repeat.y);
      sp.position.copy(w.feet).addScaledVector(E.SR.up, -7 * E.SR.k);
      sp.scale.set(s.width * 2 * E.SR.k, s.height * 2 * E.SR.k, 1);
      sp.material.opacity = r.power;
    }
  }
  function paint(ctx, top) {
    for (const r of riders) {
      const x = Math.round(r.x / 2), y = Math.round((r.y - top) / 2);
      const stamp = (s, i, alpha) => {
        ctx.globalAlpha = alpha;
        ctx.drawImage(s.im, i % s.cols * s.width, Math.floor(i / s.cols) * s.height,
          s.width, s.height, x - s.anchor[0], y - s.anchor[1], s.width, s.height);
      };
      const f = Math.round(r.angle / tau * art.board.frames + art.board.frames) % art.board.frames;
      stamp(art.glint, Math.floor(r.cycle * art.glint.frames), r.alpha * .83);
      if (r.power) stamp(art.wake, f, r.power * (.58 + .24 * Math.sin(tau * r.cycle)));
      stamp(art.board, f, r.alpha);
    }
    ctx.globalAlpha = 1;
  }
  function launch(t) {
    // Keep the walker's spot reserved. Do not recruit performers, jannies,
    // dancers, players in a rally or chatters already busy with another pick.
    const options = [...C.walkers.values()].filter(w => canCast(w) && w.shown &&
      w.beach.there && w.atMark && !held(w.beach) && !w.l5ride && !w.l5coco &&
      ['open', 'towel', 'bonfire'].includes(w.beach.spot?.kind));
    if (!options.length) return false;
    const score = w => Math.hypot(w.x - dock[0], w.y - dock[1]) + (w === last ? 2000 : 0);
    options.sort((a,b) => score(a) - score(b));
    if (options.length > 1 && options.at(-1) === last) options.pop();
    const w = options[Math.floor(Math.random() * Math.min(options.length, 3))];
    last = w;
    const path = course(shore, rnd(2560, 2604));
    const r = { w, sp: paddle(), path, phase: 'walk', at: t, cycle: 0, dir: -1,
      angle: path[1].angle, index: 1, x: dock[0], y: dock[1], power: 0, alpha: 0 };
    riders.add(r);
    w.beach = { spot: w.beach.spot, paddling: true };
    w.pose = null; w.zy = undefined; unwade(w);
    walkTo(w, dock[0], shore - 32, 1.4);
    w.path.push([w.tx, w.ty]);
    [w.tx, w.ty] = dock;
    return true;
  }
  function drop(r, restore) {
    const { w, sp } = r;
    riders.delete(r);
    sp.visible = false; pool.push(sp);
    if (!w.beach?.paddling) return;
    w.pose = null;
    if (restore) {
      const { spot } = w.beach;
      w.x = w.tx = spot.x; w.y = w.ty = spot.y;
      setOff(w, spot, 1);
      w.atMark = true; w.pause = 9999;
    }
  }
  function clear() {
    for (const r of riders) drop(r, true);
    next = second = firstUntil = 0; last = null;
  }
  function move(r, t) {
    const { w, path } = r;
    if (C.walkers.get(w.key) !== w || !w.beach?.paddling) return drop(r, false);
    const age = (t - r.at) / 1000;
    if (r.phase === 'walk') {
      r.alpha = clamp(1.6 - Math.hypot(w.x - r.x, w.y - r.y) / 75);
      if (!w.atMark) {
        if (age > 30) drop(r, true);
        return;
      }
      r.phase = 'ride'; r.at = t;
      w.pose = () => ({ tilt: r.dir * (2 + 5 * Math.cos(tau * r.cycle)) * r.power });
      return;
    }
    if (r.phase === 'land') {
      r.alpha = clamp(1 - age / 1.1);
      if (age >= 1.1 || w.atMark) {
        setOff(w, w.beach.spot, 1);
        drop(r, false);
      }
      return;
    }
    const length = path.at(-1).d, duration = length / 107 + 1;
    if (age >= duration) {
      r.phase = 'land'; r.at = t; r.power = 0;
      w.pose = null;
      walkTo(w, dock[0], shore - 32, 1);
      return;
    }
    // One second to accelerate and brake. Integrate the power pulse so
    // stroke timing changes speed smoothly without accumulating position error.
    const tail = duration - age;
    const sec = age < 1 ? age * age / 2 : tail < 1 ? duration - 1 - tail * tail / 2 : age - .5;
    const phase = sec / 1.5;
    r.cycle = phase % 1;
    r.power = ease(clamp(Math.min(age, tail) * 2));
    const d = 107 * (sec + .053 * (1 - Math.cos(tau * phase)) * clamp(tail));
    while (r.index < path.length - 1 && path[r.index].d < d) r.index++;
    const b = path[r.index], a = path[r.index - 1], k = clamp((d - a.d) / (b.d - a.d));
    r.x = a.x + (b.x - a.x) * k;
    r.y = a.y + (b.y - a.y) * k + 1.6 * Math.sin(tau * phase) * r.power;
    r.angle = b.angle;
    r.dir = Math.cos(b.angle) < 0 ? -1 : 1;
    face(w, r.dir);
    w.x = w.tx = r.x; w.y = w.ty = r.y - 7;
  }
  function step(t) {
    if (B.mode !== 'beach') { if (next || riders.size) clear(); return; }
    if (!next) { next = t + 3500; firstUntil = t + 30000; }
    for (const r of riders) move(r, t);
    if (!art || shore >= 2500 || t < (second || next)) return;
    if (B.l5.state().yacht || C.events.running || H.pending() || Number.isFinite(window.BeachLife?.debug()?.beach?.paddler)) {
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
  return { step, paint, frame, clear, get busy() { return riders.size > 0; },
    // Let the first walkers reach the beach before the long ambient pass.
    holdBackground: t => B.mode === 'toBeach' || t < firstUntil || riders.size > 0 || B.l5.busy(),
    state: () => [...riders].map(r => ({ phase: r.phase, x: r.x, y: r.y, dir: r.dir, cycle: r.cycle })) };
}
