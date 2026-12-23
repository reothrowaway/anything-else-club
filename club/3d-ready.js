// 23 Dec 2026: nothing new stops the picture. A browser builds a drawing program the first time something is drawn with it, and the page stands still
// until it is done (Dear Leader's entrance 60 ms, the haze at the light truss 99 ms: the club's rare 0.1 s freeze). Here everything new in a scene,
// shown or not, gets its program made in the background as soon as it is added; what is already on show waits those few frames unseen.
// ?ready=0 turns it off; club3d.ready.log lists what had to wait.
export function makeReady({ renderer, on = true }) {
  const known = new WeakMap(), queue = [], held = [], log = [], todo = [], done = new WeakSet();
  let seeded = null, since = 0;
  const state = { on, log, get waiting() { return held.length; }, get queued() { return queue.length; }, step,
    // pieces with a scene of their own that prepare themselves (the duel's lights, Sunset): only the look-up is done here
    add(...roots) { if (state.on) for (const r of roots) if (r) each(r, (o) => { for (const p of programs(o)) if (!done.has(p) && !todo.includes(p)) todo.push(p); }); } };
  const each = (o, f) => { if (o.material) f(o); for (const c of o.children) each(c, f); };
  const programs = (o) => [o.material].flat().map((m) => renderer.properties.get(m).currentProgram).filter(Boolean);
  const ready = (o) => programs(o).every((p) => done.has(p));
  // a finished program is still looked up once by its first draw, and that waits for everything the graphics process has in hand (12 to 20 ms):
  // done here instead, a few ms a frame
  function lookUp() {
    const t = performance.now(), busy = todo.some((p) => p.usedTimes > 0 && !p.isReady());
    if (!busy) since = t; else if (t - since < 1200) return;   // (not while others are still being built: the answer would wait for them)
    for (let i = 0; i < todo.length && performance.now() - t < 3;) { const p = todo[i]; if (p.usedTimes > 0 && !p.isReady()) { i++; continue; }
      todo.splice(i, 1); done.add(p); if (p.usedTimes > 0) { p.getUniforms(); p.getAttributes(); } }
  }
  // (a list of objects as one thing to prepare; the lights come from the scene they stand in)
  const batch = (list, scene, cam) => { renderer.compile({ traverse(f) { for (const o of list) f(o); }, traverseVisible() {} }, cam, scene); for (const o of list) for (const p of programs(o)) if (!done.has(p) && !todo.includes(p)) todo.push(p); };
  // call with the scene's own render target set, just before the scene is drawn
  function step(scene, cam) {
    if (!state.on) return;
    const now = performance.now(), first = !(seeded ??= new Set()).has(scene), fresh = [];
    if (first) seeded.add(scene);
    for (const c of scene.children) {
      const m = c.material ?? c; if (known.get(c) === m) continue;
      known.set(c, m); each(c, (o) => (first ? queue.push([o, scene]) : fresh.push(o)));
    }
    if (fresh.length) {
      try { batch(fresh, scene, cam); } catch (e) { console.warn('ready', e); state.on = false; return; }
      for (const o of fresh) if (o.layers.mask && !ready(o)) { held.push({ o, mask: o.layers.mask, scene, t: now }); o.layers.mask = 0; }
    }
    // what stood here from the start: the hidden pieces, a few a frame
    for (let n = 0, i = 0; n < 24 && i < queue.length;) { if (queue[i][1] !== scene) { i++; continue; } const l = []; while (l.length < 24 && i < queue.length && queue[i][1] === scene) l.push(queue.splice(i, 1)[0][0]); n += l.length; try { batch(l, scene, cam); } catch (e) { console.warn('ready', e); state.on = false; return; } }
    lookUp();
    for (let i = held.length - 1; i >= 0; i--) { const h = held[i]; if (h.scene !== scene) continue;
      if (now - h.t < 2500 && !ready(h.o)) continue;
      if (h.o.layers.mask === 0) h.o.layers.mask = h.mask;
      held.splice(i, 1); if (log.length < 200) log.push([Math.round(now), Math.round(now - h.t), h.o.name || h.o.type]); }
  }
  return state;
}
