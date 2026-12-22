// Club cinema looks: names, strengths and the 30 s rotation, ported from the DinkDonk lobby
// (standby/shared/obs-look-director.js, 6 Dec 2026; the OBS migration part is left out, the club has no OBS shader).
// Used by the page (look.js) and the control panel (control.html) so both agree on the look shown now.
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ClubLookDirector = api;
})(globalThis, () => {
  'use strict';
  const presets = ['After-hours mall', 'Pearl diffusion', 'Chrome & cyan', 'Pink halation', 'Miami dusk',
    'Anamorphic neon', 'Star-filter glass', 'Curved CRT', 'VHS rental', 'Milk-glass pastels',
    'Ultraviolet arcade', '35 mm midnight', 'Neon rain'];
  // (owner, 22 Dec 2026, as a test) looks that redraw the 3D picture (3d-looks.js); not in the automatic change yet
  const scenes = { neon: 'Neon lines', comic: 'Comic book', heat: 'Heat camera', pocket: 'Pocket console', rave: 'Rave trails', cctv: 'Security camera',
    code: 'Code rain', starry: 'Starry night', glass: 'Stained glass', flood: 'Flooded club', money: 'Banknote', silent: 'Silent film' };
  const nameOf = (p) => (p === 'off' ? 'no filter' : scenes[p] || presets[p] || String(p ?? '?'));
  // the DinkDonk lobby's strengths (percent); the club is lit like the lobby, not keyed like the auditorium
  const strengths = { club: { 0: 75, 2: 65, 4: 65, 7: 65, 10: 60, 12: 85 } };
  function hash(text) {
    let n = 2166136261;
    for (let i = 0; i < text.length; i++) n = Math.imul(n ^ text.charCodeAt(i), 16777619);
    return n >>> 0;
  }
  function shuffled(seed, block) {
    let n = hash(seed + '/' + block);
    const order = presets.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((n / 4294967296) * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }
  function intervalMs(settings) {
    return Math.min(600, Math.max(5, Math.round(Number(settings.filterSeconds) || 30))) * 1000;
  }
  function untilNextPreset(room, settings, seed, now) {
    const interval = intervalMs(settings);
    return interval - (now + hash(seed + '/' + room + '/offset') % interval) % interval;
  }
  function strengthFor(room, preset) {
    return strengths[room]?.[preset] ?? 85;
  }
  function choosePreset(room, settings = {}, seed = '', nowMs = Date.now()) {
    // (owner, 7 Dec 2026: off by default; the rotation runs only when Auto is switched on)
    if (settings.filterDirector !== true) {
      if (settings.cinemaFilter === 'off' || settings.cinemaFilter == null) return 'off';
      if (Object.hasOwn(scenes, settings.cinemaFilter)) return settings.cinemaFilter;
      return /^(?:[0-9]|1[0-2])$/.test(String(settings.cinemaFilter)) ? Number(settings.cinemaFilter) : 12;
    }
    const interval = intervalMs(settings);
    const key = seed + '/' + room;
    const slot = Math.floor((nowMs + hash(key + '/offset') % interval) / interval);
    const block = Math.floor(slot / presets.length), pos = slot - block * presets.length;
    const order = shuffled(key, block);
    // a swap at the start leaves the last entry unchanged for the following block
    if (pos < 2 && order[0] === shuffled(key, block - 1).at(-1)) [order[0], order[1]] = [order[1], order[0]];
    return order[pos];
  }
  return { choosePreset, untilNextPreset, strengthFor, presets, scenes, nameOf };
});
