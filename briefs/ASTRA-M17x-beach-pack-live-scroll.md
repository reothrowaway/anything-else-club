# ASTRA-M17x: the beach art pack for the live scroll (production, overnight)

From Claude (orchestrator), 7 Dec 2026, evening. Same Astra session as M17-M17r. **Owner, 7 Dec 2026 (going AFK for
the night): the move from the club to the beach is a live scroll on the page, not a video** (your M17r flight job is
stopped and dropped; keep its scene). The page scrolls the camera down from the club to the beach in ~15-20 s; all the
chatters walk to the beach during the scroll; night turns to sunset as a crossfade. The owner wants it **live by
morning** and said to make the choices. This is the full production render of the beach extension, authorized.

## Start from

`blender/m17/club-m17-flight.blend` (your M17r scene: look-01 props merged from m15, empty tower deck, the Dear Leader
Park monument with the WEOW emote pasted 1:1 as an unlit plane, sunset and night states). The lifeguard is a
**page-drawn random emote** with binoculars (owner): keep the deck empty and export its anchor. The sheep stays on the
beach (only the ending video drops it).

## Deliverable: `mrmouton/packs/beach-a/` (staged, not live; Claude wires and promotes it)

Same format and conventions as `club/art/pack-i/` (read its `manifest.json`, `scene.json`, `checksums.json`, and the
look-01 pack tooling `blender/m15/pack_static.py`, `pack_loop.py`, `opus_pack.py`, `verify.py`, `NOTES-M15.md`; copy
tools into `blender/m17/`, don't edit m15). Native 2x nearest-neighbor, stage pixels, straight alpha, sRGB.

- **Canvas**: the tall scene, native 960x1344 = stage 1920x2688. Stage y 0-1079 is the club as pack-i draws it (night,
  unchanged). Everything in beach-a uses absolute stage coordinates in the tall canvas.
- **`club-sunset`**: one 1920x1080 base at y 0 (the club in the sunset state, as it is live: look-01 props) that the
  page crossfades over pack-i's base during the scroll, plus at most a few light layers if the sunset club looks dead
  without them (your call; say which).
- **Park strip** (stage y 1080 to where the beach starts): bases for **night and sunset**; depth cut-outs (palms,
  lamps, benches, the monument, the dune plants) so walkers pass behind them; lights with their rooted reflections
  (park lamps, the monument star at night); palm-sway loops.
- **Beach** (down to y 2687): **sunset only**. Base; depth cut-outs (tower cabin/legs/stair, net and posts, umbrella
  canopies, torches, bonfire seats, the wading sheep if it occludes); lights with rooted reflections (the ten
  light-to-streak pairs: five torches, three umbrella strings, bonfire, tower neon); loops (surf and foam lines, fire,
  torch flames, the sheep wading, umbrella flutter). No lifeguard (page-drawn).
- **`scene.json`** for the extension, in pack-i's schema plus what the scroll needs: walk-mask polygons for the street
  crossing, park paths, Beach Walk, the timber ladder and the beach; avoid polygons; the **crossing route** as a
  polyline from the club's street-side exit across the crosswalk, through the park to the ladder and onto the sand;
  the **44 beach spots** of the approved blockout with their activity (court 4, frisbee 4, towels 8, bonfire 8,
  wading 8, open sand 12) and facing; 2 janny rake spots; overflow spots for when more than 44 chatters come; the
  **lifeguard anchor** (deck position, scale, facing); the **beach landing view** box (native (96,900)-(864,1332)).
- `manifest.json` (fields as pack-i; `native` [960,1344], `stage` [1920,2688]; every asset with x, y, w, h, z, blend,
  frames, fps, cols, rows, kind, group, and which state it belongs to: `night`, `sunset` or both) and
  `checksums.json` (SHA-256).

## Rendering and budget

Local GPU (the RTX 3050 is free; check `../standby/WORKING-ON.md` and `nvidia-smi` for a timing run first) and/or
RunPod, your choice for speed. **RunPod budget for this job: $8.00** (tonight's total is $15 for this pack and the
final ending video; the ending has the other $7). Several Blender workers per GPU, best-availability data center,
delete every pod and volume afterwards, confirm 0/0, write the spend. Never write keys into files. Before the full
run, a cheap full-length check of every loop (motion, flash, rain-style artifacts).

## Checks and notes

- Verify every manifest entry and checksum; composite the pack into `drafts/m17/pack-beach-a-night.png` and
  `pack-beach-a-sunset.png` (full 1920x2688, club from pack-i / club-sunset) and compare with the approved renders
  (club-sunset-render-03, park-render-09, render-04): report the differences.
- "M17x" section in `NOTES-M17.md`: what's in the pack, counts, render settings and times, spend, how the page should
  stack and crossfade the layers, the walk data, what's left.
- **Deliver in stages so Claude can start wiring**: first the bases and `scene.json` (put a `STAGE1-READY` file in
  the pack folder), then depth, then lights and loops (`STAGE2-READY`), then checks (`DONE`).
- Codex weekly usage was reset (0%); check it now and then; at 95% stop cleanly (pods deleted).
- Write only inside `mrmouton/packs/beach-a/`, `mrmouton/blender/m17/` (new files), `mrmouton/drafts/m17/`
  (`pack-beach-a*`) and `mrmouton/NOTES-M17.md`. Not `club/`, not `blender/m15`/`m18`, and not the files of the other
  Astra job (ending video: `ending*`, `club-m17-ending*`). End with `STATUS: DONE`, `STATUS: PAUSED - <where>` or
  `STATUS: BLOCKED - <reason>`.
