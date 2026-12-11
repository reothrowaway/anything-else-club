# M41 · 3D club, pass 4 (look + parity with the real club page)

10 Dec 2026, Claude Opus 5.5 subagent (Codex at 90% weekly usage). Brief: [briefs/OPUS-M41-club-3d-pass4-look-and-parity.md](briefs/OPUS-M41-club-3d-pass4-look-and-parity.md).

Stills (1920x1080, page camera): [after part A](drafts/3d-test/pass4/after-a/shot.png) (parity pieces off:
`screen=0&life=0&beat=0&doors=0&jan=0`) · [empty](drafts/3d-test/pass4/empty/shot.png) · [real chat, 60 s](drafts/3d-test/pass4/chat/shot.png)
· [free fly at the DJ booth](drafts/3d-test/pass4/fly/shot.png) · frame sequence `drafts/3d-test/pass4/frames/f0000-f0059.jpg`
(60 jpg at 10 fps after 45 s of real chat). Target `drafts/3d-test/pass3/1-real-club.png`.

Page-only pass, the model did not change (no `club3d-c`, no Blender run). Backups: `logs/3d-test.js.bak-before-m41`,
`logs/3d-test.html.bak-before-m41`. Files: `club/3d-test.js`, `club/3d-test.html` (new switches documented), three new
modules `club/3d-screen.js`, `club/3d-emotes.js`, `club/3d-life.js`. Helpers in `blender/m41/` (`shot.sh`, `pick.sh`,
`perf.sh`, crops `c-*.png`, rounds `r1`-`r7`, `timing/`). Camera registration, walkers, chat, names, bubbles' style,
keys and the existing switches are unchanged; real chat only throughout (DGG and Kick), no demo or synthetic chat.

## Part A: look

**A1 Outlines and stepped shading** (biggest change). The halo target now carries a depth texture. The final pass draws
a dark violet outline one native pixel wide (scaled at `px=1`) on the near side of every depth step (silhouettes) and on
creases (the depth's second difference, zero on every flat face under the orthographic page camera; linearised for the
perspective fly camera). Chatters and the art-pack sprites write alpha 0.99, and the brightest light (neon cores, lamp
globes) is left out, so neither gets outlined. Then a posterize step snaps brightness to 15 levels in display space with
the hue kept. Switches: `outline=0`, `poster=0`. Bar, booths, brick, planters, railings, buildings now read as the
target's outlined, stepped pixel art (crop `blender/m41/c-bar.png`, `c-left.png`).

**A2 Shadows and contrast.** In the colour balance (`grade=0` turns it off with the rest): dark and mid tones down (x0.66
at the bottom, rising to x1 at about 0.5 linear), blue x1.10 (the frame had lost 10-20 blue against the target), the
chatters and sprites keep their colours. Bloom 0.26 to 0.20, the tight halo 0.08 to 0.06 (thinner neon on the letters
and top ledge, A6). Bar: backbar/canopy grade darker purple (.60/.42/.82, sat 1.40), the crescent counter recoloured
(top faces hot pale pink, front dark violet; it was orange wood), the counter's lit top strip `Bar.Shelf.1` pale hot pink,
the cyan canopy rings x1.45.

**A3 Water.** M40's zig-zag lattice (the smudges) is gone. Each world row of water (0.11 m, a native pixel at the page
camera) slides sideways by its own wobble (two sines plus a per-row random), reads the skyline's mirror image near the
far shore (columns under the towers), and is cut into short dashes (0.3-0.85 m) with navy gaps (22%); dashes and gaps
twinkle slowly. Navy base slightly bluer (.013/.011/.115), the reflection's contrast gate opened (more pink and cyan
survives), shimmer strips flat (their colour no longer makes wavy crests). Water 1400-1900, 60-130: 104,75,159 (target
119,80,163, pass 3 132,81,167); dark share 14% (target 14%); pink share 14% (target 25%), cyan 9% (8%).

**A4 Floor reflections.** The club floor's returns are cut into rows twice as fine (8 per metre along the streak) and
broken into dashes with dark gaps (34% of row/column cells at 0.10, the rest 1.15): crisp, dashed columns under the bar
stairs and booths instead of blurry streaks (crop `c-floor.png`). Colours unchanged from M40 (source hue).

**A5 Left street.** Five more fixture returns on the left street (wall windows and lamps): orange at (132,792), (226,905),
(268,968), pink at (164,852), (104,748).

**A6 Minor.** Thinner neon bloom (above). Window panes deeper cobalt (x.66/.64/.98 on the glass): 67,55,164 / 91,66,172
(target 64,52,155 / 78,54,156; pass 3 80,68,182 / 104,79,188). Organ pipes brighter cream (.72/.60/.62) after the
contrast curve: 155,120,134 (target 153,116,131). Dance tiles flatter (the baked edge vignette compressed: brightness
x (lum/0.30)^-0.45). Palms' magenta specks: already there, left alone. Pipes' pink shading and dark tips: not done.

