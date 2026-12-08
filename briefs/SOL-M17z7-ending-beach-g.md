# SOL-M17z7: the stream ending's opening for beach-g

For **GPT-6.2 Sol, xhigh** (same session as M17z5/M17z6). Write only inside `mrmouton/`.

The owner said yes to beach-g (8 Dec 2026): sun umbrellas and towels on the right-hand sand instead of the raked patch,
and the lifeguard tower's stair fixed (it led to nowhere and had a stray rail). Beach-g passed its Opus review and is
staged in `packs/beach-g/` (not live yet). The ending must show the same beach, so its opening changes with it.

## Inputs

- Beach-g scene: `blender/m23/club-m23-beach-right.blend`; object names and world coordinates in
  `blender/m23/placement.json` and `NOTES-M23.md`. New objects: `M23_Umbrella_R*`, `M23_Towel_R*`, `M23_TowerStair`,
  `M23_TowerStairRail` (stair and rails in the tower's coral wood; the right umbrellas have light layers like the left:
  rim bulbs, sand pools, shoreline streaks). The old raked patch and the old stair/stray rail are gone.
- Beach-g pack: `packs/beach-g/` (`beach-sunset.png`, `scene.json` with 5 new towel spots `towels-9` and up; Raking janny 2
  and overflow points 63 and 65 moved 20 stage px onto open sand; every other spot unchanged).
- The live ending: `packs/ending-b/` (= `club/art/ending/`), scene `blender/m17/club-m17-ending-final-06.blend`.

## Do

1. Bring the M23 objects and their lighting into the ending scene (and remove the raked patch, old stair and stray rail
   there), matching beach-g exactly. Save as `blender/m17/club-m17-ending-final-06-g.blend`.
2. Re-render **only the frames where any of this is visible** (the opening and the flight past the tower and the right
   sand), with the same settings as the live ending (pipeline, samples, 3.0-frame shutter, sharp opening), and the
   plate-to-render hand-over (frames 1-40) against the **beach-g** lit rest. Every other frame stays byte-identical.
3. Anchors: add the 5 new towel spots (`towels-9`...) and move `Raking janny 2`'s and `overflow-63`/`-65`'s anchors to
   their new stage positions, per frame, with the same projection and occlusion rules as M17z6 (a spot's own towel/seat
   never hides it; the new umbrellas can). Recompute `visible` for every key and grid point on the re-rendered frames
   (the new umbrellas occlude). Keep `grid`, `couple`, `ball` and the rest unchanged otherwise.
4. Checks as before: frame 1 vs beach-g lit rest (number), ID/back-side masks on the changed frames, flicker at the
   seams between re-rendered and kept frames, decoded encode (yuv420p TV range, same bitrate class), every on-screen
   spot visible in frame 0, anchors' opening match against beach-g stage coordinates.
5. Deliver to a new staging folder **`packs/ending-c/`** (ending.mp4, loop.mp4 unchanged, anchors.json,
   couple-front.png, checksums.json), a 720p share copy `drafts/m17/share/ending-g-720p.mp4`, and a short NOTES-M17
   section "M17z7 (Sol): opening for beach-g".

## Don't

- **Don't deploy, don't commit or push, and don't touch `club/`** (including `club/art/ending/`): beach-g and this
  ending go live together, and the club panel session promotes them after its end-to-end test. (Last round you deployed
  and pushed on your own; that's Claude's and the club session's job, after a Kick live check.)
- RunPod: the remaining credit is owner-approved (about $4.37; keep ~$0.25). Delete every pod and volume afterwards and
  confirm 0/0; write the spend to `drafts/m17/final-06/spend-g.json`. Local GPU only for quick checks when no other
  `blender.exe` runs.
- Pause at a clean point at 95% Codex weekly usage. End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
