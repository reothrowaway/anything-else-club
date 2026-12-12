# E1 · Live WebGL sunset

## Fix round 1

12 Dec 2026 · `astra-e1` · base `db65aa2` · local follow-up to the independent Opus review

**Live is now the default in this worktree.** Open `/?everyone=1` and use End. `?ending=live` remains an alias. `?ending=video` and a custom ending folder retain the existing player. The movie files stay available for fallback. No hosting or panel change.

### Review material

* [Movie left, live right](qa-out/r1/compare/E1-sunset.mp4) · [clock trace](qa-out/r1/compare/sync.json).
* [Continuous beach → sunset → beach](qa-out/r1/return/E1-return.mp4) · [walker and landing checks](qa-out/r1/return/return.json).
* [Five moments and 4× details](qa-out/r1/moments/overview.png) · [Extra shoreline comparisons at 7.6, 11.6, 13.5, 15.6 and 17.1 s](qa-out/r1/moments/shoreline.png). For each full-frame pair, the third image enlarges the 240 × 135 window with the highest summed absolute RGB difference. The test clock was outside the stage. [Matched movie frames and crop origins](qa-out/r1/moments/comparisons.json).

| Shot | Live seconds | Reference | WebGL | Difference |
|---|---:|---|---|---|
| Beach | 0.431 | [Movie](qa-out/r1/moments/01-start-1-movie.png) | [Live](qa-out/r1/moments/01-start-2-live.png) | [4×](qa-out/r1/moments/01-start-3-detail.png) |
| Turn | 10.764 | [Movie](qa-out/r1/moments/02-mid-1-movie.png) | [Live](qa-out/r1/moments/02-mid-2-live.png) | [4×](qa-out/r1/moments/02-mid-3-detail.png) |
| Sun path | 20.266 | [Movie](qa-out/r1/moments/03-glitter-1-movie.png) | [Live](qa-out/r1/moments/03-glitter-2-live.png) | [4×](qa-out/r1/moments/03-glitter-3-detail.png) |
| Banner shot | 30.534 | [Movie](qa-out/r1/moments/04-banner-1-movie.png) | [Live](qa-out/r1/moments/04-banner-2-live.png) | [4×](qa-out/r1/moments/04-banner-3-detail.png) |
| Loop | 54.166 | [Movie](qa-out/r1/moments/05-loop-1-movie.png) | [Live](qa-out/r1/moments/05-loop-2-live.png) | [4×](qa-out/r1/moments/05-loop-3-detail.png) |

### Changes and checks

* The approved camera and pack path are unchanged. `node blender-e1/check.mjs` passed the 1,290 samples, 5,164 rays, 10,402 visible landmark projections and loop joins. Max ray error was 0.003203 px. The camera's mixed projection width now determines each cutout's footprint in 1080p stage pixels. The beach actors, boombox, guard, binoculars, ball and disc fade between 150 and 235 px tall, with an additional width limit for wide sheets. They also fade near the bottom of the picture and over seconds 5.25–8.25. The same calculation runs in reverse. The couple has separate paths. Shadows, rings, labels and reflections follow the fade.
* Names use the ordinary page occlusion check again. A ray through the projected body also checks the large faces of the tower and canopies as the camera moves. The [live draw trace](qa-out/r1/moments/trace.json) recorded zero beach tags from 8.25 s to the couple entrance. The first displayed title frame at 27.567 s had opacity zero. The [title tests](qa-out/r1/moments/marks.json) switched to Starting soon, none and Stream ending. End during reverse resumed from 2.299 s and reached 3.379 s after about 1.1 s. Club and Restart cleared the live camera. The couple selection checks that the same object is still registered under its key and fills vacancies from current real walkers.
* Both surf meshes retain the original shape keys. A cross-strip mask feathers and narrows the run-up, with uneven transparency and color sampled from the 4.5 s loop shot. Lavender backwash near RGB (225, 200, 223) and pearl foam near (255, 245, 250) let the underlying water and sand show through. The stronger pink, gold and parasol streaks use a world-space offshore axis reconstructed from the movie and the exported torch positions. The lights now stay on the water as the camera turns, fading before the banner loop. The live view remains sharper than the movie, with distinct wave facets and no movie motion blur. The repaired wedge remains absent.
* The walker path, projected labels, couple samples and life sheet lookups reuse storage. Beach counts and the quietest eligible departure no longer copy and sort the crowd each frame. Warm-up checks the renderer's actual linked programs in their target and canvas color spaces. A failed link releases the scene resources, restores renderer state and selects the existing movie. A QA-only injected shader error in `qa-out/fallback.mjs` reached the movie at 1.66 s with playback active. The same test checked explicit video and a supplied folder. [No page errors or warnings](qa-out/r1/fallback/errors.json). This verifies fallback selection and startup. The earlier Stage 2 movie decode limitation still applies.

