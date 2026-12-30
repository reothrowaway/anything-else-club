// Reeducate as DinkDonk Cinema plays it (owner, 22 Dec 2026: "the reeducate action should be the same as the dinkdonk
// project"). Ported from ../standby/cinema-3d.html REEDUCATE and shared/room.js PEPE_OF: the camera moves in; "oh no"; the
// Yee emote swells to 2.6x while it rots (sepia, grey, darker), shakes and glows red, then collapses to nothing; a flash, a
// green beam, shockwaves, ash and sparks, a jolt, a green wave over the whole room; the emote's own Pepe version bounces in
// with a pulsing aura; PEPE WINS; the camera goes back. The chatter stays reeducated: a later Yee emote comes out as its Pepe.
// The emote's own part (size, tilt, colours) is given to 3d-crowd.js as a pose; the effects are elements in the events' layer.
export const PEPE_OF = { YEE: 'PEPE', diNoThanks: 'NoThanks', YeeMODS: 'pepeMODS', YeeLaugh: 'PepeLaugh', YeeSmug: 'pepeSmug',
  nathanYee: 'nathanPEPE', TeddYEE: 'TeddyPepe', ComfYEE: 'pepoComfy', diNOWAY: 'monkaS', YEEHAW: 'PARDNER',
  FeelsPeekMan: 'FeelsBadMan', KYEK: 'KEK', YAM: 'pepeJAM' };
// ms from the start: the camera gets there, the emote rots for `decay`, the burst, PEPE WINS, back to normal
export const REEDU = { arrive: 2000, decay: 3600, burst: 5600, win: 6500, total: 12500 };
// /die (owner, 30 Dec 2026): the same rot and burst with "/die" for "oh no"; no Pepe, no PEPE WINS, the chatter is gone
export const DIE_TOTAL = 9000;

// u, size, dx px, dy px, tilt deg, grey, sepia, brightness, contrast, red glow, opacity
const DECAY = [
  [0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 1], [.08, 1.04, -1, 0, -1, 0, .15, 1, 1, .5, 1], [.16, 1.1, 1.5, -.5, 1.5, 0, .3, 1, 1.1, .3, 1],
  [.26, 1.2, -2, .5, -2, .25, .4, 1, 1.25, .75, 1], [.36, 1.34, 2.5, -1, 2.5, .45, .5, .88, 1.4, .35, 1], [.46, 1.5, -3, 1, -3, .6, .58, .78, 1.6, .85, 1],
  [.56, 1.7, 3.5, -1, 3, .75, .62, .68, 1.8, .4, 1], [.64, 1.9, -4, 1.5, -3.5, .88, .66, .6, 1.95, 1, 1], [.72, 2.15, 4.5, -1.5, 4, 1, .68, .54, 2.05, .5, 1],
  [.79, 2.35, -5, 1, -4, 1, .6, .62, 2.1, 1, 1], [.85, 2.5, 5, -1, 4.5, 1, .4, .9, 2.2, .6, 1], [.89, 2.62, 0, 0, -2, 1, 0, 1.5, 2.4, .2, 1],
  [.93, .9, 0, 0, 3, 1, 0, .4, 2.2, 0, .9], [.97, .2, 0, 0, -6, 1, 0, .2, 1, 0, .6], [1, .01, 0, 0, 12, 1, 0, .05, 1, 0, 0]];
// u, size, tilt, opacity
const ARRIVE = [[0, .03, -8, 0], [.18, 1.75, 6, 1], [.42, .84, -4, 1], [.66, 1.24, 0, 1], [.84, .96, 0, 1], [1, 1, 0, 1]];
function at(keys, u, ease) {
  let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], f = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))), k = ease ? f ** 1.7 : f * f * (3 - 2 * f);
  return a.map((v, j) => v + (b[j] - v) * k);
}
// e: ms since the start. What 3d-crowd.js draws the emote with (null = as usual)
export function reeduPose(e) {
  const d = (e - REEDU.arrive) / REEDU.decay;
  if (d <= 0) return { tilt: 0, bob: 0 };
  if (d < 1) {
    const [, k, dx, dy, tilt, grey, sepia, bright, contrast, red, op] = at(DECAY, d, true);
    return { tilt, bob: -dy, dx, k, look: [grey, sepia, bright, contrast], glow: [1, .16, .16, red], op };
  }
  const t = e - REEDU.burst, [, k, tilt, op] = at(ARRIVE, Math.min(1, t / 1250), false), g = Math.max(0, 1 - t / 6000);
  return { tilt, bob: 0, k: t < 1250 ? k : 1, look: [0, 0, 1 + 1.3 * g ** 6, 1], glow: [.36, 1, .42, .9 * g], op };
}

