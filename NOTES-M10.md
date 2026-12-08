# Ocean Drive reflections in Blender

6 Dec 2026 · Stage 1 · Codex session `01a2494e-a901-7440-b1de-d169bee2e807`

The still is ready for independent review against the owner's approved M09 draft 3. The native image is 960 × 540. Every pixel in the 1920 × 1080 copy occupies an identical 2 × 2 block. The comparison puts pack C, the approved draft and the new render in that order. Below the full views are 100% stage crops of the sign wall and stone, dance glass, bar and stairs, windows, promenade and street, and bay. [Comparison](drafts/m10/compare.jpg) · [Stage still](drafts/m10/render-01-960.png) · [Native still](drafts/m10/render-01-960-native.png)

## Visual review

The shell doors, lounge beacons and truss pools throw broken vertical color onto the wet stone. DJ controls and the jukebox show through the checker. The lacquered bar lip and jukebox chrome pick up localized highlights, with thinner glints on the gold rails and a single narrow highlight allowed on each facade pier. The canopy rings and portholes return in the arched glass. The streetlights continue across the promenade into the asphalt. Beyond the roofline, each tower has its own water column.

In the first full-frame comparison the canopy threw an arc in front of the steps. Removing that floor return kept the steps and walking lane quiet while retaining the canopy in the windows. Later comparisons showed pale hardware reflections in the checker, too little cool light between streetlamps, and a hard diagonal at the walking lane. I adjusted the glass backing and warm diffuser, added cyan road returns and feathered the stone finish. The remaining visible differences are the more regularly spaced street highlights, the cleaner edges on the DJ and jukebox silhouettes, and the narrower glints on the bar lip. The approved draft breaks those shapes up more irregularly. The screen stays dark and the double-yellow lines and crossing keep their M07c geometry.

## Matched measurements

These use the M09c stone mask of 60,302 native pixels and bay mask of 6,540. Strong stone returns are pixels more than 15 luma points above pack C at the same coordinate. Bay highlights exceed 104 luma. White name contrast uses the brightest background pixel in each original label box, before the outline. [Measurement script](blender/check_m10.py) · [Full results](logs/m10/measurements.json)

| Measure | Pack C | Approved draft 3 | Blender |
| --- | ---: | ---: | ---: |
| Mean stone luma | 44.1 | 64.0 | 64.4 |
| Strong stone returns | 0.0% | 31.8% | 31.3% |
| Mean center-lane luma | 42.3 | 49.2 | 48.4 |
| Mean bar-landing luma | 44.4 | 53.0 | 53.4 |
| Mean DJ-approach luma | 45.2 | 57.9 | 53.7 |
| Peak luma across the three protected areas | 49.8 | 63.8 | 72.1 |
| Bright bay pixels | 800 | 2,300 | 2,262 |
| Coral at the DJ, white name contrast | 11.8:1 | 9.6:1 | 10.0:1 |
| Indigo at the bar, white name contrast | 12.3:1 | 11.3:1 | 10.9:1 |
| Cove in the lane, white name contrast | 13.2:1 | 12.1:1 | 12.1:1 |

## Saved scene and fixture controls

Blender 5.2.3 LTS uses Cycles with OptiX, 160 fixed samples, a box filter, fixed seed 610 and denoising disabled. The two glossy lobes use roughness 0.008 and 0.18. Anisotropic micro-ripples and horizontal breaks in the reflected emitters give the columns their shape. The compositor extracts the traced glossy contribution, quantizes its energy in five steps and adds it after the direct neon glow. Polished receivers have quantized color. Stone uses the approved 47 swatches, with blended boundary pixels. The camera, directly visible masonry, roofs, palms and screen retain their M07c materials and framing. The registered wetness and backing map stores material properties for the fixed camera. Reflection RGB comes from light paths through the scene.

The 55 physical lights retain their rig controls. The 130 supplementary emitter meshes are visible to glossy rays and belong to their fixtures. These include the backs of luminous diffusers on windows and lacquer, streetlight sleeves and optics that move with the truss targets. Strength and spotlight cue color drive the reflections. Water returns follow the animated tower shimmer. The original street ripple control moves its individual lamp-owned glints together. [Scene](blender/club.blend) · [Scene builder](blender/build_club.py) · [Cycles materials and groups](blender/m10_reflections.py)

