# M13 · Club performance under stream load

6 Dec 2026 · Live page `club/index.html`, art pack `club/art/pack-h/`.

At the owner's **30 fps source setting**, the two filter-on repeats averaged **27.1 fps wide, 24.8 during camera moves, 24.1 during the party and 27.1 during the fight**. Camera moves had a 74.5 ms p95 against a 33.3 ms frame budget. One repeat sustained 29.9 fps during moves and the other delivered 19.7 fps. Removing the filters improved the wide-room p95 from 64.9 to 39.3 ms, but pooled camera throughput stayed near 25 fps.

Uncapped Edge reached **87.5 fps wide** with the filters running. Camera moves cut that to **41.3 fps**, with a **121.9 ms p95** and **280.4 ms longest gap**. Turning filters off raised the average to **48.2 fps** while the longest move gap still reached **267.0 ms**. The highest single gap in the uncapped run was **293.5 ms** during a fight. The stream rig reproduced stalls that the [earlier headless pass](logs/perf/m11/perf.json) missed.

At the 60 fps browser-source setting, filters off brought the wide room to **58.9 fps**. With the production filters rotating it averaged **38.6 fps wide, 23.6 during moves and 18.9 during the fight**. Across all three legs, OBS reported **zero render skips over 43,790 program frames** and **zero encoder skips** in the timed windows. Program output kept its cadence while the page's animation callbacks slipped.

## Frame timing

Each row pools two recordings. Times and renderer CPU are in milliseconds. “Over 50 ms” counts page callback intervals.

### OBS browser source at 30 fps

| Filters | Moment | Page fps | p95 gap | Longest gap | Over 50 ms | CPU ms/frame | OBS skipped/total |
|---|---|---:|---:|---:|---:|---:|---:|
| On | Settled wide | 27.1 | 64.9 | 78.4 | 124 | 8.04 | 0/1,921 |
| On | Camera moves | 24.8 | 74.5 | 103.5 | 265 | 8.93 | 0/2,882 |
| On | Dance party | 24.1 | 75.8 | 107.4 | 262 | 9.59 | 0/2,666 |
| On | Fight | 27.1 | 68.0 | 92.5 | 116 | 8.87 | 0/2,373 |
| Off | Settled wide | 29.6 | 39.3 | 68.4 | 16 | 7.18 | 0/1,921 |
| Off | Camera moves | 24.9 | 77.7 | 100.8 | 218 | 8.79 | 0/2,881 |

### OBS browser source at 60 fps

| Filters | Moment | Page fps | p95 gap | Longest gap | Over 50 ms | CPU ms/frame | OBS skipped/total |
|---|---|---:|---:|---:|---:|---:|---:|
| On | Settled wide | 38.6 | 65.5 | 153.5 | 176 | 7.93 | 0/1,921 |
| On | Camera moves | 23.6 | 83.2 | 121.8 | 454 | 10.59 | 0/2,882 |
| On | Dance party | 21.8 | 83.8 | 115.4 | 436 | 12.10 | 0/2,671 |
| On | Fight | 18.9 | 82.6 | 99.9 | 430 | 13.99 | 0/2,246 |
| Off | Settled wide | 58.9 | 23.5 | 49.2 | 0 | 5.08 | 0/1,920 |
| Off | Camera moves | 40.4 | 53.4 | 83.7 | 141 | 6.96 | 0/2,882 |

### Uncapped Edge with OBS still rendering the club

| Filters | Moment | Page fps | p95 gap | Longest gap | Over 50 ms | CPU ms/frame | OBS skipped/total |
|---|---|---:|---:|---:|---:|---:|---:|
| On | Settled wide | 87.5 | 30.6 | 178.0 | 127 | 6.25 | 0/1,921 |
| On | Camera moves | 41.3 | 121.9 | 280.4 | 188 | 9.25 | 0/2,880 |
| On | Dance party | 43.9 | 100.4 | 175.6 | 232 | 8.93 | 0/2,696 |
| On | Fight | 40.1 | 119.1 | 293.5 | 156 | 10.24 | 0/2,325 |
| Off | Settled wide | 116.6 | 19.7 | 230.7 | 118 | 5.09 | 0/1,921 |
| Off | Camera moves | 48.2 | 94.6 | 267.0 | 214 | 8.28 | 0/2,881 |

### Memory during recording

| Leg | Rig working sets, MiB | Dedicated GPU memory, MiB | System RAM in use, MiB |
|---|---:|---:|---:|
| OBS 30 | 1,998–2,390 | 2,243–2,599 | 18,961–19,286 |
| OBS 60 | 2,239–2,547 | 2,212–2,811 | 18,770–19,130 |
| Uncapped Edge + OBS | 2,713–2,975 | 2,745–3,410 | 19,432–19,751 |

