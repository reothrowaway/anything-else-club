# M45 · 3D club, parity fix pass (every gap the two reviews found) and the full parity audit

11 Dec 2026, Claude Opus 5.5 subagent (Codex at 90% weekly usage). Brief: [briefs/OPUS-M45-club-3d-parity-fixes.md](briefs/OPUS-M45-club-3d-parity-fixes.md).
Reviews it answers: [parity-a](drafts/3d-test/parity-a/review-opus.md), [parity-b](drafts/3d-test/parity-b/review-opus.md).

Deliverables (`drafts/3d-test/parity-fix/`): the 3D page in `3d/`, the normal page (`/` on 18778) in `normal/`, the same
file names = the same moment, both open at once with real DGG + Kick chat and driven by the same panel commands
(`POST /ctl/cmd`, as the panel sends them). Help box hidden in every 3D capture.

| # | Capture | What it shows |
|---|---|---|
| 01 | `01-club.png` | the club with real chat (100-113 chatters) |
| 02 | `02-show-fight.png` + 8 frames | a show in the room (panel "Run event": PEPE vs YEE) |
| 03 | `03a-follow.png`, `03b-wide-after-W.png` | R (follow, 1.85, names zoomed with the room), then W: back to the wide rest 1.25 on both pages 6 s later |
| 04 | `04-trip-start.png` + 8 frames, `04b-trip-seam-night.png` + 6 frames | the trip's start (night, sun 0.01): crossers on the crosswalk, a car waiting, the club/park seam |
| 05-07 | `05-trip-mid.png`, `06-trip-monument.png`, `07-trip-landing.png` | mid, the monument stop, the landing |
| 08 | `08-boombox.png` + 8 frames | the boombox (no dancing emote at its marks in either page at that moment, see below) |
| 09 | `09-party.png` + 8 frames (4 fps) | the bonfire dance party: 12 marks dancing (sway, shuffle, bounce, jump, spin) |
| 10 | `10-beach-duel.png` + 4 frames | PEPE vs YEE on the sand: the YEE / PEPE duel marks (frame f0003) |
| 11 | `11-ending-12.png`, `11b-ending-12.png` (+6 frames each) | the ending over the video: rings, shadows, a wader cut at the waterline with its ripple, smooth lying cutouts |
| 12-13 | `12-ending-25.png`, `13-loop-start-f0000..0047.jpg` (4 fps) | the ending into the loop: no blank frame (JPEG sizes 217-263 kB throughout, no dip) |
| 14 | `14-ending-couple.png` + 16 frames, `14b-ending-couple.png` + 30 frames | the couple standing; `14b`: one of them talking, the bubble over the video |
| 15 | `15-back-in-club.png`, `15b-back-in-club.png` | back in the club (130 chatters) |

Work runs and helpers: `drafts/3d-test/parity-fix/work/` (`drive2.mjs`: two headless Edges, the 3D page and the
normal page, one step list, panel commands from node; `crop.mjs`; `d1`-`d3`, `p1`-`p5` development runs; `final*.json`,
`*.log`; `perf/`, `perf.json`, `perf.log`; `wear/`). Backups: `logs/{3d-test.html,3d-test.js,3d-crowd.js,3d-beach.js,
3d-life.js,3d-beach-life.js,3d-emotes.js,3d-screen.js}.bak-before-m45`. No page errors in any run; the only warnings are
the Kick emotes ImageDecoder can't read (shown as their picture's first frame, as before).

## The 14 fixes

