# M07 club art pack · Part A · 6 Dec 2026

The staged pack reconstructs the owner's accepted 960 × 540 frame with **zero differing pixels**. The maximum absolute error is **0/255 in red, green and blue** across 1,555,200 channel comparisons. The check starts with `base.png`, composites the resting geometry and doors, then adds the individual light PNGs. The fallback `lit.png` is a byte-for-byte copy of the accepted native PNG. [Check sheet](drafts/m07/check-a.jpg) · [Manifest](club/art/m07/manifest.json) · [Scene data](club/art/m07/scene.json) · [Verification results](logs/m07/verification-a.json)

## Contents and sizes

| Asset | Count | Use |
|---|---:|---|
| Clean base and lit fallback | 2 | Native RGB frames. The clean plate has the controlled fixtures dark and the moving geometry removed. Architectural color and ambient illumination supply the room's dark appearance. |
| Walker holdouts | 164 | Cropped straight-alpha props and rows. These include the counter, individual stools and tables, doors' fixed frames, truss lattices, palms and planters, street lamps, rails, posts and west-wall bays. |
| Resting geometry | 130 | Cropped straight-alpha rest poses for visible moving parts, including background and window palms. These restore the idle scene over the clean plate while Part B is pending. |
| Additive light PNGs | 215 | 209 Blender controls. Each of the six truss controls has a head image and a second image containing its shaft, floor pool and spill. |
| Door sheets | 6 | One strip per hinged leaf, six poses at 12 fps from closed to 82° open. |
| Screen matte | 1 | Cropped display surface with an alpha mask for content mapped to the four projected screen corners. |

The pack totals **2,449,377 bytes on disk (2.45 MB)**, including JSON. All 518 images together use **13,642,332 bytes decoded (13.64 MB)** at four bytes per native pixel, counting every door frame and the fallback. The full-pack targets are 40 MB on disk and 400 MB decoded. SHA-256 verification covered the 518 PNGs, the manifest and the scene data. The checksum index excludes its own digest. [Checksums](club/art/m07/checksums.json) · [Size and calibration measurements](logs/m07/pack-metrics.json)

## Drawing the pack

1. Compose on a 960 × 540 sRGB surface. All manifest rectangles, foot lines, doorway coordinates and seat anchors use 1920 × 1080 **stage pixels**. Divide those coordinates by two for the native surface. Draw `base`, followed by `role: moving-rest` entries in increasing `z`, then the six door leaves at their selected frames. The manifest supplies sheet columns and rows. A resting leaf uses frame zero.
2. Draw the RGB light PNGs with `plus-lighter` at their manifest rest levels. For example, `sign.03` controls the third glyph, `tile.r4c7` controls one tile, `lantern.12` includes local spill, and `windows.hotel.08` controls a window bank. For one truss cue, apply the same level to both images in its `spot.1.1`-style group. Use the complete `id` to address an individual image. Each asset lists its source object names.
3. Draw walkers at their stage foot coordinates. Restore a prop in front of a walker wherever `walker.y < base_y`. At rest, the supplied depth PNG provides the visible RGB and alpha. With animated lights, sample the **current composed background** through the PNG's alpha. This preserves current letter, lantern and tile levels in the overlapping pixels. Use the current leaf frame's alpha and its doorway threshold for a walker crossing a door. The static jamb remains a separate holdout. The fallback is an alternative full frame. Present the finished surface at exactly 2× with image smoothing disabled.

The light captures switched on one actual control at a time with the rest of the scene present. Its positive RGB increment includes the visible glass, linked practical lights and compositor glow. Shared bloom and clipped colors were apportioned by measured per-channel contribution, with cumulative integer rounding. In 1,074 pixels the rendered dark state exceeded the accepted lit state in at least one channel, by at most six codes. The dark layers cap those channels at the lit value so the page can reconstruct them using positive-only addition. Small dispersed render tails outside the measured footprints were at most two codes per channel. Two window banks have 1 × 1 black masks. `windows.hotel.11` is fully occluded, and `windows.bay.20` projects beyond the right edge. Both had zero visible mesh samples and zero measured light contribution from the accepted camera.

