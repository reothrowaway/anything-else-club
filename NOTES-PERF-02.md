# PERF-02 · Club performance under the owner's stream load

7 Dec 2026 · Claude (Opus 5.5), no Codex. Page `club/index.html` (look-01, pack-i), tested before and after the fix.

**Result.** With a stream-size crowd (90-130 chatters, Kick live), the club page was again slow during camera work. At the
owner's 30 fps setting it averaged 23.1 fps during camera moves, 18.7 during follow zooms and 22.3 during the party; at 60
it reached only 40.6 settled and 16.9 during zooms. The limit was the GPU process of OBS's browser, not the page's own
thread: every canvas and every chatter layer that changes in a frame costs it one raster flush (~100-150 µs), and
chatters bobbing repainted their whole layer each frame. Three page-side fixes (all pixel-checked) cut that work.
With all three on, in the same page and crowd:
**camera moves 47.2 → 58.7 fps and zooms 45.5 → 58.7 at the 60 setting, moves 55.1 → 111.9 and zooms 56.6 → 119.2
uncapped**. At the owner's 30 setting both arms held 30, and the fixes freed headroom: OBS's browser GPU-process CPU fell
from 814 to 523 ms/s during moves, with the longest move gap down from 74.8 to 40.1 ms. Live locally and hosted (SHA-256
`791a2724…`, matches).

## Method

The M13/M13b rig on Claude's ports (`tools/p02-rig.ps1`, `tools/p02-measure.mjs`, `tools/p02-summary.mjs`): the
owner's OBS **recording** (never streaming) with his **Angelthump h264 1440p** profile (NVENC) on a copy of his
**Moobies 1440p transitions** collection ("QA club perf02") whose 2560×1440 lobby browser source showed the club; his VLC
playing the 4K x265 film from `Z:` with D3D11 decoding, captured by game capture (Film fullscreen kept active in Studio
Mode preview); a headless Edge with DGG chat open; the club server on 18774 reading real DGG and Kick chat (settings in a
scratch copy, never `club/data/state`). Legs: OBS source at 30 fps (his setting), at 60, and uncapped Edge
(2560×1440, GPU, no frame limit) with the OBS source still rendering at 60. Real chat only; each page filled to ~90
chatters (4 min at most) before anything was timed; automatic shows held off in page memory, the panel's director off
(`?director=0`), showers off except the timed rain window.

Moments: settled wide 16 s; camera moves (six `clubDebug.peek()` spots, a new one every 4 s, wide after 2 s); follow zoom
(`followSomeone()` to the director's 1.85 and back to the 1.25 wide shot, 3 s each way, three times); the dance party
and the fight from cue to end; in-page A/Bs of the look-01 switches (all off vs all on), the cinema filter (off vs
Star-filter glass, 6) and a rain shower. Page fps = callbacks / elapsed time; p95 nearest rank over pooled callback gaps;
main thread = CDP ThreadTime per callback; "GPU process" = CPU ms per second of OBS's (or Edge's) GPU process; OBS skips
= render-frame counter deltas. A watcher marked any window that overlapped a `blender.exe` (Astra's M17g job ran a CPU
Blender script at 06:19, so timing waited for it): 0 of 268 windows overlapped.

Restore (every run): the owner's collection, profile, `user.ini`, `global.ini` and `vlcrc` matched their original hashes,
his selections were restored, the QA collection removed, all 15 recordings deleted, no listeners on 4455/18765/18770/
18790/18774-18776, no OBS/VLC/test Edge/server process left (`logs/perf02/restore-*.json`).

## Baseline (live page before the fix)

Pooled over two page loads per leg. Kick was live for the first three blocks (the show ended ~06:55); DGG kept the room
at 90-130 chatters.

### OBS source at 30 fps (owner's setting)

