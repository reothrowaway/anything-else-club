// Life on the beach (owner, 10 Dec 2026: "more animations, more life to the club beach and ending ... plants swaying
// some lights flickering ... you decide"). Kept apart from beach.js: beach.js draws the pack, this file only changes how
// its pieces behave. Off with ?life=0.
//   lights  the pack's still light layers get a life of their own: the park lamps hum and one now and then sputters
//           (sometimes dropping out and striking up again), the tower's roof neon buzzes, the umbrellas' string bulbs
//           twinkle out of step, the monument's star glints at night. beach.js multiplies each piece's alpha by its
//           `gain` (1 when this file is off), so the walk-behind masks and both looks follow on their own.
(() => {
  'use strict';
  const q = new URLSearchParams(location.search);
  if (q.get('beach') === '0' || q.get('life') === '0') return;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const L = { lights: [], debug: null };
  window.BeachLife = L;

  // ---------- lights ----------
  // Each model returns a gain 0..1 for a time t (ms). Pieces that belong together (a lamp's night and sunset layers)
  // share one model, so the crossfade never shows two different flickers.
  function lampModel(bad) {
    // a street lamp: a faint hum; a sputter every so often (the "bad" one far more often): rapid dips for 0.4-1.6 s,
    // and one in four drops out for 0.8-2 s and strikes up again over ~1.4 s
    const m = { ph: rnd(0, 6.3), per: rnd(1700, 2600), next: 0, ev: null };
    const gap = () => (bad ? rnd(14_000, 40_000) : rnd(110_000, 300_000));
    return (t) => {
      if (!m.next) m.next = t + (bad ? rnd(4_000, 12_000) : gap());
      if (!m.ev && t >= m.next) {
        const dur = rnd(400, 1600), off = Math.random() < 0.25 ? rnd(800, 2000) : 0;
        m.ev = { t0: t, dur, off, warm: off ? 1400 : 0, seg: 0, segEnd: t, g: 1 };
      }
      let g = 1 + 0.02 * Math.sin((t / m.per) * 6.283 + m.ph) - 0.02;
      const e = m.ev;
      if (e) {
        const u = t - e.t0;
        if (u < e.dur) {
          if (t >= e.segEnd) { e.g = Math.random() < 0.45 ? rnd(0.08, 0.35) : rnd(0.7, 1); e.segEnd = t + rnd(40, 110); }
          g *= e.g;
        } else if (u < e.dur + e.off) g = 0;
        else if (u < e.dur + e.off + e.warm) { const k = (u - e.dur - e.off) / e.warm; g *= clamp(0.15 + 0.85 * k * k, 0, 1); }
        else { m.ev = null; m.next = t + gap(); }
      }
      return clamp(g, 0, 1);
    };
  }
  function neonModel() {
    // tube neon: steady, then now and then a buzz of 3-6 quick blinks inside half a second
    const m = { next: 0, ev: null };
    return (t) => {
      if (!m.next) m.next = t + rnd(8_000, 25_000);
      if (!m.ev && t >= m.next) {
        const n = 3 + Math.floor(Math.random() * 4), ts = [];
        let at = 0;
        for (let i = 0; i < n; i++) { ts.push([at, at + rnd(30, 90), rnd(0.2, 0.55)]); at += rnd(70, 160); }
        m.ev = { t0: t, ts, end: at + 60 };
      }
      const e = m.ev;
      if (!e) return 1;
      const u = t - e.t0;
      if (u > e.end) { m.ev = null; m.next = t + rnd(20_000, 60_000); return 1; }
      for (const [a, b, g] of e.ts) if (u >= a && u < b) return g;
      return 1;
    };
  }
  function bulbsModel() {
    // a string of party bulbs: breathes a little on its own pace, and a quick twinkle now and then
    const m = { ph: rnd(0, 6.3), per: rnd(2600, 4200), next: 0, tw: null };
    return (t) => {
      if (!m.next) m.next = t + rnd(1_500, 9_000);
      let g = 0.9 + 0.1 * Math.sin((t / m.per) * 6.283 + m.ph);
      if (!m.tw && t >= m.next) m.tw = { t0: t, d: rnd(160, 380), g: rnd(0.55, 0.8) };
      if (m.tw) {
        const u = (t - m.tw.t0) / m.tw.d;
        if (u >= 1) { m.tw = null; m.next = t + rnd(3_000, 11_000); } else g *= 1 - (1 - m.tw.g) * Math.sin(u * Math.PI);
      }
      return clamp(g, 0, 1);
    };
  }
  function starModel() {
    // the monument's star at night: a slow glint that swells and settles, two waves out of step
    const a = rnd(0, 6.3), b = rnd(0, 6.3);
    return (t) => clamp(0.82 + 0.1 * Math.sin(t / 1300 + a) + 0.08 * Math.sin(t / 470 + b), 0, 1);
  }
  function wireLights(assets) {
    const models = new Map();
    const bad = 1 + Math.floor(Math.random() * 4);   // the lamp that sputters often (a different one each load)
    const modelFor = (key, make) => { if (!models.has(key)) models.set(key, make()); return models.get(key); };
    for (const a of assets) {
      if (a.kind !== 'light' || (a.frames || 1) > 1) continue;   // flames carry their own flicker in their frames
      const id = a.id;
      let m = null, key = '';
      let r = /park-lamp-(\d+)/.exec(id);
      if (r) { key = `lamp-${r[1]}`; m = modelFor(key, () => lampModel(Number(r[1]) === bad)); }
      else if (/tower-neon/.test(id)) { key = 'tower-neon'; m = modelFor(key, neonModel); }
      else if ((r = /umbrella-(\d+)/.exec(id))) { key = `bulbs-${r[1]}`; m = modelFor(key, bulbsModel); }
      else if (/monument-star/.test(id)) { key = 'star'; m = modelFor(key, starModel); }
      if (!m) continue;
      const f = m;
      Object.defineProperty(a, 'gain', { configurable: true, get: () => f(performance.now()) });
      L.lights.push({ id, key });
    }
    L.badLamp = bad;
  }

  // ---------- start ----------
  (async () => {
    let B = null;
    for (let i = 0; i < 900; i++) {
      B = window.Beach;
      if (B?.assets) break;
      await new Promise((r) => setTimeout(r, 500));
    }
    if (!B?.assets) return;
    try { wireLights(B.assets); } catch (e) { console.warn('beach-life lights', e); }
  })();
  L.debug = () => ({ lights: L.lights.length, badLamp: L.badLamp,
    gains: Object.fromEntries((window.Beach?.assets || []).filter((a) => 'gain' in a).map((a) => [a.id, +a.gain.toFixed(2)])) });
})();
