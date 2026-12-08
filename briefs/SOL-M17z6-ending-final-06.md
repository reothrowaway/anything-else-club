# SOL-M17z6: the final stream ending from draft 06

For **GPT-6.2 Sol at xhigh effort** (owner, 8 Dec 2026). Same Codex session as M17z5 (you built the ten drafts). Write
only inside `mrmouton/`. The owner: **"This is really important. Make no mistakes."**

## What the owner decided (8 Dec 2026, ~04:45)

He picked **draft 06** (`godot/ending-d3/paths/d3-06.json`, "quick westward peel", 32.0 s). Now build the final video from
it. His words, lightly cleaned up from speech-to-text:

- "At first the graphics should be the same as the actual scene, because we don't want a weird transition. But after,
  around 14 seconds, when the camera is already looking at the ocean, that's something the scene never looks at, so we
  can have better graphics. Whatever is seen on screen after that is new stuff, so you can really change it."
- "The ocean texture is a little bit repetitive. Fix it while not changing it, so it doesn't look different from the
  actual scene."
- "On the final part, there are sprites that are supposed to be white foam from the waves, but they're not animated. They
  should be really calm waves."
- "Something cropped, or going through another texture, at the end, where the water and the beach meet. Check that."
- "The whole idea of this final step is to add more life: really calm, subtle, slow movement in the palms and the grass,
  effects like god rays on the sun (they're kind of baked in now). You have creative freedom."
- "What I always really like about these rendered transitions is motion blur. Go really heavy on that."
- "Remember: in the first few seconds you still see what the scene actually looks like. If you make changes there, they
  show all of a sudden when the transition starts, and it won't look good."
- "We never have anything on the left of the club, on that far side. At 4 to 5 seconds, left of the club, beyond the
  park, there's just blank space. Fill that with some basic low-poly buildings that could be there."
- RunPod: **"you can use whatever credit is left. I approve that."**

## Locked (do not change)

1. **The move is draft 06, exactly.** Port the per-frame camera (position, aim, roll, lens/ortho blend) from
   `d3-06.json` into a new Blender camera and action, frame for frame (constant/linear keys on every frame, or a driver
   that reads the JSON; no re-fitted curve). Check that the Blender camera matches the JSON on every frame (projected
   error under 0.5 stage px) before rendering anything. Length, timing, holds stay as in 06.
2. **Frame 1 is the live beach.** The page crossfades the live beach (pack `club/art/beach-b/`, sheep-free) into frame 1.
   Frame 1 must match the beach-b rest landing within the M17y standard (mean absolute RGB difference at 1920x1080 of
   about 3 levels or less against the nearest-enlarged lit rest; report the number). Use M17y's method (its notes in
   `NOTES-M17.md`, "M17y — Final stream ending", and `blender/m17/club-m17-ending-final.blend`): the club pixel pipeline,
   768x432 native, enlarged 2.5x nearest-neighbour to 1920x1080, beach-b pigments, the registered landing camera.
3. **The continuity zone.** Everything that is on screen before the camera leaves the live scene (the owner says ~14 s;
   measure the exact time from frames: the first frame from which nothing the live beach page shows is on screen) keeps
   the live scene's look: same pixel pipeline, same pigments and lighting, same props in the same places. Additions in
   that zone are allowed only where the owner asked for them (the buildings left of the club, the subtler ocean
   repetition) and must not change what was already there. Anything that moves (palms, grass, water) starts at frame 1
   from exactly the live pose and ramps in gently over seconds; nothing pops.
4. **The scene** is the v62c scene with the props at their live positions (`blender/m17/club-m17-ending-v62c-draft.blend`;
   not the v62b scene, which has the bonfire and torch 4 moved). Apply in Blender the same scenery fixes your Godot
   export made (cove cut and footing finished with the neighbouring sand, the mirrored western strand's winding and
   pigment, the park perimeter closed, the sea continued under the survey edge) so no back side, gap or grey ground
   shows anywhere. Keep the automated ID/back-side check on every frame of the final render (zero flagged pixels).

## Free, after the continuity zone (and the owner's list)

- **Ocean**: break up the visible tiling (larger-scale variation, a second offset/rotated layer, gentle slow motion of
  the water pattern) while keeping its colour, value and character, so the water at frame 1 looks the same as the live
  beach's.
- **Calm animated waves at the end**: the foam lines at the shore become slow, calm swash: thin foam edges that run up
  the sand and slide back, a few seconds per cycle, a soft wet band behind them. Nothing static that should move.
