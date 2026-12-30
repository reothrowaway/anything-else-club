// M41 (10 Dec 2026): the club's screen on the 3D page, ported from club/index.html (drawScreen / drawScreenText /
// screenNote / ledFromDom, about line 2469-2653): the same lines (a thank-you or a poll first, then live + the Kick title,
// the head count, a "Dear Vice Leader" line), the panel's own screen texts (settings screen1 / screen2 / texts), the LED
// dot-matrix look (5x7 font, 3 px or 2 px dot pitch, settings.ledScreen / ?led=0 for the plain text), drawn into a canvas
// that is the texture of a quad lying on the 3D screen surface (`Screen • dark display surface`), so it reads right from
// the page camera and in free fly.
import * as THREE from 'three';

import { house } from './3d-crossfade.js';
import { LIT } from './3d-light.js';

const q = new URLSearchParams(location.search);
const VICE_LINES = [['DEAR VICE LEADER', 'WELCOMES YOU TO THE CLUB'], ['BY ORDER OF THE', 'DEAR VICE LEADER: DANCE'], ['DEAR LEADER APPROVED', 'ANYTHING ELSE?'],
  ['THE DEAR VICE LEADER', 'IS WATCHING THE FLOOR'], ['NO SHEEP WERE HARMED', 'IN THE MAKING OF THIS PARTY'], ['THE CAT MIXES', 'THE SHEEP SPINS']];
