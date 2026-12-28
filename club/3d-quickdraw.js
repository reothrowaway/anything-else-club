// OPUS-Q1 (11 Dec 2026, owner): Quickdraw becomes a chat vote in the live 3D club (storyboard v4,
// drafts/qd/storyboard-v4.png). When the show starts the floor clears, the lights go down, two spotlights come up over
// fixed marks beside the medallion, a neon scoreboard counts every PARDNER / YEEHAW typed in DGG and Kick chat for 30 s
// (+5 s grace for the stream delay), and the winner gets a live 3D camera move (crash-zoom, DRAW!, BANG, a speed-ramped
// orbit, a rise past the mirror ball back to the page camera). At the beach: the vote and the board, then today's finish.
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

// the move's clock, in seconds from the lock (the end of the 30 s window)
export const MOVE = { D0: 600, GRACE: 5, BRANCH: 5.2, BANG: 7.95, FALL: 8.1, LIGHTS_UP: [13.5, 16.3], END: 16.6 };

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
function keyPT(t, P, T, fov, roll = 0, stop = false) {
  const d = sub(T, P), dist = len(d), dir = mul(d, 1 / dist);
  return { t, T, yaw: Math.atan2(dir[0], -dir[2]), pitch: Math.asin(-dir[1]), ld: Math.log(dist), lf: Math.log(2 * dist * Math.tan(fov * D2R / 2)), roll: roll * D2R, stop };
}
function keyView(t, v, dist, stop = true) {
  return { t, T: v.F, yaw: v.yaw, pitch: v.pitch, ld: Math.log(dist), lf: Math.log(v.fh), roll: 0, stop };
}
function keyAim(t, T, yawDeg, pitchDeg, dist, fh, roll = 0, stop = false) {
  return { t, T, yaw: yawDeg * D2R, pitch: pitchDeg * D2R, ld: Math.log(dist), lf: Math.log(fh), roll: roll * D2R, stop };
}
// g: { C, P, Y (the marks on the floor), ball, up, toward (level, toward the page camera), H (a cowboy's height, m),
//      handin, handout (pageView results) }
// The shared opening (both outcomes, before the winner is known): from the page framing far away with a narrow lens,
// a dolly-zoom crash dive onto the medallion that settles high over it while the last votes land
export function sharedKeys(g) {
  const up = g.up, C = g.C;
  return [
    keyView(0, g.handin, MOVE.D0, false),   // (Q1 fix 9: not a stop: the crash dive starts at speed under the white flash)
    keyAim(1.7, add(C, mul(up, 0.6)), 0, 40, 55, 9.0),
    keyAim(3.1, add(C, mul(up, 0.7)), 0, 60, 10, 6.8),
    keyAim(MOVE.BRANCH, add(C, mul(up, 0.8)), 0, 67, 7.2, 6.2, 0, true),
  ];
}
// the winner's branch, in the duel's own frame: u from the loser to the winner (level), the toward-viewer axis and up.
// One branch serves both winners: the PARDNER win is the YEEHAW win mirrored (u flips; the roll flips with it). The rise
// past the mirror ball and the landing are in the room's own coordinates (the ball doesn't mirror)
export function branchKeys(g, winner) {
  const Wm = winner === 'P' ? g.P : g.Y, Lm = winner === 'P' ? g.Y : g.P, up = g.up, wv = g.toward, H = g.H;
  // (Q1 fix 1, 3, 4: every shot is framed from the cutouts' real size: H = their height, the card widths from the page;
  // the club's cutouts stand ~0.8 m tall at 1.5x, and a wide emote's card can be three times as wide)
  // (a card is as wide as the emote's box, often three times its height with transparent sides: the figure itself is
  // about as wide as it is tall, so the framing uses at most 1.2 x the height)
  // V3: a rider sits WS up in a wheelchair (LS for the loser): the figure is the chair and the face, so the winner's shots are
  // framed on that whole height and at least the chair's width, and the loser's head is looked for at seat height
  const WS = (winner === 'P' ? g.PS : g.YS) || 0, LS = (winner === 'P' ? g.YS : g.PS) || 0, HW = H + WS;
  const WW = Math.max(Math.min((winner === 'P' ? g.PW : g.YW) || H, 1.2 * H), 1.9 * WS);
  const u = norm(sub([Wm[0], 0, Wm[2]], [Lm[0], 0, Lm[2]]));
  const L = Math.hypot(Wm[0] - Lm[0], Wm[2] - Lm[2]);
  const s = Math.sign(dot(cross(u, up), wv)) || 1;   // +1 right-handed (YEEHAW on the right), -1 mirrored
  const at = (base, lu, ly, lw) => add(add(add(base, mul(u, lu)), mul(up, ly)), mul(wv, lw));
  const ctr = add(Wm, mul(up, 0.5 * HW));   // the winner's visible centre (its feet, half its height up)
  const tanH = (fov) => Math.tan(fov * D2R / 2);
  // the distance at which the card fills `frac` of the picture's height, and at most 80% of its width
  // (V3: `frac` was set for a figure 0.81 m tall. A taller one, or one in a wheelchair, fills more of the picture instead of
  // sending the camera back into the tables)
  const fit = (frac, fov, w) => Math.max(HW / (Math.max(frac, Math.min(0.64, frac * HW / 0.81)) * 2 * tanH(fov)), w / (0.8 * 2 * tanH(fov) * 16 / 9));
  // DRAW!: a long lens from behind the loser at the winner; the loser is a steady soft shape on the left edge (its middle
  // at 10% of the width, so it fills about the left fifth), the winner in the middle. The camera stands d behind the
  // loser and o to the side, twice the cowboys' height up, so only the loser's head and hat show, at the bottom left
  // (toward the viewer for both winners, as the hero angle and the orbit: the loser is on the left for a YEEHAW win and,
  // mirrored, on the right for a PARDNER win; on the far side the whip to BANG crossed the duel line, 120 px a frame)
  const side = wv;

  // (Q1 fix round 2: framed on the loser's visible pixels, not the card's middle: an emote's face can sit far off its
  // box's centre, and mirroring the card's middle left the YEEHAW loser off the right edge. LV = { fx, top }: the visible
  // middle across the card (0..1, as drawn: mirroring included) and the visible top (0 = card top); the camera's sideways
  // offset and height are solved so that point lands at ndc (-0.76 s, -0.34): the head and hat in the bottom corner)
  const LV = (winner === 'P' ? g.YV : g.PV) || { fx: 0.5, top: 0 };
  const lvis = (d) => add(add(Lm, mul(cross(u, up), (LV.fx - 0.5) * LCW)), mul(up, LS + H * (1 - LV.top)));
  const LCW = (winner === 'P' ? g.YW : g.PW) || H;
  const ndcOf = (pos, fov, p) => {
    const dir = norm(sub(ctr, pos)), right = norm(cross(dir, up)), upv = cross(right, dir), v = sub(p, pos), z = dot(v, dir);
    return [dot(v, right) / z / (tanH(fov) * 16 / 9), dot(v, upv) / z / tanH(fov)];
  };
  const solveDraw = (t, d, fov, roll) => {
    let o = 3, h = 2 * H;
    const at2 = (oo, hh) => add(add(sub(Lm, mul(u, d)), mul(side, oo)), mul(up, hh));
    for (let it = 0; it < 4; it++) {
      let lo = -12, hi = 12;   // the sideways offset: the visible middle at x = -0.76 s
      for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, x = ndcOf(at2(m, h), fov, lvis(d))[0] * s; if (x > -0.76) lo = m; else hi = m; }
      o = (lo + hi) / 2;
      lo = 0.3 * H; hi = 6 * H;   // the height: the visible top at y = -0.34 (a third up from the bottom)
      for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, y = ndcOf(at2(o, m), fov, lvis(d))[1]; if (y > -0.34) lo = m; else hi = m; }
      h = (lo + hi) / 2;
    }
    return keyPT(t, at2(o, h), ctr, fov, roll);
  };
  const keys = [solveDraw(6.3, 5.0, 15, 0), solveDraw(7.45, 4.7, 14.5, -2 * s)];
  // BANG: whip to a low hero angle on the winner (42% of the picture's height), Dutch tilt (+ the shake: shake())
  const th0 = Math.atan2(2.85, -2.5) / D2R;   // front, on the loser's side
  const dh = fit(0.42, 40, WW);
  keys.push(keyPT(MOVE.BANG, at(Wm, dh * Math.cos(th0 * D2R), 0.16, dh * Math.sin(th0 * D2R)), add(Wm, mul(up, 0.55 * HW)), 40, 17 * s));
  // the orbit: three quarters of a circle round the winner the other way, fast, bullet time, fast. The slow third passes
  // behind the winner, opposite the loser, and high enough (1.5 m) that the loser's fall (or burial) shows above and
  // beyond the winner's head in the same shot
  const R = fit(0.40, 44, WW), up0 = WS ? 0.5 * WS + 0.2 : Math.max(0, 0.4 * (H - 0.81));
  const orbit = [[8.3, -15, 0.3, 42, 12], [8.8, -85, 0.8, 44, 6], [10.4, -131, 1.55, 44, 0], [12.0, -176, 1.3, 44, -4], [12.65, -270, 1.0, 48, -8]];
  for (const [t, da, h, fov, roll] of orbit) {
    const a = (th0 + da) * D2R;
    keys.push(keyPT(t, at(Wm, R * Math.cos(a), h + up0, R * Math.sin(a)), ctr, fov, roll * s));
  }
  // the rise: up past the mirror ball (it fills the frame, then drops away below), then a dolly-zoom out to the page
  const ball = g.ball;
  keys.push(keyPT(13.75, add(ball, [1.26, -1.02, 2.27]), add(mul(ball, 0.6), mul(add(g.C, mul(up, 0.5)), 0.4)), 60, 0));
  keys.push(keyPT(14.8, add(ball, [0.66, 1.68, 1.27]), add(g.C, mul(up, 0.6)), 62, 0));
  keys.push(keyView(MOVE.END, g.handout, MOVE.D0));
  return keys;
}
// all keys with the yaw unwrapped (each within half a turn of the one before)
export function buildMove(g, winner) {
  const keys = winner ? sharedKeys(g).concat(branchKeys(g, winner)) : sharedKeys(g);
  for (let i = 1; i < keys.length; i++) {
    let y = keys[i].yaw;
    while (y - keys[i - 1].yaw > Math.PI) y -= 2 * Math.PI;
    while (y - keys[i - 1].yaw < -Math.PI) y += 2 * Math.PI;
    keys[i] = { ...keys[i], yaw: y };
  }
  return keys;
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
  const a = Math.exp(-e * 4.5) * (e < 0.03 ? e / 0.03 : 1);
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
  const WIN_HOLD = 5000;   // (owner, 22 Dec 2026: the winner's title stays 5 s longer)
  const DIM = 0.24;                                   // the room's light level when the lights are down (display space)
  // the duel's fixed marks either side of the medallion (stage px of glTF (3.03, 0.04, 6.08) and (8.82, 0.04, 6.08))
  const MARK_P = [1075, 640], MARK_Y = [1295, 640], BALL = [-2.26, 3.92, 2.13];
  const ZONE = { rx: 340, ry: 150 };                  // the cleared floor round the duel (stage px)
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
  .qdtxt.win { font: italic 900 150px/1.1 "Brush Script MT", "Segoe Script", cursive; letter-spacing: 0; color: #ffe9fb; -webkit-text-stroke: 0;
    padding: 50px 140px; border-radius: 50%; background: radial-gradient(closest-side, rgba(14, 4, 30, .82), rgba(14, 4, 30, .55) 62%, rgba(14, 4, 30, 0));   /* (Q1 fix 10) */
    text-shadow: 0 0 6px #fff, 0 0 18px #ff4fd8, 0 0 40px #ff2fc0; top: 470px; will-change: transform, opacity; }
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
  const lightGLSL = `uniform vec2 qRes; uniform float qDec, qDim; uniform mat4 qProjInv, qWorld;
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
    }`;
  const lightMat = new THREE.ShaderMaterial({
    uniforms: { ...DU, qPull: { value: 0 }, qProjInv: { value: new THREE.Matrix4() }, qWorld: { value: new THREE.Matrix4() }, qDim: { value: 1 },
      sPos: { value: [new THREE.Vector3(), new THREE.Vector3()] }, sDir: { value: [new THREE.Vector3(), new THREE.Vector3()] },
      sCo: { value: [1, 1] }, sCi: { value: [1, 1] }, sK: { value: [0, 0] }, sB: { value: [0, 0] } },
    depthTest: false, depthWrite: false, transparent: true,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: lightGLSL + `
      uniform sampler2D qDepth;
      void main() {
        float gain = qLight(texture2D(qDepth, gl_FragCoord.xy / qRes).x);
        gl_FragColor = vec4(vec3(min(1., gain)), max(0., gain - 1.));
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
        } else if (qLit) gl_FragColor.rgb *= qLight(gl_FragCoord.z);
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
  const smoke = Array.from({ length: 7 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, depthWrite: false, transparent: true, toneMapped: false })); s.layers.set(2); s.visible = false; props.add(s); return s; });
  const puffs = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: snowTex, depthWrite: false, transparent: true, toneMapped: false })); s.layers.set(2); s.visible = false; props.add(s); return s; });
  const snowballs = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 1), new THREE.MeshBasicMaterial({ color: 0xf4f8ff, toneMapped: false })); m.layers.set(2); m.visible = false; props.add(m); return m; });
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
  function moveGeo() {
    const P = V(markWorld(MARK_P)), Y = V(markWorld(MARK_Y));
    const C2 = mul(add(P, Y), 0.5);
    const pc = pageCamInfo(), toward = norm([-pc.fwd[0], 0, -pc.fwd[2]]);
    const a = S?.c?.a, H = a?.hPx ? a.hPx * C.k : 1.8;
    return { P, Y, C: C2, ball: BALL, up: [0, 1, 0], toward, H: Math.max(0.2, Math.min(3, H)), pc };
  }
  const ZC = [(MARK_P[0] + MARK_Y[0]) / 2, (MARK_P[1] + MARK_Y[1]) / 2];   // the cleared floor's centre (stage px)
  const zoneR = (x, y) => ((x - ZC[0]) / ZONE.rx) ** 2 + ((y - ZC[1]) / ZONE.ry) ** 2;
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
  const pastMarks = (a, b) => { for (let i = 0; i <= 10; i++) { const u = i / 10, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; for (const m of [MARK_P, MARK_Y]) if (Math.hypot(x - m[0], (y - m[1]) * 1.8) < 95) return true; } return false; };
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
    if (!S || !S.club || S.phase === 'after' || isCast(w) || w.leaving || !p || !inZone(p[0], p[1])) return null;
    if (!S.edges) return null;
    if (!S.moved.has(w)) S.moved.set(w, { slow: w.slow });
    return edgeFor(w);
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
    b.set(0, '.ttl', title); b.set(0, '.t', chip); b.set(0, '.v', line);
    if (tEl.className !== `t ${cls}`.trim()) tEl.className = `t ${cls}`.trim();
    b.classList.toggle('shake', !!S.voteAt && !S.result && e >= VOTE_S - 5 && e < VOTE_S);
  }
  // votes float up from the bottom edge into the board (at most about one icon a voter a second)
  function floatVote(side) {
    if (layer.querySelectorAll('.qdvote').length > 60) return;
    const d = el(`qdvote ${side === 'P' ? 'p' : 'y'}`); d.append(emoteEl(side === 'P' ? 'PARDNER' : 'YEEHAW', 36));
    const x0 = 240 + Math.random() * 1440, y0 = 1110, x1 = side === 'P' ? 960 - 700 + 70 : 960 + 700 - 70, y1 = 14 + 2 * 65;
    const mx = (x0 + x1) / 2 + (Math.random() - 0.5) * 300, my = 560 + Math.random() * 200;
    const a = d.animate([{ transform: `translate(${x0 - 20}px, ${y0}px) scale(1)`, opacity: 0 }, { transform: `translate(${x0 - 20}px, ${y0 - 120}px) scale(1.1)`, opacity: 1, offset: 0.15 },
      { transform: `translate(${mx - 20}px, ${my}px) scale(1)`, opacity: 1, offset: 0.6 }, { transform: `translate(${x1 - 20}px, ${y1}px) scale(.55)`, opacity: 0.2 }],
    { duration: 1500 + Math.random() * 500, easing: 'cubic-bezier(.3,.1,.4,1)' });
    a.onfinish = () => d.remove();
  }
  function addVotes(key, p, y, t) {
    if (!(p + y)) return;
    S.votes.p += p; S.votes.y += y; S.voters.add(key);
    const last = S.floatAt.get(key) || 0;
    if (t - last > 1000) { S.floatAt.set(key, t); floatVote(p >= y ? 'P' : 'Y'); if (p && y) setTimeout(() => S && floatVote('Y'), 250); }
  }
  // a chat line (both chats, mods too): votes count from the board coming on until the grace ends; returns quiet for
  // lines that are only votes (no bubble during the event)
  function vote(src, nick, text, tokens, panelAdd, meta = {}) {
    if (!S || !nick) return null;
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
      if (on && !w.qdPlate) { w.qdPlate = el(`qdplate ${side === 'P' ? 'p' : 'y'}`, side === 'P' ? 'PARDNER' : 'YEEHAW'); }
      if (!on && w.qdPlate) { w.qdPlate.remove(); w.qdPlate = null; }
      w.tag?.classList.toggle('qd-hide', on);
    }
  }
  function placePlates() {
    for (const w of [S.c.a, S.c.b]) {
      if (!w?.qdPlate) continue;
      const p = w.feet && !w.hidden && w !== S.fallen && w !== S.buried ? X.project(w.feet) : null;   // (Q1 fix 2: no plate on the pile)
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

  // ---------- the move: geometry, keys and camera ----------
  function startMove(t) {
    const g = moveGeo();
    const fr = { x: C.cam.x, y: C.cam.y, z: C.cam.z };
    const yF = g.C[1] + 0.8;
    g.handin = pageView(g.pc, fr, yF);
    S.geo = g; S.lockAt = t;
    S.rig = makeRig(buildMove(g, null));
    // the page camera lands on the director's wide shot (it is out of sight during the move, so it can go there now)
    const wz = C.WIDE_Z || 1.25;
    S.land = { x: 960, y: 540, z: wz };
    g.handout = pageView(g.pc, S.land, yF);
    S.flashIn = el('qdflash'); S.flashIn.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: 320, fill: 'forwards' }).onfinish = () => { S?.flashIn?.remove(); };
  }
  // (Q1 fix round 2) during the grace each duelist's cutout is sampled every 150 ms and the frame with the narrowest drawn
  // pixels is kept (the winter YEEHAW's own animation throws snowballs out sideways): it frames the DRAW! shot on the
  // loser's visible pixels, holds the loser still through DRAW!, and gives the snow pile its hat
  function visBox(cv) {
    const rc = document.createElement('canvas'); rc.width = cv.width; rc.height = cv.height;
    const rg = rc.getContext('2d', { willReadFrequently: true }); rg.drawImage(cv, 0, 0);
    const d = rg.getImageData(0, 0, cv.width, cv.height).data;
    let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return x1 < 0 ? null : { cv: rc, x0, x1, y0, y1, w: cv.width, h: cv.height };
  }
  function sampleStills(t) {
    if (t - (S.stillAt || 0) < 150) return;
    S.stillAt = t; S.stills ||= new Map();
    for (const w of [S.c.a, S.c.b]) {
      const cv = w?.tex?.cv; if (!cv || cv.width < 8) continue;
      let b; try { b = visBox(cv); } catch { b = null; }
      const old = S.stills.get(w);
      if (b && (!old || b.x1 - b.x0 < old.x1 - old.x0)) S.stills.set(w, b);
    }
  }
  const visOf = (w) => { const b = S.stills?.get(w); if (!b) return null; const fx = ((b.x0 + b.x1 + 1) / 2) / b.w; return { fx: w.flip ? 1 - fx : fx, top: b.y0 / b.h }; };
  function holdStill(w, on) {
    if (!w?.sprite) return;
    const b = S.stills?.get(w);
    if (on && b && !w.qdStill) { const tx = new THREE.CanvasTexture(b.cv); tx.colorSpace = THREE.SRGBColorSpace; w.qdStill = { tex: tx, was: w.sprite.material.map }; w.sprite.material.map = tx; w.sprite.material.needsUpdate = true; }
    if (!on && w.qdStill) { w.sprite.material.map = w.tex?.tex || w.qdStill.was; w.sprite.material.needsUpdate = true; w.qdStill.tex.dispose(); w.qdStill = null; }
  }
  function branchMove(winner) {
    // (Q1 fix 4: the branch frames the cutouts where they really stand and as big as they are drawn: their feet, their
    // cards' height and width, not the fixed marks; the shared opening, already played, stays on the marks)
    const g = { ...S.geo }, { a, b } = S.c;
    let H = 0;
    for (const [w, k] of [[a, 'P'], [b, 'Y']]) {
      if (!w?.feet || !w.sprite) continue;
      g[k] = V(w.feet); g[k + 'W'] = Math.abs(w.sprite.scale.x); H = Math.max(H, Math.abs(w.sprite.scale.y)); g[k + 'V'] = visOf(w);
      g[k + 'S'] = w.riding ? C.seatHeight * (w.s || 1) * C.k : 0;
      if (w.riding) H = Math.max(H, (w.hPx || 0) * C.k);
      const W = Math.abs(w.sprite.scale.x);
      if (g[k + 'V'] && W) g[k + 'V'].fx += C.seatOffset(w.emote?.name, W * (w.flip ? -1 : 1)) / W;
    }
    if (H > 0.2) g.H = H;
    S.geo = g;
    S.rig = makeRig(buildMove(g, winner));
    S.branch = winner;
  }
  const mv = { T: new THREE.Vector3() };
  function camera(now, dt) {
    st.mode = X.mode();
    if (!S || !S.rig || !S.club || !MOVE_ON) return null;
    const e = (now - S.lockAt) / 1000;
    if (e >= MOVE.END) return null;
    // the director's crop waits on the wide shot for the landing (out of sight)
    C.events.camera = { ...S.land };
    if (e > MOVE.END - 1.2) Object.assign(C.cam, { x: S.land.x, y: S.land.y, z: S.land.z, vx: 0, vy: 0, vz: 0 });
    const r = sampleRig(S.rig, Math.min(e, S.rig.end));
    const sh = shake(e, S.geo.H / 1.9);
    moveCam.position.set(...(sh ? add(r.pos, sh.d) : r.pos));
    moveCam.up.set(0, 1, 0);
    mv.T.set(...r.T); moveCam.lookAt(mv.T);
    moveCam.rotateZ(-(r.roll + (sh ? sh.roll : 0)));
    moveCam.fov = r.fov; moveCam.aspect = 16 / 9;
    moveCam.near = Math.max(0.05, r.dist - 60); moveCam.far = r.dist + 160;
    moveCam.updateProjectionMatrix(); moveCam.updateMatrixWorld();
    S.camE = e;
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
    const g = S.geoLite || (S.geoLite = moveGeo());
    const marks = [g.P, g.Y], TOP = 11.5, LEAN = 0.9;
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
    pool.position.set(c[0], c[1] + 0.025, c[2]); pool.scale.setScalar(len(sub(g.P, g.Y)) * 0.5 + 3.5);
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
      if (moving && !cast.includes(b.firstChild?.textContent)) off = true;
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
    U.qProjInv.value.copy(cam.projectionMatrixInverse); U.qWorld.value.copy(cam.matrixWorld); U.qDim.value = st.dim;
    r.render(lightQuad, quadCam);
  }
  // Q5C: light reconstruction needs the visible surface, including faces.
  // The canvas depth can't be sampled. Only while the lights run, repeat the
  // small cutout draw into a depth texture with the very same alpha/cover tests.
  let peopleDepth;
  function post(cam) {
    st.cam = cam;
    const moving = !!(S?.club && S.lockAt && (S.phase !== 'after' || performance.now() - S.afterAt < 2000));
    if (X.labels.classList.contains('qd-move') !== moving) X.labels.classList.toggle('qd-move', moving);
    bubbleHide(moving, !!(S?.club && S.voteAt && !S.lockAt && performance.now() - S.voteAt >= (VOTE_S - 5) * 1000));
    if (S?.plates) placePlates();
    if (S?.club && S.voteAt && !S.result && st.mode === 'page') leaderPoses(performance.now()); else if (S?.gun) S.gun.style.display = 'none';
    if (!active.value) {
      if (peopleDepth) { peopleDepth.dispose(); peopleDepth = null; DU.qPeople.value = DU.qCoverage.value = null; }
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
    winP: ['qdtxt win p', 'Pepe wins!'], winY: ['qdtxt win', 'Yee wins!'] };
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
    if (!S?.club) return;
    const g = S.geo, e = S.lockAt ? (t - S.lockAt) / 1000 : -1;
    // the tumbleweed at HIGH NOON (page camera): rolls across between the two, just behind them
    if (S.voteAt && !S.lockAt) {
      const ve = (t - S.voteAt) / 1000 - (VOTE_S - 5);
      if (ve > 0 && ve < 4.2) {
        const gl = S.geoLite || (S.geoLite = moveGeo()), u = ve / 4.2, span = len(sub(gl.P, gl.Y)) + 4;
        const x = gl.P[0] - 2 + span * u;
        weed.visible = true; weed.position.set(x, gl.P[1] + 0.2 + Math.abs(Math.sin(u * 9)) * 0.14, gl.P[2] - 0.5);
        weed.material.rotation = -u * 14;
      } else weed.visible = false;
    } else weed.visible = false;
    if (!S.branch || e < 0) return;
    const win = S.branch === 'P' ? S.c.a : S.c.b, lose = S.branch === 'P' ? S.c.b : S.c.a;
    if (!win?.feet || !lose?.feet) return;
    const H = (win.hPx || 60) * C.k, kk = H / 1.9, Wd = H * 0.8, u = norm(sub(V(lose.feet), V(win.feet)));
    const seat = (w) => (w.riding ? C.seatHeight * (w.s || 1) * C.k : 0), LS = seat(lose);   // V3
    const hand = add(add(V(win.feet), [0, 0.5 * H + seat(win), 0]), mul(u, Wd * 0.45));
    if (!HOLIDAY) {
      // muzzle flash and smoke at the gun
      const fe = e - MOVE.BANG;
      flash.visible = fe > 0 && fe < 0.34 && !(fe > 0.09 && fe < 0.13);   // (a strobe: on, a flicker, on again)
      if (fe > 0 && fe < 0.25) S.light.boost[S.branch === 'P' ? 0 : 1] = 2.2 - 4.8 * fe;   // (the winner's spot pops with the shot)
      const toCam = st.cam ? norm(sub(V(st.cam.position), hand)) : [0, 0, 1];
      if (flash.visible) { flash.position.set(...add(add(hand, mul(u, 0.15 * kk)), mul(toCam, 0.35 * kk))); const sz = (0.75 + 0.5 * Math.sin(Math.min(1, fe / 0.34) * Math.PI)) * 0.95 * H; flash.scale.set(sz, sz, 1); flash.material.rotation = fe * 3; flash.material.opacity = 1 - 0.6 * (fe / 0.34); }
      smoke.forEach((sp, i) => {
        const se = fe - i * 0.06;
        sp.visible = se > 0 && se < 3.2;
        if (!sp.visible) return;
        const k = se / 3.2;
        sp.position.set(...add(add(hand, mul(u, (0.2 + 0.25 * k) * kk)), mul([Math.sin(se * 2 + i) * 0.18, 0.1 + 1.3 * k + i * 0.04, Math.cos(se * 1.6 + i) * 0.12], kk)));
        const sc = (0.14 + 0.5 * k) * kk; sp.scale.set(sc, sc, 1); sp.material.opacity = 0.32 * (1 - k);
      });
      // the loser spins down and lies flat on the floor (a floor-aligned plane, in the room's perspective)
      const ff = e - MOVE.FALL;
      if (ff > 0 && !S.fallen && lose.sprite?.material?.map) {
        S.fallen = lose; lose.pose = null; lose.hidden = true;
        floorMat.map = lose.sprite.material.map; floorMat.needsUpdate = true;
        const sx = Math.abs(lose.sprite.scale.x), sy = Math.abs(lose.sprite.scale.y);
        fallen.scale.set(sx * (lose.flip ? -1 : 1), sy, 1);
        const cd = new THREE.Vector3(); (st.cam || moveCam).getWorldDirection(cd);
        S.fallYaw = Math.atan2(-cd.x, -cd.z);
      }
      if (S.fallen) {
        const k = Math.min(1, ff / 2.6), drop = k * k * (3 - 2 * k);
        const spin = S.fallYaw + (1 - (1 - k) ** 2) * Math.PI * 3.25;
        const bounce = k >= 1 ? Math.exp(-(ff - 2.6) * 7) * Math.sin((ff - 2.6) * 20) * 0.08 : 0;
        fallen.visible = true;
        fallen.position.copy(lose.feet); fallen.position.y = (lose.fy ?? lose.feet.y) + 0.02;
        fallen.rotation.set(-(drop * Math.PI / 2) + bounce, spin, 0, 'YXZ');
      }
    } else {
      // the holiday version: a slow-motion snowball volley, the loser buried in a snow pile with only the hat out
      const target = add(V(lose.feet), [0, 0.55 * H + LS, 0]);
      let firstHit = null;
      snowballs.forEach((b, i) => {
        const t0 = MOVE.BANG - 0.1 + i * 0.32, fly = 1.5;   // (slow motion: about a third of real speed)
        const k = (e - t0) / fly;
        b.visible = k > 0 && k < 1;
        if (k >= 1 && (firstHit === null || t0 + fly < firstHit)) firstHit = t0 + fly;
        if (!b.visible) return;
        const p = add(mul(hand, 1 - k), mul(add(target, mul([Math.sin(i * 2.1) * 0.2, Math.cos(i * 1.7) * 0.25, 0], kk)), k));
        b.position.set(p[0], p[1] + Math.sin(k * Math.PI) * (0.5 + 0.1 * i) * kk, p[2]); b.rotation.x += dt * 6; b.scale.setScalar(kk * 1.4);
      });
      puffs.forEach((pf, i) => {
        const bi = Math.floor(i / 2), hit = MOVE.BANG - 0.1 + bi * 0.32 + 1.5, pe = e - hit;
        pf.visible = bi < snowballs.length && pe > 0 && pe < 1.2;
        if (!pf.visible) return;
        const k = pe / 1.2;
        pf.position.set(...add(target, mul([(i % 2 ? 1 : -1) * (0.15 + 0.5 * k), 0.1 + 0.4 * k, 0.2 * Math.sin(i)], kk)));
        const sc = (0.2 + 0.6 * k) * kk; pf.scale.set(sc, sc, 1); pf.material.opacity = 0.9 * (1 - k);
      });
      const pe = firstHit === null ? -1 : e - firstHit;
      if (pe > 0) {
        const k = Math.min(1, pe / 2.4), grow = 1 - (1 - k) ** 3;
        // (Q1 fix 2: the drift stands on the sprite's own base, as wide as its card and turned to the camera, its top just
        // over the cut, so the hat comes out of the top of the pile)
        const sp = lose.sprite, LH = Math.abs(sp.scale.y), LW = Math.min(Math.abs(sp.scale.x), 1.2 * LH), s = Math.max(0.05, grow);   // (the figure, not the emote's wide box)
        pile.visible = true; pile.position.set(lose.feet.x, lose.fy ?? lose.feet.y, lose.feet.z);   // (V3: over the figure, not the wide sheet's middle)
        const cp = (st.cam || moveCam).position; pile.rotation.set(0, Math.atan2(cp.x - lose.feet.x, cp.z - lose.feet.z), 0);
        pile.scale.set(s * Math.max(LW * 0.55, LS) / 0.62, s * (LS + LH * 0.70) / 0.55, s * Math.max(LH * 0.40, LS) / 0.62);   // (V3: over the chair too)
        lose.pose = () => ({ tilt: Math.sin(performance.now() / 60) * (1 - k) * 4, bob: 0 });
        lose.qdCut = 0.66 * grow;
        S.buried = lose;
        // grown: the body goes, the hat stays glued to the pile's top (made once from the still: the visible top 42%)
        if (grow > 0.97) {
          if (!S.hatTex) {
            const b = S.stills?.get(lose);
            if (b) {
              const hh = Math.max(4, Math.round((b.y1 - b.y0 + 1) * 0.42)), ww = b.x1 - b.x0 + 1, c = document.createElement('canvas');
              c.width = ww; c.height = hh; c.getContext('2d').drawImage(b.cv, b.x0, b.y0, ww, hh, 0, 0, ww, hh);
              S.hatTex = new THREE.CanvasTexture(c); S.hatTex.colorSpace = THREE.SRGBColorSpace;
              S.hatSize = [ww / (b.y1 - b.y0 + 1), hh / (b.y1 - b.y0 + 1), (b.y1 - b.y0 + 1) / b.h];   // (width, height in visible heights; visible / card)
              S.hatFlip = lose.flip;
            } else S.hatTex = 'none';
          }
          if (S.hatTex !== 'none') {
            if (hat.material.map !== S.hatTex) { hat.material.map = S.hatTex; hat.material.needsUpdate = true; }
            const VH = LH * S.hatSize[2], top = pile.position.y + s * (LS + LH * 0.70);
            hat.visible = true;
            // (V3: toward the camera by half the drift's depth: on a tall drift the hat was lost behind its top)
            const hx = cp.x - pile.position.x, hz = cp.z - pile.position.z, hl = Math.hypot(hx, hz) || 1, hd = pile.scale.z * 0.62 * 0.34;
            hat.position.set(pile.position.x + hx / hl * hd, top - 0.15 * LH, pile.position.z + hz / hl * hd);
            hat.scale.set(S.hatSize[0] * VH * (S.hatFlip ? -1 : 1), S.hatSize[1] * VH, 1);
            lose.hidden = true;
          }
        }
      }
    }
  }
  function clearProps() {
    flash.visible = false; weed.visible = false; pile.visible = false; fallen.visible = false;
    for (const o of [...smoke, ...puffs, ...snowballs]) o.visible = false;
  }

  // ---------- the show (the crowd's SHOWS.quickdraw) ----------
  function attach(api) {
    C = api;
    const show = {
      automatic: true, small: true,
      cast(manual) {
        const beach = C.beachShows();
        const near = beach?.center('sand') || [(MARK_P[0] + MARK_Y[0]) / 2, (MARK_P[1] + MARK_Y[1]) / 2];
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
        const club = !C.beachShows();
        S = { c, club, phase: 'clear', votes: { p: 0, y: 0 }, voters: new Set(), seen: new Set(), floatAt: new Map(), moved: new Map(), taken: [],
          lean: LEAN || (Math.random() < 0.5 ? 'P' : 'Y'), light: { dim: 1, spot: [0, 0], boost: [0, 0], angle: 6.0 } };
        S.board = makeBoard();
        if (!club) {
          const off = C.personH(c.near[1]) * 1.6;
          c.a.duel = 'PARDNER'; c.b.duel = 'YEEHAW';
          C.showCast(c.a, [c.near[0] - off, c.near[1]]); C.showCast(c.b, [c.near[0] + off, c.near[1]]);
          return S;
        }
        S.zc = ZC;
        S.edges = EDGES?.length ? EDGES : (EDGES = edgePoints());
        for (const [w, m] of [[c.a, MARK_P], [c.b, MARK_Y]]) {
          S.big = S.big || new Map(); S.big.set(w, { bigTo: w.bigTo, slow: w.slow });
          w.slow = (w.slow || 1) * 1.6;
          C.cast(w, C.nearestClear(m));
        }
        X.labels.classList.add('qd-dim');
        return S;
      },
      step(s, t) {
        if (s !== S) return 'end';
        const { a, b } = s.c, e = t - s.start;
        s.dt = s.lastT ? Math.min(0.1, (t - s.lastT) / 1000) : 0; s.lastT = t;
        const near = s.c.near;
        if (!s.club) return beachStep(s, t, e);
        // the camera frames the duel (page camera); HIGH NOON pushes in
        const cx = s.zc[0], cy = s.zc[1] - 40;
        const ve = s.voteAt ? (t - s.voteAt) / 1000 : -1;
        if (!s.lockAt) C.events.camera = { x: cx, y: cy + 10, z: ve >= VOTE_S - 5 ? 3.4 : 3.0 };   // (Q1 fix 8: the duelists ~2x bigger)
        // the newcomers wait outside (they come in when it is over); stragglers on the floor are sent to the edges
        let routed = 0;   // (each route is an A* search: at most four a step, so the start doesn't stall a frame)
        if (s.phase !== 'after') for (const w of C.walkers.values()) {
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
          if (e > 12_000) for (const w of [a, b]) if (!w.atMark) { w.x = w.tx; w.y = w.ty; w.path = []; w.atMark = true; w.pause = 9999; }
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
          s.light.dim = lerp(1, DIM, smooth(0, 1800, de));
          // (each slams on with a short stutter, like a big lamp striking)
          for (const [i, at] of [[0, 1900], [1, 2200]]) s.light.spot[i] = de < at ? 0 : de < at + 140 ? (Math.floor((de - at) / 35) % 2 ? 0.35 : 1) : 1;
          if (de > 2450) { s.phase = 'vote'; s.voteAt = t; boardOn(); }
          updateBoard(t);
          return 'play';
        }
        testVotes(t, s.dt);
        const lead = s.votes.p > s.votes.y ? 0 : s.votes.y > s.votes.p ? 1 : -1;
        if (!s.result) s.light.boost = [lead === 0 ? 1 : 0, lead === 1 ? 1 : 0];
        if (ve >= VOTE_S - 5 && !s.lockAt) {
          s.light.angle = 4.9;   // the spots tighten
          if (!s.noon) { s.noon = showTxt('noon', [{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.3)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 4800, fill: 'forwards' }); }
        }
        if (ve >= VOTE_S && !s.lockAt) {
          s.phase = 'lock';
          s.noon?.remove(); s.noon = null;
          if (MOVE_ON) { startMove(t); s.light.angle = 6.6; } else s.lockAt = t;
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
        if (s.lockAt && !s.result) sampleStills(t);
        // the loser held on its still frame through DRAW! (its own animation flicked snowballs through the long lens)
        if (s.branch) {
          const me2 = (t - s.lockAt) / 1000, lose = s.result.w === 'P' ? b : a;
          holdStill(lose, me2 >= MOVE.BRANCH && me2 < MOVE.BANG);
        }
        updateBoard(t);
        if (!MOVE_ON) return s.result ? todayFinish(s, t) : 'play';
        if (!s.lockAt) return 'play';
        const me = (t - s.lockAt) / 1000;
        if (s.branch && me >= 6.3) s.board?.classList.add('off');   // (the result was up for two seconds; the move has the screen)
        // DRAW! and BANG! (screen text over the move)
        if (s.branch && me >= 6.45 && !s.drawEl) { s.drawEl = showTxt('draw', [{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.6)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1350, fill: 'forwards' }, '95px'); }
        if (s.branch && me >= MOVE.BANG && !s.bangEl) {
          const win = s.result.w === 'P' ? a : b;
          s.bangEl = showTxt(HOLIDAY ? 'splat' : 'bang', [{ opacity: 1, transform: 'translate(-50%,-50%) scale(.6) rotate(-8deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.15) rotate(-4deg)', offset: 0.1 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(-4deg)', offset: 0.7 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }, '105px');
          win.pose = (tt) => ({ tilt: -6 * Math.exp(-(tt - t) / 300), bob: 0 });
        }
        // the lights come back up during the rise (exactly 1 at the landing), the spots and the board go out
        const up = smooth(MOVE.LIGHTS_UP[0], MOVE.LIGHTS_UP[1], me);
        s.light.dim = lerp(DIM, 1, up); s.light.spot = [1 - up, 1 - up];
        if (me >= MOVE.LIGHTS_UP[0] + 1) s.board?.classList.add('off');
        if (me >= MOVE.END && !s.winEl) {
          // landed on the page camera: the neon "<winner> wins!" flash, the crowd floods back and cheers
          s.phase = 'after'; s.afterAt = t;
          winTitle(s);
          s.light.dim = 1; X.labels.classList.remove('qd-dim'); plates(false); s.plates = false;
          restoreLoser();
          const win = s.result.w === 'P' ? a : b; win.pose = null; win.cheerUntil = t + 3500; C.floatAt(win, '🏆', '#ffe27a');
          floodBack(t);
          C.cheer?.('__quickdraw');
        }
        if (s.phase === 'after' && t - s.afterAt > 3600 + WIN_HOLD) { s.over = true; return 'end'; }
        return 'play';
      },
      end(s) { finish(s); },
    };
    return show;
  }
  function restoreLoser() {
    if (!S) return;
    if (S.fallen) { S.fallen.hidden = false; S.fallen.pose = null; S.fallen = null; }
    if (S.buried) { S.buried.qdCut = null; S.buried.pose = null; S.buried.hidden = false; S.buried = null; }
    hat.visible = false; if (S.hatTex && S.hatTex !== 'none') S.hatTex.dispose(); S.hatTex = null;
    for (const w of [S.c.a, S.c.b]) holdStill(w, false);
    clearProps();
  }
  // today's finish (the beach, or ?qdmove=0): DRAW!, BANG!, the loser spins down, with the vote's winner
  // V3 (owner, 22 Dec 2026): "it should say pepe wins", "fireworks or light effects would be cool" (3d-fireworks.js listens)
  function winTitle(s) {
    const side = s.result.w;
    s.winEl = showTxt(side === 'P' ? 'winP' : 'winY', [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.08)', offset: 0.03 }, { opacity: .55, offset: 0.05 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.07 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], { duration: 3200 + WIN_HOLD, fill: 'forwards' });
    window.dispatchEvent(new CustomEvent('club-moment', { detail: { kind: 'duelwin', side, ms: 8000 } }));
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
  function beachStep(s, t) {
    const { a, b, near } = s.c;
    C.events.camera = { x: near[0], y: near[1] - 40, z: 1.6 };
    if (!s.voteAt) {
      if (!a.atMark || !b.atMark) return t - s.start < 45_000 ? 'wait' : 'end';
      C.face(a, 1); C.face(b, -1);
      s.voteAt = t; boardIcons(); boardOn();   // Q5B: same portrait crop on sand as in the club.
    }
    testVotes(t, s.dt);
    const ve = (t - s.voteAt) / 1000;
    if (ve >= VOTE_S + MOVE.GRACE && !s.result) {
      const p = s.votes.p, y = s.votes.y;
      s.result = p === y ? { coin: true, w: Math.random() < 0.5 ? 'P' : 'Y' } : { coin: false, w: p > y ? 'P' : 'Y' };
      s.todayAt = t;
    }
    updateBoard(t);
    if (s.result) { const r = todayFinish(s, t); if (r === 'end') return 'end'; }
    return 'play';
  }
  // the end, finished or interrupted: everything back exactly as it was
  function finish(s) {
    if (!s || s !== S) return;
    s.noon?.remove(); s.drawEl?.remove(); s.bangEl?.remove(); s.flashIn?.remove(); s.draw?.remove(); s.bang?.remove(); s.gun?.remove();
    const winEl = s.winEl; if (winEl) setTimeout(() => winEl.remove(), 2600);
    if (winEl && !s.over) window.dispatchEvent(new CustomEvent('club-moment', { detail: { kind: 'duelend' } }));   // (cut short: the lights fade with the title)
    const board = s.board; if (board) { board.classList.remove('on', 'shake'); board.classList.add('off'); restBoard(board); }   // (kept, invisible, for the next one)
    for (const d of layer.querySelectorAll('.qdvote')) d.remove();
    restoreLoser();
    plates(false);
    X.labels.classList.remove('qd-dim');
    for (const w of [s.c.a, s.c.b]) {
      if (!w) continue;
      w.pose = null; w.qdCut = null; w.hidden = false; w.qdFoe = null; w.qdAxis = null;
      const was = s.big?.get(w); if (was) { w.bigTo = was.bigTo; if (!was.bigTo) w.bigTo = 1; w.slow = was.slow; }
      if (!s.club) { delete w.duel; }
    }
    if (s.club && s.phase !== 'after') floodBack(performance.now());
    for (const w of C.walkers.values()) { w.qdEdge = false; if (w.qdHeld) { w.qdHeld = false; w.hold = 0.2 + Math.random() * 2; } if (w.qdNear) { w.qdNear = false; w.hidden = false; } }
    X.labels.classList.remove('qd-move'); bubHid = true; S = null; bubbleHide(false, false);
    if (C.events.camera && s.club) C.events.camera = null;
    C.showRelease(s.c.a); C.showRelease(s.c.b);
    S = null;
    st.cam = null; st.dim = 1; st.spot = [0, 0]; st.boost = [0, 0];
  }
  // Q5B: 3d-crowd handles interruption and the director action together, including during the move.
  // each frame before the crowd steps: the lights' levels and the props
  // (Q1 fix 1/4) a chatter at the edge that the moving camera passes within ~2 m of would fill the picture as a smeared
  // blob: hidden while the camera is that close (it is in the dark, outside the cones)
  function nearCamera() {
    const inMove = !!S?.club && st.mode === 'qd', cp = moveCam.position;
    if (!inMove && !S?.nearAny) return;
    S.nearAny = false;
    for (const w of C.walkers.values()) {
      if (isCast(w)) continue;
      const d = w.feet && inMove ? Math.hypot(w.feet.x - cp.x, w.feet.z - cp.z) : 1e9;
      if (!w.qdNear && !w.hidden && d < 2.2) { w.qdNear = true; w.hidden = true; }
      else if (w.qdNear && d > 2.6) { w.qdNear = false; w.hidden = false; }
      if (w.qdNear) S.nearAny = true;
    }
  }
  // V3 (owner, 22 Dec 2026): each duelist faces the other. A wheelchair turns to the opponent; in the club the flat emotes
  // stand in the room, turned STAND degrees from the viewer toward each other, and don't follow the camera round
  const STAND = 38 * D2R;
  function standCast(on) {
    if (!S) return;
    const { a, b } = S.c, tw = S.geoLite?.toward || (S.geoLite = moveGeo()).toward, right = cross([0, 1, 0], tw);
    for (const [w, foe, side] of [[a, b, 1], [b, a, -1]]) {
      if (!w || !foe) continue;
      w.qdFoe = on ? foe : null;
      if (!on || !S.club) { w.qdAxis = null; continue; }
      const v = add(mul(right, Math.cos(STAND)), mul(tw, -side * Math.sin(STAND)));
      w.qdAxis = (w.qdAxis || new THREE.Vector3()).set(v[0], v[1], v[2]);
    }
  }
  function frame(now, dt) {
    if (S) nearCamera();
    if (S) standCast(!!S.voteAt && S.phase !== 'after');
    // the two stay at 1.5x (the crowd's supporter check sets every size back to 1 or the supporter's every 5 s; this runs
    // before the crowd's step, so the size never drifts)
    // (V3: the winner grows under the title, until it goes)
    if (S?.winEl) { const w = S.result.w === 'P' ? S.c.a : S.c.b; if (w) w.bigTo = 1.9 * Math.min(2.5, Math.max(1, S.big?.get(w)?.bigTo || 1)); }
    if (S?.plates) for (const w of [S.c.a, S.c.b]) if (w) w.bigTo = DUEL_SIZE * Math.min(2.5, Math.max(1, S.big?.get(w)?.bigTo || 1));
    stepLights(now, dt);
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
      for (const o of [pool, ...beams, flash]) o.visible = true;
      X.renderer.compile(ov, cam);
      const vis = props.children.map((o) => o.visible); props.children.forEach((o) => { o.visible = true; });
      X.renderer.compile(X.people, cam);
      // (Q1 fix 9: and with the move's perspective camera, compiled and drawn once into a small target)
      moveCam.position.set(5.9, 1.2, 9); moveCam.lookAt(5.9, 0.4, 6); moveCam.updateProjectionMatrix(); moveCam.updateMatrixWorld();
      X.renderer.compile(X.people, moveCam); X.renderer.compile(ov, moveCam);
      const rt = new THREE.WebGLRenderTarget(64, 36), was = X.renderer.getRenderTarget();
      X.renderer.setRenderTarget(rt); X.renderer.render(X.people, moveCam); X.renderer.render(ov, moveCam); X.renderer.setRenderTarget(was); rt.dispose();
      props.children.forEach((o, i) => { o.visible = vis[i]; });
      for (const o of [pool, ...beams, flash]) o.visible = false;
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
  return { attach, vote, redirect, camera, frame, lightRoom, lightActor, post, info, warm, get running() { return !!S; }, get lit() { return active.value; }, get moving() { return !!S?.rig && st.mode === 'qd'; }, holiday: HOLIDAY, test: TEST };
}