| # | Fix | State | What changed (files) |
|---|---|---|---|
| 1 | Beach dancing (party 12 marks, boombox 20 marks) | **Done** | `3d-crowd.js` pose(): the page's dance branch (index.html:790-791): also `partyDance && beach.show && atMark` and the boombox's dance spot (`there && atMark && isDancer && !couple`). Party checked (`09-party`, 12 dancers with moves). The boombox branch is the same code; no dancing emote reached a boombox mark during the 3D runs (the normal page had 1 in one run), so it is checked in code only |
| 2 | Cars wait at the crosswalk | **Done** | `3d-life.js` stepTraffic: the page's hold while `Beach.crossing` (index.html:3292-3302) and no new car while it is set; `life.states().carsWaiting` 1-2 during the crossing (d1, d3, final logs), `04-trip-start` |
| 3 | Waders over the ending video cut at the waterline with ripple rings; rings and contact shadows over the video | **Done** | `3d-crowd.js`: a wader over the video drops the bottom `wade` share of its cutout (the page's clip-path, beach.js setWade); `3d-beach.js` stepRipples: the ripple flat in the picture at the cutout's feet over the video, behind the cutout; `3d-test.js` stepDecals: shadow and ring flat in the picture at the feet over the video (ring's back half behind the cutout, front half in front). `11-ending-12`, `11b-ending-12` |
| 4 | The ending couple's bubbles | **Done** | `3d-crowd.js` bubVis: visible for the couple over the hidden bubble layer (index.html:1201). `14b` log: 1 visible bubble over the video; `d1/3d/ending-55.png` |
| 5 | No blank frame at the loop start | **Done** | `3d-beach.js` stepVideo: ending.mp4 stays the drawn video until the loop really plays (the page's z-order 50 over 49; playEnding hides it then). `13-loop-start` frames |
| 6 | The seam at stage y 1080 | **Done** | `3d-test.js`: (a) the page camera's near plane moves back (-90) as soon as the view reaches the seam (was: only near the sea's edge, y > 2480): the club's near lane and the park's first rows lay in front of it, which was the navy band; the club's mirrors still capture with the original near plane; (b) with the page camera the club model is clipped at stage y 1080 and the beach model above it (`?seam=0` off), so neither shows on the other's side; (c) a flat road at the club's road height under the plate's first rows (1080-1320: Ocean Drive's near lane, the crosswalk's end, the curb), which had no beach geometry, so the plate is drawn there; (d) the club's last 48 rows ease into the page's own club picture (pack-m `lit.png`, and the club-sunset picture as before) during trips and at the beach. Night (`04b`), crossfade (`04` frames, `05`), sunset (`06`): the join matches the page's, cars and crossers whole across it |
| 7 | Smeared cutouts in the ending | **Done** | Cause: the emote textures were magnified with nearest texels; in the ending's close-ups a chatter is drawn 2-4x its picture, and on the towel lie (turned 74°) the blocks became jagged streaks. `3d-emotes.js`: linear magnification, as the page's `<img>`/CSS emotes scale smoothly (no change at room sizes, where the pictures are drawn at or below their size). `11b-ending-12` vs `parity-b/ending/ending-12.png` |
| 8 | Duel name labels | **Done** | `3d-crowd.js` (+ CSS in `3d-test.html`): the page's `data-duel` marks (ring at the feet, role under the name: YEE/PEPE, PARDNER/YEEHAW), zoomed with the room. The page sets them only at the beach (index.html:1694, 1756), so the room's duels have none on either page. `10-beach-duel-f0003.jpg` |
| 9 | Layering of page sprites over the 3D picture | **Done** (beach pieces); room event art: already the page's | New `club/3d-mirror.js`: every beach picture in the people layer (lifeguard emote and binoculars, ball and shadow, frisbee, beach-life's gulls, flock, flag, embers, paddleboarder, splash, the limbo set) is drawn as a cutout in the 3D picture at its ground point's depth (z-index y; a piece reaching below it stands at its bottom edge; the lifeguard at its feet on the deck), hidden in the page layer; over the ending's video the ball, lifeguard and frisbee stand among the chatters' cutouts by screen point. The room's event art (dust cloud, banners, spotlight, sheep's bubble) is over every chatter on the page too: its evLayer is one stacking context at z-index 95000 in #people (index.html:1632), so it stays over the 3D picture. Also: the crowd's height map below the club leaves out faces higher than 0.8 m (tower roof and deck, umbrellas, monument, palm crowns), so a chatter behind the tower stands on the sand behind it, hidden (before: on the roof, `parity-fix/work/d2/3d/tower.png`); the full map is kept for the pieces. `?mirror=0`, `?hmcap=0` |
| 10 | Steam and truss haze | **Done** | `3d-life.js` card(): see-through cards blend by their own alpha and keep the picture's marker (the alpha 0.99 override had made every pixel over the 0.01 cut opaque: the speckle); the steam and haze are drawn over the room and under every chatter with no depth test, as the page draws them into its room picture (the dark cyan bar at the truss foot was the card cutting the booth). `01-club` vs pass A |
| 11 | Help box hidden; 3D keys don't touch the director's shot | **Done** | `3d-test.js`: `#help` hidden unless `?help=1` or H; Tab, C, O, the wheel and right-drag only work in free fly, with the director off (D) or with `?fly=1`. Checked: Tab and wheel with the director on leave the page camera and zoom unchanged (`work/s0`) |
| 12 | W wide | **Done** (was right; the pass A still caught the dance-floor zoom) | Same code as the page; on both pages W from a follow gives 1.25 six seconds later (`03b`, log `1.25 \| off`). Pass A's 1.6x: 5 s after W the page's own dance-floor zoom (5 dancers for 3 s) had started; the normal page does the same |
| 13 | The club while away (`clubHidden`) | **Done** | `3d-test.js` frame: while only the beach is seen the club's room life (mascots, traffic, loops, sweeps), tile boost, doors and wind step every 0.5 s (`?warmms=`), as the page's stepArt; the mirrors pause (M44); the chatters' floor copies are the club's only (M44) |
| 14 | Small ones | **Done** | names zoom with the room (`3d-crowd.js` overlay, `03a`); names-over-boombox lift: inherent (3D names are over the whole picture, the boombox never covers them); `?wear=ring` (`3d-test.js`: a glowing ring in the chat colour instead of the shadow, 38x16) and `?wear=hat` (`3d-crowd.js`: the page's party hat, at the place the page puts it: in the emote's box with its bottom 6 px below the feet; that is where the page draws it, see `work/wear/`); Kick pictures that fail to load at all: the chatter wears their pool emote (`3d-emotes.js` marks the entry, `3d-crowd.js` swaps), no empty cutout with a ring; pictures ImageDecoder can't read show their first frame |

Found on the way (not in the list): **chatters never mirrored** in 3D. three.js sprites take the length of their scale,
not its sign, so the negative x scale for facing the way they walk (emote-facing.json) and the spin move did nothing.
`3d-crowd.js`: the cutout (and a supporter's glow) is mirrored in its texture coordinates when its scale is negative.

## Full parity audit

Every feature, setting, command and switch of `club/index.html`, `beach.js`, `beach-life.js`, `beach-shows.js`,
`look.js`, `look-director.js`, `filter-menu.js`, `panel-key.js`, `loading.js`, `armband.js`, with its 3D state.
"Same code": the 3D page runs the page's own code (3d-crowd.js = index.html's crowd; 3d-beach.js = beach.js;
3d-beach-life.js = beach-life.js; the other files are loaded unchanged).

| Area | Feature / setting / command | 3D state |
|---|---|---|
| Floor | walk/avoid polygons, booth insides, posts widened, cart, bar pillars, west wall keep-out, 1 px mask | Done (same code) |
| Routes | 12 px grid, A*, line of sight, dancers on / others off the floor, limbo pole | Done (same code) |
| Emotes | DGG / Kick / 7TV, boxy emotes skipped, last emote kept (800), VIP emotes, pool emotes | Done; M45: a picture that never loads → pool emote |
| Emotes | animation (DGG CSS sheets, GIF/WebP frames, play-once list) | Done (3d-emotes.js); undecodable Kick WebP: first frame |
| Emotes | facing the way they walk (emote-facing.json) | **Fixed M45** (sprites ignored negative scale) |
| Walkers | entries (sidewalk ends, three doors, 0.45 s in the doorway), hidden until placed | Done |
| Walkers | size (panel "Emote size", `?size`, `?k`), personH by depth | Done |
| Walkers | depth order (1/8 px + emote priority) | 3D depth buffer (by position); equivalent |
| Walkers | bounce, seated breathing, mop swing, cheer, dance moves on 118 BPM, show poses | Done; beach party / boombox: **Fixed M45** |
| Walkers | held drinks (half, `?holding`, panel `drinks`), seated drinks after 3-9 s | Done |
| Walkers | contact shadow, admission ring (armband.js sizes, clasp seated / on a stump, rules) | Done (floor decals); over the ending video: **Fixed M45** |
| Walkers | floor reflections (panel `reflections`, `?refl`) | Done (3D form; `?chrefl`) |
| Walkers | names: always / auto / never, Kick green / DGG blue box | Done; zoom with the room **Fixed M45** |
| Walkers | `?wear=glow|ring|hat` | glow Done (M43); ring, hat **Done M45** |
| Crowd | max chatters (panel, `?max`), retire the quietest, VIPs and supporters never first | Done |
| Crowd | VIP rows (panel), vipMinutes; supporters (units, supMinutes, localStorage, grow and glow) | Done |
| Jannies | mods → cpMOP janny, stand-ins (server mods, seen, list), mop patches, salute o7, clock off, panel `jannies`, `?jan`, `?janidle` | Done |
| Bubbles | dialog box, 5 looks (panel / `?bubstyle`), static / stack / leash (`?bubmode`, `?leash`), max (panel / `?bubbles`), newest wins, out-of-shot hidden | Done |
| Bubbles | the couple's bubbles over the ending | **Fixed M45** |
| Director | follow arrivals every `directorEvery`, peeks (35%), dance-floor zoom (`?dancezoom`), wide rest (`widezoom`), follow max (`?followmax`), zoom (`directorZoom`, `?zoom`), `?director` | Done |
| Director | keys F, R, W/Esc, D, T | Done; W checked **M45** |
| Director | panel next / random / wide / follow / peek | Done |
| Groups | talk groups, hang-out spots, rings of 4, turns, LINE_WAIT, the lonely one tells a janny | Done |
| Shows | fight, quickdraw, reeducate, party, limbo, vice, leader; small every 3-6 min, party 12-20 min; Auto (`timedEvents`), Run (`runEvent`), stand-ins in costume, arrivals once per 30 min | Done |
| Shows | event art (dust, bits, WINS, HIGH NOON, tumbleweed, DRAW/BANG, spotlight, sheep's bubble, thank-you) | Done; over everyone as on the page (its evLayer z 95000) |
| Shows | duel marks at the beach | **Fixed M45** |
| Moments | combos (4+ in 10 s), cheer, floor flash, sheep hype, cat cheer; subs/gifts: confetti, thank-you, VIP sparkler, supporter growth | Done |
| Chat | DGG relay, Kick SSE, mod badges, `!` commands not said, `?dgg`, `?kick`, `?everyone`, who walks (`whoWalks`, `whoTag`) | Done |
| Panel | settings: names, bubstyle, bubmode, bubbles, maxChatters, emoteSize, fps, director, directorEvery, directorZoom, widezoom, timedEvents, partyMusic, jannies, janidle, showers, reflections, drinks, doorQueue, armbands, supporters, supMinutes, vips, vipMinutes, vipBottle, mirrorBall, vendor, screen, ledScreen, texts, whoWalks, whoTag, filterDirector, cinemaFilter, filterSeconds | Done (all applied; a URL value wins) |
| Panel | commands: say, test, reset, reload, shower, dry, runEvent, next, random, wide, follow, peek, beach, club, ending | Done |
| Panel | settings reset, acks, "Now" report (`?state`), client-log, `/version` reload | Done |
| Room | doors swing open, door queue at the rope (bouncer waves), sidewalk queue marks | Done (3D) |
| Room | art pack drawing (base, lights, doors, loops), light director on BPM (neon, sign, tiles, truss sweeps, mirror ball) | 3D model and shaders (M36-M42); same clocks |
| Room | wind (palms, flags, awnings), window banks, boats, clouds, moths, jukebox record, dominoes, lime press | Done (M42) |
| Room | mascots: DJ sheep, cat bartender (serves stool sitters), bouncer, vendor (panel `vendor`), mirror ball (panel) | Done |
| Room | life: frog, ibis, balloons, pelican, skater, raccoon server | Done |
| Room | weather: showers (panel `showers`, `?rain`), road rain and ripples | Done |
| Room | traffic both lanes (car, taxi drop-off, scooter, police, pedicab), cars wait at the crosswalk | Done; wait **Fixed M45** |
| Room | drain steam, truss haze | **Fixed M45** |
| Room | screen (notes, polls, panel texts, LED, `screen`, `ledScreen`) | Done (3d-screen.js) |
| Room | walk-behind pieces (occluders) | 3D depth of the model instead (by design) |
| Loop | fps cap (panel `fps`, `?fps`), `clubHidden` warm step (`?warmms`) | Done; warm step **Fixed M45** |
| Page | DOM performance switches `?still`, `?quiet`, `?bob`, `?artfps`, `?camwc`, `?pack` | Not applicable: they tune the page's DOM and its 2D art pack; the 3D page has neither |
| Beach | pack (`?beachpack`), compose: night / sunset plates, loops, lights with flicker, rain | Done (same code, projected) |
| Beach | trip: 10 s rest, legs, monument hold, `?beachsecs`, `?beachpace`, sun crossfade, club sunset | Done |
| Beach | seam at stage y 1080 | **Fixed M45** |
| Beach | departures, routes (club exit, stairs, crosswalk, park path, ladder, sand detours), arrivals, walk off over the limit | Done |
| Beach | activity spots (bonfire stumps, towels lying, umbrellas, open sand, waders wandering), jannies raking | Done; chatters behind tall props now behind them **M45** |
| Beach | boombox (20 marks, beat, notes, party makes room), names over it | Done; dancing **Fixed M45**; names inherent |
| Beach | lifeguard (random emote, binoculars, scanning), volleyball, frisbee | Done; in depth **Fixed M45** |
| Beach | shows on the sand, audience horseshoe, Dear Leader down the ladder, lifeguard welcome, thank-you over the sand, 22 px floats | Done |
| Beach | beach director (autoCamera, peek spots, F R W at the beach, panel camera commands) | Done |
| Beach | scene catch-up on load and reconnect, reload at the beach | Done |
| Beach | `clubHidden` | **Fixed M45** |
| Ending | fade, play, title, hold, loop, live grid, ball / lifeguard / frisbee / boombox over the video, couple, hearts, back | Done; blank loop frame, waders, rings, shadows, ripples, couple bubbles, smear **Fixed M45**; pieces over the video in depth **M45** |
| Ending | old ending packs without a ground grid (frozen DOM copies of page elements) | Not possible: the page clones its own elements; the 3D page draws chatters only with the grid (the live pack has it) |
| beach-life.js | gulls, sanderling flock, tower flag, embers, paddleboarder, splash, lamp / string-bulb flicker, ending banner plane, pelicans, dolphin, sailboat; `?life`, `?lifesprites`, `?lifepack`, `?clublifepack` | Done (its own code; club-room pieces in 3d-life.js); beach pieces in depth **M45** |
| beach-shows.js | limbo set on the sand, party music (panel `partyMusic`) | Done (loaded as is); limbo set in depth **M45** |
| look*.js, filter-menu.js | 13 cinema looks, look director (30 s, `filterDirector`, `filterSeconds`, `cinemaFilter`, `?look`), Shift+F menu | Done (loaded as is, one SVG filter over the stage) |
| panel-key.js | Alt+C, the 10 s hint (`?hint`) | Done (loaded as is) |
| loading.js | "loading the club… N%" screen (`?loadingdemo`) | Done (loaded as is; the label carries the model's progress) |
| armband.js | ring sizes, clasp, rules, panel `armbands`, `?band` | Done (3D floor decals, M43) |
| Label | "Anything Else? club · name", `?label` | Done |

## What still differs, and why

- **The boombox's dancers** were not seen dancing in a 3D capture: no dancing emote took a boombox mark in the 3D runs
  (the spot choice is the page's own code; the normal page had one dancer in one of its runs). The dance branch is the
  page's and the party, which uses the same branch, dances (`09-party`).
- **The lifeguard** stands on the deck 4 px up from its feet (`?m3dfeet=`), behind the front rail: in `work/p5/3d/tower.png`
  the rail covers its lower half; on the page it sits a little higher on the deck. Over the ending's video the ball,
  lifeguard and frisbee are ordered with the chatters by screen point (the chatters' own rule there).
- **Free fly**: the beach's mirrored pieces keep the place they had when the page camera last drew them (the page layer
  is hidden in free fly), and the seam clip is off (both models whole).
- **The steam and haze** have no depth test (as the page's room picture): the drain steam lies over the near lamp post's
  base as well (on the page a walk-behind copy of the post is drawn over it).
- The room's event pictures stay over every chatter (as on the page); the duel marks at the feet are a page-layer ring,
  so its back half is drawn over the cutout's bottom edge (on the page it is behind the emote).
- The name box keeps the 3D page's style (`.tag`, as before; the brief's "name-box style" stays).

## Cost

Uncapped (`fps=0`, headless Edge with `--disable-frame-rate-limit --disable-gpu-vsync`, ANGLE D3D11, RTX 3050 Laptop;
GPU 0% and no blender.exe or msedge.exe before the run; `work/perf.log`, the M44 meter over 8 s):

| Run | Chatters | Camera | Draws | Triangles | Frames/s | p50 | p95 | p99 | Max |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|
| Club, real chat, panel max 120 | 130 | director follow at 1.85 | 415 | 1,184,848 | 173.5 | 5.5 ms | 7.4 ms | 11.5 ms | 18.1 ms |
| Beach landing, real chat | 130 (98 on the sand) | 1.25 | 168 | 408,107 | 213.4 | 4.5 ms | 6.2 ms | 9.6 ms | 15.8 ms |

For comparison: M43 club 125 chatters 511 draws 148 fps (wide shot, more floor copies in view); M44 beach 154 draws
258 fps. The beach's 14 extra draws are the 17 mirrored page pieces (one cutout each) and the rings/shadows; the mirror
reads the pieces' rectangles once a frame (one layout read). All far above the stream's 30 fps.

Memory: the second (capped) height map 4.9 MB (both 9.8 MB), the pack's `lit.png` texture for the seam band (1920x1080,
~8 MB on the GPU), one texture per mirrored sheet (shared source), one sprite material per mirrored piece; JS heap
196-202 MB with 130 chatters (M44: 195 MB).

## Files

| File | Bytes | Was |
|---|---:|---:|
| club/3d-test.js | 123,235 | 113,656 |
| club/3d-test.html | 19,038 | 16,994 |
| club/3d-crowd.js | 136,772 | 130,731 |
| club/3d-beach.js | 123,985 | 122,910 |
| club/3d-life.js | 38,089 | 36,414 |
| club/3d-emotes.js | 9,501 | 8,805 |
| club/3d-mirror.js | 9,468 | new |

Unchanged: `club/3d-beach-life.js`, `club/3d-screen.js`, `club/art/beach3d-a/` (the seam needed no model change: the near
plane, the clip and a flat road plane made in the page), everything outside the brief's list. No Blender run (no
`blender/m45/`).

New switches (documented in `club/3d-test.html`): `help=1`, `fly=1`, `seam=0`, `mirror=0`, `hmcap=` (0 = off, default
0.8 m), `m3dfeet=` (default 4 px), and the page's own `wear=ring|hat`, `warmms=`.

## Captures and cleanup

Claude's test server on 18778 used throughout (not stopped). Headless Edge only through `work/drive2.mjs` (two Edges per
run, each closed through `tools/edgeguard.mjs`); afterwards no msedge.exe and no node process of mine. Panel commands
sent to 18778 (as the panel sends them): `beach`, `club`, `ending`, `peek` (dj), `runEvent` (fight, party). Every trip was
followed by `club`: the server's scene is back at `club`; no setting was changed. Camera framing for the boombox shot by
`clubDebug.director.spot` on both pages (a camera spot, no chat). Real DGG and Kick chat only: no demo, synthetic chat or
panel "say". No commit, push or deploy. The `WORKING-ON.md` line was written by the orchestrator and is left for it.