These are sampled minima and maxima on a 6,144 MiB adapter. Memory between snapshots can vary. The published windows had 27–106 walkers at their boundaries. Kick was subscribed and its channel reported offline. The final windows recorded DGG activity and zero Kick messages. Real Kick traffic did arrive during the earlier pilot. Coverage of a busy dual-chat broadcast remains open.

All 72 camera visits reached the requested spot on the measured page. Both party and fight reached their action in every requested show window. The [pooled metrics](logs/m13/summary.json) include repeat-level values and preset exposure. The [raw block files](logs/m13/) retain every measured interval.

## Test conditions

The owner's OBS recorded the club on the RTX 3050 6 GB laptop GPU. The QA copy used the owner's **Angelthump h264 1440p** profile and NVENC H.264 recording settings. The 2560×1440 lobby browser source showed the club on the program output. The owner's existing **Film fullscreen** scene stayed in Studio Mode preview, keeping its Game Capture source active without changing the scene contents. OBS produced 1920×1080 at 60 fps in all three legs. The 30 and 60 labels refer to the rate of the browser source.

VLC played the A18 film from `Z:` with D3D11 hardware decoding. The Matroska header identified a 3840×2160 HEVC track. OBS logged a successful D3D11 shared-texture hook to VLC. Windows GPU counters measured 7.8% video decode for VLC and 24.3% video encode for OBS in a recording spot check. An Edge instance also had DGG chat open. The uncapped test added a foreground 2560×1440 club target to GPU-accelerated, frame-rate-unlimited Edge, with the OBS club source still rendering at 60. Both club pages received the camera and show commands. In that leg the show window ends when both independently cast performances finish, so it can include a short tail after one stage finishes.

Each leg used four independent page loads in **on, off, off, on** order. The server on loopback port 18780 read DGG and Kick directly. Default looks rotated on the production timer. The comparison URL added `&look=off`. Both URLs specified `?hint=0&director=0`. After the pack loaded, each page filled with real chat for at least 60 seconds. The harness checked the viewport, loaded art, crowd, active look and camera director before starting the recording. It disabled automatic shows in page memory for the timed windows.

Each block measured 16 seconds wide and 24 seconds of camera moves. A new peek started every four seconds, with a return to wide after two seconds, through the dance floor, bar, DJ, jukebox, screen and talk group. The two filter-on blocks also measured the full dance party and fight, from the cue through staging and completion. The raw files include actual camera targets, attained zooms, crowd sizes, active presets, show completion and per-window frame gaps.

Page fps is the number of callback intervals divided by their elapsed time. The p95 is the nearest-rank 95th percentile of pooled intervals across the two repeats. Renderer CPU is the CDP renderer main-thread clock delta divided by delivered callbacks. OBS skips are render-frame counter deltas over the same windows. Memory readings were taken at the beginning and end of each recording, outside timed windows. Summed process working sets include shared pages. GPU memory is whole-adapter usage.

The [initial OBS samples](logs/m13/pilot/) exposed a camera interaction. A real VIP's arrival can request its own show even when the automatic camera and event directors are off. It took the camera during timed moves at both OBS rates. For the reported series, a QA-only hook suppresses unsolicited show requests while real chat continues normally. It allows the explicit party and fight cues. All initial OBS blocks are kept separately so those interruptions cannot skew the final comparison.

## What costs time in the page

A separate 30 fps recording test kept the same page and crowd through four repetitions of the six-stop camera route. The order was Star-filter glass, off, off, Star-filter glass. Crowd counts at window boundaries ranged from 122 to 130. With the profiler attached, the filter-on repetitions averaged **12.3 fps** with a **123.0 ms p95** and **18.81 ms** of renderer CPU per callback. The off repetitions averaged **14.3 fps**, **109.5 ms p95** and **17.01 ms** of renderer CPU. All four windows had zero OBS render skips. The diagnosis applies to this preset and crowd. The main timing tables use unprofiled recordings. [Diagnostic intervals and sampled stacks](logs/m13/diagnostic.json)