## Geometry, routes and doors

The holdout exporter projects evaluated Blender triangles through the saved orthographic camera, resolves visibility at four samples per native pixel, and takes the displayed color from the accepted render. Long rails, the curved counter and the stepped west wall are divided along their own geometry so a walker can change sides partway along a prop. The depth index on the check sheet gives each piece's stage foot line. The three before-and-after figure tests used the page's person-height curve and covered 270 figure pixels at the counter, 617 at the rail and 433 at the sidewalk palm. Each figure also retained visible pixels.

The scene retains all 18 named hangout spots and all five entries. It adds 17 stool, booth and chair seat points and five rail lean points. A seat or lean spot's `x,y` is its walkable approach, and `anchor` is its seated or leaning position. The floor, sidewalk edges, platform rim, prop contacts, 48 tile tops, screen and door hinges come from the projected scene. Person scaling retains the M04 page calibration. All 40 spots and five entries passed the page's polygon test and the connectivity checks at 1-, 4- and 8-stage-pixel sampling. Blocking the modeled bar stairs disconnected the two bar destinations at all three spacings.

| Door | Stage crossing | Sheets |
|---|---:|---|
| West, beside the DJ | 285, 563 | `door.1.l`, `door.1.r` |
| Middle, below the shell | 815, 467 | `door.2.l`, `door.2.r` |
| East, beside the bar | 952, 431 | `door.3.l`, `door.3.r` |

Each sheet was captured against the modeled jamb and static surrounds. All six frames in each strip are distinct. Either chat source can trigger the same door. Play frames 0 through 5 to open, hold 5 during the crossing, and play them backward to close.

## Build and handoff

The local Blender capture uses the unmodified M06c blend, frame 1, its saved Eevee samples and compositor, and the accepted 960 × 540 dimensions. With the shared GPU checked, run the Blender capture, rasterize the exported meshes with Node, then assemble and verify with Python, NumPy and Pillow. Intermediate captures are in `logs/m07/capture/`. The validation script reads the staged PNGs from disk and produces the check sheet. [Capture](blender/render_m07_a.py) · [Object-mask rasterizer](blender/m07_raster.mjs) · [Pack assembly](blender/pack_m07_a.py) · [Independent file and compositing checks](blender/check_m07_a.py)

Part B covers the ambient and beat animations, moving vehicles, motion check sheet and preview. Their visible idle appearances are present here. The staging folder is ready for Claude's page integration and review.

## Part B handoff · 6 Dec 2026

The staging pack now contains Parts A and B. Rebuilding the idle scene from the base, geometry, door leaves and lights, then applying the enabled motion layers at frame zero, gives **zero differing pixels** across the 960 × 540 image. The maximum absolute error is 0 for red, green and blue. The 518 approved Part A PNGs and the route and depth data retain their original SHA-256 values. [Manifest](club/art/m07/manifest.json) · [Checksum index](club/art/m07/checksums.json)

