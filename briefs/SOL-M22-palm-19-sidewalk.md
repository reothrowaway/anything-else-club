# SOL-M22: palm-19 off the curb, onto the sidewalk (pack-l, beach-f)

From Claude (orchestrator), 8 Dec 2026. Same Codex session as M19-M21 (GPT-6.2 Sol, high effort). Read `NOTES-M21.md`
(you did the same for palm-18: pack-k, beach-e) and `club/art/pack-k/manifest.json`, `scene.json`.

**Owner, 8 Dec 2026** (screenshot: the palm in front of the front railing just right of front table 3, a lamp to its
left): "this palm tree" stands on the road edge. It is `palm-19` (motion loop `loop.palm-19`, stage box about
1282,746 136x116): its trunk base and dark contact patch sit on the curb/road, not on the sidewalk, and it has no
planter.

## What to make

1. In the M21 `.blend` (`blender/m21/club-m21-palm-18.blend`, which has the tables and the moved palm-18), move
   palm-19 so its whole base stands on the sidewalk, clear of the curb by a few pixels, with the same kind of planter
   as palm-18's so it reads as a planted sidewalk palm; keep the lamps, gates and the front tables' aisles clear
   (>= 40 stage px) and leave the sidewalk walkable past it. Check **palm-20** (further right, same row) the same way:
   if its base touches the curb or road too, move it the same way; if not, leave it and say so.
2. **`packs/pack-l/`** = `club/art/pack-k/` with every overlapping layer re-rendered as region renders (base, lit,
   rest, reflections, rain, lights, the palm's sway loop and `.under`, walk-behind pieces re-cut from the final lit
   plate, including any rail or planter pieces the move touches), `scene.json` updated (planter footprint in `avoid`);
   every other file byte-identical to pack-k; checksums, `STAGE-READY`.
3. **`packs/beach-f/`** = `club/art/beach-e/` with `club-sunset.png` re-rendered the same way; everything else
   byte-identical; checksums, `STAGE-READY`.
4. `drafts/m22/`: `1-today.png` (pack-k composed, crop around palm-19/20 and the curb), `3-pack.png`,
   `3-pack-sunset.png`, `compare.jpg`.

The M21 review caught three things the first time; check them yourself before you stop: no static fronds baked into
rail or other walk-behind pieces, no lamp or light changed outside the move, every re-cut walk-behind piece matches
the cleaned lit plate pixel for pixel, no specks.

## Rules

Local GPU only (check `nvidia-smi` and `../standby/WORKING-ON.md` for another `blender.exe`; the club-look session's
Sol M17z6 may be rendering: wait while one runs); no RunPod. Write only in `packs/pack-l/`, `packs/beach-f/`,
`blender/m22/`, `drafts/m22/`, `NOTES-M22.md`, your `PROGRESS.md` entry. Byte-exact: never re-save unchanged files.
Check Codex weekly usage at the start; pause at 95%. End with a STATUS line.