* **The full-stage cinema filter adds work during zooms.** Star-filter glass grades the entire stage and builds highlight, Gaussian-blur and 5×5 convolution layers before blending them. The matched replay isolates the added cost of applying this preset. It does not time the individual SVG operations. [Filter implementation](club/look.js)
* **Canvas composition persists with the filters off.** Across approximately 96 seconds of diagnostic camera moves, renderer CPU samples attributed **5.39 s** to `compose` and its callees. That function redraws the room base, lights and moving sheets, then updates each walk-behind canvas from the finished room image. The sampled work points to the page's draw and masking operations. [Room compositor](club/index.html#L1558)
* **Positioning speech bubbles is a second recurring cost.** Samples attributed **3.81 s** to `placeBubble` and its callees. For each visible or offscreen speaker bubble, each animation tick reads the element's width and height and then updates its CSS. These layout reads are interleaved with style writes. The profile measures the function as a whole. It cannot assign an individual long gap to a particular read. [Bubble placement](club/index.html#L677)

## Restoration

The rig ran in recording mode only. All 24 recordings across the pilot, final measurements and separate diagnosis were deleted. The owner collection, profile, `user.ini`, `global.ini` and VLC preferences matched their original hashes. The original OBS selections were restored, the QA collection was removed, and the final check found zero surviving tracked or marked processes and zero listeners on the owner or QA ports. The M13 reservation was removed. The live page retained SHA-256 `5b89f4b71e37c404681ade14e513392b12cad94925d83cb0d1f3a16d4888c57e`. [Final restoration](logs/m13/restore-d96a1df1a8be417b93c88fdddca0d2e8.json) · [Process and port verification](logs/m13/process-clearance.json)

Codex session `01a24c7e-78ec-7b42-bba3-0e57092513b1`. Weekly usage at handoff was 57%.

STATUS: DONE

## M13b · Live and QA page comparison

**At the owner's 30 fps setting, B delivered the most consistent camera moves.** B averaged 30.0 fps with a 37.9 ms p95, compared with 24.4 fps and 68.4 ms on live A. The longest move gap fell from 90.5 to 52.7 ms. C averaged 29.5 fps with a 38.9 ms p95 and a 78.3 ms longest gap. B also held 29.7 fps through the dance parties.

At the 60 fps source setting, B raised camera throughput from 20.6 to 44.5 fps and reduced renderer CPU from 11.64 to 6.20 ms per callback. C was faster during the parties, averaging 42.5 fps against B's 25.3. In uncapped Edge, C delivered the highest camera throughput and shortest move tail: 94.6 fps, 38.7 ms p95 and 145.9 ms longest. B's uncapped moves averaged 46.2 fps, below live A's 53.7, while its p95 improved from 111.7 to 79.3 ms. B started its two uncapped move windows with 74 and 91 walkers, versus 56 and 43 on A and 52 and 43 on C. The real crowds and rotating looks limit how much of that difference can be assigned to layer policy alone.

6 Dec 2026 · Claude reserved the shared GPU. The owner-session preflight found OBS, VLC and Blender closed, the A18 film available, and all required ports clear. The live page SHA-256 matched M13. The QA revision was `8919317e5c49b4a4689445dd75246a2dc781586639995c828532d4d324013f70`. [Preflight evidence](logs/m13b/preflight.json)

The run order is **A B C C B A**, followed by one filters-off repeat of B, at each of OBS 30, OBS 60 and uncapped Edge. Reading any pair of production arms in isolation gives an ABBA order. A is the live page, B is QA with `camwc=settle`, and C is QA with `camwc=always`. Each block measures settled wide, six peeks with wide returns, and the dance party using the M13 recording and camera-isolation checks.

Separate held shots record the actual `cam.rz` update, the camera's stillness flag and the next two callback gaps. The held shots are outside the three primary timing windows. The camera spring can still be moving when a standard two-second peek reverses. B records the page's actual re-raster request through its changed raster zoom and layer setting. C supplies the same 0.6-second stillness crossing with its layer kept promoted.

The rig verified the collection, profile, VLC hook, chat subscriptions and served page revisions before timing. Claude owns the shared reservation.

### Frame timing

Figures pool individual callback intervals over the two production repeats. B off has one repeat per leg. FPS is elapsed-interval throughput, p95 uses the nearest rank, and the renderer CPU column divides the Chromium main-thread CPU delta by delivered callbacks. The three timed moments were 16 seconds wide, six four-second camera cycles and the full dance party. Each page had at least 60 seconds to fill with real chat before recording.

All 21 parties reached their action. All 126 peek commands ran and returned to wide. The page chose the DJ as its normal fallback for one talk-group peek on live A at 60 fps. All other peeks selected the requested spot. The primary windows delivered 63,775 page callbacks with **zero OBS render skips across 78,509 program frames** and **zero encoder skips**. Including the supplementary held shots, OBS rendered 95,841 frames with zero skips.

