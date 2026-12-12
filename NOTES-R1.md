# R1 · Neon lettering and dance floor

12 Dec 2026 · Codex session `01a26ab0-a57e-75b3-8944-533b0a18d60f` · branch `astra-r1`

The 3D page defaults to [club3d-c](club/art/club3d-c/manifest.json). Use
`/?everyone=1&model=/club/art/club3d-b/club.glb` for the unchanged M38 rollback.
The R1 line in `club/3d-test.js` is the only runtime edit.

## What made the edges soft

The sign had seven flat tube colors. Its letter meshes held the steps in the form of strips with
one color per strip. I projected the strip fronts through PageCam, fitted cubic curves to the
existing bright centerlines and sampled distance to those curves at four samples per original
stage pixel along each axis. A continuous profile runs from white through M38's pink bands to
the outer glow. The original 14 pieces now sample that profile through their UVs. The tilt,
power-on sequence, per-letter dips, bloom weight and reflection passes stay in place. At extreme
angles the underlying stepped silhouette can still show through the glow.

The floor had a 96 × 96 chart per panel, with a broad falloff darkening all four sides.
The new 256 × 256 pink and teal charts use a narrow dark joint. I smoothed the 48 samples
from each original half-panel and interpolated them continuously from edge to center.
The 48 panels retain their original row, column, color order, individual brightness, beat, dancer boost and flash.
The mirror-ball spots, moving haze and reflections are separate effects.

### Opus review, round 1

I took all three points. The first C looked thin because its saturated pink area shrank,
even though its white center was bright. I broadened the pink shoulder and lifted the outer
glow. The white core now fades directly into hot pink on the A and question mark at 4K.
The original room outline still follows the outer geometry. At 1080p, counting pixels
within 8 px of the fitted strokes with a red channel above 200 gave 24,258 for B,
20,341 for the first C and 24,131 for revised C (0.5% below B). At a threshold of 140,
the wider glow measured 26,554 for B and 26,841 for revised C (1.1% above B).

I removed the separate concentric steps and restored B's teal balance and joint contrast.
At 1080p the mean of the per-tile median RGB values for teal interiors was (69.9, 182.9,
193.5) on B and (68.6, 183.2, 193.5) on revised C. The first C measured (81.1, 184.7,
193.5). These samples exclude the outer 10% of each tile. The room's existing posterization
can still show faint contours at some brightness levels.

One 1720 × 992 RGB PNG holds both treatments. It uses the existing trilinear sampler with
mipmaps. Estimated extra GPU storage is 8.7 MiB at RGBA8 including mipmaps. No Blender render
was needed. The local builder `blender-r1/build.py` reads the rollback GLB and uses
`probe.py`, `detail.py` and `tube.py` in the same folder. Run it from the R1 worktree root,
then run `blender-r1/check.py` with Python, NumPy and Pillow. Working files and QA stay local.

| File | club3d-b bytes | club3d-c bytes |
|---|---:|---:|
| club.glb | 38,988,356 | 39,309,488 |
| camera.json | 907 | 907 |
| lights.json | 470,321 | 470,321 |
| manifest.json | 519 | 500 |
| Folder | 39,460,103 | 39,781,216 |

The GLB adds 321,132 bytes (0.82%). Its SHA-256 is
`7011e39491b1512dad69a21d948ce21c1efee1e66ef29dad821595feeee47c72`.
All three manifest hashes passed. The rollback GLB still hashes to
`b5a67127bedb098b88786e02c5122d8a825acb5f85e3b3ba7c039271e6800309`.

## Verification

All 2,582 nodes and all 9,712 accessor definitions match. Only 62 UV buffers changed among
the old buffer views. Positions, indices, normals, original textures, camera and light data
match byte for byte. Landmark movement from club3d-b is zero. Against the older pack-m
reference, seven of nine anchors round to 0.00 px error and the middle and east door crossings
retain their original 0.50 px offset.

Headless Edge used ANGLE D3D11 on the RTX 3050 with real chat (`everyone=1`) and the director
off. The local server connected to DGG and subscribed to Kick. The room camera was held at its
settled center (960, 540) and 1.25× zoom. The native crops in `qa-out/sign-compare.png` and
`qa-out/floor-compare.png` use `beat=0` for comparable brightness. Mirror-ball spots and
haze still move. Separate captures with the beat running show tile changes, walkers and wet
reflections. The default URL loaded C at 1920 × 1080, switched to 2560 × 1440 and back.
Both models also loaded at 3840 × 2160. No page warnings, exceptions or WebGL errors were
reported in these checks. Ports 18784–18786 and the R1 Edge profile were clear after cleanup.

### Frame cost after review

The first C ran at 80 and 85 fps versus 115 and 113 for B in separate uncapped 1080p
page loads. Each reload restarted loading, crowd arrivals and browser warmup. That setup
could not separate the model cost from changes in load. A shorter first-pass test in one
room also had a 138 ms C outlier at 1080p. There was no trace of that frame to diagnose
its exact cause.

