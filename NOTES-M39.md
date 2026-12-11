# M39 · 3D club, matching pass 2

10 Dec 2026, Claude Opus 5.5 subagent (Codex at 90% weekly usage). Brief: [briefs/OPUS-M39-club-3d-match-pass2.md](briefs/OPUS-M39-club-3d-match-pass2.md).
Stills: [empty](drafts/3d-test/pass2/empty/shot.png) · [real chat](drafts/3d-test/pass2/chat/shot.png) · target [1-real-club.png](drafts/3d-test/pass1/1-real-club.png) · pass 1 [3-3d-after-pass1.png](drafts/3d-test/pass1/3-3d-after-pass1.png).

Page-only pass: `club/3d-test.js` and `club/3d-test.html` changed, the model did not (`club3d-b` as delivered by M38, no new
`club3d-c`, no Blender run). Backups: `logs/3d-test.js.bak-before-m39`, `logs/3d-test.html.bak-before-m39`. Camera
registration, walkers, chat, names, bubbles, keys, `?px=1`, `?model=`, `?refl=0` and `?glow=0` are unchanged; `?model=/club/art/club3d-a/club.glb`
still loads without page errors. Thirteen capture-and-adjust rounds against the target.

## What changed, by brief point

**1. Floor and reflections.**
- The club floor (`Violet floor`) is graded lighter and warmer in its own shader (x1.55/1.12/1.55 plus a small violet
  lift): open floor at (1000,600) is now 75,40,140 (target 79,45,143, pass 1 50,35,103); at (1400,620) 73,40,132
  (target 75,46,138).
- Only bright sources streak. The mirror is read through a bright-pass that needs both brightness and colour
  (`smoothstep(.55,1.0,max)` times a saturation weight), so railings, pillars, steps and walls leave nothing; the
  pink flood under the bar stairs and the railing/pillar mirror images (1000-1300, 470-560) are gone. What passes is
  smeared down the screen in nine nearest-texel taps (lamps, neon, lit tiles leave a column under their image) and kept
  in its own colour (saturation x1.45).
- The wavy banding came from coherent sine offsets of the mirror lookup and a sine "broken" factor along world z.
  Both are removed for the floor, street and sidewalk. Instead each return is cut into world-anchored columns about two
  native pixels wide across the view direction, each with its own strength, and each two-pixel row of a streak is
  shifted sideways by its own random amount (hash of row and streak, not a wave), which gives the jagged, pixel-stepped
  column edges the target's street shows without horizontal bands. Columns turn with the camera like the streaks did.
- The fixture field (street lamps, doors, accents) draws flat-topped lobes with a hard edge, narrower near the
  source, so the street returns read as separate columns with dark street between them. Street mean
  (1000-1900, 820-1000): 101,70,130 against the target's 103,73,133 (pass 1 116,83,140).
- The pink door aperture is down from 1.6 to 0.75: the target's door returns are cyan and amber.

**2. Glow.** A new soft bloom (`?bloom=0` turns it off): bright, coloured pixels (white page text and pale walls
hardly count) are box-filtered into a 240x135 half-float target (8 stage pixels per texel at any `px`), blurred with
9-tap passes across and down, and added in the final pass at 0.26. The tight M38 halo is stronger (0.04 to 0.08,
threshold 0.40). The sign now has a soft magenta halo on the wall; lamp globes and the roof band glow amber and
magenta. The roof band reads thicker because its cornice (`Parapet • stepped cap`) is graded magenta (saturation 1.45,
less green) under the neon.

**3. Dance floor.** The 48 tiles get their own material: darker and deeper (x0.62/0.66/0.54, saturation 1.06), with a
per-tile brightness (0.72 to 1.22, a `clubTone` vertex attribute so the merged draw keeps it). Teal tiles 46,145,165
(target 58,155,169, pass 1 79,200,214); magenta 163,67,145 (target 175,68,161, pass 1 204,93,195). Light pools on the
floor (`setupFloorPools`, placed by page pixel and projected to the floor, 12 slots, stepped in 1/20 levels): the
frog's magenta spot (366,704) with a hot middle, a blue-violet pool with a magenta middle at the right truss (898,592),
a faint blue-violet one at the left truss (322,688), faint magenta spill off the dance floor's front-right and back
edges.

