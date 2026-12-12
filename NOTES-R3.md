# R3 · 3D club and beach · 12 Dec 2026

Worktree `wt/r3`, branch `astra-r3`, Codex session `01a26ab0-a57e-7ea2-a5e5-4a319a530360`.
Baseline was the unmodified main revision `b6e60d269f3d0bc2e4fcc9096c74c1db20bbb986` in this worktree.
Evidence paths below are relative to local, ignored `qa-out/`. Frames contain public chat and stay local.

## 1. Stopped vehicles

Both vehicles were in the park's night and sunset pictures. The taxi roof also extended into the club sunset.
The park model included the bodies and wheels, and four masks would still have hidden walkers on a clean road.
I rendered the road from the original M17 flight scene without the 48 vehicle parts, at the registered native
camera and 160 Cycles samples. I replaced only the two affected road regions, including the wet reflections.
The new `club/art/beach-j/r3/` manifest shares the unchanged images with the parent pack so the existing deploy
copy includes it. Its scene omits both footprints and the four masks. All 177 SHA-256 entries verified.
`club/3d-beach.js:23,44–45,244` and `club/3d-test.js:1363–1365,1400–1406,1456–1458` keep the vehicle geometry
at the end of the merged mesh and omit it from the draw range only for R3. The old pictures **and** meshes
remain available with `?beachpack=/club/art/beach-j/`. Live traffic and its crossing rules are unchanged.
The model has 47 matching meshes, with no separate taxi roof lens node. The default pack drew 260,517 of
265,947 vertices. The rollback drew all 265,947. See `review/pack.json`, `rollback/pack.json` and the
corresponding `cross.png` frames. The 48 parts above refer to the Blender scene before export.
Compare `before-long/cross.mp4` and `after/cross.mp4`, also `cross.png` and `park.png` in those folders.

## 2. Lookout

The lookout's depth line was halfway between the cabin and the front rail.
`club/3d-beach.js:1153` puts both parts one stage pixel ahead of the rail, leaving the tower masks in place for
people on the sand. Compare `before/beach.png` with `after/sand.png`. The random lookout changes between visits.

## 3. LED board

The rounded corner coordinates hit different faces of the bezel. Extrapolating the last corner from three such
hits buried the lower-right rows in the board. `club/3d-screen.js:88` samples the display at its center, projects
the four original camera rays onto that plane and lifts the LEDs 2 cm toward the camera. When the center misses,
lines 102–103 restore the parallelogram from corners 0, 1 and 3. The frame still occludes
the panel edges. Compare `before/club.png` and `after/club.png`, including the lower line of text. The corresponding
`panel.json` files record the ray hits and quad positions. A separate bezel-only test forced the center miss.
The opposite corners' sums agreed within 0.00000024 scene units (`rollback/pack.json`).

## 4. Layering sweep

I checked the room camera at the doors, DJ and board, tables, railing, lamp posts, planter and cart, along the
crossing and monument path, and around the net, tower, umbrellas, fire seats and boombox. I found one more
reproducible inversion. The binoculars sampled deck height under their own image, sometimes sorting behind
the lookout's face. `club/3d-mirror.js:151` and `club/3d-test.js:2148` anchor both at the same feet and place
the lenses 2 cm forward along the view. Compare `before/beach.png`, `probe/guard0.png` (rail fixed alone)
and `after/sand.png`. The final projected depth was -0.522657 for the lenses and -0.522575 for the face.
The trip and club captures above show the other checks. Chat bubbles and name overlap are intentional.

## 5. Return timing

The old 15-second camera ignored the six-second spread of starts and the distance each person walked.
`club/3d-beach.js:1351–1364,1411–1423,1586–1615` estimates time to the inside of the front gate for each
returnee at command time. The 80th percentile plus one second for detours and waypoint steps sets the return
duration, with the configured scroll time as a minimum and a 40 s cap. The camera starts and ends at rest. The sunset and
the room handoff use the same clock. `club/3d-crowd.js:2265,2292,2482` shares the actual pace with this estimate.
The departure spread and walking speeds stay the same.

