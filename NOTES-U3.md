# U3 · Street reflections · 13 Dec 2026

Worktree `wt/u3`, branch `astra-u3`, base `28ed0ba6`. Codex session `01a26cb5-be1a-7893-a656-17fda75f164e`.

## What changed

The asphalt already bypassed F1's 9.5/15 column choice. It snapped the phase of
the ripples to bands across the road, then snapped the brightness to a second
grid. A single lamp could have two different offsets on either side of a
vertical line. The sidewalk used the older 9.5 grid. Removing the jumps alone
still left the broad, flat centers and steep edges baked into the light field.

In `club/3d-test.js`, U3 keeps the world-space pixel rows, varies the wave phase
continuously across them and interpolates the random offset and brightness
between neighboring samples. The road lights at height −0.36 use a Gaussian
cross section in the existing fixture pass. The pixel steps, source colors,
mirror taps and yellow paint stay sharp. No new texture, draw or post-process.
F1's floor, including `?streak=old`, and the bay retain their own profiles.

## Visual checks

Local evidence is under `qa-out/`. Keep the captures private because they contain real chat.
Headless Edge on the RTX 3050, real chat with `?everyone=1`, director, timed
events and showers off. The stills use the 1× page camera to include both roads.

- `before/` and `after/` each contain `room.png` (1920×1080), `owner.png`
  (258×122 at 1196,859), `detail.png`, `1440p.png`, `4K.png` and native detail crops.
  `row/detail.png` isolates the change to the pavement before softening the light profile.
- `floor.png` and `booth.png` show F1's fine dashes. The 220×89 crop below the
  dance tiles differed by 0.04 intensity levels per channel on average between live frames.
- `video/U3-street.mp4` is a real-time 1080p zoom, pan and return, 14 seconds.
  The driver captured 343 frames at their original timestamps and encoded at 30 fps.
  `video/close.png` shows the lamp and lane markings at 3×.
- `trip/U3-trip.mp4` shows the outbound road crossing at the normal 1.25× starting
  zoom. `trip/back-2.png` and `trip/returned.png` show the return. Both panel
  commands completed without page errors. The last rows still crossfade into the
  coarser painted reflection tails on the park plate. The plate and F1 join are unchanged.

The table measures adjacent horizontal luma changes in the 1080p stills, above
the yellow lines. Luma uses 0.2126 R + 0.7152 G + 0.0722 B on 8-bit display
values. The last column averages each row's brightest pixel. This checks that
the sharp steps fell without losing the bright cores.

| Light | Inclusive x, y | 99th percentile step, before → after | Mean peak, before → after |
| --- | --- | ---: | ---: |
| Amber | 1246–1318, 887–926 | 44.3 → 23.4 | 232.5 → 232.3 |
| Pink | 1404–1478, 860–901 | 35.0 → 13.1 | 146.5 → 138.1 |
| Cyan | 1626–1685, 818–845 | 39.1 → 12.4 | 178.9 → 181.4 |

## Frame cost

The local Edge driver used ports 18786 and 18787 with vsync and the browser
frame limit disabled. The page cap came from `/ctl/settings`. Times below are
intervals between rendered frames at the crowd step, including the rest of the
page, on a 1920×1080 viewport. The higher settings increase the room render
target. The separate still runs also used matching 1440p and 4K viewports.

The initial reload test (`qa-out/perf/raw.json`) had very different live crowd
sizes. For a closer comparison, a local test module switched the original
and U3 shader code on the same live page. No test hooks ship. The driver
allowed the shaders to warm after switching, checked both versions by
screenshot and excluded samples with another Edge or Blender GPU process at
either endpoint. Live chat, vehicles and lights kept running.

Uncapped room view from `qa-out/paired/raw.json`, in milliseconds. Each
1080p and 1440p result combines two runs per version in alternating order.
One clean 4K pair remained after excluding overlap.

| Target | Mean, before → after | Median | 95th percentile | Worst |
| --- | ---: | ---: | ---: | ---: |
| 1080p | 3.91 → 4.12 | 3.8 → 3.8 | 5.5 → 6.5 | 92.3 → 11.0 |
| 1440p | 5.92 → 5.77 | 5.3 → 5.0 | 9.6 → 9.5 | 24.7 → 97.1 |
| 4K | 10.69 → 10.49 | 6.1 → 6.6 | 28.8 → 23.9 | 36.1 → 30.8 |

The changes in mean interval were small and mixed. There was one interval
over 50 ms each on the original at 1080p and on U3 at 1440p. These short
runs cannot establish a speedup or rule out occasional stalls.

The second 1080p session (`qa-out/zoom2/raw.json`) had a clear GPU throughout.
Uncapped mean frame intervals rose by 0.18–0.33 ms. The full-room repeat had
50–52 chatters. The page held both caps on average, with uneven frame pacing.

| 1080p test | Mean ms, before → after | 95th percentile ms | Worst ms |
| --- | ---: | ---: | ---: |
| Zoom toward street | 2.67 → 2.84 | 4.8 → 5.5 | 107.3 → 20.8 |
| 2.65× street close-up | 2.29 → 2.57 | 3.2 → 3.4 | 8.1 → 9.8 |
| Room, uncapped | 5.02 → 5.35 | 5.8 → 6.7 | 10.7 → 14.9 |
| Room, 30 fps | 33.28 → 33.36 | 45.1 → 45.7 | 46.0 → 47.7 |
| Room, 60 fps | 16.63 → 16.57 | 25.4 → 25.2 | 31.0 → 26.6 |

The retained still, video, trip and paired runs logged no page errors or
warnings. `node --check club/3d-test.js` and `git diff --check` passed.
This was a local headless browser check. OBS and hosted performance were outside U3.
