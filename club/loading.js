// The club's loading screen (owner, 7 Dec 2026: "make it better and be located centrally instead of the bottom left").
// A centered card over the stage while the art pack (~840 files) loads: the neon "Anything else?" title, a segmented
// neon bar with the percentage, a line saying what is being set up, and the club's pixel sheep hopping along. It reads
// the page's own progress (the "loading the club… N%" text the page writes into #label) and fades out once the page
// is ready. Inside the 1920x1080 stage, so it scales with it, in OBS too.
// ?loadingdemo=<0-100> holds it at that percentage (for screenshots only).
(() => {
  'use strict';
  const q = new URLSearchParams(location.search);
  const demo = q.has('loadingdemo') ? Math.max(0, Math.min(100, Number(q.get('loadingdemo')) || 0)) : null;
  const SEGS = 24;
  // what is loading right now, for real (owner, 7 Dec 2026: "the text ... should be what actually is loading"): the
  // browser reports every file as it finishes; art pack files are named by their folder (with a count) and file name,
  // the page's other requests by what they are
  const GROUPS = { base: 'Base picture', lit: 'Lit picture', rest: 'Props', doors: 'Doors', lights: 'Lights', screen: 'Big screen',
    depth: 'Walk-behind pieces', motion: 'Animation loops' };
  const OTHER = [[/\/dgg\/emotes\.json/, 'DGG emote list'], [/\/dgg\/emotes\.css/, 'DGG emote styles'], [/\/dgg\/flairs\.json/, 'DGG flairs'],
    [/\/7tv\/set\.json/, '7TV emotes (Kick chat)'], [/\/scene[-\w]*\.json/, 'Room layout'], [/manifest\.json/, 'Art pack list'],
    [/\/ctl\/settings/, 'Control panel settings'], [/\/mods$/, 'Mod list (jannies)'], [/\/kick\/status/, 'Kick live status'],
    [/\/polls$/, 'Polls'], [/emote-facing\.json/, 'Emote facing'], [/\/core\.js$/, 'Chat engine'], [/\/look(-director)?\.js$/, 'Cinema filters'],
    [/\/dgg\/emote-img/, 'DGG emote pictures'], [/\/7tv\/img\//, '7TV emote pictures'],
    [/\/kick\/emote\//, 'Kick emote pictures'], [/\/kick\/events/, 'Kick chat'], [/\.(woff2?|ttf)$/, 'Fonts']];
  const done = {}, totals = {};
  let current = 'Starting…', counted = false;
  const pretty = (f) => f.split('/').pop().replace(/\.png$/, '').replace(/^(loop|light|rest|depth|door)\./, '').replace(/\.under$/, ' (underlay)')
    .replace(/[._-]+/g, ' ').trim();
  function note(url) {
    let p; try { p = new URL(url, location.href).pathname; } catch { return; }
    const m = /\/club\/art\/[^/]+\/(.+)$/.exec(p);
    if (m && /\.png$/.test(m[1])) {
      const dir = m[1].includes('/') ? m[1].split('/')[0] : m[1].replace(/\.png$/, '');
      done[dir] = (done[dir] || 0) + 1;
      const n = totals[dir] ? ` ${Math.min(done[dir], totals[dir])}/${totals[dir]}` : '';
      current = `${GROUPS[dir] || dir}${n} · ${pretty(m[1])}`;
      return;
    }
    if (m && /manifest\.json$/.test(m[1])) {   // the pack's own list: how many files each folder has (read once, from the cache)
      if (counted) return;
      counted = true;
      fetch(url).then((r) => r.json()).then((j) => { for (const a of j.assets || []) { if (a.kind === 'fallback') continue; const d = a.file.includes('/') ? a.file.split('/')[0] : a.file.replace(/\.png$/, ''); totals[d] = (totals[d] || 0) + 1; } }).catch(() => {});
    }
    const o = OTHER.find(([re]) => re.test(p));
    if (o) current = o[1];
  }
  try { performance.setResourceTimingBufferSize(4000); } catch { /* older browsers */ }
  try { new PerformanceObserver((list) => { for (const e of list.getEntries()) note(e.name); }).observe({ type: 'resource', buffered: true }); } catch { /* no observer: the line stays generic */ }
  const css = `
  #club-loading { position: absolute; inset: 0; z-index: 400000; display: flex; align-items: center; justify-content: center;
    background: radial-gradient(ellipse at 50% 45%, #2a1240 0%, #160b26 45%, #07040d 100%); transition: opacity .7s ease;
    font-family: 'Courier New', monospace; color: #ffe6fb; }
  #club-loading::after { content: ''; position: absolute; inset: 0; pointer-events: none;
    background: repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 2px, transparent 2px 4px); }
  #club-loading.done { opacity: 0; }
  #club-loading .card { position: relative; display: flex; flex-direction: column; align-items: center; gap: 22px; }
  #club-loading .title { font: italic 700 104px/1 'Brush Script MT', 'Segoe Script', cursive; color: #ffd0f4; letter-spacing: 1px;
    text-shadow: 0 0 6px #fff, 0 0 18px #ff4fd8, 0 0 42px #ff2fc0, 0 0 80px #b02dff; animation: cl-flick 6s infinite; }
  #club-loading .sub { font: 700 26px/1 'Courier New', monospace; letter-spacing: 14px; color: #9fe8ff; margin: -6px 0 8px 14px;
    text-shadow: 0 0 8px #19b8ff, 0 0 20px #19b8ff; }
  #club-loading .bar { display: flex; gap: 6px; padding: 12px 14px; border: 3px solid #5a2a7a; border-radius: 10px;
    background: rgba(8, 4, 18, .75); box-shadow: 0 0 18px rgba(255, 79, 216, .35), inset 0 0 14px rgba(0,0,0,.8); }
  #club-loading .seg { width: 22px; height: 30px; border-radius: 3px; background: #241334; transition: background .25s, box-shadow .25s; }
  #club-loading .seg.on { background: var(--c); box-shadow: 0 0 10px var(--c), 0 0 22px var(--c); }
  #club-loading .row { display: flex; align-items: baseline; gap: 22px; }
  #club-loading .pct { font: 700 54px/1 'Courier New', monospace; color: #fff; min-width: 3.4ch; text-align: right;
    text-shadow: 0 0 10px #ff4fd8, 0 0 24px #b02dff; }
  #club-loading .step { font: 700 24px/1 'Courier New', monospace; color: #ffe36b; text-shadow: 0 0 8px #ff9d00; width: 40ch;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #club-loading .track { position: relative; width: ${SEGS * 28 + 22}px; height: 58px; }
  #club-loading .sheep { position: absolute; bottom: 0; width: 64px; height: 52px; image-rendering: pixelated;
    transition: left .35s ease-out; animation: cl-hop .42s infinite alternate ease-in; }
  @keyframes cl-hop { from { transform: translate(-50%, 0); } to { transform: translate(-50%, -12px); } }
  @keyframes cl-flick { 0%, 91%, 94%, 100% { opacity: 1; } 92% { opacity: .55; } 93% { opacity: .9; } }`;
  function sheep() {   // the club's 16x13 pixel sheep (same art as the page's performer sheep)
    const art = ['....WWWWWW......', '..WWWWWWWWWW....', '.WWWWWWWWWWWW...', 'WWWWWWWWWWWWWDD.', 'WWWWWWWWWWWWDDDD', 'WWWWWWWWWWWWDEDD',
      'WWWWWWWWWWWWDDDD', '.WWWWWWWWWWWWDD.', '..WWWWWWWWWWW...', '...D..D..D..D...', '...D..D..D..D...', '...D..D..D..D...', '...K..K..K..K...'];
    const c = document.createElement('canvas'); c.width = 16; c.height = 13;
    const g = c.getContext('2d'), C = { W: '#f4f0ff', D: '#2a2238', E: '#ffffff', K: '#120d1f' };
    art.forEach((row, y) => [...row].forEach((ch, x) => { if (C[ch]) { g.fillStyle = C[ch]; g.fillRect(x, y, 1, 1); } }));
    c.className = 'sheep';
    return c;
  }
  function build() {
    const stage = document.getElementById('stage');
    if (!stage) return null;
    const st = document.createElement('style'); st.textContent = css; document.head.append(st);
    const el = document.createElement('div'); el.id = 'club-loading';
    el.innerHTML = `<div class="card"><div class="title">Anything else?</div><div class="sub">THE CLUB</div>
      <div class="track"></div><div class="bar"></div><div class="row"><div class="pct">0%</div><div class="step"></div></div></div>`;
    const bar = el.querySelector('.bar'), segs = [];
    for (let i = 0; i < SEGS; i++) {
      const s = document.createElement('div'); s.className = 'seg';
      const t = i / (SEGS - 1);   // pink -> violet -> cyan along the bar
      s.style.setProperty('--c', `hsl(${Math.round(318 - t * 128)}, 100%, ${62 + Math.round(t * 6)}%)`);
      bar.append(s); segs.push(s);
    }
    const sh = sheep(); el.querySelector('.track').append(sh);
    stage.append(el);
    return { el, segs, sh, pct: el.querySelector('.pct'), step: el.querySelector('.step') };
  }
  let ui = null, target = 0, shown = 0, finished = false, stuck = false, obs = null;
  function render() {
    if (!ui) return;
    shown += (target - shown) * 0.18;
    if (Math.abs(target - shown) < 0.4) shown = target;
    const p = Math.round(shown);
    ui.pct.textContent = `${p}%`;
    const lit = Math.round((p / 100) * SEGS);
    ui.segs.forEach((s, i) => s.classList.toggle('on', i < lit));
    const txt = finished ? 'Ready' : stuck ? `Not ready after 2 min (at: ${current || 'starting'}): reload the page` : demo !== null ? 'Lights 87/215 · neon parapet 3' : current;
    if (txt !== ui.step.textContent) { ui.step.textContent = txt; const L = (window.__loadingLog ||= []); if (L.length < 300) L.push(`${p}% ${txt}`); }
    ui.sh.style.left = `${11 + (p / 100) * SEGS * 28}px`;
    if (!finished || shown < 100) requestAnimationFrame(render);
  }
  function finish() {
    if (finished || demo !== null) return;
    if (window.SETTLED === false) { target = 99; current = 'Warming up the lights'; return; }   // (29 Dec 2026: the 3D page is up but still getting its shows ready, 3d-test.js)
    finished = true; target = 100; obs?.disconnect();
    setTimeout(() => { ui?.el.classList.add('done'); setTimeout(() => ui?.el.remove(), 800); }, 450);
  }
  function start() {
    ui = build();
    if (!ui) return;
    if (demo !== null) { target = demo; requestAnimationFrame(render); return; }
    const label = document.getElementById('label');
    const read = () => {
      const t = label?.textContent || '';
      const m = /loading[^0-9]*(\d{1,3})\s*%/i.exec(t);
      if (m) target = Math.max(target, Math.min(99, Number(m[1])));
      else if (t && !/loading/i.test(t)) finish();   // the page's footer label: loaded
    };
    if (label) { obs = new MutationObserver(read); obs.observe(label, { childList: true, characterData: true, subtree: true }); }
    read();
    // no label (?label=0) or a slow start: creep forward, and finish when the page says it is ready
    const poll = setInterval(() => {
      if (window.READY) { finish(); if (finished) clearInterval(poll); return; }
      if (!label) target = Math.min(95, target + 1.5);
    }, 250);
    // not ready after 2 min: the card says so and stays (Sol QA1 28, 9 Dec 2026: it said "Ready" over a half-started
    // page); it still finishes if the page gets there later
    setTimeout(() => { if (!finished) stuck = true; }, 120_000);
    requestAnimationFrame(render);
  }
  if (document.getElementById('stage')) start(); else addEventListener('DOMContentLoaded', start);
})();
