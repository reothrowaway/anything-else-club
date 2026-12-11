# M42 · 3D club, pass 5 (pass 4's overshoots fixed, parity finished)

10 Dec 2026, Claude Opus 5.5 subagent (Codex at 90% weekly usage). Brief: [briefs/OPUS-M42-club-3d-pass5.md](briefs/OPUS-M42-club-3d-pass5.md).

Deliverables: [empty](drafts/3d-test/pass5/empty/shot.png) (20 s, `dgg=0&kick=0`) · [real chat](drafts/3d-test/pass5/chat/shot.png)
(60 s fill, 40 chatters) + 100 frames `drafts/3d-test/pass5/chat/f0000.jpg`-`f0099.jpg` (10 fps). Target
`drafts/3d-test/pass4/1-real-club.png`. Page-only pass: the model did not change (no `club3d-c`, no Blender run).
Backups: `logs/{3d-test.js,3d-test.html,3d-screen.js,3d-emotes.js,3d-life.js}.bak-before-m42`. Helpers and rounds in
`blender/m42/` (`reg.mjs` region means for this brief, `tiles.mjs` dance tile colours, `pts.mjs`, `shot.sh`,
`variants.sh`, `twoshots.mjs` two stills of one load for motion checks, `dumpmirror.js`, `perf.sh`, crops `c-*.png`,
rounds `r0`-`r8chat`, `v/`, `sw/`, `timing/`). Real DGG and Kick chat only, no demo or synthetic chat. Camera registration,
walkers, chat, names, bubbles, keys and every existing switch are unchanged.

## Points 1-7

| Region (stage px) | Target | Pass 4 | Pass 5 |
|---|---|---|---|
| P1 floor 940-1140, 560-640 | 77,48,133 | 69,41,124 | 80,45,129 |
| P1 frog pool 300-430, 660-720 | 127,79,169 | 94,70,143 | 135,86,171 |
| P1 stairs reflections 1000-1280, 500-580 | 96,57,144 | 88,50,137 | 103,60,143 |
| P3 upper bay 1400-1900, 60-130 | 119,80,163 | 103,75,158 | 117,76,169 |
| P3 lower bay 1400-1900, 130-200 | 84,45,130 | 117,76,158 | 87,48,133 |
| P3 streak 1770-1850, 135-155 | 89,49,136 | 230,194,246 | 98,68,157 |
| P3 bay pink/cyan/navy % (upper; lower) | 25/8/14; 22/1/31 | 14/8/15; 24/5/24 | 24/9/14; 20/2/32 |
| P4 medallion 1050-1300, 600-700 | 80,55,113 | 70,47,99 | 72,50,103 |
| P5 dance 400-900, 570-740 | 112,97,159 | 100,76,156 | 108,99,162 |
| P5 teal / pink tiles | 57,151,166 / 163,68,163 | 31,121,147 / 168,49,174 | 50,156,174 / 176,68,163 |
| P5 front edge 520-940, 730-800 | 86,60,143 | 80,49,138 | 86,59,143 |
| P7 warm left of stairs 1000-1070, 500-580 | 123,76,153 | 78,44,135 | 128,75,154 |
| P7 under the booth 1450-1520, 540-620 | 141,105,166 | 124,81,162 | 147,101,169 |
| pipes 1140-1200, 175-275 | 153,116,131 | 155,120,133 | 152,115,123 |
| frame | 101,66,142 | 99,64,139 | 99,64,139 |

(The tiles move with the light director, so tile readings vary a little from still to still.)

