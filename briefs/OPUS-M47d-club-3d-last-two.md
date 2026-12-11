# OPUS-M47d: 3D club, the last two differences + checks of two name fixes

For a **Claude Opus 5.5 subagent** (Codex at 90%: Opus does the work). The final independent check after M47c
(`NOTES-M47.md` M47c) listed these; Claude already fixed two name items in `club/3d-pieces.js` `mask()` (names now use
`w.wz8`, the chatter's full depth line + emote priority, like the page; names within 115 x 58 stage px of the boombox are
never masked, like `beach.js` `liftNames`). Do:

1. **Check Claude's two name fixes** with captures next to the normal page: a name in the band just in front of a piece's
   floor line stays whole while its emote is whole (both pages), and names at the boombox are never cut by `torch-4`
   (stage 1244-1308 x 2272-2396) at the beach.
2. **Supporter's glow under water**: cut at the waterline for waders like the page (the sea's depth used to do it before
   M47c).
3. **Duel and ripple rings** covered by the page's walk-behind pieces at the page camera (like the cutouts since M47c),
   keeping the cutout over the duel ring's back half and the ripple's waterline behaviour; room depth stays in free fly.

Write only inside `mrmouton/`: `club/3d-*.js`, `club/3d-test.html`, `drafts/3d-test/last/` and a section "M47d" appended to
`NOTES-M47.md`. Back up changed files to `logs/*.bak-before-m47d`. Rules as in `briefs/OPUS-M45-club-3d-parity-fixes.md`
"Must stay the same / rules" (real chat only, trips through the 18778 panel's `beach`/`club`, scene back to `club`, no
commit/push/deploy, 18778 stays up, headless Edge only through `tools/club-shot.mjs` or `tools/edgeguard.mjs`, leave nothing
running, LF). Don't break M47/M47b/M47c, the layer order or confetti.

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
