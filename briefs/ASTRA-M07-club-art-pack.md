# ASTRA-M07: the club's art pack (from render-03 at 960x540)

From Claude (orchestrator), 6 Dec 2026. Same session as M06/M06b/M06c. **Write only inside `mrmouton/`.** Re-read
`mrmouton/AGENTS.md` (new line: "Pixel size 960x540").

## Decision

**Owner, 6 Dec 2026: 960x540** (2x blocks). Render-03 (`drafts/m06/render-03-960.png`) is the accepted look. Don't
restyle anything: this job turns the scene you built into a pack the page can composite and animate, the way the
DinkDonk lobby uses `../standby/roxy3d/out10t/` (read `../standby/docs/art-pipeline.md` "Pack format" for the idea;
the club's contract below is its own, simpler one). Owner's goal stays: "really alive and dynamic", every moving
part from `club/PLAN.md` "Animation" and your `blender/ANIMATION.md`.

## Rules for the whole pack

- Everything renders from the saved club camera at **960x540 native**, same samples and look as render-03. Files are
  native pixels; the page scales them by exactly 2 with nearest-neighbor (`image-rendering: pixelated`), so no @2x
  copies are needed. Coordinates in JSON are **1920x1080 stage pixels** (native x 2), like the page's survey today.
- **Lossless only**: PNG (straight alpha) and PNG sprite sheets. No WebM/MP4: chroma subsampling smears 1-pixel
  pixel art. Crop every piece to its bounding box (stage `x, y, w, h` in the manifest).
- Light masks are **additive** (RGB on black, the positive difference "lit minus dark" with spill and glow, drawn
  `plus-lighter`). Moving geometry is **straight-alpha RGBA** with its static surroundings as holdouts.
- **Base + all masks at their rest levels must rebuild render-03-960 native** (max channel error ≤ 2/255 per pixel;
  report the actual numbers). The base is the scene with every mask's fixture dark and every moving piece removed
  where it has its own layer.
- Motion cadence: ambient loops (wind, water, clouds, flames, bubbles, steam) at **12 fps** (pixel-art cadence, half
  the frames; an 8 s wind loop = 96 frames). Beat-tied pieces (speaker cones, platters) as short cycles the page
  retimes to its BPM (page runs 118 BPM today). Doors: 6 frames closed -> open at 12 fps, the page plays them back to
  close. Every loop's last frame must flow into its first (check the seam).
- Pack folder: **`club/art/m07/`** (staging; Claude promotes after checking). `manifest.json` lists every file with
  kind (`base`, `depth`, `light`, `loop`, `door`, `screen`), stage rect, z (see depth), blend, frame count, fps,
  sheet columns/rows, the controls it came from, and a rest level. `checksums.json` = SHA-256 of every file.
  Write files once; never re-save them by hand afterwards.
- Size budget: aim under **40 MB** for the whole pack and under **400 MB decoded** (w x h x 4 x frames summed);
  report both. If a loop blows it, shorten or crop it and say so.

## Part A: do this now (end with a STATUS line after it)

1. **Base** `base.png` (all lights at the dark level, movers removed) and `lit.png` (= render-03-960 native, the
   fallback still).
2. **Depth pieces** for walkers: everything a person standing on the floor can walk behind (bar front and stools,
   railings and posts, planters and palms, DJ booth front, jukebox, sofas and lounge tables, truss towers, lamp posts,
   door jambs, the front rail). Each piece a cropped RGBA image cut by object masks (no hand-drawn polygons) with
   `base_y` = the stage y of its foot line where it meets the floor, so the page sorts walkers against it. Replace
   the M04 polygon cut-outs (`club/data/scene-04.json` `occluders`, 110 pieces): same idea, from the render. A piece
   is one prop or one row of a prop, not a whole room slice.
3. **Light masks** (single additive PNGs, the page pulses them on the beat): all 14 sign circuits, every neon circuit
   listed in `ANIMATION.md`, 48 dance tiles, 6 truss heads and their floor pools, mixer LEDs, jukebox tubes, band,
   crown and selector, bar shelves and glass glints, lounge beacons and candle glow, 20 lanterns with spill, the 38
   window banks, aircraft beacons, stars, moon. Group names in the manifest so the page can address `sign.03`,
   `tile.r4c7`, `lantern.12`, `windows.hotel.08`.
4. **Doors**: the three doorways' leaves (`Door.{1-3}.{L,R}`), 6-frame opening sheets with the jambs as holdouts,
   plus each doorway's stage position and the floor point where a walker crosses it.
5. **Scene data** `club/art/m07/scene.json` in the page's existing schema (`walk`, `avoid`, `person`, `spots` with
   `kind`, `dancefloor` corners and 8x6 `grid`, `screen.corners`, `sign.box`, `lights`, `entries`), measured from the
   Blender scene through the camera, plus new keys `doors` (from 4) and `occluders` replaced by the depth pieces from 2
   (`file`, `x`, `y`, `w`, `h`, `base_y`). Keep the spot names and kinds of scene-04 where the place is the same
   (dance spots on the tiles, bar, jukebox, DJ, lounges, rail, sidewalk); add stool and sofa seat points (`kind:
   "seat"`) and rail lean points (`kind: "lean"`). Walk area = the real floor, including the sidewalk; never through a
   prop.
6. **Check sheet** `drafts/m07/check-a.jpg`: the lit rebuild next to render-03-960 with a difference map, the depth
   pieces outlined and labeled with their `base_y` lines, the walk/avoid polygons, spots and doors drawn over the base,
   and three test figures (person height from `person`) standing behind the bar, the rail and a palm to show they're
   hidden correctly.

Then write `NOTES-M07.md` (what's in the pack, rebuild error, sizes, anything left out and why) and a PROGRESS.md entry,
and end with `STATUS: DONE (part A)` or `STATUS: BLOCKED - <reason>`. Claude wires part A into the page while you do
part B.

## Part B: next run (Claude will resume this session with "do part B")

Motion loops, each a cropped RGBA sheet at 12 fps unless noted, on the shared wind clock where the wind touches it:
palms (club, street, background and the window vista palms; near silhouettes on their own front piece), awnings,
flags and valances, loose leaves, DJ platters and speaker cones, jukebox bubbles and record, truss spot sweeps (head
sprites + additive beams/pools), table flames, bay shimmer and boat lights, clouds over the moon, searchlight sweep,
wet-road shimmer and window reflections, drain steam, floor haze, moths, rain shower and puddle ripples (rest = off),
and the two car lanes (an empty lane path plus a first vehicle set: car, taxi with a drop-off hold, police car with
a light bar, scooter, each both directions with headlight and taillight light pieces). Plus `drafts/m07/check-b.jpg`
(contact sheets of every loop with seam frames side by side) and a short silent preview
`drafts/m07/preview-b.mp4` of the composite at 1920x1080 (preview only; not part of the pack).

## Before you start

`../standby/WORKING-ON.md` and `nvidia-smi` for another `blender.exe` (another session's Astra job is on RunPod; the
local GPU should be free). Check the Codex weekly usage between steps; at 95% used, stop at a clean point. No RunPod.