### Memory and loading

The page prepares the pack at beach-ready time, including on an ordinary club load. A cold live viewer requests **21,688,028 bytes** for the manifest and four binaries (~21.69 decimal MB or 20.68 MiB before transport overhead). A successful live start requests neither the movie pair nor the anchor grid. The coast, sky, animated surf and noise take about 21 MiB of GPU buffers and textures, plus the small shadow index and shared actor art. The separate 960 × 540 reflection target adds ~4 MiB. The color and depth target adds ~4 / 16 / 28 / 63 MiB at 540p / 1080p / 1440p / 4K. Total additional GPU allocation is roughly **29 / 41 / 53 / 88 MiB**, respectively, plus driver overhead. CPU-side source arrays also retain roughly the pack size. Targets and art remain resident for the next switch. These are allocation estimates. Device-wide samples also include the rest of the room and Edge.

Removed the unused `draft.bin` and `sky.bin` (16,779,164 bytes together). Neither was listed in the full-look manifest or checksums. I verified all five remaining payloads against `checksums.json` and added the E1 pack to the Git allow-list. The existing deploy discovery already sees its directory in `3d-ending.js`.


### Real-time recordings

Both recordings use the main checkout’s Q1 `drive.mjs`, guarded headless Edge, `rec.start()` and `rec.stop()` on port 18786. Both use the ordinary page with real chat, the director off and 1080p selected. No frame stepping or retiming.

* The 59.1 s comparison includes the fade, 32 s move, two 11 s loops and the beginning of the next pass. The left pane uses the original MP4 bytes as Blob URLs in the QA page only. The right pane runs the default WebGL path. Media time vs live time during the move differed by 0.2 ms median, 0.8 ms p95 and 3.2 ms maximum between 0.3 and 31.95 s. These are clock readings. The player reported zero dropped frames in the reference move and one in the reference loop. [Page log](qa-out/r1/compare/errors.json).
* The 107.2 s continuous return turns at 49.44 s of ending time with `Beach.ending.play(-1)` and keeps recording through the handoff. All **7/7** original beach walkers, including two en route, had the same object identity, spot key and coordinates at handoff. Maximum error was **0 px**. There were 43 more arrivals, zero remaining couple costumes and no crowd event. At the end the beach was active, the sunset inactive at 0 s, and there were no video elements. [Page log](qa-out/r1/return/errors.json).

### Timing after the fixes

I checked `nvidia-smi` for Blender before each leg. The RTX 3050 Laptop GPU has 6 GB. These were separate runs of the default live path, after the room and beach were ready, with recording off. The Q1 driver ran with `FPS0=1` and the page used `fps=30` or `fps=0`. I measured intervals at `Beach.step` after the page cap with `performance.now()`. Open rates count submitted updates. They do not measure displayed frames. The first interval of each phase counts, including the switch from the beach, fade, full 32 s move and at least one full 11 s loop. The numbers after @ are wall seconds from the first ending update, including the fade. Programs are counts before switching, at first positive time and at the end. Walkers are counts at the switch and at the end.

[Per-leg summary and first six intervals](qa-out/r1/timing/summary.json) · [Page errors](qa-out/r1/timing/errors.json). All six legs cleared the loop wrap with zero page errors. GPU utilization and total device memory were sampled every 2.8 s. The peak device-wide readings at 1440p were 1,962 / 2,089 MiB and at 4K were 2,422 / 2,630 MiB (30 / open).

| Raster | Cap | Switch max ms | Move fps | p95 ms | Move max ms @ s | Loop fps | p95 ms | Loop max ms @ s | GPU median / peak % | Programs | Walkers |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| 960x540 | 30 | 48.3 | 29.98 | 40 | 45.9 @ 3.71 | 30.03 | 41.3 | 42.6 @ 42.58 | 36 / 43 | 102 / 102 / 102 | 5 / 29 |
| 1920x1080 | 30 | 42.5 | 30.01 | 40 | 52 @ 17.11 | 29.99 | 40.7 | 42.5 @ 37.31 | 23 / 42 | 108 / 108 / 108 | 11 / 36 |
| 2560x1440 | 30 | 55.4 | 29.97 | 39.7 | 68 @ 6.41 | 30 | 41.4 | 43.5 @ 41.14 | 30 / 39 | 109 / 110 / 110 | 9 / 36 |
| 2560x1440 | Open | 123.5 | 1022.18 | 1.8 | 213.2 @ 29.43 | 1034.01 | 2.1 | 33.4 @ 36.94 | 99 / 100 | 110 / 110 / 110 | 10 / 34 |
| 3840x2160 | 30 | 41.8 | 29.99 | 39.8 | 48.2 @ 30.61 | 30.01 | 40.9 | 42.8 @ 41.28 | 32 / 51 | 108 / 108 / 108 | 14 / 30 |
| 3840x2160 | Open | 323.5 | 504.45 | 10.6 | 641.7 @ 30.18 | 522.98 | 5.3 | 124.5 @ 34.02 | 100 / 100 | 109 / 109 / 109 | 7 / 27 |