The **Fixture contributions** view layer contains 226 Cycles groups. The 231 pack C light entries map to 225 fixture groups because each of the six spots has head and pool entries on one physical circuit. Sixteen groups reserve the existing traffic headlight and taillight IDs for their moving meshes. The bay searchlight adds the 226th group. The saved scene's **Fixture pass names** property maps dotted IDs to Blender's actual pass names, including `sign.01`, the tile rows, streetlamps, truss heads, window banks and neon circuits. The beauty layer is active for this still. Stage 2 can request subsets of those names for a particular loop.

The original 43 rig checks passed with all 2,332 saved drivers evaluating. All 889 original object transforms, the vertex positions and face indices of all 815 original meshes, and the camera registration match the M07c backup. The screen projects within 0.00004 stage pixels of its survey corners. In a separate linear Cycles pass test, switching off streetlamp 05 took its mean road return from 0.159107 to zero. Lamp 04's corresponding return moved from 0.159686 to 0.159706. This tested two actual rendered groups. The group-name and physical-lamp wiring checks cover the full scene. [Rig results](logs/m10/rig-checks.json) · [Cycles results](logs/m10/cycles-checks.json)

The final local render took **8.58 seconds per native frame**, including compositing and PNG write, on the RTX 3050 Laptop 6 GB. Reopening the saved scene and rendering took **8.97 seconds**. Nine of 518,400 native pixels differed between these renders, with a maximum channel difference of 5/255. All 823 pack C checksums verified. The M07c backup taken before the build has SHA-256 `a566df552ee6de6ec7b50016ad407263d31a6cb1a8517b60949238604cb44fd2`. [M07c scene backup](logs/m10/club-m07c.blend)

## Stage 2 estimate

**Allow 3–5 local GPU hours** for the pack at the approved quality. The existing motion renders account for about 972 native evaluations, including the six sweeps, water, sky, weather, traffic, wind, music and small moving lights. Allow roughly 30–50 further rest, door, calibration and grouped-light evaluations. At nine seconds per frame the basic run is about 2.5 GPU hours. The range allows for multi-pass memory traffic, verification and rerenders. Export and manual review add elapsed time.

Budget the static base and fixture passes in batches of 16–24 on the 6 GB card. For motion, render the groups whose light or reflecting surface actually moves, including sweep targets, rain and water glints, and vehicle headlights and taillights. Cycles outputs linear light contributions. The finish includes nonlinear color steps and palette selection. Stage 2 needs to apportion the graded rest result among those contributions and verify an exact lit rebuild, as well as dark and moving states.