Region means, target / pass 3 / after A (from `blender/m40/reg.mjs`): frame 101,66,142 / 109,72,148 / 99,63,139; brick
240-380 94,65,156 / 104,74,154 / 94,67,145; brick 860-1000 71,39,129 / 82,52,146 / 70,42,130; sign wall 134,54,151 /
144,53,158 / 132,47,148; street 92,66,126 / 96,67,126 / 88,61,118; stairs reflections 75,47,134 / 91,52,139 / 81,46,131.

## Part B: parity with the real club page

| # | Item | State |
|---|---|---|
| 1 | Screen | **Done.** `club/3d-screen.js` ports `drawScreenText` / `screenNote` / the LED renderer: notes, live DGG/Kick polls (`/polls`, every 3 s, test poll commands), the panel's `screen1`/`screen2` and `texts` (incl. `rotate`), `ledScreen` / `?led=0` (plain text), live + Kick title (`/kick/status`), head count (stand-in jannies not counted), the Dear Vice Leader rotation, every 8 s. Settings from `/ctl/settings` and the `ctl` events on `/kick/events`. Drawn into a 2x canvas on a quad laid on `Screen • dark display surface` (its corners found by the page camera's rays from scene.json `screen.corners`), so it leans with the screen and reads in free fly (`fly/shot.png`). At the default 960x540 the dot pitch is 4 stage px (native dot + gap) or 2 (solid native pixels), since the club page's 3 px pitch can't be drawn at half size; `px=1` uses the page's 3/2. |
| 2 | Animated emotes | **Done.** `club/3d-emotes.js`: each DGG emote gets a hidden copy of the club page's own element (`SB.emoteEl`) so the browser runs DGG's CSS animation with core.js's loop rules (endless `:hover` version, `PLAY_ONCE` = GODSTINY, CAUGHT, GIGACHAD played once); each frame (max 30/s) its computed background position/size picks the sheet's part drawn into the cutout (only when the frame changes; repeat sheets handled). GIF sheets and Kick/7TV animated WebP/GIF are decoded once with ImageDecoder and played by their own frame times and loop count. One texture per emote shared by all wearers; play-once emotes one per wearer. In the 60 s chat run 45 emotes, 20 animated; the frames run drew 2,313 cutout frames in 60 s. |
| 3 | Jannies | **Done.** DGG `moderator` feature (not admin/bot) and Kick `moderator` badge bring a janny (DGG `MOPPING`, else `/club/assets/cpMOP.webp`) with the mod's name that says their messages; mods never walk in as chatters. `JAN_MIN` 2 (`?jan=`, panel `jannies`), max 6, 10 min idle (`?janidle=`), stand-ins from `/mods` (DGG then Kick), mods seen in chat, then the DinkDonk list, 15-25 min shifts; "🧹 janny on duty" and o7 from chatters within reach; mop patches on the club floor (not sidewalks, not the dance floor, away from other jannies) in the page's stroke pattern at 0.42 speed, rocking with the mop. Differences: no doors to walk out of, so a janny clocking off fades out where it stands; no A* routes (straight walks that keep off the dance floor). |
| 4 | Bubbles in frame | **Done.** Placed as `placeBubble`: kept 6 px inside all four edges (size measured once per bubble), hidden when the speaker is out of the shot. Overlaps unchanged (intended). |
| 5 | Room life | **Mostly done**, see below. |

B5, done (`club/3d-life.js`, `?life=0` off): every piece is the club's own rendered art on a sprite anchored in the room,
sized and centred so the page camera sees exactly the stage rectangle the club page draws (from the page camera it
registers 1:1; in free fly it stands in the room like the chatters).
- DJ sheep (groove; scratch every 20-40 s for 4-8 s) and cat bartender (idle; shake then pour when someone stands at the
  bar, every 12-25 s; wipe now and then), each placed halfway between the wall behind and the counter/console in front,
  state changes at the loop's frame 0 as on the page. Bouncer (idle, wave now and then) and vendor (idle, serve).
- Traffic: both lanes, car / taxi (drop-off stop) / scooter / police (lights) / pedicab, head and tail lights, the
  page's spawn odds and timing; sprites stand on the road plane under the body's lowest row.
- Mirror-ball sparkles on the floor (music clock, level on the kick), decks and speakers (music clock), jukebox bubbles,
  the four table candles, the bay searchlight.
- club-life-a: bongo frog (16-beat phrases with 3+ chatters), white ibis (fans; hops off and walks out the door when a
  chatter comes for its seat, back after 60-120 s), balloons, pelican on the waterside lamp (gestures), flamingo skater
  on the sidewalk (60-120 s), raccoon server (takes a drink to a table where a chatter has settled).
- Light director (`?beat=0` still): dance tiles on the club's 118 BPM in the page's four modes (diagonal wave, checker on
  the kick, column chase, sparkle) via a per-tile row/column attribute; roof and bar neon pulse on the beat; the sign
  powers on letter by letter at load and dips one letter every 25-70 s.
