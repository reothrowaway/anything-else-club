# F3 · Model D, beach R4 and ending draft

12 Dec 2026 · Codex session `01a26bb1-bcb1-7490-86c6-8f4fc516da3b` · `astra-f3` from `5f3cee7d96d7965c3527c407966754b79061bdc9`

The 3D page selects [club3d-d](club/art/club3d-d/manifest.json) and
[beach-j/r4](club/art/beach-j/r4/manifest.json). For the previous combination use
`/?everyone=1&model=/club/art/club3d-c/club.glb&beachpack=/club/art/beach-j/r3/`.
Either query override also works alone. Keep C, R3 and the shared beach-j files when packaging.
The two movie files remain unchanged. The editable corrections are local.

## Review sheet

Open `wt/f3/qa-out/f3-sheet.png` at 100%. The top nine rows are unscaled 424 × 204 page crops.
Read each pair horizontally. Both versions use the same camera and crop within each resolution.
The 4K columns cover less ground. The bottom rows show two moments with the beat running at
1080p and two native 960 × 540 Blender draft comparisons. The small arrow identifies the gray
facet in the original loop. Live walkers, reflections, flutter and candle frames vary between loads.

`qa-out/sheet-sources.json` lists the cuts. The raw page shots and traces are in `oldHD`, `today`
(net and parasol only), `newHD`, `c4`, `oldUHD`, `newUHD`, `newQHD`, `beatC` and `beatD` under
`qa-out/`. Keep this material local. Independent Opus 5.5 review is pending with Claude.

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
textures. The first pair shows normal playback. The second isolates the upholstery by hiding
only `loop.table-flame-1479.png` for one QA capture. The blocky moving marks across the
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

The branch contains only the two runtime files, new runtime art and these notes.
Claude coordinates the independent review and any subsequent integration. The ending
movies need separate approval before replacement.
