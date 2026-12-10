# ASTRA-M31c: review fixes for the club sprites (same session as M31/M31b)

The independent Opus review of M31b: **frog and skater PASS**, the rest need fixes. Same rules as M31b (write only in
`blender/m31/`, `drafts/m31/`, `club/art/club-life-a/`, `NOTES-M31.md`; local GPU only when no other `blender.exe` runs,
M29c may be rendering; no commit, push or deploy; pause at 95% Codex weekly usage). Keep every sheet's layout, cell
sizes, clip rows and anchors unless a fix needs padding (then update the manifest to match).

1. **All six: the dark plum 1-texel outline** the room's mascots and props have (the sheep, the cat). Most important
   on the raccoon and the pelican.
2. **C10 pelican: rework** (it reads as a beige blob or pigeon on the warm wall): darker brown-grey body with a dark
   neck stripe, a long bill of ~8-10 native texels lying along the breast. Pouch stretch (frames 3-6) currently splits
   the bill into an upward V (rabbit ears): show one closed bill pointing up with the pouch visible under it. Wing
   stretch (frames 4-7) is a mushy dark-grey smear: give the wing a clear feather edge. Idle frames barely change: a
   readable breathing/head bob. The bill tip touches the palm frond: move the perch 2-4 px left (update the manifest).
3. **C1 raccoon**: bring back the dark eye-mask band (it reads as a cat or wolf now), darker grey fur, plum shade on
   the underside and legs, like the draft and the room's mascots. The two glasses are good: keep them.
4. **C4 ibis**: the open fan reads as an orange patch on the body: make it a wedge sticking out past the body with 2-3
   dark ribs. Hop-off frame 5 has a foot texel on the cell's bottom edge at (7,18): add 1-2 px bottom padding so no
   frame touches the edge.
5. **C7 balloons**: frame 4 has a one-texel bump on top of the coral balloon at (5,0), touching the top edge: remove it
   or pad. In later frames the two balloons touch: keep a dark sliver between them.

Then regenerate `checksums.json`, `drafts/m31/sheets.png`, `drafts/m31/club-3-render.png`, and update `NOTES-M31.md`.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
