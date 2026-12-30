// The bouncer (owner, 30 Dec 2026: "a chatter gets thrown out, then sneaks back in wearing a fake mustache").
// makeBouncer(C, H): C = the crowd's own API (3d-crowd.js clubApi), H = the shows' helpers (makeClubShows' H plus showCast, showRelease,
// fillRole, wear, unwear, evEl, evLayer, beachShows, showCandidates, gatherBeach, openPoint, closest, onFloor, ctl) and E, the page.
// Returns the show { automatic, small, cast(manual, who), start(c), step(s, t), end(s, why), chat?(m) } (chat: every live chat line).
//
// The bouncer is the club's own alligator from the sidewalk post (club-life-b's mascot sheets). While the show runs his loop at the
// post is hidden and a stand-in walker wears the same pictures: it walks (the legs are lifted out of the idle frame), carries the
// chatter on one raised hand and is back on the exact spot when the loop takes over again. Club only: the beach has no door.
// About 40 s: spot > go > tap > lift > carry > wind > toss > brush/up > stache > sneak > squint > slip > wink.
import * as THREE from 'three';

const SHEETS = '/club/art/club-life-b/mascot-bouncer-';
// Stage px. The post is the loop's own feet; the gate is the gap in the rail (pack-m queue.gap); he throws from in front of the east
// gate pillar to the west, away from the rope and its queue, so post, gate and landing fit in one close shot.
const POST = [943, 890], GATE = [818, 884], THROW = [866, 899], LAND = [782, 920], REST = [748, 926];
const SNEAK = [REST, [778, 915], [806, 891], [812, 852], [798, 814]], AT_GATE = 2;   // the third mark: right under the bouncer's nose
const OUTSIDE = [846, 868];
const COOL = 15 * 60_000;
// one frame for the walker: 92 x 119 sheet px (1.5 to a stage px), the feet in the middle of the lower edge, room above for the arm
const FW = 92, FH = 119, CX = 16, CY = 24, CELL = [132, 147], HEM = 64, FIG = 62;

const paint = (rows, ink) => {
  const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ink[ch]) { g.fillStyle = ink[ch]; g.fillRect(x, y, 1, 1); } }));
  return c;
};
// the pale rim keeps it readable on dark emotes (and makes it look stuck on)
const STACHE = ['.oo...................oo.', 'oKKo.................oKKo', 'oK.Ko...oooo.oooo...oK.Ko', 'oKo.oooKKKKKoKKKKKooo.oKo', 'oKKoKKKKhhKKKKKhhKKKKoKKo',
  '.oKKKKhhKKKKKKKKKhhKKKKo.', '..oKKKKKKKKoooKKKKKKKKo..', '...ooKKKKoo...ooKKKKoo...', '.....oooo.......oooo.....'];
const STAR = ['....#....', '...#W#...', '...#W#...', '###YWY###', '#YWWWWWY#', '.#YYYYY#.', '..#YPY#..', '..#P#P#..', '.##...##.'];
const load = (u) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = u; });