**4. Colour balance.** Final pass: green pulled out of cyans (`g = .92g - .18 max(0, g - r)`, `?grade=0` turns it off).
Per-part grades (material clones keyed by node name): masonry walls toward violet (saturation 1.45, x0.80/0.56/1.04),
backbar and bar canopy darker violet, the city blocks behind bluer and darker (lit windows untouched), the bar's
organ-pipe fins muted to warm tan instead of blown-out white, the sign a slightly hotter pink. Water: the bay surface
and the twenty `Bay.Shimmer` strips go through a lavender matrix; shimmer at (1600,90) 155,125,211 (target 133,99,195,
pass 1 78,152,230), water region 132,82,152 (target 119,80,163). Frame mean 110,72,147 (target 101,66,142, pass 1
106,79,138): green is now close, red and blue a little high.

**5. Chatter size.** `heightAt` no longer multiplies the club's person height by 1.15, and a wide emote is scaled so
it is never wider than 1.25 of that height. Measured on the page with real chat: 54 to 62 px in the delivered chat still
(12 DGG chatters; Kick had no chatters in the 60 s fill), 54 to 67 px in an earlier 40-chatter round. Cap = scene.json
person height (55 at the back, 68 at the front).

**6. Window panes.** The glazing is 26% darker where it is glass and carries broken vertical pink and cyan neon
smears a pixel column wide over the existing blue fragments.

Overlapping names and bubbles are untouched (owner, 6 Dec 2026).

## What still differs

- Upper half of the frame is still brighter than the target by about 15-30 in red and green per 240x173 cell (city,
  palms, parapet). Much of it is the target's black outlines and posterized shading (next pass); some is the bloom
  lifting dark palms near lit windows.
- Sign wall region is lighter (161,71,174 vs 134,54,151): our halo is a little broader and the brick lighter than the
  target's dark navy-violet.
- Street returns are still thinner and dimmer than the target's broad amber, pink and cyan bands; the target also has
  more sources (traffic, page sprites) feeding them.
- The promenade paving stays lavender; the target's is pinker (not in this brief).
- Pools are approximations: the right truss pool reads as a blob with streaks rather than the target's clean ellipse.
- Bright lamp globes on the balustrade leave pale lavender columns; the target's are amber.
- Page sprites (DJ sheep, cat bartender, frog, mascots, traffic, screen text, jannies), outlines and posterize are left
  for a later pass as the brief says.

## Readings (1920x1080 stills, [blender/m39/px.mjs](blender/m39/px.mjs))

| Point or region | Target | Pass 1 | Pass 2 |
|---|---|---|---|
| Floor (1000,600) | 79,45,143 | 50,35,103 | 75,40,140 |
| Floor (1400,620) | 75,46,138 | 48,35,96 | 73,40,132 |
| Water shimmer (1600,90) | 133,99,195 | 78,152,230 | 155,125,211 |
| Frame mean | 101,66,142 | 106,79,138 | 110,72,147 |
| Floor mid 950-1350, 560-640 | 73,47,128 | 66,48,104 | 80,48,130 |
| Street 1000-1900, 820-1000 | 103,73,133 | 116,83,140 | 101,70,130 |
| Left of dance floor 300-450, 620-760 | 108,71,164 | 84,68,130 | 100,65,155 |
| Water 1400-1900, 60-130 | 119,80,163 | 139,88,177 | 132,82,152 |
| Railing reflections 1000-1300, 470-560 | 111,63,153 | 114,79,140 | 116,73,150 |
| Teal tiles (mean) | 58,155,169 | 79,200,214 | 46,145,165 |
| Magenta tiles (mean) | 175,68,161 | 204,93,195 | 163,67,145 |

