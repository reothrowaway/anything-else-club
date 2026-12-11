# OPUS-M47b: 3D club, chatters invisible on the park path at the monument stop

For a **Claude Opus 5.5 subagent** (Codex at 90%: Opus does the work). During M47 (`NOTES-M47.md`, "Seen on the way,
not M47"): at the beach trip's monument stop, a few chatters on the park path and steps show their **name but no
visible emote cutout**, in every 3D variant (also `namehide=depth&hdrings=0`; `drafts/3d-test/strict/work/b3/dep`,
`work/t1/dep`, `work/t1.log`: sprites visible, texture loaded, `noSprite 0`). On the normal page those chatters are
drawn. Find the cause (suspects: the park's depth / the club/beach seam clip from M45, the near-plane move at the
monument, the height map putting them under the park surface, blank animation frames) and fix it.

Write only inside `mrmouton/`: `club/3d-test.js`, `club/3d-*.js`, `club/3d-test.html`, `drafts/3d-test/park/` and a
section "M47b" appended to `NOTES-M47.md`. Back up changed files to `logs/*.bak-before-m47b`.

Check: run beach trips through the 18778 panel's `beach` command (and `club` afterwards) with real chat; at the monument
stop, count chatters whose name is shown and whose cutout covers no visible pixels in the frame (probe it in the page),
before and after, and capture the 3D page next to the normal page at the same moment (`drafts/3d-test/park/3d` and
`normal`). Zero invisible chatters at the monument stop, the landing and the way back.

Rules as in `briefs/OPUS-M45-club-3d-parity-fixes.md` "Must stay the same / rules" (real chat only, scene back to
`club`, don't touch the normal page or art, no commit/push/deploy, 18778 stays up, headless Edge only through
`tools/club-shot.mjs` or `tools/edgeguard.mjs`, leave nothing running, LF). Don't break M47's name hiding, the HD rings,
the layer order or confetti.

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
