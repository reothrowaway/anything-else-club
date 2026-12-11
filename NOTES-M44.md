# M44 · 3D club, parity pass B (the beach trip, the beach and the stream ending)

11 Dec 2026, Claude Opus 5.5 subagent (Codex at 90% weekly usage). Brief: [briefs/OPUS-M44-club-3d-parity-beach.md](briefs/OPUS-M44-club-3d-parity-beach.md).

Deliverables (`drafts/3d-test/parity-b/`): 3D page with real chat `chat/` (stills `club`, `mid`, `monument`, `landing`,
`beach-later`, `club-again`; 100 frames through a full trip and back: `trip-f0000..0023`, `trip2-f0000..0006`,
`trip3-f0000..0022`, `back-f0000..0045`, 2 fps), empty `empty/` (`dgg=0&kick=0`: the jannies only), the ending `ending/`
(frames through a full ending and the loop, then back up); the normal page on 18778 with the same steps `normal/chat`,
`normal/empty`, `normal/ending`. Work and checks in `drafts/3d-test/parity-b/work/` (`drive.mjs`: steps of page JS + stills,
headless Edge through `tools/edgeguard.mjs`; `t1`-`t6` development runs, `perf/`, `reproj.js`, `diag.js`, `meter2.js`).
Backups: `logs/{3d-test.html,3d-test.js,3d-crowd.js,3d-life.js,3d-screen.js,3d-emotes.js}.bak-before-m44` (only the first
three were changed). Real DGG and Kick chat only; no demo, synthetic chat or panel "say". No page errors in any run.

## The beach model (`club/art/beach3d-a/`)

[beach.glb](club/art/beach3d-a/beach.glb) · [camera.json](club/art/beach3d-a/camera.json) · [manifest.json](club/art/beach3d-a/manifest.json) ·
editable scene `blender/m44/beach3d-export.blend` · script `blender/m44/export_beach.py` · checks `blender/m44/anchors.json` (Blender
side) and the page's own check (`drafts/3d-test/parity-b/work/perf.log`, first line), surveys `blender/m44/survey*.json`, `s3-*.json`.