let css = false;
function styles() {
  if (css) return;
  css = true;
  const st = document.createElement('style');
  st.textContent = `
    .reedu-fx { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 96000; }
    .reedu-flash { border-radius: 50%; background: radial-gradient(circle, #fff 0%, rgba(240,255,235,.95) 22%, rgba(120,255,140,.6) 50%, transparent 72%); }
    .reedu-red { border-radius: 50%; mix-blend-mode: screen; background: radial-gradient(circle, rgba(255,30,30,.75) 0 18%, rgba(255,20,20,.35) 42%, transparent 70%); }
    .reedu-ring { border-radius: 50%; border: 3px solid rgba(170,255,180,.95); box-shadow: 0 0 12px rgba(93,255,106,.85), inset 0 0 10px rgba(93,255,106,.6); box-sizing: border-box; }
    .reedu-beam { width: 14px; height: 520px; margin: -460px 0 0 -7px; transform-origin: 50% 88%;
      background: linear-gradient(180deg, transparent, rgba(135,255,150,.75) 40%, #eaffe8 52%, rgba(82,255,111,.7) 64%, transparent); filter: drop-shadow(0 0 10px rgba(76,255,110,.95)); }
    .reedu-aura { border-radius: 50%; mix-blend-mode: screen; background: radial-gradient(ellipse, rgba(200,255,200,.5) 0 12%, rgba(77,255,115,.42) 28%, rgba(31,216,76,.22) 52%, transparent 74%); }
    .reedu-ash { border-radius: 45% 55% 55% 45%; background: radial-gradient(circle at 30% 25%, #c7b69b, #655648 68%, #302820); box-shadow: 0 0 2px rgba(38,29,22,.85); }
    .reedu-spark { border-radius: 50%; background: #baff9b; box-shadow: 0 0 4px #45ff70, 0 0 9px rgba(53,255,98,.86); }
    .reedu-wave { border-radius: 50%; border: 1px solid rgba(195,255,200,.98); box-sizing: border-box; will-change: transform, opacity;
      box-shadow: 0 0 5px 1.5px rgba(54,255,105,.8), inset 0 0 6px 1.5px rgba(51,255,101,.5), 0 0 13px 4px rgba(28,200,68,.35); }
    .reedu-wash { border-radius: 50%; will-change: transform, opacity; background: radial-gradient(circle, rgba(132,255,153,.22) 0 23%, rgba(69,247,105,.17) 35%, rgba(29,180,70,.08) 51%, transparent 66%); }
    .reedu-win { font: 400 34px/1 'Bebas Neue', Oswald, Impact, sans-serif; letter-spacing: .08em; color: #7dff7a; white-space: nowrap;
      text-shadow: 0 0 6px #2bff4d, 0 0 14px #19d63a, 0 0 28px rgba(25,214,58,.8), 0 2px 0 #0b3d12; -webkit-text-stroke: .6px #0d4d18; }`;
  document.head.append(st);
}
const rand = (a, b) => a + Math.random() * (b - a);

