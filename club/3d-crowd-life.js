// L1 (12 Dec 2026). Small reactions on real guests. No route, actor or show ownership.
const smooth = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
const pulse = (x, rise, stay, end) => smooth(x / rise) * smooth((end - x) / (end - stay));

export function makeCrowdLife(C, { q, ctl, onDance, life, floatAt, picks, art, zoom }) {
  const enabled = (name) => q.get('life') !== '0' && q.get(name) !== '0';
  const toast = enabled('toast'), follow = enabled('djfollow'), dodge = enabled('balldodge'), wave = enabled('crosswave');
  const counts = { toast: 0, djfollow: 0, balldodge: 0, crosswave: 0, answers: 0 };
  const chatters = new WeakSet();
  const guest = (w) => chatters.has(w) && C.walkers.get(w.key) === w && !w.jan && !w.leaving && !w.performer &&
    !w.hidden && !w.couple && !w.queued && !(w.hold > 0) && w.sprite.visible && !w.tex?.failed && !w.tex?.pending;
  const idle = (w, t) => guest(w) && !w.script && !w.beach && !w.seat && !w.pose && !(w.cheerUntil > t) && w.pause > 0;
  const busy = () => C.events.running || picks.busy();
  const poses = new Map();

  // L1: the existing name call can walk the sender up to a friend. Wait for both to settle.
  const pending = new Map(), cooldown = new Map();
  let pair = null, nextToast = 0;
  const pairKey = (a, b) => [a.key, b.key].sort().join('|');
  function request(a, b, nearby = false) {
    if (!toast || !b || b === a || !chatters.has(b) || ctl.drinks === false || window.Beach?.active || busy()) return; // L1 review: no toasts during a show
    const key = pairKey(a, b), t = performance.now();
    if (t < cooldown.get(key) || (nearby && pending.has(key))) return;
    pending.set(key, { key, a, b, until: t + (nearby ? 500 : 30000) });
  }
  function chat(w, text) {
    chatters.add(w);
    if (!toast || window.Beach?.active || ctl.drinks === false) return;
    // Explicit @names may also be common words. Prefer the sender's feed on collisions.
    const name = text.match(/(?:^|[^\w])@([\w-]{1,30})(?![\w-])/)?.[1].toLowerCase();
    const target = name && (C.walkers.get(w.src + ':' + name) || C.walkers.get((w.src === 'd' ? 'k:' : 'd:') + name));
    if (!text.startsWith('!')) request(w, target || picks.named(w, text));

    // L1 round 2: any live line can toast the nearest settled neighbor. Never queue
    // a casual toast through the room cooldown or wait for strangers to walk together.
    const t = performance.now();
    if (t < nextToast || !holder(w, t)) return;
    let nearest, distance = Infinity;
    for (const other of C.walkers.values()) {
      if (other === w || !room({ a: w, b: other }, t) || t < cooldown.get(pairKey(w, other))) continue;
      const d = Math.hypot(w.x - other.x, w.y - other.y);
      if (d < distance) { nearest = other; distance = d; }
    }
    if (nearest) request(w, nearest, true);
  }
  const holder = (w, t) => idle(w, t) && w.drink?.visible && w.holds >= 0 && !onDance(w.x, w.y);
  const halfWidth = (w) => C.emHOf(w) * C.scaleAt(w) * (w.figA || w.tex?.aspect || 1) / 2;
  function room({ a, b }, t) {
    if (!holder(a, t) || !holder(b, t) || Math.abs(a.y - b.y) > 48 || Math.abs(a.x - b.x) > 155) return false;
    const space = Math.abs(a.x - b.x) - halfWidth(a) - halfWidth(b);
    return space >= 18 * Math.max(C.scaleAt(a), C.scaleAt(b));
  }
  function glasses(t) {
    if (ctl.drinks === false || window.Beach?.active || busy()) { pending.clear(); pair = null; return; }
    if (pair && (t >= pair.end || !room(pair, t))) pair = null;
    if (!pair) for (const [key, p] of pending) {
      if (t > p.until || !guest(p.a) || !guest(p.b)) { pending.delete(key); continue; }
      if (t < nextToast || !room(p, t)) continue;
      pending.delete(key);
      for (const [k, until] of cooldown) if (t >= until) cooldown.delete(k);
      cooldown.set(key, t + 90000);
      nextToast = t + 25000; // L1 round 2: one room-wide limit for both triggers
      pair = { ...p, start: t, end: t + 1500 };
      counts.toast++;
      break;
    }
    if (!pair) return;
    const { a, b, start } = pair, elapsed = t - start;
    const amount = pulse(elapsed, 420, 920, 1430);
    const gap = Math.abs(a.x - b.x) - halfWidth(a) - halfWidth(b);
    for (const w of [a, b]) {
      const s = C.scaleAt(w), hand = Math.sign((w === a ? b : a).x - w.x);
      // The glass stays on the outside edge of its own cutout, short of the midpoint.
      poses.set(w, { look: hand, hand, amount, angle: -hand * 6, hop: 2,
        reach: amount * Math.max(0, Math.min(14 * s, gap / 2 - 10 * s)), lift: amount * Math.min(21, C.emHOf(w) * 0.35) * s });
    }
  }

  // L1: one 16-beat boundary after the cheer. The sheep leads, then pairs on beats 2 and 3.
  let due = null, cue = null, quiet = 0, next = 0;
  // L1 round 2: after a random wait, try each phrase until a pair is ready.
  const nextPhrase = (t) => t + 60000 + Math.random() * 60000;
  let autoAt = nextPhrase(performance.now());
  function cheer(t, combo) {
    if (!follow) return;
    quiet = t + 3800;
    if (combo && life() && t >= next && !busy() && !window.Beach?.active) due = Math.ceil(life().beatAt(quiet) / 16) * 16;
  }
  function dance(t) {
    const l = life();
    if (!l) return;
    const beat = l.beatAt(t);
    if (busy() || window.Beach?.active) due = null;
    else if (due == null && t >= autoAt && t >= quiet) due = Math.ceil(beat / 16) * 16;
    const ready = (w) => idle(w, t) && onDance(w.x, w.y);
    if (due != null && beat >= due) {
      if (beat - due < 0.5 && t >= quiet && art.sheep) {
        const { x, y, w, h } = art.sheep;
        const distance = (o) => Math.hypot(o.x - x - w / 2, o.y - y - h);
        const line = [...C.walkers.values()].filter(ready).sort((a, b) => distance(a) - distance(b)).slice(0, 4);
        if (line.length >= 2) {
          cue = { beat: due, line };
          l.hooks.sheepCue = due;
          next = t + 45000;
          autoAt = nextPhrase(t);
          counts.djfollow++;
        }
      }
      due = null;
    }
    if (!cue) return;
    if (beat - cue.beat >= 4 || busy() || window.Beach?.active || t < quiet || cue.line.some((w) => w.cheerUntil > t)) {
      cue = null; l.hooks.sheepCue = null; return;
    }
    cue.line.forEach((w, i) => {
      const age = beat - cue.beat - 1 - Math.floor(i / 2);
      if (age <= 0 || age >= 1.65 || !ready(w)) return;
      poses.set(w, { amount: pulse(age, 0.52, 0.89, 1.65), angle: 26, hop: 9 });
    });
  }

  // L1: beach-j's far stripe slopes from (210,2030) to (778,1940). Stay clear of both net posts.
  const outside = (x, y) => x > 260 && x < 775 && y < 2054 - x * 0.16 && (x < 430 || x > 592);
  let flinch = null, lastShot = null, dodgeAfter = 0;
  const watching = (w) => guest(w) && w.beach?.there && w.atMark && w.beach.spot?.kind === 'open' &&
    !w.beach.paddling && !w.beach.show && !w.beach.wet && !w.wade && outside(w.x, w.y) &&
    (w.x + halfWidth(w) < 475 || w.x - halfWidth(w) > 550);
  function ball(f, x, y, height, t, beachShows) {
    if (window.Beach.mode !== 'beach' || busy()) { flinch = null; return; }
    if (!f) return; // L1 review: a gap in the rally lets a running flinch finish (recoil times itself)
    if (flinch && (!watching(flinch.w) || beachShows.held(flinch.w.beach) || (flinch.f !== f && t < flinch.land))) flinch = null;
    if (f === lastShot || t < dodgeAfter || height > 90 || t < f.t0 + f.dur / 2 ||
        Math.hypot(f.a[0] - f.to.x, f.a[1] - f.to.y) < 235) return;
    let who, closest = 66;
    for (const w of C.walkers.values()) {
      if (!watching(w) || beachShows.held(w.beach) || w.cheerUntil > t) continue;
      const d = Math.hypot(w.x - x, w.y - C.emHOf(w) * C.scaleAt(w) * 0.45 - (y - height));
      if (d < closest) { closest = d; who = w; }
    }
    if (!who) return;
    lastShot = f;
    flinch = { w: who, f, start: t, land: f.t0 + f.dur, dir: Math.sign(f.to.x - f.a[0]) };
    dodgeAfter = t + 9500;
    counts.balldodge++;
  }
  function recoil(t) {
    const { w, start, land, dir } = flinch;
    if (!watching(w) || t > land + 1020 || busy() || window.Beach?.mode !== 'beach' || w.cheerUntil > t) { flinch = null; return; }
    const age = t - land, lean = pulse(t - start, Math.max(80, land - start), land - start + 110, land - start + 520);
    const turn = pulse(age - 120, 310, 540, 900);
    poses.set(w, { look: age < 220 ? dir : -dir, amount: Math.max(lean, turn), angle: dir * (31 * lean - 11 * turn), hop: 0 });
  }

  // L1: remember only guests actually seen coming over the road. No edits to their path or clock.
  let crossing = null;
  const sidewalk = (w) => w.beach?.back && w.x >= 521 && w.x < 754 && w.y <= 977 && w.y >= 922;
  function waves(t) {
    if (window.Beach?.mode !== 'toClub') {
      crossing?.hands.forEach(({ el }) => el.remove());
      crossing = null; return;
    }
    const trip = crossing ??= { road: new Set(), hands: [], n: 0, after: 0 };
    const seen = (w) => Math.abs(C.cam.x - w.x) * zoom() < 927 && Math.abs(C.cam.y - w.y + 75) * zoom() < 455;
    for (const w of C.walkers.values()) {
      if (!w.beach?.back || !guest(w)) continue;
      if (w.y > 1030) trip.road.add(w);
      if (trip.n >= 2 || !trip.road.has(w) || !sidewalk(w) || !seen(w)) continue;
      // L1 review: stay in line until the wave is placed, so an answer can come after the 1.25 s gap
      if (t < trip.after || (!trip.n && trip.road.size < 2)) continue;
      trip.road.delete(w);
      const el = floatAt(w, '👋', '#ffe59a');
      el.style.fontSize = '26px';
      trip.hands.push({ w, el, at: t, dir: trip.n ? 1 : -1 });
      if (trip.n++) counts.answers++; else counts.crosswave++;
      trip.after = t + 1250;
    }
    trip.hands = trip.hands.filter(({ w, el, at, dir }) => {
      if (!guest(w) || !sidewalk(w) || !seen(w) || t - at > 1480) { el.remove(); return false; }
      const age = t - at;
      el.style.rotate = (Math.sin(age / 78) * 17) + 'deg';
      poses.set(w, { look: w.pause > 0 ? dir : 0, amount: pulse(age, 200, 720, 1140), angle: dir * 13, hop: 14 * Math.sin(Math.min(1, age / 530) * Math.PI) });
      return true;
    });
  }
  function step(t) {
    poses.clear();
    if (toast && (pending.size || pair)) glasses(t);
    if (follow && (due != null || cue || t >= autoAt)) dance(t);
    if (flinch) recoil(t);
    if (wave && (crossing || window.Beach?.mode === 'toClub')) waves(t);
  }
  return { chat, cheer, ball, outside, dodge, step, counts, pose: (w) => poses.get(w), real: w => chatters.has(w), // L2
    ...(q.get('l1test') === '1' && { request, cue: () => { if (follow) due = Math.ceil(life().beatAt(performance.now()) / 16) * 16; } }) };
}
