# U1 · Party lights

13 Dec 2026 · `astra-u1` · Codex session `01a26cb5-bba3-7ae0-9d9f-ab4c0ec497b7`

## What changed

The Now card has a large **Activate dance floor** toggle. The saved boolean
`partyLights` starts off. The button changes to **Lights ON · Turn off** with
an illuminated background and a pressed state. This is a silent setting for
the 3D page. The timed Dance party show keeps its own switch and cast.

- `club/3d-party.js` drives 48 LEDs on the club's 118 BPM clock. Diagonal
  bands curve into rings and back. The two trusses sweep six colored beams
  with pools and lens flares. The mirror ball scatters glints across the floor
  and back wall. The mirror-ball switch still controls the dots.
- `club/3d-test.js` shades the tiles and uses their live front row in the
  existing reflection field. The rig shares one additive draw. The fade takes
  about 0.63 seconds. Quickdraw suppresses it throughout its own light cue
  and the current saved setting takes effect again afterward.
- `club/3d-crowd.js` gives a dance token anywhere in a DGG or Kick message
  priority while enabled, using the existing dancer rule. Group members leave
  to dance. The normal queue, shows and moderator rules still apply. The
  sprite wash follows the light and leaves gold costumes and text alone.
- `club/3d-beach.js` reserves dry arcs around the fire for dancers, sharing
  space if packed. The existing boombox marks take over again on switch-off.
  The beach plate gets moving coral and turquoise lights, short reflections,
  a flaring fire and rising embers. Both speaker lights pulse. Sunset keeps
  its own lighting.

No new art pack, audio or classic page changes. The deploy script already
includes the new module via its 3D wildcard. Leave integration and shipping
to Claude.

## Visual references

- [LIV at the Fontainebleau, Focus Lighting](https://www.focuslighting.com/new-gallery-92)
  and [the Miami Beach lighting director's show gallery](https://www.rane.design/post/liv-nightclub)
  informed the deep violet room and the colorful center of attention.
- [Heart Nightclub, Miami](https://www.adj.com/blogs/news/adj-at-the-heart-of-miami-s-hottest-new-club)
  and [Miami live production photos and video](https://evanhalls.com/production.html)
  informed the narrow moving beams through a softer wash.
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
3. Live result — `qa-out/film/3-wave.png` and `qa-out/film/3-alt.png`

The first pass lost the seams and cut off the glints. I tightened the LED
centers, restored the edge shading, laid the glints on the actual floor,
added the wall reflections and adjusted the beam spread. The draft's
overall grade stays closer to black. The live room keeps the established
bar, wall and street artwork, and the colors change with the phrase.

Independent review pending. The local Claude CLI reported no login when
asked to run a read-only Opus 5.5 comparison. Claude should compare 3 with
2 at room size and relay any changes before integration.

## Checks

Real chat on the isolated worktree server, port 18780, guarded headless
Edge at 1920×1080 with `?everyone=1`. No demo, synthetic lines, stepped
clock, owner apps or hosted changes.

- The panel showed off, on, still on after reload, and off again. The
  browser reported a missing favicon on the panel. An early scene capture
  logged a transient local chat socket buffer error. The subsequent
  Quickdraw, beach show and video runs had no page errors or warnings.
- The party gain went from 1 to 0 through Quickdraw and back to 1 after
  the finish. A real beach dancer reached a mark, shuffled, gave way to
  the bonfire show and returned to bounce. The captures had DGG traffic.
  Kick was subscribed but no live Kick lines were observed.
- `qa-out/film/U1-club.mp4` and `qa-out/film/U1-beach.mp4` use real
  screencast timestamps. The club captured 611 frames in 21.4 seconds
  and the beach 490 in 18.3 seconds, encoded at 30 fps. A full-frame
  luma check on the decoded clips gave maximum adjacent changes in mean
  Y of 1.01 and 1.06 levels respectively. This checks large brightness
  jumps only. No formal photosensitivity testing was performed.
- The recordings preceded a final change to exclude moving shafts from
  cached mirror captures and validate overflow positions on the sand.
  The timing and `qa-out/final/` checks used the final code. The latter
  covers wide and close views, dots off and back on, a rejected string
  setting (HTTP 400), the club dance show with nine on the floor, and
  settings reset to off. No errors or warnings on that run.

## Frame intervals

Guarded Edge on the RTX 3050, 1920×1080, frame limiter and vsync disabled
in the driver. Set the page cap through the panel API. Each row pools two
5.5-second samples in off/on/on/off order, after 1.3 seconds to settle per
sample. Measured the interval between consecutive people-layer draws with
no screencast running. Raw timings in `qa-out/bench/frames.json`. Frame
intervals include scheduling and app work. They do not isolate GPU time.

| Room | Cap | Lights | Mean ms | FPS | p95 ms | Worst ms | Over 50 ms |
|---|---|---|---:|---:|---:|---:|---:|
| Club | 30 | Off | 33.30 | 30.03 | 43.0 | 47.7 | 0 |
| Club | 30 | On | 33.33 | 30.00 | 41.7 | 57.9 | 1 |
| Club | 60 | Off | 16.70 | 59.90 | 25.6 | 44.4 | 0 |
| Club | 60 | On | 16.68 | 59.97 | 23.2 | 29.3 | 0 |
| Club | Uncapped | Off | 4.46 | 224.23 | 5.9 | 14.3 | 0 |
| Club | Uncapped | On | 4.57 | 219.01 | 6.4 | 13.6 | 0 |
| Beach | 30 | Off | 33.27 | 30.05 | 43.6 | 53.5 | 1 |
| Beach | 30 | On | 33.36 | 29.97 | 45.8 | 55.9 | 6 |
| Beach | 60 | Off | 16.67 | 59.98 | 24.8 | 26.9 | 0 |
| Beach | 60 | On | 16.78 | 59.59 | 20.5 | 47.7 | 0 |
| Beach | Uncapped | Off | 4.93 | 202.76 | 6.7 | 14.2 | 0 |
| Beach | Uncapped | On | 4.99 | 200.54 | 6.1 | 14.4 | 0 |

The uncapped differences averaged +0.11 ms in the club and +0.06 ms at
the beach. Chatters varied from 9 to 38 in the club and 66 to 90 at the
beach. A beach spill played during the 60 fps pass. The 30 cap held on
average with uneven pacing, especially in the second beach lights-on
sample. No page errors or warnings during timing. No Blender or competing
QA driver was seen in the GPU samples. OBS and hosted performance remain
unverified.
