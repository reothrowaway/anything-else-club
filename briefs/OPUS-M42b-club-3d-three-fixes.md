# OPUS-M42b: 3D club, three small fixes before testers

For a **Claude Opus 5.5 subagent** (Codex at 90%: owner's rule, Opus does it). Write only inside `mrmouton/`:
`club/3d-test.js`, `club/3d-test.html`, `club/3d-life.js`, `club/3d-screen.js`, `drafts/3d-test/pass5b/` and a short
section "M42b" appended to `NOTES-M42.md`. Read `NOTES-M42.md` first (what pass 5 built). Back up the files you change to
`logs/*.bak-before-m42b` before the first edit.

The owner said "Yes, fix and redeploy" to these three findings of the independent review of pass 5
(`drafts/3d-test/pass5/review-opus.md`). Target is the real club page (`drafts/3d-test/pass5/1-real-club.png`); now:
`drafts/3d-test/pass5/claude-empty/shot.png` and `claude-chat/shot.png` (+ frames).

1. **Frog washed out.** The frog's pool light is drawn over the frog sprite: 340-390, 670-720 reads 171,115,183
   against 135,104,150 in the target (pass 4: 121,96,143). The frog must be solid and in front of its light pool,
   which stays on the floor around it.
2. **Hard vertical seam in the floor** at x ~1185, y 555-710, through the medallion: a +8-11 brightness step over
   90% of the rows; none in pass 4 or the target. Probably the edge of a floor-return quad or of the alpha 0.96 floor
   marker region. Make the floor continuous there.
3. **Door queue piles up.** 6-8 chatters stand stacked over the bouncer and rope (860-1010, 830-920) in every frame,
   covering him and his name. Match the real page (`club/index.html`, its door queue logic): cap the queue to its marks,
   space the waiting chatters on the marks, and keep the bouncer visible; others walk in normally.

Keep everything else as it is (all switches, look, parity, camera, chat). Real chat only. Use Claude's test server on
18778 (don't stop it); headless Edge only through `tools/club-shot.mjs` (in Git Bash with `MSYS_NO_PATHCONV=1`,
`BASE=http://127.0.0.1:18778 PAGE=/club/3d-test.html`). Deliver `drafts/3d-test/pass5b/empty/shot.png` (`QUERY="dgg=0&kick=0"`,
fill 20) and `drafts/3d-test/pass5b/chat/shot.png` (`QUERY=""`, fill 60, 60 frames at 10 fps), with the region readings
for the three spots. No page errors with the default settings. No commit, push or deploy; leave nothing running.

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
