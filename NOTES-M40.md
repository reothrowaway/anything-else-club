# M40 · 3D club, matching pass 3

10 Dec 2026, Claude Opus 5.5 subagent (Codex at 90% weekly usage). Brief: [briefs/OPUS-M40-club-3d-match-pass3.md](briefs/OPUS-M40-club-3d-match-pass3.md).
Stills: [empty](drafts/3d-test/pass3/empty/shot.png) · [real chat](drafts/3d-test/pass3/chat/shot.png) · target
[1-real-club.png](drafts/3d-test/pass2/1-real-club.png) · pass 1 [2-3d-pass1.png](drafts/3d-test/pass2/2-3d-pass1.png) ·
pass 2 [3-3d-pass2.png](drafts/3d-test/pass2/3-3d-pass2.png).

Page-only pass: only `club/3d-test.js` changed (`club/3d-test.html` is unchanged: no new switch, nothing new is heavy).
The model did not change (`club3d-b`, no `club3d-c`, no Blender run). Backups: `logs/3d-test.js.bak-before-m40`,
`logs/3d-test.html.bak-before-m40`. Camera registration, walkers, chat, names, bubbles, keys, `?px=1`, `?model=`,
`?refl=0`, `?glow=0`, `?bloom=0`, `?grade=0` are unchanged; `?model=/club/art/club3d-a/club.glb`, `refl=0`, `glow=0` and
`px=1` all load with no page errors (`blender/m40/switch/`). About 30 capture-and-adjust rounds against the target
(kept: `blender/m40/r1`, `r9`, `r19`, `r31`; r31 is the delivered look).

## What changed, by brief point

**1. Water and bay.** Pass 2's lavender matrix is gone, from the water and from the shimmer strips.
- The twenty `Bay.Shimmer` strips cover most of the visible bay, so they now get the water's own shader (a fifth wet
  family, `shimmer`), not only a colour grade; the strips and the water surface share one material per family.
- Dark navy base (`BAY_NAVY`, about 25,24,84 on screen) with only a little of the baked colour left.
- The skyline's mirror image is stretched down the whole bay: each water pixel reads the mirror nearer the far shore
  (`uv.y = mix(shore, uv.y, .30)`, shore at world z -32.5), so the pink and blue towers give colour columns as in the
  target instead of a thin strip under the skyline.
- Those columns are displaced sideways by a triangle zig-zag (`bayZig`, about a dozen stage pixels deep, slowly
  moving), with a gentle crest/trough brightness (`bayBands`); a contrast curve (`pow 1.9`, threshold) sends dim sky and
  wall reflections to navy and keeps the lit towers saturated (saturation 1.8).
- Hue fixes: blue tower reflections read cyan (green raised toward blue); pinks stay magenta (blue kept at least 0.82
  of red, otherwise the curve turned salmon pink red); warm, red and pale reflections (shore lamps, window lights)
  count 10% (they stretched into a pale orange band across the bay).
- Yellow glints: single twinkling amber cells (hash, 1.2% of cells).
- Readings, water 1400-1900, 60-130: darkest third 27,23,87 target / 67,40,105 pass 1 / 66,39,91 pass 2 / **55,36,95**;
  pink 25% / 36% / 23% / **26%**; cyan 8% / 12% / 0% / **6%**; yellow 2% / 4% / 4% / 4%. Whole bay 1350-1920, 40-200:
  mean 101,59,146 / 120,76,157 / 122,71,149 / **118,71,157**.

**2. Reflection colour.**
- Floor, street and sidewalk returns take their source's hue: the echo's colour is normalised and raised to the power
  2.6 at the same brightness (pale lavender goes pink, pale amber goes amber, white stays white) and kept below
  clipping (pass 2 pushed saturation x1.45 and clipped to white-lavender).
- Pale sources pass much less: the saturation weight in the bright-pass is `mix(.12, 1, smoothstep(.40,.75,sat))`
  (was `.25` / `.35-.70`).
- Below the bar stairs: the balustrade globes' fixture lobes are amber and weaker (power 0.85 to 0.32), so the four
  pale lavender columns are gone; region 1050-1280, 520-580 is 91,52,139 (target 75,47,134, pass 2 98,61,142).