For the review I loaded both GLBs into one Edge tab and alternated **B/C eight times**
per resolution. The harness switches only the three merged draws for the sign and floor
(107,580 triangles on each version). Both stay in memory. All other geometry, shaders,
page effects, camera and the live chat session continue in place. The beat is on, the
page cap is zero and Edge runs without a frame limit or vsync. Each resolution gets four
warmup turns. Each measured turn excludes the first 500 ms after selecting the model
and records three seconds of animation frame intervals. No screenshots or reloads occur
during sampling.

| Crowd | Buffer | Model | Frames | Frames/s | Mean ms | Median ms | p95 ms | Worst ms |
|---|---|---|---:|---:|---:|---:|---:|---:|
| Growing | 1080p | B | 4,440 | 184.8 | 5.41 | 4.9 | 9.2 | 21.8 |
| Growing | 1080p | C | 4,173 | 173.7 | 5.76 | 5.4 | 9.7 | 31.4 |
| Growing | 4K | B | 1,432 | 59.5 | 16.81 | 14.1 | 33.2 | 79.3 |
| Growing | 4K | C | 1,415 | 58.8 | 17.02 | 14.7 | 35.3 | 87.4 |
| Prefilled | 1080p | B | 3,785 | 157.5 | 6.35 | 6.1 | 9.8 | 34.9 |
| Prefilled | 1080p | C | 3,626 | 150.8 | 6.63 | 6.3 | 10.3 | 21.1 |
| Prefilled | 4K | B | 1,252 | 51.9 | 19.27 | 13.0 | 52.2 | 94.3 |
| Prefilled | 4K | C | 1,183 | 48.9 | 20.45 | 16.8 | 50.3 | 75.7 |

The first run grew from 10 to 42 walkers across both resolutions. The repeat waited for
12 walkers before warming up and used `max=12`. The actual count still varied between 14
and 22. In this repeat C won six of eight adjacent 1080p pairs despite its lower aggregate
fps. B's first window hit 227 fps and its slowest averaged 111. Such swings on the same
model made the three-second turns too long to control for changing load.

I then alternated more often, still strictly B/C, discarding eight frames after each
switch and timing 32 intervals at 1080p and 16 at 4K. There were 96 pairs at 1080p and
64 at 4K in one live room.

| Buffer | Model | Frames | Frames/s | Mean ms | Median ms | p95 ms | Worst ms |
|---|---|---:|---:|---:|---:|---:|---:|
| 1080p | B | 3,072 | 135.9 | 7.36 | 5.7 | 15.9 | 291.1 |
| 1080p | C | 3,072 | 138.5 | 7.22 | 5.8 | 15.6 | 32.6 |
| 4K | B | 1,024 | 90.2 | 11.09 | 5.3 | 32.7 | 80.3 |
| 4K | C | 1,024 | 91.1 | 10.97 | 5.3 | 32.7 | 70.3 |

C won 48 of 96 pairs at 1080p and 31 of 64 at 4K. The median difference between adjacent
window means (C minus B) was −0.005 ms and +0.069 ms respectively. Restricting the
comparison to pairs with equal starting walker counts (85 and 58 pairs), the mean difference
was −0.044 ms and −0.140 ms. The large separate-load gap did not persist. There was no
consistent frame penalty to fix in the changed surfaces. These are browser frame intervals
under changing live load, so small differences remain uncertain.

No revised C frame reached 100 ms. The 291.1 ms B frame overlapped a 291 ms browser
main-thread task. Even excluding that one frame, B averaged about 7.27 ms at 1080p in
the short test. Both models' worst 4K frames in each run coincided with long tasks. The
timing data identifies when those tasks ran but cannot attribute the original 138 ms stall
to a specific function. 4K still has long frames on both models. No OBS test was run.

`nvidia-smi` sampled the GPU process list once per second throughout all three tests
(339 readings, no `blender.exe`, largest in-test gap 1.082 s). The local `qa-out/reviewAB/`,
`qa-out/steadyAB/` and `qa-out/rapidAB/` folders each hold `ab1.json`, `ab2.json`,
`gpu.json` and `errors.json`. All six series used the 1.25× camera and a zero frame cap,
with no WebGL or page errors. The test scripts and analysis are in `blender-r1/`.

## Other surfaces for review

`qa-out/soft-list.png` has nine native 1080p crops. These are visual observations. The
LED pitch and broken window reflections in particular are deliberate effects worth judging
separately. No changes were made to these surfaces.

1. Floor medallion — speckling breaks up the radial pattern.
2. LED board — narrow lettering breaks across the dot grid.
3. Bar canopy — steps along the pink and cyan arcs.
4. Jukebox and DJ deck — jagged arch and platter rims.
5. Bottle shelves and counter — small bright details merge.
6. Door lamps — dark steps along the fan-shaped trim.
7. Railings and globes — thin gold loops and bright outlines break up.
8. Window reflections — large blocks interrupt the blue and pink streaks.
9. Lounge seating — jagged curved seat backs.

The first Opus review passed with nits. The revised crops are ready for a second look. OBS, hosted pages, extreme free-flight
views and a sustained full crowd were outside this local pass.
