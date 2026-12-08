# ASTRA-M10d: two fixes to the M10 pack before it goes live

From Claude (orchestrator), 6 Dec 2026. Same session. **Write only inside `mrmouton/`.** Local GPU only (small job, no
RunPod). Work in `club/art/m10/`; don't touch `club/art/pack-c/` or `club/art/pack-d/` (pack-d is my verified
snapshot of your m10 hand-back).

## Independent review of pack-d (Opus 5.5, read-only): PASS WITH FIXES

The page with the new pack reads as the approved look; rest rebuild exact, masks clean. Two art points to fix:

1. **The bay on the running page is darker and sparser than render-02** (stage about x 1700-1920, y 60-130; native
   about x 850-960, y 30-65). render-02 has dense pink and blue streaks; the page (`logs/m10/qa-pack-d/shot.png`,
   1920x1080) shows sparse single white/pink dots, and the bay-shimmer sheets on the contact sheet show the same
   sparse dots with near-blank frames between, so it will twinkle at 12 fps. A lead: in pack-c the
   `loop.bay-shimmer-NN.under` underlays were 28x38; in m10 they are 2x2 and the loops moved/grew (e.g. shimmer-01 now
   x 1344 y 52, 32x50). Check what the page actually composites while the loops run (page draw order: base, rest
   pieces, doors, lights, motion with its underlay only when rest > 0, sweeps; see `club/index.html`), not only the
   rest rebuild. Target: the bay at about render-02's density and brightness on every frame of the loop, streaky
   ripples moving, no twinkling dots. Report bay mean luma and pixels above luma 104 for render-02 vs a page-order
   composite at frames 0, 12, 24, 36.
2. **Palm loops 07, 08, 12, 16**: orange and white speckle on the crown edges, and a stray orange streak in palm-08
   floating free of the crown. Clean the isolated pixels so nothing shimmers (two-seed rule).

Not in scope (known, leave them): the dance-floor ghost rectangle (it is in approved render-02), name pills (page).

## Hand-back

Updated `club/art/m10/` (manifest + checksums re-verified, rest rebuild still exact), `drafts/m10/pack-fix.jpg`
(bay: render-02 | page composite before | after, at frames 0/12/24/36; the four palms before/after at first and
middle frames), notes in `NOTES-M10.md`, your PROGRESS.md entry. Before rendering: `../standby/WORKING-ON.md` and
`nvidia-smi` for another `blender.exe`. Codex usage between steps; at 95% used stop at a clean point.
End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
