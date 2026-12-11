# M43 · 3D club, parity pass A (everything the club room does)

11 Dec 2026, Claude Opus 5.5 subagent (Codex at 90% weekly usage). Brief: [briefs/OPUS-M43-club-3d-parity-room.md](briefs/OPUS-M43-club-3d-parity-room.md).

Deliverables: [empty](drafts/3d-test/parity-a/empty/shot.png) (20 s, `dgg=0&kick=0`) · [real chat](drafts/3d-test/parity-a/chat/shot.png)
(60 s fill, 130 chatters) + 100 frames `drafts/3d-test/parity-a/chat/f0000.jpg`-`f0099.jpg` (10 fps). Event, director and panel
checks in `drafts/3d-test/parity-a/work/` (`ev1/` all seven shows and a gift, `ev2/` peek, follow, wide, limbo frames, a real
panel command, `ev3/` cinema look 7, seated drinks, a panel test sub; `r1/` first run with crops; `timing/` frame meter).
Helpers there: `drive.mjs` (steps of page JS + stills, headless Edge through `tools/edgeguard.mjs`), `crop.mjs`, `perf.sh`,
`ev*.json`. Backups: `logs/{3d-test.js,3d-test.html,3d-life.js,3d-screen.js,3d-emotes.js}.bak-before-m43`. Real DGG and Kick
chat only throughout; no demo, synthetic chat or panel "say". No page errors in any run.

## How it is built

**Port, don't invent:** the club page's crowd code (`club/index.html` floor, routes, seats, emotes, walkers, tiers, jannies,
bubbles, director, talk groups, timed events, crowd moments, chat, control panel, door queue) is copied into a new module
`club/3d-crowd.js` with its rules, timings and panel switches unchanged. Everyone lives in stage pixels (`w.x`, `w.y`) exactly
as on the page; only the drawing is 3D:

- **Where a chatter stands:** the room is rendered once from the page camera into a 960x540 float target that writes the world
  height of up-facing faces only (walls and risers are discarded, so the floor behind them wins, the same rule as `floorAt`).
  A chatter's feet are the page camera's ray through their stage pixel at that height (eased 3 m/s so a thin rail pixel can't
  pop them). Exactly where the page draws them, at the room's depth, no ray cast per step. Seated chatters: the page's anchor
  (stool top) lifted up the screen from the seat's approach point, as the page's `zy` depth.
- **The cutout:** the page's `place()`: size `personH * k * size * supporter growth / 60` with the page's emote box (60 tall,
  88 wide at most), the walking bob, seated breathing, mop swing, cheer bounce, dance moves (bounce, sway, spin, jump, shuffle
  on the 118 BPM beat), show poses (the fight loser lying down, the quickdraw spin, the limbo lean), mirroring to face the way
  they walk (`emote-facing.json`), hidden in the fight's dust cloud and while coming through a door.
- **The director's shot** is the orthographic page camera's view offset: the page's `cam` (centre and zoom in stage px) gives
  the same crop as the page's CSS zoom. The events' pictures sit in a layer with the page camera's own transform.

## Parity table