| Moment | Page fps | p95 gap (ms) | Longest (ms) | Over 50 ms | Main thread (ms/frame) | Renderer total (ms/frame) | OBS skipped/total | Walkers at start |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Settled wide | 29.4 | 40.8 | 83.8 | 23 | 9.73 | 16.67 | 0/1,921 | 91, 101 |
| Camera moves | 23.1 | 73.6 | 129.2 | 323 | 11.79 | 24.31 | 0/2,880 | 94, 118 |
| Follow zoom | 18.7 | 91.9 | 116.2 | 338 | 14.61 | 29.20 | 0/2,161 | 99, 130 |
| Dance party | 22.3 | 75.7 | 100.0 | 360 | 13.44 | 24.80 | 0/2,673 | 104, 130 |
| Fight | 25.6 | 72.8 | 113.2 | 151 | 12.32 | 22.57 | 0/2,232 | 110, 129 |

### OBS source at 60 fps

| Moment | Page fps | p95 gap (ms) | Longest (ms) | Over 50 ms | Main thread (ms/frame) | Renderer total (ms/frame) | OBS skipped/total | Walkers at start |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Settled wide | 40.6 | 52.9 | 91.8 | 100 | 8.51 | 15.43 | 0/1,923 | 99, 88 |
| Camera moves | 26.0 | 84.6 | 125.6 | 359 | 9.74 | 20.68 | 0/2,882 | 120, 90 |
| Follow zoom | 16.9 | 97.3 | 128.1 | 413 | 14.92 | 29.83 | 0/2,161 | 128, 93 |
| Dance party | 26.2 | 72.5 | 128.8 | 321 | 11.43 | 21.77 | 0/2,676 | 130, 94 |
| Fight | 32.6 | 67.4 | 115.8 | 237 | 10.33 | 18.79 | 0/2,702 | 130, 95 |

### Uncapped Edge (OBS source still rendering at 60)

| Moment | Page fps | p95 gap (ms) | Longest (ms) | Over 50 ms | Main thread (ms/frame) | Renderer total (ms/frame) | OBS skipped/total | Walkers at start |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Settled wide | 100.5 | 30.9 | 155.6 | 93 | 6.42 | 10.97 | 0/1,923 | 76, 78 |
| Camera moves | 47.5 | 59.9 | 189.1 | 164 | 8.50 | 20.02 | 0/2,883 | 80, 81 |
| Follow zoom | 46.6 | 73.9 | 132.2 | 174 | 9.01 | 20.43 | 0/2,161 | 82, 84 |
| Dance party | 46.7 | 64.8 | 173.4 | 201 | 9.12 | 19.97 | 0/2,666 | 86, 85 |
| Fight | 54.8 | 61.3 | 169.5 | 258 | 8.80 | 18.18 | 0/3,972 | 89, 86 |

All 6 parties and 6 fights reached their climax and finished; all 360 peeks reached the requested spot.

### Switches and filters (in the same page, ABBA, 10 s settled + 24 s moves per window)

| Leg | look-01 on: settled / moves | look-01 off | Filters off | Star-filter glass | Rain shower |
|---|---|---|---|---|---|
| 30 | 23.6 / 23.2 fps | 27.6 / 20.7 | 24.7 / 16.5 | 22.4 / 16.8 | 20.4 / 18.3 |
| 60 | 28.4 / 20.4 | 26.3 / 19.1 | 27.1 / 19.5 | 28.1 / 20.1 | 30.6 / 25.5 |
| Uncapped | 58.4 / 36.1 | 63.6 / 39.8 | 49.3 / 31.1 | 47.9 / 33.4 | 44.2 / 29.6 |

**None of the look-01 pieces nor the filter made a consistent difference**: the differences flip sign between legs and
repeats and are smaller than the drift within a block (fps fell over each ~9 min block as the crowd grew; one 60 block
went 53.8 → ~30 fps settled at 88-108 chatters). The filters are off by default anyway; reflections, LED screen, mirror
ball, drinks, door queue and vendor stay as they are. Rain adds a full-screen loop; no clear cost either.

Memory (snapshots at block start/end, whole rig): working sets 2.1-2.8 GB with OBS only, 3.6-4.0 GB with the uncapped Edge;
GPU memory 2.5-3.4 GB of 6 GB; system RAM 20.2-22.2 GB in use.

## What costs the frames

The page's own main thread was never the limit: about 0.25-0.35 s of CPU per second whatever the moment, while the fps
halved during camera moves. A CPU profile plus a Chromium trace of OBS's browser (30 fps, 53 chatters, the show had
ended) showed where the time goes:

