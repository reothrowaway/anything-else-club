// The admission ring (owner's design 3, 10 Dec 2026): which chat a chatter is from, as a ring on the floor at their feet,
// green with a square K clasp for Kick, blue with a round D disc for DGG. Art and layout: Astra M35 (club/art/armband-a,
// NOTES-M35.md). Two sprites per walker, siblings of the body: the back of the ring under it, the front and clasp over it.
// (Claude, 10 Dec 2026: M35 watched nine walker fields through property setters and each shadow's style through a
// MutationObserver. The setters turned the walkers into slow objects for the page's every-frame code and the observer
// fired every frame for anyone walking: 19 -> 16 fps at 80 walkers. Now the page calls one hook only when a walker's
// shadow scale changes, and everything else (emote, seat, shows, the beach, joins and leaves) is checked 2.5 times a
// second.) Off with ?band=0; window.ClubArmbands.on(bool) for the panel switch.
(() => {
  'use strict';
  const club = window.__club;
  if (!club) return;
  const root = document.documentElement;
  const base = '/club/art/armband-a/';
  const silhouettes = new Map();
  const attached = new Set();
  let cells;
  let enabled = false;
  const qb = new URLSearchParams(location.search).get('band');
  let requested = qb === '0' ? false : qb === '1' ? true : club.armbands;   // the panel's switch (settings.armbands), ?band= wins
  let ready = false;
  let loading = null;
  let timer = 0;

  function sprite() {
    const el = document.createElement('span');
    el.className = 'admission-pixel';
    el.setAttribute('aria-hidden', 'true');
    return el;
  }
  const cell = (el, key) => { if (el.dataset.cell !== key) el.dataset.cell = key; };

  // The emote's visible width and bottom padding, sampled once per picture and box size (the page's own still decoder).
  function bounds(w, em, width, height) {
    const key = JSON.stringify([w.emote?.t, w.emote?.src || w.emote?.name, width, height]);
    if (silhouettes.has(key)) return silhouettes.get(key);
    if (silhouettes.size >= 800) silhouettes.clear();
    const result = club.emoteStill(em).then((canvas) => {
      if (!canvas) return null;
      const { width: cw, height: ch } = canvas;
      const px = canvas.getContext('2d').getImageData(0, 0, cw, ch).data;
      let left = cw, right = -1, bottom = -1;
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
        if (px[(y * cw + x) * 4 + 3] <= 24) continue;
        if (x < left) left = x;
        if (x > right) right = x;
        bottom = y;
      }
      return right < 0 ? null : { width: right - left + 1, left: left - cw / 2, pad: ch - bottom - 1 };
    }).catch(() => null);
    silhouettes.set(key, result);
    return result;
  }

  // per walker: w.band = { back, front, emote, emoteWidth, outline, measure, key, seated, growth, scaleT, frontT, resize }
  function attach(w) {
    if (w.band) return;
    const b = { back: null, front: null, emote: null, emoteWidth: 0, outline: null, measure: 0, key: '', seated: false, growth: 1, scaleT: '', frontT: '' };
    b.resize = new ResizeObserver((entries) => {
      for (const e of entries) if (e.target === b.emote) {
        b.emoteWidth = e.contentRect.width;
        const rev = ++b.measure;
        if (b.emoteWidth > 0) bounds(w, b.emote, b.emoteWidth, e.contentRect.height).then((box) => {
          if (w.band === b && rev === b.measure && w.em === e.target) { b.outline = box; update(w); }
        });
        update(w);
      }
    });
    w.band = b;
    attached.add(w);
    update(w);
  }
  function hide(w) {
    const b = w.band;
    if (!b?.front) return;
    b.back.remove(); b.front.remove(); b.back = b.front = null;
    b.scaleT = b.frontT = '';
    w.el.classList.remove('has-admission-band');
  }
  function detach(w) {
    const b = w.band;
    if (!b) return;
    hide(w);
    b.resize.disconnect();
    delete w.band;
    attached.delete(w);
  }
  // the ring's transforms from the shadow's scale s (the art already holds the supporter size step)
  function place(w, s) {
    const b = w.band;
    if (!b?.front) return;
    const scale = `scale(${(s / b.growth).toFixed(3)})`;
    if (scale !== b.scaleT) { b.back.style.transform = scale; b.scaleT = scale; }
    let ft = scale;
    if (b.seated && b.emoteWidth) {   // the clasp alone, at the lower left of the seated emote
      let edge = b.outline?.left ?? -b.emoteWidth / 2;
      if (b.outline && b.emote.dataset.flip === 'true') edge = -b.outline.left - b.outline.width;
      const shift = edge * b.growth + 2 * cells[b.key + 'clasp'].ax;
      ft += ` translate(${shift.toFixed(1)}px,${(-(b.outline?.pad || 0) * b.growth).toFixed(1)}px)`;
    }
    if (ft !== b.frontT) { b.front.style.transform = ft; b.frontT = ft; }
  }
  function update(w) {
    const b = w.band;
    if (!b) return;
    if (w.em !== b.emote) {
      b.resize.disconnect();
      b.emote = w.em; b.outline = null; b.measure++;
      b.emoteWidth = Number(b.emote?.dataset.w) || parseFloat(b.emote?.style.width) || 0;
      if (b.emote) b.resize.observe(b.emote);
    }
    // no ring: stand-in jannies, show performers and cast (M34's gathered beach audience keeps theirs)
    const audience = club.events.running?.s?.audience;
    const show = w.performer || (w.script && !w.queued && !w.couple && (!w.beach || w.beach.show) && !audience?.includes(w));
    if (!b.emote || (w.jan && w.auto) || show) { hide(w); return; }
    if (!b.front) {
      b.back = sprite(); b.front = sprite();
      w.bod.before(b.back); w.bod.after(b.front);
      w.el.classList.add('has-admission-band');
    }
    const target = (1.2 * (b.outline?.width || b.emoteWidth || 40)) / 2;
    const width = target < 22 ? 20 : target < 27 ? 24 : 30;
    b.growth = w.big || 1;
    const step = b.growth < 1.25 ? 1 : b.growth < 1.75 ? 1.5 : 2;
    b.key = `${w.src}-${width}-${step}-`;
    b.seated = !!(w.seatedC || (w.beach?.there && w.beach.spot?.kind === 'bonfire' && !/outer/.test(w.beach.spot.i)));
    cell(b.back, b.seated ? '' : `${b.key}back`);
    cell(b.front, b.key + (b.seated ? 'clasp' : 'front'));
    place(w, club.scaleAt(w));
  }

  // The live ending's DOM copies (older ending packs freeze a copy of each walker before the video starts)
  function equipEndingCopies() {
    if (!['ending', 'ended'].includes(window.Beach?.mode)) return;
    for (const copy of document.querySelectorAll('#stage .w:not(.has-admission-band)')) {
      if (club.people.contains(copy)) continue;
      const src = copy.classList.contains('k') ? 'k' : 'd';
      const nick = copy.querySelector(':scope > .nm')?.textContent;
      const w = nick && club.walkers.get(`${src}:${nick.toLowerCase()}`);
      if (!w?.band?.front) continue;
      const body = copy.querySelector(':scope > .bod');
      if (!body) continue;
      body.before(w.band.back.cloneNode()); body.after(w.band.front.cloneNode());
      copy.classList.add('has-admission-band');
    }
  }
  // 2.5 times a second: who joined or left, and every state change that moves, hides or swaps the ring
  function sweep() {
    for (const w of attached) if (club.walkers.get(w.key) !== w || !w.el.isConnected) detach(w);
    for (const w of club.walkers.values()) { if (!w.band) attach(w); else update(w); }
    equipEndingCopies();
  }

  function sync() {
    if (enabled === requested || !ready) return;
    enabled = requested;
    root.classList.toggle('admission-bands', enabled);
    if (enabled) { club.bandHook = place; sweep(); timer = setInterval(sweep, 400); }
    else { club.bandHook = null; clearInterval(timer); for (const w of [...attached]) detach(w); }
  }
  async function load() {
    const r = await fetch(`${base}manifest.json`);
    if (!r.ok) throw Error(`manifest HTTP ${r.status}`);
    const atlas = await r.json();
    cells = atlas.cells;
    const image = new Image();
    image.src = base + atlas.sheet;
    await image.decode();
    const rules = Object.entries(atlas.cells).map(([id, c]) =>
      `.admission-pixel[data-cell="${id}"]{width:${c.w * 2}px;height:${c.h * 2}px;left:${-c.ax * 2}px;top:${-c.ay * 2}px;` +
      `transform-origin:${c.ax * 2}px ${c.ay * 2}px;background-position:${-c.x * 2}px ${-c.y * 2}px}`);
    const style = document.createElement('style');
    style.textContent = [
      `.admission-pixel{position:absolute;pointer-events:none;image-rendering:pixelated;background:url("${image.src}") no-repeat;background-size:${image.naturalWidth * 2}px ${image.naturalHeight * 2}px}`,
      '.admission-pixel[data-cell=""],html:not(.admission-bands) .admission-pixel{display:none}',
      '.admission-bands .w.has-admission-band .nm{top:15px}',
      '.admission-bands.wear-ring .w .sh{height:14px;top:-7px;filter:none;background:radial-gradient(closest-side,rgba(20,0,40,.55),rgba(20,0,40,0))}',
      ...rules,
    ].join('\n');
    document.head.append(style);
    ready = true;
    sync();
  }
  function on(value) {
    requested = Boolean(value);
    if (requested && !ready && !loading) loading = load().catch((e) => { loading = null; console.error('Club admission rings:', e); });
    sync();
  }
  window.ClubArmbands = { on };
  on(requested);
})();