const LED_COL = { big: '#ff5fa8', live: '#ff3b5c', small: '#8fe6ff', opt: '#ffe36b' };
const TXT_COL = { big: '#ffe6fb', live: '#ff3b6b', small: '#9fe8ff', opt: '#ffe36b' };
const LED_FONT = (() => {   // char -> rows of '0'/'1' (7 rows; width = row length), the club page's own font
  const g = {
    A: '01110,10001,10001,11111,10001,10001,10001', B: '11110,10001,10001,11110,10001,10001,11110', C: '01110,10001,10000,10000,10000,10001,01110',
    D: '11100,10010,10001,10001,10001,10010,11100', E: '11111,10000,10000,11110,10000,10000,11111', F: '11111,10000,10000,11110,10000,10000,10000',
    G: '01110,10001,10000,10111,10001,10001,01111', H: '10001,10001,10001,11111,10001,10001,10001', I: '111,010,010,010,010,010,111',
    J: '00111,00010,00010,00010,00010,10010,01100', K: '10001,10010,10100,11000,10100,10010,10001', L: '10000,10000,10000,10000,10000,10000,11111',
    M: '10001,11011,10101,10101,10001,10001,10001', N: '10001,10001,11001,10101,10011,10001,10001', O: '01110,10001,10001,10001,10001,10001,01110',
    P: '11110,10001,10001,11110,10000,10000,10000', Q: '01110,10001,10001,10001,10101,10010,01101', R: '11110,10001,10001,11110,10100,10010,10001',
    S: '01111,10000,10000,01110,00001,00001,11110', T: '11111,00100,00100,00100,00100,00100,00100', U: '10001,10001,10001,10001,10001,10001,01110',
    V: '10001,10001,10001,10001,10001,01010,00100', W: '10001,10001,10001,10101,10101,10101,01010', X: '10001,10001,01010,00100,01010,10001,10001',
    Y: '10001,10001,10001,01010,00100,00100,00100', Z: '11111,00001,00010,00100,01000,10000,11111',
    0: '01110,10001,10011,10101,11001,10001,01110', 1: '010,110,010,010,010,010,111', 2: '01110,10001,00001,00010,00100,01000,11111',
    3: '11111,00010,00100,00010,00001,10001,01110', 4: '00010,00110,01010,10010,11111,00010,00010', 5: '11111,10000,11110,00001,00001,10001,01110',
    6: '00110,01000,10000,11110,10001,10001,01110', 7: '11111,00001,00010,00100,01000,01000,01000', 8: '01110,10001,10001,01110,10001,10001,01110',
    9: '01110,10001,10001,01111,00001,00010,01100',
    ' ': '000,000,000,000,000,000,000', '.': '00,00,00,00,00,11,11', ',': '00,00,00,00,11,01,10', '!': '1,1,1,1,1,0,1',
    '?': '01110,10001,00001,00010,00100,00000,00100', ':': '00,11,11,00,11,11,00', ';': '00,11,11,00,11,01,10', '-': '0000,0000,0000,1111,0000,0000,0000',
    '·': '00,00,00,11,11,00,00', '•': '00,00,00,11,11,00,00', '●': '00000,01110,11111,11111,11111,01110,00000',
    '\'': '1,1,0,0,0,0,0', '’': '1,1,0,0,0,0,0', '"': '101,101,000,000,000,000,000',
    '&': '01100,10010,10100,01000,10101,10010,01101', '%': '11000,11001,00010,00100,01000,10011,00011',
    '/': '00000,00001,00010,00100,01000,10000,00000', '@': '01110,10001,00001,01101,10101,10101,01110', '#': '01010,01010,11111,01010,11111,01010,01010',
    '+': '00000,00100,00100,11111,00100,00100,00000', '(': '01,10,10,10,10,10,01', ')': '10,01,01,01,01,01,10', '_': '0000,0000,0000,0000,0000,0000,1111',
    '*': '00000,00100,10101,01110,10101,00100,00000', '=': '0000,0000,1111,0000,1111,0000,0000', '<': '0001,0010,0100,1000,0100,0010,0001',
    '>': '1000,0100,0010,0001,0010,0100,1000', '$': '00100,01111,10100,01110,00101,11110,00100', '|': '1,1,1,1,1,1,1',
    '…': '00000,00000,00000,00000,00000,00000,10101',
  };
  // condensed 4-wide capitals and digits, as the club page
  Object.assign(g, {
    A: '0110,1001,1001,1111,1001,1001,1001', B: '1110,1001,1001,1110,1001,1001,1110', C: '0110,1001,1000,1000,1000,1001,0110',
    D: '1110,1001,1001,1001,1001,1001,1110', E: '1111,1000,1000,1110,1000,1000,1111', F: '1111,1000,1000,1110,1000,1000,1000',
    G: '0110,1001,1000,1011,1001,1001,0111', H: '1001,1001,1001,1111,1001,1001,1001', J: '0011,0001,0001,0001,0001,1001,0110',
    K: '1001,1001,1010,1100,1010,1001,1001', L: '1000,1000,1000,1000,1000,1000,1111', N: '1001,1101,1101,1011,1011,1001,1001',
    O: '0110,1001,1001,1001,1001,1001,0110', P: '1110,1001,1001,1110,1000,1000,1000', Q: '0110,1001,1001,1001,1011,1010,0101',
    R: '1110,1001,1001,1110,1010,1001,1001', S: '0111,1000,1000,0110,0001,0001,1110', T: '111,010,010,010,010,010,010',
    U: '1001,1001,1001,1001,1001,1001,0110', X: '1001,1001,0110,0110,0110,1001,1001', Y: '101,101,101,010,010,010,010',
    Z: '1111,0001,0010,0100,0100,1000,1111',
    0: '0110,1001,1011,1101,1001,1001,0110', 2: '0110,1001,0001,0010,0100,1000,1111', 3: '1110,0001,0001,0110,0001,0001,1110',
    4: '0010,0110,1010,1010,1111,0010,0010', 5: '1111,1000,1110,0001,0001,1001,0110', 6: '0110,1000,1000,1110,1001,1001,0110',
    7: '1111,0001,0010,0010,0100,0100,0100', 8: '0110,1001,1001,0110,1001,1001,0110', 9: '0110,1001,1001,0111,0001,0001,0110',
    '?': '0110,1001,0001,0010,0100,0000,0100', ' ': '00,00,00,00,00,00,00',
  });
  return new Map(Object.entries(g).map(([k, v]) => [k, v.split(',')]));
})();
const ledText = (s) => [...s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()].filter((ch) => LED_FONT.has(ch)).join('').replace(/\s+/g, ' ').trim();
const ledWidth = (s) => [...s].reduce((a, ch) => a + LED_FONT.get(ch)[0].length + 1, 0) - 1;
function ledWrap(s, cols) {   // by words; a word longer than a line is cut
  const out = []; let cur = '';
  for (let wd of s.split(' ')) {
    while (ledWidth(wd) > cols) { let k = wd.length - 1; while (k > 1 && ledWidth(wd.slice(0, k)) > cols) k--; if (cur) { out.push(cur); cur = ''; } out.push(wd.slice(0, k)); wd = wd.slice(k); }
    const t = cur ? `${cur} ${wd}` : wd;
    if (ledWidth(t) <= cols) cur = t; else { out.push(cur); cur = wd; }
  }
  if (cur) out.push(cur);
  return out;
}