| # | Feature | Normal page | 3D page | How checked |
|---|---|---|---|---|
| 1 | Routes | 12 px walk grid, 1 px mask (walk areas minus avoid, posts widened, booth insides, cart, bar pillars, west wall keep-out), A* with line-of-sight pull, dancers on / others off the dance floor, limbo pole | **Done** (same code; the west wall pieces are loaded from pack-m for the keep-out) | stats `routed` 70-88 of ~100, `nav 161x59`, `wrongSide 0`; doors, entries, queue and janny exits all use `go()` |
| 1 | Doors / entries / queue way in / jannies' way out | entries (sidewalk ends, three doors, 0.45 s hidden in the doorway), queue waved in then `newTarget`, janny walks to an entry | **Done** | arrivals walk out of the doors (`ev2/early.png`); `doorQueue 4`; jannies leave by routes |
| 2 | Seating | 30% of goals a free stool/booth/rail (`seats=`), one empty stool between sitters, sit 25-70 s (lean 15-40 s) | **Done** | `seated` 4-15 in runs; names of seats in `ev3` |
| 2 | Seated drinks (F2) | bar: on the counter's edge beside them; booth/table: on the table | **Done** (sprites at the seat's drink spot and depth) | `ev3`: every seated chatter's drink visible |
| 2 | Held drinks | half the chatters, 26x38 at the emote's right, 14% up; off seated, in a show, jannies | **Done** (now also mirrored with the emote) | `drinks` 42-56 |
| 3 | Talk groups | queued lines, hang-out spots, rings of 4, turns, the lonely one tells a mopping janny, LINE_WAIT 8 s | **Done** | `groups` lists 6-11 groups with arrivals |
| 3 | Who outranks whom | VIPs (panel list, vipMinutes), supporters (units, supMinutes, localStorage), never retired first | **Done** | panel test sub: `big 1.1, sup true, glow true` |
| 3 | Dancers and moves | dancing emotes stay on the floor, a move each, tile boost | **Done** | `moves bounce,spin,jump`, `tileDancers` |
| 4 | Director camera | follows an arrival every `directorEvery`, peeks (35%: dance, dj, bar, jukebox, talk group, screen when busy), dance-floor zoom (5 dancers 3 s, 30 s, 10 s cool), wide rests at 1.25, follow 22 s, shows take the camera | **Done** (view offset of the page camera) | `ev2`: peek bar 1.90, R follow 1.84-1.96, W wide, dance zoom `spot dance`, panel peek dj 2.40 |
| 4 | Keys F, R, W/Esc, D, T | as the lobby | **Done**, page camera only (W/D move the fly camera); Tab, C, wheel, O, H unchanged | `ev2` R and W by key events |
| 4 | Panel director settings | director, directorEvery, directorZoom, widezoom, next/random/wide/follow/peek | **Done** | panel `peek` command through `/ctl/cmd` on 18778 |
| 5 | Timed events | fight, quickdraw, reeducate, party, limbo, vice (DJ sheep welcome), leader (golden WEOW); small every 3-6 min, party 12-20 min; Auto (`timedEvents`), dropdown + Run (`runEvent`, waits 90 s), stand-ins in costume for missing roles, MrMouton/Destiny arrivals once per 30 min, any camera key stops a show | **Done** | `ev1`: all seven finished (22, 12, 22, 14, 9, 12, 10 s); stills `fight-1..3`, `qd`, `party`, `limbo`, `vice`, `leader`, `reed` |
| 5 | Event pictures | dust cloud, fight bits, YEE/PEPE WINS, HIGH NOON, tumbleweed, DRAW!/BANG!, spotlight, the sheep's bubble, screen notes | **Done** (same DOM and CSS in a layer that moves and zooms with the page camera) | stills above |
| 6 | Emote combos | 4+ chatters in 10 s (and core's combo), wearers and dancers cheer, floor flashes, sheep hypes, cat cheers | **Done** (floor flash in the tile shader; mascot moments in 3d-life.js) | final chat run: `cat:cheer sheep:hype` |
| 6 | Subs/gifts | confetti, thank-you on the screen, cheer, VIP sparkler on gifts, supporters grow and glow | **Done** (glow = a halo cutout in the chat's colour behind the emote) | `ev1/gift-1.png`, `ev3` sub |
| 6 | VIP rows | panel list, VIP emote, tier 2 | **Done** | code path (no VIP chatted during the runs) |
| 6 | Admission ring (armband.js) | ring at the feet, K/D clasp, sizes by width and growth, clasp only when seated, none for stand-in jannies, performers, cast | **Done** (flat on the floor, its back half behind the emote by depth; panel `armbands`, `band=0/1`) | visible in every still |
| 7 | Control panel | every setting and command | **Done** except the beach ones (below) | settings live on 18778: bubstyle 3, bubmode static, names auto, max 120, size 125, fps 30 all applied |
| 8 | Cinema looks | 13 looks, director off by default, 30 s rotation with Auto, Shift+F menu | **Done** (the page's own look.js/look-director.js/filter-menu.js: one SVG filter over the whole stage, 3D picture, names and bubbles included) | `?look=7`: CRT over the stage (`ev3/look7.png`) |
| 9 | Loading screen | loading.js reads "loading the club… N%" | **Done** (model download progress into the label) | runs |
| 9 | Alt+C and the 10 s hint | panel-key.js | **Done** (3D keys ignore Alt/Ctrl/Meta) | `ev2/early.png` |
| 9 | Club label | "Anything Else? club · name", chat, art | **Done** (`label=0` hides it; the help box moved above it) | stills |
| 9 | Drain steam, truss haze | see-through overlays | **Done**, 3D form: soft cards standing in the room at the drain and over the dance floor's middle (nearer chatters in front, the room behind hazed); `steam=0`, `haze=0` | stills |
| 9 | Limbo props | event.limbo loops while the limbo plays | **Done** (cards on the dance floor, ease in/out) | `ev2/limbo-a*` |
| 9 | Chatter reflections (F1) | mirrored, squashed (0.85), fading copy under the feet; panel `reflections` | **Done**, 3D form: the copy lies on the floor from the feet toward the viewer (it registers like the page's from the page camera); `chrefl=0` | stills |
| 9 | Contact shadow | soft ellipse at the feet | **Done** (flat on the floor, one draw for all; `shadow=0`) | stills |
| 9 | Jannies | as M41/M42, now the page's own code (mop patches by route, listening janny, leaving by an entry) | **Done** | `jannies` in stats |
| 9 | Mascot rules | cat serves stool sitters (shake, pour, the drink reaches one), vendor holds out a cup to a passer-by (panel `vendor`), bouncer waves only for the queue, mirror ball switch | **Done** (3d-life.js) | `cat:shake`, `vendor:serve`, `bouncer:wave` in runs |
| 9 | Frame rate cap, "Now" report, acks, /version reload, client-log | | **Done** | `fpsCap 30`; panel command acked |
| 9 | `?wear=glow` | optional | **Done**; `wear=ring`, `wear=hat`: **not ported** (off-by-default URL options) | |
| - | Beach, ending, `beach`/`club`/`ending` commands, party music (beach only) | | **Not here: M44.** The 3D page answers those commands "not on the 3D page yet" | |

## What still differs

- Event pictures and floats sit over the 3D picture (the page hides them behind walk-behind pieces); in free fly the events'
  layer is hidden. Floats follow the chatter (the page's start at the chatter and rise in place).
- Names and the bubbles stay screen size while the director zooms (the page's names zoom with the room; its bubbles don't).
- The zoomed shots re-render the room at 960x540 (finer than the page's enlarged pixel art). Wet-floor mirrors refresh one
  plane per 55 ms while the camera moves.
- The admission ring uses the emote box width x 0.8 for the silhouette width (the page samples the picture's pixels).
- A few Kick emotes fail ImageDecoder ("Failed to retrieve track metadata", warnings only) and draw as their first frame or empty;
  one chatter in the chat still shows a ring with an empty cutout (3d-emotes.js, pre-existing).
- Panel settings now apply as on the page, so the 3D page on 18778 follows that panel: names `auto` (most names hidden),
  neon bubbles (style 3, the page's dialog box with the name line instead of the old white bubble), up to 120 chatters, emote
  size 125% of the page's person height x 0.6 (the 3D emotes are now the page's size, smaller than M42's), wide shot at 1.25,
  30 fps cap. URL values win (`names=always`, `max=40`, `widezoom=1`, `fps=0`, `director=0`).

## Cost

Draw calls (page camera): empty 118 (M42 112-116: shadows and rings one each); real chat 200 with 50 chatters, 476-530 with
125-130 (per chatter: cutout 1, floor reflection 1, drink 0.5; supporters' glow and seated drinks when shown).

Uncapped frame meter (`drafts/3d-test/parity-a/work/perf.sh`, `blender/m38/meter.js`, headless Edge, ANGLE D3D11, RTX 3050 6GB
Laptop, `fps=0`; GPU 0% and no blender.exe before the runs; GL error 0, no page errors; the meter's `reset` check is false
with chat because the director keeps moving the page camera):

| Run | Chatters | Draws | Frames/s | p50 | p95 | p99 | Max |
|---|---:|---:|---:|---:|---:|---:|---:|
| Real chat, panel max 120 | 125 | 511 | 148.2 | 6.5 ms | 9.4 ms | 11.9 ms | 17.8 ms |
| Real chat, `max=40` | 50 | 200 | 284.6 | | | 5.8 ms | |
| Real chat, `chrefl=0` | 130 | 274 | 250.7 | | | 9.2 ms | |
| Empty | 2 jannies | 118 | 734.1 | 1.3 ms | 1.7 ms | 2.0 ms | 3.7 ms |

Per piece: the chatter reflections are the biggest (about 2.7 ms at 130 chatters: 148 vs 251 fps; `chrefl=0` or the panel's
reflections switch); the crowd logic (A*, groups, shows) and the height-map lookups are a small part; at 40-50 chatters the
page is as fast as M42 (285 vs 274 fps). All far above the stream's 30 fps.

Memory: height map 960x540 RGBA float read once into a 8.3 MB array (the render target is freed); walk mask 1920x1080 bytes
(2 MB) and the nav grid (as the page); one shadow canvas, the armband atlas (140x228), the aura canvas; one material per
chatter's reflection.

## Files

| File | Bytes |
|---|---:|
| club/3d-crowd.js | 118,238 (new) |
| club/3d-test.js | 101,577 (was 110,990: its own walker, janny, queue and drink code replaced by the crowd module) |
| club/3d-test.html | 16,095 (was 5,610: the page's bubble and event CSS, label, the look/panel-key/filter-menu/loading scripts, switches) |
| club/3d-life.js | 36,414 (was 32,758: page mascot rules, limbo set, steam, haze, switches) |
| club/3d-screen.js | 21,917 (was 21,713: `tx`, `busy`) |
| drafts/3d-test/parity-a/empty/shot.png | SHA-256 `08627c43ff3657a99cc4db6bb53ba407fd4c9edc7835bdca7b49decb36e7e60f` |
| drafts/3d-test/parity-a/chat/shot.png | SHA-256 `bb6b29fd22e72a437ca3c5de80d2194ac8e7cbd5a191539a09a6d9daecee7428` |

New switches (documented in `club/3d-test.html`): `chrefl=0`, `shadow=0`, `band=0|1`, `steam=0`, `haze=0`, plus the page's own
(`director`, `zoom`, `widezoom`, `dancezoom`, `followmax`, `names`, `bubstyle`, `bubmode`, `bubbles`, `size`, `k`, `seats`,
`fps`, `look`, `label`, `hint`, `state`, `everyone`, `wear=glow`).

## Captures and cleanup

Claude's test server on 18778 used throughout (not stopped). Headless Edge only through `tools/club-shot.mjs` and
`drafts/3d-test/parity-a/work/drive.mjs` (both close Edge through `tools/edgeguard.mjs`); afterwards no msedge.exe and no node
process of mine. Panel commands sent to 18778: `peek dj` and `test sub` (Kick), both one-offs that change no setting; the
test supporter expires after 12 s of support time. No commit, push or deploy. The `WORKING-ON.md` line was written by the
orchestrator and is left for it.