The cap held **29.97–30.03 fps on average** with GPU headroom. There were individual late frames, including a 68 ms move frame at 1440p. At 4K the first six move intervals were 38.1, 37.5, 21.6, 38.6, 37.8 and 37.9 ms. With the cap off, GPU use reached 100% and there were severe isolated stalls. The two longest move intervals coincided with the title and couple portion of the shot, without an increase in the program count during either open run. The capped 1440p run gained one program around the transition.

I repeated those three legs with GPU polling off, logging WebGL shader source and link calls after warm-up. [Repeat summary](qa-out/r1/repeat/summary.json) · [Page errors](qa-out/r1/repeat/errors.json).

| Raster | Cap | Switch max ms | Move fps | p95 ms | Move max ms @ s | Loop fps | p95 ms | Loop max ms @ s | Links | Programs | Walkers |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| 2560x1440 | 30 | 48.8 | 30 | 40.6 | 44.7 @ 7.63 | 29.98 | 42.4 | 44.8 @ 41.77 | 0 | 98 / 98 / 98 | 27 / 90 |
| 2560x1440 | Open | 110 | 762.68 | 2.1 | 26 @ 14.22 | 688.48 | 2.2 | 6.8 @ 38.63 | 0 | 108 / 108 / 108 | 29 / 89 |
| 3840x2160 | Open | 278.5 | 484.25 | 4.9 | 449.3 @ 10.74 | 523.87 | 2.9 | 41.5 @ 44.96 | 0 | 107 / 107 / 107 | 26 / 90 |

All three repeats finished without page errors. No shader source submissions or program links occurred after warm-up in any repeat. The extra program in the first capped run did not recur, so its origin is unresolved. The 1440p open move improved to a worst interval of 26 ms. **Uncapped 4K still stalled** at the switch and at a different point in the move, even without the sampler. The data do not establish the cause. For streaming I recommend the 30 fps cap. The earlier 60 fps and paired movie measurements below are from Stage 2.

### Handoff

Both 1920 × 1080 H.264 recordings decoded end to end at 30 fps in FFmpeg with `-xerror`. I checked the skim, shoreline highlights, loop and landing in the recordings. The review material stays local under `qa-out/r1/` because it contains real chat. Guarded browser sessions finished and I stopped the verified server by PID 36816. Port 18786 had no listener afterward. The four changed JavaScript files passed `node --check`. The branch is ready for independent review. No push or deployment.

Git could not create the worktree index lock under the main checkout. Left the eight changes unstaged for Claude per the brief. Include `.gitignore`, `NOTES-E1.md`, `club/3d-{beach-life,beach,crowd,ending}.js` and both deletions in `club/art/ending3d-a/`.

---

## Archive · Original Stage 2 at db65aa2

The default, draft files and Git instructions below describe the earlier build. Fix round 1 supersedes them.

12 Dec 2026 · Stage 2 · `wt/e1` on `astra-e1` · follows the approved motion draft `6305852`

The owner approved the camera with “Looks ok”. The full look is ready for Claude's independent Opus review and the owner's comparison. Keep the movie default. No panel changes, release, upload, PROGRESS edit or changes to the regular club.

## Local review

* [Movie left and live WebGL right](qa-out/full/E1-sunset.mp4) · 1920 × 1080. The left pane plays the supplied source MP4s directly. The title, chatters, heart, aircraft, birds, boat and dolphin are separate layers in the club and appear only on the live side. Both panes show the full composition.
* [Live beach, forward trip and reverse to the beach](qa-out/return/E1-return.mp4) · no cut or clock manipulation. [Handoff measurements](qa-out/return/return.json).
* [Five three-image comparisons](qa-out/moments/) · full frames retain all 1920 × 1080 source pixels below the label. Each detail compares the same 240 × 135 window side by side, enlarged exactly 4× by nearest neighbor. The selection maximizes the sum of absolute RGB differences over **all** windows, including the live actors and graphics. The counter above the test viewport records the displayed timeline in milliseconds. It is outside the stage. FFmpeg decoded the nearest reference frame at 30 fps. [Times, frame indices and crop origins](qa-out/moments/comparisons.json).
* [Switch and move traces](qa-out/paired/) · no screenshots or recording during the paired trials. [Per-frame camera result](qa-out/camera-check.json), [CSV](qa-out/camera-check.csv). All QA material containing real chat stays in the ignored local folder.