1. **Club too dark.** The wet club floor and the medallion's floor (`Violet aggregate field`) now carry alpha 0.96 in the
   picture; the final pass grades that marker gentler (the dark/mid curve bottoms at x0.80 instead of x0.66) and the rest
   keeps pass 4's contrast and outlines. Floor tint a touch warmer. The frog's pool is wider (66 page px across, the
   target's ellipse) and stronger, the left truss pool a little stronger. New floor returns for the bar platform's globe
   lamps (amber, pink and rose columns left of the stairs, weaker ones under the stair globes).
2. **Screen.** The garbled, "overlapping" rows were the screen canvas minified 4x into the 960x540 room picture (rows
   aliased and seemed to bend into each other). Now the room's final pass fills the full 1920x1080 canvas (each native
   pixel a 2x2 block, the room looks the same: every output pixel reads the middle of its native pixel) and the screen quad
   is drawn over it at full resolution with the club page's own LED layout (3 px pitch, 2 px when it needs more lines,
   the page's margins, unlit dots, lit dots in #ff5fa8 / #8fe6ff / #ff3b5c with the page's blur glow). It hides itself
   per native pixel where the room's depth has something in front (the DJ sheep, chatters, free fly; 10 cm tolerance).
   The quad is one affine map from corners 0, 1, 3 like the page's CSS matrix, lifted 10 cm toward the page camera (at
   `px=1` the right end of the lines had gone behind the panel). A faint violet backing makes the 3D panel the art's tone
   so the unlit dot grid reads. Plain mode (`led=0`) is laid out like the page's #screen: words wrap inside the panel,
   the small line at most two rows with an ellipsis, the page's fonts and glows. Scrolling: the real page does not
   scroll its screen text (lines wrap, `.small` is clamped to two rows, the content changes every 8 s), and the 3D page
   does the same. `screenhd=0` = the M41 way.
3. **Lower bay.** The water reads the towers' mirror image with three taps from the far shore down into it (the
   most coloured, brightest tap wins; M41's single tap at the shore read the towers' dark feet, a per-channel max turned
   pink plus cyan white), less stretched toward the shore (0.45 instead of 0.10), each row on a smooth travelling sine (the
   target's wavy columns), rarer dash breaks, steeper contrast (power 2.3, gain 2.6, saturation 2.4, colour gate
   0.45-0.75). The shimmer strips' own colour and their lavender lobes are cut (0.5 and 0.08), and the lower bay
   (z -29.5 .. -24.5) gets less of them and of the echo. The white streak (the bright pale wash at 1770-1850, 145) is
   gone with it. Tuning numbers stay on the address (`t_wm`, `t_wp`, `t_wk`, `t_wg0`, `t_wg1`, `t_wsat`, `t_wsp`,
   `t_wsh`, `t_wz`, `t_wb`, `t_ws`).
4. **Posterize banding.** The 0.96 marker (wet floor, medallion field) is left out of the stepped shading; buildings,
   brick, bar, planters, railings keep it.