- Under the booths: hot pink 1.20, candle amber 1.25, cyan 1.0, violet 0.65 (were all 0.85): pink, amber, cyan and
  violet columns as in the target (region 137,98,158; target 140,99,156).
- Dance floor front edge: the row-6 tile lobes are stronger (power 0.62 to 1.85, a little longer) and their colour
  pushed to pure pink/cyan, so vivid pink and cyan streaks hang under the front edge (still weaker than pass 1's
  mirror image). The magenta spill disc at (738,736) is removed (region 640-840, 740-790: 82,52,147, no stain).

**3. Dance floor.** Hot magenta (multiplier .86/.44/.82 instead of .62/.66/.54), saturation 1.15, about 15% brighter;
teal .64/.66/.54; per-tile tone 0.70-1.28 (was 0.72-1.22). Three teal tiles (row/col 1,3 · 4,6 · 5,1) are lit bright
cyan (tone 1.8 plus a cyan-white lift). Region 400-900, 570-740: 113,95,172 (target 112,97,159, pass 2 95,89,146).
Magenta tiles 197,57,188 (target 175,68,161, pass 2 163,67,145), teal 47,160,181 (target 58,155,169); per-tile spread
sd 109/106 (target 112/121, pass 2 74/90).

**4. Sign wall.**
- Brick (`wall` grade) x0.85: .68/.48/.88. Plain brick away from the sign now sits at or slightly under the target
  (740,300: 56,26,103 vs 65,33,114).
- Most of the remaining haze was bloom, not brick. New: a per-material **bloom weight in the alpha channel** of the
  halo target (opaque materials write 1): the sign's tubes carry 0.45 and the roof neon segment over the sign wall
  (`Parapet.Neon.3`, same colour) 0.50. The bloom prefilter multiplies by it; the tight halo by `mix(.25,1,a)`. Lamp
  globes, the rest of the roof band and the other neon keep full bloom. The sign is a little more saturated and less
  green (1.20, .88/.64/.86).
- Halo region 420-720, 190-240: 138,49,160 (target 130,53,157, pass 2 156,60,176; dark third now matches 52-61). Sign
  wall 380-760, 190-340: 144,53,158 (target 134,54,151, pass 2 161,71,174).

**5. Street streaks.** The asphalt family has its own column code: rows one native pixel deep, each shifted sideways
by a slow two-sine wobble plus its own random step per streak band (about ±7 stage px), cut into wide columns
(`x3` instead of `x9.5` per metre) with only a gentle strength change and a small random per-row change. The returns
are broad bands with the target's ragged horizontal wobble, still pixel-stepped, no barcode columns and no horizontal
banding. Region 1150-1900, 800-1060: 96,67,126 (target 92,66,126).

**6. Small items.**
- Gold speckle (1870-1920, 400-470): it was the back street (wet asphalt behind the club, x > 20, z < 0) catching
  fixture returns; those returns are now off there. 73,41,119 (target 55,29,112, pass 2 106,62,127).
- Organ pipes cream instead of orange-tan: fins grade saturation 0.70, .60/.53/.53. Brightest pixels 210,188,176
  (target 201,186,170, pass 2 205,162,151).
- Window panes: more saturated royal blue (saturation 1.55, .82/.86/1.12 on the glass), a magenta band across the
  middle of each window (world height 4.22-4.78 m, so it follows the wall's slant, each two-pixel row slightly broken)
  and a thin cyan line above it; pass 2's vertical pink smears are toned down (0.60 to 0.45).

Not touched: chatters (size code unchanged, 55-70 px), names, bubbles (overlaps intended), floor violet, no banding on
floor or street, no pink flood at the bar stairs, bloom and lamp glow elsewhere.

## What still differs

- Bay pattern: the colours, navy base and contrast are close, but our ripple reads as a regular chevron/diamond
  lattice; the target's chevrons are crisper and more columnar. Troughs are slightly lighter (dark third 55,36,95 vs
  27,23,87) and there is a bit more yellow (4% vs 2%).