| Room-camera run | Returnees | Camera landed | Inside by landing | 80% crossed the floor edge relative to landing |
| --- | ---: | ---: | ---: | ---: |
| `before-long/` | 7 | 15.00 s | 0 | 23.94 s after |
| `after/` (first R3 pass) | 31 | 36.09 s | 27 | 1.00 s before |
| `review/` (revised return) | 28 | 35.44 s | 27 | 0.87 s before |

These are different live cohorts. I sampled the same walkers from the club command onward, excluding jannies
and people already leaving. Landing means the first frame in club mode. Arrival means the feet first cross
the front edge of the walk polygon from (400,965) to (1910,674), east of x 400. This favors the old route
because even a step into the wall counts. Requiring 16 more pixels inside gave 26 of 31 at landing after the fix.
The separate 80% handoff to free movement came 13.70 s after landing in the baseline, 0.86 s after
in the first pass and 0.73 s after in the revised return.

Compare `return.mp4`, `land.png`, `late.png`, `samples.json` and `timing.json` in both folders. The clips
cover the approach and landing. Use the traces for the entire return. The original trace recorded modes and
feet but no camera ordinate. The first R3 curve in `after/motion.json` was superseded after review.

**Full return after review.** `return-full.mp4` starts just before the club command and ends just after
landing (35.87 s, 1920×1080, about 19 captured frames per second encoded at 30 fps). I checked the decoded
frames and landing. See `review/check.png`, `review/end.png`, `review/recording.json` and `review/timing.json`.
None of the 28 returnees reached the cart corner.

The old curve covered about 4% in the first quarter. The new camera accelerates for up to three seconds,
cruises, then slows for the same interval. Speed and acceleration are zero at both ends. The camera moved
30.66 stage pixels in two seconds and covered 22.66% in the first quarter. It moved in one direction with
fixed horizontal position, zoom and orientation (`review/camera.json`, `review/samples.json`).
I checked 8, 15, 36 and 40 s moves frame by frame at 30, 60 and 120 fps (`review/curve.json`).
At the 40 s limit it still moved 27.1 stage pixels in the first two seconds. A 52 s estimate capped at 40 s.

## 6. Cart and front entrance

`club/3d-beach.js:454–462,953–964,1009–1015` replaces the old cap and random drop by the cart with a lane
around the curb and lamp, along the sidewalk, through the front gap and on to a spread of indoor destinations.
Outbound walkers take the same path in reverse. The room grid routes them to it. `club/3d-crowd.js:2482`
exposes the room's existing floor test. All 201 sampled lanes cleared the grid between the lamp and gate.
All seven baseline walkers reached the cart corner. Afterward none of 31 did, and all 31 crossed the gate
at x 784–843. See `before-long/return.mp4`, `before-long/late.png`, `after/return.mp4`, `after/land.png`
and `after/settled.png`. There is still a moving line at the entrance in a busy room.

The bottom-left route points are tied to the **club3d-b model layout** and its stage projection.
If the cart, lamp, planter, curb, posts or entrance move, recheck these points against the new walk mask.

## Checks and limits

Local server on 18780, guarded headless Edge, default 1080p, `/?everyone=1`, real DGG and Kick connections.
The first R3 room count showed DGG only. No Kick chatter was confirmed in that sample. No page errors or warnings
in the measured runs (`errors.json`). All five changed scripts passed `node --check`. The QA server and browsers
were stopped and ports 18780–18783 cleared. No hosted, OBS, free-flight, ending, alternate-resolution or
mid-trip reversal check. Travel time is an estimate and can vary with chat, detours and frame stalls.
I tested the default and explicit rollback. I did not force a network failure during pack loading. If the
loader switches packs, the draw range follows the loaded pack but the initial depth and height maps use the
requested layout.
No classic files, other worktrees, deployment or main-branch changes.