export function reeduEffects(layer, stage) {
  styles();
  const live = new Set();
  function fx(cls, x, y, keys, opts, size, text) {
    const el = document.createElement('div');
    el.className = `reedu-fx ${cls}`;
    if (text) el.textContent = text;
    if (size) Object.assign(el.style, { width: `${size}px`, height: `${size}px`, marginLeft: `${-size / 2}px`, marginTop: `${-size / 2}px` });
    layer.append(el); live.add(el);
    el.animate(keys.map((k) => ({ ...k, transform: `translate(${x}px, ${y}px) ${k.transform || ''}` })), { fill: 'both', ...opts }).onfinish = () => { el.remove(); live.delete(el); };
    return el;
  }
  // x, y: the emote's middle (stage px), k: its size against a 50 px emote
  function rot(x, y, k) {
    fx('reedu-red', x, y, [{ transform: `scale(${.8 * k})`, opacity: 0 }, { transform: `scale(${1.1 * k})`, opacity: .35, offset: .2 }, { transform: `scale(${1.2 * k})`, opacity: .15, offset: .35 },
      { transform: `scale(${1.7 * k})`, opacity: .55, offset: .5 }, { transform: `scale(${1.8 * k})`, opacity: .25, offset: .62 }, { transform: `scale(${2.5 * k})`, opacity: .8, offset: .8 }, { transform: `scale(${.2 * k})`, opacity: 0 }],
    { duration: REEDU.decay, easing: 'linear' }, 90);
  }
  // R = 0: only the burst itself (more than one /die at a time); aura: the glow round the new Pepe
  function burst(x, y, k, R, aura = true) {
    fx('reedu-flash', x, y, [{ transform: `scale(${.3 * k})`, opacity: 1 }, { transform: `scale(${4.2 * k})`, opacity: .95, offset: .22 }, { transform: `scale(${5.5 * k})`, opacity: 0 }], { duration: 1100, easing: 'ease-out' }, 40);
    fx('reedu-beam', x, y, [{ transform: `scale(${.6 * k}, .05)`, opacity: 0 }, { transform: `scale(${k}, ${k})`, opacity: .95, offset: .18 },
      { transform: `scale(${2.4 * k}, ${.9 * k})`, opacity: .6, offset: .52 }, { transform: `scale(${.2 * k}, ${.25 * k})`, opacity: 0 }], { duration: 1500, easing: 'ease-out' });
    for (const [duration, delay, end] of [[1300, 0, 6], [1700, 160, 9], [2100, 340, 12]]) {
      fx('reedu-ring', x, y, [{ transform: `scale(${.3 * k})`, opacity: 0 }, { transform: `scale(${1.6 * k})`, opacity: 1, offset: .15 }, { transform: `scale(${end * k})`, opacity: 0 }],
        { duration, delay, easing: 'cubic-bezier(.15,.7,.3,1)' }, 40);
    }
    for (let i = 0; i < 26; i++) {   // ash: out and up, hangs, then drifts down turning
      const a = (i / 26) * Math.PI * 2 + rand(-.25, .25), d = rand(40, 110) * k, dx = Math.cos(a) * d, dy = Math.sin(a) * d * .75 - 22 * k, spin = rand(-720, 720);
      fx('reedu-ash', x, y, [{ transform: 'translate(0px, 0px) rotate(0deg) scale(.3)', opacity: 0 },
        { transform: `translate(${dx * .55}px, ${dy * .55}px) rotate(${spin * .3}deg) scale(${1.3 * k})`, opacity: 1, offset: .2 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${spin * .7}deg) scale(${1.5 * k})`, opacity: .95, offset: .55 },
        { transform: `translate(${dx * 1.15}px, ${dy + 70 * k}px) rotate(${spin}deg) scale(${.6 * k})`, opacity: 0 }], { duration: rand(2200, 3200), delay: rand(0, 160), easing: 'cubic-bezier(.12,.6,.4,1)' }, 7);
    }
    for (let i = 0; i < 14; i++) {
      const a = rand(0, Math.PI * 2), d = rand(45, 95) * k;
      fx('reedu-spark', x, y, [{ transform: 'translate(0px, 0px) scale(0)', opacity: 0 }, { transform: `translate(${Math.cos(a) * d * .25}px, ${Math.sin(a) * d * .25}px) scale(1.3)`, opacity: 1, offset: .2 },
        { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(.2)`, opacity: 0 }], { duration: rand(600, 1000), delay: rand(0, 200), easing: 'ease-out' }, 4);
    }
    if (!R) return;
    // the jolt: the whole picture shakes for a moment
    stage?.animate([{ translate: '0 0' }, { translate: '-9px 5px' }, { translate: '8px -6px' }, { translate: '-6px -4px' }, { translate: '5px 4px' }, { translate: '-3px 2px' }, { translate: '2px -1px' }, { translate: '0 0' }],
      { duration: 520, easing: 'ease-out' });
    // the wave: out to the farthest corner of the room
    // (V3: made at a sixth of the size and scaled up on the compositor: at full size its glow took seconds to paint)
    fx('reedu-wave', x, y, [{ transform: 'scale(.18)', opacity: .9 }, { transform: 'scale(.84)', opacity: 1, offset: .12 }, { transform: 'scale(4.8)', opacity: .9, offset: .68 }, { transform: 'scale(6.24)', opacity: 0 }],
      { duration: 2600, delay: 120, easing: 'cubic-bezier(.12,.5,.22,1)' }, R / 3);
    fx('reedu-wash', x, y, [{ transform: 'scale(.3)', opacity: .7 }, { transform: 'scale(2.1)', opacity: 1, offset: .26 }, { transform: 'scale(4.5)', opacity: .5, offset: .65 }, { transform: 'scale(6.3)', opacity: 0 }],
      { duration: 2600, delay: 120, easing: 'ease-out' }, R / 3);
    if (aura) fx('reedu-aura', x, y, [{ transform: `scale(${.7 * k})`, opacity: 0 }, { transform: `scale(${1.3 * k})`, opacity: .85, offset: .14 }, { transform: `scale(${1.05 * k})`, opacity: .5, offset: .3 },
      { transform: `scale(${1.5 * k})`, opacity: .9, offset: .46 }, { transform: `scale(${1.15 * k})`, opacity: .5, offset: .63 }, { transform: `scale(${1.35 * k})`, opacity: .75, offset: .78 }, { transform: `scale(${1.6 * k})`, opacity: 0 }],
    { duration: 4800, delay: 250, easing: 'ease-in-out' }, 120);
  }
  function win(x, y, k) {
    const to = (dy, sc) => `translate(0px, ${dy * k}px) translate(-50%, -50%) scale(${sc * k})`;
    fx('reedu-win', x, y, [{ transform: to(12, .3), opacity: 0 }, { transform: to(0, 1.35), opacity: 1, offset: .07 }, { transform: to(0, 1), opacity: 1, offset: .13 },
      { transform: to(-4, 1.05), opacity: 1, offset: .55 }, { transform: to(-6, 1), opacity: 1, offset: .86 }, { transform: to(-18, 1), opacity: 0 }],
    { duration: REEDU.total - REEDU.win - 300, easing: 'ease-out' }, 0, 'PEPE WINS');
  }
  // an interrupted show takes its effects with it
  const clear = () => { for (const el of live) el.remove(); live.clear(); };
  return { rot, burst, win, clear };
}
