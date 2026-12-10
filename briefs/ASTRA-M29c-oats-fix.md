# ASTRA-M29c: review follow-up (same session as M29/M29b)

The independent Opus review of M29b passed 11 of 12 pieces (B1, B2, B4, B6, B8, B9, E1-E5). One fix is needed, plus two
optional touches. Same rules as M29b: write only in `blender/m29/`, `drafts/m29/`, `club/art/life-a/`, `NOTES-M29.md`;
local GPU only when no other `blender.exe` runs (M31b and M30 also render: check before every render and wait); no
commit, push or deploy; pause at 95% Codex weekly usage.

1. **B5 sea oats: FIX.** In the lean frames of `oats/loop.*.sway.sea-oats-05.png` (and partly -03 and -04) the leaning
   stalks render as pale, low-contrast ghosts without the dark outline, like motion blur or a faint copy of the rest
   pose, while the rest stalks and the plate are crisp. Several frames also have a single dark texel floating off to
   the upper right of a clump, detached from the stalk tips. At the monument zoom (1.72x on screen) it reads as a
   smeared fan. Re-render the lean poses with no motion blur and the same outline/posterize finish as the rest pose,
   drop the floating texels (every tip attached to its stalk), and regenerate the matching animated holdouts. Check
   every frame of all 8 loops (both states) for the same faults.
2. Optional, B8 paddleboarder: one lighter texel row in the wake, so the wake shows over the glitter.
3. Optional, E2 pelicans: a visible long bill and tucked head, so they read as pelicans rather than generic seabirds.

Update `checksums.json`, `drafts/m29/sheets.png` and `beach-3-render.png` (plus a close crop of the oats at 2x,
`drafts/m29/oats-fix.png`, rest vs fullest lean, before and after), and note what changed in `NOTES-M29.md`.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