## Cost

Headless Edge, ANGLE D3D11 on the RTX 3050 6GB Laptop GPU, 960x540, empty room, eight seconds at the settled page camera
after zoom, free fly, orbit, help and reset (meter: `blender/m38/meter.js`), uncapped (`--disable-frame-rate-limit
--disable-gpu-vsync` via [blender/m39/perf-options.mjs](blender/m39/perf-options.mjs), runner
[blender/m39/perf.sh](blender/m39/perf.sh), results in `blender/m39/timing/`). All checks true, no page errors, GL
error 0. Nothing else was using the GPU (no blender.exe). Single runs; the differences between them are within
browser scheduling noise.

| Run | Draw calls | Frames/s | p50 | p95 | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| Pass 2 (all on) | 51 | 1143.5 | 0.8 ms | 1.2 ms | 1.4 ms | 13.9 ms |
| `bloom=0` | 48 | 1205.7 | 0.8 ms | 1.2 ms | 1.4 ms | 6.6 ms |
| `grade=0` | 51 | 1197.9 | 0.8 ms | 1.1 ms | 1.4 ms | 4.8 ms |
| `glow=0` (halo, bloom, grade off) | 47 | 1253.2 | 0.8 ms | 1.1 ms | 1.5 ms | 6.8 ms |
| `refl=0` | 45 | 1259.6 | 0.8 ms | 1.1 ms | 1.4 ms | 5.9 ms |

Draw calls 40 (pass 1) to 51: +3 for the bloom (prefilter, blur across, blur down) and +8 for the per-part material
clones (walls, cornice, backbar, city, fins, shimmer, sign, dance tiles), each still one merged draw. `?px=1` renders
1920x1080 with 51 draws and no GL error. Triangles unchanged (521,816).

Per effect: the bloom is three full-screen passes on a 240x135 target (32,400 pixels each, 4 + 5 + 5 taps); the wet
receivers now take up to nine mirror taps instead of one plus one fixture-field tap; the floor loops over 12 pool
slots; the per-part grades are a few multiply-adds. None of it scales with chatters.

Memory: two 240x135 RGBA half-float bloom targets, 0.49 MiB; cloned dance-tile geometry with the tone attribute, 95
small meshes, under 0.1 MiB; material clones share the model's textures (no new textures). No new model files.

## Files

| File | Bytes |
|---|---:|
| club/3d-test.js | 54,663 (was 40,206) |
| club/3d-test.html | 3,311 (was 3,066; documents `bloom=0` and `grade=0`) |
| drafts/3d-test/pass2/empty/shot.png | 1,013,764, SHA-256 `b9b351519e30d30528cde0bb2a8ea96e59e3886a4d7950ca0635cbc1ecd5a74b` |
| drafts/3d-test/pass2/chat/shot.png | 1,059,516, SHA-256 `e16ad5dbc38099199d2dca3bfcedbac03218ce10c6bec2e6f04227c3acb3f6f8` |

Helpers in `blender/m39/`: `shot.sh` (the brief's empty capture), `px.mjs` (PNG decoder on node:zlib and the readings
above; this PC has no Python imaging), `pts.mjs` (point readings), `grid.mjs` (8x6 difference map), `tiles.mjs` (dance
tile means), `crop.mjs` (side-by-side zoomed crops), `pick.js` (glTF node under a page pixel), `perf.sh` and
`perf-options.mjs` (timing). `blender/m39/full-resolution/shot.png` is the `?px=1` check.

## Captures and cleanup

Test server `node club/server.mjs 18778` (PID 31948, DGG and Kick connected), stopped by exact PID; port 18778 had no
listener afterwards, no msedge.exe, no blender.exe and no capture node process left. Headless Edge only through
`tools/club-shot.mjs` (random CDP port 9700-9799, temp profile, edgeguard). Real chat only. No commit, push or deploy.
