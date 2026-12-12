// Q5A. Beach reactions and life picks from beach.js. The cutouts in C.people
// go through 3d-mirror just like the volleyball, disc and lifeguard.
import { makeSandLife } from './3d-life-c.js'; // L2
export function makeBeachShows(H) {
  const { q, C, B, P, rnd, lerp, clamp, smoother, note, onSand, free, isWater, dryMark, atParty, danceSpots, overlap,
    held, spotsTaken, release, setOff, pickSpot, face, FIRE, rakeSpot, landingCam, landing, props, ball,
    canCast, holdForShow, releaseFromShow, showPoint, walkTo, stageWalk, remove } = H;
  const { l5Sprite } = C;
  // ---------- chat reactions at the beach (L3; owner, 10 Dec 2026: "Yes, add them") ----------
  // The club page decides who named whom and who called a janny (index.html, l3OnChat); here the beach carries them
  // out on the sand, plus the third pick, the beach ball over the crowd. Only the calls in progress are looked at each
  // frame (none most of the time); the ball's crowd is looked up once per hit.
  //   namecall   the speaker walks to a free point next to the named chatter (sand or water, as the named one stands),
  //              both face each other for 15-30 s, then the speaker goes back into the normal spot rotation
  //   jancall    the nearest raking janny comes over and rakes by the caller for 10-15 s (two patches, either side)
  //   beachball  ?beachball=0 off. On a combo or a chat burst a second ball (the volleyball's sprite and shadow) is batted
  //              head to head over the bonfire and boombox crowd for 15-25 s, each hitter hopping as at the court, then
  //              a long hit into the surf; 2-4 min between rounds; not in a show, a party, limbo, the trip or the ending
  const l3 = { talks: [], rakes: [], ballOn: q.get('beachball') !== '0', ball: null, ballNext: 0, log: [] };
  const l3note = (s) => { l3.log.push(`${new Date().toTimeString().slice(0, 8)} ${s}`); if (l3.log.length > 30) l3.log.shift(); note(s); };
  const l3Ok = (w) => !!w && onSand(w) && free(w) && w.beach.there && w.atMark && !w.beach.show && !w.couple && !w.performer && C.director.follow?.w !== w;
  const l3Busy = (w) => !!(w.beach?.l3 || w.beach?.l3jan || l3.talks.some((c) => c.o === w));
  // somewhere to stand next to someone: dry sand beside a dry chatter, water beside a wader; not on a prop, a dance mark
  // or another chatter
  function l3Beside(o, from, near = 58) {
    const wet = !!o.beach?.wet || isWater(o.x, o.y);
    const side = Math.sign(from[0] - o.x) || 1;
    const offs = [[near, 8], [near * 0.9, -20], [near * 1.1, 26], [near * 0.8, 34], [near * 1.2, -6]];
    for (const sg of [side, -side]) for (const [dx, dy] of offs) {
      const p = [o.x + sg * dx, o.y + dy];
      if (wet ? !(isWater(p[0], p[1]) && isWater(p[0], p[1] - 10)) : !dryMark(p)) continue;
      if (atParty(p[0], p[1]) || danceSpots.some((d) => overlap(p[0], p[1], d.x, d.y) && held(d.key))) continue;
      let crowded = false;
      for (const w of C.walkers.values()) if (w !== o && Math.abs(w.x - p[0]) < 30 && Math.abs(w.y - p[1]) < 22) { crowded = true; break; }
      if (!crowded) return { p, wet };
    }
    return null;
  }
  let l3Seq = 0;
  function l3NameCall(s, o) {
    if (B.mode !== 'beach' || !l3Ok(s) || !l3Ok(o) || s.jan || C.isDancer(s) || l3Busy(s) || l3Busy(o)) return null;
    if (o.beach.spot?.kind === 'dance') return null;   // (the boombox marks are the dancers')
    const at = l3Beside(o, [s.x, s.y]);
    if (!at) return null;
    const t = performance.now(), spot = { key: `talk-${++l3Seq}`, x: at.p[0], y: at.p[1], kind: at.wet ? 'wading' : 'open' };
    release(s.beach.spot.key, s);
    spotsTaken.set(spot.key, s);
    setOff(s, spot, 1);
    const call = { s, o, spot, end: 0, dur: rnd(15, 30) * 1000, deadline: t + 30_000 };
    s.beach.l3 = call;
    o.beach.until = Infinity; o.beach.wander = Infinity;   // the named one stays on their spot (and a wader where they wade)
    l3.talks.push(call);
    return call;
  }
  function l3EndTalk(c, t) {
    const { s, o } = c;
    l3.talks.splice(l3.talks.indexOf(c), 1);
    if (C.walkers.get(o.key) === o && o.beach && !o.beach.show && o.beach.until === Infinity) {
      o.beach.until = t + rnd(20, 60) * 1000;
      if (o.beach.wet) o.beach.wander = t + rnd(10, 40) * 1000;
      if (o.beach.spot?.kind === 'bonfire') face(o, FIRE[0] - o.beach.spot.x);   // back to the fire
    }
    if (C.walkers.get(s.key) !== s || s.beach?.l3 !== c) return;
    s.beach.l3 = null;
    if (!['beach', 'ending'].includes(B.mode) || !onSand(s)) return;
    release(c.spot.key, s);
    setOff(s, pickSpot(s, c.spot.key), 1);   // back into the normal spot rotation
  }
  // ----- the janny on call: rakes by the caller -----
  function l3CallJanny(c) {
    if (B.mode !== 'beach' || !l3Ok(c) || c.jan) return null;
    const js = [...C.walkers.values()].filter((j) => j.jan && C.walkers.get(j.key) === j && !j.leaving && onSand(j) && !j.beach.show && !j.beach.gone && !j.beach.l3jan && H.wanted.has(j));
    if (!js.length) return null;
    js.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
    const j = js[0], at = l3Beside(c, [j.x, j.y], 64);
    if (!at || at.wet) return null;   // (jannies rake the sand, never the water)
    const t = performance.now(), call = { j, c, end: 0, half: 0, side: Math.sign(at.p[0] - c.x) || 1, dur: rnd(10, 15) * 1000, deadline: t + 30_000, spot: null };
    l3Rake(call, at.p);
    l3.rakes.push(call);
    return j;
  }
  function l3Rake(call, p) {
    const { j } = call;
    if (j.beach?.spot) release(j.beach.spot.key, j);
    call.spot = { key: `rake-call-${++l3Seq}`, x: p[0], y: p[1], kind: 'rake' };
    spotsTaken.set(call.spot.key, j);
    setOff(j, call.spot, 1.1);
    j.beach.l3jan = call;
  }
  function l3EndRake(c) {
    l3.rakes.splice(l3.rakes.indexOf(c), 1);
    const { j } = c;
    if (C.walkers.get(j.key) !== j || j.beach?.l3jan !== c) return;
    j.beach.l3jan = null;
    if (B.mode !== 'beach' || !onSand(j)) return;
    release(c.spot.key, j);
    const s = rakeSpot(j);
    if (s) setOff(j, s, 0.8); else j.beach.until = performance.now() + 5000;
  }
  // per frame, only while a call runs
  function stepL3Calls(t) {
    for (let i = l3.talks.length - 1; i >= 0; i--) {
      const c = l3.talks[i], { s, o } = c;
      const ok = B.mode === 'beach' && C.walkers.get(s.key) === s && s.beach?.l3 === c && C.walkers.get(o.key) === o && onSand(o) && !o.beach.show && !o.couple;
      if (!ok || (!c.end && t > c.deadline) || (c.end && t > c.end)) { c.why = !ok ? (B.mode !== 'beach' ? `${B.mode}` : C.walkers.get(s.key) !== s ? 'speaker gone' : s.beach?.l3 !== c ? 'speaker moved on' : 'the named chatter moved on') : c.end ? 'talked out' : 'never got there'; l3EndTalk(c, t); continue; }
      if (!c.end && s.beach.there) {   // arrived: they turn to each other and talk
        c.end = t + c.dur;
        s.beach.until = Infinity; s.beach.wander = Infinity;
        face(s, o.x - s.x); face(o, s.x - o.x);
      }
    }
    for (let i = l3.rakes.length - 1; i >= 0; i--) {
      const c = l3.rakes[i], { j } = c;
      const ok = B.mode === 'beach' && C.walkers.get(j.key) === j && j.beach?.l3jan === c && !j.beach.show && !j.beach.gone && C.walkers.get(c.c.key) === c.c && onSand(c.c);
      if (!ok || (!c.end && t > c.deadline) || (c.end && t > c.end)) { l3EndRake(c); continue; }
      if (!c.end && j.beach.there) {
        c.end = t + c.dur; c.half = t + c.dur * rnd(0.4, 0.55);
        if (C.floatAt) { C.floatAt(j, '🧹', '#7ff7f0'); l3Salute(c.c); }
      } else if (c.half && t > c.half && j.beach.there) {   // then the other side of the caller
        c.half = 0;
        const other = l3Beside(c.c, [c.c.x - c.side * 100, c.c.y], 64);
        if (other && !other.wet) { const keep = c.end; l3Rake(c, other.p); c.end = keep; }
      }
      if (j.beach?.there && j.beach.l3jan === c) j.beach.until = Infinity;
    }
  }
  // (the regular beach's chatters pop "o7" for the janny on call; no o7 pop-ups in 3D: owner, 12 Dec 2026)
  function l3Salute() {}
  // ----- the beach ball over the crowd -----
  // the crowd's box: the brief's x 900-1450, y 330-550 at the rest (landing) view, in stage px, with the bottom taken to
  // 630 so the front half of the bonfire ring (screen y 550-630 at the rest view) is in the crowd too
  function l3BallBox() {
    const L = landingCam();
    return [L.x + (900 - 960) / L.z, L.y + (330 - 540) / L.z, L.x + (1450 - 960) / L.z, L.y + (630 - 540) / L.z];
  }
  function l3Crowd() {
    const [x0, y0, x1, y1] = l3BallBox();
    return [...C.walkers.values()].filter((w) => w.x >= x0 && w.x <= x1 && w.y >= y0 && w.y <= y1 && l3Ok(w) && !w.jan && !w.beach.wet && w.beach.spot?.kind !== 'towel' && !w.beach.l3);
  }
  function l3BallMake() {
    const A = props.ball, S = props['ball-shadow'];
    if (!A) return null;
    const el = document.createElement('div'), sh = document.createElement('div');
    el.style.cssText = `position:absolute;left:${-(A.anchor?.x ?? A.w / 2)}px;top:${-(A.anchor?.y ?? A.h / 2)}px;width:${A.w}px;height:${A.h}px;background:url("${A.im.src}") 0 0/${A.w * (A.cols || 1)}px ${A.h}px;image-rendering:pixelated;pointer-events:none`;
    if (S) sh.style.cssText = `position:absolute;left:${-(S.anchor?.x ?? S.w / 2)}px;top:${-(S.anchor?.y ?? S.h / 2)}px;width:${S.w}px;height:${S.h}px;background:url("${S.im.src}") 0 0/100% 100%;image-rendering:pixelated;pointer-events:none`;
    const wrap = (c) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;will-change:transform;display:none'; d.append(c); C.people.append(d); return d; };
    return { A, el: wrap(el), img: el, sh: S ? wrap(sh) : null, on: false, fly: null, end: 0, hits: 0 };
  }
  const headH = (w) => (w.emH || 60) * (C.scaleAt ? C.scaleAt(w) : 1);
  // a hit: the hitter hops (as at the court; a pose of their own gets the hop on top) and turns to the next one
  function l3Hop(w, t) {
    w.cheerUntil = t + 450;
    if (!w.pose || w.pose.l3hop) return;
    const p0 = w.pose;
    const f = (tt, s) => {
      const o = p0(tt, s) || {};
      if (tt < w.cheerUntil) return { ...o, bob: (o.bob || 0) + Math.sin(Math.PI * clamp(1 - (w.cheerUntil - tt) / 450, 0, 1)) * 14, tilt: Math.sin(tt / 90) * 3 };
      if (w.pose === f) w.pose = p0;
      return o;
    };
    f.l3hop = true; w.pose = f;
  }
  function l3BallStart(why, force = false) {
    if (!l3.ballOn || !B.ready || B.mode !== 'beach' || l3.ball?.on) return false;
    const t = performance.now();
    if (!force && t < l3.ballNext) return false;
    if (C.events.running || C.events.queue || H.partyMarks || H.limboLane) return false;
    const crowd = l3Crowd();
    if (crowd.length < 3) return false;
    if (!l3.ball) l3.ball = l3BallMake();
    const b = l3.ball;
    if (!b) return false;
    b.on = true; b.end = t + rnd(15, 25) * 1000; b.hits = 0; b.fly = null; b.why = why;
    b.el.style.display = 'block'; b.el.style.opacity = '1'; if (b.sh) { b.sh.style.display = 'block'; b.sh.style.opacity = '1'; }
    l3BallHit(crowd[Math.floor(Math.random() * crowd.length)], t, crowd);
    l3note(`beach ball: ${why}, ${crowd.length} in the crowd`);
    return true;
  }
  // the next hit from w: to someone else in the crowd, not right next to them; when the time is up, long into the surf
  function l3BallHit(w, t, crowd) {
    const b = l3.ball;
    b.hits++;
    l3Hop(w, t);
    const from = [w.x, w.y], h0 = headH(w) + 6;
    const pool = (crowd || l3Crowd()).filter((o) => o !== w);
    let to = null;
    if (t < b.end && pool.length) {
      const fine = pool.filter((o) => { const d = Math.hypot(o.x - w.x, o.y - w.y); return d > 70 && d < 320; });
      const list = fine.length ? fine : pool;
      to = list[Math.floor(Math.random() * list.length)];
    }
    if (to) {
      face(w, to.x - w.x);
      b.fly = { a: from, h0, to, t0: t, dur: rnd(900, 1350), peak: rnd(70, 120) };
    } else {   // the long one into the surf, a little to one side, and gone
      let x = clamp(w.x + rnd(-160, 160), 200, 1720), y = w.y + 80;
      for (; y < (P.m.stage?.[1] || 2688) - 20 && !isWater(x, y); y += 8);
      const p = [x, Math.min(y + rnd(30, 70), (P.m.stage?.[1] || 2688) - 30)];
      face(w, p[0] - w.x);
      b.fly = { a: from, h0, to: null, p, t0: t, dur: rnd(1700, 2100), peak: rnd(170, 230), final: true };
    }
  }
  function l3BallStop(t, splash) {
    const b = l3.ball;
    b.on = false; b.fly = null;
    l3.ballNext = t + rnd(120, 240) * 1000;
    if (splash && b.pos) {   // a ring where it hits the water, then the ball is gone
      const r = document.createElement('div');
      r.className = 'bw-rip'; r.innerHTML = '<i></i><i></i>';
      r.style.cssText = `--rw:44px;transform:translate(${b.pos[0].toFixed(1)}px, ${b.pos[1].toFixed(1)}px);z-index:${Math.round(b.pos[1] * 8)}`;
      l3.splash = r; C.people.append(r); setTimeout(() => r.remove(), 2600);
      // Mirror opacity is read from the inline style on each frame.
      const fade = () => {
        if (b.on || !b.el.isConnected) return;
        const k = clamp((performance.now() - t) / 350, 0, 1);
        b.el.style.opacity = String(1 - k);
        if (k < 1) requestAnimationFrame(fade); else b.el.style.display = 'none';
      };
      fade();
      if (b.sh) b.sh.style.display = 'none';
    } else { b.el.style.display = 'none'; if (b.sh) b.sh.style.display = 'none'; }
    l3note(`beach ball: over after ${b.hits} hits${splash ? ', into the surf' : ''}`);
  }
  function stepL3Ball(t) {
    const b = l3.ball;
    if (!b?.on) return;
    // a show, the party, limbo, the ending or the way up: the round stops (into the surf if still at the beach)
    const stop = B.mode !== 'beach' || C.events.running || H.partyMarks || H.limboLane;
    if (stop && (B.mode !== 'beach' || !b.fly?.final)) {
      if (B.mode !== 'beach') { l3BallStop(t, false); return; }
      b.end = 0;
    }
    const F = b.fly;
    if (!F) { l3BallStop(t, false); return; }
    let tx, ty, th;
    if (F.final) { [tx, ty] = F.p; th = 0; }
    else {
      const ok = C.walkers.get(F.to.key) === F.to && l3Ok(F.to);
      if (!ok) { F.final = true; F.p = [F.to.x, F.to.y + 40]; }   // the one it went to left: it drops where they were
      [tx, ty] = F.final ? F.p : [F.to.x, F.to.y]; th = F.final ? 0 : headH(F.to) + 6;
    }
    const k = clamp((t - F.t0) / F.dur, 0, 1);
    const gx = lerp(F.a[0], tx, k), gy = lerp(F.a[1], ty, k), hgt = lerp(F.h0, th, k) + 4 * F.peak * k * (1 - k);
    b.pos = [gx, gy];
    const f = Math.floor((t / 1000) * (b.A.fps || 12)) % (b.A.frames || 1), bp = `${-f * b.A.w}px 0`;
    if (b.img.style.backgroundPosition !== bp) b.img.style.backgroundPosition = bp;
    b.el.style.transform = `translate(${gx.toFixed(1)}px, ${(gy - hgt).toFixed(1)}px)`;
    b.el.style.zIndex = String(Math.round(gy * 8) + 12);
    if (b.sh) {
      const sc = clamp(1 - hgt / 300, 0.45, 1);
      b.sh.style.transform = `translate(${gx.toFixed(1)}px, ${gy.toFixed(1)}px) scale(${sc.toFixed(2)})`;
      b.sh.style.opacity = (0.35 + 0.65 * sc).toFixed(2);
      b.sh.style.zIndex = String(Math.round(gy * 8) - 40);
    }
    if (k < 1) return;
    if (F.final) { l3BallStop(t, isWater(tx, ty)); return; }
    l3BallHit(F.to, t);
  }
  addEventListener('club-moment', (e) => { if (e.detail?.kind === 'combo') l3BallStart(`combo ${e.detail.name || ''}`.trim()); });
  B.l3 = {
    nameCall: l3NameCall, callJanny: l3CallJanny, live: (c) => l3.talks.includes(c),
    moment: (kind) => l3BallStart(kind),
    ball: () => l3BallStart('test hook', true),   // (test only: a round now, cooldown ignored; still needs 3+ in the crowd)
    state: () => ({ talks: l3.talks.map((c) => `${c.s.nick}->${c.o.nick}${c.end ? ' talking' : ' walking'}`), rakes: l3.rakes.map((c) => `${c.j.nick}->${c.c.nick}${c.end ? ' mopping' : ' coming'}`),
      ball: l3.ball?.on ? `${l3.ball.hits} hits` : 'off', pos: l3.ball?.on && l3.ball.pos ? l3.ball.pos.map(Math.round) : null, ballNextS: Math.max(0, Math.round((l3.ballNext - performance.now()) / 1000)),
      crowd: B.mode === 'beach' && landing ? l3Crowd().length : null, box: landing ? l3BallBox().map(Math.round) : null, log: l3.log.slice(-10) }),
  };

  // ---------- life picks at the beach (L5; owner, 10-11 Dec 2026: the party yacht and the coconut cart) ----------
  // L2: the conga stays in the club. The beach shares the club's spill clock.
  //   yacht  ?yacht=0 off. B1 (club/art/life-b, NOTES-L4): the 520x200 party yacht on the lane at waterline y 2625,
  //          either direction, x -300 to 2220 at 65 px/s (~30 s in frame); reflection, wake, hull, riders, cover, the
  //          group bobbing 1 px every 2.4 s. 3-4 real recent chatters ride on deck at the manifest's deck spots (owner):
  //          chatters on the sand who chatted in the last 3 min walk off the end of the beach the yacht comes from,
  //          board out of sight, ride past, and come back down the beach access after it has gone. Waders and chatters
  //          by the water wave while it is within 350 px of them; its wash reaches the shore ~6 s after the stern
  //          passes and the waders bob 2.5x for 2 s. Beach-only timer (first pass 90-180 s after landing, then every
  //          6-10 min) plus the panel. Takes turns with the paddleboarder (beach-life.js): the timer's yacht sets off
  //          right after a paddleboarder's pass ends (its next one is 60 s or more later; the pass takes ~40 s); the
  //          panel's waits up to 90 s for one on the water. Never starts once the ending is asked for; gone at once if
  //          the ending or the trip back starts. The automatic camera takes no new turn while it is in frame.
  //   cart   ?cart=0 off. B2: a stand-in walker wearing DGG's FLIPMYBURGER (owner) pushes the coconut cart in by the
  //          beach access, stops at A (900, 2140) 90 s and B (1265, 1925) 60 s (NOTES-L2), leaves east; 35 px/s, one
  //          anchor (48, 82) for both facings, the vendor at the manifest's vendor spot behind the handle cover. At each
  //          stop "COCO FRÍO!": chatters who chat within 30 s (free, on open sand or a towel) queue, up to 3, each gets a
  //          coconut ("+1 🥥") and steps back to their spot; nobody after 20 s: the 2 nearest idle ones come. Beach-only
  //          timer (first 3-5 min after landing, then every 8-12 min) plus the panel; doesn't set off during a beach
  //          show, the party or limbo; a show releases the queue; limbo or the party at A sends it on to B, a duel at B
  //          off east; gone at once on the trip back or the ending. The spots under the parked cart are taken.
  const L5B = '/club/art/life-b/';
  const l5 = { yachtOn: q.get('yacht') !== '0', cartOn: q.get('cart') !== '0', art: null, yacht: null, cart: null, yachtNext: 0, cartNext: 0,
    landed: false, seq: 0, blocked: new Set(), log: [] };
  const l5note = (s) => { l5.log.push(`${new Date().toTimeString().slice(0, 8)} ${s}`); if (l5.log.length > 40) l5.log.shift(); note(s); };
  async function l5Load() {
    try {
      const m = await (await fetch(L5B + 'manifest.json', { cache: 'no-store' })).json();
      l5.art = Object.fromEntries(m.assets.filter((a) => a.room === 'beach').map((a) => [a.id, a]));
    } catch { l5.art = null; }
  }
  const l5Free = (w) => canCast(w) && w.beach.there && !w.beach.l3 && !w.beach.l3jan && !l3Busy(w) && !w.l5coco && !w.l5ride && C.director.follow?.w !== w && ball?.fly?.to !== w && l3.ball?.fly?.to !== w;
  // waving at the yacht and the wash on top of the chatter's own pose (as l3Hop); a chatter without a pose cheers
  function l5Wrap(w, t) {
    if (!w.pose) { w.cheerUntil = Math.max(w.cheerUntil || 0, w.l5wave || 0); return; }
    if (w.pose.l5) return;
    const p0 = w.pose;
    const f = (tt, s) => {
      const o = p0(tt, s) || {};
      let bob = o.bob || 0, tilt = o.tilt || 0, on = false;
      if (tt < (w.l5wave || 0)) { on = true; tilt += Math.sin(tt / 105) * 13; bob += Math.abs(Math.sin(tt / 210)) * 4; }
      if (w.l5washAt && tt >= w.l5washAt - 50) { if (tt < w.l5washAt + 2000) { on = true; bob += Math.sin(((tt - w.l5washAt) / 2000) * Math.PI * 3) * 4.5; } }
      if (!on && tt > (w.l5wave || 0) && (!w.l5washAt || tt > w.l5washAt + 2000) && w.pose === f) w.pose = p0;
      return { ...o, bob, tilt };
    };
    f.l5 = true; w.pose = f;
  }
  // ----- the party yacht -----
  // (L5b, review of the L5 videos) The riders now meet at the waterline at the end the yacht comes from, in view (the
  // camera peeks there), wave out to sea and walk off that end; the yacht comes in at once from that edge with them on
  // deck (no dead seconds), the peek lets go once it is well in, and the riders come back down the beach access under a
  // second peek. No beach show starts or takes the camera from boarding until the riders are back on their spots
  // (B.l5.busy, read by the club's stepEvents). The aft-deck rider stands AFT_LIFT higher so they show over the
  // bulwark; the waders' waves are bubble-size plates.
  const YACHT_Y = 2625, YACHT_X0 = -260, YACHT_X1 = 2180, YACHT_V = 65, AFT_LIFT = 14;
  const paddlerOut = () => { const p = window.BeachLife?.debug?.()?.beach?.paddler; return p == null ? null : p !== 'waiting'; };   // null: no paddleboarder
  const sand = B.sand = makeSandLife(H, l5Free, l5Peek, l5Unpeek); // L2
  const showOn = () => !!(C.events.running || C.events.queue || H.partyMarks || H.limboLane || sand.phase);
  // a peek the life pick owns (l5: the club's dance zoom leaves it alone); a show running keeps its camera
  function l5Peek(owner, name, x, y, z, ms) {
    const d = C.director;
    if (!d.on || C.events.running) return null;
    C.endFollow(); d.turnAt = 0;
    owner.peek = d.spot = { name, l5: true, x, y, z, until: performance.now() + ms };
    return owner.peek;
  }
  function l5Unpeek(owner) {
    const d = C.director;
    if (owner.peek && d.spot === owner.peek) { d.spot = null; d.next = Math.max(d.next, performance.now() + d.every * 1000 * rnd(0.4, 0.7)); }
    owner.peek = null;
  }
  const shoreY = (x) => { let y = 2150; while (y < 2660 && !isWater(x, y)) y += 4; return y; };
  function yachtRun(manual, dir) {   // a pass from the timer or the panel: first the paddleboarder's turn, then the riders board
    if (!l5.yachtOn) return 'off (?yacht=0)';
    if (!l5.art?.yacht) return 'not ready yet';
    if (B.mode !== 'beach' || H.pending === 'ending') return `only at the beach (now: ${B.mode})`;
    if (l5.yacht) {
      if (manual && l5.yacht.phase === 'wait') l5.yacht.manual = true;
      return l5.yacht.phase === 'wait' ? 'already scheduled, waiting for its turn' : 'already sailing';
    }
    const t = performance.now();
    l5.yacht = { id: ++l5.seq, phase: 'wait', manual, t0: t, check: 0, padSeen: false, riders: [], waves: 0, want: dir === 1 || dir === -1 ? dir : 0 };
    if (manual) C.lifeStatus('Party yacht', 'waiting for its turn with the paddleboarder');
    return l5.cart ? 'waiting for the coconut cart' : B.sup?.busy ? 'waiting for the paddleboarders to return' :
      paddlerOut() ? 'waiting for the paddleboarder to finish (up to 90 s)' : showOn() ? 'waiting for the show to end' : 'setting off';
  }
  function yachtBoard(Y, t) {
    Y.phase = 'board'; Y.tb = t; Y.dir = Y.want || (Math.random() < 0.5 ? 1 : -1);
    const gx = Y.dir > 0 ? 300 : 1620, gy = shoreY(gx) - 44, now = Date.now();
    Y.gather = [gx, gy];
    const ok = [...C.walkers.values()].filter(l5Free), near = (a, b) => Math.abs(a.x - gx) - Math.abs(b.x - gx);
    const n = Math.random() < 0.5 ? 3 : 4;
    let pick = ok.filter((w) => now - w.last < 180_000).sort(near).slice(0, n);   // chatted in the last 3 min, nearest the end it comes from
    if (pick.length < 3) pick = [...pick, ...ok.filter((w) => !pick.includes(w)).sort((a, b) => b.last - a.last)].slice(0, n);
    pick.forEach((w, i) => {
      holdForShow(w);
      w.l5ride = Y.id;
      const m = showPoint([gx + (i - (pick.length - 1) / 2) * 46, gy - (i % 2) * 26]);
      walkTo(w, m[0], m[1], 1.5);
    });
    Y.riders = pick;
    l5Peek(Y, 'party yacht', gx, 2390, 1.8, 90_000);   // (the camera's bounds put the stage edge in view)
    C.lifeStatus('Party yacht', 'playing');
    l5note(`yacht: ${Y.manual ? 'panel' : 'timer'}, sailing ${Y.dir > 0 ? 'left to right' : 'right to left'}; riders ${pick.map((w) => w.nick).join(', ') || 'none'} meet at the ${Y.dir > 0 ? 'west' : 'east'} end to board`);
  }
  function yachtOff(Y, t) {   // gathered: a wave out to sea, then off the end of the beach to the boat, one after another
    Y.phase = 'off'; Y.to = t;
    Y.riders.forEach((w, i) => {
      if (C.walkers.get(w.key) !== w || w.l5ride !== Y.id) return;
      face(w, -Y.dir);
      w.l5offAt = t + 1500 + i * 450; w.l5off = false;
      setTimeout(() => { if (C.walkers.get(w.key) === w && w.l5ride === Y.id) C.l5Float(w, i % 2 ? '🛥️' : '👋', '#ffe9a8', { emoji: true }); }, 150 + i * 280);
    });
  }
  function yachtSail(Y, t) {
    Y.phase = 'sail'; Y.ts = t; Y.x0 = Y.dir > 0 ? YACHT_X0 : YACHT_X1;
    const A = l5.art, Zb = Math.round(YACHT_Y * 8);
    // The mirror puts the hull at the sheet bottom (9 px below the waterline).
    // Put the riders between it and the forward rail, keeping their projected feet.
    Y.refl = l5Sprite(A['yacht-reflection'], Zb - 3); Y.wake = l5Sprite(A['yacht-wake'], Zb - 2);
    Y.hull = l5Sprite(A.yacht, Zb); Y.cover = l5Sprite(A.yacht, Zb + 160);
    Y.cover.frame(0, Y.dir > 0 ? 2 : 3);
    // the riders who made it off the end board (out of sight); anyone not there yet goes back to their spot
    const side = Y.dir > 0 ? 'right' : 'left', spots = A.yacht.deck_spots[side];
    const on = Y.riders.filter((w) => C.walkers.get(w.key) === w && w.l5ride === Y.id && (Y.dir > 0 ? w.x < -10 : w.x > 1930));
    for (const w of Y.riders) if (!on.includes(w) && C.walkers.get(w.key) === w && w.l5ride === Y.id) { w.l5ride = null; releaseFromShow(w); }
    // three ride the flybridge and one aft deck spot; four take all four (NOTES-L4 deck spots)
    const order = on.length >= 4 ? [0, 1, 2, 3] : [2, 3, 0];
    Y.riders = on.map((w, i) => ({ w, spot: spots[order[i]], lift: spots[order[i]].level === 'aft deck' ? AFT_LIFT : 0 }));
    for (const r of Y.riders) {
      const w = r.w;
      w.zy = YACHT_Y + 12 + (r.spot.level === 'flybridge' ? 0.25 : 3.75);   // between the hull and the cover; the aft deck in front
      w.pose = (tt) => { const b = C.beatAt(tt); return { bob: Math.abs(Math.sin(Math.PI * b)) * 3.5, tilt: Math.sin((Math.PI * b) / 2) * 6 }; };
      face(w, Y.dir);
    }
    l5note(`yacht: sails with ${Y.riders.length} on deck (${Y.riders.map((r) => r.w.nick).join(', ')})`);
  }
  function yachtEnd(Y, why) {
    l5.yacht = null;
    l5Unpeek(Y);
    for (const k of ['refl', 'wake', 'hull', 'cover']) Y[k]?.el.remove();
    const top = P.s.route[P.s.route.length - 3] || P.s.route.at(-1) || [904, 1846];
    for (const r of Y.riders || []) {
      const w = r.w || r;
      if (C.walkers.get(w.key) !== w || w.l5ride !== Y.id) continue;
      w.l5ride = null; w.zy = undefined; w.pose = null; w.path = []; w.hidden = false;
      if (B.mode === 'toClub' || B.mode === 'club') { [w.x, w.y] = top; w.tx = w.x; w.ty = w.y; w.beach = {}; continue; }   // the trip back takes them up
      if (w.x < -20 || w.x > 1940 || Y.phase === 'sail' || Y.phase === 'return') { [w.x, w.y] = top; w.tx = w.x; w.ty = w.y; }
      releaseFromShow(w);
      // Q5B: the ending releases passengers before switching out of beach mode.
      if (why === 'ending' || B.mode === 'ending' || B.mode === 'ended') {
        const sp = w.beach?.spot;
        if (sp) { w.path = []; w.x = w.tx = sp.x; w.y = w.ty = sp.y; }
      }
    }
    l5.yachtNext = performance.now() + rnd(360, 600) * 1000;
    if (Y.phase !== 'wait' || Y.manual) C.lifeStatus('Party yacht', why, Y.t0);
    l5note(`yacht: ${why}`);
  }
  function stepYacht(Y, t) {
    if (B.mode !== 'beach') { yachtEnd(Y, `gone (${B.mode === 'toClub' ? 'the trip back' : B.mode})`); return; }
    if (Y.phase === 'wait') {
      if (H.pending === 'ending') { yachtEnd(Y, 'not now (the ending was asked for)'); return; }
      // R2: a chatter's lap counts as a pass. Take the next turn on the
      // landing frame, before the background paddler can reclaim the lane.
      if (B.sup?.busy) { Y.padSeen = true; return; }
      if (t < Y.check) return;
      Y.check = t + 1000;
      const out = paddlerOut();
      if (out) Y.padSeen = true;
      // the timer's: right after a paddleboarder's pass (or none there); the panel's: when none is on the water, 90 s at
      // most; both only when no beach show is on or asked for (L5b)
      // (and not while the coconut cart is out: the two would take the camera from each other)
      if (showOn() || l5.cart) { if (t - Y.t0 > (Y.manual ? 200_000 : 240_000)) yachtEnd(Y, `not now (${l5.cart ? 'the coconut cart is out' : 'a show is on'})`); return; }
      const go2 = out === null || (Y.manual ? !out || t - Y.t0 > 90_000 : Y.padSeen && !out);
      if (go2) yachtBoard(Y, t);
      return;
    }
    C.director.next = Math.max(C.director.next, t + 3000);   // no new automatic camera turn from boarding to the riders' return
    const mine = (w) => C.walkers.get(w.key) === w && w.l5ride === Y.id;
    if (Y.phase === 'board') {
      const left = Y.riders.filter((w) => mine(w) && !w.atMark).length;
      if (!left || t - Y.tb > 16_000) yachtOff(Y, t);
      return;
    }
    if (Y.phase === 'off') {
      const ex = Y.dir > 0 ? -70 : 1990;
      for (const w of Y.riders) if (mine(w) && !w.l5off && t > w.l5offAt) { w.l5off = true; walkTo(w, ex, clamp(w.y + rnd(-14, 14), 1960, 2480), 1.5); }
      const gone = Y.riders.every((w) => !mine(w) || (Y.dir > 0 ? w.x < -10 : w.x > 1930));
      if (gone || t - Y.to > 14_000) yachtSail(Y, t);
      return;
    }
    if (Y.phase === 'sail') {
      const e = (t - Y.ts) / 1000, x = Y.x0 + Y.dir * YACHT_V * e, y = YACHT_Y - Math.round(Math.sin((2 * Math.PI * e) / 2.4));
      const row = Y.dir > 0 ? 0 : 1, hf = Math.floor(e * 6) % 4, wf = Math.floor(e * 8) % 6, A = l5.art;
      Y.refl.frame(hf, row); Y.refl.at(x, y);
      Y.wake.frame(wf, row); Y.wake.at(x + Y.dir * -222.3, y - 21.9, null, Y.dir > 0 ? A['yacht-wake'].anchor_stage_px : A['yacht-wake'].mirrored_left_anchor_stage_px);
      Y.hull.frame(hf, row); Y.hull.at(x, y); Y.cover.at(x, y);
      for (const r of Y.riders) {
        const w = r.w;
        if (C.walkers.get(w.key) !== w) continue;
        w.x = w.tx = x + r.spot.feet_stage_px[0]; w.y = w.ty = y + r.spot.feet_stage_px[1] - r.lift; w.path = []; w.pause = 9999; w.atMark = true;
      }
      if (Y.peek && (Y.dir > 0 ? x > 560 : x < 1360)) l5Unpeek(Y);   // well in, riders on deck seen: back to the wide view
      if (t > (Y.waveAt || 0)) {   // ~4 times a second: who waves, whose wash is on its way
        Y.waveAt = t + 250;
        for (const w of C.walkers.values()) {
          const b = w.beach;
          if (!b || b.show || !b.there || w.jan || w.couple || w.l5ride || C.walkers.get(w.key) !== w) continue;
          if (!b.wet && !isWater(w.x, w.y + 120)) continue;
          if (Math.abs(w.x - x) < 350 && w.l5waved !== Y.id && Y.waves < 14) {
            w.l5waved = Y.id; Y.waves++; w.l5wave = t + rnd(1800, 2800); face(w, x - w.x); l5Wrap(w, t);
            if (Y.waves <= 7) setTimeout(() => l5.yacht === Y && C.l5Float(w, Math.random() < 0.7 ? '👋' : '🎉', '#ffe9a8', { emoji: true }), rnd(0, 700));
          }
          if (b.wet && w.l5washed !== Y.id && (Y.dir > 0 ? x - 222 > w.x : x + 222 < w.x)) { w.l5washed = Y.id; w.l5washAt = t + 6000; l5Wrap(w, t); }
        }
      }
      if (Y.dir > 0 ? x > YACHT_X1 : x < YACHT_X0) {
        Y.phase = 'return'; Y.tr = t;
        for (const k of ['refl', 'wake', 'hull', 'cover']) { Y[k].el.remove(); Y[k] = null; }
        for (const r of Y.riders) if (C.walkers.get(r.w.key) === r.w) { r.w.pose = null; r.w.hidden = true; }   // off the stage with it
        const top = P.s.route[P.s.route.length - 3] || P.s.route.at(-1) || [904, 1846];
        if (Y.riders.length) l5Peek(Y, 'party yacht riders back', top[0] + 30, top[1] + 200, 1.7, 40_000);
      }
      return;
    }
    if (Y.phase === 'return') {   // back down the beach access one after another, 2.5 s after it has gone
      const k = Math.floor((t - Y.tr - 2500) / 1400);
      const top = P.s.route[P.s.route.length - 3] || P.s.route.at(-1) || [904, 1846];
      Y.riders.forEach((r, i) => {
        const w = r.w;
        if (i > k || r.back || C.walkers.get(w.key) !== w) return;
        r.back = true; w.hidden = false; w.l5ride = null; w.zy = undefined; w.pose = null; w.path = [];
        [w.x, w.y] = top; w.tx = w.x; w.ty = w.y; w.hold = 0.2;
        releaseFromShow(w);
      });
      if (Y.riders.every((r) => r.back || C.walkers.get(r.w.key) !== r.w)) { Y.phase = 'home'; Y.th = t; }
      return;
    }
    if (Y.phase === 'home') {   // back on the sand: until they are at their spots (15 s at most), still no show
      if (Y.peek && t - Y.th > 5000) l5Unpeek(Y);
      const there = Y.riders.every((r) => C.walkers.get(r.w.key) !== r.w || r.w.beach?.there || !r.w.beach?.spot);
      if (there || t - Y.th > 15_000) yachtEnd(Y, 'finished');
    }
  }
  // ----- the coconut cart -----
  // (L5b, review of the L5 videos) The vendor walks on the cart's west side down and up the gap by the lifeguard tower
  // (east of the cart they were inside the stairs' footprint and popped in front); the cart waits for a chatter standing
  // in its way and asks them to step aside (it had rolled over one); stop B is lower (off the top edge of the wide view,
  // still on clear sand east of the tower) and gets a peek like A; at either stop it moves on once nobody has queued
  // for 20 s; its calls are bubble-size plates with a page-drawn pixel coconut.
  const CART_V = 35, CART_B = [1290, 1975];
  function cartRun(manual) {
    if (!l5.cartOn) return 'off (?cart=0)';
    if (!l5.art?.['coconut-cart']) return 'not ready yet';
    if (B.mode !== 'beach' || H.pending === 'ending') return `only at the beach (now: ${B.mode})`;
    if (l5.cart) return 'already here';
    if (showOn()) return manual ? 'a show is on, it comes after (up to 90 s)' : 'a show is on';
    if (l5.yacht && l5.yacht.phase !== 'wait') return manual ? 'the party yacht is out, it comes after (up to 150 s)' : 'the party yacht is out';
    const A = l5.art['coconut-cart'], S = A.spots_from_notes_l2, t = performance.now();
    // stop B (L5b): the approved spot moved down to CART_B with its queue places, if all of it is clear dry sand
    const sb = S.stop_b, dq = sb.queue.map((q) => [q[0] - sb.cart[0] + CART_B[0], q[1] - sb.cart[1] + CART_B[1]]);
    const stopB = [CART_B, ...dq].every(dryMark) ? { cart: CART_B, queue: dq, hold_s: sb.hold_s } : sb;
    const vendor = C.standIn('flipmyburger', 'FLIPMYBURGER', 'FLIPMYBURGER', '#ff6a5a', S.enter[0]);
    vendor.beach = { show: true, l5: 'vendor' }; vendor.pause = 9999; vendor.atMark = true; vendor.zy = S.enter[0][1];
    const Zc = Math.round(S.enter[0][1] * 8);
    const c = { id: ++l5.seq, manual, t0: t, vendor, A, S, B: stopB, leg: [S.enter[0], S.enter[1], S.gap[0], S.gap[1], S.stop_a.cart], s: 0, lastT: t, stop: null, queue: [], served: 0,
      shadow: l5Sprite(l5.art['coconut-cart-shadow'], 6), body: l5Sprite(A, Zc), wheels: l5Sprite(A, Zc + 1), cover: l5Sprite(A, Zc + 30), parasol: l5Sprite(A, Zc + 31), pin: S.enter[0].slice(), face: 'west', moving: true };
    vendor.pose = (tt) => {
      if ((c.chopUntil || 0) > tt) return { tilt: Math.sin(tt / 65) * 11, bob: Math.abs(Math.sin(tt / 130)) * 3 };   // chop, chop
      return c.moving ? { bob: Math.abs(Math.sin(tt / 170)) * 3, tilt: Math.sin(tt / 340) * 2 } : { bob: Math.abs(Math.sin(tt / 900)) * 1, tilt: Math.sin(tt / 1800) * 2 };
    };
    l5.cart = c;
    C.lifeStatus('Coconut cart', 'playing');
    l5note(`coconut cart: ${manual ? 'panel' : 'timer'}, in by the beach access${stopB.cart === CART_B ? '' : ' (stop B at the L2 spot: the lower one is not clear)'}`);
    return 'coming in by the beach access';
  }
  const legLen = (L) => L.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - L[i][0], p[1] - L[i][1]), 0);
  function legAt(L, s) {
    for (let i = 1; i < L.length; i++) {
      const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
      if (s <= d || i === L.length - 1) { const k = d ? clamp(s / d, 0, 1) : 1; return [[L[i - 1][0] + (L[i][0] - L[i - 1][0]) * k, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k], L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]]; }
      s -= d;
    }
    return [L.at(-1).slice(), 0, 0];
  }
  function cartDraw(c, t) {
    const [x, y] = c.pin, A = c.A, row0 = c.face === 'east' ? 0 : 4, Zc = Math.round(y * 8) + 12, CA = A.clips[row0].anchor_stage_px;   // (48, 82) both facings
    const wf = c.moving ? Math.floor((t / 1000) * 16) % 4 : 0, pf = Math.floor((t / 1000) * 4) % 4;
    c.shadow.frame(0, c.face === 'east' ? 0 : 1); c.shadow.at(x, y);
    c.body.frame(0, row0); c.body.at(x, y, Zc, CA);
    c.wheels.frame(wf, row0 + 1); c.wheels.at(x, y, Zc + 1, CA);
    c.cover.frame(0, row0 + 2); c.cover.at(x, y, Zc + 124, CA);
    c.parasol.frame(pf, row0 + 3); c.parasol.at(x, y, Zc + 125, CA);
    // the vendor stands at the handle end; when the cart turns round they walk round its front to the other end (1.4 s)
    const v = c.vendor, tgt = A.vendor[c.face].feet_stage_px;
    if (c.voTo !== c.face) { c.voFrom = c.vo ? c.vo.slice() : tgt.slice(); c.voTo = c.face; c.voAt = t; }
    const k = smoother((t - c.voAt) / 1400), f = [lerp(c.voFrom[0], tgt[0], k), lerp(c.voFrom[1], tgt[1], k) + Math.sin(Math.PI * k) * 20];
    c.vo = f;
    v.x = v.tx = x + f[0]; v.y = v.ty = y + f[1]; v.zy = y + 15 + Math.sin(Math.PI * k) * 24; v.path = []; v.pause = 9999; v.atMark = true;
    const look = k < 1 ? Math.sign(tgt[0] - c.voFrom[0]) || 1 : c.face === 'east' ? -1 : 1;
    if (v.l5look !== look && v.emote?.name) { v.l5look = look; face(v, look); }
  }
  // the spots under the parked cart (and its queue's places) are taken while it stands; (L5c, re-review: a janny stood
  // right behind the cart at B and bystanders in front of it hid the serve) the keep-clear area is now the cart, the
  // vendor and the sand right behind and in front of them (x -115..+120, y -95..+70 from its ground point); anyone on a
  // spot there (jannies' rake spots included) moves to another one; the queue's own places stay for the queue
  const cartHit = (c, px, py) => { const [x, y] = c.pin; return (px - x > -115 && px - x < 120 && py - y > -95 && py - y < 70) || cartSlots(c).some((s) => Math.hypot(px - s[0], (py - s[1]) * 1.4) < 28); };
  function cartBlock(c, on) {
    l5.blocked.clear();
    if (!on) return;
    const hit = (px, py) => cartHit(c, px, py);
    for (const s of P.s.spots) if (hit(s.x, s.y)) l5.blocked.add(String(s.i));
    P.s.overflow.forEach((p, k) => { if (hit(p[0], p[1])) l5.blocked.add(`overflow-${k + 1}`); });
    cartClear(c);
  }
  function cartClear(c) {   // anyone whose spot is in the keep-clear area (any kind of spot) moves to another one
    for (const w of C.walkers.values()) {
      const b = w.beach;
      if (!b || b.show || !b.spot || b.l3 || b.l3jan || w.l5coco || C.walkers.get(w.key) !== w || !cartHit(c, b.spot.x, b.spot.y)) continue;
      const key = b.spot.key;
      release(key, w);
      setOff(w, (w.jan && rakeSpot(w)) || pickSpot(w, key), 1);
    }
  }
  function cartLeg(c, L, t) { c.leg = L; c.s = 0; c.lastT = t; c.stop = null; c.moving = true; cartBlock(c, false); }
  // (L5b) someone standing where the cart is about to roll (its body, 40 px on): it waits; after 1.2 s they are asked to
  // step aside (a spot elsewhere); a show's chatter is waited for
  function cartBlocker(c, s) {
    const pts = [0, 14, 28, 42].map((d) => legAt(c.leg, s + d)[0]);
    for (const w of C.walkers.values()) {
      if (w === c.vendor || w.l5ride || w.hidden || C.walkers.get(w.key) !== w || !w.beach) continue;
      if (!(w.pause > 0 || w.atMark || w.beach.there)) continue;   // walking past: they go on by
      if (pts.some((p) => Math.abs(w.x - p[0]) < 56 && w.y - p[1] > -36 && w.y - p[1] < 18)) return w;
    }
    return null;
  }
  function cartAside(c, w, t) {
    if (w.l5asideAt && t - w.l5asideAt < 4000) return;
    w.l5asideAt = t;
    const b = w.beach;
    if (b.show || !b.spot) return;
    const key = b.spot.key;
    release(key, w);
    l5.blocked.add(key);   // (not straight back onto it while the cart passes)
    setOff(w, (w.jan && rakeSpot(w)) || pickSpot(w, key), 1.2);
    l5.blocked.delete(key);
    l5note(`coconut cart: ${w.nick} steps aside`);
  }
  function cartStop(c, which, t) {
    c.stop = which; c.moving = false; c.face = 'east'; c.stopAt = t; c.lastAct = t; c.callUntil = t + 30_000; c.fillAt = t + 20_000; c.servedHere = 0; c.showSeen = false;
    cartBlock(c, true);
    C.l5Float(c.vendor, '{coco}', '#9dff7a');   // (no words over the shows in 3D: owner, 12 Dec 2026)
    const d = C.director;
    l5Peek(c, 'coconut cart', c.pin[0] + 10, c.pin[1] - 42, clamp(d.zoom * 0.72, 1.6, 2.4), 10_000);
    l5note(`coconut cart: stop ${which} (${Math.round(c.pin[0])}, ${Math.round(c.pin[1])}): COCO FRÍO!`);
  }
  const cartSlots = (c) => (c.stop === 'A' ? c.S.stop_a.queue : c.B.queue);
  const cartFree = (w) => l5Free(w) && ['open', 'towel'].includes(w.beach.spot?.kind) && !w.beach.wet;
  function cartJoin(c, w, why) {
    if (c.queue.length >= 3 || c.queue.includes(w)) return false;
    holdForShow(w);
    w.l5coco = c.id;
    c.queue.push(w);
    c.lastAct = performance.now();
    stageWalk(w, cartSlots(c)[c.queue.length - 1], 1.2);
    l5note(`coconut cart: ${w.nick} queues (${why})`);
    return true;
  }
  function cartLeave(c, w) {
    if (C.walkers.get(w.key) !== w || w.l5coco !== c.id) return;
    w.l5coco = null;
    if (B.mode === 'beach') releaseFromShow(w);
  }
  function cartEnd(c, why) {
    l5.cart = null;
    l5Unpeek(c);
    for (const w of c.queue) cartLeave(c, w);
    c.queue = [];
    cartBlock(c, false);
    for (const k of ['shadow', 'body', 'wheels', 'cover', 'parasol']) c[k].el.remove();
    if (C.walkers.get(c.vendor.key) === c.vendor) remove(c.vendor);
    l5.cartNext = performance.now() + rnd(480, 720) * 1000;
    C.lifeStatus('Coconut cart', why, c.t0);
    l5note(`coconut cart: ${why} (${c.servedAll || 0} coconuts)`);
  }
  function stepCart(c, t) {
    if (B.mode !== 'beach') { cartEnd(c, `gone (${B.mode === 'toClub' ? 'the trip back' : B.mode})`); return; }
    if (C.walkers.get(c.vendor.key) !== c.vendor) { cartEnd(c, 'the vendor was removed'); return; }
    c.queue = c.queue.filter((w) => C.walkers.get(w.key) === w && w.l5coco === c.id && w.beach?.show);
    if (c.serving && c.serving.w !== c.queue[0]) {
      c.serving = null;
      c.queue.forEach((w, i) => stageWalk(w, cartSlots(c)[i], 1));
    }
    const S = c.S;
    if (!c.stop) {   // rolling along the leg (waiting for anyone standing in its way)
      const dt = clamp((t - c.lastT) / 1000, 0, 0.1); c.lastT = t;
      const bl = cartBlocker(c, c.s);
      if (bl) { if (!c.waitAt) c.waitAt = t; c.moving = false; if (t - c.waitAt > 1200) cartAside(c, bl, t); if (t - c.waitAt > 9000) { c.waitAt = 0; c.s += dt * CART_V; } }
      else { c.waitAt = 0; c.moving = true; c.s += dt * CART_V; }
      const [p, dx, dy] = legAt(c.leg, c.s);
      c.pin = p;
      // the gap by the lifeguard tower (and the way in down the access): the vendor walks on the west side, clear of
      // the stairs; elsewhere: rolling east = handle west, rolling west = handle east
      if (p[0] < 990 && p[1] < 2135 && Math.abs(dy) >= Math.abs(dx)) c.face = 'west';
      else if (Math.abs(dx) > Math.abs(dy)) c.face = dx > 0 ? 'west' : 'east';
      if (c.s >= legLen(c.leg)) {
        const end = c.leg.at(-1);
        if (end === S.stop_a.cart) cartStop(c, 'A', t);
        else if (end === c.B.cart) cartStop(c, 'B', t);
        else { cartDraw(c, t); cartEnd(c, 'finished'); return; }
      }
      cartDraw(c, t);
      return;
    }
    // parked: shows, the party and limbo come first
    const run = C.events.running;
    if (run && !c.showSeen) { c.showSeen = true; for (const w of c.queue) cartLeave(c, w); c.queue = []; c.serving = null; c.callUntil = 0; l5note(`coconut cart: a show (${run.kind}) started, the queue goes`); }
    if (c.peek && t - c.stopAt > 10_000) l5Unpeek(c);
    if (t > (c.clearAt || 0)) { c.clearAt = t + 1000; cartClear(c); }   // (L5c) and anyone who has picked a spot there since
    const hold = c.stop === 'A' ? S.stop_a.hold_s : c.B.hold_s;
    let leave = t - c.stopAt > hold * 1000 && !c.serving;
    // (L5b) nobody has queued for 20 s (after the call and the fill): on to the next stop
    if (!leave && !c.serving && !c.queue.length && !c.fillAt && t - c.lastAct > 20_000) { leave = true; c.why = 'nobody queued for 20 s, moves on'; }
    if (c.stop === 'A' && (H.partyMarks || H.limboLane)) { leave = true; c.why = 'packs up for the party / limbo'; }
    if (c.stop === 'B' && run && (run.kind === 'fight' || run.kind === 'quickdraw')) { leave = true; c.why = 'off east before the duel'; }
    if (leave) {
      if (c.serving) { cartLeave(c, c.serving.w); c.serving = null; }
      for (const w of c.queue) cartLeave(c, w);
      c.queue = [];
      if (c.why) l5note(`coconut cart: ${c.why}`);
      c.why = '';
      l5Unpeek(c);
      if (c.stop === 'A') cartLeg(c, [S.stop_a.cart, S.gap[1], S.gap[0], [c.B.cart[0] - 100, S.gap[0][1]], c.B.cart], t);   // (a duel at B: it moves straight on from there)
      else cartLeg(c, [c.pin.slice(), [1990, c.pin[1]]], t);
      cartDraw(c, t);
      return;
    }
    // nobody came after the call: the two nearest idle ones on open sand
    if (t > c.fillAt && c.fillAt && !c.queue.length && !c.servedHere && !run) {
      c.fillAt = 0;
      const near = [...C.walkers.values()].filter((w) => cartFree(w) && w.beach.spot.kind === 'open').sort((a, b) => Math.hypot(a.x - c.pin[0], a.y - c.pin[1]) - Math.hypot(b.x - c.pin[0], b.y - c.pin[1])).slice(0, 2);
      for (const w of near) cartJoin(c, w, 'nearest idle');
    } else if (c.fillAt && (c.queue.length || c.servedHere)) c.fillAt = 0;
    // the front of the queue: chop, hand over, step away (~4 s each); the others move up
    const front = c.queue[0];
    if (!c.serving && front?.atMark && Math.hypot(front.x - cartSlots(c)[0][0], front.y - cartSlots(c)[0][1]) < 6) {
      c.serving = { w: front, t0: t }; c.chopUntil = t + 1600;
      face(front, c.vendor.x - front.x);
    }
    if (c.serving) {
      const sv = c.serving, e = t - sv.t0;
      if (!sv.handed && e > 2000) { sv.handed = true; C.l5Float(sv.w, '{coco}', '#9dff7a'); sv.w.cheerUntil = t + 600; }
      if (e > 4000) {
        c.serving = null; c.servedHere++; c.servedAll = (c.servedAll || 0) + 1; c.lastAct = t;
        c.queue.shift(); cartLeave(c, sv.w);
        c.queue.forEach((w, i) => stageWalk(w, cartSlots(c)[i], 1));
      }
    }
    for (const w of c.queue) if (w.atMark && w.l5faced !== c.stopAt) { w.l5faced = c.stopAt; face(w, c.vendor.x - w.x); }
    cartDraw(c, t);
  }
  // a chat line (index.html onChat): someone at the beach chatting within 30 s of the call queues
  function cartChat(w) {
    const c = l5.cart;
    if (!c || C.events.running || !c.stop || performance.now() > c.callUntil || c.queue.length >= 3 || !cartFree(w)) return;
    if (Math.hypot(w.x - c.pin[0], w.y - c.pin[1]) > 1000) return;
    cartJoin(c, w, 'chatted after the call');
  }
  function l5Stop(why) {
    if (l5.yacht) yachtEnd(l5.yacht, why);
    if (l5.cart) cartEnd(l5.cart, why);
  }
  function stepL5(t) {
    if (B.mode === 'beach' && !l5.landed) {   // landed: the first yacht in 90-180 s, the first cart in 3-5 min
      l5.landed = true; l5.yachtNext = t + rnd(90, 180) * 1000; l5.cartNext = t + rnd(180, 300) * 1000;
    } else if (B.mode === 'club' || B.mode === 'toClub') l5.landed = false;
    if (l5.yacht) stepYacht(l5.yacht, t);
    if (l5.cart) stepCart(l5.cart, t);
    if (B.mode !== 'beach' || !l5.art || t < (l5.tryAt || 0)) return;
    l5.tryAt = t + 1000;
    if (l5.yachtOn && !l5.yacht && t > l5.yachtNext) { yachtRun(false); if (!l5.yacht) l5.yachtNext = t + 15_000; }
    if (l5.cartOn && !l5.cart && t > l5.cartNext) { cartRun(false); if (!l5.cart) l5.cartNext = t + 15_000; }
    const W = l5.cartWant;   // the panel asked during a show: up to 90 s
    if (W && !l5.cart) { const r = cartRun(true); if (l5.cart || t - W.at > 150_000 || !/comes after/.test(r)) { l5.cartWant = null; if (!l5.cart) l5note(`coconut cart (panel): ${r}`); } }
  }
  function request(kind) {
    const name = kind === 'yacht' ? 'Party yacht' : 'Coconut cart';
    if (B.mode !== 'beach') return name + ': only at the beach (now: ' + B.mode + ')';
    const reason = kind === 'yacht' ? yachtRun(true) : cartRun(true);
    if (kind === 'cart' && /comes after/.test(reason)) l5.cartWant = { at: performance.now() };
    l5note(name + ': ' + reason);
    return name + ': ' + reason;
  }
  function interrupt(why, reset) {
    if (!reset) return;   // Q5B: keep active and queued picks through camera and show commands.
    sand.clear(why); // L2
    l5.cartWant = null;
    l5Stop(why);
    l5.landed = false;
    if (l3.ball?.on) l3BallStop(performance.now(), false);
    if (l3.ball) {
      l3.ball.el.remove(); l3.ball.sh?.remove(); l3.ball = null;
    }
    l3.splash?.remove();
    for (const c of [...l3.talks]) l3EndTalk(c, performance.now());
    for (const c of [...l3.rakes]) l3EndRake(c);
  }
  l5Load();
  B.l5 = {
    request, interrupt,
    spill: recent => l5.cart || l5.yacht || showOn() ? 'a show is on' : sand.start(recent), // L2
    chat: cartChat, busy: () => (l5.yacht && l5.yacht.phase !== 'wait' ? 'party yacht' : ''), now: () => [l5.yacht && l5.yacht.phase !== 'wait' ? 'Party yacht' : '', l5.cart ? 'Coconut cart' : ''].filter(Boolean),
    yacht: (dir) => yachtRun(true, dir), cart: () => cartRun(true),   // (test hooks; dir 1 / -1 picks the direction)
    state: () => ({ yacht: l5.yacht ? { phase: l5.yacht.phase, dir: l5.yacht.dir, x: l5.yacht.ts ? Math.round(l5.yacht.x0 + l5.yacht.dir * YACHT_V * (performance.now() - l5.yacht.ts) / 1000) : null, riders: (l5.yacht.riders || []).map((r) => (r.w || r).nick), paddler: paddlerOut() } : null,
      yachtInS: Math.max(0, Math.round((l5.yachtNext - performance.now()) / 1000)), cart: l5.cart ? { stop: l5.cart.stop, pin: l5.cart.pin.map(Math.round), queue: l5.cart.queue.map((w) => w.nick), served: l5.cart.servedAll || 0 } : null,
      cartInS: Math.max(0, Math.round((l5.cartNext - performance.now()) / 1000)), landed: l5.landed, log: l5.log.slice(-12) }),
  };
  return {
    blocked: (key) => l5.blocked.has(key),
    held: (b) => b.l3 || b.l3jan || (l3.talks.length && b.until === Infinity),
    step(t) {
      sand.step(t); // L2
      if (l3.talks.length || l3.rakes.length) stepL3Calls(t);
      stepL3Ball(t);
      if (l5.yacht || l5.cart || B.mode === 'beach' || l5.landed) stepL5(t);
    },
  };
}