[Contact sheet](qa-out/moments/overview.png) · [Dolphin, pelicans and sailboat](qa-out/moments/t5.png)

| Moment | Live clock | 1 | 2 | 3 |
|---|---:|---|---|---|
| Beach | 0.419 s | [Movie](qa-out/moments/01-start-1-movie.png) | [WebGL](qa-out/moments/01-start-2-live.png) | [4×](qa-out/moments/01-start-3-detail.png) |
| Mid-move | 10.783 s | [Movie](qa-out/moments/02-mid-1-movie.png) | [WebGL](qa-out/moments/02-mid-2-live.png) | [4×](qa-out/moments/02-mid-3-detail.png) |
| Sun path | 20.251 s | [Movie](qa-out/moments/03-glitter-1-movie.png) | [WebGL](qa-out/moments/03-glitter-2-live.png) | [4×](qa-out/moments/03-glitter-3-detail.png) |
| Banner shot | 30.551 s | [Movie](qa-out/moments/04-banner-1-movie.png) | [WebGL](qa-out/moments/04-banner-2-live.png) | [4×](qa-out/moments/04-banner-3-detail.png) |
| Loop | 54.157 s | [Movie](qa-out/moments/05-loop-1-movie.png) | [WebGL](qa-out/moments/05-loop-2-live.png) | [4×](qa-out/moments/05-loop-3-detail.png) |

## Integration

* `/?everyone=1&ending=live` opts into the live implementation. End goes through the normal panel command, trip to the beach, landing camera and show cancellation. `window.Beach.ending.play(-1)` reverses an active sunset. `play(1)` resumes from its present time. At the start of the fade it hands control to the normal beach mode. Both the unqualified page and `?ending=video` retain the movie path. Preparation failures also select the movie.
* The signed clock starts at −1.4 s during the beach blend. The M27 move occupies 0–32 s. The camera settles at 27.5 s, the title strikes and the pair enters. The M17 loop repeats every 11 s. Reverse retraces elapsed time including time spent watching the loop. The panel rename and reverse command belong to Claude's separate item 6.
* `club/3d-ending.js` keeps the approved Blender-space camera, local −Z rays, mixed parallel and perspective projection and interpolated samples. The opening reprojects the page's animated beach pack with the live beach model's registration and depth test. The plate falls away as the camera turns. The coast uses the M27 mesh, color attributes, sunset panorama, directional shading, projected shadows, swaying foliage, moving fire and two M17 surf strips driven by their shape keys. Water uses angular glitter near the horizon and animated world-space wave bands nearby, with a bright sun path, torch streaks, neon, reflected geometry and a separate reflection pass for people. The color pass is at the selected resolution with nearest presentation and a small bright-pass glow.
* `club/3d-beach.js`, `club/3d-crowd.js` and `club/3d-test.js` keep the existing walkers and their animated textures. World cutouts, tower lookout and binoculars, boombox, volleyball and disc share the depth test with the coast. The shader clips waders at the waterline. Only captions and speech use projected positions. During the move, in-progress routes are sampled without consuming the waypoints or changing the reserved spots. New real chat arrivals take free places. The visible ball and frisbee trajectories are retained in a bounded history for reverse. The couple wears ComfYEE and pepoComfy, follows paths intersected with the actual bank and returns to their previous costumes. The animated emote frames and chat traffic continue to run live.
* `club/3d-beach-life.js` samples the existing life-a sheets by time. The sailboat repeats on the 11 s surf cycle. The first banner plane starts at 36 s, pelicans at 40 s and the dolphin jumps at 47 s. Gulls glide and bank above them. The title, heart, boat and wildlife all unwind with the same clock. The approved assets for the title and wildlife remain composited over the shot.
* This is a real-time approximation of the approved render. The most visible differences are the absence of movie motion blur, the distribution of glitter and small wave crests, the stylized lighting and shadows, and the intentional removal of the peach wedge. Individual animated emote pixels, chat arrivals and random beach life will differ across runs.

## Pack and reproducibility

Use the Stage 1 camera exports below. With no Blender running, run the same background Blender command on the **copy** `qa-out/main.blend`, substituting `blender-e1/coast.py` for the draft exporter. It asserts the approved camera bytes, stitches the four cove apron points in memory, omits the detached offshore facets and writes only the E1 pack. The offline couple projection reads the shipped paths once. No ending video or anchor grid is fetched by the live runtime. No changes were made to the original masters or the existing club packs. Export scripts remain worktree-local as in Stage 1.