| Motion | Timing and controls |
|---|---|
| Wind | 96 ticks (8 seconds) for 42 exterior and interior palm crowns, 12 window-vista crowns, awnings, flags, valances and loose leaves. The four near palm silhouettes have individual foreground sheets. Use a single 12 Hz clock across all wind controls. |
| Bay, windows, road and sky | 48 ticks for bay shimmer, boat lights, wet asphalt and window reflections. The three cloud pieces cross the sky on the 96-tick wind cycle. The searchlight sweeps over 72 ticks. Wet-road and rain crops each occupy eight strips to keep the sheet bounds small. |
| Music and practicals | Two platters and two speaker cones use a 24-tick, four-beat cycle at the reference tempo of 120 BPM. Scale elapsed ticks by page BPM / 120. The jukebox has six bubble loops and a separately cued spinning record on 36-tick cycles. Four table flames take 72 ticks and moths take 36. |
| Truss cues | Each of the six fixtures has a 48-tick moving head, an undercolor sheet and an additive sheet carrying the shaft, spill and floor pool. Each set lists the three Part A inputs it replaces while cued. |
| Weather | Drain steam and floor haze take 48 ticks. The staggered rain and three puddle ripples take 24. All start at level zero so the page can cue and fade a shower independently of the wind. |
| Traffic | The two empty stage paths run in opposite directions. Each has its own camera render of the car, taxi, police cruiser and scooter, with four rolling poses and independent additive headlight and taillight assets. The cruiser adds separate red and blue light-bar channels. A taxi slows near 52% of the path, holds position for 30 ticks (2.5 seconds) while its door opens and closes, then pulls away. |

### Compositing

1. Keep the approved idle rebuild as a color reference. Read a motion frame using the manifest's native sheet grid and its stage rectangle divided by two. The `underlay` behind a moving piece reveals the scene where its idle pose used to be. Within the actor's rectangle, draw its underlay, any `.shade` sheet, then its current pose over the idle reference. Add the signed RGB difference between this patch and the idle reference to the current room, times the actor's level. This preserves separately driven light levels at overlapping pixels. The assets themselves use straight-alpha RGBA or positive RGB on black as declared by `blend`.
2. For an active truss sweep, omit its `replaces` entries from the idle composition. Draw the new head and undercolor before adding the light sheet. Cue the static and swept states with a crossfade if a transition is wanted.
3. Position the vehicle and its lamps together by subtracting the lane's `anchor` from its current stage foot point. Use the door sheet during the taxi hold. Sort on foot y and apply the Part A depth pieces. Where a palm has a matching animated holdout, subtract its idle fronds and restore its current fronds from the composed room. Keeping the same wind tick at this step lets a scooter pass behind a moving crown.

The reference implementation includes a 24-second cue sequence with traffic in both directions. Its 1920 × 1080 preview uses nearest-neighbor enlargement and contains 288 decoded frames at 12 fps with no audio stream. The contact sheet is 2262 × 6170 and places the last and first frames side by side for each loop. [Reference compositor](blender/m07_motion_player.py) · [Silent preview](drafts/m07/preview-b.mp4) · [Motion contact sheet](drafts/m07/check-b.jpg)

### Size, visibility and verification

Part B adds **303 PNGs** consisting of 132 motion assets, 122 clean underlays, one additional shade sheet, 18 truss sheets and 30 vehicle assets. The combined staging pack contains **821 PNGs**, **11,435,648 bytes on disk** including its JSON files and **117,028,160 bytes decoded** counting four bytes per native pixel for every sheet cell. The checksum index covers all 821 PNGs plus the manifest and scene data.

Two window palms (`loop.palm-vista-1-3` and `loop.palm-vista-2-1`) are fully behind the bar canopy. One bay shimmer (`loop.bay-shimmer-20`) is beyond the right edge of the camera. The manifest keeps their timing and control names with transparent 1 × 1 native frames. All other animated sheets have measurable motion. Each of the 11 ambient, music and weather passes, six truss sweeps and eight vehicle wheel cycles returned exactly to its starting render at the extra endpoint. The report also records the last-to-first step for every multi-frame sheet. [Verification measurements](logs/m07/verification-b.json) · [Capture](blender/render_m07_b.py) · [Weather](blender/m07_weather.py) · [Vehicles](blender/m07_traffic.py) · [PNG assembly](blender/pack_m07_b.py) · [Pack and media checks](blender/check_m07_b.py)

## M07c · Ocean Drive T-junction · 6 Dec 2026

