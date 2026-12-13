# U1 · Party lights

13 Dec 2026 · `astra-u1` · Codex session `01a26cb5-bba3-7ae0-9d9f-ab4c0ec497b7`

## What changed

The Now card has a large **Activate dance floor** toggle. The saved boolean
`partyLights` starts off. The button changes to **Lights ON · Turn off** with
an illuminated background and a pressed state. This is a silent setting for
the 3D page. The timed Dance party show keeps its own switch and cast.

- `club/3d-party.js` drives 48 LEDs on the club's 118 BPM clock. Diagonal
  bands curve into rings and back. Each truss sweeps three broad shafts in
  gold, pink and cyan, with separate pools and lens flares. The mirror ball
  glows and casts moving arcs across the floor and clusters up the back wall.
  The mirror-ball switch still controls the glints.
- `club/3d-test.js` shades the tiles and uses their live front row in the
  existing reflection field. The rig shares one additive draw. A normal
  switch fades over 0.63 seconds. Quickdraw fades the whole cue, including
  floor shading, out over 0.3 seconds. The saved setting resumes afterward.
- `club/3d-crowd.js` gives a dance token anywhere in a DGG or Kick message
  priority while enabled, using the existing dancer rule. Group members leave
  to dance. Performers, show casts and saved costumes keep their emotes.
  Votes, bubbles, the entrance queue and moderator rules still apply.
- `club/3d-beach.js` reserves dry arcs around the fire for dancers, sharing
  space if packed. The existing boombox marks take over again on switch-off.
  A coral and turquoise chase circles the fire with short reflections.
  The fire flares inside the stumps. The dancers get a lighter tint and
  the two speakers have pulsing segmented rims. Sunset keeps its own lighting.

No new art pack, audio or classic page changes. The deploy script already
includes the new module via its 3D wildcard. Leave integration and shipping
to Claude.

## Visual references

