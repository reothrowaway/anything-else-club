// OPUS-Q1 (11 Dec 2026, owner): Quickdraw becomes a chat vote in the live 3D club (storyboard v4,
// drafts/qd/storyboard-v4.png). When the show starts the floor clears, the lights go down, two spotlights come up over
// fixed marks beside the medallion, a neon scoreboard counts every PARDNER / YEEHAW typed in DGG and Kick chat for 30 s
// (+5 s grace for the stream delay), and the winner gets a live 3D camera move. 31 Dec 2026 (owner: "it only has the 3d effect in
// the club not in the beach, but make it also better overall"): the beach has all of it too (the sand cleared with a ring of
// spectators, dusk, the spotlights, the move with a sunset sky: 3d-dusk.js); every vote throws a snowball or fires a shot; the lead
// changing is called out; and the move is built new: down to the two, a close-up of each face, DRAW!, a ride behind the snowball
// or the bullet in slow motion, the loser blown away, the winner's hero shot with name and votes, back up to the page camera.
//
// Hooks (small, marked OPUS-Q1): 3d-test.js makes this module (makeQuickdraw), asks it for the camera each frame
// (camera()) and lets it draw its light pass and overlay after the final pass (post()); 3d-crowd.js hands it the
// crowd's own tools (attach(), which returns the show), sends it every chat line (vote()) and asks it before a walker is
// sent somewhere (redirect()).
// Address options: qdtest=1 (TEST VOTES: a believable stream of votes, labelled on the board; never on stream),
// qdlean=p|y (which side the test votes favour), qdholiday=1|0 (force the snowball version on or off; by default
// 1 Dec - 6 Jan), qdmove=0 (no 3D move: the vote ends with today's finish in the club too).
//
// The first part (the camera move) is plain maths with no three.js or page, so drafts/q1/camcheck.mjs can check it per
// frame in node.

const D2R = Math.PI / 180;
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => { const x = clamp01((v - a) / (b - a)); return x * x * (3 - 2 * x); };

// the move's clock, in seconds from the lock (the end of the 30 s window). FACES: the two close-ups; BRANCH: the winner is known;
// SHOT: the snowball or bullet leaves the hand; BANG: it lands; HERO: the winner's orbit; RISE: back to the page camera
export const MOVE = { D0: 600, GRACE: 5, FACES: 3.5, BRANCH: 5.2, DRAW: 5.75, SHOT: 6.6, BANG: 8.1, HERO: 10, TITLE: 10.4, RISE: 13.2, LIGHTS_UP: [13.4, 15.5], END: 15.9 };