#### OBS source at 30 fps

| Arm | Moment | Page fps | p95 gap (ms) | Longest gap (ms) | Renderer CPU (ms/callback) | OBS skipped/total |
|---|---|---:|---:|---:|---:|---:|
| A · live | Settled wide | 27.6 | 60.9 | 110.1 | 9.13 | 0/1,921 |
| A · live | Camera moves | 24.4 | 68.4 | 90.5 | 10.18 | 0/2,883 |
| A · live | Dance party | 25.6 | 68.1 | 95.6 | 9.90 | 0/2,673 |
| B · settle | Settled wide | 30.0 | 37.9 | 40.8 | 5.79 | 0/1,921 |
| B · settle | Camera moves | 30.0 | 37.9 | 52.7 | 6.38 | 0/2,880 |
| B · settle | Dance party | 29.7 | 38.9 | 88.5 | 7.52 | 0/2,666 |
| C · always | Settled wide | 30.0 | 38.1 | 39.7 | 6.13 | 0/1,920 |
| C · always | Camera moves | 29.5 | 38.9 | 78.3 | 6.68 | 0/2,881 |
| C · always | Dance party | 27.6 | 58.0 | 81.6 | 8.76 | 0/2,669 |
| B · filters off | Settled wide | 30.0 | 37.8 | 38.9 | 4.77 | 0/960 |
| B · filters off | Camera moves | 30.0 | 38.1 | 40.6 | 5.14 | 0/1,441 |
| B · filters off | Dance party | 30.0 | 38.0 | 60.1 | 5.72 | 0/1,329 |

#### OBS source at 60 fps

| Arm | Moment | Page fps | p95 gap (ms) | Longest gap (ms) | Renderer CPU (ms/callback) | OBS skipped/total |
|---|---|---:|---:|---:|---:|---:|
| A · live | Settled wide | 24.9 | 95.5 | 166.8 | 10.72 | 0/1,921 |
| A · live | Camera moves | 20.6 | 91.7 | 160.9 | 11.64 | 0/2,881 |
| A · live | Dance party | 17.8 | 98.0 | 131.0 | 14.11 | 0/2,677 |
| B · settle | Settled wide | 56.6 | 29.1 | 83.8 | 5.42 | 0/1,922 |
| B · settle | Camera moves | 44.5 | 47.9 | 68.0 | 6.20 | 0/2,881 |
| B · settle | Dance party | 25.3 | 74.2 | 114.2 | 10.57 | 0/2,676 |
| C · always | Settled wide | 50.7 | 44.3 | 63.4 | 5.45 | 0/1,921 |
| C · always | Camera moves | 41.6 | 60.2 | 100.5 | 6.43 | 0/2,881 |
| C · always | Dance party | 42.5 | 51.4 | 100.0 | 7.16 | 0/2,670 |
| B · filters off | Settled wide | 55.5 | 34.4 | 56.2 | 6.10 | 0/960 |
| B · filters off | Camera moves | 39.7 | 50.8 | 74.2 | 7.00 | 0/1,441 |
| B · filters off | Dance party | 44.9 | 43.1 | 55.5 | 6.80 | 0/1,335 |

#### Uncapped Edge with the OBS club source at 60 fps

| Arm | Moment | Page fps | p95 gap (ms) | Longest gap (ms) | Renderer CPU (ms/callback) | OBS skipped/total |
|---|---|---:|---:|---:|---:|---:|
| A · live | Settled wide | 103.4 | 16.8 | 254.5 | 5.46 | 0/1,922 |
| A · live | Camera moves | 53.7 | 111.7 | 261.4 | 7.77 | 0/2,881 |
| A · live | Dance party | 50.0 | 96.5 | 204.7 | 8.11 | 0/2,691 |
| B · settle | Settled wide | 90.3 | 44.0 | 132.3 | 5.85 | 0/1,922 |
| B · settle | Camera moves | 46.2 | 79.3 | 218.5 | 8.17 | 0/2,883 |
| B · settle | Dance party | 46.6 | 65.4 | 130.6 | 8.18 | 0/2,683 |
| C · always | Settled wide | 197.0 | 10.3 | 151.3 | 3.60 | 0/1,922 |
| C · always | Camera moves | 94.6 | 38.7 | 145.9 | 4.75 | 0/2,883 |
| C · always | Dance party | 56.9 | 64.8 | 140.8 | 7.15 | 0/2,669 |
| B · filters off | Settled wide | 192.5 | 12.4 | 111.5 | 3.64 | 0/961 |
| B · filters off | Camera moves | 81.9 | 40.1 | 117.0 | 5.40 | 0/1,442 |
| B · filters off | Dance party | 75.0 | 42.6 | 90.8 | 5.65 | 0/1,340 |

