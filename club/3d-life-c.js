// L2 · Room-camera sprites. Keep the scene in stage units even at 4K.
export const root = '/club/art/life-c/';
const q = new URLSearchParams(location.search);
export const enabled = name => q.get('life') !== '0' && q.get(name) !== '0';
let loading;
export const library = () => loading ??= fetch(root + 'manifest.json').then(r => r.json()).then(m => m.assets).catch(() => null);
const unit = x => Math.min(1, Math.max(0, x));
const ease = x => unit(x) ** 2 * (3 - 2 * unit(x));

// L2 · One reservation per participant, borrowed through the beach show's cast API.
export function makeSandLife(H, eligible, peek, unpeek) {
  const { B, C, P, dryMark, shoreAt, windAt, holdForShow, releaseFromShow, stageWalk, face } = H;
  const grooves = enabled('rakemarks'), crab = enabled('crab'), spill = enabled('spill');
  const counts = { strips: 0, dives: 0, peeks: 0, spills: 0, slips: 0, cleaned: 0, laughs: 0, pickups: 0 };
  let art, S, last = 0, next = 0, pool = [], track = new Map(), animal;
  if (grooves || crab || spill) library().then(a => { art = a; });
  function sprite(id) {
    const a = art[id], s = C.l5Sprite(a, 2, root);
    if (['pool', 'shadow', 'burrow', 'grooves'].includes(id)) s.el.dataset.sand = id;
    s.el.style.display = 'none';
    s.put = (x, y, frame = 0, alpha = 1, z = 2, scale = 1) => {
      s.frame(frame % a.cols, Math.floor(frame / a.cols));
      s.at(x, y, z);
      s.el.style.display = '';
      s.el.style.opacity = String(unit(alpha));
      // L2: scale the puddle around its pin, never scale the stage translation.
      if (id === 'pool') s.el.style.transform = s.tr + ' scale(' + scale + ')';
    };
    return s;
  }

  // The cart's first pitch. Stand on the fire side of the towel patch and below the net.
  const X = 863, Y = 2157;
  function start(recent) {
    if (!spill) return q.get('spill') === '0' ? 'off (?spill=0)' : 'off (?life=0)';
    if (!art || B.mode !== 'beach' || H.pending) return 'beach not ready';
    if (S) return 'one is on already';
    const dist = w => Math.hypot(w.x - X, w.y - Y);
    const near = [...C.walkers.values()].sort((a, b) => dist(a) - dist(b));
    const j = near.find(w => w.jan && H.wanted.has(w) && H.onSand(w) && !w.beach.show && !w.beach.l3jan);
    if (!j) return 'no janny on the sand';
    const guests = near.filter(w => eligible(w) && C.reactions.real(w) && !w.beach.wet && !w.standIn);
    const w = guests.find(g => recent.has(g.key) && dist(g) < 400) || guests[0];
    const other = guests.find(g => g !== w);
    if (!other) return 'need two beach guests';
    S = { w, other, j, phase: 'walk', at: performance.now(), cast: [w, other, j], cup: sprite('coco'), pool: sprite('pool'), tool: sprite('rake') };
    S.t0 = S.at;
    for (const actor of S.cast) holdForShow(actor);
    j.l5spill = true;
    stageWalk(w, [X - 48, Y - 2], 1.25);
    stageWalk(other, [X - 115, Y - 7], 1.25);
    stageWalk(j, [X + 105, Y - 62], 1.15);
    C.lifeStatus('Beach spill', 'playing');
    counts.spills++;
    return 'started';
  }
  function finish(reason) {
    if (!S) return;
    S.j.l5spill = false;
    unpeek(S);
    for (const actor of S.cast) if (C.walkers.get(actor.key) === actor) {
      actor.pose = null;
      if (actor.beach?.show) releaseFromShow(actor);
    }
    for (const s of [S.pool, S.cup, S.tool]) s.remove();
    C.lifeStatus('Beach spill', reason, S.t0);
    S = null;
  }
  // L2: stagger the same reactions as the club. Never borrow a stand-in or a departing guest.
  function laugh(s) {
    const dist = w => Math.hypot(w.x - X, w.y - Y);
    const nearby = w => !s.cast.includes(w) && !w.jan && !w.standIn && H.onSand(w) && C.reactions.real(w) && dist(w) < 280;
    [...C.walkers.values()].filter(nearby).sort((a, b) => dist(a) - dist(b)).slice(0, 3).forEach((w, i) => {
      setTimeout(() => {
        if (S !== s || C.walkers.get(w.key) !== w || !nearby(w)) return;
        C.floatAt(w, ['😂', '🤣', '😮'][i], '#ffe9a8');
        counts.laughs++;
      }, 420 + i * 220);
    });
  }
  function advance(t) {
    const { w, other, j, phase, at } = S;
    if (S.cast.some(a => !a.beach?.show || a.leaving || C.walkers.get(a.key) !== a) || !H.wanted.has(j)) return finish('cast left');
    if (t - S.t0 > 42000) return finish('timed out');
    const go = phase => { S.phase = phase; S.at = t; };
    const age = t - at;
    if (phase === 'walk' || phase === 'hold') {
      S.cup.put(w.x + 24, w.y - 28, 0, 1, w.wz8 + 2);
      if (phase === 'walk' && w.atMark && other.atMark) {
        face(w, 1); face(other, 1);
        peek(S, 'beach spill', X, Y - 40, H.clamp(C.director.zoom * .85, 1.8, 2.4), 30_000);
        go('hold'); // L2: let the camera settle on the drink in hand before it falls
      } else if (phase === 'hold' && age >= 1400) go('drop');
      return;
    }
    if (phase === 'collect') {
      S.cup.put(X - 35, Y + 3, 7, 1, 4);
      if (j.atMark) {
        face(j, -1); go('pickup');
        j.pose = tt => ({ tilt: -30 * Math.sin(Math.PI * unit((tt - t) / 800)) });
      }
      return;
    }
    if (phase === 'pickup') {
      const up = ease((age - 300) / 480);
      S.cup.put(X - 35 + 8 * up, Y + 3 - 32 * up, Math.round(7 * (1 - up)), 1, j.wz8 + 2);
      if (age >= 1350) { counts.pickups++; counts.cleaned++; finish('finished'); }
      return;
    }
    const fall = phase === 'drop' ? unit(age / 570) : 1;
    const clean = phase === 'rake' ? unit(age / 5400) : 0;
    if (phase === 'drop' && fall >= .8 && !S.dropAt) S.dropAt = t;
    const wet = ease((t - (S.dropAt || t)) / 650) * (1 - ease(clean));
    if (S.dropAt) S.pool.put(X, Y, Math.floor(t / 120) % 8, unit(wet * 4), 2, 1.15 * wet);
    S.cup.put(X - 24 - fall * 11, Y - 30 + 33 * fall * fall - 5 * Math.sin(fall * Math.PI),
      Math.round(fall * 7), 1, fall < 1 ? w.wz8 + 2 : 4);
    if (phase === 'drop' && age > 870) {
      stageWalk(w, [X - 75, Y - 52], 1);
      stageWalk(other, [X + 12, Y - 6], 1.25);
      go('pass');
    } else if (phase === 'pass' && other.atMark) {
      go('slip'); counts.slips++; laugh(S);
      other.pose = tt => {
        const d = tt - t, sit = ease(d / 310) * (1 - ease((d - 1450) / 600));
        return { tilt: sit * (76 - 44 * ease((d - 380) / 370)), bob: -7 * sit };
      };
    } else if (phase === 'slip') {
      other.x = other.tx = X + 12 + 39 * ease(age / 370);
      if (age > 2200) {
        other.pose = null;
        stageWalk(other, [X + 127, Y + 14], 1.2);
        stageWalk(j, [X + 40, Y + 10], 1.3);
        go('approach');
      }
    } else if (phase === 'approach' && j.atMark && other.atMark) {
      go('rake'); face(j, -1);
      j.pose = tt => ({ tilt: -9 + Math.cos((tt - t) / 143) * 9, bob: Math.sin((tt - t) / 143) * 2 });
    } else if (phase === 'rake') {
      S.tool.put(j.x - 20, j.y - 20, Math.floor(age / 75) % 12, 1, j.wz8 + 2);
      if (clean === 1) {
        j.pose = null; S.tool.el.style.display = 'none';
        stageWalk(j, [X - 8, Y + 10], 1.1);
        go('collect');
      }
    }
  }

  // L2 · A bounded set of short cuts under the penguins. Check the footprint, including towel fringes.
  const towels = P.s.spots.filter(p => p.kind === 'towel');
  const dry = (x, y) => y < shoreAt(x) - 78 && dryMark([x, y]) &&
    towels.every(p => Math.abs(x - p.x) > 61 || Math.abs(y - p.y) > 41);
  function trail(t, dt) {
    for (const s of pool) if (s.owner) {
      s.left -= dt * (1 + windAt(t, s.x));
      if (s.left <= 0 || !s.owner.beach || s.owner.leaving || s.owner.beach.gone || C.walkers.get(s.owner.key) !== s.owner) {
        s.el.style.display = 'none'; s.owner = null;
      } else s.el.style.opacity = String(.4 * ease(s.left / 3900));
    }
    if (t < next) return;
    next = t + 115;
    const seen = new Map();
    for (const w of H.wanted) {
      if (w.beach?.spot?.kind !== 'rake' || w.leaving || !H.onSand(w)) continue;
      const old = track.get(w);
      seen.set(w, [w.x, w.y]);
      if (!old || Math.hypot(w.x - old[0], w.y - old[1]) > 50) continue;
      if (Math.hypot(w.x - old[0], w.y - old[1]) < 28) { seen.set(w, old); continue; }
      const [x, y] = old;
      if (!dry(x, y) || ![-16, 16].every(dx => [-16, 16].every(dy => dry(x + dx, y + dy)))) continue;
      // L2: recycle this janny's oldest cut before the trail can turn into a ribbon.
      const own = pool.filter(p => p.owner === w);
      let s = own.length >= 4 ? own.reduce((a, b) => a.left < b.left ? a : b) : pool.find(p => !p.owner);
      if (!s && pool.length < 20) pool.push(s = sprite('grooves'));
      if (!s) s = pool.reduce((a, b) => a.left < b.left ? a : b);
      s.owner = w; s.left = 4300; s.x = x;
      s.el.dataset.rakeAngle = Math.atan2(y - w.y, w.x - x);
      s.put(x, y, 0, .4);
      counts.strips++;
    }
    track = seen;
  }

  // L2 · The wet strip between the two eastern torches. Stay landward of the paddle lane.
  const hole = 1227, edge = x => shoreAt(x) - 30;
  function wildlife(t) {
    if (!Number.isFinite(edge(hole))) return;
    const a = animal ??= { body: sprite('crab'), hole: sprite('burrow'), shadow: sprite('shadow'), at: t, check: 0, phase: 'idle' };
    const flock = window.BeachLife?.flockX?.();
    if (Math.abs(flock - hole) < 150) {
      for (const s of [a.body, a.hole, a.shadow]) s.el.style.display = 'none';
      a.at = t; a.phase = 'hidden'; return;
    }
    const age = t - a.at, set = phase => { a.at = t; a.phase = phase; };
    const d = a.phase === 'idle' ? 29 + 5 * Math.sin(age / 600) : a.phase === 'run' ? a.from * (1 - ease(age / 390)) :
      a.phase === 'out' ? 29 * ease(age / 650) : 0;
    const x = hole - d, y = edge(x);
    a.hole.put(hole, edge(hole));
    if (t >= a.check) {
      a.check = t + 210;
      // Wait until the whole route is clear. A guest just outside the burrow's
      // radius can still be standing on the probing spot when the crab returns.
      const returning = a.phase !== 'idle';
      a.near = [...C.walkers.values()].some(w => {
        if (!w.beach || !C.reactions.real(w) || w.leaving) return false;
        const px = returning ? Math.max(hole - 34, Math.min(hole, w.x)) : x;
        return Math.hypot(px - w.x, (edge(px) - w.y) * 1.25) < (returning ? 103 : 93);
      });
    }
    let f = Math.floor(age / 140) % 8, opacity = 1;
    if (a.phase === 'idle') {
      if (a.near) { a.from = d; set('run'); }
    } else if (a.phase === 'run' || a.phase === 'out') {
      f = 8 + Math.floor(age / 60) % 4;
      if (age > (a.phase === 'run' ? 390 : 650)) set(a.phase === 'run' ? 'dive' : 'idle');
    } else if (a.phase === 'dive') {
      f = 12 + Math.min(3, Math.floor(age / 80)); opacity = 1 - ease((age - 210) / 125);
      if (age > 340) { counts.dives++; set('hidden'); }
    } else if (a.phase === 'hidden') {
      opacity = 0;
      if (age > 2100) { counts.peeks++; set('peek'); }
    } else {
      f = 15 - Math.min(a.near ? 1 : 3, Math.floor(age / 170));
      if (!a.near && age > 820) set('out');
    }
    a.shadow.put(x, y, 0, .48 * opacity, 3);
    a.body.put(x, y - 4, f, opacity, Math.round(y * 8) + 1);
  }
  function clear(why) {
    finish(why);
    for (const s of pool) s.remove();
    pool = []; track.clear();
    if (animal) for (const s of [animal.hole, animal.body, animal.shadow]) s.remove();
    animal = null;
  }
  function step(t) {
    if (!art || B.mode !== 'beach') return;
    if (S) advance(t);
    if (grooves) trail(t, Math.min(500, t - last));
    if (crab) wildlife(t);
    last = t;
  }
  return { start, clear, step, counts, get phase() { return S?.phase; }, get crab() { return animal?.phase; } };
}