- [LIV at the Fontainebleau, Focus Lighting](https://www.focuslighting.com/new-gallery-92)
  and [the Miami Beach lighting director's show gallery](https://www.rane.design/post/liv-nightclub)
  informed the deep violet room and the colorful center of attention.
- [Heart Nightclub, Miami](https://www.adj.com/blogs/news/adj-at-the-heart-of-miami-s-hottest-new-club)
  and [Miami live production photos and video](https://evanhalls.com/production.html)
  informed the moving shafts with bright centers and soft edges.
- [Modular LED floors, page 33](https://jukebox.com.pt/wp-content/uploads/2025/03/YourJukeBox_ENG_2025.pdf#page=33)
  and [RGB pixel floor video](https://www.youtube.com/watch?v=hKLV-ynHdJk)
  informed the colored chases with dark seams.
- [Miami mirrored dance floor](https://clubbookers.com/a-complete-guide-to-miami-nightlife/)
  and [rotating mirror ball footage](https://pixabay.com/videos/disco-ball-mirror-ball-nightclub-24452/)
  informed the traveling glints.

## Local review material

Open `qa-out/U1.html` in the worktree. The arrow keys cycle through the
same wide camera. Click through for native frames. Keep all QA media local.

1. Today — `qa-out/film/1-today.png`
2. ImageGen draft — `qa-out/2-draft.png`
3. Live result — `qa-out/film/3-alt.png` and `qa-out/film/3-wave.png`

Beach comparison — `qa-out/film/beach-off.png` and `qa-out/film/beach-on.png`.

The first pass lost the seams and cut off the glints. I tightened the LED
centers, restored the edge shading, laid the glints on the actual floor,
added the wall reflections and adjusted the beam spread. The draft's
overall grade stays closer to black. The live room keeps the established
bar, wall and street artwork, and the colors change with the phrase.

Claude relayed the independent Opus review on 13 Dec 2026, **PASS WITH NITS**.
The revision keeps the panel and floor chase. It widens and steepens the
shafts, adds gold, brightens the mirror ball and its moving glints, and
replaces the large pale fire wash with the colored ring. The cast protection,
Quickdraw fade and beach performance changes are checked below.

## Checks

Real chat on the isolated worktree server, port 18780, guarded headless
Edge at 1920×1080 with `?everyone=1`. No demo, synthetic lines, stepped
clock, owner apps or hosted changes.

- The panel showed off, on, still on after reload, and off again. The
  browser reported a missing favicon on the panel. An early scene capture
  logged a transient local chat socket buffer error. The subsequent
  Quickdraw, beach show and video runs had no page errors or warnings.
- The party gain went from 1 to 0 through Quickdraw and back to 1 after
  the finish. The revised fade passed through nine intermediate levels
  from 0.87 down to 0.002 before reaching zero (`qa-out/fix-roles/fade.json`).
- Ran PEPE vs YEE, Reeducate and Quickdraw through the panel. At two
  points in each show, tested the chat selection function on copies of
  the active cast with a dancer from the live catalog. Both `emote` and
  `img` tokens, first or later, made zero writes to the cast or saved
  costumes. This covered both sides of the Reeducate change and both
  duelists (`qa-out/fix-roles/roles.json`). No messages were injected.
- A real beach dancer reached a mark, shuffled, gave way to the bonfire
  show and returned to bounce. The revised timing run recorded a dancer
  jumping and bouncing at a ring mark. The new clips had live DGG
  traffic and no active dancers in the sampled counts. Kick was subscribed
  but no live Kick lines were observed.
- Recorded `qa-out/film/U1-club.mp4` and `qa-out/film/U1-beach.mp4` after
  the last scene edit. Both show off, on, running and off in real time.
  The club captured 650 frames over 21.4 seconds and the beach 737 over
  23.8 seconds. Encoded at 30 fps using the original frame timestamps.
  Verified all eight comparison links and the capture dates. Decoded
  both clips at 160×90 grayscale. The largest adjacent changes in frame
  mean were 1.63 and 1.22 levels out of 255 respectively. This checks
  large brightness jumps only. No formal photosensitivity test was run.
- The earlier `qa-out/final/` checks covered wide and close views, dots
  off and back on, a rejected string setting (HTTP 400), the club dance
  show with nine on the floor, and settings reset to off.

## Frame intervals

The old beach effect created 4,480 radial gradients and called `fillRect`
29,177 times on the 960×804 canvas during one settled 5.4-second lights-on
sample. The new effect shades the sand in the existing beach fragment
shader and caches the two speaker images. The same canvas had zero calls
to either method during both revised lights-on samples. Neither state had
an interval over 50 ms in that instrumented run. See `qa-out/fix-before/`
and `qa-out/fix-sand/`. The first two baseline samples include travel.

Guarded Edge on the RTX 3050, 1920×1080, frame limiter and vsync disabled
in the driver. Set the page cap through the panel API. Each row pools two
5.5-second samples in off/on/on/off order, after 1.3 seconds to settle per
sample. Measured the interval between consecutive people-layer draws with
no screencast running. Raw timings in `qa-out/fix-bench/frames.json`. Frame
intervals include scheduling and app work. They do not isolate GPU time.

| Room | Cap | Lights | Mean ms | FPS | p95 ms | Worst ms | Over 50 ms |
|---|---|---|---:|---:|---:|---:|---:|
| Club | 30 | Off | 33.32 | 30.01 | 41.8 | 59.5 | 1 |
| Club | 30 | On | 33.30 | 30.03 | 42.5 | 52.4 | 1 |
| Club | 60 | Off | 16.69 | 59.93 | 24.3 | 31.6 | 0 |
| Club | 60 | On | 16.64 | 60.09 | 24.4 | 31.6 | 0 |
| Club | Uncapped | Off | 4.31 | 232.04 | 5.1 | 11.8 | 0 |
| Club | Uncapped | On | 4.90 | 204.15 | 6.4 | 14.1 | 0 |
| Beach | 30 | Off | 33.33 | 30.00 | 43.3 | 50.1 | 1 |
| Beach | 30 | On | 33.31 | 30.02 | 43.5 | 45.6 | 0 |
| Beach | 60 | Off | 16.66 | 60.04 | 24.1 | 25.8 | 0 |
| Beach | 60 | On | 16.66 | 60.02 | 24.5 | 30.0 | 0 |
| Beach | Uncapped | Off | 4.43 | 225.57 | 5.3 | 11.4 | 0 |
| Beach | Uncapped | On | 4.16 | 240.19 | 5.2 | 10.9 | 0 |

At the 30 fps cap the beach had zero intervals over 50 ms with lights
on and one with lights off. The earlier run had six on and one off.
The club had one in each state. Uncapped, the mean interval changed
by +0.59 ms in the club and −0.27 ms at the beach. Chatters ranged
from 13 to 44 in the club and 57 to 69 on the beach. A beach spill
played during the 60 fps pass. The live workload varies, so the shorter
beach interval may reflect normal run-to-run variation. These samples
cannot attribute every prior long frame to the canvas work.
No page errors or warnings during timing. OBS and hosted performance
remain unverified.
