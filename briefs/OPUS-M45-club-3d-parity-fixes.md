# OPUS-M45: 3D club, parity fix pass (close every gap the reviews found)

For a **Claude Opus 5.5 subagent** (Codex weekly usage at 90%: the owner's rule, Opus does the work). Owner, 11 Dec
2026, goal: "reach full parity" between the 3D club page (`club/3d-test.html`) and the normal club page
(`club/index.html` with `beach.js`, `beach-life.js`, `beach-shows.js`). Passes A (M43, room) and B (M44, beach, trip,
ending) ported everything; two independent reviews found what is still missing or broken. Fix all of it.

Write only inside `mrmouton/`: `club/3d-test.html`, `club/3d-test.js`, `club/3d-*.js`, `club/art/beach3d-a/` (only if the
seam needs the model; keep its manifest checksums right), `blender/m45/`, `drafts/3d-test/parity-fix/` and
`NOTES-M45.md`. Read `AGENTS.md`, `../standby/AGENTS.md`, `NOTES-M43.md`, `NOTES-M44.md` and both reviews first:
`drafts/3d-test/parity-a/review-opus.md`, `drafts/3d-test/parity-b/review-opus.md`. Back up every file you change to
`logs/*.bak-before-m45`.

## Fix (port the normal page's behaviour; the file:line pointers are in the reviews)

1. **Beach dancing**: the bonfire party's 12 marks and the boombox's 20 marks dance like on the page (its dance branch
   also matches the party and the boombox spot, index.html:790-791).
2. **Cars wait at the crosswalk** while chatters cross (`Beach.crossing`, index.html:3292-3302).
3. **Waders over the ending video** are cut at the waterline with ripple rings, as the page's overlay copies are
   (beach.js:624-635); also the **rings and contact shadows over the video** NOTES-M44 lists as not drawn.
4. **The ending couple's bubbles** show (`headOn` / `bubVis`, index.html:1198-1201).
5. **No blank frame at the loop start** (keep the first video until the loop is playing).
6. **The seam at stage y 1080** (club street vs park plate): a hard line with cut-off pedicab and crosswalk and a
   navy near lane in the monument and trip shots. Make the club/beach join continuous at night, during the crossfade and
   at sunset, and keep vehicles and crossers whole across it.
7. **Smeared cutouts in the ending** (ending-12.png x 930-1380 y 620-700, x 740-960 y 810-900): find the cause and fix.
8. **Duel name labels** over the two duelists (beach and room).
9. **Layering**: page sprites drawn over the 3D picture (lifeguard, ball, frisbee, beach-life sprites, limbo set, the
   room's event art) must sit in depth like on the page: chatters in front of them stay in front, the tower's front
   rail covers the lifeguard. Use the room/beach depth, as the screen already does.
10. **Steam and truss haze**: soft see-through veils like the page, not hard multicoloured speckle (3d-life.js
    ~466-500); the dark cyan bar at the truss foot (~790-880, 565 in the pass A empty shot).
11. **The 3D help box hidden by default** (it would show on stream); `?help=1` or H shows it. Keep the 3D-only keys,
    but they must not fire while the director owns the camera unless free fly is on (no stray shot changes from OBS's
    interact window).
12. **W wide** really returns to the wide rest shot; check it with a capture.
13. **The club while away**: the page's `clubHidden` behaviour (club logic pauses or slows like on the page).
14. **Small ones**: names zoom with the room when the director zooms (as on the page), the names-over-boombox lift,
    `?wear=ring` / `?wear=hat`, Kick emotes that fail to decode (fall back the way the page does, no empty cutout with a
    ring).

## Then: a full parity audit

Walk `club/index.html`, `beach.js`, `beach-life.js`, `beach-shows.js`, `look*.js`, `filter-menu.js`, `panel-key.js`,
`loading.js`, `armband.js` top to bottom and list every feature, setting, command and switch with its 3D state. Anything
not done: do it now if it is reasonable; otherwise say exactly why it can't be done in 3D. Put the audit table in
`NOTES-M45.md`.

## Deliver

- Captures in `drafts/3d-test/parity-fix/` with the help box hidden, each next to the normal page's capture of the same
  moment (normal page `/` on 18778, same commands): club with real chat, a show, the trip (mid, monument, landing),
  beach dancing at the boombox and the party, the crosswalk with a car waiting, the ending with waders and the couple
  talking, back in the club. Frame sequences where motion matters.
- `NOTES-M45.md`: what changed per item, the audit table, what (if anything) still differs and why, draw calls and an
  uncapped frame-rate reading with real chat in the club and at the beach.

## Must stay the same / rules

- The look, camera registration, everything already done, real chat only (never demo or synthetic chat; trigger shows,
  trips and test events through the 18778 panel's own commands as the owner would), name-box style, overlapping
  names/bubbles (intended).
- Don't touch `club/index.html`, `club/index-*.html`, `club/beach*.js`, `club/server.mjs`, `club/control.html`, `shared/`,
  other `club/art/*` folders, Blender originals. No commit, push or deploy. Put the 18778 scene back to `club` and any
  setting back as it was.
- Use Claude's test server on **18778** (don't stop it). Headless Edge only through `tools/club-shot.mjs` or a script
  with `tools/edgeguard.mjs`; no visible windows; leave nothing running (exact PIDs). Blender only if needed, in the
  background, on copies, after an `nvidia-smi` check.
- If you must stop, stop at a clean point with the page working and the audit table showing what is left.

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