**RunPod estimate for one RTX 4090 is 0.75–2.25 billed hours.** This assumes a 3–6× speedup for the render workload and 15–30 minutes for startup and transfer. The speedup is a planning assumption. At the listed on-demand rates of $0.34 per hour on Community Cloud and $0.89 per hour on Secure Cloud, that is about **$0.26–$0.77** or **$0.67–$2.00** in GPU charges, respectively. Storage, transfer charges if applicable, and taxes are additional. Stage 2 awaits independent review and owner approval. [RunPod RTX 4090 rates](https://www.runpod.io/gpu-models/rtx-4090)

## Stage 1, pass 2 · 6 Dec 2026

Render-02 addresses the six points in the independent review. The four-column sheet includes matched full views and seven 100% stage crops. [Four-way comparison](drafts/m10/compare-02.jpg) · [Stage still](drafts/m10/render-02-960.png) · [Native still](drafts/m10/render-02-960-native.png)

1. Camera rays through the cream patch hit the far end of the asphalt slab behind the east parapet. The wet finish now ends at the foreground streets. In the dark part of the specified right-edge crop, cream pixels fell from 359 to zero. The hotel's lit windows remain visible above the parapet.
2. The asphalt uses mirror rays that hit modeled ripple bands aligned to the native grid. A threshold removes weak glossy returns in the dark gaps. Each lamp owns its bands, and the original road shimmer control moves and fades them. The seed test below measures the resulting stability.
3. Warm centers and rose shoulders share the same streetlamp circuit. The overlapping bands transmit adjacent sources. Ripple widths, breaks and falloff vary by lamp, with secondary pink and cyan columns between the warm lamps.
4. The paving has narrower pink, cyan and gold strokes that cross the paver joints. Receiver height separates the promenade highlights from the wider asphalt returns.
5. Three jukebox circuits supply the patch of amber and rose in the checker. The return fades into the glass around its edges. Stronger individual tile returns carry cyan and violet over the front lip.
6. I shortened the visible pink return beside the bar approach by reducing its width and energy. The protected stone uses the approved quiet violet at the two hot DJ-riser edge pixels. The three protected areas now peak at 63.8 luma.

| Matched native measure | Draft 3 | Render-01 | Render-02 |
| --- | ---: | ---: | ---: |
| Mean stone luma | 64.0 | 64.4 | 64.8 |
| Strong stone returns | 31.8% | 31.3% | 31.1% |
| Mean lane / bar landing / DJ approach | 49.2 / 53.0 / 57.9 | 48.4 / 53.4 / 53.7 | 48.4 / 53.4 / 53.6 |
| Protected peak | 63.8 | 72.1 | 63.8 |
| Bright bay pixels | 2,300 | 2,262 | 2,262 |
| White name contrast at DJ / bar / lane | 9.6 / 11.3 / 12.1 | 10.0 / 10.9 / 12.1 | 10.0 / 10.9 / 12.1 |

### Road seed proof

Both stills were tested at frame 1 with Cycles seeds 610 and 947, 160 samples and identical camera settings. The map uses the same 68,477 native pixels for both comparisons, selected by full primary asphalt coverage. An isolated peak is at least eight luma points brighter than all eight neighbors. To count as seed-varying it must also change by more than eight luma points. [Difference map](drafts/m10/road-seed-diff.png) · [Test script](blender/check_m10b.py) · [Measurements](logs/m10b/review-checks.json)

| Road sample | Native pixels | Seed-varying isolated peaks, 01 → 02 | All changes above 8 luma, 01 → 02 |
| --- | ---: | ---: | ---: |
| West review crop | 8,045 | 187 → 0 | 704 → 0 |
| Front review crop | 9,703 | 225 → 0 | 796 → 0 |
| Entire measured road | 68,477 | 1,270 → 0 | 5,026 → 2 |

Across the whole road, mean absolute luma change fell from 1.869 to 0.0034. Two pixels outside the review crops still change by more than eight luma points. The approved draft has broader, more irregular shoulders on several street reflections. Render-02 keeps more distinct cores around the individual lamps.

The saved scene passed all 43 rig checks with 2,509 evaluated drivers. All 889 original object transforms, 815 original mesh geometries, the camera and 226 light groups passed the registration check. Switching off lantern 05 reduced its measured road return from 0.331305 to zero. Lantern 04 stayed within 0.004% of its on value. The final still took 8.95 seconds on the local GPU. Reopening and rendering the saved scene at the same seed changed five native pixels by one channel value. The stage copy passed an exact 2× pixel comparison, and all 823 pack C checksums verified. [Rig checks](logs/m10b/rig-checks.json) · [Cycles checks](logs/m10b/cycles-checks.json) · [Render-01 scene backup](logs/m10b/club-render-01.blend)

## Stage 2 · Reflections art pack · 6 Dec 2026

The staged pack preserves all 821 pack C asset IDs, the 960 × 540 native grid, 2× nearest-neighbor stage coordinates, 12 fps animation clocks, two traffic lanes, and the original scene and route data. The existing page can select it with `?pack=/club/art/m10/`. [Manifest](club/art/m10/manifest.json) · [SHA-256 index](club/art/m10/checksums.json) · [Rebuild, isolated lights and changed motion sheets](drafts/m10/pack-check.jpg)

Both the reference compositor and the page's canvas draw order rebuilt render-02 at rest with **zero differing pixels and maximum RGB error [0, 0, 0]**. The fallback `lit.png` is byte-identical to the approved native still. The pack occupies **20,252,571 bytes on disk** and **241,286,228 bytes decoded** at four bytes per native atlas pixel. All 823 indexed digests verified. The 823 pack C checksums also verified after staging. [Readback and loop measurements](logs/m10c/verification.json)

### Fixtures and geometry

On/off Cycles light-group EXRs supplied the 209 fixed fixture passes and 16 direction-specific vehicle light passes. Each of six trusses has separate head and pool PNGs under its original control. The contribution masks include emission and reflected light. Display-space allocation reconciles the shared glow, stepped color and saturation in render-02. The dark geometry uses the channelwise minimum of the lights-down plate and the approved target. The low-level shared glow used the nearest measured footprint at 36,043 pixels, with a maximum residual of 15 RGB codes. [Fixture measurements](logs/m10c/fixture-stats.json)

The standalone lantern 05, DJ and jukebox masks change 2,234, 1,509 and 883 pixels in their respective road or glass test regions at a two-code threshold. Those receivers still respond to their own lights at ticks 0, 11 and 23 with ambient motion enabled. All 16 vehicle head and tail masks measured light-group energy on 47–430 asphalt pixels outside the pictured body.

Pack C supplied the registered silhouettes, six door atlases and depth placements. The M10 assembly replaced changed colors from the approved frame or the corresponding lights-down door pose. 0 of 164 walker holdouts, 0 of 130 moving-rest PNGs and 0 of 6 door atlases kept their prior bytes. The cutouts retain their existing walker depth and door controls.

### Motion and seed checks

The cloud workers photographed **972 paired camera states** at 960 × 540, 160 samples and seeds 610 and 947. The pack includes the six truss sweeps, bay and four window reflections, wet roadway, music-driven dance-glass ghosts, weather, traffic, and all prior motion controls. Receiver sheets use the minimum source-over opacity needed for the observed change so the page can still modulate light underneath. The two hidden vista crowns used their registered matte visibility. Byte-identical motion loops reused from pack C were `loop.palm-vista-1-3`, `loop.palm-vista-2-1`. All other motion loops were evaluated and repacked from the M10 captures.

The two-seed comparison found 16,958 isolated seed-sensitive pixel occurrences inside moving signals before correction. The resolver retained shared changes, replaced unstable peaks, and re-tested neighboring pixels over the entire native frame. **Zero seed-varying isolated peaks remained** in the resolved comparisons. The water pass held 5,420 noisy edge samples on the fixed curb at their approved colors. Its rendered duplicate endpoint differed by up to 199 codes before this correction and 2 after it. All 11 ambient/music/weather endpoint maxima were at most two codes. The notes in the measurement file distinguish full-stage capture differences from the exported vehicle silhouette. [Paired capture checks](logs/m10c/pair-checks) · [Motion and seam measurements](logs/m10c/verification.json)

At tick 23, the bay searchlight capture also changed the fixed foreground curb at 5,169 pixels above the comparison threshold. Its packed sheet leaves that curb in place. The lane 1 scooter capture changed distant background pixels at its duplicate wheel endpoint. All eight exported vehicle body footprints returned exactly to their initial RGB values, as did all six truss endpoints.

### RunPod and spend

One secure A40 ran in EU-SE-1, selected from high reported availability. Before production, the three-worker 24-second draft passed all 288 frames. Peak flash area was 0.69%, measured truss motion reached 11.92% of its test region, and rain-on versus rain-off changed 81 lower-frame pixels. Three production queue workers and an additional fixture, vehicle or sweep worker shared the GPU. Its sampled median utilization was 96% and peak was 100%. One initial EXR batch was retried after correcting the Blender output media type. All completed captures were downloaded and checked. [Draft checks](logs/m10c/draft-qa.json) · [GPU samples](logs/m10c/work/final-gpu.csv)

| Pod | GPU rate | Container disk | Elapsed including provisioning and deletion | GPU and disk spend |
| --- | ---: | --- | ---: | --- |
| M10c A40, EU-SE-1 | $0.59/h | 32 GB at $0.10/GB-month | 1.3769 h | $0.81239 GPU + $0.00612 disk = **$0.81851 metered total** |

RunPod's hourly ledger had posted $0.24737 at handoff. The table uses the recorded create-to-delete duration and includes the draft. The conservative job maximum was $0.91. The $5.00 cap covered the draft and full run. RunPod confirmed **zero pods and zero network volumes** after deletion. [Hourly provider charges](logs/m10c/billed.json) · [Metered duration and conservative upper bound](logs/m10c/spend.json) · [Closed inventory](logs/m10c/closed-inventory.json)

Codex session `01a2494e-a901-7440-b1de-d169bee2e807`.

## M10d — bay reflections and palm edges, 6 Dec 2026

The running page put most of the bay's resting return in the switchable window-bank lights. Its shimmer sheets supplied only the difference from a fully lit still. Frame 0 carried no visible ripple, and switching off a bank could remove a whole reflected column. The owner's screenshot measured 70.98 mean luma and 876 bright pixels.

The 20 water loops now carry the colored streaks from the local two-seed Cycles water captures. A short periodic horizontal displacement moves neighboring photographed pixels together across sheet boundaries. The native water-surface mask excludes buildings, boats and foreground trees. Each loop has a clean underlay, including the two-pixel strip at the right image edge. Both searchlight passes draw above the water.

### Running-page measurements

The isolated Edge test used the production loader, light director, wind clocks and Canvas 2D compositor. Both packs ran with the same random seed, 118 BPM, a 30 Hz page update and 12 fps art. The reported four-second loop starts 16 seconds after initialization. Measurements cover native x 850–959 and y 30–64, including the edge of a moving foreground palm. Luma uses Rec. 709 weights on the decoded 8-bit RGB values. Each pair below gives mean luma and the number of pixels strictly above 104 out of 3,850.

| Water frame | Approved render-02 | Page before | Delivered page |
| ---: | ---: | ---: | ---: |
| 0  | 92.44 / 1,349 | 77.75 / 985 | 95.64 / 1,421 |
| 12 | 92.44 / 1,349 | 81.74 / 1,075 | 96.57 / 1,438 |
| 24 | 92.44 / 1,349 | 77.71 / 990 | 95.73 / 1,421 |
| 36 | 92.44 / 1,349 | 79.81 / 1,027 | 94.41 / 1,387 |

Across all 48 delivered frames the mean ranged from 92.35 to 96.61 and the bright count ranged from 1,340 to 1,442. With every window bank forced off, the range was 92.33–96.59 and 1,340–1,442. Between adjacent live frames, including the wrap, 254–722 crop pixels changed by more than eight levels in at least one channel. At frame 0 most of the difference from render-02 is in the leftmost ten pixels, where the independently moving palm reveals blue water. [Full per-frame measurements](logs/m10d/qa.json) · [Visual comparison](drafts/m10/pack-fix.jpg)

### Palm crowns and hand-back

Palms 07, 08, 12 and 16 use their evaluated frond geometry at each of 96 poses. The matte keeps lit teal and dark frond pixels supported by both Cycles seeds (610 and 947), excludes isolated seed-dependent peaks, and removes disconnected fragments smaller than four native pixels. The corresponding rest underlays follow the cleaned footprints. This removes the detached orange streak on 08 and the warm or white edge speckles on all four. Each crown still has 96 distinct decoded poses. [Crown coverage counts](logs/m10d/crown-counts.json)

The delivered pack contains 822 catalogued assets. All 824 SHA-256 entries verified, including the manifest and scene. The full 960×540 rest reconstruction has zero differing pixels against render-02 in both the reference compositor and Edge. The delivered browser captures matched the candidate byte for byte for the rest frame, 48 live frames and 48 dark-window frames. All work used the local production captures and local geometry projection. [Staging manifest](club/art/m10/manifest.json) · [Checksums](club/art/m10/checksums.json)

Codex session `01a2494e-a901-7440-b1de-d169bee2e807`.