**Source.** The live beach pack (beach-j) is two renders: the park plates (stage y 1080-1799) were rendered in M32 from
`blender/m17/club-m17-flight.blend` (the scroll scene with the Dear Leader Park monument, M17h/M17i/M17k), the beach plate
(1800-2687) from `blender/m25/beach-h.blend`. A first export from beach-h alone had the older park (no monument, the
serpentine wall in the wrong place), so the export runs on a **copy** of the flight scene (`blender/m44/flight-copy.blend`) and
links the 177 sea-oat tufts (beach-i/j) from a **copy** of beach-h (`blender/m44/beach-h-copy.blend`); the beach objects are the
same in both files apart from the painted disc (left out: the page's frisbee sprite, M25). The club itself is not in the
beach model: club3d-b already is the club in the same world. Originals untouched (SHA-256 of beach-h.blend checked before the
copy). Blender 5.2.3 in the background (`-b --factory-startup`), no `blender.exe` running and the GPU idle before each run
(`nvidia-smi`); the WORKING-ON line was the orchestrator's.

**Same world as the club.** Both scenes carry the club camera: `Club camera • fixed` (club3d-b `PageCam`, position glTF
(0, 48.22, 98.87), 26° down) and the beach pack's scroll camera `Survey | full club to Atlantic` / beach-h's `Club camera`
(the same orientation 32 m further back on the same line of sight, ortho 960/19 wide, shift y -0.41875 at 960x1344). So the
club and the beach are one orthographic picture: stage pixel (x, y) anywhere on the tall 1920x2688 stage is the club camera's
view offset by (x - 960, y - 540) px at 1/38 m per px. `camera.json` records this, the landing view (centre 960, 2232, zoom
1.25, box 192-1728 x 1800-2664, Blender camera `M17d | beach landing`) and the monument stop (906, 1345, zoom = the trip's
lerp x 1.375, 2 s hold).

**Contents.** 1,711 named nodes (Blender object names; the loader keeps them in `userData.name`) in 10 collections: Ocean
Drive and Lummus Park (578), Park • Lummus Park and crossing (279), Park • sunset vista and park planting (19), Park • Dear
Leader Park monument (55), Volleyball and frisbee (46), Ocean Rescue tower (98), Towels and striped umbrellas (272), Bonfire
circle (113), Jannies and surf (74, without the page jannies and the M11 sheep), sea oats (177); plus 45 `Anchor • …` empties
(the beach pack's chatter positions and the lifeguard). 88,645 triangles, 118 simple materials (base colour, emission),
no textures, no compression: **3,984,036 bytes** (SHA-256 `39afa22c5ee0896a7411cabf98efc373ffb1d87ceb03d2daeb764ba60f10c027`).
Hidden render objects, cameras, lights and the review pins are left out. The deploy bundle grows by about 4.0 MB (model) +
0.16 MB (two new page modules): far under the 45 MB limit.

**Colour (the look).** The pack's own Cycles pictures are the beach's colour: `club/3d-beach.js` composes the picture below
the club exactly as `beach.js` does (night and sunset plates crossfaded by the trip's sun, the 48-frame sway, flutter, flame
and surf loops on the beach wind, the additive lights with beach-life's flicker, the rain, the boombox's shadow) into the same
960x804 canvas at 24 fps, and the 3D page projects that canvas onto the beach model from the page camera (`3d-test.js`
`loadBeachWorld`: the merged model in one draw, its fragment's stage pixel from the orthographic camera). At the page camera
(any director crop) every visible beach pixel is the pack's pixel; the final pass leaves those pixels as they are (alpha
marker 0.97: no outline, glow, bloom, grade or stepping; written as display colour, composited over black as the page's
canvas is during the crossfade). Faces the page camera never sees (a depth map of the beach and the club from the page
camera, 960x1344, once) keep the model's own colours: that only shows in free fly. Reflections on the wet sand and the sea,
the bonfire and its glow come with the plates. The club turns to the banner sunset during the trip as on the page: the
beach pack's club-sunset picture crossfades over the 3D club in the final pass (page camera; chatters keep their colours).

**Reprojection** (in the page, `drafts/3d-test/parity-b/work/reproj.js`: the exported anchors projected with the 3D page's
stage camera, and the floor point a chatter's feet get there (height map + camera ray), against `beach-j/scene.json`):

| Spots | n | Anchor error, px | Feet error, px |
|---|---:|---:|---:|
| Volley players | 4 | 0.01 | 0.00 |
| Disc players | 4 | 0.00 | 0.00 |
| Towel guests | 8 | 0.00 | 0.00 |
| Bonfire guests | 8 | 0.01 | 0.00 |
| Waders | 8 | 0.00 | 0.00 |
| Open sand guests | 12 | 0.00 | 0.00 |
| Lifeguard (scene.json world point) | 1 | 0.00 | 0.00 |
| **All** | **45** | **max 0.01** | **max 0.00** |

(Blender side, `anchors.json`: the same 45 through the Blender camera, max 0.006 px.)

**The page camera's near plane.** The club's PageCam stands only ~30 m back, so the near edge of the sea (stage y > ~2570)
lies behind it. While the view's bottom edge is below stage y 2480 the page camera's near plane moves back to -90
(orthographic: the same picture; the club's mirrors are off screen then); the height map and the depth map are rendered with
it. A flat sea just under the model's own, out toward the viewer, takes the pack's picture where the model's sea ends.

## How the trip, the beach and the ending are built

**Port, don't invent.** `club/3d-beach.js` is `club/beach.js` itself (copied, 2,068 lines; every rule, timing, switch and the
panel/command handling unchanged), with only its drawing replaced (marked "3D:"): the picture below the club as above; no
walk-behind pieces (the model's depth puts palms, the tower, the umbrellas, the net in front of chatters); waders lowered by
the page's 45% and cut at the waterline by the sea's depth, a ripple (the page's ring and two spreading rings) flat on the
water; the boombox a cutout standing on the sand (its canvas as the page paints it, notes and beat included); the lifeguard,
the volleyball and the frisbee stay page pieces in the layer that moves with the page camera; the ending's videos are drawn in
the 3D picture under the chatters. `club/3d-beach-life.js` is `club/beach-life.js` unchanged except that its club-room pieces
are off (3d-life.js has them in 3D). `club/beach-shows.js` (the limbo set, the party music) is loaded as is.

The crowd (`club/3d-crowd.js`) got the club page's own beach hooks back: personH below the club, no retire/queue/arrival
follow at the beach, the director's beach turns (`autoCamera`), the camera from `Beach.camAt`, F/R/W/Esc at the beach,
`Beach.step` in the frame, the panel's beach/club/ending commands and the scene catch-up (`reconcileScene`, on connect and on
each settings poll), every show's beach branch (fight, quickdraw, reeducate, party at the bonfire with the boombox making room,
limbo on the sand, the lifeguard's welcome, the Dear Leader down the ladder, the beach audience horseshoe), the thank-you over
the sand, the 22 px floats, `window.__club` for the beach modules, `forgetWalker` on removal, and over the ending's video a
chatter's cutout placed by its spot-table point (`w.over`: screen x, y, scale, visible). `3d-test.js`: the beach model, the
tall height map (960x1344, one float per pixel, 4.9 MB), the club-sunset crossfade and the plate marker in the final pass, the
near plane, the club's mirrors paused while only the beach is seen, the armband rule of `armband.js` (beach walkers wear
theirs; a clasp on a bonfire stump), no shadow or ring while wading, free fly starting over what the page camera shows.

## Parity table

| Feature | Normal page | 3D page | How checked |
|---|---|---|---|
| Beach model in the club's world | pack plates | **Done** (3.98 MB, 45 anchors max 0.01 px) | reproj.js in the page, anchors.json in Blender |
| Look at the landing view (sunset) | beach-j plates | **Done** (the plates projected; pixel for pixel at the page camera) | `empty/landing.png` vs `normal/empty/landing.png` |
| Night park, sunset crossfade during the scroll | park-night / park-sunset | **Done** (same compose and `B.sun`) | `chat/mid.png` vs `normal/chat/mid.png` (sun 0.15-0.16) |
| Club turns to the sunset during the scroll | club-sunset over pack-m | **Done** at the page camera (final pass); free fly keeps the 3D club | `chat/mid.png`, `chat/monument.png` |
| Reflections on wet sand and sea, bonfire glow | in the plates | **Done** (the plates) | stills |
| Sway / flutter / flames / surf / sea oats loops, rain | 24 fps compose | **Done** (same compose) | stills, frames |
| `beach` / `club` commands (panel, server) | | **Done** | real `POST /ctl/cmd` beach and club on 18778 (`work/fA.log`), the page acked them |
| Scene catch-up on load / reconnect, reload at the beach | reconcileScene, recall | **Done** (same code) | code path; the server's scene put back to `club` (rev 2) |
| Camera: 10 s rest, leg 1 to the monument with zoom, 2 s hold, leg 2 to the landing | beach.js camAt | **Done** (same function) | camera x, y, z at 65/69/110 s: 934,926,1.475 / 906,1345,1.719 / 960,2231,1.25 (page 934,921,1.472 / 906,1345,1.719 / 960,2231,1.25) |
| Chatters set off on the schedule (a third in 5 s, the rest over ~55 s) | departDelay | **Done** | walking counts in the logs match the page's (67 vs 53 at 65 s, 92 vs 74 at 69 s, 92 vs 88 on the sand at 110 s) |
| The route (club exit, stairs, crosswalk, park path, ladder, sand detours) | | **Done** (same paths; cars wait at the crosswalk through `Beach.crossing`) | trip frames, `monument.png` |
| Arrivals at the beach from either end or down the ladder | arriveDirect | **Done** | code path, frames |
| Over the limit: the quietest walk off the nearer end | walkOff | **Done** | code path |
| Club draws cheaply while off screen | `clubHidden` | **Partial**: the club's mirrors pause, its meshes are frustum-culled; its life and screen logic still step | perf run |
| Activity spots: bonfire (stumps), towels lying down, umbrellas, open sand | | **Done** | stills |
| Volleyball rally over the net | stepBall | **Done** (page piece in the camera layer) | stills (ball on the court) |
| Waders cut at the waterline, ripple, wandering in the water | | **Done** (depth cut, 3D ripple) | `t5/limbo.png`, `chat/beach-later.png` |
| Frisbee | stepFrisbee | **Done** (page piece) | stills |
| Boombox dancers (20 marks), boombox beat and notes | M36/M37 | **Done** (cutout in the room) | `party` boombox state in t5 |
| Lifeguard: random emote with binoculars, scanning | | **Done** (page piece) | stills |
| Jannies raking the sand (panel's number) | | **Done** | `jannies` on the sand in runs |
| Admission rings at the beach (clasp on a stump) | armband.js | **Done** | stills |
| Beach life: gulls, sanderlings, tower flag, embers, paddleboarder, splash, lamp / bulb flicker | beach-life.js | **Done** (beach-life.js's own code) | `BeachLife.debug()` in t5: 15 lights, gulls, flock, paddler, embers |
| Bonfire dance party (12 marks, caption, boombox makes room, party music switch) | | **Done** | t5: finished (22 s) |
| Limbo on the sand (the pack's set, the lane cleared) | | **Done** | t5: finished (13 s) |
| Lifeguard welcome | | **Done** | t5: "WELCOME TO THE BEACH!" (`t5/vice.png`) |
| PEPE vs YEE, Quickdraw, Reeducate on the sand, audience horseshoe | | **Done** | t5: finished (24 s, 11 s, 10 s) |
| Dear Leader down the ladder | | **Done** (code path; not played in a run) | |
| Duel name labels over the two duelists (`el.dataset.duel`, CSS) | | **Not ported** (the page's own element attribute; no 3D equivalent written) | |
| Director at the beach: auto next / peek / random, F R W, panel camera commands, 7 s peeks | | **Done** | landing follows in fA/fB logs |
| Thank-you over the sand on subs/gifts | | **Done** (code path) | |
| Ending: the live beach fades into the video, plays, holds, loops the banner shot | ending.mp4, loop.mp4 | **Done** (the videos in the 3D picture) | `ending/` frames; log "playing with the live chatters", "title on", "looping the banner shot" |
| Ending: chatters from the per-frame spot table (live grid) | | **Done** | `ending/ending-12.png` vs `normal/ending/ending-12.png` |
| Ending: ball, lifeguard, frisbee, boombox over the video | | **Done** | frames |
| Ending: the couple walking in, hearts | | **Done** | `ending/ending-end.png` |
| Ending: "Stream ending" title, beach-life's banner plane, pelicans, dolphin, sailboat | | **Done** | `ending/ending-end.png` |
| Ending: back to the live 3D beach / up to the club | stopEnding | **Done** | t6: `club` after the loop, 130 chatters back |
| Ending: rings and contact shadows under the chatters over the video | yes | **Partial**: not drawn over the video | `normal/ending/ending-12.png` |
| Old ending packs without a ground grid (frozen DOM copies) | yes | **Not possible** as on the page (it clones page elements); the live pack has the grid | |
| Free fly (Tab) at the beach | n/a | **Done** | `work/perf/fly-beach*.png` |

## What still differs

- The 3D club and the beach plates meet at stage y 1080: in the night club the 3D street and the plate's far sidewalk differ in
  brightness (the page's art is one painting there). During the trip the sunset crossfade hides most of it.
- In free fly the beach shows the pack's picture on the model's shapes: what the page camera sees is right, other faces have
  flat model colours, swaying palms and fluttering umbrellas move in the picture but not in the geometry, and the extra sea is a
  flat rectangle. The club stays at night in free fly during the trip.
- Lifeguard, ball, frisbee, gulls, flock, flag, embers, paddler and the limbo set are page pieces over the 3D picture (as M43's
  event pictures): they draw over chatters in front of them, and the lifeguard is not behind the tower's front rail.
- No rings and shadows under the chatters over the ending's video; duel labels at the beach not ported.
- Some Kick emotes fail to decode (pre-existing, M43): their walkers show a ring with an empty cutout.

## Cost

Uncapped (`fps=0`, headless Edge with `--disable-frame-rate-limit --disable-gpu-vsync`, ANGLE D3D11, RTX 3050 Laptop; no
blender.exe, GPU idle before; `work/perf.log`, `work/meter2.js`), at the beach landing with real chat:

| Run | Chatters (on the sand) | Draws | Triangles | Frames/s | p50 | p95 | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Beach, real chat, panel max 120 | 128 (98) | 154 | 408,069 | 258.3 | 3.8 ms | 4.8 ms | 6.3 ms | 12.3 ms |

For comparison M43's club with 125 chatters: 511 draws, 148 fps (the chatters' wet-floor copies are the club's only). The
beach is one draw for the model (all 1,711 pieces merged), plus the chatters, rings, shadows and ripples. Far above the
stream's 30 fps.

Memory: the beach model's merged geometry (88,645 triangles, positions and colours, ~3.2 MB on the GPU), the 960x804 picture
canvas and its texture (~3 MB each), the club-sunset texture (1920x1080, ~8 MB), the page-camera depth map (960x1344 float,
~20 MB on the GPU), the tall height map 960x1344 floats (4.9 MB, was 8.3 MB for the club alone), the ending's two video players
(made when the trip starts, as on the page). JS heap 195 MB with 128 chatters.

## Files

| File | Bytes | |
|---|---:|---|
| club/3d-beach.js | 122,910 | new (club/beach.js on the 3D page) |
| club/3d-beach-life.js | 39,867 | new (club/beach-life.js without the club room's pieces) |
| club/3d-test.js | 113,656 | was 101,577 |
| club/3d-test.html | 16,994 | was 16,095 (beach-shows.js, 3d-beach-life.js, the options) |
| club/3d-crowd.js | 130,731 | was 118,238 |
| club/art/beach3d-a/beach.glb | 3,984,036 | SHA-256 39afa22c…c027 |
| club/art/beach3d-a/camera.json | 1,809 | |
| club/art/beach3d-a/manifest.json | 636 | |
| blender/m44/beach3d-export.blend | 14,605,331 | editable export scene (links the oats from beach-h-copy.blend) |

New switches (`club/3d-test.html`): `beach=0`, `beachmodel=`, and the page's own `beachpack=`, `beachsecs=`, `beachpace=`,
`ending=`, `followmax=`, `life=0`, `lifesprites=0`.

## Captures and cleanup

Claude's test server on 18778 used throughout (not stopped). Headless Edge only through
`drafts/3d-test/parity-b/work/drive.mjs` (closes Edge through `tools/edgeguard.mjs`); afterwards no msedge.exe, no
blender.exe and no node process of mine. Panel commands sent to 18778: `beach` and `club` once each (run A, `work/fA.log`);
the server's scene is back at `club`. The other trips were started in the page itself (`Beach.onCmd`), so no other page on
18778 was moved. No commit, push or deploy. The `WORKING-ON.md` line was written by the orchestrator and is left for it.
