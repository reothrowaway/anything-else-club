# OPUS-M46: 3D club, last parity gaps

For a **Claude Opus 5.5 subagent** (Codex at 90%: Opus does the work). Owner's goal: full parity between the 3D club page
(`club/3d-test.html`) and the normal club page. The final independent check after M45 said NOT YET for these items
(file:line pointers there): `drafts/3d-test/parity-fix/review-final.md`. Fix them all.

Write only inside `mrmouton/`: `club/3d-test.html`, `club/3d-test.js`, `club/3d-*.js`, `drafts/3d-test/parity-last/` and
`NOTES-M46.md`. Read `AGENTS.md`, `NOTES-M45.md` and the review first. Back up changed files to `logs/*.bak-before-m46`.

1. **Name tags like the page**: each name in the chatter's chat/flair colour with the page's glow, the page's font
   (500 14px Roboto), the gold Dear Leader name with its glow (`index.html:749`, `:190`), keeping the rounded box with the
   green (Kick) / blue (DGG) outline. Names hidden behind walk-behind pieces where the page hides them (e.g. behind the
   truss, `normal/02`), using the room's depth.
2. **Waders wear their admission ring** at the waterline like the page (`armband.js` has no wade exception;
   `3d-test.js:1346` skips it), and the wade ripple rings as strong as the page's.
3. **Stair banding at the monument stop**: chatters on the beach stairs are cut into horizontal strips at the step edges
   with white speckle around them (`parity-fix/3d/06-trip-monument.png` x 780-1000, y 720-1050); whole in the page and in
   pass B. Find the cause (suspects: M45's near plane / seam clip, feet height between steps, the height-map cap) and fix.
4. **Boombox dancers**: get a capture of a dancing emote dancing at a boombox mark (real chat; wait for one or run a
   longer beach visit), and fix whatever stops it if it doesn't happen.
5. **Panel parity details**: record the command's scene revision in `onCtl` (`index.html:2325`), and the "Now" report's
   running poll field.
6. **The small differences M45 admitted**: the duel ring's back half over the cutout; the lifeguard sitting low behind
   the tower rail; the drain steam over the lamp post's base.

Deliver captures next to the normal page's matching captures (normal page `/` on 18778) in `drafts/3d-test/parity-last/`
(names in colour in the club and at the beach, a wader with a ring, the monument stop with chatters on the stairs, a
boombox dancer, the truss name hiding), and `NOTES-M46.md` (what changed, what if anything still differs and why).

Rules as in M45 (`briefs/OPUS-M45-club-3d-parity-fixes.md` "Must stay the same / rules"): real chat only, trigger trips
and tests through the 18778 panel's own commands, put the scene back to `club`, don't touch the normal page's files or
art, no commit/push/deploy, test server 18778 stays up, headless Edge only through `tools/club-shot.mjs` or
`tools/edgeguard.mjs`, leave nothing running.

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