// what the club page's screen shows, and the state it needs (server settings, polls, the Kick status)
// M42 (pass 5): with `hd` the screen is no longer drawn into the 960x540 room picture (there the canvas was minified 4x
// and aliased into garbled rows that seemed to run into each other, and a 3 stage px dot pitch can't exist). The room's
// final pass now writes the full 1920x1080 canvas (each native pixel as a 2x2 block, so the room looks the same) and the
// screen quad is drawn over it at full resolution with the club page's own 3 px / 2 px LED pitch, hidden wherever the
// room's depth (960x540) has something in front of it. Q5C: write the visible panel depth for the people drawn next. `screenhd=0` = the M41 way.
export function makeScreen({ scene, meshes, pageCam, W, H, corners, chatters, px = 2, hd = false }) {
  const ctl = {};
  let status = { live: false, title: '' }, polls = {}, pollSkew = 0, note = null, screenPage = 0;
  const c = corners;
  const SW = Math.round(Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1])), SH = Math.round(Math.hypot(c[3][0] - c[0][0], c[3][1] - c[0][1]));
  // drawn at 2x the stage size: hard LED dots at the page camera's zoom-ins and in free fly
  const R = 2;
  const cv = document.createElement('canvas'); cv.width = SW * R; cv.height = SH * R;
  const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;

  // R3: the rounded stage corners hit the bevel, sometimes on different faces. Project
  // all four rays onto the actual display plane sampled well inside its frame.
  const ray = new THREE.Raycaster(), pts = [];
  const surf = meshes.filter((m) => /^Screen • dark display surface/.test(m.userData.name || m.parent?.userData.name || ''));
  ray.setFromCamera(new THREE.Vector2((c[0][0] + c[2][0]) / W - 1, 1 - (c[0][1] + c[2][1]) / H), pageCam);
  const hit = ray.intersectObjects(surf, false)[0];
  const panel = hit && new THREE.Plane().setFromNormalAndCoplanarPoint(
    hit.face.normal.clone().transformDirection(hit.object.matrixWorld), hit.point);
  for (const [x, y] of c) {
    ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, 1 - (y / H) * 2), pageCam);
    const p = panel ? ray.ray.intersectPlane(panel, new THREE.Vector3()) : ray.intersectObjects(meshes, false)[0]?.point;
    if (!p) return null;
    pts.push(p);
  }
  // R3: without a display plane the four mesh hits need not be coplanar.
  if (!panel) pts[2] = pts[1].clone().add(pts[3]).sub(pts[0]);
  const lift = pageCam.getWorldDirection(new THREE.Vector3()).multiplyScalar(-0.02);
  const geo = new THREE.BufferGeometry();
  const P = pts.map((p) => p.add(lift));
  geo.setAttribute('position', new THREE.Float32BufferAttribute([...P[0].toArray(), ...P[1].toArray(), ...P[2].toArray(), ...P[3].toArray()], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
  geo.setIndex([0, 3, 1, 1, 3, 2]);
  // M42 hd: the overlay compares its own depth with the room's depth texture (same camera), per native pixel
  const depthU = { ltDown: house.ltDown, sceneDepth: { value: null }, native: { value: new THREE.Vector2(W / 2, H / 2) }, outScale: { value: 2 },
    camNear: { value: .1 }, camFar: { value: 400 }, camPersp: { value: 0 } };
  // M48a: both materials are kept: setMode moves the quad between the room picture and the overlay when the 3D page's
  // render size changes live (Shift+P)
  const hdMat = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, ...depthU }, transparent: true, depthFunc: THREE.AlwaysDepth, depthWrite: true, side: THREE.DoubleSide, forceSinglePass: true,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform float ltDown; uniform sampler2D map, sceneDepth; uniform vec2 native; uniform float outScale, camNear, camFar, camPersp;
      float lin(float d) { return camPersp > .5 ? camNear * camFar / (camFar - d * (camFar - camNear)) : camNear + d * (camFar - camNear); }
      void main() {
        vec4 c = texture2D(map, vUv);
        if (c.a < .004) discard;
        float room = lin(texture2D(sceneDepth, (floor(gl_FragCoord.xy / outScale) + .5) / native).x);
        if (room < lin(gl_FragCoord.z) - .10) discard;   // something stands in front of the screen there
        ${LIT ? 'c.rgb *= 1.-.65*ltDown;' : ''}
        gl_FragColor = c;
        #include <colorspace_fragment>
      }` });
  const roomMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .004, depthWrite: true, side: THREE.DoubleSide, forceSinglePass: true, toneMapped: false });
  if (LIT) roomMat.onBeforeCompile = shader => {
    shader.uniforms.ltDown = house.ltDown;
    shader.fragmentShader = 'uniform float ltDown;\n' + shader.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight *= 1.-.65*ltDown;\n#include <opaque_fragment>');
  };
  const quad = new THREE.Mesh(geo, hd ? hdMat : roomMat);
  quad.name = 'M41 screen'; quad.renderOrder = 1;
  const overlayScene = new THREE.Scene();
  (hd ? overlayScene : scene).add(quad);

  const tx = (k, d) => { const v = ctl.texts?.[k]; return (typeof v === 'string' && v.trim() ? v : d).toUpperCase(); };
  const rotateLines = () => (Array.isArray(ctl.texts?.rotate) && ctl.texts.rotate.length ? ctl.texts.rotate : VICE_LINES);
  const ledOn = () => (q.has('led') ? q.get('led') !== '0' : ctl.ledScreen !== false);
  function livePoll() {   // an open poll, or one that ended in the last 40 s (shows its result)
    const now = Date.now() - pollSkew;
    const ps = [polls.dgg, polls.kick].filter((p) => p && (p.open && p.ends > now - 5000 || now - p.ends < 40_000));
    return ps.sort((a, b) => b.started - a.started)[0] || null;
  }
  // drawScreenText: the lines as { cls, txt } (null = keep what is shown)
  function linesNow(force) {
    const out = [], add = (cls, txt) => out.push({ cls, txt });
    if (note && Date.now() < note.until) { add(`big ${note.cls || ''}`, note.big); add('small', note.small); return out; }
    note = null;
    const poll = livePoll();
    if (poll) {
      const total = poll.totals.reduce((a, b) => a + b, 0), now = Date.now() - pollSkew;
      const left = poll.open ? Math.max(0, Math.ceil((poll.ends - now) / 1000)) : 0;
      add('small', `${poll.src === 'kick' ? 'KICK' : 'DGG'} POLL · ${poll.open ? `${left}s` : 'RESULT'}`);
      add('big poll', poll.question.toUpperCase().slice(0, 34));
      const order = poll.options.map((o, i) => [o, poll.totals[i] || 0, i]).sort((a, b) => (poll.open ? a[2] - b[2] : b[1] - a[1])).slice(0, 3);
      for (const [o, v, i] of order) add('small opt', `${i + 1} ${o.toUpperCase().slice(0, 18)}${poll.hidden && poll.open ? '' : ` ${total ? Math.round((100 * v) / total) : 0}%`}`);
      return out;
    }
    if (force) return null;
    if (ctl.screen1 || ctl.screen2) { if (ctl.screen1) add('big', ctl.screen1.toUpperCase()); if (ctl.screen2) add('small', ctl.screen2.toUpperCase()); return out; }
    const here = chatters();
    const nd = here.filter((w) => w.src === 'd').length, nk = here.length - nd;
    const page = screenPage++ % 4;
    if (page === 0 || page === 2) {
      if (status.live) { add('big live', '● LIVE ON KICK'); add('small', (status.title || tx('liveTitle', 'ANYTHING ELSE?')).slice(0, 70)); }
      else { add('big', tx('offline1', 'SOMETHING ELSE?')); add('small', tx('offline2', 'LIVE EVERY DAY 9AM ET · EXCEPT ON SUNDAY')); }
    } else if (page === 1) {
      add('big', `${here.length} ${tx('countLabel', 'IN THE CLUB')}`);
      add('small', `DGG ${nd}  ·  KICK ${nk}`);
    } else {
      const L = rotateLines(), [a, b] = L[Math.floor(screenPage / 4) % L.length];
      add('big', String(a || '').toUpperCase()); add('small', String(b || '').toUpperCase());
    }
    return out;
  }
  const kind = (cls) => (/live/.test(cls) ? 'live' : /opt/.test(cls) ? 'opt' : /big/.test(cls) ? 'big' : 'small');
  let shownKey = '', shownLines = null;
  function paintLed(lines) {
    // the club page's ledFromDom, on the stage-size grid (x R)
    const L = lines.map((l) => ({ col: LED_COL[kind(l.cls)], txt: ledText(l.txt) })).filter((l) => l.txt);
    let P, cols, rows, out;
    // (M41: the 3D room renders at 960x540 by default: a dot must be a whole native pixel there, so the pitch is 4 stage
    // px, a native dot and a native gap, or 2 px, solid native pixels, where the club page uses 3 and 2 at full size;
    // M42 hd: drawn at full resolution, so the club page's own 3 and 2 px pitch and margins)
    const full = hd || px <= 1;
    for (P of full ? [3, 2] : [4, 2]) {
      cols = Math.floor((SW - (full ? 8 : 30)) / P); rows = Math.floor((SH - (full ? 6 : 10)) / P);
      out = L.flatMap((l) => ledWrap(l.txt, cols).map((s) => ({ ...l, s: s.replace(/^\s*·\s*|\s*·\s*$/g, '') || s })));   // (V3: no separator dot left at a line's end)
      if (out.length * 8 - 1 <= rows) break;
    }
    out = out.slice(0, Math.floor((rows + 1) / 8));
    g.clearRect(0, 0, cv.width, cv.height);
    const lit = document.createElement('canvas'); lit.width = cv.width; lit.height = cv.height;
    const lg = lit.getContext('2d');
    const ox = Math.floor((SW - cols * P) / 2), oy = Math.floor((SH - rows * P) / 2), D = P === 2 ? 2 : P === 4 ? 2 : P - 1;
    const on = new Uint8Array(cols * rows); const colOf = [];
    let y = Math.floor((rows - (out.length * 8 - 1)) / 2);
    if (out.length > 2) y = Math.min(y, 2);   // V3: three lines or more start at the top, clear of the DJ sheep's hat
    // V3: a full poll's options start together, right of the DJ sheep, who stands in front of the lowest row
    const opts = out.length > 4 ? out.filter((o) => o.col === LED_COL.opt) : [], optW = Math.max(0, ...opts.map((o) => ledWidth(o.s)));
    const optX = Math.max(1, Math.min(cols - optW - 2, Math.max(Math.floor((cols - optW) / 2), Math.ceil(cols * 0.53))));
    for (const o of out) {
      colOf.push(o.col);
      let x = opts.includes(o) ? optX : Math.floor((cols - ledWidth(o.s)) / 2);
      for (const ch of o.s) {
        const gl = LED_FONT.get(ch);
        for (let j = 0; j < 7; j++) for (let i = 0; i < gl[j].length; i++) if (gl[j][i] === '1' && y + j < rows && x + i < cols) on[(y + j) * cols + x + i] = colOf.length;
        x += gl[0].length + 1;
      }
      y += 8;
    }
    // M42 hd: the club page lays its dots over the art's screen, a dark grey-violet (about 38,19,60 between the dots);
    // the 3D panel is darker, so a faint backing first, and the page's unlit dots then read as in the target
    if (full) { g.fillStyle = 'rgba(48, 24, 76, 0.30)'; g.fillRect(0, 0, cv.width, cv.height); }
    g.fillStyle = full ? 'rgba(70, 30, 90, 0.55)' : P === 2 ? 'rgba(50, 20, 70, 0.35)' : 'rgba(70, 30, 90, 0.55)';
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const v = on[j * cols + i];
      if (v) { lg.fillStyle = colOf[v - 1]; lg.fillRect((ox + i * P) * R, (oy + j * P) * R, D * R, D * R); } else g.fillRect((ox + i * P) * R, (oy + j * P) * R, D * R, D * R);
    }
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.filter = `blur(${3 * R}px)`; g.drawImage(lit, 0, 0); g.restore();
    g.drawImage(lit, 0, 0);
    if (!full) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.drawImage(lit, 0, 0); g.restore(); }   // a little brighter at half size
  }
  function paintText(lines) {   // ?led=0 / panel LED off: the club page's plain text lines
    // M42: laid out as the club page's #screen (a centred flex column, gap 4 px, padding 6/10 px): each line wraps by
    // words inside the panel (the small line at most two rows, -webkit-line-clamp: 2), with the page's fonts and glows
    // (M41 squeezed each line onto one row and the rows ran into each other)
    g.clearRect(0, 0, cv.width, cv.height);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const maxW = (SW - 20) * R;
    const blocks = lines.map((l) => {
      const k = kind(l.cls), big = k === 'big' || k === 'live';
      const s = /poll/.test(l.cls) ? 20 : k === 'opt' ? 15 : k === 'small' ? 17 : l.txt.length > 24 ? 19 : l.txt.length > 16 ? 23 : 30;
      const lh = s * (big ? 1.05 : 1.15), font = `${big ? 800 : 700} ${s * R}px 'Courier New', monospace`;
      g.font = font;
      const rows = []; let cur = '';
      for (const wd of String(l.txt).split(/\s+/)) { const t = cur ? `${cur} ${wd}` : wd; if (!cur || g.measureText(t).width <= maxW) cur = t; else { rows.push(cur); cur = wd; } }
      if (cur) rows.push(cur);
      const shown = k === 'small' ? rows.slice(0, 2) : rows;
      if (k === 'small' && rows.length > 2) {   // as -webkit-line-clamp: the second row cut to fit with its ellipsis
        let r2 = `${shown[1]} ${rows[2]}`;
        while (r2.length > 1 && g.measureText(`${r2}…`).width > maxW) r2 = r2.slice(0, -1);
        shown[1] = `${r2.trimEnd()}…`;
      }
      return { k, lh, font, rows: shown };
    });
    const total = blocks.reduce((a, b) => a + b.rows.length * b.lh, 0) + 4 * (blocks.length - 1);
    let y = Math.max(6, (SH - total) / 2);
    const glow = { big: [['#ff4fc8', 6], ['#b02dff', 14]], live: [['#ff003c', 8]], small: [['#19b8ff', 6]], opt: [['#ff9d00', 6]] };
    for (const b of blocks) {
      g.font = b.font; g.fillStyle = TXT_COL[b.k];
      for (const row of b.rows) {
        const cy = (y + b.lh / 2) * R;
        for (const [col, blur] of glow[b.k]) { g.shadowColor = col; g.shadowBlur = blur * R; g.fillText(row, (SW / 2) * R, cy, maxW); }
        g.shadowBlur = 0; g.fillText(row, (SW / 2) * R, cy, maxW);
        y += b.lh;
      }
      y += 4;
    }
    g.shadowBlur = 0;
  }
  // a show's own picture on the board (30 Dec 2026, Kiss Cam): screenNote({ picture: (g, w, h) => ..., ms }) paints it now and keeps the
  // board for `ms` (the show calls again for the next picture); { picture: null } gives the board back. A thank-you or another
  // note still comes first
  let picture = null;
  function showPicture(n) {
    if (!n.picture) { if (picture) { picture = null; shownKey = ''; draw(); } return; }
    if (note && Date.now() < note.until) return;
    picture = { until: Date.now() + (n.ms || 2000) };
    shownKey = '';
    n.picture(g, cv.width, cv.height);
    tex.needsUpdate = true;
  }
  function draw(force) {
    if (picture && Date.now() < picture.until && !(note && Date.now() < note.until)) return;
    picture = null;
    const lines = linesNow(force);
    if (!lines) return;
    const key = (ledOn() ? 'led' : 'txt') + JSON.stringify(lines);
    if (key === shownKey) return;
    shownKey = key;
    shownLines = lines;
    if (ledOn()) paintLed(lines); else paintText(lines);
    tex.needsUpdate = true;
  }
  // M48a: the 3D page's render size changed live: the quad goes to the room picture (px=1, `screenhd=0`) or over the
  // finished picture (hd), and the LED pitch follows (full size 3/2 px, else 4/2): the same lines are painted again
  function setMode(m) {
    const full0 = hd || px <= 1;
    if (m.px != null) px = m.px;
    if (m.hd != null && !!m.hd !== hd) {
      hd = !!m.hd;
      quad.removeFromParent();
      quad.material = hd ? hdMat : roomMat;
      (hd ? overlayScene : scene).add(quad);
    }
    if ((hd || px <= 1) !== full0 && shownLines && ledOn()) { paintLed(shownLines); tex.needsUpdate = true; }
  }
  function screenNote(n) { if ('picture' in n) { showPicture(n); return; }
    if ('drop' in n) { if (n.drop && note === n.drop) { note.until = 0; draw(true); } return; }   // a show cut short takes its own note down
    note = { ...n, until: Date.now() + (n.ms || 10_000) }; draw(true); return note; }

  // the server's settings, polls and stream status, as the club page reads them
  let settingsRev = 0;
  function applySettings(v, rev) {
    if (!v) return;
    if (Number.isFinite(rev)) { if (rev < settingsRev) return; settingsRev = rev; }
    const was = `${ctl.screen1}|${ctl.screen2}|${JSON.stringify(ctl.texts)}|${ctl.ledScreen}`;
    Object.assign(ctl, v);
    if (`${ctl.screen1}|${ctl.screen2}|${JSON.stringify(ctl.texts)}|${ctl.ledScreen}` !== was) { shownKey = ''; draw(); }
  }
  const get = async (u) => { try { const r = await fetch(u, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; } };
  async function pollPolls() { const r = await get('/polls'); if (r) { pollSkew = Date.now() - r.now; polls = r; } }
  async function pollStatus() { const r = await get('/kick/status'); if (r) status = r; }
  async function pollCtl() { const r = await get('/ctl/settings'); if (r) applySettings(r.values, r.rev); return r; }
  function onCtl(m) {   // `event: ctl` on /kick/events
    if (m?.type === 'settings') applySettings(m.values, m.rev);
    else if (m?.type === 'cmd' && m.cmd === 'test' && (m.what === 'poll' || m.what === 'pollend')) {
      pollPolls().then(() => draw(true)); setTimeout(() => pollPolls().then(() => draw(true)), 1500);
    }
  }
  (async () => {
    await Promise.all([pollCtl(), pollStatus(), pollPolls()]);
    draw();
    setInterval(() => { pollPolls(); if (livePoll()) draw(true); }, 3000);
    setInterval(() => draw(), 8000);
    setInterval(pollStatus, 60_000);
    setInterval(pollCtl, 20_000);
  })();
  // M42 hd: for the overlay pass after the room's final pass: the room's depth (native size) and the camera's range
  function setDepth(depthTex, native, outScale) { depthU.sceneDepth.value = depthTex; depthU.native.value.copy(native); depthU.outScale.value = outScale; }
  function overlayCam(cam) { depthU.camNear.value = cam.near; depthU.camFar.value = cam.far; depthU.camPersp.value = cam.isPerspectiveCamera ? 1 : 0; }
  // M43: the screen's lines for the page's events (tx) and whether it shows a poll or a note now (the director's peek)
  const busy = () => !!(livePoll() || (note && Date.now() < note.until));
  // Q5A: never dismiss a newer poll, thank-you or show when the conga ends.
  const clearConga = (ms) => { if (note?.l5conga) { note.until = Date.now() + ms; draw(true); } };
  return { quad, clearConga, get overlay() { return hd ? overlayScene : null; }, setMode, setDepth, overlayCam, draw, screenNote, onCtl, ctl, tx, busy, livePoll, get canvas() { return cv; } };   // (M46: livePoll for the panel's "Now" report)
}