* Include the three new, ignored-by-default binaries `club/art/ending3d-a/{coast,panorama,surf}.bin` with the changed E1 manifest and checksums. The two Stage 1 files `draft.bin` and `sky.bin` remain untouched and unused. The Stage 1 commit preserves that draft's manifest.
* 479,225 coast vertices, 630,667 triangles, two 1,870-vertex surf strips and a 3072 × 480 sky. The active binaries total 20.68 MiB. Estimated additional GPU storage includes about 20.2 MiB of coast and sky, about 0.4 MiB of noise and dynamic surf, a 960 × 540 reflection target (~4 MiB), a small extra index buffer for shadows and a color/depth target (~4 / 16 / 28 / 63 MiB at 540 / 1080 / 1440 / 2160). CPU typed arrays retain roughly the pack size. These are allocation estimates, excluding driver overhead and shared page art.
* `node blender-e1/check.mjs` passed again with the pack hashes, all 1,290 samples, 5,164 ray probes, the move-to-loop join and loop wrap. Max ray error was 0.00321 px. Stage 1's speed, turn and landmark results still apply. The actual camera code and `camera.bin` are unchanged.

## Real-time review and controls

The isolated server used port 18786, absolute `CLUB_STATE` under `qa-out/state`, live DGG and Kick connections, and no demo traffic. Individual arrivals by source were not counted. Headless Edge used `tools/edgeguard.mjs`, `MSYS_NO_PATHCONV=1`, `BASE=http://127.0.0.1:18786`, `PAGE=/` and `QUERY=everyone=1&director=0&label=0&ending=live&px=1`. The QA scenarios sent panel commands and used the page's ordinary beach reload to land without repeating the park trip. Director was off for a consistent launch. The videos used the unmodified main checkout's `drafts/q1/drive.mjs` with `qa-out/full.mjs` and `qa-out/reverse.mjs`. Both used only `rec.start()` and `rec.stop(...mp4)`. No seeks, synthetic clock or edit. Both are H.264 1920 × 1080 at 30 fps.

* The comparison is 59.00 s. The player on the left receives the source MP4 bytes as local blobs to prevent network starvation. The live implementation requests neither video. [Clock trace](qa-out/full/sync.json) shows 9.1 / 9.5 / 9.6 ms median / p95 / max absolute offset for live seconds 0.3–31.95. These are playback clocks, not measurements of simultaneous display. Edge reported 0 main and 1 loop frame dropped at capture end. The recording reached live second 56.61. Restart returned to club. SHA-256 `572f407ac9fa808cd561d1a0c7764c69089f288aaeb385d3e3cc8b71949768bf`.
* The reverse recording is 107.73 s. It turns around about 53 s into the recording, at sunset time 49.5245 s. All 25 original walkers (23 settled and two on the way) had the same object identity, x, y and spot key at the handoff. Max error 0 stage px. The return included 47 new real-chat arrivals. No remaining couple costumes, no video elements, no show or Quickdraw observed. The clock decreased monotonically from the turn through the reverse fade. The last three seconds show normal motion and chat on the live beach. SHA-256 `1fa1a9dedecfecc4f563d3f56fa9670892d2ccf5a6a88153c1db9d2f3d3587fe`.
* [Panel checks](qa-out/moments/marks.json) switched the title during the loop to [Starting soon](qa-out/moments/soon.png), [none](qa-out/moments/none.png) and back to [Stream ending](qa-out/moments/ending.png). The brightness varied with time. End while looping restarted the move, Club during the replay entered toClub and deactivated the live renderer, and Restart returned to club. The recording and still runs reported zero page errors or warnings.

## Timing at 1920 × 1080

NVIDIA GeForce RTX 3050 6GB Laptop GPU. Checked `nvidia-smi` and no Blender before the run and checked the GPU again for each case. No simultaneous GPU job, recording, OBS, screenshot or rendering test. All six rows below ran in the same Edge session with page reloads, movie then live at each cap. The driver disabled browser vsync and its frame limit (`FPS0=1`), and the page used `fps=30`, `60` or `0`. The 30 movie case used the default route, 60 and uncapped used explicit video. Live used the opt-in. Walker populations vary because chat is real.

**Decoder limitation.** On this headless Edge setup, the usual accelerated video path repeatedly stopped advancing with readyState 2 during WebGL texture playback, including with fully local bytes. See [original runs](qa-out/timing2/) and [blob repeat](qa-out/decode/). The standalone reference played through in the comparison. For a complete paired measurement, `qa-out/drive-cpu.mjs` is a QA-only copy of Q1 with corrected relative paths and `--disable-accelerated-video-decode` for both paths. The actual WebGL GPU remained enabled. `qa-out/paired.mjs` used the normal page movies and set preload to auto before the switch. No playback code change was made to force this result. The table measures the movie with **software decoding**. It cannot predict normal hardware-decoder cost.

