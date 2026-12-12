# F3 · Model D, beach R4 and ending draft

12 Dec 2026 · Codex session `01a26bb1-bcb1-7490-86c6-8f4fc516da3b` · `astra-f3` from `5f3cee7d96d7965c3527c407966754b79061bdc9`

The 3D page selects [club3d-d](club/art/club3d-d/manifest.json) and
[beach-j/r4](club/art/beach-j/r4/manifest.json). For the previous combination use
`/?everyone=1&model=/club/art/club3d-c/club.glb&beachpack=/club/art/beach-j/r3/`.
Either query override also works alone. Keep C, R3 and the shared beach-j files when packaging.
The two movie files remain unchanged. The editable corrections are local.

**Current revision** · See [Fix round 1](#fix-round-1) for the revised defaults, storage,
beach timing and review results. The first-pass implementation and timing notes below
record the version reviewed at `65c4c74`.

## Review sheet

Open `wt/f3/qa-out/f3-sheet.png` at 100%. The top ten rows are unscaled 424 × 204 page crops.
Read each pair horizontally. Both versions use the same camera and crop within each resolution.
The 4K columns cover less ground. Rows labeled “revision” compare the first F3 against
this revision. The other pairs compare C + R3 against this revision. The two roof buzz
rows show the live gain over time. The bottom rows show two moments with the beat running at
1080p and two native 960 × 540 Blender draft comparisons. The small arrow identifies the gray
facet in the original loop. Live walkers, reflections, flutter and candle frames vary between loads.

`qa-out/sheet-sources.json` lists the cuts. The raw page shots and traces are in
`fixHD`, `buzzHD`, `fixUHD`, `fixQHD`, `oldHD`, `today`
(net and parasol only), `newHD`, `c4`, `oldUHD`, `newUHD`, `newQHD`, `beatC` and `beatD` under
`qa-out/`. Keep this material local. Claude's independent Opus 5.5 review requested
changes to R4 and passed the model and ending draft with nits.

## Room

**QA5 #9 · Medallion.** The 340 individual dark triangles stayed conspicuous even after a
color-only test. I recessed the original chips into the disk and baked the 227 larger flakes
at their original positions into a low-contrast 512 × 512 violet texture with mipmaps. The
brass rays, outer ring and both mascots use their original geometry. A fixed patch at
(1145, 638), 95 × 22 pixels in the 1.25× wide view, went from 89 to 28 pixels with red below
47 at 1080p and from 170 to 60 in the doubled rectangle at 4K. All five successive samples
per version with beat enabled gave 89 and 28 at 1080p. This proxy includes dark ray edges.
The remaining fine steps on the rays are visible at high magnification. The disk keeps its
own graded draw. Its texture costs about 1.33 MiB as mipmapped RGBA8.

**QA5 #13 · Bandstand.** Twelve chords per half-turn made visible corners where the trim
followed each tread. The builder splits each curved interval four ways on the four treads,
including both molding sweeps, interpolating the normals and highlight UVs. Straight spans
stay intact. The stepped highlights now turn with the end caps in both page pairs. The two
stage primitives go from 304 + 2,656 triangles to 1,744 + 16,768, with no zero-area faces.
This accounts for the entire increase in active geometry. The straight front still has its
pixel edge and the rest of the stage keeps its original resolution.

**QA5 #16 · Window lounge.** The deep channels used narrow, nearly black strips. I widened
12 seam profiles by 16%, sampled a softer plum and shaded across the existing 39 stations per
cushion. The piping and crescent stay in place. UV and position edits add no vertices or
textures. In `qa-out/newHD/`, `sofa.png` shows normal playback and `noFlame.png` isolates
the upholstery by hiding only `loop.table-flame-1479.png`. The blocky moving marks across the
back and top edge mostly disappear in that control. They come from the separate candle
reflection loop. That animation, its brightness and the life code remain untouched. Small
steps and some dark marks are still visible during playback.

**QA5 #17 · Brass and lamps.** At the narrow ends of 59 curls the wire broke into isolated
pixels. The two original radii of 0.024 and 0.025 now measure 0.02976 and 0.031 in mesh
units. The winding and attachment points stay put. The 20 globes had hard, flat white
patches. Both nested shells now sample a shared 160 × 160 warm radial chart with a bright
center and peach edge. Compare the rail and lamp rows at 2.5×. The chart adds about
0.10 MiB RGBA8 and one static batch. Its projection favors the page camera. Extreme
free-flight angles were outside this pass.

### Model cost and checks

| Measure | C | D |
|---|---:|---:|
| GLB bytes | 39,309,488 | 40,016,920 |
| Scene nodes | 2,582 | 2,582 |
| Affected static draws | 3 | 4 |
| Triangles in those draws | 253,406 | 268,958 |

D adds 707,432 file bytes (1.80%). Active attributes and indices add 471,168 bytes.
With the two new charts, that is about **1.88 MiB** of additional geometry and texture
storage for one copy. Decoding, batching, staging, multiple passes and driver allocations
can increase actual use. The unchanged and superseded buffer ranges retained in the GLB
also count toward download size. This is a storage estimate, not a process VRAM reading.

`blender-f3/check.py` verified the GLB and sidecar hashes, node dictionaries including
transforms, scenes, camera, original embedded images, buffer bounds, edited attributes,
stage indices and image sizes. Camera and light files are byte-identical to C.
D SHA-256 is `cdf810cd354d10e36c3c5cbbe8757c2dd701e7ae93118cd02ce09c5253aeef53`.
C remains `7011e39491b1512dad69a21d948ce21c1efee1e66ef29dad821595feeee47c72`.

## QA5 #7 · Beach

The old compositor reduced the 1,920 × 1,608 stage area to 960 × 804. Large steps were
especially visible along oblique trim, net strands and the cloth seams. R4 adds two
small foreground sheets for the tower's mitered neon and the sagging court net, and
rebuilds the color boundaries on all 48 frames of each of five umbrella sheets. Every
umbrella alpha sample matches its original expanded 2 × 2 block. The cloth retains its
flutter. The original 3D depth, supports, lifeguard, light circuits, sand and water remain.

R4 references R3's scene, both park states and club sunset. The beach below stage y 1800
uses the sunset assets. There is no separate night copy of those beach props. Both R3 and
R4 use the clean crossing and F1's opaque night base during the transition. The page's
pack selection includes an R4-only change after rain setup in `3d-beach.js`. It doubles
the canvas backing dimensions and scales the drawing coordinates so the upload retains
the denser samples. Nearest-neighbor sampling preserves broad pixels elsewhere. A path
swap alone would downsample the new pieces back to the old grid. Rollback packs retain
their old canvas size.

The nine R4 files total 1,183,187 bytes. Its 171 SHA-256 records cover 169 assets plus
the manifest and shared scene. The new and replaced images add 11,679,232 bytes
(11.14 MiB) decoded as RGBA8. Each full plate backing or GPU copy adds 9,262,080 bytes
(8.83 MiB). A complete 24 Hz upload would move about 212 MiB/s extra before driver
optimizations. Only the small pieces gain artwork detail. The cost of the larger beach
upload was not isolated in the room timing test. The neon glints, net shadow and
umbrella silhouettes retain some of the original pixel steps.

## QA5 #8 · Ending and loop

The shipped MP4 hashes match local `packs/ending-d`. The current masters are
`blender/m27/club-m27-ending-h.blend` and `blender/m17/club-m17-ending-final-06-loop.blend`.
The original decoded examples are `qa-out/wedge.png` and `qa-out/facet.png`.
The material-ID draft at frame 603 identifies the peach wedge in green and the detached
gray facets in magenta.

* The seaward column of `M17z6 | Long Key | scalloped cove apron` rose through the water.
  The adjoining bank had been lowered separately. I matched the Z values of vertices
  1 through 4 to the bank at the same XY coordinates on both masters.
* `M17s | offshore wind ripples` contained isolated opaque surfaces above the final sea.
  A ray through the gray patch in the loop hit that mesh. I disabled its render visibility
  on both copies. The animated water shader, sun return, surf, camera and keys remain.
  This hides that mesh over the whole sequence. Check the rest of the water on a future
  production pass.

Editable local copies are `blender-f3/ending-f3.blend` and `blender-f3/loop-f3.blend`.
The sheet shows the move at 606 and loop entry at 960. The 960 × 540 Cycles drafts
use six OptiX samples and no motion blur. The corrected move samples 585, 590, 595,
600, 603, 606, 610, 615, 620 and the join at 960. Loop samples are 960, 990 and 1290.
The two loop endpoints differ by 0.004 on average on a 0–255 channel scale in these
drafts. The corrected main and loop at 960 differ by 0.012. A full motion and encode
check still needs the owner's go for the final render.

**Local estimate.** Allow roughly a day of GPU time on this RTX 3050 for planning.
At 768 × 432 with a three-frame shutter, two warm 18-sample draft frames (606 and 615)
took 4.45 and 5.36 seconds. Scaling their mean by the production caps for 960 frames
at 256 samples and 330 frames at 192 gives about 23.4 hours. At one quarter of those
caps the same simple calculation gives 5.9 hours. These are scenarios. The six-sample
frames took nearly five seconds too, so fixed overhead is large. Adaptive sampling,
different views, denoising and the temporal encode make a precise forecast unreliable.
At an illustrative 100 W for the whole system and €0.25/kWh, 6–24 hours would use
0.6–2.4 kWh or about €0.15–€0.60. Actual draw and tariff are unknown. No cloud charge,
RunPod job or full sequence render. Blender warned about an unavailable OptiX disk cache
and HIP library. OptiX GPU rendering completed.

## Local checks and frame times

The isolated server on 18786 used `qa-out/state`. The Q1 driver ran guarded headless
Edge with real chat, `/?everyone=1`, director and filter off, and an eight-second beach
scroll setting. The new room, outbound trip and beach loaded at 1920 × 1080, 2560 × 1440
and 3840 × 2160. The comparison loads also exercised the rollback paths. The completed
captures and timing runs logged no page errors or warnings. DGG messages arrived.
No live Kick lines appeared in the sampled traces. No simulated chat, return-trip,
OBS, hosted or sustained full-crowd test. The server and guarded browsers were stopped.

The A/B loads C and D into the same live page and alternates the affected static draws.
The other draws, lighting, F1 and L1 run normally. Both versions use R4. This measures
browser frame intervals in the club, with the 1.25× camera, uncapped, after eight
discarded frames per switch. Each pair uses 32 intervals per model at 1080p and 16 at
4K. `nvidia-smi` showed no other rendering or timing job before the runs and no Blender
in 154 samples during them. The largest sample gap was 1.064 s. No WebGL errors.

| Longer run | Frames per model | Mean ms | Median ms | p95 ms | Worst ms |
|---|---:|---:|---:|---:|---:|
| 1080p C | 3,072 | 4.41 | 4.2 | 6.80 | 102.9 |
| 1080p D | 3,072 | 4.45 | 4.2 | 7.05 | 21.4 |
| 4K C | 1,024 | 21.58 | 11.8 | 71.30 | 368.0 |
| 4K D | 1,024 | 21.36 | 11.5 | 69.32 | 300.5 |

In `qa-out/rapidAB`, D was faster in 47/96 and 33/64 adjacent pairs. Median paired
differences (D minus C) were +0.039 and −0.078 ms. In the first half-length run
(`qa-out/ab2`) means were 4.08 vs 4.21 ms and 11.15 vs 10.91 ms. Both short-run
1080p maxima (127.6 and 149.9 ms) overlapped long browser tasks. Both longer-run
4K maxima did too. The longer run had 11–22 walkers at 1080p and 20–22 at 4K.
The between-run 4K variation dwarfs the model differences. These tests show a small
1080p cost and no clear 4K penalty from the new surfaces. They also show that long 4K
stalls remain possible on either version. Their cause was not isolated.

## Local rebuild and handoff

Run from `wt/f3`. The ignored `blender-f3/` folder holds the editable sources, following
R1. Keep it with the local QA folder when retiring the worktree.

1. Use Python with NumPy and Pillow. `club.py` and `glb.py` derive D directly from C.
   `beach.py` derives R4 from R3 and the original beach-j sheets. Run `check.py` to
   verify the packs and available page samples. Results are in `qa-out/verify.txt`.
2. With Blender 5.2.3 in background mode, run `-P blender-f3/ending.py` once against
   each original master. Check `nvidia-smi` before rendering. For example, on the corrected
   move use `-P blender-f3/draft.py -- after 603 606 610`. The script checks the GPU again
   per frame. Use `ids` on the original for the material diagnostic. `pace` generated
   only five low-sample frames in the affected interval for the estimate.
3. Use the main checkout's `drafts/q1/drive.mjs` with `MSYS_NO_PATHCONV=1`, `BASE`
   pointing to the isolated local server, `PAGE=/` and `QUERY` beginning with
   `everyone=1&director=0&hint=0&label=0&look=off&beachsecs=8`. Restart only the
   isolated room between captures. Pass `blender-f3/capture.mjs` and a private output
   directory. Use `MODE=pair`, `beat=0` in the query and `PX=1` or `0.5` for the
   comparison pairs, `MODE=smoke` with `PX=0.75` for 1440p, or `MODE=beat` without
   the beat override. `sheet.py` assembles the local pairs.
4. For timing, use `blender-f3/paired.mjs` with `FPS0=1` and append `&fps=0&max=12`
   to the base query. `stats-ab.py` summarizes both successful runs in
   `qa-out/ab-results.txt`. The initial setup attempt stopped before measurement because
   the page reparents hinged doors. The working test matches the meshes by name.

Claude coordinates the independent review and any subsequent integration.

## Fix round 1

12 Dec 2026 · Follow-up to the independent review of `65c4c74` · Same session and worktree.
The owner's live WebGL ending belongs to E1. F3 did no additional ending work.

### Beach composition and cost

R4 **depends on R3**. Keep `beach-j/r3/scene.json`, `club-sunset.png`, `park-night.png` and
`park-sunset.png` in R3, plus the shared assets in beach-j. R4 now contains ten new files
(1,189,057 bytes). Its 172 checksums cover 170 assets, the manifest and the shared scene.
The stage, park fade and 3D depth geometry stay in their original coordinates.

The first roof detail painted lit pink over the animated tube. The existing cabin holdout
also contains a baked bright edge. The new pack separates dim enamel from the additive
trim. Both detail pieces sort at −1100, before the −1000 lights. The small trim light has
the same tower-neon circuit as the large glow in `3d-beach-life.js`. Its emission falls
only on opaque enamel. The foreground is composed separately from the low-resolution
cabin. The glow remains visible and the cabin can no longer repaint the new edge.

Both packs use a **960 × 804** plate. R4 packs the roof, net and five fluttering canopies
into one **480 × 306** texture. The 3D beach material samples it within the existing
projection and depth visibility test. This adds no separate geometry or draw. The
lifeguard, poles, depth masks, weather grid and broad beach pixels keep their placements.
The shader applies the sunset fade. The small texture changes when visible animation
frames, circuit gain or rain change. The umbrella artwork retains the shared wind clock.
All 240 mask frames match the original alpha at 2× and retain their original bounds.

Each small RGBA8 copy costs 587,520 bytes (0.56 MiB). A complete update of **both**
textures is 3,674,880 bytes, 19.0% above R3 and 70.2% below the first F3. At 24 redraws/s
that works out to 84.1 MiB/s versus 70.7 for R3 and 282.7 for the first F3. These figures
count nominal texture bytes. They exclude driver optimizations and decoded source sheets.

### Sofa and globes

The old 65 × 51 candle cells contained opaque samples of the upholstery. The model D
override `club3d-d/lounge-flame.png` softens the premultiplied reflection in each cell,
keeps the flame core pixels and uses the existing soft sprite blend so partial alpha
survives. All 72 original center regions compare byte-for-byte, with the original 14
distinct cells and 12 fps clock. Other candles and rollback models still use pack-m.
The new file is 149,491 bytes and replaces the same decoded dimensions on D.

The globe chart now steps its radius at one eighth of the shell radius, retaining
the warm white center. The updated D GLB is 40,007,776 bytes, 698,288 above C.
Its SHA-256 is `c909e07bffa469e1ce5287a460f5e71ad54faf356d3ff0d47e42cc828ca69f42`.
The geometry count and chart dimensions are unchanged from the first F3.
`3d-test.html` now identifies D as the default and C as the R1 rollback.

### Round-trip timing

The local server used port 18786. The Q1 driver ran one guarded headless Edge at a
time, at 1920 × 1080 with browser vsync disabled. The page itself supplied the 30, 60
and uncapped settings. Model D and its new candle were common to both packs. Each
run started with an isolated room restart, live chat, the director and timed events
off, the normal scroll duration and the same 1.25× wide camera. No recording or
screenshots ran during the tests. The order was R3/R4, R4/R3, R3/R4.

`blender-f3/trip.mjs` sampled at the end of the page's actual render loop, after
the FPS limiter. Outbound timing starts when the camera leaves the room's resting
position, omits the initial ten-second hold and includes the monument stop. The
beach stay lasts about 12 seconds. The return lasts as long as each live group takes.
Each interval ends with the next completed frame. The raw traces are in
`qa-out/trip{3,4}-{30,60,0}/`. Run `blender-f3/trip-stats.py` to reproduce
`qa-out/trip-results.json`. Upload estimates count texture version changes at
four bytes per pixel. The worst frames are included.

| Cap | Phase | Pack | Walkers | FPS | Mean ms | p95 ms | Worst ms | Frames over 50 ms | MiB/s |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 30 | Outbound | R3 | 50–88 | 30.03 | 33.30 | 43.40 | 94.8 | 4 | 63.35 |
| 30 | Outbound | R4 | 51–90 | 29.99 | 33.34 | 43.60 | 68.7 | 5 | 66.79 |
| 30 | Beach | R3 | 86–90 | 30.00 | 33.33 | 44.80 | 47.0 | 0 | 69.86 |
| 30 | Beach | R4 | 87–90 | 29.99 | 33.34 | 43.06 | 47.3 | 0 | 83.35 |
| 30 | Return | R3 | 82–90 | 30.00 | 33.34 | 47.20 | 73.1 | 6 | 63.91 |
| 30 | Return | R4 | 82–90 | 30.01 | 33.33 | 45.72 | 73.1 | 5 | 68.87 |
| 60 | Outbound | R3 | 18–28 | 60.01 | 16.66 | 23.30 | 38.8 | 0 | 63.65 |
| 60 | Outbound | R4 | 11–27 | 59.97 | 16.67 | 23.73 | 47.1 | 0 | 67.08 |
| 60 | Beach | R3 | 28–45 | 59.82 | 16.72 | 24.11 | 68.2 | 1 | 70.70 |
| 60 | Beach | R4 | 27–38 | 59.77 | 16.73 | 24.30 | 72.5 | 1 | 83.75 |
| 60 | Return | R3 | 45–65 | 59.94 | 16.68 | 26.20 | 53.6 | 1 | 65.01 |
| 60 | Return | R4 | 38–52 | 59.96 | 16.68 | 26.20 | 54.8 | 1 | 69.77 |
| None | Outbound | R3 | 22–83 | 231.06 | 4.33 | 6.70 | 22.6 | 0 | 63.68 |
| None | Outbound | R4 | 10–23 | 334.39 | 2.99 | 4.60 | 23.0 | 0 | 67.03 |
| None | Beach | R3 | 83–88 | 211.64 | 4.73 | 6.41 | 48.4 | 0 | 70.62 |
| None | Beach | R4 | 23–28 | 325.58 | 3.07 | 4.40 | 54.5 | 1 | 83.26 |
| None | Return | R3 | 82–90 | 160.69 | 6.22 | 10.10 | 43.8 | 0 | 64.95 |
| None | Return | R4 | 28–45 | 225.52 | 4.43 | 8.40 | 35.7 | 0 | 70.06 |

Both packs met the 30 and 60 fps targets on average. At 30 the two runs each had
ten intervals above 50 ms across the two moves. At 60 each had one on the beach
and one on the return. R4's 72.5 ms beach frame overlapped a 54 ms browser task.
The cap does not guarantee smooth delivery. The uncapped runs drew very different
crowds, so their FPS difference cannot establish a pack speedup.

I repeated the uncapped comparison in reverse order with `max=12` on both pages,
waiting for live traffic before leaving. The page allows extra walkers while people
leave. These are the observed counts in the `-equal` runs.

| Phase | Pack | Walkers | FPS | Mean ms | p95 ms | Worst ms | Frames over 50 ms | MiB/s |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Outbound | R3 | 21–22 | 265.34 | 3.77 | 5.70 | 24.4 | 0 | 63.68 |
| Outbound | R4 | 21–22 | 208.62 | 4.79 | 8.20 | 56.7 | 1 | 66.87 |
| Beach | R3 | 16–22 | 214.08 | 4.67 | 7.10 | 116.0 | 1 | 70.14 |
| Beach | R4 | 21–22 | 269.83 | 3.71 | 5.40 | 97.8 | 1 | 83.81 |
| Return | R3 | 14–22 | 204.25 | 4.90 | 7.30 | 30.9 | 0 | 64.73 |
| Return | R4 | 18–22 | 223.43 | 4.48 | 8.00 | 25.2 | 0 | 69.56 |

R4 averaged 1.02 ms slower outbound in this repeat. Some of that difference appeared
before the first detail update. For camera y below 1100, mean intervals were 4.90 ms
on R3 and 6.95 ms on R4. Both recorded zero detail updates in that segment. R4's 56.7 ms
outbound interval overlapped a 56 ms browser task. Both beach maxima overlapped
long tasks (116 ms on R3, 97 ms on R4). R4 had lower mean intervals at the beach and
on return. These separate live runs cannot isolate the shader cost or attribute a
specific stall. There is still a risk of occasional stutter.

All eight runs passed the pack, size, cap and WebGL checks. GPU checks before each
test found no competing render or timing job. The 575 monitor readings during the
runs found no Blender process, with a largest gap of 1.049 s. The page logged no
errors or warnings. DGG was active. No live Kick lines arrived during these samples.
OBS, hosted playback and higher-resolution frame timing were outside this check.

### Natural buzz and page checks

The Q1 scenario `capture.mjs` with `BUZZ=1` uses `buzz.mjs` to capture the rendered page
buffer at the 2.5× tower camera on each gain change. It observes the actual tower
circuit without forcing the gain or advancing the clock. In `qa-out/buzzHD` and
`qa-out/fixUHD`, the sampled trim and original tower gains agreed on every redraw with
both readings available. There were 477 and 432 redraws respectively. The initial 4K
sample was still settling and had no tower gain reading, so the sheet uses the next
settled, full-gain frame for the 4K pair. The center of a fixed tube patch measured
as follows in the page buffer, with RGB values rounded.

| Buffer | Gain sequence shown | Full RGB | Lowest RGB | Recovered RGB |
|---|---|---|---|---|
| 1080p | 1 → 0.32 → 0.39 → 1 | 255, 173, 231 | 200, 112, 169 | 255, 173, 231 |
| 4K | 1 → 0.28 → 0.24 → 1 | 255, 173, 231 | 194, 104, 160 | 255, 173, 231 |

`blender-f3/buzz-check.py` checks the settled framing, brightness changes and recovery.
The sofa sprite advanced through 16 visible samples on both runs using the new file.
The updated sheet includes the two first-F3 comparisons with the candle active and
the globe lit. The room, outbound trip and beach loaded at 1080p, 1440p and 4K.
The 1440p run also used `rain=1` to exercise rain over the new tiles. Full captures
and traces remain local. The current pack checks are in `qa-out/verify-fix.txt`.
