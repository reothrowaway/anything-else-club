# SOL-M21: palm-18 off the road, onto the sidewalk (pack-k, beach-e)

From Claude (orchestrator), 8 Dec 2026. Same Codex session as M19/M20 (GPT-6.2 Sol, high effort). Read `NOTES-M20.md`
(how pack-j and beach-d were made) and `club/art/pack-j/manifest.json`, `scene.json`.

**Owner, 8 Dec 2026** (screenshot of the palm in the big planter in front of the west front railing, lamp 03 to its
left): "this palm tree at the bottom of the road is kind of in the actual road instead of being on the sidewalk. That
should get fixed." It is `palm-18` (motion loop `loop.palm-18`, stage box about 616,854 142x124; walk-behind piece
"Palm and planter in west front rail"): its planter's foot sits over the curb, on the road.

## What to make

1. Move palm-18 and its planter in the scene (the M20 `.blend`) so the whole planter stands on the sidewalk, clear of
   the curb by a few pixels, in line with the other sidewalk planters' spacing; keep it out of the gates, the lamp and
   the front tables' aisles (>= 40 stage px), and keep it a tree in a planter as it is (same model, same look).
2. **`packs/pack-k/`** = `club/art/pack-j/` (read-only source) with every layer that overlaps the old or new spot
   re-rendered as region renders from the room camera and lighting (base, lit plates, rest patches, reflections,
   rain, lights, its sway loop `loop.palm-18` + `.under` at the new place with the same 96-frame lean, its walk-behind
   pieces), `scene.json` updated (the planter's footprint in `avoid`, the walk mask if any); every other file
   byte-identical to pack-j; checksums, `STAGE-READY`.
3. **`packs/beach-e/`** = `club/art/beach-d/` with `club-sunset.png` re-rendered the same way; everything else
   byte-identical; checksums, `STAGE-READY`.
4. Images in `drafts/m21/`: `1-today.png` (pack-j composed, crop around palm-18 and the curb), `3-pack.png` (pack-k,
   same crop), `3-pack-sunset.png`, `compare.jpg`. (No ImageGen step: it's the same approved tree, moved.)

## Rules

Local GPU only (check `nvidia-smi` and `../standby/WORKING-ON.md` for another `blender.exe` first and wait while one
runs); no RunPod. Don't touch `club/` or other jobs' folders. Write only in `packs/pack-k/`, `packs/beach-e/`,
`blender/m21/`, `drafts/m21/`, `NOTES-M21.md`, your `PROGRESS.md` entry. Byte-exact: never re-save unchanged files.
Check Codex weekly usage at the start; pause at 95%. End with a STATUS line.
