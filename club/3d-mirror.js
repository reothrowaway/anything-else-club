// M45 (11 Dec 2026, parity fix 9): the beach's page pieces in depth. On the club page the beach's own pieces (the
// lifeguard, the volleyball and its shadow, the frisbee, beach-life's gulls, flock, flag, embers, paddleboarder and
// splash, the limbo set of club/beach-shows.js) are elements in its people layer with a depth (z-index = ground y x 8),
// so a chatter in front of one covers it. The 3D page runs the same
// code, but its people layer (#ev) lies over the whole 3D picture. Here each such picture (an <img>, a <canvas>, or an
// element whose background is a picture: a sheet cell, a DGG emote) is drawn in the 3D room instead: an upright cutout
// covering exactly the element's rectangle from the page camera, standing at the depth of its ground point (the z-index's
// y; a piece reaching below that point stands at its bottom edge, so the sand in front doesn't cut it), so the room's
// depth sorts it with the chatters and the beach model. The element stays in the page (its own code keeps moving it), only
// hidden (class m3d). The room's event pictures (.ev: the page draws them over everyone, its evLayer at z-index 95000)
// and anything over the ending's video (outside #ev) are left as they are. `?mirror=0` turns it off.
import { bgPosition } from './3d-emotes.js';

export function makeMirror({ THREE, scene, evLayer, stage, posAt, hAt, k, stageUp, stageRight, viewDir, crowd, pageMode, seaY, overlayEl, screenPoint, occl = null }) {
  const entries = new Map();   // element -> entry
  const bases = new Map();     // picture url / element -> base texture
  // (a picture from another origin, as DGG's emote sheets: through this server's emote proxy, as 3d-emotes.js does, so
  // WebGL may read it)
  const sameOrigin = (u) => { try { return new URL(u, location.href).origin === location.origin; } catch { return false; } };
  const proxied = (u) => (sameOrigin(u) ? u : `/dgg/emote-img?u=${encodeURIComponent(u)}`);
  const loadImg = (u) => { const i = new Image(); i.src = proxied(u); return i; };
  const urlOf = (bg) => /url\(["']?(.*?)["']?\)/.exec(bg || '')?.[1] || null;
  const up = stageUp.clone();
  function baseTex(key, src, canvas) {
    let t = bases.get(key);
    if (!t) {
      t = canvas ? new THREE.CanvasTexture(src) : new THREE.Texture(src);
      t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
      bases.set(key, t);
    }
    return t;
  }
  // Q5C: club and beach cutouts now blend with the people on the finished
  // canvas. Neither goes through the native beach plate's raw RGB path.
  // (M47c: they are in the page's people layer: at the page camera covered by the page's walk-behind pieces, 3d-occl.js,
  // against their z-index)
  function material(tex) {
    const m = new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.02, depthWrite: false, toneMapped: false });
    occl?.patch(m);
    return m;
  }
  const setWz = (e, v) => { const u = e.sp?.material.userData.occlWz; if (u) u.value = v; };
  function register(el) {
    let kind = null, img = null;
    if (el.tagName === 'IMG') kind = 'img';
    else if (el.tagName === 'CANVAS') kind = 'canvas';
    else {
      const cs = getComputedStyle(el), u = urlOf(cs.backgroundImage);
      if (!u) return null;
      kind = 'bg'; img = bases.get(u)?.image || loadImg(u);
    }
    const e = { el, kind, img, sp: null, tex: null, z: 0, at: 0 };
    entries.set(el, e);
    el.classList.add('m3d');
    return e;
  }
  function drop(e) {
    e.el.classList.remove('m3d');
    if (e.sp) { e.sp.removeFromParent(); e.sp.material.dispose(); e.tex?.dispose?.(); }
    entries.delete(e.el);
  }
  // the depth of an element: its own or its nearest positioned parent's z-index inside #ev (the page's ground y x 8)
  function depthOf(el, root) {
    for (let n = el; n && n !== root; n = n.parentElement) { const z = parseInt(n.style.zIndex, 10); if (Number.isFinite(z)) return z; }
    return null;
  }
  function opacityOf(el, root) {
    let o = 1;
    for (let n = el; n && n !== root; n = n.parentElement) { const v = n.style.opacity; if (v !== '') o *= Number(v); if (n.style.display === 'none') return 0; }
    if (root.style.display === 'none' || root.style.visibility === 'hidden') return 0;   // (the people layer hidden over the ending's video)
    return o;
  }
  const P = new THREE.Vector3(), FEET_UP = Number(new URLSearchParams(location.search).get('m3dfeet')) || 4;
  let frameN = 0;
  function step() {
    frameN++;
    if (!pageMode()) return;   // (free fly hides #ev: the cutouts keep their last place)
    // new pictures in the people layer (outside the room's event pictures) and, during the stream ending, in its overlay
    // (the ball, the lifeguard and the frisbee ride there over the video: in 3D they stand among the chatters' cutouts,
    // which are placed in the picture by their screen point, deeper the higher up the screen, so they are ordered the same way)
    const ov = overlayEl?.() || null;
    for (const root of ov ? [evLayer, ov] : [evLayer]) for (const el of root.querySelectorAll('img, canvas, div, span')) {
      if (entries.has(el) || el.closest('.ev') || el.closest('.duel')) continue;
      if ((el.tagName === 'DIV' || el.tagName === 'SPAN') && !el.style.backgroundImage && !el.classList.contains('emote')) continue;
      register(el);
    }
    if (!entries.size) return;   // (P4: nothing to place: no need to make the browser lay the page out now)
    // (#ev carries the camera transform of the frame it was last placed in: stage px = its own coordinates)
    // (25 Dec 2026: only once a picture is really shown: reading a place makes the browser lay the page out, 0.2 ms a frame)
    let sr = null, lr = null, fitK = 1;
    const z = Number(/scale\(([\d.]+)\)/.exec(evLayer.style.transform || '')?.[1]) || 1;
    for (const e of [...entries.values()]) {
      const el = e.el;
      const root = evLayer.contains(el) ? evLayer : ov?.contains(el) ? ov : null;
      if (!el.isConnected || !root) { drop(e); continue; }
      const zi = depthOf(el, root), op = opacityOf(el, root);
      if (zi == null || zi >= 90000 || op <= 0.003) { if (e.sp) e.sp.visible = false; continue; }
      if (!sr) { sr = stage.getBoundingClientRect(); fitK = sr.width / 1920 || 1; lr = evLayer.getBoundingClientRect(); }
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) { if (e.sp) e.sp.visible = false; continue; }
      const gy = zi / 8;
      // M48a: a picture swapped for one of another size (the lifeguard's binoculars: left 20x16, right 19x16, front 18x16)
      // gets a new texture: a texture keeps the size it was first stored at, and three r187 re-uploads into it
      // ("GL_INVALID_VALUE: glTexSubImage2D: Offset overflows texture dimensions", the picture not updated)
      const dim = e.kind === 'img' ? (el.complete && el.naturalWidth ? `${el.naturalWidth}x${el.naturalHeight}` : null) : e.kind === 'canvas' ? `${el.width}x${el.height}` : null;
      if (e.sp && dim && e.dim && dim !== e.dim) {
        e.tex.dispose();
        e.tex = e.kind === 'canvas' ? new THREE.CanvasTexture(el) : new THREE.Texture(el);
        e.tex.magFilter = e.tex.minFilter = THREE.NearestFilter; e.tex.generateMipmaps = false; e.tex.needsUpdate = true;
        e.tex.colorSpace = THREE.SRGBColorSpace;
        e.sp.material.map = e.tex;
      }
      // the texture and its cell
      if (!e.sp) {
        if (e.kind === 'img') {
          if (!el.complete || !el.naturalWidth) continue;
          if (!sameOrigin(el.src)) { e.kind = 'bgimg'; e.img = bases.get(el.src)?.image || loadImg(el.src); continue; }
          e.tex = baseTex(el.src, el).clone();
        } else if (e.kind === 'bgimg') { if (!e.img.complete || !e.img.naturalWidth) continue; e.tex = baseTex(e.img.src, e.img).clone(); }
        else if (e.kind === 'canvas') e.tex = new THREE.CanvasTexture(el);
        else { if (!e.img.complete || !e.img.naturalWidth) continue; e.tex = baseTex(e.img.src, e.img).clone(); }
        e.tex.magFilter = e.tex.minFilter = THREE.NearestFilter; e.tex.generateMipmaps = false; e.tex.needsUpdate = true;
        e.tex.colorSpace = THREE.SRGBColorSpace;
        e.dim = dim;
        e.sp = new THREE.Sprite(material(e.tex)); e.sp.layers.set(2); e.sp.center.set(0.5, 0); scene.add(e.sp);
        e.sp.material.depthWrite = el.dataset.m3dSolid === '1' || el.classList.contains('beach-limbo');
        if (el.classList.contains('limbo-shadow')) e.sp.renderOrder = -1; // F1: below feet and both stands
        if (el.dataset.sand) e.sp.renderOrder = -2; // L2: ground marks stay under feet and the fallen coconut
        // Q5B: draw the spill's light under the opaque sheet and honor its CSS brightness in linear RGB.
        if (el.style.mixBlendMode === 'screen') { e.sp.renderOrder = -1; e.sp.material.blending = THREE.AdditiveBlending; }
        const brightness = /brightness\(([\d.]+)\)/.exec(el.style.filter);
        if (brightness) e.sp.material.color.setScalar(Number(brightness[1]) ** 2.2);
      }
      if (dim) e.dim = dim;
      if (e.kind === 'canvas' || ((e.kind === 'img' || e.kind === 'bgimg') && frameN % 3 === 0)) e.tex.needsUpdate = true;   // (canvases repaint; animated pictures)
      if (e.kind === 'bg') {   // the visible cell of the background (a sheet cell, an emote's animation frame)
        const cs = getComputedStyle(el), w = el.offsetWidth, h = el.offsetHeight, iw = e.img.naturalWidth, ih = e.img.naturalHeight;
        let [bw, bh] = cs.backgroundSize.split(' ').map((v, i) => (v.endsWith('%') ? (parseFloat(v) / 100) * (i ? h : w) : parseFloat(v)));
        if (!Number.isFinite(bw) && !Number.isFinite(bh)) { bw = iw; bh = ih; }
        else if (!Number.isFinite(bh)) bh = (bw * ih) / iw; else if (!Number.isFinite(bw)) bw = (bh * iw) / ih;
        // (M47b: a DGG emote's position is a calc() mix while its sheet moves; read whole, see 3d-emotes.js bgPosition)
        const [bx, by] = bgPosition(cs, w, h, bw, bh);
        e.tex.repeat.set(w / bw, h / bh); e.tex.offset.set(-bx / bw, 1 - (-by + h) / bh);
      }
      e.sp.material.opacity = op;
      e.sp.visible = true;
      setWz(e, root === ov ? 1e9 : zi);
      if (root === ov) {   // over the video: by its screen point, as the chatters' cutouts there (3d-crowd.js pose, w.over)
        const zc = crowd.zoom(), sx = (r.left - sr.left) / fitK, sy = (r.top - sr.top) / fitK, sw = r.width / fitK, sh = r.height / fitK;
        screenPoint(sx + sw / 2, sy + sh, -0.9 - ((sy + sh) / 1080) * 0.05, P);
        e.sp.position.copy(P); e.sp.scale.set((sw * k) / zc, (sh * k) / zc, 1);
        continue;
      }
      // where it is on the stage (zoom 1) and how big
      const x0 = (r.left - lr.left) / (fitK * z), y0 = (r.top - lr.top) / (fitK * z), W = r.width / (fitK * z), H = r.height / (fitK * z);
      const xc = x0 + W / 2, bottom = y0 + H;
      // R3: sample the deck once at the lookout's anchor. The bottom of the binocular
      // sprite is up by the face, so sampling there put the lenses behind the emote.
      const feet = e.feet ??= el.closest('[data-m3d-feet]') || false;
      const rx = feet ? parseFloat(feet.style.left) : xc;
      const ry = feet ? parseFloat(feet.style.top) - FEET_UP : Math.max(gy, bottom - 1);
      posAt(rx, ry, hAt(rx, ry) ?? seaY ?? 0, P);
      if (feet) P.addScaledVector(stageRight, (xc - rx) * k).addScaledVector(viewDir, el === feet.lastElementChild ? -0.02 : 0);
      e.sp.position.copy(P).addScaledVector(up, (ry - bottom) * k);
      if (el.dataset.rakeAngle != null) { // L2: pivot each short strip at its midpoint
        e.sp.center.set(.5, .5);
        e.sp.position.addScaledVector(up, H * k / 2);
        e.sp.material.rotation = Number(el.dataset.rakeAngle);
      }
      e.sp.scale.set(W * k, H * k, 1);
      e.sp.material.opacity = op;
      e.sp.visible = true;
    }
  }
  return { step, count: () => [...entries.values()].filter((e) => e.sp?.visible).length, entries };
}