5. **Dance floor.** Teal lighter and less grey (more red in it, the grade's cyan pull no longer greys it), pinks a
   touch warmer; the front-edge returns stronger (power 1.85 to 2.7, a little wider and longer).
6. **Sidewalk ghosts.** Not the mirror and not the model: the art pack's vendor and bouncer loops carry their own
   wet-sidewalk reflection under the feet (it matches the club page's base art, so it never shows there). Their sprites
   now cut the bottom of each frame (vendor below 55/82 of the cell, bouncer below 38/49). The model's own vendor and
   bouncer figures are hidden once the life sprites are there (merged on their own, no extra draws), so free fly shows
   one of each.
7. **Warm colour.** Candle amber under the booth stronger (2.0 and a second amber return); the amber/pink columns left of
   the stairs (point 1); the crescent counter's top is warm peach-pink (was lavender-white), `Bar.Shelf.1` peach; the
   organ pipes warmer tan with pink-magenta on their shaded sides (their dark tips are the model's).

## Point 8: parity

| Item | State |
|---|---|
| Palm and flag wind | **Done.** The club page's wind (one wind for the scene, calm and windy spells, gusts rolling in from the left) and its per-palm spring, driving the model's own outdoor palms (palm-15 and up; palm-01..14 in pots inside stay still) in the vertex shader: the lean grows with the square of the height above the palm's foot, the fronds shiver; `Hotel.Flag.*` / `Hotel.Awning.*` flutter faster in a gust. No sprite copies, so nothing doubles and it moves in free fly. `wind=0`. |
| Truss spot sweeps | **Done.** The six pack sweeps (48 frames on the 12 fps clock, each head 7 frames on, beams 0.6 + 0.4 kick): the turning head art over the model's heads, the additive beam lying on the floor. The `undercolor` layer (the club page's pre-lit floor) is left out: it would paint the page's floor over the 3D floor. |
| Window banks | **Done.** The 38 `*.Windows` banks (13 hotel, 5 infill, 20 bay towers, the page's 38 `windows.*`) switch off and on, each on its own clock (30-115 s cycle, 8-30 s dark, 0.3 s fade, to 10%). `winbank=0`. |
| Rain, ripples, showers | **Done.** The page's weather: a 45-90 s shower every 8-20 min (first after 4-12 min), easing in and out; the eight rain strips and three ripples lie on the road; the panel's `showers` off stops new ones; `rain=1` keeps it raining. |
| Bay boat lights, clouds | **Done** (the pack loops on the bay and in the sky), plus the two lamp moths. |
| Tile boost under dancers | **Done.** +0.45 per dancer on the tile under them (the page's tileBoost, up to 1.7x), in the tile shader. |
| Jukebox record | **Done.** Turns while someone stands at the jukebox. |
| VIP sparkler, dominoes | **Done.** Sparkler 25 s on a gifted sub (DGG `support` via core.js, Kick `support` events, the panel's gift tests; `vipBottle` off = none); dominoes while someone has settled at booth 1769. |
| Lime press | **Done.** Plays once 250 ms after the cat starts to pour. |
| Door queue | **Done.** About 45% of arriving chatters line up at the rope's four marks beside the bouncer; every 2.5-6 s the bouncer waves the first in: through the gap, then a straight line to a free spot in the club. `queue=0`, panel `doorQueue`. |
| Drinks | **Done.** Half the chatters (`holding=`, panel `drinks`) carry one of the six pack drinks at the emote's right side, 14% up (the page's `.held`); not jannies or anyone queueing. Seated-drink art (bar stools, booths) is not ported: 3D chatters don't sit. |
| Jannies leave by a door | **Done.** A janny clocking off walks to the nearest door it can reach in a straight line (the door swings open), then fades out there (0.5 s); with no clear line it fades where it stands as before. |
| Mop that reads | **Done.** The page's swing: 9 degrees at a quicker beat while a stroke moves, 7 otherwise, with the small bob. The club page leaves no painted patches; its "patches" are the spots mopped in strokes, which the 3D page already does. |
| Skater, raccoon, door swings, beat neon | **Seen working** in a 110 s real-chat check: skater off/in/out, raccoon home/out/serve/back, ibis sit/fan, cat idle/shake/pour, sheep groove/scratch, bouncer idle/wave, vendor idle/serve, up to 6 door leaves open; neon/sign pulse on the 118 BPM clock (pass 4 code). |

Not ported: the drain steam and the truss floor haze (big source-over overlays drawn for the page's 2D floor), the limbo
event props (events are not on the 3D page), seated drinks (no seats in 3D).

## What still differs

- Bay: the columns are finer zig-zags than the target's broader colour columns, and there are fewer yellow glints; the
  means match (117,76,169 vs 119,80,163).
- Stairs reflections a little bright (103,60,143 vs 96,57,144); the frog's pool a little strong (135,86,171 vs
  127,79,169); medallion a little dark (72,50,103 vs 80,55,113).
- Pinks of the dance tiles a touch brighter than the target's (176,68,163 vs 163,68,163).
- The pipes' shading is a tint: the target's pipe art has crisper pink highlights.
- Door queue entry and the jannies' way out are straight lines (no A* routes on the 3D page).

## Cost

Draw calls (page camera, `renderer.info`): empty 112-116 (pass 4: 88-94): sweeps 12, boats 2, clouds 3, moths 2,
wind 1 (palms merge on their own), window banks merged; the press, sparkler, dominoes, record and rain only draw while
shown. With 40 real chatters 165-178 (pass 4: 122-135 with 30-40): drinks add one draw per holder (12-23).

Uncapped frame meter (`bash blender/m42/perf.sh`, `blender/m38/meter.js`, headless Edge, ANGLE D3D11, RTX 3050 6GB
Laptop, room at 960x540, canvas now 1920x1080; all checks true incl. zoom, free fly, orbit; GL error 0; no page errors).
No blender.exe, but **the GPU showed 16-23% use from other apps** before the runs (no OBS), so treat these as noisy:

| Run | Draws | Frames/s | p50 | p95 | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| Real chat (40 s fill, 41 chatters) | 173 | 273.6 | 3.6 ms | 5.9 ms | 7.9 ms | 22.6 ms |
| Empty, life loaded | 112-113 | 466-530 | 1.9-2.2 ms | 2.7-3.0 ms | 2.9-4.2 ms | 12-20 ms |
| Empty, `screenhd=0` (canvas 960x540) | 116 | 543 | 1.8 ms | 2.6 ms | 2.9 ms | 4.6 ms |
| Empty, `wind=0&winbank=0&queue=0&holding=0` | 115 | 582 | 1.6 ms | 2.6 ms | 2.8 ms | 5.1 ms |

(Pass 4's chat reading had 14 chatters at the meter's start; this one had 41.) Per effect: the full-size canvas is the
final pass at 4x the pixels (within run-to-run noise here, about 0.05-0.1 ms); wind is a few ALU ops on the 166k
palm/flag vertices; window banks a few ops per window pixel; tile boost a 48-float uniform; the screen overlay one quad.
All far above the stream's 30 fps.

Memory: canvas drawing buffer 1920x1080 instead of 960x540 (+6 MB), the depth texture now always there for the screen
(2 MB at px=2); the new pack art: 35 PNGs, 1.43 MB on disk, up to 43 MiB as textures (the rain strips and beams are big
sheets; rain loads up front, shown only in a shower); drink sprites share six materials.

## Files

| File | Bytes |
|---|---:|
| club/3d-test.js | 109,332 (was 86,915) |
| club/3d-test.html | 5,610 (was 4,416; new switches documented) |
| club/3d-screen.js | 21,713 (was 17,192) |
| club/3d-life.js | 31,677 (was 24,561) |
| club/3d-emotes.js | 8,805 (unchanged) |
| drafts/3d-test/pass5/empty/shot.png | SHA-256 `6ff7f168c71d038d4ccfa4920f934f5b5037089a18966b8ec34212455b7e2626` |
| drafts/3d-test/pass5/chat/shot.png | SHA-256 `0473d8f88504422988260961ed585e9a8c8ec85fb7b4b63434011983a6165bf7` |

New switches: `screenhd=0`, `wind=0`, `winbank=0`, `queue=0`, `holding=`, `rain=1`, tuning `t_*`. Checked without page
errors: defaults, real chat, `px=1`, `screenhd=0`, `glow=0`, `merge=0`, `wind=0&winbank=0&queue=0`,
`refl=0&outline=0&poster=0`, `led=0`, `rain=1`, `life=0`.

## Captures and cleanup

Claude's test server on 18778 used throughout (not stopped; no server of my own). Headless Edge only through
`tools/club-shot.mjs` and `blender/m42/twoshots.mjs` (both close Edge through `tools/edgeguard.mjs`); afterwards no
msedge.exe and no node process of mine left. No commit, push or deploy. The `WORKING-ON.md` line for this job was
written by the orchestrator and is left for it to remove.

## M42b · three fixes before testers (11 Dec 2026)

Claude Opus 5.5 subagent (Codex at 90%), brief [briefs/OPUS-M42b-club-3d-three-fixes.md](briefs/OPUS-M42b-club-3d-three-fixes.md),
the three findings of `drafts/3d-test/pass5/review-opus.md` the owner OK'd. Backups `logs/{3d-test.js,3d-test.html,3d-life.js,3d-screen.js}.bak-before-m42b`
(only `3d-test.js` and `3d-life.js` changed). Deliverables: [empty](drafts/3d-test/pass5b/empty/shot.png) (`dgg=0&kick=0`, 20 s) and
[real chat](drafts/3d-test/pass5b/chat/shot.png) (60 s fill, 40 chatters) + 60 frames `chat/f0000.jpg`-`f0059.jpg` (10 fps). Helpers and
checks in `drafts/3d-test/pass5b/work/` (`reg.mjs` the three spots, `cols.mjs` column steps, `doorprobe.js` the door count, crops `c-*.png`).
Real DGG and Kick chat only; no page errors in either capture.

1. **Frog washed out.** Not the floor pool: the truss sweep beam (`sweep.spot.1.x.beam`, additive) lies on the floor pulled 0.4 m toward
   the viewer, so it was drawn over the frog. The beams now draw first (`renderOrder -1`) and the frog and the chatters cover them, as on
   the club page (its sweeps are painted into the room canvas under the people). The frog is solid in front of its pool.
2. **Seam at x 1185.** The right edge of the `sweep.spot.2.3.beam` rectangle (674-1186 x 452-764). AdditiveBlending also adds to the
   picture's alpha, so every additive sprite's whole rectangle (transparent part included) lost the club floor's 0.96 marker and got the
   darker grade. Additive sprites now add colour only and keep the alpha (custom blending, alpha factors zero/one). No other change: the
   beam areas are graded like the floor around them, as intended in M42.
3. **Door queue pile.** The queue was already capped at the art's four marks and stood on them; the pile was the rest: chatters idling at
   the rope (on the terrace behind it and on the sidewalk in front), new ones turning up there, plus the four in line, all a size larger
   than on the club page. Nobody but the queue now picks a spot or turns up at the door (the marks, the rope and the bouncer's rectangle,
   about 862-1035 x 828-938); everyone else walks through it normally. The queue is unchanged (four marks, waved in every 2.5-6 s, through
   the gap). `queue=0` turns the door zone off with the queue.

| Spot (stage px) | Target | Pass 4 | Pass 5 | Pass 5b |
|---|---|---|---|---|
| frog 340-390, 670-720 (empty) | 135,104,150 | 121,96,143 | 171,115,183 | 156,111,170 |
| frog pool 300-430, 660-720 (empty) | 127,79,169 | 94,70,143 | 135,86,171 | 130,84,167 |
| seam: left 1170-1184 / right 1186-1200, 555-710 (empty) | 75,48,115 / 69,44,114 | 68,43,104 / 61,38,102 | 68,44,104 / 69,44,113 | 75,49,115 / 69,44,113 |
| seam: rows with a +5 step at 1185/1186 (empty) | - | - | 81% | 0% (-3%) |
| medallion 1050-1300, 600-700 (empty) | 80,55,113 | 70,47,99 | 72,50,103 | 76,52,108 |
| queue 860-1010, 830-920 (chat) | 156,111,174 | 151,100,177 | 127,114,154 | 122,110,133 |

Door count over 30 s after a 50 s real-chat fill (`doorprobe.js`, one sample a second): before, 3.5 queued, 0.3 others standing at the
door, 1.2 others overlapping the bouncer (max 3); after, 3.4 queued, 0 standing, 0.6 overlapping (passing through, max 2); none in front
of him either time (the queue's marks are behind the bouncer's card in depth).

Still differs: the frog's pool is hot pink-white on its left (the left truss pool and the floor returns of the truss lamps, pass 5's tuning)
where the target's is a soft magenta, which keeps the frog box lighter than the target. The frog reads a touch teal: the final pass's cyan
pull applies to every pixel, and the 0.99 "art" alpha marker never survives NormalBlending over the room (0.99 + 0.01 x dst alpha), so
chatters and sprites are graded like the room too (pre-existing, left alone: changing it changes every chatter's look). The four in line
are still close together (the art's marks are 33 px apart, the 3D emotes about 60-75 px wide) and their name boxes sit on the bouncer's legs;
his head and body stay in front of them.