Intervals are successive actual page updates at Beach.step, after the frame cap. Switch starts at the first ending update including the interval from the preceding beach update, through the blend and until positive timeline time. Move is then through the last ending update before ended. Loop samples cover about four seconds. Times after @ are seconds from switch. The GPU column shows median / max whole-device utilization percent sampled every 2.8 s. Programs are renderer counts on beach / first motion / end. Crowd counts are at switch / end. [Summary and first-frame samples](qa-out/paired/summary.json).

| Path | Cap | Switch fps | Worst switch ms @ s | Move fps | p95 ms | p99 ms | Worst move ms @ s | Loop fps | GPU % | Programs | Crowd |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| Live | 30 | 29.83 | 42.5 @ 1.07 | 30 | 40.3 | 41.3 | 46.1 @ 28.24 | 30.02 | 38 / 46 | 107 / 107 / 107 | 21 / 56 |
| Movie | 30 | 29.84 | 40.8 @ 0.04 | 29.99 | 40.8 | 41.7 | 58 @ 14.77 | 30 | 38 / 45 | 91 / 92 / 93 | 6 / 23 |
| Live | 60 | 59.56 | 26.2 @ 0 | 60.01 | 21.3 | 22 | 24.3 @ 32.85 | 60.04 | 35 / 46 | 109 / 109 / 109 | 21 / 60 |
| Movie | 60 | 59.52 | 27.3 @ 1.49 | 60.02 | 21.9 | 22.7 | 26.4 @ 17.48 | 59.99 | 35 / 43 | 97 / 98 / 98 | 15 / 57 |
| Live | Open | 417.7 | 10.5 @ 1.2 | 1132.46 | 1.4 | 2.7 | 14.1 @ 7.42 | 1051.17 | 94 / 99 | 110 / 110 / 110 | 18 / 42 |
| Movie | Open | 457.4 | 8.7 @ 0.95 | 475.35 | 2.9 | 3.9 | 17.3 @ 24.78 | 381.89 | 68 / 72 | 97 / 98 / 98 | 15 / 51 |

| Path | First six switch intervals (ms) | First six motion intervals (ms) |
|---|---|---|
| Live 30 | 40.4 / 33.4 / 22.4 / 39.4 / 40.3 / 22.5  | 21.9 / 37.5 / 38.3 / 40.9 / 19.7 / 38.8 |
| Movie 30 | 38.3 / 40.8 / 21.5 / 30.3 / 33.3 / 33.4  | 39.7 / 21.7 / 39.3 / 21.4 / 38.1 / 40.3 |
| Live 60 | 26.2 / 10.3 / 22.2 / 3.6 / 20.8 / 23.7  | 2.6 / 18.8 / 18.9 / 22.1 / 19 / 2.8 |
| Movie 60 | 17.5 / 16.1 / 17.2 / 16.3 / 17.3 / 15.9  | 20.8 / 3.4 / 20.8 / 20.6 / 20.8 / 2.5 |
| Live open | 3.5 / 5.1 / 3.7 / 2.6 / 2.5 / 2.4  | 1.2 / 1.3 / 0.9 / 1 / 1 / 0.9 |
| Movie open | 3.3 / 4.2 / 4.9 / 3.3 / 3.8 / 4.7  | 2.4 / 4 / 2.8 / 2.2 / 2 / 2.5 |

Live sustained the target rate with headroom. It averaged 30.00 fps during the capped move and 60.01 at 60. The 30 cap still had uneven pacing and a 46.1 ms worst interval. The uncapped results represent headless page submissions, not display refresh rates or guaranteed stream fps. The live shader count was stable in all three trials. The initial prototype warmed only a render-target variant, creating a program at the switch. The revised warm pass uploads the targets, meshes and actor shaders and explicitly compiles the final canvas variant before the fade. The [standard-driver 30 run](qa-out/decode/live30.json) also averaged 30.00 during the move with stable programs and 44% peak sampled GPU use. Movie main-frame drops in the paired trials were 9 / 0 / 4 of 960 at 30 / 60 / open.

## Verification and handoff