The comparison uses the owner's exact corner crop, the revised ImageGen concept, and the same 480 × 210 native-pixel region of the new Blender render. The paint sits on the asphalt beneath the wet reflections. The foreground palm hides part of the side-street stop bar, and the Ocean Drive crossing continues below the camera frame to the opposite promenade's curb alignment. [Three-panel comparison](drafts/m07/street-compare.jpg) · [Full native render](club/art/m07/lit.png) · [Built-in ImageGen prompts](logs/m07c/imagegen-prompts.json)

The local references show how the hotel-side sidewalk, Ocean Drive and the park-side curb relate at street level. The 10th Street photographs document the same northbound view in daylight and after dark. The curbside panorama and the 12th Street Google Street View image provide additional views of the frontage and side-street crossing. The model uses the club's established two-way layout. [10th Street by day](https://commons.wikimedia.org/wiki/File:Ocean_Drive_NB_past_10th_Street_Miami_Beach.jpeg) · [10th Street at night](https://commons.wikimedia.org/wiki/File:Ocean_Drive_NB_past_10th_Street_Miami_Beach_at_night.jpeg) · [Ocean Drive curbside panorama](https://www.fullscreen360.com/south-beach-miami) · [12th Street, archived Street View image](https://www.cltampa.com/wp-content/uploads/2025/09/Miami-Beach-rainbow-crosswalk-Google-Maps.png)

Double yellow separates opposing traffic on both approaches. Ocean Drive's pair breaks across the mouth and resumes beyond the crossing. The side-street pair ends at a white stop bar spanning the incoming lane. Drivers stop 1.375 m (4.51 ft) before the nearest crosswalk line. Each 2.45 m-wide ladder is square to its own traffic in the Blender ground plane, with two white transverse lines and white bars parallel to approaching vehicles. The side-street ladder has eight bars and Ocean Drive has sixteen. The layout leaves the turning area clear and omits optional edge and parking paint. [FHWA centerline guidance](https://mutcd.fhwa.dot.gov/htm/2009r1r2r3/part3/part3b.htm) · [MUTCD 11th edition, stop-line placement](https://mutcd.fhwa.dot.gov/pdfs/11th_Edition/mutcd11thedition.pdf#page=613) · [MUTCD 11th edition, ladder crosswalks](https://mutcd.fhwa.dot.gov/pdfs/11th_Edition/part3.pdf#page=56)

Lane 1 still travels toward screen right and lane 2 toward screen left. Their center paths now occupy the driver's right of the double yellow. Read the updated anchors with the vehicle sheets. The saved camera projection of all 809 existing mesh objects other than the old asphalt-and-paint mesh was bit-identical, including curb faces, lamp fixtures, reflection streaks and palms. [Blender source](blender/build_club.py) · [Geometry and staging checks](blender/check_m07c_street.py)

The **M07c staging pack** contains 821 PNGs, takes **11,462,995 bytes on disk** and uses **119,740,140 bytes decoded**. Of the 823 indexed files, 316 changed and 507 retained their previous SHA-256 values. Verification read back all 823 digests and rebuilt the scene from the staged base, geometry, doors, lights and idle motion layers. **All 518,400 pixels match the new Blender render, with maximum RGB error [0, 0, 0].** All 45 route destinations still passed at each of the three sampling resolutions. [Manifest](club/art/m07/manifest.json) · [Checksum index](club/art/m07/checksums.json) · [Part A and route checks](logs/m07c/verification-a.json)

Outside a three-native-pixel margin around the old and new projected paint, 220 pixels differ from the original render by one code value and all others match. At the 5,808 pixels where the paint edit changed a channel by more than 20 codes, the isolated wind, water, rain, ripple, steam/haze and moth composites were each compared with full Blender renders at ticks 5 and 17. Across the twelve samples, the largest channel difference was one code. The revised road-colored underlays and moving sheets account for reflections crossing the paint. The retained sky, searchlight, decks, jukebox and truss sheets had zero occupied pixels on any changed background pixel across all their frames. [Street verification and changed-file list](logs/m07c/verification-street.json) · [Loop checks](logs/m07c/verification-b.json)