- Window panes are bluer and more saturated than the target now (80,68,182 vs 64,52,155); the target's are darker.
- Sign wall: about 6% brighter in red than the target near the letters (the tubes are thicker than the target's).
- Left wall brick and the area under the roof neon above the windows (900,160) still carry more glow than the target.
- Dance tiles are a little more saturated and bluer than the target's teal.
- Planned for later passes: black outlines and posterized shading, page sprites (DJ sheep, cat bartender, frog,
  mascots, traffic, screen text, jannies), animated emotes.

## Cost

Draw calls: **50** in the empty room (pass 2: 51). The shimmer strips at first added 20 draws (one material clone per
strip); `prepareWetSurfaces` now shares one wet material per family and source material, which also folds
wet pieces that share a source material (net one draw fewer than pass 2, with the new `neon3` clone included). Triangles unchanged (521,816). One more material clone (`neon3`). No new render targets, textures or model
files; memory unchanged (the alpha bloom weight uses the existing halo target's alpha channel).

Per effect: the water and shimmer strips do one mirror tap (as before) plus one extra projection for the shore and a
few multiply-adds; the floor/street echo adds a `pow` per pixel; the window band and dance tile changes are a few
multiply-adds; bloom and halo read one more channel. Nothing scales with chatters.

Uncapped frame meter (headless Edge, ANGLE D3D11, RTX 3050 6GB Laptop, 960x540, empty room, 8 s at the settled page
camera after zoom, free fly, orbit, help and reset; `blender/m38/meter.js` via [blender/m40/perf.sh](blender/m40/perf.sh),
results in `blender/m40/timing/`). All checks true, no page errors, GL error 0.
**These readings are not clean:** the portable QA OBS of another Claude session (transition recording, `obs64.exe`
PID 35572, GPU about 30% busy) was running the whole time, so the absolute numbers are far below M39's quiet-GPU
1,143 fps and the legs don't even order correctly (the `glow=0` leg came out slower than the full pass). No
blender.exe was running.

| Run | Draw calls | Frames/s | p50 | p95 | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| Pass 3 (all on) | 50 | 593.1 | 1.6 ms | 2.6 ms | 3.1 ms | 7.1 ms |
| `glow=0` | 46 | 338.3 | 2.8 ms | 4.4 ms | 6.4 ms | 23.2 ms |
| `refl=0` | 46 | 340.8 | 2.9 ms | 4.1 ms | 5.1 ms | 8.9 ms |

Rerun `bash blender/m40/perf.sh` (server on 18778) on a quiet GPU for a reading comparable with M39.

## Files

| File | Bytes |
|---|---:|
| club/3d-test.js | 62,810 (was 54,663) |
| club/3d-test.html | 3,311 (unchanged) |
| drafts/3d-test/pass3/empty/shot.png | 1,017,406, SHA-256 `8ae17f240a252f725128a589af2d90aa0c25fbafb1dacbe58ccb801561dfbe49` |
| drafts/3d-test/pass3/chat/shot.png | 1,125,172, SHA-256 `36bad0804cf841aa4bf2da4576fea33c9928767764449fccbda7bb42a83491d9` |

The chat still (60 s fill, real DGG chat; Kick had no chatters in that minute) was taken before the shared-material
draw fix, which does not change the picture (the empty still before and after reads the same in every region).

Helpers in `blender/m40/`: `shot.sh` (the brief's empty capture), `reg.mjs` (region means), `stats.mjs` (region mean,
darkest third, brightest 15%, pink/cyan/yellow/dark shares), `where.js` (glTF node and world point under page pixels),
`probe.js` (dance tile and bay node names), `perf.sh` (timing), crops `c-*.png` (target | pass 3) and `crop-*.png`
(target | pass 1 | pass 2). `blender/m40/switch/` holds the `model=club3d-a`, `refl=0`, `glow=0` and `px=1` checks.

## Captures and cleanup

Test server `node club/server.mjs 18778` (PID 3700, DGG connected), stopped by exact PID afterwards. Headless Edge only
through `tools/club-shot.mjs` (random CDP port, temp profile, edgeguard). Real chat only. No commit, push or deploy.