The four resolution runs passed with zero page errors or warnings through the whole move and past the 11 s wrap. The additional [resolution checks](qa-out/sizes/errors.json) used Shift+P on one page. Final sampled times were 43.94 s at 2560 × 1440, 43.97 s at 3840 × 2160 and 43.93 s at 960 × 540. The low setting presents its 960 × 540 target on the 1920 × 1080 canvas. There were no video elements in these live runs. The 1080p run is the comparison and return above. Full FFmpeg decode with `-xerror` passed on both recordings. All five modified JS modules passed `node --check` and `git diff --check` passed. The test server was stopped by its verified PID 32612. No listener remained on 18786 or Q1 Edge profile running. Weekly usage was 20% at the last check.

The worktree sandbox denied creation of the Git index lock under the main checkout. Left uncommitted for Claude per the brief. Include these files only.

* `NOTES-E1.md`, `club/3d-ending.js`, `club/3d-beach.js`, `club/3d-beach-life.js`, `club/3d-test.js` and `club/3d-crowd.js`. The small crowd hook suspends route consumption and projects names and bubbles from the live camera.
* `club/art/ending3d-a/manifest.json` and `club/art/ending3d-a/checksums.json`, plus force-add **coast.bin, panorama.bin and surf.bin** from that same directory. The pack folder is ignored for new files. The new exporter is `blender-e1/coast.py` next to the local original scripts. Keep the local QA files, Blender copies, scripts and all chat captures out of the public tree.

Claude runs the independent read-only review and shows the comparison to the owner. The opt-in remains in place pending their decision.

---

# E1 · Sunset camera motion draft

12 Dec 2026 · Stage 1 · Codex session `01a26c46-c46b-7b01-ac1f-0c9ce90237a1` · `wt/e1`, branch `astra-e1`, base `75ec85f`

## Owner review

[Watch the real-time comparison](qa-out/compare/E1-motion.mp4). Judge the camera track, framing, pace and stop. The left pane plays the approved ending and loop directly. The right pane runs the live 3D page with the panel's ending command and real chat. Both panes show the full 16:9 image. The movie has no chat or title baked in. The draft keeps the page's overlays.

The left pane holds on frame one while the right fades from the beach. The counter starts when both move. Look at the court and tower during the change of lens, the torch during the turn, the horizon as the sun comes into view, and the palm tips when the camera settles. The peach wedge on the movie side around 20 seconds is the original QA5 #8 defect.

## Camera check

[Full 30 Hz trace](qa-out/camera-check.csv) · [Summary](qa-out/camera-check.json) · [Checker](blender-e1/check.mjs)

* The move plays Blender 1–960 for 32 seconds. The loop plays 961–1290 for 11 seconds, matching the M17 encoder. The loop copy's frame 960 was sampled separately and compared with the last move frame. Their quaternions have opposite signs but identical orientation. The exporter aligns signs before writing the path. Frame 826 at 27.5 seconds begins the stationary banner shot.
* The camera is new. No source keys or actions were edited. The masters use a custom Cycles ray shader. Its animated lens is `aperture_mix`, not a focal length in millimeters. The width at forward distance d is `40.42105263157895 × (1 − mix) + 1.24973870381865 × mix × d` meters. The homogeneous projection uses this width directly, including the orthographic opening and the 8 m ray setback. The lens leaves zero at frame 45 and reaches one at 216. Between samples the camera interpolates position and lens linearly and orientation by shortest-arc slerp.
* The checker uses the same three.js camera as the page. It measures all 1,290 frames and one more step across the wrap. Four source rays per frame at depths 2, 6, 20 and 115 m give 5,164 comparisons. Worst residual at 1920 × 1080 was 0.00321 px (frame 304). An independent comparison with 50 registered beach spots including the lifeguard in the shipped `anchors.json` gave 10,402 visible observations and a maximum 0.00804 px error (wading-6 at frame 402). These are projection checks. Rasterization, video presentation time and motion blur can differ.
* Speed and turn rate vary continuously through the peaks. The largest speed change is surrounded by changes of 0.0215 and 0.0215 m/s. The largest turn-rate change has neighbors of 0.1512 and 0.1506°/s. No isolated jump. The last move to first loop step and the loop wrap both measure zero translation and rotation. CSV deltas are changes in rate over one 1/30 s step. The final row repeats frame 961.

| Measurement | Peak | Frame |
| --- | ---: | ---: |
| Speed | 3.14821 m/s | 418 |
| Turn rate including roll | 21.93129°/s | 349 |
| Absolute speed change | 0.02218 m/s | 725 |
| Absolute turn-rate change | 0.15171°/s | 219 |
| Velocity vector change | 0.13457 m/s | 321 |
| Angular velocity vector change | 0.17498°/s | 214 |

## Implementation and reproduction