### Does the settle re-raster cause a gap?

**At OBS 30, B showed no distinct still-camera hitch in the measured requests. In uncapped Edge, both returns to wide showed a delayed callback.** Every observed B request occurred with the camera still for more than 0.6 seconds and `will-change` set to `auto`. The table gives the larger of the next two callback gaps, in milliseconds, for each independent production repeat. C is measured at the same stillness crossing while its layer remains promoted.

| Leg | B held close | B return to wide | C held close | C return to wide |
|---|---:|---:|---:|---:|
| OBS 30 | 36.0, 37.5 | 38.0, 37.2 | 46.0, 52.5 | 90.2, 37.5 |
| OBS 60 | 19.9, 53.4 | 16.9, 18.3 | 15.2, 48.4 | 20.8, 63.9 |
| Uncapped Edge | 4.5, 28.2 | **61.9, 81.9** | 15.3, 8.5 | 17.5, 6.5 |

The two uncapped B return-to-wide gaps were the **second** callback intervals after the request. The medians of their surrounding samples were 17.7 and 14.3 ms. The corresponding B filters-off return peaked at 7.9 ms in its single repeat. This makes a settle-related hitch plausible on uncapped returns. Page callbacks identify the timing of the request, while the actual GPU raster completion time was unmeasured.

At OBS 60 the two B party requests coincided with 78.7 and 93.0 ms gaps. Nearby medians were already 65.8 and 71.3 ms. The B filters-off held return also had a 74.2 ms gap. Across **all** standard six-peek move windows, B issued **zero** settle re-raster requests, including during its 218.5 ms uncapped gap. The old per-move promotion toggle and the held-shot re-raster cannot explain that QA-page stall. The A-to-QA comparison bundles the bubble, holdout and camera changes, so it does not separate their individual gains. [Per-request callback gaps and local baselines](logs/m13b/summary.json)

The single B filters-off repeat reached 30.0 fps in all three moments at the owner’s rate. In uncapped Edge it delivered 81.9 fps during moves versus 46.2 with Auto look. At OBS 60 it delivered 39.7 fps during moves versus 44.5 with Auto look. The blocks had independently arriving crowds and different preset exposure. The raw files preserve both.

### Walk-behind checks on B

Both crops show real chatters who moved into place naturally on the 30 fps QA page. After the recording stopped, the harness paused the animation and captured the same region with the walker and foreground piece individually shown or hidden. An emote pixel counted as concealed only when the walker was distinguishable without the prop and revealing the prop replaced that pixel with the prop-only color. The delivered crops use 2× nearest-neighbor enlargement.

| Foreground piece | Walker / prop depth | Concealed emote pixels | Visible emote pixels | Capture |
|---|---:|---:|---:|---|
| Street rail 1 | 916 / 944 | 358 | 166 | [Rail, 2×](logs/m13b/occlusion/palm-rail-2x.png) |
| Bar island | 422 / 432 | 115 | 291 | [Bar, 2×](logs/m13b/occlusion/bar-2x.png) |

The counts use only pixels that meet the color-difference thresholds. The [four control states per crop](logs/m13b/occlusion/controls/) retain the original capture resolution.

### Evidence and restoration

The measured page windows had 19–112 walkers at their boundaries. DGG was active and the subscribed Kick channel was quiet, with up to one Kick message counted on an individual page. Rig working sets ranged from 2,118 to 3,373 MiB. Whole-adapter GPU memory ranged from 2,197 to 3,392 MiB on the 6,144 MiB adapter. These are recording-time snapshots outside the timed windows. [Raw blocks and evidence](logs/m13b/) · [Served revisions](logs/m13b/pages.json) · [Verified 4K HEVC track](logs/m13b/film.json) · [NVENC and VLC game capture](logs/m13b/recording-setup.json)

The final checks confirmed both tested page hashes and all five original OBS/VLC configuration hashes. The rig restored the owner's profile and collection selections, removed the QA collection, and deleted all 21 recordings. Both process snapshots cleared, along with the QA and owner live ports. Claude owns removal of the shared reservation. [Restore receipt](logs/m13b/restore-1e6283ccdfcc4b8eb4f41d348dfb3697.json) · [Process and port clearance](logs/m13b/process-clearance.json)

6 Dec 2026 · Codex session `01a24c7e-78ec-7b42-bba3-0e57092513b1` · Weekly usage at handoff 60%.

STATUS: DONE
