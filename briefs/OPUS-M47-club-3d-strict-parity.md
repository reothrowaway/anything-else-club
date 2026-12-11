# OPUS-M47: 3D club, the two "by design" differences

For a **Claude Opus 5.5 subagent** (Codex at 90%: Opus does the work). The 3D club page (`club/3d-test.html`) passed an
independent full-parity check (`PROGRESS.md`, 11 Dec 07:15) with two differences accepted as "by design". Close them so
the 3D page matches the normal page (`club/index.html`) here too.

Write only inside `mrmouton/`: `club/3d-test.html`, `club/3d-test.js`, `club/3d-*.js`, `drafts/3d-test/strict/` and
`NOTES-M47.md`. Read `AGENTS.md`, `NOTES-M46.md` and `NOTES-M45.md` first. Back up changed files to
`logs/*.bak-before-m47`.

1. **Ripple and duel-ring lines at full resolution.** The page draws the waders' ripple rings and the duel ring smooth at
   1920x1080; the 3D page draws them as one native pixel at 960x540. Draw them at 1920 like the page (the screen already
   uses a full-resolution layer over the 2x room picture: `screenhd`), keeping their depth behaviour (the cutout covers
   the duel ring's back half; ripples at the waterline). Compare `drafts/3d-test/parity-last/3d/09b-wader-zoom` and
   `13b-duel-ring-zoom` with the `normal/` captures of the same names.
2. **Name hiding by the page's walk-behind pieces.** The 3D page hides names by the room's depth (`namehide`); the page
   hides them by its own walk-behind pieces (pack-m `scene.json` occluders and their masks, `index.html` holdout rules,
   doors open/closed live). Use the page's pieces and rules (with the doors' live state) so a surface the page treats as
   floor (the bar stairs, the west wall return) never hides a name and open doors don't either; keep the depth method as
   `namehide=depth`. Compare the truss, bar stairs and a door with the normal page.

Deliver matching 3D / normal captures in `drafts/3d-test/strict/` (zoomed crops where it helps) and `NOTES-M47.md`
(what changed, cost, anything still different and why).

Rules as in `briefs/OPUS-M45-club-3d-parity-fixes.md` "Must stay the same / rules": real chat only, trigger tests
through the 18778 panel's commands, scene back to `club`, don't touch the normal page's files or art, no
commit/push/deploy, test server 18778 stays up, headless Edge only through `tools/club-shot.mjs` or
`tools/edgeguard.mjs`, leave nothing running, LF line endings. Don't break anything that passed (confetti over names,
event art over names, layer order gl < labels < confetti < ev < bubbles).

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