* The movie remains the default. `?ending=video` uses that same pack and older custom folder URLs still work. `/?everyone=1&ending=live` loads [3d-ending.js](club/3d-ending.js) and [ending3d-a](club/art/ending3d-a/manifest.json) on the 3D page. The draft runs from elapsed wall time without a movie player. Its camera clock is exposed as `Beach.ending.play(1)` or `Beach.ending.play(-1)`. The comparison scenario alone adds two separate reference video elements.
* The draft renders the evaluated beach, club, banks, surf silhouettes and palms of the M27 copy in Blender world coordinates with flat colors. Its simple water follows the sun bearing. The reduced sky panorama is from the master. F3's repair is applied in memory during export. Apron vertices 1–4 take the lowered bank heights at matching XY. The detached offshore wind-ripple islands are excluded. The masters, shipped movies, regular club and existing art are untouched.
* Blender 5.2.3 ran in background mode for export only after checking `nvidia-smi`. Copy the M27 ending-h and M17 final-06-loop masters into `qa-out/main.blend` and `qa-out/loop.blend`. From this worktree run Blender with `-b --factory-startup --disable-autoexec <copy> --python-exit-code 1 -P blender-e1/camera.py` on each, then `blender-e1/draft.py` on the main copy. Run `node blender-e1/check.mjs` to verify the pack hashes, registration, rate limits and joins. The check reads the original M27 reference heights from the main checkout. Full source hashes are in the manifest.
* The draft has 481,703 vertices and 633,113 triangles. Geometry, panorama and path total 16.04 MiB in binary files. The position, color, index and sky buffers take about 16 MiB on the GPU plus a color and depth target (about 16 MiB at 1080p or 63 MiB at 4K with 4 bytes each per pixel). These are allocation estimates. The draft still uses the existing 13.9 MB anchor file.

## Real-time QA

The local server used port 18786 and `CLUB_STATE=wt/e1/qa-out/state` (absolute). DGG connected and Kick subscribed. No demo chat. Traffic by source was not measured. Headless Edge used the main checkout's `drafts/q1/drive.mjs`, its Edge guard, `MSYS_NO_PATHCONV=1`, `BASE=http://127.0.0.1:18786`, `PAGE=/` and `QUERY=everyone=1&ending=live&director=0&label=0&px=1`. The director stayed off for a consistent landing. The driver took `qa-out/compare.mjs qa-out/compare`. The scenario sent the panel's beach, ending and restart commands. Only `rec.start()` and `rec.stop('E1-motion.mp4')` recorded the video. No seeks, synthetic time or post-edit.

* The MP4 is 48.13 seconds at 1920 × 1080, H.264, 30 fps. It includes the lead-in, 32-second move, full 11-second loop and about 2.5 seconds after wrap. SHA-256 `7e271995fb79a151a1c9afbc26128cc59c64c4e839f5cb51bef3df6bafd5ce94`. Full decode with FFmpeg passed. Checked frames at the tower, torch, wedge, cove, title, couple, boat and restart. The camera landmarks align. The live water has no peach triangle where it appears on the left.
* [Clock trace](qa-out/compare/sync.json) records 960 page draws in the move and 330 in the first loop. Over 0.3–31.95 s, the absolute movie versus WebGL clock difference was 0.8 ms median, 2.2 ms p95, 3.4 ms max. Over 32.2–43 s the first reference loop lagged by about 14 ms. Clock agreement does not guarantee simultaneous display. Edge reported 0 dropped frames for the main reference and 29 cumulative for the looping reference when sampled **after** synchronous encoding, by then 78.67 seconds into playback. The count during capture alone is unknown. The largest observed live draw interval during the move was 46.3 ms. This is a recording check only.
* Zero page errors or warnings during the 1080p comparison and the [three additional passes](qa-out/resolutions/errors.json). The latter ran `qa-out/size.mjs` starting at `px=0.75` with Shift+P between complete runs. Each went past the wrap and returned to live beach, with no video elements. Traces in `qa-out/resolutions/{0.75,0.5,2}/run.json`. The 960 × 540 target is presented on the page's 1920 × 1080 canvas. Restart after the comparison returned to club with the ending inactive. Default and explicit movie routing were checked in code only.
* The test server was stopped by exact PID. No listener on 18786 or Q1 Edge profiles running at cleanup. All recordings, stills, copied masters and chat remain local. No PROGRESS change, push, deployment, OBS or full render.

## Approval boundary

Stage 1 covers the camera. The right pane uses static draft silhouettes, a reduced sky, simplified glints and fixed surf geometry. It lacks the final reflections, moving shoreline and motion blur. Chatters and the couple still use the old anchor overlay. Title and beach life still use their existing effects. Full 3D actor placement, synchronized reverse playback including the beach handoff, final shading, performance comparisons and independent review remain for Stage 2 after owner approval. Leave the default on the movie.