* **OBS's browser GPU-process main thread** ran 472 ms/s settled and 534 ms/s during the zoom at 53 chatters (CPU of
  that process 475-680 ms/s). Almost all of it is command-buffer work: **~78 raster begin/end pairs per frame** at
  ~100-150 µs each (2,295 per second settled, 2,602 during the zoom).
* **One flush per changing surface**: ~36 per frame were canvases (the room, the reflection layer and every
  walk-behind piece that has a chatter behind it, each its own canvas redrawn every art frame), ~42 were tile rasters of
  DOM layers, mostly chatters: a chatter's bounce, sway, tilt and size were one transform on a child of its GPU layer,
  so every bobbing, walking, dancing or seated (breathing) chatter **repainted its whole layer every frame**, name pill
  with its blurred glow and text shadows included. During camera moves the repaint also follows the changing raster
  scale, which is why moves and zooms cost twice the settled room.
* At 120-130 chatters that is ~250 flushes per frame, which matches the ~27-40 fps ceiling measured above.
* No settle re-raster (M13b's `camwc=settle`) landed in any moves or zoom window; it fired once per show at most.
* Walk-behind pieces can't be skipped when nobody moves: the changing lights and loops (the exaggerated reflections)
  reach 93% of the room canvas, so every piece shows changing pixels (`tools/p02-holdout-static.mjs`). A tighter
  "who is behind this piece" test (piece alpha on 8 px cells, real name widths) was built and pixel-checked (no hidden
  piece touched a chatter or vehicle), but it only showed 5-8% fewer pieces and shifts when floor reflections get
  covered, so it was dropped (`logs/perf02/index-qa.with-f1-dropped.html`).

## Fixes (page only, `club/index.html` = `index-qa.html`)

1. **The bob on its own GPU layer** (`?bob=0` = old). A chatter's body is now two boxes: the outer one (its own GPU
   layer, `will-change: transform`) carries the bounce, sway and tilt; an inner one carries the size, which stays in paint
   so emotes are rastered at their size and stay sharp. Bobbing no longer repaints the name, shadow or emote; only an
   animated emote repaints. Check: every chatter placed both ways at the same instant, the emote's on-screen box differs
   by **0 px** in every check (3-24 chatters, `clubDebug.bobCheck()`); close-ups at 2.4× look the same
   (`logs/perf02/perf02-look-check.jpg`). One more small layer per chatter (VRAM; not separable in these runs).