- **The clipped spot** where water and beach meet in the final part: find it (render the end frames, look at the mesh
  intersections and the foam cards) and fix it so nothing cuts through anything.
- **Life**: slow, subtle palm and grass/sea-oat sway (wind from one side, no jitter), maybe a few distant birds or a slow
  cloud drift, a gentle shimmer on the sun's glitter path, real god rays from the sun (animated slowly, consistent with
  the baked sky; make sure they don't pop in: the sun enters ~19 s, after the continuity zone).
- **Heavy motion blur** on the moving part (Cycles motion blur, shutter around a full frame or more; test what reads
  well through the pixel pipeline, and say what you chose). No blur on the still opening and the held end.
- **Buildings left of the club**: the blank space beyond the park, left of the club, seen at ~4-5 s. Research first:
  a Google Images search of the owner's words ("low poly buildings Miami Beach", plus real references of what stands
  inland of a Miami beach club: Art Deco / MiMo low-rise hotels and apartments, palms between them). Make one ImageGen
  concept from the camera's 4-5 s view, then build simple low-poly buildings in the club's style and sunset light
  (pastel, a few lit windows, no text or real brand names), only where the blank space is. They must be part of the
  scene in every frame they're in view (no pop-in) and must not cover the club.

## Order of work (with one stop for review)

1. Research (links in the notes), the ImageGen concept for the buildings, the camera port and its check, the scenery
   fixes and the new life/effects in the production scene.
2. **Stills checkpoint, then STOP**: render final-look stills (full pipeline, motion blur on) at frames for 0.0, 4.5, 9,
   14, 19, 24 and 31 s, plus frame 1 against the live beach-b landing (number and a side-by-side), into
   `drafts/m17/final-06/stills/`, and the buildings concept next to its render. Then end your turn with
   `STATUS: PAUSED - stills ready`. Claude and an independent reviewer look before the full render.
3. After Claude says go: a cheap full-length preview (low samples) with the automated motion, flash, black-frame and
   ID/back-side checks, then the full final render.
4. **Anchors**: `anchors.json` for the page overlay exactly as M17y made it (same 143 keys per frame: the 44 named beach
   spots, 96 overflow, 2 jannies, the lifeguard; feet in 1920x1080 video pixels, scale, visibility with occlusion;
   one record per video frame; opening positions matching the pack's stage coordinates).

## RunPod

Owner-approved: up to **the whole remaining RunPod credit**. Check the balance first and keep about $0.25 unspent. Use it
for the stills and the renders (several Blender workers per GPU, aim for ~100% GPU, pick the data center with the best
availability). The key comes from the environment as before; never write it into a file. Delete every pod and volume
afterwards and confirm 0 pods and 0 volumes; write the spend to `drafts/m17/final-06/spend.json`. The local GPU is
shared with another Sol job (M19/M20): only quick checks there, and only when no other `blender.exe` runs.

## Deliver

- Staged pack `packs/ending-b/`: `ending.mp4` (1920x1080, 30 fps, H.264 faststart), `anchors.json`, a SHA-256 manifest.
  Don't touch `packs/ending-a/` or `club/` (Claude promotes it; another Claude session is editing `club/beach.js` and
  `club/index*.html`).
- `drafts/m17/share/ending-final-06-720p.mp4`, the stills, the QA JSONs in `drafts/m17/final-06/`.
- `blender/m17/club-m17-ending-final-06.blend` and scripts `blender/m17/ending_final06_*.py`.
- A section "M17z6 (Sol): final ending from draft 06" at the end of `NOTES-M17.md`: what changed after the continuity
  zone, the exact zone end time, frame-1 difference, motion blur setting, the checks, spend, what is still rough.
- Pause at a clean point if Codex weekly usage reaches 95%. Stop only your own processes, by exact PID. End with
  `STATUS: DONE`, `STATUS: PAUSED - <where>` or `STATUS: BLOCKED - <reason>`.

## Review of the stills checkpoint (Claude + an independent Opus reviewer, 8 Dec 2026 ~05:35): fix, then stills again

Both reviews agree: **not ready for the full render.** Fix all of these, then render the same stills again (plus the extra
ones below) and stop again with `STATUS: PAUSED - stills 2 ready`.

