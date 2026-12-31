// Kiss Cam's camera (owner, 31 Dec 2026: "like the yee haw and pardner event, it should include some cool cinematics"): two moves on the duel's
// stage (3d-quickdraw.js cine()). Seconds from the start of the move. g = the duel's geometry: P left, Y right, see there.
//   kiss: down to the two, a face each, slowly round them while they lean in, the kiss in slow motion, back up
//   gag:  the same start, so nobody knows yet; then the camera stands still and lets it hurt
import { V3, keyAim, keyView, unwrap, faceShot, faceAt, makeRig, MOVE } from './3d-quickdraw.js';
const { add, sub, mul, len, UP, lerp } = V3;
export const KISS = { FACES: 2.5, HALF: 3.35, LEAN: 4.2, TOUCH: 5.7, OUT: 8.5, RISE: 9.0, END: 10.9 };
export const GAG = { FACES: 2.5, HALF: 3.35, WIDE: 4.2, LEAN: 4.5, DODGE: 5.2, FLOP: 5.95, OUT: 9.4, RISE: 9.6, END: 11.4 };
const seg = (t0, t1, keys) => ({ t0, t1, rig: makeRig(unwrap(keys)) });
function frame(g) {
  const F = mul(add(faceAt(g, 'P'), faceAt(g, 'Y')), 0.5), top = Math.max(g.P.top, g.Y.top), span = len(sub(faceAt(g, 'Y'), faceAt(g, 'P'))) + (g.P.vw + g.Y.vw) * 0.42;
  const low = [F[0], g.C[1] + 0.46 * top, F[2]];
  return { F, top, low, span, wide: Math.max(top * 1.75, span * 1.35 * 9 / 16), tight: Math.max(1.55 * Math.max(g.P.vh, g.Y.vh), (g.P.vw + g.Y.vw) * 0.95 * 9 / 16), y0: g.sea > 0 ? 0 : -180 };
}
function open(g, f, end) {
  const { low, wide, y0 } = f;
  return g.sea > 0
    ? [seg(0, end, [keyView(0, g.handin, MOVE.D0, false), keyAim(1.0, low, 24, 20, 14, wide * 1.7), keyAim(1.9, low, 10, 3, 8, wide * 1.12), keyAim(end, low, 3, 0, 7, wide)])]
    : [seg(0, 0.9, [keyView(0, g.handin, MOVE.D0, false), keyAim(0.9, low, -14, 24, 15, wide * 1.5)]),
      seg(0.9, end, [keyAim(0.9, add(low, mul(UP, 0.5)), y0 + 9, 13, 9.4, wide * 1.3), keyAim(1.8, low, y0 + 2, 1, 8, wide * 1.08), keyAim(end, low, y0 - 2, -1, 7.2, wide)])];
}
export function kissShots(g) {
  const f = frame(g), { F, low, wide, tight, y0 } = f, K = KISS, out = open(g, f, K.FACES), land = g.handout.F, mix = (k) => add(mul(low, 1 - k), mul(land, k));
  out.push(faceShot(g, 'P', K.FACES, K.HALF), faceShot(g, 'Y', K.HALF, K.LEAN));
  const round = [keyAim(K.LEAN, low, y0 - 15, 2, 6.4, lerp(wide, tight, 0.35), 3), keyAim(K.TOUCH, F, y0 - 7, 1, 5.4, tight, 0), keyAim(7.1, F, y0 + 6, 2, 5.2, tight * 1.04, -2)]   // (never round so far that a flat cutout turns thin);
  if (g.sea > 0) out.push(seg(K.LEAN, K.END, [...round, keyAim(K.OUT, low, 17, 8, 6.2, wide, 0), keyAim(9.6, mix(0.4), 9, 25, 15, lerp(wide, g.handout.fh, 0.4)), keyView(K.END, g.handout, MOVE.D0)]));
  else out.push(seg(K.LEAN, 8.0, [...round, keyAim(8.0, F, y0 + 11, 3, 5.6, tight * 1.2, -2)]),
    seg(8.0, K.END, [keyAim(8.0, low, 13, 5, 6.4, wide * 0.92), keyAim(8.9, low, 6, 9, 7.4, wide), keyAim(9.7, mix(0.4), 3, 25, 15, lerp(wide, g.handout.fh, 0.4)), keyView(K.END, g.handout, MOVE.D0)]));
  return out;
}
// first: whose face comes first (the one who said yes)
export function gagShots(g, first = 'P') {
  const f = frame(g), { low, wide, y0 } = f, K = GAG, out = open(g, f, K.FACES), land = g.handout.F, mix = (k) => add(mul(low, 1 - k), mul(land, k)), flat = add(low, mul(UP, -0.06 * f.top));
  out.push(faceShot(g, first, K.FACES, K.HALF), faceShot(g, first === 'P' ? 'Y' : 'P', K.HALF, K.WIDE));
  const still = [keyAim(K.WIDE, low, y0 - 4, 1, 7.4, wide * 1.12), keyAim(K.FLOP, flat, y0 - 2, 1.5, 7.6, wide * 1.18)];
  if (g.sea > 0) out.push(seg(K.WIDE, K.END, [...still, keyAim(K.OUT, flat, 3, 4, 9.4, wide * 1.55), keyAim(10.2, mix(0.4), 2, 25, 16, lerp(wide * 1.5, g.handout.fh, 0.4)), keyView(K.END, g.handout, MOVE.D0)]));
  else out.push(seg(K.WIDE, K.OUT, [...still, keyAim(K.OUT, flat, y0 + 3, 3, 9.2, wide * 1.6)]), seg(K.OUT, K.END, [keyAim(K.OUT, low, 5, 12, 10, wide * 1.4), keyAim(10.3, mix(0.45), 2, 26, 16, lerp(wide * 1.4, g.handout.fh, 0.45)), keyView(K.END, g.handout, MOVE.D0)]));
  return out;
}