export function makeBouncer(C, H) {
  const { walkers, events, director, SB } = C, { E, rnd, clamp, floatAt, personH, nearestClear = C.nearestClear } = H;
  let idle = null, wave = null, loading = null, lastAt = -Infinity, starUrl = '', seq = 0;
  const sheets = () => { loading ||= Promise.all([load(SHEETS + 'idle.png'), load(SHEETS + 'wave.png')]).then(([a, b]) => { idle = a; wave = b; }); return !!(idle && wave); };
  const here = (w) => !!w && walkers.get(w.key) === w;
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  // ---------- the mustache: a small cutout on the chatter's cutout, for a while after the show ----------
  let stacheTex = null;
  const cols = new Uint8Array(48);
  const probe = document.createElement('canvas'); probe.width = probe.height = 48;
  const pg = probe.getContext('2d', { willReadFrequently: true });
  // where the upper lip should be: from the emote's opaque part, as fractions of the cutout (x from its middle, y from the feet).
  // A tall figure's face is taken to be its top square, a wide picture's (a face with presents beside it) its fullest square
  function lip(tex, out) {
    out.x = 0; out.y = .37; out.w = .6; out.h = 1;
    try {
      pg.clearRect(0, 0, 48, 48); pg.drawImage(tex.cv, 0, 0, 48, 48);
      const d = pg.getImageData(0, 0, 48, 48).data; let x0 = 48, x1 = -1, y0 = 48, y1 = -1; cols.fill(0);
      for (let i = 0; i < 2304; i++) if (d[i * 4 + 3] > 110) { const x = i % 48, y = (i / 48) | 0; cols[x]++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < x0) return;
      const a = tex.aspect || 1, sq = Math.round((y1 - y0 + 1) / a);   // (a square's columns)
      if (x1 - x0 + 1 > sq * 1.25 && sq > 0) {
        let best = -1, at = x0;
        for (let x = x0; x + sq <= x1 + 1; x++) { let n = 0; for (let j = 0; j < sq; j++) n += cols[x + j]; if (n > best) { best = n; at = x; } }
        x0 = at; x1 = at + sq - 1;
      }
      const bw = (x1 - x0 + 1) / 48 * a, bh = (y1 - y0 + 1) / 48, face = Math.min(bh, bw * 1.15);   // in cutout heights
      out.x = (x0 + x1 + 1) / 96 - .5; out.y = 1 - y0 / 48 - face * .63; out.w = .64 * Math.min(bw, face * 1.1);
    } catch { /* a picture that can't be read: the middle */ }
  }
  const worn = new Set();
  function wearStache(w) {
    w.stache?.drop();
    if (!stacheTex) { stacheTex = new THREE.CanvasTexture(paint(STACHE, { o: '#ffe2b8', K: '#22110f', h: '#7a4326' })); stacheTex.colorSpace = THREE.SRGBColorSpace; stacheTex.magFilter = stacheTex.minFilter = THREE.NearestFilter; stacheTex.generateMipmaps = false; }
    const mat = new THREE.SpriteMaterial({ map: stacheTex, transparent: true, alphaTest: .5, toneMapped: false });
    mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace(/}\s*$/, ' gl_FragColor.a = .99;\n}'); };   // finished art (3d-life.js card)
    mat.customProgramCacheKey = () => 'club-stache';
    E.occl?.patch(mat);
    const sp = new THREE.Sprite(mat); sp.layers.set(2); sp.visible = false; E.scene3.add(sp);
    const at = { x: 0, y: 0, w: 0, h: 0 };
    let tex = null, size = 0, fell = 0;
    const st = { until: Infinity,
      // from pose(): right after the cutout is placed, so it has the same bob, lean, spin, side and size
      place(o, t, k, right, up, fwd, show) {
        if (window.Beach?.active) { st.drop(); return; }   // it stays in the club
        if (!fell && t > st.until) { fell = t; floatAt(o, '😳', '#ffe9a8'); }
        const u = fell ? (t - fell) / 900 : 0;
        if (u > 1.4) { st.drop(); return; }
        sp.visible = show && !(u > 1 && (t >> 6) & 1);
        if (!show) return;
        const cv = o.tex.cv;
        if (cv && (o.tex !== tex || cv.width !== size)) { tex = o.tex; size = cv.width; lip(tex, at); }   // (a new emote, or its picture has loaded)
        const body = o.sprite, r = body.material.rotation, tall = body.scale.y, v = Math.max(.03, at.y - Math.min(1, u) ** 2 * at.y);
        const ox = at.x * body.scale.x, oy = v * tall, c = Math.cos(r), n = Math.sin(r), wide = at.w * tall;
        sp.position.copy(body.position).addScaledVector(right, ox * c - oy * n).addScaledVector(up, ox * n + oy * c).addScaledVector(fwd, -.03);
        sp.scale.set(wide * Math.max(.05, Math.abs(body.scale.x) / (tall * (o.tex.aspect || 1))), wide * STACHE.length / STACHE[0].length, 1);   // (a spin narrows it too)
        mat.rotation = r + Math.sin(Math.min(1, u) * 5) * .7;
        if (mat.userData.occlWz) mat.userData.occlWz.value = o.wz8;
      },
      drop() { sp.removeFromParent(); mat.dispose(); worn.delete(w); if (w.stache === st) w.stache = null; } };
    w.stache = st; worn.add(w);
    return st;
  }
  // "Restart the scene" and a trip take every mustache off, also one left over from an earlier show
  const interrupt = events.interrupt;
  events.interrupt = (why) => { interrupt(why); if (worn.size && /restart|scene/.test(why)) for (const w of [...worn]) w.stache?.drop(); };

  // ---------- the bouncer as a walker ----------
  function makeCroc() {
    const w = H.makeWalker(`p:bouncer:${++seq}`, 'd', 'Bouncer', '#9dff7a');
    walkers.set(w.key, w); H.freeSeat(w);
    const cv = document.createElement('canvas'); cv.width = FW; cv.height = FH;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
    Object.assign(w, { performer: true, script: true, standIn: true, holds: -1, hold: 0, born: -1e9, last: Date.now() - 600_000, partyDance: true,   // (partyDance: his way may cross the dance floor)
      x: POST[0], y: POST[1], tx: POST[0], ty: POST[1], path: [], pause: 9999, atMark: true,
      tex: { cv, g: cv.getContext('2d'), tex, aspect: FW / FH, users: new Set() }, pic: { t: 'img', name: 'club-bouncer', src: '' }, emote: { t: 'img', name: 'club-bouncer', src: 'club-bouncer' } });
    w.sprite.material.map = tex; w.sprite.material.needsUpdate = true;
    w.big = 1; w.size0 = w.want = w.big = (FH / 1.5) / (C.scaleAt(w) * C.H0);   // the loop's own size on the post
    Object.defineProperty(w, 'bigTo', { get: () => w.want, set() {} });   // (the supporters' check sets everyone else back to 1 every 5 s)
    w.front = true;
    return w;
  }
  // arm: 0 folded, 1 the wave's frames by `f`, 2 the raised arm, one forearm longer; leg: -1 none, 0 / 1 which one is up
  function drawCroc(w, arm, f, leg) {
    const key = arm * 1000 + f * 4 + leg;
    if (w.drawn === key) return;
    w.drawn = key;
    const { g, tex } = w.tex, im = arm ? wave : idle, sx = (f % 8) * CELL[0] + CX, sy = Math.floor(f / 8) * CELL[1];
    const cut = (x, y, cw, ch, dx = 0, dy = 0) => g.drawImage(im, sx + x, sy + y, cw, ch, x + dx, y + CY + dy, cw, ch);
    g.clearRect(0, 0, FW, FH);
    cut(0, HEM, 47, 95 - HEM, 0, leg === 0 ? -5 : 0);   // the legs first: a lifted one goes up behind the jacket's hem
    cut(47, HEM, 16, 95 - HEM, 0, leg === 1 ? -5 : 0);
    cut(63, HEM, FW - 63, 95 - HEM);   // the tail
    cut(0, 0, FW, HEM);
    if (arm === 2) cut(47, 16, 15, 27, 0, -19);
    tex.needsUpdate = true;
  }

  // ---------- small things over the picture (they move and zoom with it) ----------
  // a word or an emoji over someone's head, big enough for the streamer's small window at the show's zoom
  function pop(s, w, text, color, ms = 1500, size = 15, plate = 'rgba(10,9,22,.9)') {
    for (const p of s.pops) if (p.w === w) p.until = 0;
    const el = H.evEl('', '', w.x, w.y, 99999), b = document.createElement('div');
    b.textContent = text;
    b.style.cssText = `font:900 ${size}px/1.15 Verdana,sans-serif;color:${color};background:${plate};border:1.5px solid currentColor;border-radius:5px;padding:1px 5px 2px;box-shadow:1px 1px 0 rgba(0,0,0,.55)`;
    b.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.15)', offset: .7 }, { transform: 'scale(1)' }], 180);
    el.append(b);
    s.pops.push({ el, w, until: performance.now() + ms, x: -1, y: -1 });
  }
  function stepPops(s, t) {
    for (let i = s.pops.length - 1; i >= 0; i--) {
      const p = s.pops[i];
      if (t > p.until || !here(p.w)) { p.el.remove(); s.pops.splice(i, 1); continue; }
      const up = p.w === s.b ? FIG * s.grow() + 16 : s.up, x = Math.round(p.w.x), y = Math.round(p.w.y - up);
      if (x !== p.x || y !== p.y) { p.x = x; p.y = y; p.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; }
    }
  }
  // a pixel dust puff at the feet
  const PUFF = ['#341948', '#9264a7', '#e6b9ce', '#ffe5cd'];
  function puff(s, x, y, n = 6, size = 1) {
    const el = document.createElement('canvas'); el.width = 72; el.height = 34; el.className = 'ev';
    el.style.cssText = `width:144px;height:68px;image-rendering:pixelated;z-index:${Math.round(y) + 6}`;
    el.style.transform = `translate(${Math.round(x) - 72}px, ${Math.round(y) - 52}px)`;
    H.evLayer.append(el);
    s.puffs.push({ el, g: el.getContext('2d'), t0: performance.now(), n, size, f: -1 });
  }
  function stepPuffs(s, t) {
    for (let i = s.puffs.length - 1; i >= 0; i--) {
      const p = s.puffs[i], f = Math.floor((t - p.t0) / 55);
      if (f === p.f) continue;
      p.f = f;
      if (f > 12) { p.el.remove(); s.puffs.splice(i, 1); continue; }
      const u = f / 12, g = p.g;
      g.clearRect(0, 0, 72, 34);
      for (let pass = 0; pass < 4; pass++) for (let j = 0; j < p.n; j++) {
        const sd = j % 2 ? 1 : -1, o = 1 - (1 - u) ** 2, px = 36 + sd * (3 + o * (8 + 5 * (j >> 1))) * p.size, py = 26 - o * (2 + (j * 5) % 9) * p.size;
        const r = Math.round((5 - (j >> 1) * .6) * p.size * Math.sin(Math.PI * (.25 + .75 * u))) - pass + (pass ? 0 : 1);
        if (r < 1) continue;
        g.fillStyle = PUFF[pass];
        for (let k = -r; k <= r; k++) { const w = Math.round(Math.sqrt(r * r - k * k + r * .6)); g.fillRect(Math.round(px) - w - (pass > 1 ? 1 : 0), Math.round(py) + k - (pass > 1 ? 1 : 0), 2 * w + 1, 1); }
      }
    }
  }
  function stars(s) {
    starUrl ||= paint(STAR, { '#': '#341948', W: '#fffbd6', Y: '#ffcf51', P: '#ff894b' }).toDataURL();
    for (let i = 0; i < 3; i++) {
      const el = H.evEl('', '', s.w.x, s.w.y, 99000), im = document.createElement('img');
      im.src = starUrl; im.alt = ''; im.style.cssText = 'display:block;width:14px;height:14px;image-rendering:pixelated';
      el.append(im); s.stars.push(el);
    }
  }
  function stepStars(s, t) {
    for (let i = 0; i < s.stars.length; i++) {
      const a = t / 260 + i * 2.094;
      s.stars[i].style.transform = `translate(${(s.w.x + Math.cos(a) * 24).toFixed(1)}px, ${(s.w.y - s.wide() - 14 + Math.sin(a) * 6).toFixed(1)}px) translate(-50%, -50%)`;
    }
  }
  // the two seconds of the throw: the bubbles in front of it go faint
  const hush = (on) => { E.bubbleLayer.style.transition = 'opacity .25s'; E.bubbleLayer.style.opacity = on ? '.12' : ''; };
  const noStars = (s) => { for (const el of s.stars) el.remove(); s.stars.length = 0; };

  // the room looks on: a few of the nearest turn round and react
  function react(s, x, y, far, marks, n, cheer) {
    for (const o of walkers.values()) {
      if (n <= 0) return;
      if (o === s.w || o === s.b || o.jan || o.script || o.leaving || !o.placed || Math.hypot(o.x - x, (o.y - y) * 1.4) > far || Math.random() < .3) continue;
      n--;
      C.face(o, x - o.x); floatAt(o, marks[Math.floor(Math.random() * marks.length)], '#ffe9a8');
      if (cheer) o.cheerUntil = performance.now() + rnd(1200, 2200);
    }
  }

  // whoever stands idle where he throws and they land (or in the gate) strolls on
  const CLEAR = [GATE, THROW, LAND, REST, SNEAK[3], SNEAK[4]];
  function makeRoom(s) {
    for (const o of walkers.values()) if (o !== s.w && o !== s.b && !o.jan && !o.script && !o.leaving && !o.seat && !o.group && !o.l3Held && o.pause > .3 && CLEAR.some((p) => Math.abs(o.x - p[0]) < 52 && Math.abs(o.y - p[1]) < 30)) o.pause = .05;
  }

  // ---------- who ----------
  const OFF = new Set(['d:destiny', 'd:mrmouton', 'k:mrmouton', 'k:dancantstream']);   // the two leaders and the channel itself
  const spared = (w) => OFF.has(w.key) || C.tierOf(w) > 0 || (w.big || 1) > 1.05 || w.gold || H.isMod(w.nick)
    || (H.ctl.vips || []).some((v) => v?.name && v.name.toLowerCase() === w.nick.toLowerCase());
  const ok = (w) => H.isFree(w) && !w.performer && !w.queued && !w.beach && !w.couple && !w.riding && !w.l3Held && w.placed && w.emote && !w.tex?.pending && !w.tex?.failed
    && H.inClubFloor(w.x, w.seat ? w.seat.y : w.y) && !spared(w);
  const floorOf = (w) => (w.seat ? [w.seat.x, w.seat.y] : [w.x, w.y]);
  // behind a light rig the pickup can't be seen (30 Dec 2026): those are taken last. Stage px, round the feet of the two trusses and the mirror ball
  const behindRig = (w) => { const [x, y] = floorOf(w); return (x > 800 && x < 1000 && y < 600) || (x > 240 && x < 410 && y > 590 && y < 720); };
  const from = { x: 0, y: 0, partyDance: true };
  function markBy(w) {   // beside them, on the side he comes from; null if he can't get there
    const [x, y] = floorOf(w), side = x < POST[0] ? 1 : -1;
    [from.x, from.y] = POST;
    for (const d of [side, -side]) { const p = nearestClear([x + d * 36, y + 2]); if (H.reachable(from, p)) return p; }
    return null;
  }

  return {
    automatic: true, small: true,
    cast(manual, who) {
      if (!sheets() || !C.scene || window.Beach?.active) return null;   // (club only)
      if (!manual && performance.now() - lastAt < COOL) return null;
      const all = [...walkers.values()].filter(ok), nick = typeof who === 'string' ? who.toLowerCase() : '';
      const list = nick ? all.filter((w) => w.nick.toLowerCase() === nick) : all.sort((a, b) => behindRig(a) - behindRig(b) || b.last - a.last);
      // one of the five who chatted last
      const first = list.splice(0, 5).sort(() => Math.random() - .5).sort((a, b) => behindRig(a) - behindRig(b));
      for (const w of [...first, ...list.slice(0, 5)]) { const mark = markBy(w); if (mark) return { w, mark }; }
      if (!manual || nick) return null;
      // the panel, an empty club: a chatter who is active in DGG chat is found inside
      const act = (SB.activeChatters?.() || []).map((c) => c.nick || c).find((n) => n && !H.isMod(n) && !walkers.has(`d:${String(n).toLowerCase()}`) && !OFF.has(`d:${String(n).toLowerCase()}`));
      if (!act) return null;
      const w = H.makeWalker(`d:${String(act).toLowerCase()}`, 'd', String(act), SB.nickColor(String(act)));
      walkers.set(w.key, w); w.last = Date.now() - 600_000; w.hold = 0;
      H.setEmote(w, H.poolEmote(w.nick)); H.freeSeat(w);
      [w.x, w.y] = nearestClear([700, 850]); w.tx = w.x; w.ty = w.y; w.path = [];
      const mark = markBy(w);
      return mark ? { w, mark } : null;
    },
    start(c) {
      const { w } = c, b = makeCroc(), life = H.life?.(), t = performance.now();
      lastAt = t;
      const s = { c, w, b, phase: 'spot', at: t, pops: [], puffs: [], stars: [], up: 74, cam: { x: POST[0], y: POST[1] - 34, z: 2.5 }, arm: 0, hidden: [], life, lead: [0, 0], leg: 0, i: 0,
        grow: () => (b.big || 1) / b.size0, scale: () => w.s || C.scaleAt(w), wide: () => (w.emH || 50) * (w.s || 1) * Math.min(1.1, w.tex?.aspect || 1) };
      // his loop at the post makes way (and his wristband check with it: the line lets itself in)
      if (life) {
        for (const card of life.sprites) if (/^loop\.mascot-bouncer/.test(card.a?.id || '')) { s.hidden.push([card, card.show]); card.show = () => { card.sp.visible = false; }; card.sp.visible = false; }
        s.band = life.wristband; life.wristband = () => false;
      }
      H.evLayer.style.zIndex = '1';   // the show's words over the chat bubbles while it runs
      drawCroc(b, 0, 0, -1);
      b.pose = (now) => {
        const o = s.bp ||= { tilt: 0, bob: 0, dx: 0 }, e = now - s.at, walk = b.pause <= 0;
        o.tilt = o.bob = o.dx = 0;
        if (walk) { o.bob = Math.abs(Math.sin(now / 125)) * 3; o.tilt = Math.sin(now / 125) * 3; }
        else if (s.phase === 'spot') o.bob = e > 600 && e < 1000 ? Math.sin((e - 600) / 400 * Math.PI) * 7 : 0;
        else if (s.phase === 'tap') { const u = (e % 330) / 330; o.tilt = (e < 990 ? Math.sin(u * Math.PI) * 13 : e < 1500 ? 7 : 0) * (b.flip ? 1 : -1); }
        else if (s.phase === 'wind') o.tilt = 15 * ease(e / 380);
        else if (s.phase === 'toss') o.tilt = 15 - 37 * ease(e / 160) + 22 * ease((e - 420) / 400);
        else if (s.phase === 'squint') o.tilt = -10 * ease(e / 300) * (1 - ease((e - 1900) / 300));
        else if (s.brush && now < s.brush) { o.bob = Math.abs(Math.sin(now / 90)) * 2; o.tilt = Math.sin(now / 90) * 4; }
        return o;
      };
      // the chatter carries on where they are, unaware (a seat is kept until he picks them up); their name shows, and nobody covers them
      w.front = true;
      if (w.group) H.leaveGroup(w);
      if (w.seat) { w.script = true; w.pause = 9999; } else C.cast(w, [w.x, w.y]);
      return s;
    },
    step(s, t) {
      const { w, b } = s, z = clamp(director.zoom, 1.8, H.closest()), cam = s.cam, e = t - s.at;
      events.camera = cam;
      if (!here(w) || !here(b) || w.leaving) return 'end';
      const to = (phase) => { s.phase = phase; s.at = t; };
      const look = (x, y, k = 1) => { cam.x = x; cam.y = y; cam.z = Math.min(z * k, H.closest()); };
      // the camera's own lag at a walk is over a second: aim ahead of him
      const chase = (tx, ty) => {
        const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1, r = Math.min(d, 130);
        s.lead[0] += (dx / d * r - s.lead[0]) * .06; s.lead[1] += (dy / d * r - s.lead[1]) * .06;
        look(b.x + s.lead[0], b.y - 42 + s.lead[1]);
      };
      const send = (p, secs) => { b.slow = clamp(Math.hypot(p[0] - b.x, p[1] - b.y) * 1.15 / secs / C.walkSpeed(b.y, true), 1.35, 3); C.cast(b, p); };
      // the cutout turned `deg` clockwise about its middle, whose place is (cx, cy) right of and above the feet mark
      const P = s.wp ||= { tilt: 0, bob: 0, dx: 0, sx: 1 };
      const turned = (deg, cx, cy) => { const k = s.scale(), h = (w.emH || 50) / 2, r = deg * Math.PI / 180; P.tilt = deg; P.dx = cx / k - h * Math.sin(r); P.bob = cy / k - h * Math.cos(r); P.sx = 1; s.up = cy + s.wide() / 2 + 14; return P; };
      const overhead = () => (FIG + 1) * s.grow() + s.wide() / 2, half = () => (w.emH || 50) * s.scale() / 2;
      const side = b.flip ? -1 : 1;

      switch (s.phase) {
        case 'spot':   // someone is on his list
          look(POST[0] - 20, POST[1] - 34);
          if (e > 700 && !s.saw) { s.saw = 1; b.want = b.size0 * 1.16; pop(s, b, '😠', '#ff8a7a', 1100, 17); }
          if (e > 1700) { to('go'); send(s.c.mark, 5.5); }
          break;
        case 'go': {
          const p = floorOf(w); chase(p[0], p[1]);
          if (b.atMark) { to('tap'); b.flip = p[0] > b.x; if (w.emote?.name) C.face(w, p[0] - b.x); }   // (looking the other way)
          else if (e > 14_000) return 'end';
          break;
        }
        case 'tap': {
          const p = floorOf(w);
          look((b.x + p[0]) / 2, b.y - 40, 1.1);
          if (e > 700 && !s.huh) { s.huh = 1; if (w.emote?.name) C.face(w, b.x - p[0]); pop(s, w, '?', '#ffffff', 800, 18); }
          if (e > 1500 && !s.out) {
            s.out = 1;
            pop(s, b, 'OUT!', '#ffffff', 900, 27, '#d81f3f');
            s.arm = 1; react(s, p[0], p[1], 210, ['😮', '👀', '😬'], 5);
          }
          if (e > 2500) {
            s.arm = 2;
            s.from = [w.x - b.x, half() + b.y + 1 - w.y];   // from where they are seen now, a stool's height included
            if (w.seat) H.freeSeat(w);
            w.pause = 9999; w.path = []; w.atMark = false;
            s.lie = THROW[0] > b.x ? 90 : -90;
            to('lift');
            w.pose = (now) => {   // on his hand: with his feet, in the same frame
              const u = s.phase === 'lift' ? ease((now - s.at) / 480) : 1, wig = s.phase === 'wind' ? 0 : Math.sin(now / 75) * 7 * u;
              w.x = w.tx = b.x; w.y = w.ty = b.y + 1;
              const lean = s.phase === 'wind' ? 13 * ease((now - s.at) / 380) : 0;
              return turned(s.lie * u + wig, s.from[0] * (1 - u) + (5 * (b.flip ? -1 : 1) + lean) * u, s.from[1] * (1 - u) + (overhead() + (b.pause <= 0 ? Math.abs(Math.sin(now / 125)) * 3 : 0)) * u);
            };
            pop(s, w, '😱', '#ffe9a8', 1700, 17);
          }
          break;
        }
        case 'lift':
          look(b.x, b.y - 55);
          if (e > 560) { to('carry'); s.legN = 0; makeRoom(s); send(GATE, 4.6); }
          break;
        case 'carry': {   // through the gate, then out in front of the pillar
          chase(THROW[0], THROW[1]);
          if (e > 1900 && !s.no) { s.no = 1; pop(s, w, 'nooo', '#ffb3c8', 1500); }
          if (b.atMark && s.legN === 0) { s.legN = 1; makeRoom(s); send(THROW, .8); }
          else if (b.atMark) { b.flip = false; to('wind'); hush(true); }
          else if (e > 16_000) return 'end';
          break;
        }
        case 'wind':
          look(...OUTSIDE);
          if (e > 620) {
            to('toss'); s.cy = overhead(); s.cx = w.x + 18;
            const at = t;   // (its own clock: s.at starts again with 'brush', and they flew twice)
            w.pose = (now) => {   // an arc with a tumble and one bounce, always landing on the side
              const n = now - at, u = clamp(n / 900, 0, 1), v = clamp((n - 900) / 420, 0, 1), low = s.wide() * .44;
              w.x = w.tx = s.cx + (LAND[0] - s.cx) * u + (REST[0] - LAND[0]) * v; w.y = w.ty = THROW[1] + (LAND[1] - THROW[1]) * u + (REST[1] - LAND[1]) * v;
              return turned(s.lie + (-450 - s.lie) * (u < 1 ? u : 1), 0, v > 0 ? low + Math.sin(Math.PI * v) * 13 : s.cy + (low - s.cy) * u * u + 62 * Math.sin(Math.PI * u));
            };
          }
          break;
        case 'toss':
          look(...OUTSIDE);
          s.arm = e < 260 ? 2 : 1;
          if (e > 900 && !s.thud) { s.thud = 1; puff(s, LAND[0], LAND[1], 10, 1.35); react(s, GATE[0], GATE[1] - 30, 260, ['😮', '💀', '😂'], 5); }
          if (e > 1300) { hush(false); s.arm = 0; stars(s); puff(s, REST[0], REST[1], 6); to('brush'); }
          break;
        case 'brush':   // hands dusted off, back to the post; stars for the other one
          look(...OUTSIDE);
          if (e > 350 && !s.brush) { s.brush = t + 1000; pop(s, b, '😤', '#ffe9a8', 1100, 17); puff(s, b.x - 6, b.y - 26, 4, .7); }
          s.arm = s.brush && t < s.brush ? 1 : 0;
          if (e > 1450 && !s.back) { s.back = 1; makeRoom(s); send(POST, 1.3); b.want = b.size0; }
          if (e > 2700) {
            noStars(s); to('up');
            w.pose = (now) => { const n = now - s.at, u = ease(n / 520), low = s.wide() * .44; return turned(-90 * (1 - u), 0, low + (half() - low) * u + Math.sin(Math.PI * u) * 5); };
          }
          break;
        case 'up':   // looks round, has an idea
          look(REST[0] + 50, REST[1] - 48, 1.12);
          if (e > 700 && s.i < 3) { const n = Math.floor((e - 700) / 420); if (n >= s.i) { s.i++; w.flip = !w.flip; } }
          if (e > 900 && !s.hmm) { s.hmm = 1; pop(s, w, 'hmm...', '#ffffff', 1100); }
          if (e > 2100 && !s.idea) { s.idea = 1; pop(s, w, '💡', '#ffe27a', 800, 18); }
          if (e > 2800) {
            to('stache');
            w.pose = (now) => { const u = clamp((now - s.at) / 700, 0, 1); P.tilt = P.dx = 0; P.bob = Math.sin(Math.PI * u) * 8; P.sx = Math.cos(u * Math.PI * 4); s.up = half() * 2 + 14; return P; };
          }
          break;
        case 'stache':
          look(REST[0] + 20, REST[1] - 34, 1.25);
          if (e > 320 && !s.on) { s.on = wearStache(w); puff(s, w.x, w.y - 8, 6, .9); }
          if (e > 1000 && !s.tada) { s.tada = 1; C.face(w, 1); pop(s, w, '✨', '#ffe27a', 900, 17); }
          if (e > 2200) {
            to('sneak'); s.i = 1; s.gone = 0; s.k = t;
            w.pose = (now) => {   // tiptoe: up on the toes while moving, frozen and low in between
              const run = s.phase === 'slip' ? .78 : .58, u = ((now - s.k) % 800) / 800, on = s.phase !== 'squint' && u < run;
              P.dx = 0; P.sx = 1; P.bob = on ? Math.abs(Math.sin(u / run * Math.PI * 2)) * 6 : 0;
              P.tilt = s.phase === 'squint' ? Math.sin(now / 38) * 1.3 : on ? 9 * (s.dir || 1) : 0; s.up = half() * 2 + 14;
              return P;
            };
          }
          break;
        case 'sneak': case 'slip': {
          if (s.phase === 'sneak') look(...OUTSIDE); else look(w.x + 10, w.y - 38);
          const run = s.phase === 'slip' ? .78 : .58, u = ((t - s.k) % 800) / 800, dt = Math.min(.1, (t - (s.last || t)) / 1000); s.last = t;
          if (u < run) {
            const [px, py] = SNEAK[s.i], dx = px - w.x, dy = py - w.y, d = Math.hypot(dx, dy), v = personH(w.y) * (s.phase === 'slip' ? .95 : .72) * dt;
            if (s.peeked) { s.peeked = 0; }
            s.dir = dx < -2 ? -1 : 1;
            if (d <= v) {
              w.x = px; w.y = py;
              if (s.phase === 'sneak' && s.i === AT_GATE) { C.face(w, 1); to('squint'); }
              else if (++s.i >= SNEAK.length) { to('wink'); C.face(w, 1); }
            } else { w.x += dx / d * v; w.y += dy / d * v; if (Math.abs(dx) > 1) C.face(w, dx); }
            w.tx = w.x; w.ty = w.y;
          } else if (!s.peeked && u > run + .12) { s.peeked = 1; w.flip = !w.flip; }   // a quick look over the shoulder
          break;
        }
        case 'squint':
          look(OUTSIDE[0] + 16, OUTSIDE[1], 1.08); s.last = 0;
          if (e > 250 && !s.eyes) { s.eyes = 1; pop(s, b, '👀', '#ffe27a', 1500, 18); }
          if (e > 1000 && !s.sweat) { s.sweat = 1; pop(s, w, '😅', '#bfe6ff', 1300, 17); }
          if (e > 1900 && !s.fine) { s.fine = 1; s.arm = 1; s.wave0 = t; pop(s, b, '... go ahead', '#9dff7a', 2000); }
          if (e > 2800) { to('slip'); s.i = AT_GATE + 1; s.k = t; s.last = 0; s.waveEnd = t + 900; }
          break;
        case 'wink':   // in: a wink, and the room has seen everything
          look(w.x, w.y - 34, 1.2);
          if (!s.in) {
            s.in = 1; s.arm = 0; pop(s, w, '😉', '#ffe27a', 1700, 18); react(s, w.x, w.y, 330, ['😂', '🤣', '😂', '👏'], 9, true);
            w.pose = (now) => { const n = (now - s.at) / 1000; P.dx = 0; P.sx = n < .5 ? Math.cos(n * 4 * Math.PI) : 1; P.bob = Math.abs(Math.sin(n * 5)) * 7; P.tilt = Math.sin(n * 5) * 7; s.up = half() * 2 + 14; return P; };
          }
          if (e > 2900) return 'end';
          break;
      }
      if (s.waveEnd && t > s.waveEnd) { s.waveEnd = 0; s.arm = 0; }
      // the bouncer's picture, twelve times a second at most
      const walk = b.pause <= 0;
      if (walk && Math.abs(b.tx - b.x) > 1) b.flip = (b.path?.length ? b.path[0][0] : b.tx) > b.x + .5;   // (his pictures face left)
      else if (!walk && s.back) b.flip = false;
      const n12 = Math.floor(t / 83);
      drawCroc(b, s.arm, s.arm === 2 ? 8 : s.arm === 1 ? (s.wave0 ? Math.min(23, Math.floor((t - s.wave0) / 83)) : 8 + n12 % 8) : n12 % 32, walk ? Math.floor(t / 125 / Math.PI * 2) & 1 : -1);
      stepPops(s, t); stepPuffs(s, t); if (s.stars.length) stepStars(s, t);
      return 'play';
    },
    end(s, why) {
      const { w, b } = s;
      delete w.front;
      hush(false); H.evLayer.style.zIndex = '';
      for (const p of s.pops) p.el.remove(); for (const p of s.puffs) p.el.remove(); noStars(s);
      for (const [card, show] of s.hidden) card.show = show;
      if (s.band) s.life.wristband = s.band;
      const tex = b.tex.tex; if (here(b)) C.removeWalker(b); tex.dispose();
      if (!here(w)) { w.stache?.drop(); return; }
      if (w.stache) w.stache.until = performance.now() + rnd(120, 180) * 1000;   // (stopped by a camera button: it stays on as after a full show)
      if (!w.seat && s.from) { [w.x, w.y] = nearestClear([w.x, w.y]); w.tx = w.x; w.ty = w.y; w.path = []; }
      w.pose = null;
      if (w.seat) { w.script = false; w.pause = rnd(5, 20); } else H.showRelease(w);
    },
  };
}