1. **Speckle / grain (worst).** 04p5, 06p0, 09p0 have salt-and-pepper speckle on the park, foliage, club, the new
   buildings, the distant palms and the shadows on the sand; 14p0 and 19p0 have a dark speckled band at the horizon of
   the water with a hard edge where the speckle starts. It is render noise pushed through the palette, so it will crawl
   frame to frame. The live beach never shows it, so in the continuity zone it breaks the owner's first rule. Render it
   clean (enough samples and/or denoising before the palette step; a stable, screen-fixed or no dither), so the pixel
   clusters read like the live art. The club sign must be readable at 6 s.
2. **Palms at 9 s look like broccoli / lollipop blobs** (crowns made of speckle). They must read as palms (fronds).
3. **Seam line on the water**: a dark wavering line across the full width at 14 s (y ~555-610) and 19 s (y ~650-690),
   probably where the sea was continued past the survey edge. Remove it.
4. **The clipped spot is still there**: a hard flat magenta slab where water meets sand at 24 s (x ~1340-1620, y ~700-810)
   and 31 s (x ~1210-1430, y ~675-755). Fix it properly.
5. **No visible foam at the end.** At 31 s there is only a faint lilac line. The owner asked for calm animated waves:
   visible white foam edges that run up the sand and slide back (the draft had clear foam). Show it in the stills.
6. **The plate-to-render hand-over.** The direct Cycles opening is 5.18 levels off the live plate (bigger warm pools under
   the umbrellas and the fire, darker and noisier water). Make the Cycles render itself match the plate (lighting, glow
   pool size, water), then hand over gradually; show frames 1, 10, 20, 30, 40, 50, 60 side by side
   (`stills/handover-strip.png`) with each frame's difference to the plate.
7. **Motion blur heavier.** The owner said "go really heavy". 1.35 frames barely differs. Use about 2-3 frames during
   the move (show 2.0 and 3.0 at 9 s and 19 s in `shutter-comparison-2.png` and pick), still sharp at the opening and on
   the held end: the glitter path at 31 s looks smeared although the shot is held; make the hold sharp (the glitter may
   shimmer, but not blur).
8. **Buildings**: at 6 s they read as one plain beige box under speckle. Make them read as 2-3 distinct pastel
   buildings (rounded Art Deco corner, MiMo eaves, a few lit windows) once the speckle is gone.
9. Minor: single white pixels in the sky at 24 s and 31 s (around x 1050-1085, y 15-25); the thin dark line across the
   sand at 9 s (x ~1450-1900, y ~740-840, a torch shadow?) reads like a crack, soften or explain it.

Stills 2: the same times (0, 4.5, 6, 9, 14, 19, 24, 31 s) plus 27 s and 29 s (foam cycle), the hand-over strip, and the
shutter comparison. Keep RunPod spend in the same budget and clean up as before.

## Review of stills 2 (8 Dec 2026 ~06:15): one must-fix, then go for the full render

Speckle, palms, water seam, shore slab, foam, hand-over, buildings and small marks: all fixed (both reviews).

1. **Must fix: the lawn and foliage behind the beach turned grey.** Mean colour of the same areas, stills 1 -> stills 2:
   4.5 s top right (x 1000-1920, y 0-180) (105,98,93) -> (128,123,109); 6 s right of the club (x 1050-1920, y 140-300)
   (72,65,76) -> (117,110,106); 9 s band behind the brush (x 0-1500, y 360-450) (100,85,82) -> (136,122,105). It reads as
   concrete or fog; the draft and the live scene have green turf and dense foliage there. Probably the denoise/edge
   filtering. Restore the turf and foliage pigments (match the live beach-b / club pigments in the opening) without
   bringing the speckle back. Re-render 4.5, 6 and 9 s and check the colours against the live pack before going on.
2. **Shutter 3.0 frames** during the move (the owner asked for really heavy; it costs nothing visible elsewhere). Holds
   sharp; confirm in the preview that the sun path at 31 s is sharp/shimmering, not smeared.
3. Optional: tone the end foam a touch off-white so it isn't the brightest thing in the frame, and keep a thin water
   sheet behind it so it doesn't read as a ribbon on dry sand.
4. Watch in the preview: the flat cream sand tip at 19 s (right edge, y ~790-830) and the 1-px water-edge line at 31 s
   for flicker.

**Then go on without another stop**: the cheap full-length preview with the automated motion, flash, black-frame,
ID/back-side and flicker checks; if they pass, the full final render, the anchors, the staged `packs/ending-b/`, the
720p share copy, notes, spend and cleanup, as in "Deliver". If a check fails, fix it and say what it was.