- Doors: the six leaves (kept out of the merge) swing inward on their hinges when someone is at a doorway (`?doors=0`).

B5, left: palm and flag wind (the model's palms are static geometry; the pack's wind loops would double them), the
truss spot sweeps, rain/ripples and showers, window banks switching, bay boat lights and clouds, the lime press,
the VIP sparkler and dominoes, tile boost under dancers, the jukebox record (needs someone at the jukebox), the door
queue, drinks. The vendor and bouncer sprites sit over the model's own static figures (from the page camera the sprite
covers them; in free fly both are visible).

## What still differs

- Water: pink share 14% against 25%: the target's columns are fuller and the lower bay darker navy; ours is a little
  lavender-blue lower down.
- Floor reflections under the booths carry less candle amber than the target.
- Front of the dance floor (640-840, 740-790) darker than the target (72,44,136 vs 90,62,154).
- Screen text at 960x540 is smaller and plainer than the club page's 3 px LED dots (half resolution).
- The bar counter's pink top is a little less white than the target's; pipes have no pink shading or dark tips.
- Jannies: straight walks, fade out instead of leaving by a door.

## Cost

Draw calls (page camera, renderer.info): pass 3 50 empty. Pass 4: 54 with the parity pieces off (outline and posterize
are in the existing final pass: no new draw), 88-94 empty with them on (screen 1, life sprites about 27-33 visible,
the six door leaves kept out of the merge, two stand-in jannies), 122-135 with 30-40 chatters.

Uncapped frame meter (`blender/m41/perf.sh`, `blender/m38/meter.js` via `blender/m39/perf-options.mjs`; headless Edge,
ANGLE D3D11, RTX 3050 6GB Laptop, 960x540, 8 s at the page camera after zoom/fly/orbit/help/reset; all checks true, GL
error 0, no page errors). GPU idle before the runs (0-2%), no blender.exe; the owner's OBS that was running earlier in
the session had exited before the runs.

| Run | Draws | Frames/s | p50 | p95 | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|
| Real chat (40 s fill, 14 chatters at the start of the meter) | 106 | 586.7 | 1.5 ms | 3.0 ms | 3.3 ms | 8.1 ms |
| Empty, life loaded (15 s wait) | 94 | 899.9 | 1.1 ms | 1.4 ms | 1.8 ms | 27.4 ms |
| Empty, parity pieces off | 54 | 1068.0 | 0.9 ms | 1.3 ms | 1.7 ms | 28.7 ms |
| Empty, `outline=0&poster=0` (life still loading) | 62 | 839.7 | 1.1 ms | 1.6 ms | 2.0 ms | 105.7 ms* |

*a single load hitch (life art arriving). Per effect: outline 5 depth taps per pixel and posterize a few ops in the
existing final pass (about 0.05 ms); the life sprites, screen and doors about 0.2-0.3 ms; the animated emotes one
`getComputedStyle` per animated DGG emote in use, at most 30 times a second, plus a small canvas upload when a frame
changes. All far above the stream's 30 fps.

Memory: depth texture 960x540 (2 MB at px=2, 8 MB at px=1); life art 70 PNGs, 1.18 MB on disk, at most 16.6 MiB as
textures if every vehicle has appeared (sheets load on use); screen canvas 634x178 (0.4 MB); emote canvases are frame
size (a few KB each), decoded WebP/GIF frames as ImageBitmaps (an animated Kick/7TV emote of 50 frames at 112 px about
2.5 MB).

## Files

| File | Bytes |
|---|---:|
| club/3d-test.js | 86,915 (was 62,810) |
| club/3d-test.html | 4,416 (was 3,311) |
| club/3d-screen.js | 17,192 (new) |
| club/3d-emotes.js | 8,805 (new) |
| club/3d-life.js | 24,561 (new) |
| drafts/3d-test/pass4/after-a/shot.png | SHA-256 `16f5e0fa2578933d594f4ca5adc59a973c0821e5574a440d7519bfda9b4f2585` |
| drafts/3d-test/pass4/empty/shot.png | SHA-256 `5c634cc458666bca6a919cd0ef24f69e4eaa4e6b4d090343b79fa09b06256f8e` |
| drafts/3d-test/pass4/chat/shot.png | SHA-256 `44a4dcfffd1cf6a9b7ffcdb7ca5b3a445136d50ac5cdb22562cd49363ff2b45a` |

New switches (all documented in `club/3d-test.html`): `outline=0`, `poster=0`, `beat=0`, `screen=0`, `life=0`,
`doors=0`, `jan=`, `janidle=`, `led=0`.

## Captures and cleanup

Claude's test server on 18778 used throughout (not stopped; no server of my own). Headless Edge only through
`tools/club-shot.mjs` (edgeguard); no msedge.exe left afterwards, no node process of mine left. Real DGG and Kick chat
only. No commit, push or deploy. The `WORKING-ON.md` line for this job was written by the orchestrator and is left for it
to remove.
