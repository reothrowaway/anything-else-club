// Which filter shows now: the panel's setting, or the timed change (look-director.js), pushed on /kick/events.
// ?look=off|<name> pins one for tests. The choice goes on #stage (data-cinema-filter); the 3D page draws it (3d-looks.js).
// The classic page (/classic.html) has no filters since 22 Dec 2026.
(() => {
  'use strict';
  const ROOM = 'club', stage = document.getElementById('stage'), director = window.ClubLookDirector;
  const pinned = new URLSearchParams(location.search).get('look');
  let settings = {}, timer, serverEpoch;
  function update(values = settings, serverTime) {
    // anchor the server's wall time to the monotonic clock, so every screen changes in step
    if (Number.isFinite(serverTime)) serverEpoch = serverTime - performance.now();
    settings = values || {};
    clearTimeout(timer);
    const now = serverEpoch === undefined ? Date.now() : serverEpoch + performance.now();
    const eff = pinned !== null ? { filterDirector: false, cinemaFilter: pinned } : settings;
    stage.dataset.cinemaFilter = director.choosePreset(ROOM, eff, '', now);
    if (eff.filterDirector === true) timer = setTimeout(update, Math.ceil(director.untilNextPreset(ROOM, eff, '', now)));
  }
  window.ClubLook = { update, current: () => stage.dataset.cinemaFilter };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
  update();
})();