// the perspective view that matches the orthographic page camera's framing (fr: the director's crop, centre x, y in
// stage px and zoom z), focused on the plane through height yF: there the two are the same size, pixel for pixel
// pc: { pos, right, up, fwd, halfW, halfH, zoom } (the page camera at zoom 1, without the director's crop)
export function pageView(pc, fr, yF) {
  const z = fr.z * (pc.zoom || 1);
  const dx = ((fr.x - 960) / 1920) * (2 * pc.halfW / (pc.zoom || 1)), dy = ((540 - fr.y) / 1080) * (2 * pc.halfH / (pc.zoom || 1));
  const o = add(add(pc.pos, mul(pc.right, dx)), mul(pc.up, dy));
  const t = (yF - o[1]) / pc.fwd[1];
  return { F: add(o, mul(pc.fwd, t)), yaw: Math.atan2(pc.fwd[0], -pc.fwd[2]), pitch: Math.asin(-pc.fwd[1]), fh: 2 * pc.halfH / z };
}
// a key: the camera looks from P at T with a vertical field of view (deg) and a roll (deg). Stored as the rig's channels:
// the target, the view's yaw and pitch, the log of the distance and of the framed height at the target (so a dolly zoom
// is one straight line), and the roll
export function keyPT(t, P, T, fov, roll = 0, stop = false) {
  const d = sub(T, P), dist = len(d), dir = mul(d, 1 / dist);
  return { t, T, yaw: Math.atan2(dir[0], -dir[2]), pitch: Math.asin(-dir[1]), ld: Math.log(dist), lf: Math.log(2 * dist * Math.tan(fov * D2R / 2)), roll: roll * D2R, stop };
}
export function keyView(t, v, dist, stop = true) {
  return { t, T: v.F, yaw: v.yaw, pitch: v.pitch, ld: Math.log(dist), lf: Math.log(v.fh), roll: 0, stop };
}
export function keyAim(t, T, yawDeg, pitchDeg, dist, fh, roll = 0, stop = false) {
  return { t, T, yaw: yawDeg * D2R, pitch: pitchDeg * D2R, ld: Math.log(dist), lf: Math.log(fh), roll: roll * D2R, stop };
}
// ---------- the shots (31 Dec 2026, built new; cuts between them, one smooth curve inside each) ----------
// g: { P, Y: each { at (feet), off, mid, vh (the visible face: sideways along the cutout, the middle's height, its height, m), top
//      (the whole figure's height, chair included), seat }, C (between them), toward (level, to the page camera), sea (+1 the club: the
//      two are seen from the page's side, the stage behind them; -1 the beach: from the club's side, the sun behind them),
//      handin, handout (pageView results) }
const UP = [0, 1, 0];
const other = (k) => (k === 'P' ? 'Y' : 'P');
const flat = (g, from, to) => norm(sub([g[to].at[0], 0, g[to].at[2]], [g[from].at[0], 0, g[from].at[2]]));
// a duelist's cutout stands in the room: a = the way its face points, degrees from its opponent round to the page camera
export const STANCE = 52;
export function cardAxis(g, k, a) { return mul(sub(mul(flat(g, k, other(k)), Math.sin(a * D2R)), mul(g.toward, Math.cos(a * D2R))), k === 'P' ? 1 : -1); }
export const V3 = { add, sub, mul, dot, len, UP, lerp, smooth, clamp01 };
export const faceAt = (g, k, a = STANCE) => add(add(g[k].at, mul(cardAxis(g, k, a), g[k].off)), mul(UP, g[k].mid));
// which way the two cutouts point at e: they turn only at a cut, except the winner, who comes half round with the hero shot
export function cardAngles(e, winner) {
  const out = { P: STANCE, Y: STANCE };
  if (!winner || e < MOVE.BRANCH) return out;
  if (e < MOVE.BANG) { out[winner] = 126; out[other(winner)] = 26; }
  else out[other(winner)] = 90;   // (blown straight back)
  if (e >= MOVE.HERO) out[winner] = lerp(-16, STANCE, smooth(MOVE.HERO, MOVE.RISE, e));
  return out;
}
// the snowball's or bullet's way: off fast, slow motion in the middle, then it strikes
const flight = mono([0, 0.2, 0.95, MOVE.BANG - MOVE.SHOT], [0, 0.27, 0.6, 1]);
export function ballAt(g, winner, e) {
  const l = other(winner), W = g[winner], to = flat(g, winner, l), k = e <= MOVE.SHOT ? 0 : flight(Math.min(e, MOVE.BANG) - MOVE.SHOT);
  const a = add(add(W.at, mul(to, 0.75)), mul(UP, W.mid - 0.12 * W.vh)), b = add(faceAt(g, l, 26), mul(to, -0.2));
  return add(add(a, mul(sub(b, a), k)), mul(UP, 0.32 * Math.sin(Math.PI * k)));
}
// the loser, blown off the feet: how far back (m) and how high at e
export function flungAt(e) { const k = clamp01((e - MOVE.BANG) / 1.0); return [2.3 * (1 - (1 - k) ** 2), 0.95 * Math.sin(Math.PI * k)]; }
// a close-up of one of the two, straight at the face, drifting a little
export function faceShot(g, k, t0, t1, big = 1.36) {
  const F = faceAt(g, k), to = flat(g, k, other(k)), a = (STANCE - 9) * D2R, dir = add(mul(to, Math.cos(a)), mul(g.toward, Math.sin(a))), f = (h) => 2 * Math.atan(h / 2 / 3.1) / D2R, h = Math.max(g[k].vh, (g[k].vw || 0) * 0.62);
  const at = (x) => add(add(F, mul(dir, 3.1)), mul(cross(UP, dir), x));
  return { t0, t1, rig: makeRig([keyPT(t0, at(-0.10), add(F, mul(UP, 0.09 * h)), f(h * big)), keyPT(t1, at(0.10), add(F, mul(UP, 0.07 * h)), f(h * (big - 0.16)))]) };
}
export function sharedShots(g) {
  const s = g.sea, u = flat(g, 'P', 'Y'), mid = add(g.C, mul(UP, 0.95)), gap = len(sub(g.Y.at, g.P.at));
  const fh = (gap + 3.6) * 9 / 16;   // (both whole figures in the width)
  // the club: one swoop down to the floor in front of the two, the stage behind them. The beach: a push toward them, then from the other
  // side, sinking to the sand with the sun behind them (a cut: on the way round the flat cutouts would stand edge on)
  const open = s > 0
    ? [[0, MOVE.FACES, [keyView(0, g.handin, MOVE.D0, false), keyAim(1.1, add(mid, mul(u, 0.4)), 26, 24, 16, fh * 1.05), keyAim(2.3, mid, 12, 3, 8.2, fh), keyAim(MOVE.FACES, mid, -3, -1.2, 7.4, fh * 0.95)]]]
    : [[0, 1.15, [keyView(0, g.handin, MOVE.D0, false), keyAim(1.15, mid, -16, 24, 14, fh * 0.9)]],
      [1.15, MOVE.FACES, [keyAim(1.15, add(mid, add(mul(UP, 0.7), mul(u, 1.1))), -171, 15, 9.6, fh * 1.1), keyAim(2.4, add(mid, mul(u, 0.2)), -178, 2, 8.4, fh), keyAim(MOVE.FACES, mid, -184, -1.8, 7.6, fh * 0.94)]]];
  const half = (MOVE.FACES + MOVE.BRANCH) / 2;
  return [...open.map(([t0, t1, k]) => ({ t0, t1, rig: makeRig(unwrap(k)) })), faceShot(g, 'P', MOVE.FACES, half), faceShot(g, 'Y', half, MOVE.BRANCH)];
}
export function branchShots(g, winner) {
  const l = other(winner), W = g[winner], L = g[l], to = flat(g, winner, l), tw = g.toward, B = (e) => ballAt(g, winner, e);
  const at = (base, a, b, c) => add(add(add(base, mul(to, a)), mul(tw, b)), mul(UP, c));
  // DRAW! over the winner's shoulder at the loser, then behind the ball all the way: the keys are relative to the ball
  const rel = (t, P, T, fov, roll) => { const b = B(t); return keyPT(t, sub(P, b), sub(T, b), fov, roll); };
  const LF = faceAt(g, l, 26), WF = faceAt(g, winner, 126), b2 = B(7.0), b3 = B(7.5), b4 = B(MOVE.BANG), z = winner === 'P' ? 1 : -1;
  const ride = [
    rel(MOVE.BRANCH, at(WF, -3.4, 1.75, 0.45), at(LF, -1.4, 0.1, 0.1), 42, 0),
    rel(MOVE.SHOT, at(WF, -2.7, 1.8, 0.32), at(LF, -1.0, 0.05, 0.05), 42, 0),
    rel(7.0, at(b2, -1.7, 1.45, 0.24), at(b2, 1.5, -0.1, 0), 50, 5 * z),
    rel(7.5, at(b3, -1.25, 1.3, 0.08), at(b3, 0.8, -0.12, 0), 48, 9 * z),
    rel(MOVE.BANG, at(b4, -1.9, 0.6, 0.18), at(b4, 1.0, 0, 0), 46, 0)];
  // the hit, from the side: the loser flies back, the camera goes along
  const sY = g.sea > 0 ? 0 : 180, LB = add(L.at, mul(UP, L.seat ? 1.05 : 0.8)), hz = L.seat ? 1.3 : 1;
  const hit = [
    keyAim(MOVE.BANG, at(LB, 0.5, 0, L.seat ? 0.75 : 0.35), sY + 14 * z * g.sea, 1, 5.0, 3.6 * hz, 7 * z * g.sea), keyAim(8.55, at(LB, 1.4, 0, L.seat ? 0.6 : 0.4), sY + 8 * z * g.sea, 2, 5.0, 3.8 * hz, 3 * z * g.sea),
    keyAim(9.15, at(L.at, 2.2, 0, 0.8), sY, 5, 4.8, 3.4), keyAim(MOVE.HERO, at(L.at, 2.3, 0, 0.7), sY - 6 * z * g.sea, 6, 4.4, 2.9)];
  // the winner: low, from the loser's side, half round to the page's side, then up and out to the page camera
  const R = 3.9, fh = Math.max(2.6, (W.top + 0.2) / 0.62), c = at(add(W.at, mul(cardAxis(g, winner, 20), W.off)), 0, 0, 0.28 * fh);   // (the figure from a fifth to three quarters down the picture, the title below)
  const orb = (t, a, h, k, roll) => keyPT(t, add(add(add(c, mul(to, R * Math.cos(a * D2R))), mul(tw, R * Math.sin(a * D2R))), mul(UP, h - c[1] + W.at[1])), c, 2 * Math.atan(fh * k / 2 / R) / D2R, roll);
  const land = g.handout.F, mix = (k) => add(mul(c, 1 - k), mul(land, k));
  const hero = [orb(MOVE.HERO, -54, 0.45, 1.12, 7 * z), orb(10.8, -42, 0.5, 1.0, 4 * z), orb(12.2, 26, 0.85, 1.0, 0), orb(MOVE.RISE, 72, 1.3, 1.08, 0),
    keyAim(14.4, mix(0.45), 3 * z, 25, 17, lerp(fh, g.handout.fh, 0.35)), keyView(MOVE.END, g.handout, MOVE.D0)];
  return [{ t0: MOVE.BRANCH, t1: MOVE.BANG, rig: makeRig(unwrap(ride)), base: B }, { t0: MOVE.BANG, t1: MOVE.HERO, rig: makeRig(unwrap(hit)) }, { t0: MOVE.HERO, t1: MOVE.END, rig: makeRig(unwrap(hero)) }];
}
export function buildMove(g, winner) { return winner ? sharedShots(g).concat(branchShots(g, winner)) : sharedShots(g); }
export function sampleMove(shots, e) {
  const i = Math.max(0, shots.findIndex((x) => e < x.t1)), x = e >= shots.at(-1).t1 ? shots.at(-1) : shots[i], r = sampleRig(x.rig, e);
  if (x.base) { const b = x.base(e); r.pos = add(r.pos, b); r.T = add(r.T, b); }
  r.shot = shots.indexOf(x);
  return r;
}
// the yaw unwrapped (each key within half a turn of the one before)
export function unwrap(keys) {
  for (let i = 1; i < keys.length; i++) {
    let y = keys[i].yaw;
    while (y - keys[i - 1].yaw > Math.PI) y -= 2 * Math.PI;
    while (y - keys[i - 1].yaw < -Math.PI) y += 2 * Math.PI;
    keys[i] = { ...keys[i], yaw: y };
  }
  return keys;
}
// one value through points in time, smooth and never past a point (as makeRig's channels)
function mono(ts, ys) {
  const n = ts.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (ts[i + 1] - ts[i]);
  for (let i = 0; i < n; i++) m[i] = i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  return (t) => { let i = 0; while (i < n - 2 && t > ts[i + 1]) i++; const h = ts[i + 1] - ts[i], x = clamp01((t - ts[i]) / h), x2 = x * x, x3 = x2 * x;
    return (2 * x3 - 3 * x2 + 1) * ys[i] + (x3 - 2 * x2 + x) * h * m[i] + (3 * x2 - 2 * x3) * ys[i + 1] + (x3 - x2) * h * m[i + 1]; };
}
// monotone cubic Hermite (Fritsch-Butland) per channel: smooth (C1) and no overshoot, so a key is never passed and come
// back to; stop keys have zero speed
const CH = [(k) => k.T[0], (k) => k.T[1], (k) => k.T[2], (k) => k.yaw, (k) => k.pitch, (k) => k.ld, (k) => k.lf, (k) => k.roll];
export function makeRig(keys) {
  const ts = keys.map((k) => k.t), n = keys.length;
  const ch = CH.map((f) => {
    const ys = keys.map(f), d = [], m = new Array(n);
    for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (ts[i + 1] - ts[i]);
    for (let i = 0; i < n; i++) {
      if (keys[i].stop || n < 2) { m[i] = 0; continue; }
      if (i === 0) m[i] = d[0]; else if (i === n - 1) m[i] = d[n - 2];
      else if (d[i - 1] * d[i] <= 0) m[i] = 0;
      else { const h0 = ts[i] - ts[i - 1], h1 = ts[i + 1] - ts[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
    }
    return { ys, m };
  });
  return { keys, ts, ch, end: ts[n - 1] };
}
export function sampleRig(rig, t) {
  const { ts } = rig, n = ts.length;
  t = Math.max(ts[0], Math.min(ts[n - 1], t));
  let i = 0; while (i < n - 2 && t > ts[i + 1]) i++;
  const h = ts[i + 1] - ts[i] || 1, x = (t - ts[i]) / h, x2 = x * x, x3 = x2 * x;
  const h00 = 2 * x3 - 3 * x2 + 1, h10 = x3 - 2 * x2 + x, h01 = -2 * x3 + 3 * x2, h11 = x3 - x2;
  const v = rig.ch.map(({ ys, m }) => (n < 2 ? ys[0] : h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1]));
  const [tx, ty, tz, yaw, pitch, ld, lf, roll] = v, dist = Math.exp(ld), fh = Math.exp(lf);
  const dir = [Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
  const T = [tx, ty, tz];
  return { T, pos: sub(T, mul(dir, dist)), dir, dist, fov: 2 * Math.atan(fh / 2 / dist) / D2R, roll, fh };
}
// the BANG's hard shake (added on top of the move; reported apart from it by the camera check): metres and radians
export function shake(t, k = 1) {   // (k: the shots' scale, H / 1.9: the camera stands that much closer)
  const e = t - MOVE.BANG;
  if (e < 0 || e > 0.9) return null;
  const a = 1.6 * Math.exp(-e * 4.5) * (e < 0.03 ? e / 0.03 : 1);
  // (Q1 fix round 1: about 7 Hz, slow enough for 30 fps; at 13 Hz it aliased into single-frame spikes)
  return { d: [Math.sin(e * 47) * 0.05 * a * k, Math.sin(e * 39 + 1.3) * 0.04 * a * k, Math.sin(e * 43 + 2.1) * 0.03 * a * k], roll: Math.sin(e * 33 + 0.4) * 2.5 * D2R * a };
}
export const isHoliday = (d = new Date(), force = null) => (force === '1' ? true : force === '0' ? false : (d.getMonth() === 11) || (d.getMonth() === 0 && d.getDate() <= 6));

// ---------- the vote ----------
const VOTE_RE = /(^|[^A-Za-z0-9_])(pardner|yeehaw)(?![A-Za-z0-9_])/gi;
// every PARDNER / YEEHAW in a message: DGG's emote tokens (and the names typed as text), Kick's typed word in any case and
// its emote tokens of that name. quiet: the message is nothing but votes (no speech bubble during the event)
export function countVotes(src, tokens, text) {
  let p = 0, y = 0, other = false;
  for (const tok of tokens || []) {
    if (tok.t === 'emote' || tok.t === 'img') {
      const n = String(tok.name || '').toUpperCase().split(':')[0];
      if (n === 'PARDNER') p++; else if (n === 'YEEHAW') y++; else other = true;
    } else {
      const v = String(tok.v ?? '');
      let rest = v;
      for (const m of v.matchAll(VOTE_RE)) {
        const w = m[2];
        if (src === 'd' && w !== w.toUpperCase()) continue;   // (DGG: the emote's own name)
        if (w.toUpperCase() === 'PARDNER') p++; else y++;
        rest = rest.replace(w, ' ');
      }
      if (/[^\s.,!?~'"*\-]/.test(rest)) other = true;
    }
  }
  if (!tokens?.length && text) return countVotes(src, [{ t: 'text', v: text }]);
  return { p, y, quiet: (p + y) > 0 && !other };
}

// ---------- the page side ----------
const RESTING = new URLSearchParams(location.search).get('lean') !== '0';   // P6: ?lean=0 = as before
export function makeQuickdraw(X) {
  const { THREE, q } = X;
  const SB = () => globalThis.SB;
  const TEST = q.get('qdtest') === '1', LEAN = ({ p: 'P', y: 'Y' })[String(q.get('qdlean') || '').toLowerCase()] || null;
  const HOLIDAY = isHoliday(new Date(), q.get('qdholiday'));
  const MOVE_ON = q.get('qdmove') !== '0';
  const VOTE_S = Number(q.get('qdvote')) > 4 ? Number(q.get('qdvote')) : 30;   // (the owner's 30 s; tests may shorten it)
  const DUEL_SIZE = 1.15;   // (V3: was 1.5 when the two were drawn at half the others' size)
  const AFTER = 6000;   // how long the winner's title stays after the landing (owner, 22 Dec 2026: longer; it starts in the hero shot now: 11.5 s in all)
  const DIM_CLUB = 0.26, DIM_BEACH = 0.36;            // the room's light level when the lights are down (display space)
  // the duel's fixed marks either side of the medallion (stage px of glTF (3.03, 0.04, 6.08) and (8.82, 0.04, 6.08))
  const CLUB = { P: [1075, 640], Y: [1295, 640], rx: 340, ry: 150 };   // (rx, ry: the cleared floor round the duel, stage px)
  let AT = CLUB;                                      // where this duel stands: the club's marks or the sand's (beachMarks)
  const dusk = X.scene && X.BW?.dusk ? X.makeDusk({ THREE, scene: X.scene, BW: X.BW }) : null;
  let C = null;                                       // the crowd's tools (attach)
  let S = null;                                       // the running event's state
  const st = { dim: 1, spot: [0, 0], boost: [0, 0], angle: 7.8 * D2R, cam: null, mode: 'page' };

  // ---------- styles (the board doubles the storyboard's .board, which is drawn at half the stream size) ----------
  const css = document.createElement('style');
  css.textContent = `
  #qd { position: absolute; inset: 0; pointer-events: none; z-index: 150000; overflow: hidden; }
  .qdb { position: absolute; left: 960px; top: 14px; width: 700px; height: 104px; margin-left: -350px; transform: scale(2); transform-origin: 50% 0;
    border-radius: 16px; background: linear-gradient(#24104a, #13062a 70%); border: 3px solid #ff5fe0;
    box-shadow: 0 0 4px #ffb3f2, 0 0 14px #ff3fd2, 0 0 30px rgba(255, 47, 192, .55), inset 0 0 16px rgba(255, 79, 216, .45);
    font-family: "Segoe UI", Arial, sans-serif; animation: qdbuzz 2.6s steps(1) infinite; }
  .qdb::before, .qdb::after { content: ''; position: absolute; top: 14px; width: 16px; height: 76px; border: 3px solid #7fe9ff; border-radius: 8px;
    box-shadow: 0 0 8px #3fe0ff, 0 0 18px rgba(63, 224, 255, .6); }
  .qdb::before { left: -26px; } .qdb::after { right: -26px; }
  .qdb .ttl { position: absolute; left: 0; right: 0; top: -2px; text-align: center; font: italic 900 30px/1.1 "Brush Script MT", "Segoe Script", cursive;
    color: #ffe9fb; text-shadow: 0 0 3px #fff, 0 0 9px #ff4fd8, 0 0 20px #ff2fc0; white-space: nowrap; }
  .qdb .ic { position: absolute; top: 38px; width: 54px; height: 54px; border-radius: 50%; padding: 4px; box-sizing: border-box; background: #13062a;
    display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .qdb .ic > * { flex: none; image-rendering: pixelated; }   /* (Q1 fix 7: the emote at the circle's height, cropped to its middle, like cover) */
  .qdb .ic.l { left: 8px; border: 3px solid #7fe9ff; box-shadow: 0 0 10px #3fe0ff; } .qdb .ic.r { right: 8px; border: 3px solid #ff5fe0; box-shadow: 0 0 10px #ff3fd2; }
  .qdb .tr { position: absolute; left: 74px; right: 74px; top: 44px; height: 34px; border-radius: 17px; background: #ff3fd2; overflow: hidden;
    box-shadow: 0 0 10px #ff3fd2, inset 0 0 8px rgba(255, 255, 255, .6); }
  .qdb .fl { position: absolute; left: 0; top: 0; bottom: 0; width: 50%; background: #34e6ff; box-shadow: inset 0 0 8px rgba(255, 255, 255, .7); transition: width .25s ease-out; }
  .qdb .fl::after { content: ''; position: absolute; right: -5px; top: -4px; bottom: -4px; width: 10px; background: #fff; border-radius: 5px; box-shadow: 0 0 10px #fff, 0 0 20px #fff6c0; }
  .qdb .n { position: absolute; top: 47px; font: 900 22px/1.2 "Segoe UI", Arial, sans-serif; color: #fff; -webkit-text-stroke: 5px #13062a; paint-order: stroke fill; white-space: nowrap; }
  .qdb .n.l { left: 88px; } .qdb .n.r { right: 88px; }
  .qdb .n small { font-size: 16px; opacity: .95; }
  .qdb .v { position: absolute; left: 0; right: 0; bottom: -1px; text-align: center; font-size: 16px; font-weight: 900; color: #e6d8ff; letter-spacing: 1px;
    -webkit-text-stroke: 3px #13062a; paint-order: stroke fill; white-space: nowrap; }
  .qdb .t { position: absolute; left: 50%; bottom: -40px; transform: translateX(-50%); min-width: 74px; text-align: center; padding: 0 14px; border-radius: 0 0 12px 12px;
    background: #13062a; border: 3px solid #ffd76a; border-top: none; font: 900 28px/1.25 "Segoe UI", Arial, sans-serif; color: #fff4c2;
    text-shadow: 0 0 6px #ffd76a, 0 0 14px #ff9b2f; box-shadow: 0 0 12px rgba(255, 215, 106, .6); white-space: nowrap; }
  .qdb .t.big { font-size: 40px; bottom: -56px; } .qdb .t.small { font-size: 20px; bottom: -34px; }
  .qdb .tv { position: absolute; left: 78px; bottom: 6px;   /* (Q1 fix 6: inside the frame; it was half off the top) */ padding: 1px 7px; border-radius: 4px; background: #ffd400; color: #1a0b2a; font: 900 11px/1.3 "Segoe UI", Arial, sans-serif;
    letter-spacing: 1px; box-shadow: 0 0 8px #ffd400; display: none; }
  .qdb.test .tv { display: block; }
  .qdb.mini { transform: scale(1.3); transition: transform .5s; animation: none; }
  .qdb.on { animation: qdon 1.15s linear, qdbuzz 2.6s steps(1) 1.15s infinite; }
  .qdb.off { opacity: .001; animation: none; transition: opacity .5s; }
  .qdb { will-change: opacity, transform; }   /* (drawn once while still invisible: its first paint at 2x with the glows cost ~100-150 ms) */
  .qdb.rest.rest .sb-emote > .emote.emote, .qdb.rest.rest .sb-emote > .emote.emote::before, .qdb.rest.rest .sb-emote > .emote.emote::after, .qdb.rest * { animation-play-state: paused !important; }   /* (P4: see restBoard) */
  .qdb.shake { animation: qdshake .16s linear infinite; }
  @keyframes qdon { 0% { opacity: 0; filter: brightness(.4) saturate(.4); } 7% { opacity: .85; filter: none; } 10% { opacity: .08; } 17% { opacity: .9; } 21% { opacity: .15; }
    29% { opacity: 1; } 33% { opacity: .45; } 39%, 100% { opacity: 1; } }
  @keyframes qdbuzz { 0% { opacity: 1; } 37% { opacity: .9; } 39% { opacity: 1; } 71% { opacity: .94; } 72% { opacity: 1; } }
  @keyframes qdshake { 0% { transform: scale(2) translate(0, 0) rotate(0); } 25% { transform: scale(2) translate(2px, -1px) rotate(-1.2deg); }
    50% { transform: scale(2) translate(-1px, 1px) rotate(.6deg); } 75% { transform: scale(2) translate(-2px, 0) rotate(1.1deg); } 100% { transform: scale(2) translate(0, 0) rotate(0); } }
  .qdvote { position: absolute; left: 0; top: 0; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; will-change: transform, opacity; }
  .qdvote > * { max-width: 40px; max-height: 40px; }
  .qdvote.p { filter: drop-shadow(0 0 6px #34e6ff); } .qdvote.y { filter: drop-shadow(0 0 6px #ff3fd2); }
  .qdplate { position: absolute; left: 0; top: 0; transform: translate(-50%, 0); padding: 3px 12px 4px; border-radius: 6px; background: #13062a;
    font: 900 17px/1.1 "Segoe UI", Arial, sans-serif; letter-spacing: 1px; white-space: nowrap; }
  .qdplate.p { color: #bff7ff; border: 2px solid #7fe9ff; box-shadow: 0 0 8px #3fe0ff; } .qdplate.y { color: #ffd6f6; border: 2px solid #ff5fe0; box-shadow: 0 0 8px #ff3fd2; }
  .qdtxt { position: absolute; left: 960px; top: 300px; transform: translate(-50%, -50%); white-space: nowrap; font: 900 120px/1 Georgia, 'Times New Roman', serif;
    letter-spacing: 6px; color: #fff3c4; -webkit-text-stroke: 3px #2a0d18; text-shadow: 0 0 14px #ffb547, 0 0 34px #ff7a2a; }
  .qdtxt.bang { color: #ff5d6c; text-shadow: 0 0 14px #ff2a4a, 0 0 40px #ff2a8a; font-size: 150px; }
  .qdtxt.noon { top: 900px; font-size: 84px; color: #ffcf6b; }
  .qdb .ttl.flip { animation: qdflip .5s steps(3) 3; color: #fff6b0; text-shadow: 0 0 3px #fff, 0 0 10px #ffd76a, 0 0 22px #ff9b2f; }
  @keyframes qdflip { 50% { opacity: .35; } }
  /* the close-ups' captions, the winner's name and votes, the film's black bars, snow on the lens */
  .qdname { position: absolute; left: 0; right: 0; top: 850px; text-align: center; white-space: nowrap; font: 900 76px/1 Georgia, 'Times New Roman', serif; letter-spacing: 8px;
    -webkit-text-stroke: 10px #13062a; paint-order: stroke fill; }
  .qdname.p { color: #8af1ff; } .qdname.y { color: #ff9bec; }
  .qdname small { display: block; margin-top: 10px; font: 800 38px/1.1 "Segoe UI", Arial, sans-serif; letter-spacing: 0; color: #fff; -webkit-text-stroke: 7px #13062a; }
  .qdsub { position: absolute; left: 0; right: 0; top: 955px; text-align: center; white-space: nowrap; font: 800 40px/1.1 "Segoe UI", Arial, sans-serif; color: #fff; -webkit-text-stroke: 8px #13062a; paint-order: stroke fill; }
  .qdbars { position: absolute; inset: 0; opacity: 0; transition: opacity .5s; z-index: -1; }
  .qdbars.on { opacity: 1; }
  .qdbars::before, .qdbars::after { content: ''; position: absolute; left: 0; right: 0; height: 84px; background: #05020c; }
  .qdbars::before { top: 0; } .qdbars::after { bottom: 0; }
  .qdlens { position: absolute; inset: 0; opacity: 0; }
  .qdplate small { display: block; font: 700 13px/1.15 "Segoe UI", Arial, sans-serif; letter-spacing: 0; color: #fff; text-align: center; }
  .qdtxt.win { font: italic 900 150px/1.1 "Brush Script MT", "Segoe Script", cursive; letter-spacing: 0; color: #ffe9fb; -webkit-text-stroke: 0;
    padding: 50px 140px; border-radius: 50%; background: radial-gradient(closest-side, rgba(14, 4, 30, .82), rgba(14, 4, 30, .55) 62%, rgba(14, 4, 30, 0));   /* (Q1 fix 10) */
    text-shadow: 0 0 6px #fff, 0 0 18px #ff4fd8, 0 0 40px #ff2fc0; top: 850px; will-change: transform, opacity; }
  .qdtxt.win.p { text-shadow: 0 0 6px #fff, 0 0 18px #34e6ff, 0 0 40px #2fb8ff; }
  .qdflash { position: absolute; inset: 0; background: #fff; }
  .qdtxt.qdpre { opacity: .001; will-change: transform, opacity; }
  .qdgun { position: absolute; left: 0; top: 0; font: 34px/1 sans-serif; will-change: transform; }
  .qdgun.ball { width: 16px; height: 16px; border-radius: 50%; background: #fff; box-shadow: 0 0 6px #cfe8ff; }
  /* (round 2: the dimming and hiding act on the names' layer as a whole, by opacity: restyling and repainting ~90 name boxes
     at once cost 70-150 ms frames when the lights went down and when the names came back) */
  #labels { will-change: opacity; }
  #labels.qd-dim { opacity: .22; }
  #labels.qd-move { opacity: 0; }   /* (Q1 fix 5: from the lock to the landing only the duel is drawn) */
  .bub.qd-off { opacity: 0 !important; }
  #labels .tag.qd-hide { display: none !important; }`;
  document.head.append(css);
  const layer = document.createElement('div'); layer.id = 'qd';
  X.stage.append(layer);
  const el = (cls, html = '', parent = layer) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; parent.append(d); return d; };
  const emoteEl = (name, h) => { try { const e = SB()?.emotes?.names?.has(name) ? SB().emoteEl(name, h) : null; if (e) return e; } catch { /* below */ } const s = document.createElement('b'); s.textContent = name[0]; s.style.cssText = 'color:#fff;font:900 22px sans-serif'; return s; };

  // ---------- 3D: the spotlights, their beams and pools (an overlay scene drawn after the final pass), the dark room ----------
  // The room is unlit (MeshBasicMaterial, baked), so the two SpotLights light the floor-pool receiver here (Lambert,
  // added onto the picture) and their cones (position, direction, angle, penumbra) also drive the light pass, which
  // multiplies the finished picture: dim outside the cones, full and brighter inside.
  const ov = new THREE.Scene();
  // F1: a soft edge only blocks its share of a beam or floor pool. A binary
  // nearest-depth test here would cut a dark step around the lit silhouette.
  const DEPTH_GLSL = `uniform sampler2D qDepth, qPeople, qCoverage; uniform vec2 qRes; uniform float qNear, qFar, qPersp, qDec;
    float qLinDepth(float d) { if (qDec > 0. && d < qDec) d /= qDec;
      return qPersp > .5 ? qNear * qFar / (qFar - d * (qFar - qNear)) : qNear + d * (qFar - qNear); }
    float qVisibility(float z, float lo, float hi) {
      vec2 uv = gl_FragCoord.xy / qRes;
      float room = qLinDepth(texture2D(qDepth, uv).x), actor = qLinDepth(texture2D(qPeople, uv).x);
      float back = smoothstep(lo, hi, z - room), front = smoothstep(lo, hi, z - min(room, actor));
      return 1. - mix(back, front, texture2D(qCoverage, uv).r);
    }`;
  const DU = { qPeople: { value: null }, qCoverage: { value: null }, qDepth: { value: null }, qRes: { value: new THREE.Vector2(1920, 1080) }, qNear: { value: 0.1 }, qFar: { value: 400 }, qPersp: { value: 0 }, qDec: { value: 0 } };
  const spots = [0, 1].map((i) => {
    const l = new THREE.SpotLight(i ? 0xffe2c4 : 0xfff0d8, 0, 0, 7.8 * D2R, 0.35, 0);
    ov.add(l); ov.add(l.target);
    return l;
  });
  // the pools: a disc on the floor under both marks lit by the two SpotLights (warm), added onto the picture
  const poolMat = new THREE.MeshLambertMaterial({ color: 0xffc890, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
  poolMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, DU);
    sh.vertexShader = 'varying float qLin;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n qLin = -mvPosition.z;');
    sh.fragmentShader = 'varying float qLin;\n' + DEPTH_GLSL + '\n' + sh.fragmentShader.replace('#include <dithering_fragment>',
      '#include <dithering_fragment>\n gl_FragColor.rgb *= qVisibility(qLin, .06, .30);');
  };
  poolMat.customProgramCacheKey = () => 'qd-pool';
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), poolMat);
  pool.frustumCulled = false; ov.add(pool);
  // the beams: open cones from each light to the floor, brighter near the lamp and through their middle, hidden where the
  // room is in front of them (soft)
  const beamMat = (i) => new THREE.ShaderMaterial({
    uniforms: { ...DU, qCol: { value: new THREE.Color(i ? 0xffe4c8 : 0xfff2dc) }, qK: { value: 0 }, qH: { value: 1 } },
    transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    vertexShader: `uniform float qH; varying float qLin, qAx, qFace;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.); qLin = -mv.z; qAx = position.y / qH + .5;
        vec3 n = normalize(normalMatrix * normal); vec3 v = projectionMatrix[2][3] != 0. ? normalize(-mv.xyz) : vec3(0., 0., 1.); qFace = abs(dot(n, v));
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${DEPTH_GLSL} uniform vec3 qCol; uniform float qK; varying float qLin, qAx, qFace;
      void main() { float vis = qVisibility(qLin, 0., .45);
        float a = qK * (.10 + .90 * pow(qAx, 1.6)) * (.25 + .75 * pow(qFace, 1.5)) * smoothstep(0., .06, qAx);
        gl_FragColor = vec4(qCol * a * vis, 1.); }`,
  });
  const beams = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 40, 1, true), beamMat(i)); m.frustumCulled = false; ov.add(m); return m; });
  // F1: apply the same cone function separately to the room and the people.
  // Never multiply the floor showing through a soft edge by the actor's light.
  const lightGLSL = `uniform vec2 qRes; uniform float qDec, qDim; uniform vec3 qShade; uniform mat4 qProjInv, qWorld;
    uniform float qPull, qPersp; uniform vec3 sPos[2]; uniform vec3 sDir[2]; uniform float sCo[2], sCi[2], sK[2], sB[2];
    float qLight(float d) {
      if (qDec > 0. && d < qDec) d /= qDec;
      vec2 uv = gl_FragCoord.xy / qRes;
      vec4 v = qProjInv * vec4(uv * 2. - 1., d * 2. - 1., 1.); v /= v.w;
      vec3 wp = (qWorld * vec4(v.xyz, 1.)).xyz;
      // V3: a rider's cutout is drawn a little in front of the seat: light it where it sits
      wp += normalize(mix(-qWorld[2].xyz, wp - qWorld[3].xyz, qPersp)) * qPull;
      float lit = 0., extra = 0.;
      for (int i = 0; i < 2; i++) {
        vec3 L = wp - sPos[i];
        float k = smoothstep(sCo[i], sCi[i], dot(normalize(L), sDir[i])) * sK[i] * step(.5, length(L));
        lit = max(lit, k); extra = max(extra, k * sB[i]);
      }
      return mix(qDim, 1., lit) + extra;
    }
    vec3 qTone(float g) { return g * mix(qShade, vec3(1.), smoothstep(qDim, 1.1, g) * .7); }`;   // (qShade: the color of the dark, blue in Kiss Cam's sad ending)
  const lightMat = new THREE.ShaderMaterial({
    uniforms: { ...DU, qPull: { value: 0 }, qProjInv: { value: new THREE.Matrix4() }, qWorld: { value: new THREE.Matrix4() }, qDim: { value: 1 }, qSky: { value: 1 }, qShade: { value: new THREE.Vector3(1, 1, 1) },
      sPos: { value: [new THREE.Vector3(), new THREE.Vector3()] }, sDir: { value: [new THREE.Vector3(), new THREE.Vector3()] },
      sCo: { value: [1, 1] }, sCi: { value: [1, 1] }, sK: { value: [0, 0] }, sB: { value: [0, 0] } },
    depthTest: false, depthWrite: false, transparent: true,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: lightGLSL + `
      uniform sampler2D qDepth; uniform float qSky;
      void main() {
        float d = texture2D(qDepth, gl_FragCoord.xy / qRes).x, gain = d >= .999999 ? qSky : qLight(d);   // (the dusk sky keeps its light)
        gl_FragColor = vec4(min(vec3(1.), qTone(gain)), max(0., gain - 1.));
      }`,
  });
  const active = { value: false }, coveragePass = { value: false };
  // P6: the shader reads the cones only while a duel is lit (qLit), but three.js sent all of them again for every guest, drink and
  // glow in every frame (it never compares arrays): a third of the page's uniform calls. They rest until the lights go down.
  const actorLight = RESTING ? Object.fromEntries(Object.entries(lightMat.uniforms).map(([k, u]) => [k, { get value() { return u.value; }, get needsUpdate() { return active.value; } }])) : lightMat.uniforms;
  function lightActor(shader) {
    Object.assign(shader.uniforms, actorLight, { qLit: active, qMask: coveragePass });
    // F1: the existing R8 depth target can store coverage at no extra draw.
    // Straight-alpha materials get their alpha factor from the blend operation.
    shader.fragmentShader = lightGLSL + 'uniform bool qLit, qMask;\n' +
      shader.fragmentShader.replace(/}\s*$/, `
        if (qMask) {
          #ifdef PREMULTIPLIED_ALPHA
          gl_FragColor.r = gl_FragColor.a;
          #else
          gl_FragColor.r = 1.;
          #endif
        } else if (qLit) gl_FragColor.rgb *= qTone(qLight(gl_FragCoord.z));
      }`);
  }
  const lightQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lightMat); lightQuad.frustumCulled = false;
  const quadCam = new THREE.Camera();
  // ---------- 3D: the move's camera and its props (sorted with the people) ----------
  const moveCam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 2000);
  moveCam.layers.enable(2);
  const props = new THREE.Group(); props.name = 'quickdraw'; X.people.add(props);
  const canvasTex = (draw, w = 64, h = 64) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const radial = (stops) => canvasTex((g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); for (const [o, c] of stops) r.addColorStop(o, c); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  // (Q1 fix round 2: a star of rays round a hot core, so the shot reads at 960x540)
  const flashTex = canvasTex((g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    for (const [o, c] of [[0, 'rgba(255,255,240,1)'], [0.18, 'rgba(255,240,170,1)'], [0.4, 'rgba(255,170,60,.7)'], [1, 'rgba(255,90,0,0)']]) r.addColorStop(o, c);
    g.fillStyle = r; g.fillRect(0, 0, w, h);
    g.translate(w / 2, h / 2); g.fillStyle = 'rgba(255,236,170,.95)';
    for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); const L = (i % 2 ? 0.32 : 0.49) * w; g.beginPath(); g.moveTo(0, -w * 0.035); g.lineTo(L, 0); g.lineTo(0, w * 0.035); g.fill(); }
  }, 128, 128);
  const smokeTex = radial([[0, 'rgba(185,176,200,.7)'], [0.5, 'rgba(150,140,170,.35)'], [1, 'rgba(120,110,140,0)']]);
  const snowTex = radial([[0, 'rgba(255,255,255,1)'], [0.6, 'rgba(240,248,255,.8)'], [1, 'rgba(220,235,255,0)']]);
  // (Q1 fix round 2: drawn in the overlay scene, after the light pass: in the room's own picture it sat on the dark wall's
  // depth and was dimmed to a quarter with the room)
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, toneMapped: false }));
  flash.layers.set(2); flash.visible = false; ov.add(flash);
  // 31 Dec 2026: what the votes throw at the page camera, and the one shot that decides it (drawn over the picture, after the lights)
  const shade = (g, dark, light) => { const n = g.attributes.normal, c = new Float32Array(n.count * 3), a = new THREE.Color(dark), b = new THREE.Color(light), o = new THREE.Color();
    for (let i = 0; i < n.count; i++) { o.lerpColors(a, b, clamp01(0.5 + 0.55 * n.getY(i) + 0.2 * n.getX(i))); o.toArray(c, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
  const snowGeo = shade(new THREE.IcosahedronGeometry(1, 2), '#8d9fd6', '#ffffff'), bulletGeo = shade(new THREE.CapsuleGeometry(0.42, 1.3, 6, 14).rotateZ(-Math.PI / 2), '#8a4a12', '#ffe9a0');
  { const p = snowGeo.attributes.position, seen = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join(); if (!seen.has(k)) seen.set(k, 0.9 + Math.random() * 0.18); const r = seen.get(k); p.setXYZ(i, p.getX(i) * r, p.getY(i) * r, p.getZ(i) * r); } }   // (lumpy)
  const shotMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, depthTest: false, depthWrite: false, transparent: true });
  const mkShot = (size) => { const m = new THREE.Mesh(HOLIDAY ? snowGeo : bulletGeo, shotMat); m.layers.set(2); m.visible = false; m.frustumCulled = false; m.scale.setScalar(size); ov.add(m); return m; };
  const heroShot = mkShot(0.17), shots = Array.from({ length: 10 }, () => ({ m: mkShot(HOLIDAY ? 0.13 : 0.12), at: 0 }));
  const bits = Array.from({ length: 46 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: HOLIDAY ? snowTex : smokeTex, depthWrite: false, depthTest: false, transparent: true, toneMapped: false })); m.layers.set(2); m.visible = false; ov.add(m); return { m, at: 0 }; });
  let bitN = 0;
  // a burst of snow or dust at p: n bits, size, speed (m/s), life (s)
  function burst(p, n, size, speed, life, dir = [0, 0, 0]) {
    const t = performance.now();
    for (let i = 0; i < n; i++) {
      const b = bits[bitN++ % bits.length], a = Math.random() * 6.28, z = Math.random() * 1.6 - 0.5, r = Math.sqrt(Math.max(0, 1 - z * z * 0.6)), sp = speed * (0.35 + 0.65 * Math.random());
      Object.assign(b, { at: t, p: p.slice(), v: [Math.cos(a) * r * sp + dir[0], (z + 0.5) * sp + dir[1], Math.sin(a) * r * sp + dir[2]], size: size * (0.5 + Math.random()), life: life * (0.6 + 0.6 * Math.random()) * 1000 });
    }
  }
  function stepBits(t) {
    for (const b of bits) {
      const e = b.at ? (t - b.at) / 1000 : 9; b.m.visible = !!b.at && e * 1000 < b.life;
      if (!b.m.visible) { b.at = 0; continue; }
      const k = e * 1000 / b.life, drag = (1 - Math.exp(-2.4 * e)) / 2.4;
      b.m.position.set(b.p[0] + b.v[0] * drag, Math.max(0.04, b.p[1] + b.v[1] * drag - (HOLIDAY ? 1.6 : 0.3) * e * e), b.p[2] + b.v[2] * drag);
      const sz = b.size * (HOLIDAY ? 1 : 0.7 + 1.6 * k); b.m.scale.set(sz, sz, 1); b.m.material.opacity = (HOLIDAY ? 1 : 0.7) * (1 - k * k);
    }
  }
  // the snow pile: a few squashed lumps, shaded by their normals (the room is unlit)
  const pileGeo = (() => {
    const parts = [[0, 0, 0, 0.62, 0.55], [0.38, 0, 0.1, 0.4, 0.4], [-0.36, 0, -0.06, 0.42, 0.42], [0.1, 0, 0.36, 0.36, 0.34], [-0.12, 0, -0.34, 0.34, 0.33]];
    const pos = [], col = [];
    for (const [x, y, z, r, hy] of parts) {
      const g = new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
      const p = g.attributes.position, n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        pos.push(p.getX(i) + x, p.getY(i) * (hy / r) + y, p.getZ(i) + z);
        const l = 0.30 + 0.20 * n.getY(i) + 0.05 * n.getX(i);   // (Q1 fix 2: darker and bluish: the spot made the old one a white egg)
        col.push(l * 0.86, l * 0.93, l);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
  })();
  const pile = new THREE.Mesh(pileGeo, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));   // (drawn on the canvas with the people: no tone mapping, Q5C review)
  // V3: flat steps of violet shadow to pale snow, as the fight's cloud, not a smooth gray blob
  pile.material.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `
      float snow = clamp((vColor.b - .26) / .27, 0., .999);
      diffuseColor.rgb = snow < .26 ? vec3(.17, .13, .34) : snow < .52 ? vec3(.33, .29, .55) : snow < .80 ? vec3(.52, .52, .74) : vec3(.74, .78, .90);`);
  };
  pile.material.customProgramCacheKey = () => 'qd-snow';
  // (Q1 fix round 2) the buried loser's hat: the top of the loser's still frame as its own cutout, standing in the pile's
  // top centre, so it turns with the pile from every angle (the cut sprite came apart from the drift at high and side
  // angles); the rest of the loser is hidden once the drift has grown
  const hatMat = new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.5, depthWrite: true, toneMapped: false });
  const hat = new THREE.Sprite(hatMat); hat.layers.set(2); hat.visible = false; hat.center.set(0.5, 0.22);
  pile.layers.set(2); pile.visible = false; props.add(pile); props.add(hat);
  // the tumbleweed: a ball of twigs (line segments) rolling across between the marks at HIGH NOON
  const weed = (() => {
    const tex = canvasTex((g, w, h) => {
      g.lineCap = 'round';
      for (let i = 0; i < 70; i++) {
        const a = Math.random() * Math.PI * 2, r = 8 + Math.random() * 20, b = a + 1 + Math.random() * 2.5;
        g.strokeStyle = ['#d8b178', '#a8814b', '#ecd09c', '#7d5c34'][i % 4]; g.lineWidth = 1.5 + Math.random() * 1.5;
        g.beginPath(); g.arc(w / 2 + Math.cos(a) * 4, h / 2 + Math.sin(a) * 4, r, a, b); g.stroke();
      }
    });
    tex.magFilter = THREE.NearestFilter;
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.3, depthWrite: true, toneMapped: false }));
    m.layers.set(2); m.visible = false; m.scale.set(0.42, 0.42, 1); return m;
  })();
  props.add(weed);
  // the loser on the floor: a plane with the loser's own cutout, falling flat in the room's perspective (not a sprite)
  const floorMat = new THREE.MeshBasicMaterial({ transparent: false, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false });
  floorMat.customProgramCacheKey = () => 'qd-floor-cutout';
  const fallen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), floorMat);
  fallen.layers.set(2); fallen.visible = false; props.add(fallen);

  // ---------- geometry from the room ----------
  const V = (v) => [v.x, v.y, v.z];
  function markWorld(m) { const h = X.hAt(m[0], m[1]); return X.posAt(m[0], m[1], h ?? 0.04); }
  function pageCamInfo() {
    const pc = X.stageCam();
    pc.updateMatrixWorld();
    const e = pc.matrixWorld.elements;
    return { pos: V(pc.position), right: norm([e[0], e[1], e[2]]), up: norm([e[4], e[5], e[6]]), fwd: norm([-e[8], -e[9], -e[10]]),
      halfW: (pc.right - pc.left) / 2, halfH: (pc.top - pc.bottom) / 2, zoom: X.pageCam().zoom || 1 };
  }
  // the two marks in the world, for the lights and the tumbleweed
  function markGeo() {
    const P = V(markWorld(AT.P)), Y = V(markWorld(AT.Y)), pc = pageCamInfo();
    return { P, Y, C: mul(add(P, Y), 0.5), toward: norm([-pc.fwd[0], 0, -pc.fwd[2]]), pc };
  }
  // the duel as the shots need it: where each one stands and where the visible face is, chair and all
  function moveGeo() {
    const g = { ...markGeo(), sea: AT.beach ? -1 : 1 };
    const base = { P: g.P, Y: g.Y };
    for (const [k, w] of [['P', S.c.a], ['Y', S.c.b]]) g[k] = { at: w?.feet ? [w.feet.x, w.feet.y, w.feet.z] : base[k], off: 0, mid: 0.9, vh: 1.3, top: 1.6, seat: 0, pic: 0, vw: 1.2 };
    for (const [k, w] of [['P', S.c.a], ['Y', S.c.b]]) {
      if (!w?.feet || !w.sprite?.visible) continue;
      const d = g[k], b = S.stills?.get(w), sc = w.sprite.scale, H = Math.abs(sc.y), Wd = Math.abs(sc.x), p = w.sprite.position;
      d.seat = p.y - w.feet.y;
      const y0 = b ? b.y0 / b.h : 0, y1 = b ? (b.y1 + 1) / b.h : 1; let fx = b ? (b.x0 + b.x1 + 1) / 2 / b.w : 0.5; if (w.flip) fx = 1 - fx;
      const ax = cardAxis(g, k, STANCE);
      d.pic = (fx - 0.5) * Wd; d.vw = b ? (b.x1 - b.x0 + 1) / b.w * Wd : Wd; d.rides = !!w.riding;
      d.off = dot(sub(V(p), V(w.feet)), ax) + (fx - 0.5) * Wd;
      d.vh = Math.max(0.5, (y1 - y0) * H); d.mid = d.seat + (1 - (y0 + y1) / 2) * H; d.top = d.seat + (1 - y0) * H;
    }
    g.C = mul(add(g.P.at, g.Y.at), 0.5);
    return g;
  }
  // at the beach: the open sand east of the tower, the marks as far apart as the club's
  function beachMarks(near) {
    const d = 110;
    const y = near[1] + 20; return { P: [near[0] - d, y], Y: [near[0] + d, y], rx: 262, ry: 128, up: 108, beach: true };   // (up: the dune's edge is close behind)
  }
  const ZC = [0, 0];   // the cleared floor's centre (stage px)
  const place = (at) => { AT = at; ZC[0] = (at.P[0] + at.Y[0]) / 2; ZC[1] = (at.P[1] + at.Y[1]) / 2; };
  place(CLUB);
  const zoneR = (x, y) => ((x - ZC[0]) / AT.rx) ** 2 + ((y - ZC[1]) / (y < ZC[1] ? AT.up || AT.ry : AT.ry)) ** 2;
  const inZone = (x, y) => !!S?.zc && zoneR(x, y) < 1;
  let EDGES = null, BOARD = null;   // (made once, at warm(): the edge points and the board's first paint cost a frame)

  // ---------- the crowd off the floor and back ----------
  function edgePoints() {
    const out = [];
    for (let i = 0; i < 700 && out.length < 220; i++) {
      const p = C.randPoint();
      if (!C.inClubFloor(p[0], p[1]) || zoneR(p[0], p[1]) < 1.25 || C.atDoor(p[0], p[1])) continue;
      const q2 = C.nearestClear(p);
      if (zoneR(q2[0], q2[1]) >= 1) out.push({ p: q2, dance: C.onDance(q2[0], q2[1]) });
    }
    return out;
  }
  // (a walker outside the cleared floor keeps to its own side: no edge point whose straight way crosses the floor; one
  // inside takes a near way out)
  const crosses = (a, b) => { for (let i = 1; i < 10; i++) { const u = i / 10; if (zoneR(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u) < 1) return true; } return false; };
  const pastMarks = (a, b) => { for (let i = 0; i <= 10; i++) { const u = i / 10, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; for (const m of [AT.P, AT.Y]) if (Math.hypot(x - m[0], (y - m[1]) * 1.8) < 95) return true; } return false; };
  function edgeFor(w) {
    const pts = S.edges, dancer = C.isDancer(w), inside = zoneR(w.x, w.y) < 1;
    let best = null, bs = -1e9;
    for (const e of pts) {
      if (e.dance && !dancer) continue;
      if (!inside && crosses([w.x, w.y], e.p)) continue;
      if (inside && pastMarks([w.x, w.y], e.p)) continue;   // (round 2: one on the floor leaves without walking through a spotlight)
      let near = 1e9; for (const o of S.taken) near = Math.min(near, Math.hypot(o[0] - e.p[0], (o[1] - e.p[1]) * 1.8));
      const sc = Math.min(near, 140) - (inside ? 0.9 : 0.3) * Math.hypot(e.p[0] - w.x, (e.p[1] - w.y) * 1.4) + Math.random() * 20;
      if (sc > bs) { bs = sc; best = e; }
    }
    const p = best ? best.p : C.randPoint();
    S.taken.push(p);
    return p;
  }
  function sendOff(w) {
    if (w.seat || w.goSeat) C.freeSeat(w);
    if (w.group) { const g = w.group; g.members = g.members.filter((m) => m !== w); w.group = null; w.arrived = false; }
    if (!S.moved.has(w)) S.moved.set(w, { slow: w.slow });
    w.slow = (w.slow || 1) * 1.7;
    w.qdEdge = true; w.pause = 0;
    C.go(w, edgeFor(w));
  }
  const isCast = (w) => S && (w === S.c.a || w === S.c.b);
  // a walker sent somewhere during the event: never into the cleared floor (jannies mop at the edges)
  function redirect(w, p) {
    if (!S || S.cine || AT.beach || S.phase === 'after' || isCast(w) || w.leaving || !p || !inZone(p[0], p[1])) return null;
    if (!S.edges) return null;
    if (!S.moved.has(w)) S.moved.set(w, { slow: w.slow });
    return edgeFor(w);
  }
  // ---------- the sand cleared, with a ring of spectators (31 Dec 2026) ----------
  const RING = [[-290, 10], [290, 10], [-268, -52], [268, -52], [-222, -100], [222, -100], [-160, -132], [160, -132], [-96, -148], [96, -148], [-32, -154], [32, -154]];
  function beachCrowd(t, first) {
    const B = C.beachShows(); if (!B || (!first && t < (S.crowdAt || 0))) return;
    const near = (w, p) => { const q2 = w.p || [w.x, w.y]; return Math.hypot(q2[0] - p[0], (q2[1] - p[1]) * 1.6); };
    S.crowdAt = t + 250; S.held ||= new Set(); S.ring ||= RING.map(([x, y]) => ({ p: B.point([ZC[0] + x, ZC[1] + y]), w: null })).filter((r, i, l) => zoneR(r.p[0], r.p[1]) >= 1.02 && !l.slice(0, i).some((o) => near(o, r.p) < 40));
    const send = (w, r) => {
      const p = r ? r.p : edge(w), via = []; if (r) r.w = w;
      if (zoneR(w.x, w.y) >= 1 && crosses([w.x, w.y], p)) { const side = p[0] < ZC[0] ? -1 : 1, x = ZC[0] + side * (AT.rx + 26); for (const y of [ZC[1] + AT.ry * 0.9, ZC[1] - AT.ry * 0.3]) if ((y - w.y) * (y - p[1]) < 0 && B.point([x, y])[0] === x) via.push([x, y]); if (p[1] > w.y) via.reverse(); }
      S.held.add(w); B.hold(w); B.move(w, p, first ? 1.9 : 1.65, via); w.qdTurned = false;
    };
    const edge = (w) => { const side = w.x < ZC[0] ? -1 : 1; for (let i = 0; i < 8; i++) { const p = [ZC[0] + side * (AT.rx + 40 + 34 * (S.edgeN = (S.edgeN || 0) + 1) % 170), ZC[1] + (i % 5 - 1) * 34]; if (B.point(p) === p) return p; } return B.point([ZC[0] + side * (AT.rx + 60), ZC[1]]); };
    for (const r of S.ring) if (r.w && C.walkers.get(r.w.key) !== r.w) r.w = null;
    if (first) {   // the nearest come over to watch
      const list = B.candidates().filter((w) => !isCast(w));
      for (const r of S.ring) { list.sort((a, b) => near(a, r.p) - near(b, r.p)); if (!list.length || near(list[0], r.p) > 900) break; send(list.shift(), r); }
    }
    for (const w of C.walkers.values()) {
      if (isCast(w) || w.hidden || !B.onSand(w) || w.beach.paddling || w.performer || w.couple) continue;
      if (S.held.has(w)) { if (w.atMark && !w.qdTurned) { w.qdTurned = true; C.face(w, ZC[0] - w.x || 1); } continue; }
      if (w.wade > 0 || w.beach.show) continue;
      const here = inZone(w.x, w.y), way = [w.path?.[0] || [w.tx, w.ty], [w.tx, w.ty]].some((p) => inZone(p[0], p[1]) || crosses([w.x, w.y], p));
      if (here || (way && Math.hypot(w.tx - w.x, w.ty - w.y) > 3)) send(w, S.ring.filter((r) => !r.w).sort((a, b) => near(w, a.p) - near(w, b.p))[0]);
    }
  }
  function beachFree() {
    if (S?.zone) C.noGo?.delete(S.zone);   // (first: they may go back to their own places in it)
    if (!S?.held) return;
    for (const w of S.held) { delete w.qdTurned; if (C.walkers.get(w.key) === w) C.showRelease(w); }
    S.held.clear();
  }
  // some of those who stand round it react
  function react(n, icons, hop = 1200) {
    const t = performance.now(), l = [...C.walkers.values()].filter((w) => !isCast(w) && !w.jan && !w.hidden && !w.leaving && !(w.hold > 0) && Math.hypot(w.x - ZC[0], (w.y - ZC[1]) * 1.5) < 520);
    for (let i = 0; i < n && l.length; i++) { const w = l.splice(Math.floor(Math.random() * l.length), 1)[0]; if (!w.seat) w.cheerUntil = t + hop * (0.6 + Math.random() * 0.8); if (Math.random() < 0.6) C.floatAt(w, icons[Math.floor(Math.random() * icons.length)], '#ffe9a8'); }
  }
  function floodBack(t) {
    for (const [w, was] of S.moved) {
      if (C.walkers.get(w.key) !== w) continue;
      w.slow = was.slow; w.qdEdge = false;
      if (!w.jan && !w.leaving) { w.pause = Math.random() * 0.8; w.path = []; w.tx = w.x; w.ty = w.y; if (Math.random() < 0.55) w.cheerUntil = t + 1800 + Math.random() * 1800; }
    }
    S.moved.clear();
    for (const w of C.walkers.values()) if (w.qdHeld) { w.qdHeld = false; w.hold = 0.2 + Math.random() * 2.6; }
  }

  // ---------- the board ----------
  // P4: the board waits for the next duel invisible but drawn (its first paint is slow). Its two emotes kept playing all the
  // time, so the browser painted the whole board again with every step of theirs, all day. They stand still from a second
  // after the fade until the board comes back
  function restBoard(b) {
    clearTimeout(b.restT);
    b.restT = setTimeout(() => { if (b.classList.contains('off')) b.classList.add('rest'); }, 1200);
  }
  function makeBoard() {
    const b = BOARD || (BOARD = el('qdb off' + (TEST ? ' test' : ''), `<div class="ttl">Showdown!</div><div class="ic l"></div><div class="ic r"></div>
      <div class="tr"><div class="fl"></div></div><div class="n l"></div><div class="n r"></div><div class="v"></div><div class="t"></div><div class="tv">TEST VOTES</div>`));
    b.className = 'qdb off' + (TEST ? ' test' : '');
    restBoard(b);
    b.querySelector('.ic.l').replaceChildren(emoteEl('PARDNER', 40)); b.querySelector('.ic.r').replaceChildren(emoteEl('YEEHAW', 40));
    b.querySelector('.fl').style.width = '50%';
    b.k = {};
    b.set = (cls, sel, v, html = false) => { const key = sel; if (b.k[key] === v) return; b.k[key] = v; const n = b.querySelector(sel); if (html) n.innerHTML = v; else n.textContent = v; };
    return b;
  }
  // (Q1 fix 7) the board's circles show a still of each duelist's own cutout, cropped square round the middle of its
  // drawn pixels (a wide emote's face sat at the circle's edge, or squeezed); left as the emote when no still is ready
  function iconStill(w) {
    const cv = w?.tex?.cv;
    if (!cv || cv.width < 8 || cv.height < 8) return null;
    // (read back from a copy made for reading: reading the cutout's own canvas twice made Chrome warn about readbacks)
    let d; try { const rc = document.createElement('canvas'); rc.width = cv.width; rc.height = cv.height; const rg = rc.getContext('2d', { willReadFrequently: true });
      rg.drawImage(cv, 0, 0); d = rg.getImageData(0, 0, cv.width, cv.height).data; } catch { return null; }
    let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, sx = 0, n = 0;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); sx += x; n++; }
    if (n < 20) return null;
    const side = Math.min(y1 - y0 + 1, x1 - x0 + 1, cv.height), cx = sx / n;
    const left = Math.max(x0, Math.min(x1 + 1 - side, cx - side / 2)), top = y0;
    const out = document.createElement('canvas'); out.width = out.height = 80;
    out.style.cssText = 'width:44px;height:44px;border-radius:50%';
    const g = out.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(cv, left, top, side, side, 0, 0, 80, 80);
    return out;
  }
  function boardIcons() {
    const b = S?.board; if (!b) return;
    // Q5B: freeze each side independently. Only retry a missing cutout while this board is active.
    S.iconsReady = true;
    for (const [w, sel] of [[S.c.a, '.ic.l'], [S.c.b, '.ic.r']]) {
      const slot = b.querySelector(sel);
      if (slot.firstChild?.tagName === 'CANVAS') continue;
      const c = !w.tex?.pending && iconStill(w);
      if (c) slot.replaceChildren(c);
      else S.iconsReady = false;
    }
  }
  function boardOn() { const b = S.board; b.classList.remove('off', 'rest'); b.classList.add('on'); }
  function updateBoard(t) {
    const b = S.board; if (!b) return;
    if (!S.iconsReady && t >= (S.retryIcons || 0)) { S.retryIcons = t + 250; boardIcons(); }
    const p = S.votes.p, y = S.votes.y, tot = p + y, pf = tot ? p / tot : 0.5;
    b.querySelector('.fl').style.width = `${(pf * 100).toFixed(1)}%`;
    const pct = (v) => (tot ? `${Math.round((v / tot) * 100)}%` : '');
    b.set(0, '.n.l', `PARDNER ${p}${tot ? ` <small>· ${pct(p)}</small>` : ''}`, true);
    b.set(0, '.n.r', `${tot ? `<small>${pct(y)} ·</small> ` : ''}${y} YEEHAW`, true);
    const voters = S.voters.size, vt = `${voters} VOTER${voters === 1 ? '' : 'S'}`;
    const e = S.voteAt ? (t - S.voteAt) / 1000 : 0, left = Math.max(0, VOTE_S - e);
    const tEl = b.querySelector('.t');
    let title = 'Showdown!', chip = `0:${String(Math.ceil(left)).padStart(2, '0')}`, cls = '', line = `TYPE PARDNER OR YEEHAW · ${vt}`;
    if (!S.voteAt) chip = `0:${VOTE_S}`;
    else if (S.result) { title = S.result.coin ? 'Coin flip' : `Chat picked ${S.result.w === 'P' ? 'PEPE' : 'YEE'}`; chip = S.result.coin ? `🪙 ${S.result.w === 'P' ? 'PEPE' : 'YEE'}` : 'FINAL'; cls = 'small'; line = vt; }
    else if (e >= VOTE_S) { title = 'Counting the last votes…'; chip = 'LOCKED'; cls = 'small'; line = vt; }
    else if (left <= 5) { title = 'Last chance!'; chip = String(Math.ceil(left)); cls = 'big'; line = vt; }
    const flip = S.flip && t - S.flip.at < 2200 && !S.result && left > 5 && (S.flip.side === 'P' ? p > y : y > p); if (flip) title = `${S.flip.side === 'P' ? 'Pepe' : 'Yee'} takes the lead!`;
    b.querySelector('.ttl').classList.toggle('flip', !!flip);
    b.set(0, '.ttl', title); b.set(0, '.t', chip); b.set(0, '.v', line);
    if (tEl.className !== `t ${cls}`.trim()) tEl.className = `t ${cls}`.trim();
    b.classList.toggle('shake', !!S.voteAt && !S.result && e >= VOTE_S - 5 && e < VOTE_S);
  }
  // votes float up from the bottom edge into the board (at most about one icon a voter a second)
  function floatVote(side, from) {
    if (layer.querySelectorAll('.qdvote').length > 60) return;
    const d = el(`qdvote ${side === 'P' ? 'p' : 'y'}`); d.append(emoteEl(side === 'P' ? 'PARDNER' : 'YEEHAW', 36));
    const x0 = from ? from[0] : S.lockAt ? (side === 'P' ? 25 + Math.random() * 95 : 1800 + Math.random() * 95) : 240 + Math.random() * 1440, y0 = from ? from[1] : 1110, mini = !!S.lockAt, half = mini ? 420 : 630, x1 = side === 'P' ? 960 - half : 960 + half, y1 = mini ? 98 : 14 + 2 * 65;
    const mx = mini ? x0 + (side === 'P' ? 1 : -1) * Math.random() * 20 : (x0 + x1) / 2 + (Math.random() - 0.5) * 300, my = 560 + Math.random() * 200;
    const a = d.animate([{ transform: `translate(${x0 - 20}px, ${y0}px) scale(1)`, opacity: 0 }, { transform: `translate(${x0 - 20}px, ${y0 - (from ? 60 : 120)}px) scale(1.1)`, opacity: 1, offset: 0.15 },
      { transform: `translate(${mx - 20}px, ${from ? Math.min(my, y0 - 60) : my}px) scale(1)`, opacity: 1, offset: 0.6 }, { transform: `translate(${x1 - 20}px, ${y1}px) scale(.55)`, opacity: 0.2 }],
    { duration: 1500 + Math.random() * 500, easing: 'cubic-bezier(.3,.1,.4,1)' });
    a.onfinish = () => d.remove();
  }
  function addVotes(key, p, y, t) {
    if (!(p + y)) return;
    S.votes.p += p; S.votes.y += y; S.voters.add(key);
    const last = S.floatAt.get(key) || 0;
    // (31 Dec 2026) a voter who is here hops and the vote leaves from them; each vote loads their side's next throws
    S.load.P = Math.min(5, S.load.P + Math.min(3, p)); S.load.Y = Math.min(5, S.load.Y + Math.min(3, y));
    const w = C.walkers.get(key), at = w?.feet && !w.hidden && !(w.hold > 0) && st.mode === 'page' ? X.project(w.feet) : null, seen = at && at[0] > 40 && at[0] < 1880 && at[1] > 330 && at[1] < 1080 ? [at[0], at[1] - 60] : null;
    if (w && !isCast(w) && !w.seat && !w.jan) w.cheerUntil = t + 1100;
    const ls = S.votes.p > S.votes.y ? 'P' : S.votes.y > S.votes.p ? 'Y' : null;
    if (ls && ls !== S.leadSide) { if (S.leadSide && S.votes.p + S.votes.y >= 6 && t - (S.flip?.at || 0) > 4000) { S.flip = { side: ls, at: t }; S.load[ls] = 5; react(5, ['😮', '👏', '🔥', '🤯']); } S.leadSide = ls; }
    if (t - last > 1000) { S.floatAt.set(key, t); floatVote(p >= y ? 'P' : 'Y', seen); if (p && y) setTimeout(() => S && floatVote('Y'), 250); }
  }
  // a chat line (both chats, mods too): votes count from the board coming on until the grace ends; returns quiet for
  // lines that are only votes (no bubble during the event)
  function vote(src, nick, text, tokens, panelAdd, meta = {}) {
    if (!S || S.cine || !nick) return null;
    const c = countVotes(src, tokens, text);
    if (!(c.p + c.y)) return null;
    const t = performance.now();
    if (!panelAdd && !meta.bot && S.voteAt && t >= S.voteAt && t < S.voteAt + (VOTE_S + MOVE.GRACE) * 1000 && !S.result) {
      const key = `${src}|${String(nick).toLowerCase()}|${text}|${meta.ts ?? Date.now()}`;
      if (!S.seen.has(key)) { S.seen.add(key); addVotes(`${src}:${String(nick).toLowerCase()}`, c.p, c.y, t); }
    }
    return { quiet: c.quiet };
  }
  // TEST VOTES (?qdtest=1 only): a believable stream of votes, counted like chat's; no chatters, no chat lines
  function testVotes(t, dt) {
    if (!TEST || !S.voteAt || S.result || t > S.voteAt + (VOTE_S + MOVE.GRACE) * 1000) return;
    const e = (t - S.voteAt) / 1000, lean = S.lean;
    const rate = 1.2 + 5.5 * Math.min(1, e / 12) + (e > VOTE_S - 6 ? 4 : 0);   // votes a second, rising to the end
    S.tAcc = (S.tAcc || 0) + rate * dt;
    while (S.tAcc >= 1) {
      S.tAcc -= 1;
      const id = Math.floor(Math.random() * Math.random() * 260), side = Math.random() < (lean === 'P' ? 0.68 : 0.32) ? 'P' : 'Y';
      const n = Math.random() < 0.12 ? 2 + Math.floor(Math.random() * 6) : 1;
      addVotes(`test:${id}`, side === 'P' ? n : 0, side === 'Y' ? n : 0, t);
    }
  }

  // ---------- name plates and poses ----------
  function plates(on) {
    for (const [w, side] of [[S.c.a, 'P'], [S.c.b, 'Y']]) {
      if (!w) continue;
      if (on && !w.qdPlate) { w.qdPlate = el(`qdplate ${side === 'P' ? 'p' : 'y'}`, side === 'P' ? 'PARDNER' : 'YEEHAW'); const n = document.createElement('small'); n.textContent = w.nick; w.qdPlate.append(n); }
      if (!on && w.qdPlate) { w.qdPlate.remove(); w.qdPlate = null; }
      w.tag?.classList.toggle('qd-hide', on);
    }
  }
  function placePlates() {
    for (const w of [S.c.a, S.c.b]) {
      if (!w?.qdPlate) continue;
      const p = w.feet && !w.hidden && st.mode === 'page' ? X.project(w.feet) : null;   // (31 Dec 2026: none in the move, the captions name them)
      if (!p) { w.qdPlate.style.display = 'none'; continue; }
      w.qdPlate.style.display = '';
      const z = st.mode === 'page' ? X.zoomOf() : 1;
      w.qdPlate.style.transform = `translate(${p[0].toFixed(1)}px, ${(p[1] + 8 * z).toFixed(1)}px) translate(-50%, 0) scale(${Math.min(1.1, z).toFixed(3)})`;   // (Q1 fix 8: at the closer framing the plates stay smaller than the duelists)
    }
  }
  // the leader twirls the gun (a pose and a spinning gun at the hand), the one behind sweats; they swap if the lead flips
  function leaderPoses(t) {
    const { a, b } = S.c, p = S.votes.p, y = S.votes.y;
    const lead = p > y ? a : y > p ? b : null, behind = lead === a ? b : lead === b ? a : null;
    for (const w of [a, b]) {
      if (!w || S.fallen === w) continue;
      if (w === lead) w.pose = (tt) => ({ tilt: Math.sin(tt / 210) * 7, bob: Math.abs(Math.sin(tt / 260)) * 4 });
      else if (w === behind) w.pose = (tt) => ({ tilt: Math.sin(tt / 33) * 1.6, bob: 0 });
      else w.pose = (tt) => ({ tilt: Math.sin(tt / 640 + (w === a ? 0 : 2)) * 4, bob: Math.abs(Math.sin(tt / 520 + (w === a ? 1 : 0))) * 2 });
    }
    // (Q1 fix 8: a tie, 0/0 too, isn't a still shot: every few seconds one of them glances out at the crowd and back)
    if (!lead) {
      if (!S.glance && t > (S.glanceNext ||= t + 2500)) {
        const w = Math.random() < 0.5 ? a : b; S.glance = { w, until: t + 900 };
        C.face(w, w === a ? -1 : 1); if (Math.random() < 0.5) C.floatAt(w, ['👀', '🤠', '😤', '🫡'][Math.floor(Math.random() * 4)], '#ffe9a8');
      }
      if (S.glance && t > S.glance.until) { C.face(S.glance.w, S.glance.w === a ? 1 : -1); S.glance = null; S.glanceNext = t + 2800 + Math.random() * 2500; }
    } else if (S.glance) { C.face(S.glance.w, S.glance.w === a ? 1 : -1); S.glance = null; }
    // (31 Dec 2026) a throw leans into it, a hit knocks them back for a moment
    for (const w of [a, b]) {
      const base = w.pose, side = w === a ? 1 : -1, th = S.threw.get(w) || 0, hit = S.hit.get(w) || 0;
      w.pose = (tt) => { const o = base(tt), k = Math.max(0, 1 - (tt - th) / 260), h = Math.max(0, 1 - (tt - hit) / 420); return { ...o, tilt: o.tilt + side * 16 * k * k - side * 26 * h * h, bob: o.bob + 7 * Math.sin(Math.PI * h) }; };
    }
    if (behind && t - (S.sweat || 0) > 1500) { S.sweat = t; C.floatAt(behind, '💦', '#9fd8ff'); }
    S.lead = lead;
    if (!S.gun) S.gun = el(HOLIDAY ? 'qdgun ball' : 'qdgun', HOLIDAY ? '' : '🔫');
    const w = lead, pr = w?.feet && st.mode === 'page' ? X.project(w.feet) : null;
    if (!pr) { S.gun.style.display = 'none'; return; }
    const z = X.zoomOf(), side = w === a ? 1 : -1, hgt = (w.hPx || 60) * z, wid = hgt * 0.45;
    S.gun.style.display = '';
    S.gun.style.transform = HOLIDAY
      ? `translate(${(pr[0] + side * wid - 8).toFixed(1)}px, ${(pr[1] - hgt * 0.62 - Math.abs(Math.sin(t / 230)) * 26 * z).toFixed(1)}px) scale(${z.toFixed(2)})`
      : `translate(${(pr[0] + side * wid - 17).toFixed(1)}px, ${(pr[1] - hgt * 0.45 - 17).toFixed(1)}px) scale(${(z * 0.8).toFixed(2)}) rotate(${((t / 1000) * 720 * side) % 360}deg) scaleX(${side})`;
  }

  // the votes' own fight (page camera): each side throws what its votes loaded, and now and then one without
  function volleys(t) {
    if (!S.voteAt || S.lockAt) return;
    for (const [k, w, foe] of [['P', S.c.a, S.c.b], ['Y', S.c.b, S.c.a]]) {
      const idle = t - (S.lastThrow || S.voteAt) > 2600;
      if (t < (S.nextThrow[k] || 0) || !(S.load[k] > 0 || (idle && Math.random() < 0.02)) || !w?.feet || !foe?.feet) continue;
      const s = shots.find((o) => !o.at); if (!s) continue;
      S.load[k] = Math.max(0, S.load[k] - 1); S.nextThrow[k] = t + 300 + Math.random() * 260; S.lastThrow = t; S.threw.set(w, t);
      const u = norm(sub(V(foe.feet), V(w.feet))), h = (w.hPx || 60) * C.k, hit = Math.random() < 0.36, lift = (o) => (o.riding ? C.seatHeight * (o.s || 1) * C.k : 0);
      const a = add(add(V(w.feet), mul(u, 0.55 * h)), [0, 0.55 * h + lift(w), 0]);
      const b = hit ? add(add(V(foe.feet), mul(u, -0.2 * h)), [0, 0.6 * h + lift(foe), 0]) : add(add(V(foe.feet), mul(u, (Math.random() - 0.35) * 1.6)), [0, 0.05, (Math.random() - 0.3) * 1.3]);
      Object.assign(s, { at: t, dur: HOLIDAY ? 620 : 260, a, b, hit, foe, arc: HOLIDAY ? 0.7 + Math.random() * 0.5 : 0.05, u });
      if (!HOLIDAY) burst(a, 2, 0.22, 0.5, 0.35);
    }
  }
  function stepShots(t) {
    for (const s of shots) {
      if (!s.at) continue;
      const k = (t - s.at) / s.dur;
      if (k >= 1 || !S || S.lockAt) { s.m.visible = false; s.at = 0; if (k >= 1 && S && !S.lockAt) { burst(s.b, s.hit ? 6 : 3, HOLIDAY ? 0.2 : 0.3, 1.5, 0.5); if (s.hit) { S.hit.set(s.foe, t); if (Math.random() < 0.3) react(2, ['😂', '😮', '👏']); } } continue; }
      const p = add(mul(s.a, 1 - k), mul(s.b, k)); s.m.visible = true; s.m.position.set(p[0], p[1] + Math.sin(k * Math.PI) * s.arc, p[2]);
      if (HOLIDAY) s.m.rotation.y = t / 130; else s.m.rotation.y = Math.atan2(-s.u[2], s.u[0]);
    }
  }

  // ---------- the move: geometry, keys and camera ----------
  function startMove(t) {
    const g = moveGeo(), fr = { x: C.cam.x, y: C.cam.y, z: C.cam.z }, yF = g.C[1] + 0.8;
    g.handin = pageView(g.pc, fr, yF);
    // the page camera lands on the winner's ground, close enough to see the winner (it is out of sight during the move, so it can go there now)
    const z = AT.beach ? 2.3 : 1.9, fit = (v, h, n) => Math.max(h, Math.min(n - h, v));
    S.land = { x: fit(ZC[0], 960 / z, 1920), y: AT.beach ? ZC[1] - 50 : fit(ZC[1] - 60, 540 / z, 1080), z };
    g.handout = pageView(g.pc, S.land, yF);
    S.geo = g; S.lockAt = t; S.shots = buildMove(g, null);
    if (dusk && AT.beach) dusk.sunAz = 0;
    S.board?.classList.add('mini'); S.bars = el('qdbars'); requestAnimationFrame(() => S?.bars?.classList.add('on'));
    S.flashIn = el('qdflash'); S.flashIn.animate([{ opacity: 0.45 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).onfinish = () => { S?.flashIn?.remove(); };
  }
  // (Q1 fix round 2) during the grace each duelist's cutout is sampled every 150 ms and the frame with the narrowest drawn
  // pixels is kept (the winter YEEHAW's own animation throws snowballs out sideways): it frames the DRAW! shot on the
  // loser's visible pixels, holds the loser still through DRAW!, and gives the snow pile its hat
  function visBox(cv) {
    const rc = document.createElement('canvas'); rc.width = cv.width; rc.height = cv.height;
    const rg = rc.getContext('2d', { willReadFrequently: true }); rg.drawImage(cv, 0, 0);
    const d = rg.getImageData(0, 0, cv.width, cv.height).data;
    let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, white = 0;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 60) { const i = (y * cv.width + x) * 4; if (Math.min(d[i], d[i + 1], d[i + 2]) > 222) white++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return x1 < 0 ? null : { score: 2 * (x1 - x0) + white, cv: rc, x0, x1, y0, y1, w: cv.width, h: cv.height };
  }
  function sampleStills(t) {
    if (t - (S.stillAt || 0) < 150) return;
    S.stillAt = t; S.stills ||= new Map();
    for (const w of [S.c.a, S.c.b]) {
      const cv = w?.tex?.cv; if (!cv || cv.width < 8) continue;
      let b; try { b = visBox(cv); } catch { b = null; }
      const old = S.stills.get(w);
      if (b && (!old || b.score < old.score)) S.stills.set(w, b);   // (narrow and with little white: no snowball in the hand, in front of the face)
    }
  }
  // the two are 32 px pictures: close up they were a smear. In the move they are drawn from a copy eight times as large with hard pixels,
  // made again only when the emote's picture moves on
  const crispOf = (cv, to = document.createElement('canvas')) => { const n = Math.max(1, Math.min(8, Math.floor(1024 / cv.width))); if (to.width !== cv.width * n) { to.width = cv.width * n; to.height = cv.height * n; } const g = to.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, to.width, to.height); g.drawImage(cv, 0, 0, to.width, to.height); return to; };
  function crisp(w, on) {
    if (!w?.sprite) return;
    const cv = w.tex?.cv;
    if (on && cv && cv.height <= 128 && !w.qdStill) {
      if (w.qdCrisp?.of !== w.tex) { crisp(w, false); const tx = new THREE.CanvasTexture(crispOf(cv)); tx.colorSpace = THREE.SRGBColorSpace; w.qdCrisp = { of: w.tex, tex: tx, drawn: w.tex.drawn }; }
      else if (w.qdCrisp.drawn !== w.tex.drawn) { crispOf(cv, w.qdCrisp.tex.image); w.qdCrisp.tex.needsUpdate = true; w.qdCrisp.drawn = w.tex.drawn; }
      if (w.sprite.material.map !== w.qdCrisp.tex) { w.sprite.material.map = w.qdCrisp.tex; w.sprite.material.needsUpdate = true; }
    } else if (!on && w.qdCrisp) { if (w.sprite.material.map === w.qdCrisp.tex) { w.sprite.material.map = w.tex?.tex || null; w.sprite.material.needsUpdate = true; } w.qdCrisp.tex.dispose(); w.qdCrisp = null; }
  }
  function holdStill(w, on) {
    if (!w?.sprite) return;
    const b = S.stills?.get(w);
    if (on && b && !w.qdStill) { const tx = new THREE.CanvasTexture(crispOf(b.cv)); tx.colorSpace = THREE.SRGBColorSpace; w.qdStill = { tex: tx, was: w.sprite.material.map }; w.sprite.material.map = tx; w.sprite.material.needsUpdate = true; }
    if (!on && w.qdStill) { w.sprite.material.map = w.tex?.tex || w.qdStill.was; w.sprite.material.needsUpdate = true; w.qdStill.tex.dispose(); w.qdStill = null; }
  }
  function branchMove(winner) {
    const g = moveGeo(); g.handin = S.geo.handin; g.handout = S.geo.handout;   // (framed on the two where they really stand, as large as they are drawn)
    S.geo = g; S.shots = buildMove(g, winner); S.branch = winner;
  }
  const mv = { T: new THREE.Vector3() };
  function camera(now, dt) {
    st.mode = X.mode();
    if (!S || !S.shots || !MOVE_ON) return null;
    const e = (now - S.lockAt) / 1000;
    const END = S.end ?? MOVE.END; if (e >= END) return null;
    // the director's crop waits on the wide shot for the landing (out of sight)
    C.events.camera = { ...S.land };
    if (e > END - 1.2) Object.assign(C.cam, { x: S.land.x, y: S.land.y, z: S.land.z, vx: 0, vy: 0, vz: 0 });
    const r = sampleMove(S.shots, e), sh = S.cine ? null : shake(e);
    moveCam.position.set(...(sh ? add(r.pos, sh.d) : r.pos));
    moveCam.up.set(0, 1, 0);
    mv.T.set(...r.T); moveCam.lookAt(mv.T);
    moveCam.rotateZ(-(r.roll + (sh ? sh.roll : 0)));
    moveCam.fov = r.fov; moveCam.aspect = 16 / 9;
    moveCam.near = Math.max(0.05, r.dist - 60); moveCam.far = r.dist + 160;
    moveCam.updateProjectionMatrix(); moveCam.updateMatrixWorld();
    S.camE = e; S.shot = r.shot; S.fh = r.fh; S.at = r.T; S.view = r.dist > 26 ? null : { dir: r.dir, dist: r.dist };
    return moveCam;
  }

  // ---------- each frame: lights, beams, pools, props ----------
  // the levels are set by the show each step (S.light: the room's level, each spot's level, the leader's boost, the cone's
  // half angle); the boost and the angle ease, the rest is exact (so the room is back at exactly 1 at the end)
  function stepLights(t, dt) {
    st.dim = S ? S.light.dim : 1;
    for (let i = 0; i < 2; i++) {
      st.spot[i] = S ? S.light.spot[i] : 0;
      st.boost[i] = S ? lerp(st.boost[i], S.light.boost[i], Math.min(1, dt * 3)) : 0;
    }
    st.angle = lerp(st.angle, (S?.light?.angle ?? 6.0) * D2R, Math.min(1, dt * 2));
  }
  function placeSpots() {
    const g = S.geoLite || (S.geoLite = markGeo());
    const marks = [S.spotAt?.P || g.P, S.spotAt?.Y || g.Y], TOP = 11.5, LEAN = 0.9;
    const tint = S.tint || null; if (tint !== placeSpots.tint) { placeSpots.tint = tint; for (let i = 0; i < 2; i++) { spots[i].color.set(tint || (i ? 0xffe2c4 : 0xfff0d8)); beams[i].material.uniforms.qCol.value.set(tint || (i ? 0xffe4c8 : 0xfff2dc)); } poolMat.color.set(tint ? 0xffffff : 0xffc890); }
    for (let i = 0; i < 2; i++) {
      const m = marks[i], l = spots[i];
      l.position.set(m[0] + g.toward[0] * LEAN, m[1] + TOP, m[2] + g.toward[2] * LEAN);
      l.target.position.set(m[0], m[1], m[2]); l.target.updateMatrixWorld();
      l.angle = st.angle; l.penumbra = 0.45; l.intensity = 0.28 * st.spot[i] * (1 + 0.6 * st.boost[i]);
      l.updateMatrixWorld();
      // the beam: tip at the lamp, base on the floor
      const top = l.position, dir = new THREE.Vector3().subVectors(l.target.position, top), h = dir.length();
      const r = Math.tan(st.angle) * h;
      const b = beams[i]; b.position.copy(top).addScaledVector(dir, 0.5); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
      b.scale.set(r, h, r); b.material.uniforms.qH.value = 1; b.material.uniforms.qK.value = 0.30 * st.spot[i] * (1 + 0.9 * st.boost[i]);
      b.visible = st.spot[i] > 0.01;
      // the light pass's copy of the cone
      const U = lightMat.uniforms;
      U.sPos.value[i].copy(top); U.sDir.value[i].copy(dir).normalize();
      U.sCo.value[i] = Math.cos(st.angle * 1.12); U.sCi.value[i] = Math.cos(st.angle * 0.62); U.sK.value[i] = st.spot[i]; U.sB.value[i] = 0.06 + 0.30 * st.boost[i];
    }
    const c = mul(add(g.P, g.Y), 0.5);
    const mid = mul(add(marks[0], marks[1]), 0.5); pool.position.set(S.cine ? mid[0] : c[0], c[1] + 0.025, S.cine ? mid[2] : c[2]); pool.scale.setScalar(len(sub(marks[0], marks[1])) * 0.5 + 3.5);
    pool.visible = st.spot[0] + st.spot[1] > 0.01;
  }
  // F1: the room and people are lit separately, then the beams and pools are added on top
  // (Q1 fix 5) from the lock to the landing only the duel is drawn: other chatters' bubbles and every name box are hidden
  // (chat still counts and still queues), and at HIGH NOON no bubble crosses the HIGH NOON band
  let BUBL = null, bubHid = false;
  function bubbleHide(moving, noon) {
    const lay = BUBL || (BUBL = document.getElementById('bubbles'));
    if (!lay || (!moving && !noon && !bubHid)) return;
    bubHid = moving || noon;
    const cast = S ? [S.c.a?.nick, S.c.b?.nick] : [];
    for (const b of lay.children) {
      if (!b.classList.contains('bub')) continue;
      let off = false;
      if (moving && (!cast.includes(b.firstChild?.textContent) || (S?.camE || 0) < (S?.rise ?? MOVE.RISE))) off = true;   // (31 Dec 2026: the two's own lines too, until the way back up)
      if (noon && !off) { const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(b.style.transform); if (m && +m[2] < 960 && +m[2] + b.offsetHeight > 836) off = true; }
      if (b.classList.contains('qd-off') !== off) b.classList.toggle('qd-off', off);
    }
  }
  // F1: light the finished room before the full-resolution cutouts are blended.
  function lightRoom(cam) {
    const halo = X.halo();
    active.value = !!(S && halo?.depthTexture && (st.dim <= .999 || st.spot[0] >= .002 || st.spot[1] >= .002));
    if (!active.value) return;
    const r = X.renderer;
    r.getDrawingBufferSize(DU.qRes.value);
    DU.qDepth.value = halo.depthTexture; DU.qNear.value = cam.near; DU.qFar.value = cam.far;
    DU.qPersp.value = cam.isPerspectiveCamera ? 1 : 0; DU.qDec.value = X.OCU.dec.value;
    placeSpots();
    const U = lightMat.uniforms;
    U.qProjInv.value.copy(cam.projectionMatrixInverse); U.qWorld.value.copy(cam.matrixWorld); U.qDim.value = st.dim; { const c = S.shade || [1, 1, 1], q = U.qShade.value, now = performance.now(), f = 1 - Math.exp(-Math.min(100, now - (S.shadeAt || now)) / 320); S.shadeAt = now; q.set(lerp(q.x, c[0], f), lerp(q.y, c[1], f), lerp(q.z, c[2], f)); if (!S.cine) q.set(1, 1, 1); } U.qSky.value = dusk?.mesh.visible ? 1 : st.dim;
    r.render(lightQuad, quadCam);
  }
  // Q5C: light reconstruction needs the visible surface, including faces.
  // The canvas depth can't be sampled. Only while the lights run, repeat the
  // small cutout draw into a depth texture with the very same alpha/cover tests.
  let peopleDepth;
  function post(cam) {
    st.cam = cam;
    const moving = !!(S && S.lockAt && MOVE_ON && (S.phase !== 'after' || performance.now() - S.afterAt < 2000));
    if (X.labels.classList.contains('qd-move') !== moving) X.labels.classList.toggle('qd-move', moving);
    bubbleHide(moving, !!(S && S.voteAt && !S.lockAt && performance.now() - S.voteAt >= (VOTE_S - 5) * 1000));
    if (S?.plates) placePlates();
    if (S && S.voteAt && !S.result && st.mode === 'page') leaderPoses(performance.now()); else if (S?.gun) S.gun.style.display = 'none';
    if (!active.value) {
      if (peopleDepth) { peopleDepth.dispose(); peopleDepth = null; DU.qPeople.value = DU.qCoverage.value = null; }
      if (bits.some((b) => b.at)) { pool.visible = beams[0].visible = beams[1].visible = false; const r = X.renderer, ac = r.autoClear; r.autoClear = false; r.render(ov, cam); r.autoClear = ac; }   // (the loser bursting out of the snow, lights on again)
      return;
    }
    const r = X.renderer, size = r.getDrawingBufferSize(new THREE.Vector2());
    if (!peopleDepth || peopleDepth.width !== size.x || peopleDepth.height !== size.y) {
      peopleDepth?.dispose();
      peopleDepth = new THREE.WebGLRenderTarget(size.x, size.y, {
        format: THREE.RedFormat, depthTexture: new THREE.DepthTexture(size.x, size.y)
      });
    }
    r.setRenderTarget(peopleDepth);
    coveragePass.value = true;
    try { r.render(X.people, cam); } finally { coveragePass.value = false; r.setRenderTarget(null); }
    DU.qPeople.value = peopleDepth.depthTexture;
    DU.qCoverage.value = peopleDepth.texture;
    const ac = r.autoClear; r.autoClear = false;
    if (st.spot[0] + st.spot[1] > 0.01) r.render(ov, cam);
    r.autoClear = ac;
  }

  // (Q1 fix round 2) the screen texts are made once, at warm-up, and stay in the page nearly invisible as their own layers:
  // the first paint of the 150 px neon "wins!" with its glows took one 170-250 ms frame at the landing (headless Edge;
  // HIGH NOON's ~60 ms at its start). Shown by an animation, put away by cancelling it
  const TXTDEF = { noon: ['qdtxt noon', 'HIGH NOON'], draw: ['qdtxt', 'DRAW!'], bang: ['qdtxt bang', 'BANG!'], splat: ['qdtxt bang', 'SPLAT!'],
    mwah: ['qdtxt win', 'Mwah!'], winP: ['qdtxt win p', 'Pepe wins!'], winY: ['qdtxt win', 'Yee wins!'] };
  const TXT = {};
  const txt = (k) => TXT[k] || (TXT[k] = el(TXTDEF[k][0] + ' qdpre', TXTDEF[k][1]));
  function showTxt(k, frames, opts, top = '') {
    const e = txt(k); e.style.top = top;   // (V3: DRAW! and SPLAT! higher, clear of the winner's hat)
    for (const a of e.getAnimations()) a.cancel();
    e.animate(frames, opts);
    return { remove: () => { for (const a of e.getAnimations()) a.cancel(); } };
  }
  // the BANG, the fall, smoke and snow, in the move's time e (s after the lock)
  function stepProps(t, dt) {
    if (!S) return;
    if (S.cine) { stepLoves(t); const w = S.weedAt ? (t - S.weedAt) / 3600 : -1; weed.visible = w > 0 && w < 1; if (weed.visible) { const m = S.geo || markGeo(), P = m.P.at || m.P, u = m.sea < 0 ? 1 - w : w; weed.position.set(P[0] - 3 + (len(sub(m.Y.at || m.Y, P)) + 6) * u, P[1] + 0.2 + Math.abs(Math.sin(w * 9)) * 0.16, P[2] + 0.5 * (m.sea || 1)); weed.material.rotation = (m.sea < 0 ? 1 : -1) * w * 14; } return; }
    const g = S.geo, e = S.lockAt ? (t - S.lockAt) / 1000 : -1;
    // the tumbleweed at HIGH NOON (page camera): rolls across between the two, just behind them
    if (S.voteAt && !S.lockAt) {
      const ve = (t - S.voteAt) / 1000 - (VOTE_S - 5);
      if (ve > 0 && ve < 4.2) {
        const gl = S.geoLite || (S.geoLite = markGeo()), u = ve / 4.2, span = len(sub(gl.P, gl.Y)) + 4;
        const x = gl.P[0] - 2 + span * u;
        weed.visible = true; weed.position.set(x, gl.P[1] + 0.2 + Math.abs(Math.sin(u * 9)) * 0.14, gl.P[2] - 0.5);
        weed.material.rotation = -u * 14;
      } else weed.visible = false;
    } else weed.visible = false;
    if (!S.branch || e < 0) return;
    const win = S.branch === 'P' ? S.c.a : S.c.b, lose = win === S.c.a ? S.c.b : S.c.a;
    if (!win?.feet || !lose?.feet) return;
    const L = g[other(S.branch)], to = flat(g, S.branch, other(S.branch)), fe = e - MOVE.SHOT, b = ballAt(g, S.branch, e);
    // the shot: the hand throws (or the muzzle flashes), the ball or bullet flies with a trail
    if (fe > 0 && !S.shotAt) { S.shotAt = t; win.pose = (tt) => ({ tilt: (win === S.c.a ? 1 : -1) * 20 * Math.exp(-(tt - t) / 260), bob: 0 }); burst(b, HOLIDAY ? 8 : 5, HOLIDAY ? 0.16 : 0.4, 1.1, 0.7); }
    heroShot.visible = fe > -0.25 && e < MOVE.BANG;
    if (heroShot.visible) {
      heroShot.position.set(...b); heroShot.scale.setScalar((HOLIDAY ? 0.2 : 0.17) * clamp01((fe + 0.25) / 0.2));
      if (HOLIDAY) heroShot.rotation.y += dt * 4; else heroShot.rotation.set((e * 9) % 6.283, Math.atan2(-to[2], to[0]), 0, 'YXZ');
      if (fe > 0 && t - (S.trail || 0) > 45) { S.trail = t; burst(add(b, mul(to, -0.2)), 1, HOLIDAY ? 0.1 : 0.2, 0.12, HOLIDAY ? 0.6 : 0.8); }
    }
    if (!HOLIDAY) {
      flash.visible = fe > 0 && fe < 0.3 && !(fe > 0.09 && fe < 0.13);   // (a strobe: on, a flicker, on again)
      if (flash.visible) { flash.position.set(...add(ballAt(g, S.branch, MOVE.SHOT), mul(to, 0.1))); const sz = 1.5 + Math.sin(fe / 0.3 * Math.PI); flash.scale.set(sz, sz, 1); flash.material.rotation = fe * 3; flash.material.opacity = 1 - 0.6 * (fe / 0.3); }
      if (fe > 0 && fe < 0.25) S.light.boost[S.branch === 'P' ? 0 : 1] = 2.2 - 4.8 * fe;
    }
    const he = e - MOVE.BANG; if (he < 0) return;
    const [back, high] = flungAt(e), down = clamp01((he - 0.95) / 0.12), side = lose === S.c.a ? -1 : 1, spot = add(L.at, mul(to, 2.3));   // (where the loser comes down)
    if (!S.hitAt) {
      S.hitAt = t; holdStill(lose, false);
      const f = add(L.at, mul(UP, L.mid)); burst(f, 26, HOLIDAY ? 0.34 : 0.5, 3.4, 1.0, mul(to, 1.2));
      if (HOLIDAY) lensSnow();
      lose.down = true;   // (a rider leaves the chair)
      S.stills?.get(lose) && holdStill(lose, true);
      react(8, ['😮', '🤯', '👏', '💀', '🔥'], 2600);
    }
    // the light goes along with the loser
    (S.spotAt ||= {})[other(S.branch)] = add(L.at, mul(to, back));
    const drop = L.seat ? L.seat * (1 - clamp01(he) ** 2) + 0.35 * Math.sin(Math.PI * clamp01(he)) : 0;   // (from the seat, over the wheels)
    const px = back / C.k / (lose.s || 1), py = (high + drop) / C.k / (lose.s || 1);
    if (HOLIDAY) lose.pose = () => ({ dx: side * px, bob: py, tilt: side * (40 * Math.sin(Math.PI * clamp01(he)) + 14 * down) });
    if (down > 0 && !S.landed) { S.landed = t; burst([spot[0], 0.1, spot[2]], 16, HOLIDAY ? 0.3 : 0.5, 2.0, 0.9); }
    if (!HOLIDAY) {
      // the loser turns head over heels and lies flat on the floor (a floor-aligned plane, in the room's perspective)
      if (!S.fallen && lose.sprite?.material?.map) {
        S.fallen = lose; lose.pose = null; lose.qdCut = 1.1;   // (the picture goes, an empty wheelchair stays)
        floorMat.map = lose.sprite.material.map; floorMat.needsUpdate = true;
        fallen.scale.set(Math.abs(lose.sprite.scale.x) * (lose.flip ? -1 : 1), Math.abs(lose.sprite.scale.y), 1);
        S.fallYaw = Math.atan2(g.sea * g.toward[0], g.sea * g.toward[2]);   // (its face to the hit's camera)
      }
      if (S.fallen) {
        const k = clamp01(he / 1.05), bounce = k >= 1 ? Math.exp(-(he - 1.05) * 6) * Math.sin((he - 1.05) * 18) * 0.14 : 0, p = sub(add(L.at, mul(to, back)), mul([Math.cos(S.fallYaw), 0, -Math.sin(S.fallYaw)], L.pic));   // (the visible face, not the sheet's middle, lands in the light)
        fallen.visible = true; fallen.position.set(p[0], L.at[1] + 0.03 + high + drop, p[2]);
        fallen.rotation.set(-(k * 1.42) + bounce, S.fallYaw, 0, 'YXZ');
      }
      return;
    }
    // the holiday version: buried where they come down, only the hat out
    const pe = he - 0.95; if (pe <= 0) return;
    const k = clamp01(pe / 0.95), grow = 1 - (1 - k) ** 3, sp = lose.sprite, LH = Math.abs(sp.scale.y), s = Math.max(0.05, grow), base = L.at[1];
    pile.visible = true; pile.position.set(spot[0], base, spot[2]);
    const cp = (st.cam || moveCam).position; pile.rotation.set(0, Math.atan2(cp.x - spot[0], cp.z - spot[2]), 0);
    pile.scale.set(s * LH * 0.62 / 0.62, s * LH * 0.62 / 0.55, s * LH * 0.42 / 0.62);
    lose.qdCut = S.hatTex && S.hatTex !== 'none' ? 1.1 : 0.62 * grow; S.buried = lose;
    if (grow > 0.9) {   // grown: the body goes, the hat stays on the pile's top (made once from the still: the visible top 42%)
      if (!S.hatTex) {
        const b = S.stills?.get(lose);
        if (b) {
          const hh = Math.max(4, Math.round((b.y1 - b.y0 + 1) * 0.42)), ww = b.x1 - b.x0 + 1, c = document.createElement('canvas');
          c.width = ww; c.height = hh; c.getContext('2d').drawImage(b.cv, b.x0, b.y0, ww, hh, 0, 0, ww, hh);
          S.hatTex = new THREE.CanvasTexture(crispOf(c)); S.hatTex.colorSpace = THREE.SRGBColorSpace;
          S.hatSize = [ww / (b.y1 - b.y0 + 1), hh / (b.y1 - b.y0 + 1), (b.y1 - b.y0 + 1) / b.h];   // (width, height in visible heights; visible / card)
          S.hatFlip = lose.flip;
        } else S.hatTex = 'none';
      }
      if (S.hatTex !== 'none') {
        if (hat.material.map !== S.hatTex) { hat.material.map = S.hatTex; hat.material.needsUpdate = true; }
        const VH = LH * S.hatSize[2], top = base + s * LH * 0.62, hx = cp.x - spot[0], hz = cp.z - spot[2], hl = Math.hypot(hx, hz) || 1, hd = pile.scale.z * 0.62 * 0.34;
        hat.visible = true; hat.position.set(spot[0] + hx / hl * hd, top - 0.15 * LH, spot[2] + hz / hl * hd);
        hat.scale.set(S.hatSize[0] * VH * (S.hatFlip ? -1 : 1), S.hatSize[1] * VH, 1);
      }
    }
  }
  // snow on the lens when it hits: a few flat blobs that slide off
  let LENS = null;
  function lensSnow() {
    if (!LENS) {
      LENS = el('qdlens'); const c = document.createElement('canvas'); c.width = 480; c.height = 270; c.style.cssText = 'width:100%;height:100%;image-rendering:pixelated'; const g = c.getContext('2d');
      const px = (x, y, r) => { for (let yy = -r; yy <= r; yy += 2) { const h = Math.floor(Math.sqrt(Math.max(0, r * r - yy * yy)) / 2) * 2; g.fillRect(Math.round(x / 2) * 2 - h, Math.round((y + yy) / 2) * 2, h * 2, 2); } };
      const lumps = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.28 + Math.random() * 0.2, x = 240 + Math.cos(a) * (218 + Math.random() * 34), y = 135 + Math.sin(a) * (122 + Math.random() * 20), r = 7 + Math.random() * 15; return Array.from({ length: 5 }, () => [x + (Math.random() - 0.5) * r * 1.7, y + (Math.random() - 0.5) * r * 1.1, Math.round(r * (0.45 + Math.random() * 0.5))]); });
      for (const [k, dy, col] of [[2, 2, '#8fa3dc'], [0, 0, '#dbe6ff'], [-3, -2, '#ffffff']]) { g.fillStyle = col; for (const l of lumps) for (const [x, y, r] of l) if (r + k > 1) px(x, y + dy, r + k); }
      LENS.append(c);
    }
    for (const a of LENS.getAnimations()) a.cancel();
    LENS.animate([{ opacity: 0.95, transform: 'scale(1.06)' }, { opacity: 0.9, transform: 'scale(1)', offset: 0.12 }, { opacity: 0.8, transform: 'translateY(14px)', offset: 0.55 }, { opacity: 0, transform: 'translateY(90px)' }], { duration: 1700, easing: 'ease-in' });
  }
  function clearProps() {
    flash.visible = false; weed.visible = false; pile.visible = false; fallen.visible = false;
    heroShot.visible = false;
    for (const s of shots) { s.at = 0; s.m.visible = false; }
  }

  // ---------- the show (the crowd's SHOWS.quickdraw) ----------
  function attach(api) {
    C = api;
    const show = {
      automatic: true, small: true,
      cast(manual) {
        const beach = C.beachShows();
        const near = beach?.center('sand') || [(CLUB.P[0] + CLUB.Y[0]) / 2, CLUB.P[1]];
        const all = C.showCandidates();
        const isP = (w) => /pardner/i.test(w.emote?.name || ''), isY = (w) => /yeehaw/i.test(w.emote?.name || '');
        if (!manual) {
          const p = all.filter(isP), y = all.filter(isY);
          if (!p.length || !y.length) return null;
          return { near, a: p[0], b: y[0] };
        }
        const a = C.fillRole(isP, 'PARDNER', [], near); if (!a) return null;
        const b = C.fillRole(isY, 'YEEHAW', [a], near); if (!b) { if (beach) C.unwear(a); else C.release(a); return null; }
        return { near, a, b };
      },
      start(c) {
        const beach = C.beachShows();
        place(beach ? beachMarks(c.near) : CLUB);
        S = { c, club: !beach, ownCrowd: true, zc: ZC, phase: 'clear', votes: { p: 0, y: 0 }, voters: new Set(), seen: new Set(), floatAt: new Map(), moved: new Map(), taken: [],
          load: { P: 0, Y: 0 }, nextThrow: {}, threw: new Map(), hit: new Map(),
          lean: LEAN || (Math.random() < 0.5 ? 'P' : 'Y'), light: { dim: 1, spot: [0, 0], boost: [0, 0], angle: 6.0 } };
        S.board = makeBoard(); S.big = new Map();
        for (const w of [c.a, c.b]) w.costume ||= w.emote;   // (what they post meanwhile is what they wear afterwards, as in the fight)
        if (beach) {
          C.noGo?.add(S.zone = { x: ZC[0], y: ZC[1], rx: AT.rx, ry: AT.ry });   // (nobody takes a place there meanwhile)
          for (const [w, m] of [[c.a, AT.P], [c.b, AT.Y]]) { S.big.set(w, { bigTo: w.bigTo, slow: 1 }); C.showCast(w, m); }
          beachCrowd(performance.now(), true);
        } else {
          S.edges = EDGES?.length ? EDGES : (EDGES = edgePoints());
          for (const [w, m] of [[c.a, AT.P], [c.b, AT.Y]]) {
            S.big.set(w, { bigTo: w.bigTo, slow: w.slow });
            w.slow = (w.slow || 1) * 1.6;
            C.cast(w, C.nearestClear(m));
          }
        }
        X.labels.classList.add('qd-dim');
        return S;
      },
      step(s, t) {
        if (s !== S) return 'end';
        const { a, b } = s.c, e = t - s.start;
        if ([a, b].some((w) => C.walkers.get(w.key) !== w)) return 'end';   // (one of the two is gone, e.g. made a moderator)
        s.dt = s.lastT ? Math.min(0.1, (t - s.lastT) / 1000) : 0; s.lastT = t;
        // the camera frames the duel (page camera), drifts a little so the half minute isn't a still, and HIGH NOON pushes in
        const ve = s.voteAt ? (t - s.voteAt) / 1000 : -1, noon = ve >= VOTE_S - 5, dr = s.voteAt && !noon ? 1 : 0;
        if (!s.lockAt) C.events.camera = { x: ZC[0] + dr * 16 * Math.sin(t / 2900), y: ZC[1] - 30, z: noon ? 3.45 : 3.0 + dr * 0.14 * Math.sin(t / 4300) };   // (Q1 fix 8: the duelists ~2x bigger)
        if (!s.club && s.phase !== 'after') beachCrowd(t);
        // the newcomers wait outside (they come in when it is over); stragglers on the floor are sent to the edges
        let routed = 0;   // (each route is an A* search: at most four a step, so the start doesn't stall a frame)
        if (s.club && s.phase !== 'after') for (const w of C.walkers.values()) {
          if (isCast(w) || w.qdHeld || w.removed) continue;
          if (w.born > s.start && !w.jan) { w.qdHeld = true; w.hold = 1e6; continue; }
          // once the lights are down the crowd stands and watches: anyone idle off the floor stays put, turned to the duel
          // (their own wandering would cross the floor in the dark; the flood back at the end lets them go)
          if (s.phase !== 'clear' && !w.jan && !w.leaving && w.pause > 0 && w.pause < 1e3 && zoneR(w.x, w.y) >= 1) {
            if (!S.moved.has(w)) S.moved.set(w, { slow: w.slow });
            w.pause = 1e4; if (!w.seat && !w.group) C.face(w, ZC[0] - w.x);
          }
          if (routed >= 4) continue;
          if (!w.leaving && !w.qdEdge && !inZone(w.x, w.y) && (inZone(w.tx, w.ty) || w.path?.some((p) => inZone(p[0], p[1])))) { routed++; sendOff(w); continue; }
          if (!inZone(w.x, w.y)) continue;
          if (w.leaving) { if (s.phase !== 'clear' && !w.jan) { w.qdHeld = true; w.hold = 1e6; } continue; }   // (on the way out across the dark floor: leaves after it)
          routed++;
          if (!w.qdEdge || (w.jan && w.mopping)) sendOff(w);   // (a janny's mop strokes don't ask where they go: sent back out)
          else if (w.jan) { if (t - (w.qdSent || 0) > 1500) { w.qdSent = t; sendOff(w); } }
          else if (s.phase !== 'clear' && (!w.path?.length || w.pause > 0)) { w.qdHeld = true; w.hold = 1e6; }   // (no way out: waits out of sight)
          else if (t - (w.qdSent || 0) > 1500 && (!w.path?.length || w.pause > 0)) { w.qdSent = t; sendOff(w); }
        }
        if (s.phase === 'clear') {
          // the two walk to their marks (hurrying), everyone else to the edges; after 12 s a stuck cowboy is put there
          if (e > (s.club ? 12_000 : 16_000)) for (const w of [a, b]) if (!w.atMark) { w.x = w.tx; w.y = w.ty; w.path = []; w.atMark = true; w.pause = 9999; }
          if (a.atMark && b.atMark && e > 3000) {
            C.face(a, 1); C.face(b, -1);
            for (const w of [a, b]) { w.bigTo = DUEL_SIZE; w.slow = s.big.get(w).slow; }
            s.phase = 'dim'; s.dimAt = t; plates(true); s.plates = true; boardIcons();
          }
          return 'play';
        }
        if (s.phase === 'dim') {
          // CLACK, CLACK: the two spotlights slam on as the room reaches its dark, then the board buzzes on
          const de = t - s.dimAt;
          s.light.dim = lerp(1, dimTo(), smooth(0, 1800, de));
          // (each slams on with a short stutter, like a big lamp striking)
          for (const [i, at] of [[0, 1900], [1, 2200]]) s.light.spot[i] = de < at ? 0 : de < at + 140 ? (Math.floor((de - at) / 35) % 2 ? 0.35 : 1) : 1;
          if (de > 2450) { s.phase = 'vote'; s.voteAt = t; boardOn(); }
          updateBoard(t);
          return 'play';
        }
        testVotes(t, s.dt); volleys(t);
        const lead = s.votes.p > s.votes.y ? 0 : s.votes.y > s.votes.p ? 1 : -1;
        if (!s.result) s.light.boost = [lead === 0 ? 1 : 0, lead === 1 ? 1 : 0];
        if (ve >= VOTE_S - 5 && !s.lockAt) {
          s.light.angle = 4.9;   // the spots tighten
          if (!s.noon) { s.noon = showTxt('noon', [{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.3)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 4800, fill: 'forwards' }); }
        }
        if (ve >= VOTE_S && !s.lockAt) {
          s.phase = 'lock';
          s.noon?.remove(); s.noon = null;
          if (MOVE_ON) { startMove(t); s.light.angle = 7.4; } else s.lockAt = t;
        }
        // the grace ends: the count is final; a tie or no votes is a coin flip
        if (s.lockAt && !s.result && t - s.lockAt >= MOVE.GRACE * 1000) {
          const p = s.votes.p, y = s.votes.y;
          s.result = p === y ? { coin: true, w: Math.random() < 0.5 ? 'P' : 'Y' } : { coin: false, w: p > y ? 'P' : 'Y' };
          s.light.boost = [s.result.w === 'P' ? 1 : 0, s.result.w === 'Y' ? 1 : 0];
          for (const w of [a, b]) w.pose = null;
          if (MOVE_ON) branchMove(s.result.w);
          else s.todayAt = t;
        }
        if ((s.lockAt || ve >= VOTE_S - 4) && !s.result) sampleStills(t);
        // the loser held on its still frame from DRAW! on (its own animation flicked snowballs through the long lens)
        if (s.branch) { const me2 = (t - s.lockAt) / 1000; holdStill(s.result.w === 'P' ? b : a, me2 >= MOVE.DRAW && !s.upAt); }
        updateBoard(t);
        if (!MOVE_ON) return s.result ? todayFinish(s, t) : 'play';
        if (!s.lockAt) return 'play';
        const me = (t - s.lockAt) / 1000;
        // the close-ups' captions
        const face = me >= MOVE.FACES && me < MOVE.BRANCH ? (me < (MOVE.FACES + MOVE.BRANCH) / 2 ? 'P' : 'Y') : null;
        if (face !== (s.cap || null)) { s.capEl?.remove(); s.cap = face; s.capEl = null; if (face) { s.capEl = el(`qdname ${face === 'P' ? 'p' : 'y'}`, face === 'P' ? 'PARDNER' : 'YEEHAW'); const n = document.createElement('small'); n.textContent = (face === 'P' ? a : b).nick; s.capEl.append(n); } }
        if (s.branch && me >= 6.4) s.board?.classList.add('off');   // (the result was up for a second and a half; the move has the screen)
        // DRAW! and BANG! (screen text over the move)
        if (s.branch && me >= MOVE.DRAW && !s.drawEl) { s.drawEl = showTxt('draw', [{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.6)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.12 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 1150, fill: 'forwards' }, '905px'); }
        if (s.branch && me >= MOVE.BANG && !s.bangEl) s.bangEl = showTxt(HOLIDAY ? 'splat' : 'bang', [{ opacity: 1, transform: 'translate(-50%,-50%) scale(.6) rotate(-8deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.25) rotate(-4deg)', offset: 0.1 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.05) rotate(-4deg)', offset: 0.75 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }, '185px');
        // the winner's shot: hops for joy under the title, name and votes below it
        if (s.branch && me >= MOVE.HERO && !s.heroAt) { s.heroAt = t; const win = s.result.w === 'P' ? a : b; win.pose = (tt) => ({ tilt: 7 * Math.sin((tt - t) / 190), bob: 9 * Math.abs(Math.sin((tt - t) / 190)) }); }
        if (me >= MOVE.TITLE && !s.winEl) winTitle(s);
        if (me >= MOVE.RISE) s.bars?.classList.remove('on');
        // the lights come back up during the rise (exactly 1 at the landing), the spots and the board go out
        const up = smooth(MOVE.LIGHTS_UP[0], MOVE.LIGHTS_UP[1], me);
        s.light.dim = lerp(lerp(dimTo(), AT.beach ? 0.42 : 0.44, smooth(0.6, 2.4, me)), 1, up);   // (a little more of the room in the move: it is the backdrop)
        if (me >= MOVE.HERO) s.light.dim = Math.max(s.light.dim, lerp(s.light.dim, AT.beach ? 0.5 : 0.62, smooth(MOVE.HERO, MOVE.HERO + 1.2, me))); s.light.spot = [1 - up, 1 - up];
        if (me >= MOVE.END && s.phase !== 'after') {
          // landed on the page camera: the neon "<winner> wins!" flash, the crowd floods back and cheers
          s.phase = 'after'; s.afterAt = t;
          s.light.dim = 1; s.spotAt = null; X.labels.classList.remove('qd-dim'); plates(false); s.plates = false;
          const win = s.result.w === 'P' ? a : b; win.pose = null; win.cheerUntil = t + 3500; C.floatAt(win, '🏆', '#ffe27a');
          floodBack(t); beachFree(); react(10, ['👏', '🎉', '🏆', '🔥'], 2600);
          C.cheer?.('__quickdraw');
        }
        // the loser lies there a moment longer, then bursts out and gets up where they stood
        if (s.phase === 'after' && !s.upAt && t - s.afterAt > 2600) {
          s.upAt = t; const lose = s.result.w === 'P' ? b : a, g = s.geo, p = add(g[other(s.result.w)].at, mul(flat(g, s.result.w, other(s.result.w)), 2.3));
          burst([p[0], 0.5, p[2]], 22, HOLIDAY ? 0.3 : 0.45, 2.6, 0.9); restoreLoser(); S.branch = null; standCast(false); C.floatAt(lose, '😳', '#ffb3c8');
        }
        if (s.phase === 'after' && t - s.afterAt > AFTER) { s.over = true; return 'end'; }
        return 'play';
      },
      end(s) { finish(s); },
    };
    return show;
  }
  const dimTo = () => (AT.beach ? DIM_BEACH : DIM_CLUB);
  function restoreLoser() {
    if (!S) return;
    for (const w of [S.c.a, S.c.b]) { if (w && S.hitAt) { w.down = false; w.pose = null; } crisp(w, false); }
    if (S.fallen) { S.fallen.qdCut = null; S.fallen.pose = null; S.fallen = null; }
    if (S.buried) { S.buried.qdCut = null; S.buried.pose = null; S.buried.hidden = false; S.buried = null; }
    hat.visible = false; if (S.hatTex && S.hatTex !== 'none') S.hatTex.dispose(); S.hatTex = null;
    for (const w of [S.c.a, S.c.b]) holdStill(w, false);
    clearProps();
  }
  // the old flat finish (?qdmove=0): DRAW!, BANG!, the loser spins down, with the vote's winner
  // V3 (owner, 22 Dec 2026): "it should say pepe wins", "fireworks or light effects would be cool" (3d-fireworks.js listens)
  function winTitle(s) {
    const side = s.result.w;
    const ms = MOVE_ON ? (MOVE.END - MOVE.TITLE) * 1000 + AFTER : 8200;
    s.winEl = showTxt(side === 'P' ? 'winP' : 'winY', [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.08)', offset: 0.03 }, { opacity: .55, offset: 0.05 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.07 }, { opacity: 1, offset: 0.95 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
    const p = s.votes.p, y = s.votes.y, w = side === 'P' ? s.c.a : s.c.b;
    s.subEl = el('qdsub'); s.subEl.textContent = `${w.nick} · ${s.result.coin ? (p + y ? `${p} : ${y}, a coin decided` : 'by coin flip') : `${side === 'P' ? p : y} of ${p + y} votes`}`;
    s.subEl.animate([{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.95 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
    window.dispatchEvent(new CustomEvent('club-moment', { detail: { kind: 'duelwin', side, ms } }));
  }
  function todayFinish(s, t) {
    const { a, b, near } = s.c, e = t - s.todayAt;
    if (!s.draw && e > 400) s.draw = C.evEl('banner draw', 'DRAW!', near[0], near[1] - C.personH(near[1]) * 2.2, 99999);
    if (e > 1400 && !s.bang) {
      s.draw?.remove();
      s.win = s.result.w === 'P' ? a : b; s.lose = s.result.w === 'P' ? b : a;
      s.bang = C.evEl('banner bang', HOLIDAY ? 'SPLAT!' : 'BANG!', s.win.x, s.win.y - C.personH(s.win.y) * 1.5, 99999);
      C.floatAt(s.win, HOLIDAY ? '❄️' : '🔫', '#ffe27a');
    }
    if (s.bang) {
      const d = (e - 1400) / 1000;
      s.lose.pose = () => ({ tilt: Math.min(90, d * 260), bob: -Math.min(6, d * 10), sx: d < 1.6 ? Math.cos(d * 14) : 1 });   // (V3: lies still under the winner's title)
      if (d > 1.6 && !s.winEl) { winTitle(s); s.bang.style.display = 'none'; s.board?.classList.add('off'); }   // (V3: at the beach too)
      if (d > 1.6 + 8.2) { s.over = true; return 'end'; }
    }
    return 'play';
  }
  // the end, finished or interrupted: everything back exactly as it was
  function finish(s) {
    if (!s || s !== S) return;
    s.noon?.remove(); s.drawEl?.remove(); s.bangEl?.remove(); s.flashIn?.remove(); s.draw?.remove(); s.bang?.remove(); s.gun?.remove(); s.capEl?.remove(); s.bars?.remove(); LENS?.getAnimations().forEach((a) => a.cancel());
    const winEl = s.winEl, subEl = s.subEl; if (winEl) setTimeout(() => { winEl.remove(); subEl?.remove(); }, s.over ? 400 : 0);
    if (winEl && !s.over) window.dispatchEvent(new CustomEvent('club-moment', { detail: { kind: 'duelend' } }));   // (cut short: the lights fade with the title)
    const board = s.board; if (board) { board.classList.remove('on', 'shake', 'mini'); board.classList.add('off'); restBoard(board); }   // (kept, invisible, for the next one)
    for (const d of layer.querySelectorAll('.qdvote')) d.remove();
    restoreLoser();
    plates(false);
    X.labels.classList.remove('qd-dim');
    for (const w of [s.c.a, s.c.b]) {
      if (!w) continue;
      w.pose = null; w.qdCut = null; w.hidden = false; w.qdFoe = null; w.qdAxis = null;
      const was = s.big?.get(w); if (was) { w.bigTo = was.bigTo; if (!was.bigTo) w.bigTo = 1; w.slow = was.slow; }
    }
    if (s.phase !== 'after') { floodBack(performance.now()); beachFree(); }
    dusk?.step(0, false);
    for (const w of C.walkers.values()) { w.qdEdge = false; if (w.qdHeld) { w.qdHeld = false; w.hold = 0.2 + Math.random() * 2; } if (w.qdNear) { w.qdNear = false; w.hidden = false; } }
    X.labels.classList.remove('qd-move'); bubHid = true; S = null; bubbleHide(false, false);
    if (C.events.camera) C.events.camera = null;
    C.showRelease(s.c.a); C.showRelease(s.c.b);
    S = null;
    st.cam = null; st.dim = 1; st.spot = [0, 0]; st.boost = [0, 0];
  }
  // Q5B: 3d-crowd handles interruption and the director action together, including during the move.
  // each frame before the crowd steps: the lights' levels and the props
  // (31 Dec 2026) in the move nobody stands between the lens and the two: whoever is nearer than what the shot looks at, and in the
  // picture, is left out until the shot has passed (they are spectators; those behind the two stay)
  function nearCamera() {
    const inMove = st.mode === 'qd' && !!S?.view, cp = moveCam.position;
    if (!inMove && !S?.nearAny) return;
    S.nearAny = false;
    for (const w of C.walkers.values()) {
      if (isCast(w)) continue;
      let hide = false;
      if (w.feet && inMove) {
        const d = sub([w.feet.x, w.feet.y + 0.7, w.feet.z], V(cp)), along = dot(d, S.view.dir), off = len(sub(d, mul(S.view.dir, along)));
        hide = along > -1.5 && along < S.view.dist + (w.qdNear ? 0.5 : 0.1) && off < 1.6 + along * 0.62;
      }
      // and nobody where the loser comes down
      if (w.feet && S.branch && S.camE > MOVE.SHOT && S.camE < MOVE.RISE + 1) { const l = other(S.branch), p = add(S.geo[l].at, mul(flat(S.geo, S.branch, l), 2.3)); hide ||= Math.hypot(w.feet.x - p[0], w.feet.z - p[2]) < 2.3; }
      if (!w.qdNear && !w.hidden && hide) { w.qdNear = true; w.hidden = true; }
      else if (w.qdNear && !hide) { w.qdNear = false; w.hidden = false; }
      if (w.qdNear) S.nearAny = true;
    }
  }
  // V3 (owner, 22 Dec 2026): each duelist faces the other. A wheelchair turns to the opponent; in the club the flat emotes
  // stand in the room, turned STAND degrees from the viewer toward each other, and don't follow the camera round
  function standCast(on) {
    if (!S) return;
    const { a, b } = S.c, g = S.geo || (S.duo ||= (() => { const m = markGeo(); return { ...m, P: { at: m.P }, Y: { at: m.Y } }; })()), e = S.lockAt ? (performance.now() - S.lockAt) / 1000 : 0, turn = S.cine ? { P: STANCE, Y: STANCE } : cardAngles(e, S.branch);
    for (const [k, w, foe] of [['P', a, b], ['Y', b, a]]) {
      if (!w || !foe) continue;
      w.qdFoe = on ? foe : null;
      if (!on) { w.qdAxis = null; continue; }
      const v = cardAxis(g, k, turn[k]);
      w.qdAxis = (w.qdAxis || new THREE.Vector3()).set(v[0], v[1], v[2]);
    }
  }
  function frame(now, dt) {
    if (S) nearCamera();
    if (S) standCast(S.cine ? S.stand : !!S.voteAt && !S.upAt);
    // the two stay at 1.5x (the crowd's supporter check sets every size back to 1 or the supporter's every 5 s; this runs
    // before the crowd's step, so the size never drifts)
    // (V3: the winner grows under the title, until it goes)
    if (S?.winEl && S.phase === 'after') { const w = S.result.w === 'P' ? S.c.a : S.c.b; if (w) w.bigTo = 1.9 * Math.min(2.5, Math.max(1, S.big?.get(w)?.bigTo || 1)); }
    if (S?.plates) for (const w of [S.c.a, S.c.b]) if (w) w.bigTo = DUEL_SIZE * Math.min(2.5, Math.max(1, S.big?.get(w)?.bigTo || 1));
    const inMove = !!S?.shots && S.phase !== 'after';
    dusk?.step(now, inMove && !!AT.beach);
    if (S) for (const w of [S.c.a, S.c.b]) crisp(w, inMove);
    stepLights(now, dt); stepShots(now); stepBits(now);
    if (S) stepProps(now, dt);
    else if (st.dim < 1 || st.spot[0] > 0 || st.spot[1] > 0) { /* fading back after an interruption: post() keeps drawing */ }
  }
  // the Quickdraw state for tests and the panel's "Now"
  const info = () => S ? { inZone: [...C.walkers.values()].filter((w) => !isCast(w) && !(w.hold > 0) && inZone(w.x, w.y)).length, held: [...C.walkers.values()].filter((w) => w.qdHeld).length, phase: S.phase, club: S.club, votes: { ...S.votes }, voters: S.voters.size, result: S.result, branch: S.branch || null, camE: S.camE ?? null,
    dim: +st.dim.toFixed(3), spots: st.spot.map((v) => +v.toFixed(2)), test: TEST, holiday: HOLIDAY } : { phase: 'idle', dim: +st.dim.toFixed(3), spots: st.spot.map((v) => +v.toFixed(2)) };
  // three.js programs made at load (the pool, beams and light pass in the overlay scene; the props with the people)
  function warm(cam) {
    try {
      if (C && !EDGES) EDGES = edgePoints();
      makeBoard();
      for (const k of Object.keys(TXTDEF)) txt(k);
      for (const o of [pool, ...beams, flash, heroShot, bits[0].m]) o.visible = true;
      X.renderer.compile(ov, cam);
      const vis = props.children.map((o) => o.visible); props.children.forEach((o) => { o.visible = true; });
      X.renderer.compile(X.people, cam);
      // (Q1 fix 9: and with the move's perspective camera, compiled and drawn once into a small target)
      moveCam.position.set(5.9, 1.2, 9); moveCam.lookAt(5.9, 0.4, 6); moveCam.updateProjectionMatrix(); moveCam.updateMatrixWorld();
      X.renderer.compile(X.people, moveCam); X.renderer.compile(ov, moveCam);
      const rt = new THREE.WebGLRenderTarget(64, 36), was = X.renderer.getRenderTarget();
      X.renderer.setRenderTarget(rt); X.renderer.render(X.people, moveCam); X.renderer.render(ov, moveCam); X.renderer.setRenderTarget(was); rt.dispose();
      props.children.forEach((o, i) => { o.visible = vis[i]; });
      for (const o of [pool, ...beams, flash, heroShot, bits[0].m]) o.visible = false;
      if (dusk) { dusk.mesh.visible = true; X.renderer.compile(dusk.mesh, moveCam, X.scene); dusk.mesh.visible = false; }
      X.renderer.compile(lightQuad, quadCam);
      X.ready?.add(lightQuad, ov);
    } catch (e) { console.warn('quickdraw warm', e); }
  }
  // F1: keep rings, held props and other people in the same light as the cast.
  // Patch once on insertion, before warm-up. The flash remains in the overlay.
  if (X.halo()) {
    const patched = new WeakSet();
    function patch(o) {
      const m = o.material;
      if (!m || patched.has(m) || !(m.isSpriteMaterial || m.isMeshBasicMaterial || m.userData.qdLit)) return;
      patched.add(m);
      const pull = m.userData.qdPull = { value: 0 };
      const compile = m.onBeforeCompile, key = m.customProgramCacheKey();
      m.customProgramCacheKey = () => key + '|qd-light';
      m.onBeforeCompile = function (shader, r) { compile.call(this, shader, r); lightActor(shader); shader.uniforms.qPull = pull;
        if (RESTING && o.isSprite && shader.uniforms.center) shader.uniforms.center = { value: o.center }; };   // P6: three.js sends the material's default anchor, then the sprite's own: now the same one, sent once
      m.needsUpdate = true;   // F1: the armband batch may already have a compiled program.
    }
    X.people.traverse(patch);
    X.people.addEventListener('childadded', e => e.child.traverse(patch));
  }
  // ---------- the same dark room, spotlights and camera for another show with two people (31 Dec 2026: Kiss Cam) ----------
  // cine(a, b, { near }): a left, b right. Null when the stage is taken. The show sets light (dim, spot [0..1, 0..1], angle), aims the lights
  // (aim), starts a move made of shots (move) and must call close().
  const loves = []; let loveN = 0, backHeart = null;   // (backHeart: the large one behind the two)
  function love(p, o) {
    if (!loves.length) for (let i = 0; i < 48; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.layers.set(2); m.visible = false; m.frustumCulled = false; ov.add(m); loves.push({ m, at: 0 }); }
    const l = loves[loveN++ % loves.length]; Object.assign(l, { at: performance.now(), p, v: [0, 0.8, 0], size: 0.25, life: 1800, sway: Math.random() * 6, op: 1, ...o }); if (l.m.material.map !== o.map) { l.m.material.map = o.map; l.m.material.needsUpdate = true; }
  }
  function stepLoves(t) {
    for (const l of loves) { const e = l.at ? (t - l.at) / 1000 : 0, k = e * 1000 / l.life; l.m.visible = !!l.at && k < 1; if (!l.m.visible) { l.at = 0; continue; }
      const d = (1 - Math.exp(-1.6 * e)) / 1.6; l.m.position.set(l.p[0] + l.v[0] * d + 0.09 * Math.sin(e * 3 + l.sway), l.p[1] + l.v[1] * d + 0.12 * e, l.p[2] + l.v[2] * d); const z = l.size * Math.min(1, k * 7) * (1 + 0.1 * Math.sin(e * 7 + l.sway)); l.m.scale.set(z * 1.1, z, 1); l.m.material.opacity = l.op * Math.min(1, (1 - k) * 2.6); l.m.material.rotation = 0.22 * Math.sin(e * 2.4 + l.sway); }
  }
  function cine(a, b, { near }) {
    if (S || !C || !X.halo()) return null;
    const beach = !!C.beachShows();
    place({ P: [near[0] - 30, near[1]], Y: [near[0] + 30, near[1]], rx: 1, ry: 1, beach });
    const me = S = { cine: true, c: { a, b }, club: !beach, phase: 'cine', votes: { p: 0, y: 0 }, voters: new Set(), moved: new Map(), light: { dim: 1, spot: [0, 0], boost: [0, 0], angle: 6 }, stand: false, rise: 1e9, end: 1e9 }, live = () => S === me;
    X.labels.classList.add('qd-dim'); lightMat.uniforms.qShade.value.set(1, 1, 1);
    return {
      get live() { return live(); }, light: me.light, get e() { return live() && me.lockAt ? (performance.now() - me.lockAt) / 1000 : -1; }, get geo() { return me.geo; }, get view() { return me.fh || 3; }, get look() { return me.at || me.geo.C; }, shade(c) { me.shade = c; }, el: (cls, html) => el(cls, html), love, k: C.k,
      cast(p, y) { me.c = { a: p, b: y }; },
      behind(map, size, op) { if (!backHeart) { backHeart = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, toneMapped: false })); backHeart.layers.set(2); props.add(backHeart); } backHeart.visible = size > 0 && !!me.geo && !!st.cam; if (!backHeart.visible) return;
        const g = me.geo, F = mul(add(faceAt(g, 'P'), faceAt(g, 'Y')), 0.5), d = norm(sub(F, V(st.cam.position))); backHeart.position.set(...add(add(F, mul(d, 1.2)), [0, 0.30 * size, 0])); backHeart.scale.set(size * 1.1, size, 1); backHeart.material.opacity = op; if (backHeart.material.map !== map) { backHeart.material.map = map; backHeart.material.needsUpdate = true; } }, tint(c) { me.tint = c; }, still(t) { if (live()) sampleStills(t); }, weed(t) { me.weedAt = t; },
      aim(i, x, y) { const h = X.hAt(x, y); (me.spotAt ||= {})[i ? 'Y' : 'P'] = V(X.posAt(x, y, h ?? 0.04)); },
      // make(g) -> shots; end, rise: seconds; the page camera lands at zoom z on the two
      move(t, make, end, rise, z) {
        if (!live() || !MOVE_ON) return false;
        const g = moveGeo(), fr = { x: C.cam.x, y: C.cam.y, z: C.cam.z }, yF = g.C[1] + 0.8, fit = (v, h, n) => Math.max(h, Math.min(n - h, v));
        g.handin = pageView(g.pc, fr, yF); me.land = { x: fit(near[0], 960 / z, 1920), y: beach ? near[1] - 60 : fit(near[1] - 90, 540 / z, 1080), z }; g.handout = pageView(g.pc, me.land, yF);
        Object.assign(me, { geo: g, shots: make(g), end, rise, lockAt: t, stand: true }); me.bars = el('qdbars'); requestAnimationFrame(() => me.bars?.classList.add('on'));
        const f = el('qdflash'); f.animate([{ opacity: 0.4 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }).onfinish = () => f.remove(); return true;
      },
      bars(on) { me.bars?.classList.toggle('on', on); }, title: (key, frames, opts, top) => showTxt(key, frames, opts, top),
      landed(t) { if (!live()) return; me.phase = 'after'; me.afterAt = t; me.stand = false; for (const w of [me.c.a, me.c.b]) { crisp(w, false); holdStill(w, false); } },
      close() {
        if (!live()) return;
        me.bars?.remove(); if (backHeart) backHeart.visible = false; for (const l of loves) { l.at = 0; l.m.visible = false; } weed.visible = false; dusk?.step(0, false);
        for (const w of [me.c.a, me.c.b]) if (w) { holdStill(w, false); crisp(w, false); w.qdFoe = null; w.qdAxis = null; }
        for (const w of C.walkers.values()) if (w.qdNear) { w.qdNear = false; w.hidden = false; }
        X.labels.classList.remove('qd-dim', 'qd-move'); bubHid = true; S = null; bubbleHide(false, false); place(CLUB);
        if (C.events.camera) C.events.camera = null;
        st.cam = null; st.dim = 1; st.spot = [0, 0]; st.boost = [0, 0];
      },
    };
  }
  return { attach, cine, vote, redirect, camera, frame, lightRoom, lightActor, post, info, warm, get running() { return !!S; }, get lit() { return active.value; }, get moving() { return !!S?.shots && st.mode === 'qd'; }, holiday: HOLIDAY, test: TEST };
}
