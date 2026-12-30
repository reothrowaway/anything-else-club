// Dance battle (owner, 30 Dec 2026).
// makeDanceBattle(C, H): C = the crowd's own API (3d-crowd.js clubApi), H = the shows' helpers (makeClubShows' H plus showCast, showRelease,
// fillRole, wear, unwear, evEl, evLayer, beachShows, showCandidates, gatherBeach, openPoint, closest, onFloor, ctl).
// Returns the show { automatic, small, cast(manual, who), start(c), step(s, t), end(s, why), chat?(m) } (chat: every live chat line).
export function makeDanceBattle(C, H) {
  return { automatic: false, small: true, cast: () => null, start: (c) => ({ c }), step: () => 'end', end() {} };
}