2. **The still room drawn once** (`?still=0` = old). The base, the ~130 props at rest and the 20 lights that never change
   (19 lanterns, the moon) are composed once into a cached canvas; each art frame starts from it instead of ~150 separate
   draws. Under the six door leaves the room before the lights is put back and those lights are added after the leaves,
   as before (overlapping leaf boxes merged). Check: the room composed both ways for the same frame, **0 of 2,073,600
   values differ** with doors open and shut (`clubDebug.stillCheck()`, 17 samples after the fix, hosted page included; the first version had 314 values off
   in the overlap of door 1's leaves, fixed before any timing).
3. **Styles written only when they change** (`?quiet=0` = old). Position, size, depth and the two transforms are
   compared to the last written value; most chatters stand, sit or lean, so most writes disappear.

`clubDebug.fix` switches each one at run time (tests only); `stillCheck` / `bobCheck` are test hooks like `coverCases`.

## Fix A/B under the same load (QA page, fixes switched in the same page)

Order ABBA twice (all three) or ABBA once (each part), 12 s settled + 24 s moves + 18 s zoom per window. The show had
ended, so these crowds were smaller (38-83 chatters) than the baseline's.

### All three fixes

| Leg | Moment | Off: fps / p95 / longest | On: fps / p95 / longest | Over 50 ms off → on | GPU process CPU off → on (ms/s) | Walkers |
|---|---|---|---|---|---|---|
| 30 | Settled | 30.0 / 38.3 / 41.7 | 30.0 / 37.9 / 42.5 | 0 → 0 | OBS 660 → 532 | 51-80 |
| 30 | Moves | 29.8 / 38.6 / 74.8 | 30.0 / 37.7 / 40.1 | 17 → 0 | OBS 814 → 523 | 51-80 |
| 30 | Zoom | 29.9 / 38.5 / 68.8 | 30.0 / 38.0 / 42.1 | 7 → 0 | OBS 778 → 535 | 54-80 |
| 60 | Settled | 56.6 / 27.7 / 79.1 | 59.9 / 21.9 / 35.5 | 26 → 0 | OBS 1,065 → 901 | 60-76 |
| 60 | Moves | 47.2 / 43.2 / 69.3 | 58.7 / 22.0 / 65.5 | 80 → 12 | OBS 1,202 → 866 | 62-76 |
| 60 | Zoom | 45.5 / 45.7 / 93.5 | 58.7 / 22.1 / 72.6 | 103 → 8 | OBS 1,198 → 886 | 62-77 |
| Uncapped | Settled | 104.6 / 25.3 / 119.7 | 137.8 / 12.4 / 58.7 | 59 → 1 | Edge 2,010 → 1,882 | 58-83 |
| Uncapped | Moves | 55.1 / 50.8 / 153.2 | 111.9 / 17.8 / 98.5 | 269 → 14 | Edge 2,011 → 1,947 | 59-83 |
| Uncapped | Zoom | 56.6 / 59.2 / 169.3 | 119.2 / 15.2 / 58.9 | 278 → 3 | Edge 2,119 → 2,036 | 60-83 |

OBS skipped 0 frames in every window (0 of 78,000+ program frames in this run alone).

### Each part on its own (others on)

| Fix | Leg | Settled fps off → on | Moves fps | Zoom fps | Longest move / zoom gap (ms) | GPU process CPU, moves (ms/s) | Walkers |
|---|---|---|---|---|---|---|---|
| Bob layer | 60 | 60.0 → 56.3 | 57.1 → 59.9 | 56.3 → 60.0 | 62.5 → 48.0 / 54.0 → 23.6 | OBS 1,076 → 776 | 44-55 |
| Bob layer | Uncapped | 234.0 → 232.8 | 93.3 → 180.2 | 99.7 → 173.7 | 191.3 → 85.9 / 156.9 → 46.6 | Edge 2,020 → 1,864 | 47-55 |
| Still room + quiet styles | 60 | 60.0 → 60.0 | 60.0 → 60.0 | 60.0 → 60.0 | 25.4 → 23.2 / 23.8 → 23.1 | OBS 669 → 603 | 32-45 |
| Still room + quiet styles | Uncapped | 258.8 → 282.5 | 199.9 → 245.7 | 195.7 → 238.7 | 68.3 → 21.5 / 83.3 → 43.7 | Edge 1,972 → 1,858 | 38-46 |

The bob layer is the main win (camera moves and zooms roughly double uncapped); the still room and quiet styles add
~10-23% uncapped and cut the page's main thread by 13% (script by 24%). One 60 settled "bob on" window had a 97 ms spike
(16 frames over 50 ms); its pair and the all-fixes runs had none, so it is noted, not explained.

Raw blocks: `logs/perf02/base-*.json`, `fix-*.json`, `diag-30.json`; summaries `summary-base.json`, `summary-fix.json`;
tables `tables-*.md`; rig receipts `rig-*.json`, `restore-*.json`.

## Shipping

* Promoted QA → `club/index.html` (backup `logs/index.html.bak-before-perf02`, old SHA-256 `25e82a03…`).
* Deployed (`club/deploy/deploy.sh`): the server's `sha256sum -c` passed; hosted `/` and `/club/index-qa.html` both
  SHA-256 `791a2724d41af5860fbaba9c25143e3634084ee758551c98b0d857e84859a360`, equal to local; hosted page loads with
  the fixes on, `stillCheck` 0 values differ, `bobCheck` 0 px, no page errors; cinema `/healthz` 200. Open hosted pages
  reload by themselves on the new version.
* Not in git (the club folder isn't), no zip for the club.

## Open

* The crowd at fix time (38-83) was smaller than the show-time crowd (90-130); the measured mechanism scales with the
  crowd, but a show-time confirmation run (owner's OBS + VLC, Kick live) is still open.
* Still one canvas update per walk-behind piece with a chatter behind it per art frame (~35-115 per frame). The next
  page-side step would be a different occlusion design (mask the chatter instead of copying the room into ~187 piece
  canvases); bigger change, not started. No art/pack change is needed for this.
