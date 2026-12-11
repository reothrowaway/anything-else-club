# L5 · The owner's four life picks wired into the QA copies

11 Dec 2026 · Claude Opus 5.5 subagent (Codex at 90% weekly usage) · brief `briefs/OPUS-L5-wire-life-picks.md`

Built in the L3 QA copies only; the live files, the server, deploy, the 3D page and the art packs are untouched. Nothing
committed, pushed or deployed. Art: `club/art/life-b/` (L4, approved 11 Dec), loaded read only from its manifest.

- `club/index-l3.html`: the conga line and the janny spill (section "life picks in the club (L5)", before "chat (both crowds)")
- `club/beach-l3.js`: the party yacht and the coconut cart (section "life picks at the beach (L5)", before "modes")
- `club/control-l3.html`: copy of `club/control.html` (as of 10:07 11 Dec) with the four life events
- Test page: `/club/index-l3.html?everyone=1`; panel: `/club/control-l3.html`
- Backups of the L3 state: `drafts/l5/backup/index-l3.html`, `drafts/l5/backup/beach-l3.js`

## Switches

`?conga=0`, `?spill=0`, `?yacht=0`, `?cart=0` (each off on its own; the L3 switches `?namecall=0 ?jancall=0
?beachball=0` are unchanged).

## What changed where

### C1 conga line (club) · `index-l3.html`

- `SHOWS.conga` (+ `EVENT_NAMES.conga = 'Conga line'`): a show like the others (`automatic: true, small: true`), so it
  never overlaps the fight, quickdraw, limbo, reeducate, the party or the arrivals, owns the camera
  (`events.camera` on the medallion at ~1.65x) and any camera key or panel camera command ends it.
- Leader: always a stand-in walker (`standIn()`, key `p:pepoturtle:N`) wearing **PepoTurtle**; it fades in at the east
  door (952, 431), walks to the bar-stair foot, and dances off out of the club at the end.
- Route (`CONGA_LOOP`, `CONGA_CUT`, `congaRoute()`): the NOTES-L2 loop, two laps clockwise on screen, then to the east
  bend and across to END (1170, 650). All loop and cut segments check clear on the walk mask (`L5.geo()`).
- Step: `congaDist()`: three eased steps per bar on beats 1-3, still on the kick (beat 4), 80 px a bar at the room's
  118 BPM (39 px/s); followers 38 px apart along the route. `congaPose()`: a hop each step, a kick tilt alternating
  sides each bar, a bounce on the beat while gathering; the last phase is one big kick ("¡OLÉ!", 🎉, the floor
  flashes via `cheer('__conga')`). The DJ sheep hypes and nearby chatters cheer and face the line every 3 s.
- Who: `cast()`: the combo's own chatters first (up to 10), then up to 6 with the nearest dancing-emote wearers, then
  the nearest free chatters; dancers stay on the floor if fewer than 5 would be left; jannies, the door queue, seated
  pairs mid-walk-over (L3) and the sidewalks are never taken. The panel in a near-empty club brings in active DGG
  chatters (as `fillRole`'s stand-ins) to make 3.
- Joining while it runs (`congaChat()` from `onChat`): a line with a dancing emote (or the combo's) joins the tail if
  the chatter is free and within 900 px; every 3-5 s a free idle chatter standing within ~150 px of the tail latches on
  (60%). Up to 10 followers. Late joiners walk (routed) to their place and then catch the line up straight.
- Triggers:
  - dance combo: `cheer(name)` (the club's 4-in-10-s detector, also DGG's combo event) calls `congaCombo(name)`; only a
    `DANCE_RE` emote; `congaWhy()` blocks it during a show or queued show, a camera follow, the beach, or within 8 min of
    the last conga (any trigger);
  - the event director's small-show rotation (`stepEvents`), same 8 min rule, needs 4 free chatters;
  - the panel (Run event → Conga line, or the Conga button): starts at once like the other shows (interrupts a show).
- Timing seen: gather 5-10 s, laps + cut ~50 s, kick 1.8 s: 58-65 s in all.

### C2 janny spill (club) · `index-l3.html`

- Spike (`l5Line()`, called for every chat line in `onChat` and `onModMessage`, DGG and Kick): a rolling 5-min list of
  lines; a spike is 15+ lines from 8+ chatters in the last 10 s and at least 2.5x the 10-s average over the last 5 min
  (needs 60 s of data). At most one spill per 6 min (any trigger). One log note per spike.
- `startSpill()`: never during a show (the conga included), a queued show, the beach, or while one runs. Spiller: a free
  chatter within 320 px of P1 (955, 560), P2 (1060, 640) or P3 (1385, 612) (not seated, not on the dance floor, not
  mid-talk), preferring one who chatted in the spike (−400) and one carrying a drink (−160); they walk to the nearest
  spot, the drink goes (`w.holds = -1`), the puddle splashes in (splash 3 frames at 10 fps, then the shimmer loop at 5 fps),
  "OOPS!"/😱, and they step back 46 px.
- Slip (`spillSlip()`): the first non-janny walker moving within 26 px of the puddle before the sign is up; after 6 s
  with nobody, the spiller steps back into it. Page-side pose: 0.35 s slide 18 px forward tipping back 70°, sits 1.2 s
  ("OOF"/💫), up in 0.5 s; chatters within 150 px turn, cheer, a few 😂/LOL. No new chatter art.
- Janny (`spillJanny()`): the nearest free janny (not in a show, a listener group or an L3 call) walks at 1.3x carrying
  the folded sign beside them; with none on duty a stand-in mod walks in at the nearest door and leaves after. The sign
  goes up (set_down 0, 1, standing; 6 fps) once someone has slipped (2.2 s after) or 10 s after the spill; then the
  janny mops from behind the puddle (P + (0, −50), so their name box doesn't cover it) in slow strokes along the
  floor's slant; the puddle shrinks one mopped step per 2.5 s and is gone after 10 s; 3 s later the janny picks the
  sign up and carries it 2.5 s back into their rounds. ~25-35 s in all.
- While the sign stands, `l5Block()` takes a 90x40 ellipse round puddle and sign out of the 1 px walk mask and the
  route grid (cells and their neighbours' edges; restored exactly by `l5Unblock()`), and walkers whose route crosses it
  walk it again.
- The director peeks at the puddle for 7 s (if Auto is on and nothing holds the camera) and takes no new automatic turn
  until it's over. `janDuty()` doesn't send a janny off mid-spill; a lone talker never grabs the spill's janny.
- Panel: Run event → Janny spill: starts now, or waits up to 90 s for a running show to end.

### B1 party yacht (beach) · `beach-l3.js`

- Sprites from `life-b` at 2x, nearest neighbour: reflection, wake (left = its mirrored row and anchor), hull (4
  frames, 6 fps), deck riders, cover; z order reflection < wake < hull < riders < cover, all above the waders; the group
  bobs 1 px (period 2.4 s). Lane y 2625, x −300 → 2220 (or back), 65 px/s: ~32 s in frame, 39 s edge to edge.
- Riders (owner: 3-4 real recent chatters): `yachtBoard()` picks 3 or 4 chatters on the sand who chatted in the last
  3 min (nearest the end the yacht comes from; others if fewer than 3), holds them like a show's cast and walks them off
  that end of the beach; the ones who got there board out of sight (`yachtSail()`), three on the flybridge and one aft
  deck spot (four: all four), standing between hull and cover (`w.zy` per deck), bouncing on the beat, names lifted over
  the hull (`liftNames`). After it has gone they come back down the beach access one by one (1.4 s apart) and walk to a
  spot (`releaseFromShow`).
- Waders and chatters within 120 px of the water wave (👋/🎉, a waving tilt, max 14 a pass) while the yacht is within
  350 px of them; 6 s after the stern passes a wader, they bob 2.5x for 2 s (`l5Wrap()` on top of their own pose).
- Timer: first pass 90-180 s after landing, then every 6-10 min. Turns with the paddleboarder (`beach-life.js`, read
  through `BeachLife.debug()` once a second while waiting): the timer's yacht sets off right after a paddleboarder's
  pass ends (its next pass is at least 60 s later; the yacht is gone ~45 s after it sets off). The panel's yacht goes at
  once when no paddleboarder is on the water, else waits up to 90 s for it. Never starts once the ending is asked for;
  the trip back or the ending ends it at once (riders back on the sand, or taken up with everyone on the trip).
- The automatic camera takes no new turn while it passes.

### B2 coconut cart (beach) · `beach-l3.js`

- Vendor: a stand-in walker wearing **DGG FLIPMYBURGER** (`C.standIn`, key `p:flipmyburger:N`), held as a show's cast
  so the beach leaves it alone, at the manifest's vendor spot for the cart's facing (east ±43.3, −6.9), facing the cart,
  between the wheels and the handle cover. When the cart turns round the vendor walks round its front to the other end
  (1.4 s). Chop pose while serving.
- Cart: shadow (z under everyone), body, wheels (4 frames at 16 fps rolling, frame 0 parked), handle cover, parasol
  (4 fps sway); one anchor (48, 82) for both facings (`clips[].anchor_stage_px`). "east" facing parked and rolling west,
  "west" rolling east; up and down the gap it keeps its facing.
- Route (manifest `spots_from_notes_l2`): in by the beach access (904, 1780) → (904, 1846) → gap → stop A (900, 2140)
  90 s → back up the gap → east along y 1925 behind the tower → stop B (1265, 1925) 60 s → off east (x 1990). 35 px/s.
  ~3.3 min in all.
- At each stop "COCO FRÍO!" + 🥥; for 30 s anyone who chats (`cartChat()` from `onChat`) and is free on open sand or a
  towel (not the court, the fire, the boombox marks or the water, not in a show or an L3 talk) queues at the NOTES-L2
  queue places, up to 3; nobody after 20 s: the 2 nearest idle open-sand chatters come. The front one is served in 4 s
  (chop, "+1 🥥", a hop) and walks back to their spot; the others move up.
- The spots and overflow points under the parked cart and its queue places are taken (`l5.blocked`, checked in
  `held()`); anyone standing there moves to another spot.
- Yields: doesn't set off during a beach show (running or queued), the party or limbo; a show starting at a stop releases
  the queue; at A the party or limbo sends it on to B, at B a duel (fight / quickdraw) sends it off east at once; the
  trip back or the ending removes it at once. Director peek at A for 7 s.
- Timer: first visit 3-5 min after landing, then every 8-12 min after it leaves. Panel: now, or after a running show
  (up to 90 s).

### Panel · `control-l3.html`, both pages' `onCmd`

- The Shows card's dropdown has Conga line, Janny spill, Party yacht and Coconut cart, each with a help line, and a
  row of four buttons (Conga, Spill, Yacht, Coconut cart). All send `{ cmd: 'runEvent', event: 'conga' | 'spill' |
  'yacht' | 'cart' }` as the existing Run event does.
- Pages: `runCmd` (club) hands the beach two to `Beach.onCmd` (`l5Cmd`), the conga to `SHOWS`, the spill to
  `runSpill()`; each answers in the panel log ("Janny spill: waiting: a show is on (up to 90 s)", "Party yacht: only at
  the beach (now: club)", ...). The Now list's event field names a running show and/or the running life events
  ("Conga line", "Janny spill", "Party yacht", "Coconut cart"); `events.status` / `events.log` carry "<name>: playing /
  finished / gone (...)" like the shows, so the server's log lines name them too.
- **Server change needed (not made; the brief keeps `club/server.mjs` closed):** `/ctl/cmd` refuses unknown events
  (`CTL_EVENTS`), so with today's server the four buttons get "Unknown event" (the panel then says why in its log). The
  change, two lines:

  ```js
  const CTL_EVENTS = new Set(['fight', 'quickdraw', 'reeducate', 'party', 'vice', 'leader', 'limbo', 'conga', 'spill', 'yacht', 'cart']);
  const EVENT_LABELS = { ..., limbo: 'Limbo', conga: 'Conga line', spill: 'Janny spill', yacht: 'Party yacht', cart: 'Coconut cart' };
  ```

  Checked end to end with `drafts/l5/server-l5.mjs`, which applies exactly that in memory to a temporary copy and serves
  the club folder as the real one does (port 18774, test only).

### Test hooks (nothing on the page uses them)

`L5.conga()`, `L5.spill()`, `L5.combo(name)`, `L5.spike()`, `L5.geo()`, `L5.state()`, `L5.log`;
`Beach.l5.yacht()`, `Beach.l5.cart()`, `Beach.l5.state()`.

## What was seen (real chat only, ?everyone=1, own server 18775, headless Edge via edgeguard)

Drivers in `drafts/l5/` (`drive.mjs` + a scenario each); logs `*.log`, stills in the run folders. Kick chat was quiet
all session (0 Kick lines counted); DGG filled the club with 20-50 chatters.

**Videos** (1920x1080, CDP screencast with timestamps → ffmpeg at 30 fps, real speed; `drafts/l5/rec.mjs`). **All four
events in the videos were started by the page's test hook** (`L5.conga()`, `L5.spill()`, `Beach.l5.yacht()`,
`Beach.l5.cart()`), the same calls the panel's Run event makes; the club's camera was freed first (`clubDebug.wide()`),
the director stayed on.

| Video | Length | What it shows |
|---|---|---|
| `drafts/l5/conga.mp4` | 63 s | PepoTurtle in at the east door, 6 chatters line up, two laps on the beat, the cut, the kick (58 s event); the show's camera on the medallion |
| `drafts/l5/spill.mp4` | 36 s | Prot67 (with a drink) walks to P2 and spills, denkkis walks into it and slips, Bing brings the sign, sets it, mops, picks it up (31 s); the director's 7 s peek, then wide |
| `drafts/l5/yacht.mp4` | 52 s | from boarding: 3 riders (Unodeluxe, idomai, Torrniquet) walk off the east end, the yacht sails right to left with them on deck (idomai chats from the flybridge), waders wave, it leaves, they come back down the access |
| `drafts/l5/cart.mp4` | 201 s | FLIPMYBURGER in by the access, stop A "COCO FRÍO!", 2 chatters queue from chat and get coconuts, on to B (a limbo show starts at the same moment and takes the camera ~14 s, the queue is released), the 2 nearest idle come, served, off east (4 coconuts, 197 s) |

The panel's yacht waited 60-70 s for the paddleboarder in each beach run (the paddleboarder was on the water when it was
asked for); the videos start at boarding.

**Panel path** (`drafts/l5/t-panel.mjs`, `t-panel.log`; patched server copy on 18774): with today's `club/server.mjs` on
18775 the POST answers `400 Unknown event`. With the two-line change: "Run event: Party yacht" in the club → page "Party
yacht: only at the beach (now: club)"; "Conga line" → started, Now list "Conga line"; "Janny spill" during the conga →
"waiting: a show is on (up to 90 s)", started by itself 2 s after the conga ended; at the beach "Conga line: only in the
club"; "Coconut cart" → "coming in by the beach access", Now "Coconut cart"; "Party yacht" → waits for the
paddleboarder; "Back to the club" mid-cart and mid-wait → "Coconut cart: gone (the trip back)", nothing left behind
(`Beach.l5.state()` empty, walkers back in the club). Every life event's start and end shows in the panel log like a
show's.

**Each switch off** (`t-switch.mjs`, `t-switch-<name>.log`): `?conga=0` the conga never starts (queued request
"unavailable"), the spill, yacht and cart still run; `?spill=0` → "unavailable: off (?spill=0)"; `?yacht=0` → "off
(?yacht=0)"; `?cart=0` → "off (?cart=0)"; the others ran in each. No page errors or warnings in any of the four.

**L3 still works** in every run: name-calls in the club and at the beach (13 and 15 entries in the A/B legs' club logs,
e.g. "namecall over ArchdukeCyan -> John: walked 9 s, talked 27 s, talked out"), the beach ball on combos ("beach ball:
combo PEPE, 16 in the crowd", "over after 17 hits, into the surf").

**Natural triggers:**
- Chat spikes come up with today's DGG chat: "19 lines from 15 chatters in 10 s (5-min average 5.6)" (3.4x) and "16
  lines from 15 chatters (6.1)" within 2 min, both while at the beach (so no spill: "only in the club"). See the natural
  watch below for the club.
- A dance combo came up once ("Dancer", at the beach: "no conga (not in the club)"; the beach ball took it).
- During the conga, chatters joined from chat with a dancing emote ("denkkis joined from chat (Dancer)", "Trash_Boat
  joined from chat (JAMSTINY)") and others latched on by the tail (1-2 per conga); lines ended with 7-8.
- Spill: the next passer-by slipped in 5 of 6 spills (tng69, denkkis, Yodeler, spoonji15, John); once the spiller did
  (sobek). The janny came 1-3 s after the spill, waited by the sign until someone had slipped, ~26-32 s in all.
- The cart's call got 1-3 chatters from chat at stop A each time; at B nobody chatted in time once and the two nearest
  idle came.

**Natural watch, no hooks** (`t-natural.mjs`, `t-natural.log`, stills `t-natural/`; 10 min club + 8 min beach, a quiet
chat that filled the club from 6 to 40): the event director's rotation ran limbo (11:52) and then **the conga by itself**
(11:56, "conga: event director, 6 in line", 58 s). No chat spike in the club in those 10 min (so no spill) and no dance
combo. At the beach **the yacht's timer** came 2 min after landing, waited its turn behind the paddleboarder and sailed
with 3 riders (Cynics, Jureon, KdenVernanda, 83 s with the wait), and **the cart's timer** 3.7 min after landing: 2
coconuts at A and 4 at B, all from chatters who chatted after the call (197 s). The beach ball (L3) ran on a combo in
between. No page errors or warnings.

**Bugs found and fixed during the check:** a shadowed `face()` in `yachtSail` (only the first rider was placed; a
console warning in one run); the spiller could step back into a mopped-up puddle after the sign was picked up; the
janny's name box covered the puddle (mop spot moved back to P + (0, −50)); one log line per chat line during a spike
(now one per spike); the cart vendor jumped ends at a turn (now walks round).

## Frame cost A/B

`drafts/l5/perf.mjs` (raw: `perf1.out`, `perf2.out`; table: `perf-table.mjs`): one headless Edge per leg,
`?everyone=1&director=0&hint=0&fps=N`, 75 s fill, 25 s settled club, then (index-l3 only) 25 s on the conga's laps and
20 s during a spill, a real trip down, 75 s, 25 s settled beach, then (index-l3 only) 25 s while the yacht sails and 25 s
while the cart comes in and stops at A. Frame times are rAF intervals (headless Edge ticks ~100 Hz here, so at the 30
and 60 caps the page draws on a subset of them; uncapped = `?fps=0` + Edge without frame limit or vsync). No
`blender.exe` in any segment. Another agent's headless Edge (`edge-mrmclub-*`, the 3D job) ran during the first leg's
club segments (marked). Walker counts differ between legs because chat filled the room differently; uncapped cost
scales with them.

Round 1 (index-l3 first in each fps pair):

| fps | page | segment | rAF/s | p50 | p95 | p99 | worst | >50 ms | walkers | during | other GPU users |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 30 | index-l3.html | club | 102.2 | 9.7 | 10.2 | 10.6 | 135 | 1 | 32 |  | edge-mrmclub-9786 |
| 30 | index-l3.html | conga | 96.3 | 9.6 | 18.9 | 20.2 | 48.3 | 0 | 47 | conga dance 7 | edge-mrmclub-9786 edge-mrmclub-9774 |
| 30 | index-l3.html | spill | 91.4 | 9.7 | 19.4 | 20.1 | 29.7 | 0 | 51 | spill carry | edge-mrmclub-9774 |
| 30 | index-l3.html | beach | 102.5 | 9.7 | 10.2 | 10.7 | 37.4 | 0 | 60 |  | none |
| 30 | index-l3.html | yacht | 102.2 | 9.7 | 10.2 | 10.7 | 20.1 | 0 | 69 | yacht return 2238 | none |
| 30 | index-l3.html | cart | 102 | 9.7 | 10.2 | 10.9 | 20.1 | 0 | 72 | cart A | none |
| 30 | index.html | club | 102.9 | 9.7 | 10.2 | 10.5 | 29.2 | 0 | 24 |  | none |
| 30 | index.html | beach | 120 | 8.3 | 8.5 | 8.6 | 9 | 0 | 43 |  | none |
| 60 | index-l3.html | club | 119.8 | 8.3 | 8.5 | 8.6 | 16.7 | 0 | 45 |  | none |
| 60 | index-l3.html | conga | 103.5 | 9.6 | 10.2 | 10.5 | 12.2 | 0 | 49 | conga dance 6 | none |
| 60 | index-l3.html | spill | 103.1 | 9.6 | 10.2 | 10.5 | 19.2 | 0 | 55 |  | none |
| 60 | index-l3.html | beach | 102.8 | 9.7 | 10.2 | 10.4 | 14.1 | 0 | 63 |  | none |
| 60 | index-l3.html | yacht | 103.5 | 9.6 | 10.2 | 10.4 | 12.7 | 0 | 64 | yacht sail -229 | none |
| 60 | index-l3.html | cart | 103.1 | 9.6 | 10.2 | 10.4 | 11.1 | 0 | 67 | cart A | none |
| 60 | index.html | club | 103.4 | 9.6 | 10.2 | 10.5 | 12.7 | 0 | 21 |  | none |
| 60 | index.html | beach | 102.6 | 9.7 | 10.2 | 10.5 | 67.9 | 1 | 36 |  | none |
| uncapped | index-l3.html | club | 435.4 | 1.9 | 5.8 | 7.5 | 15.6 | 0 | 37 |  | none |
| uncapped | index-l3.html | conga | 292.5 | 2.8 | 8.4 | 9.6 | 19.9 | 0 | 44 | conga dance 7 | none |
| uncapped | index-l3.html | spill | 298.4 | 2.6 | 8.7 | 10.9 | 23.7 | 0 | 44 | spill carry | none |
| uncapped | index-l3.html | beach | 290.2 | 3.1 | 5.7 | 7.3 | 13.2 | 0 | 52 |  | none |
| uncapped | index-l3.html | yacht | 216.1 | 3.8 | 7.5 | 20 | 55.9 | 7 | 58 | yacht return 2227 | none |
| uncapped | index-l3.html | cart | 205 | 4 | 7.9 | 20.8 | 72.2 | 5 | 60 | cart A | none |

Round 2, uncapped, index.html first (a quieter chat, so fewer walkers):

| fps | page | segment | rAF/s | p50 | p95 | p99 | worst | >50 ms | walkers | during | other GPU users |
|---|---|---|---|---|---|---|---|---|---|---|---|
| uncapped | index.html | club | 696.1 | 1.2 | 2.8 | 5.9 | 11.7 | 0 | 14 |  | none |
| uncapped | index.html | beach | 396.6 | 2.3 | 4.1 | 5 | 11.6 | 0 | 20 |  | none |
| uncapped | index-l3.html | club | 820.5 | 1 | 2.3 | 5.3 | 15.8 | 0 | 11 |  | none |
| uncapped | index-l3.html | conga | 890.2 | 1 | 1.9 | 4.7 | 13.4 | 0 | 13 | conga dance 6 | none |
| uncapped | index-l3.html | spill | 823.2 | 1 | 2.2 | 5.2 | 13 | 0 | 15 | spill pickup | none |
| uncapped | index-l3.html | beach | 693 | 1.3 | 2.5 | 4.2 | 9.1 | 0 | 18 |  | none |
| uncapped | index-l3.html | yacht | 368.5 | 2.5 | 4.3 | 5.1 | 11.6 | 0 | 22 | yacht sail -199 | none |
| uncapped | index-l3.html | cart | 344.5 | 2.7 | 4.5 | 5.4 | 10.1 | 0 | 26 | cart A | none |

Long-frame trace (`t-long.mjs`, uncapped, `t-long.log`): every frame over 35 ms logged with the yacht's and cart's state:
none in 20 s settled beach (8,402 frames), none through a whole yacht pass with boarding and return (38,520 frames) and
none in the cart's first 60 s (18,915 frames).

Reading: at 30 and 60 fps no measurable cost, during the events included: 0 frames over 50 ms in every event segment;
at 60 the conga, spill, yacht and cart segments match the settled ones (p95 10.2 ms). At 30 the conga and spill segments
showed p95 19-20 ms (one skipped tick now and then) while the other agent's headless Edge was running; the settled club in
the same leg had 10.2 and one 135 ms frame, also with it running. Uncapped, with the same crowd (round 2) index-l3 matches or beats index.html
in the club (820 vs 696 rAF/s, 11 vs 14 walkers) and the conga and spill cost nothing visible (890 / 823 rAF/s); the
beach legs follow the walker count (yacht/cart segments run later with more chatters on the sand). Round 1's uncapped
yacht and cart segments had 7 and 5 frames over 50 ms (worst 56 / 72 ms) with 58-60 walkers; they did not come back in
round 2 or in the long-frame trace, so I read them as load from outside the page, but say so as unproven. Per frame the
L5 code does nothing when nothing runs (the spill check returns at once, the beach checks its timers once a second); a
running event moves 5-16 DOM elements per frame.

## Diff size

- `club/index-l3.html` +516 / −5 lines vs its L3 state (`drafts/l5/backup/index-l3.html`; 3826 → 4337)
- `club/beach-l3.js` +402 / −3 vs its L3 state (2251 → 2650)
- `club/control-l3.html` +14 / −4 vs today's `club/control.html` (638 → 648; one of the −4 is the live panel's new "Restart the
  scene" line, added there at 10:26 after the copy was made)
- All three LF, `node --check` clean (the HTML pages' inline scripts extracted, `drafts/l5/checkjs.mjs`).
- Processes: my servers (18775, and the patched copy on 18774) stopped by exact PID; no headless Edge of mine left; ports
  18774/18775 free.

## Open points

- **Server**: the panel's four life events need the two-line `club/server.mjs` change above (`CTL_EVENTS`,
  `EVENT_LABELS`); until then the buttons are refused ("Unknown event") and the events run only by themselves and by the
  test hooks. Owner's call.
- **The live files moved on at 10:26 11 Dec** (`club/index.html`, `beach.js`, `control.html`, `server.mjs`; the panel
  gained "Restart the scene"). The -l3 copies are the 10 Dec pages + L3 + L5 and `control-l3.html` is the 10:07 panel
  + L5: on promotion, merge the L3 and L5 hunks into the current live files (`diff drafts/l5/backup/index-l3.html
  club/index-l3.html` is L5 alone), don't copy the files over.
- **Puddle readability**: at the club's wide view the puddle is 80x30 screen px and close to the floor's purple; it reads
  in the director's 7 s peek (z ~2.2) but is easily hidden by a chatter or a name box in a crowd (the approved 64x24
  art). The sign reads well.
- **Spike rate**: with today's DGG chat a spike (15+/8+/2.5x) came twice in 2 min at the beach; in the club the spill
  would come about every 6 min (its cooldown) on a busy chat. If that is too often, raise the 2.5x or the cooldown.
- **Not built (optional in L2, or another file's)**: hands-on-shoulders gloves (no art), the chatters' coconut prop
  (no art; "+1 🥥" float instead), gulls hopping to stop A and the sanderlings running from the wash and the lifeguard's
  binoculars on the yacht (`beach-life.js` / lifeguard code, not in this brief), the cart pausing 3 s where it crosses
  the arrivals' column (walkers pass it).
- **Paddleboarder turns** are read from `BeachLife.debug()` (no change to `beach-life.js`): the timer's yacht always
  sets off right after a pass; the panel's yacht goes at once when the paddleboarder is waiting, so in rare cases the
  paddleboarder's next pass (60-120 s later, and the yacht is gone in ~45 s) could still meet it.
- **Boarding** reads best when the riders are in mid-beach; recent chatters nearest the end the yacht comes from are
  picked, so the walk off is often short and partly out of frame.
- Stand-ins show name boxes ("PepoTurtle", "FLIPMYBURGER", DGG blue) like the Dear Leader performer; say if they
  should have none.
- A beach show can start while the cart stands (limbo in `cart.mp4`): the show takes the camera and the queue, as the
  brief says; the cart carries on.
- The screencast caught 17-37 frames a second; the videos are encoded at 30 fps in real time (frames held as long as
  they were on screen).

STATUS: DONE

## L5b · Staging fixes after the independent review (11 Dec 2026)

Claude Opus 5.5 subagent (Codex at 90%), brief `briefs/OPUS-L5b-fix-life-picks.md`, review `drafts/l5/review-opus.md`.
Only `club/index-l3.html` and `club/beach-l3.js` changed (`club/control-l3.html` needed nothing). Backups of the L5
state: `drafts/l5b/backup/`. The live files, the server, deploy and `club/art/life-b/` are untouched (the pack's 8
SHA-256 sums in `checksums.json` still match). Nothing committed. LF, `node --check` clean (`drafts/l5b/checkjs.mjs`
for the page's inline script). Diff vs the backups: `index-l3.html` +224 / -55 lines (4337 -> 4506), `beach-l3.js`
+149 / -47 (2650 -> 2752).

### What changed, per review point

1. **Spill** (`index-l3.html`, "the janny spill")
   - The janny no longer walks to the sign spot in front of the puddle. It goes to a waiting spot beside and behind the
     puddle (`WAIT_OFF` 80 px to the side, 42 px back), on the side away from where the spiller came from (the spiller
     steps back the other way, now 66 px and 30 px back, out of the slip lane and behind it from the camera). If its
     way there would cross the puddle it goes round behind first (`spillCrosses`, phase `toVia`). It steps in only
     2.2 s after the slip (or 10 s after the drop with nobody slipping), sets the sign on its own side a little in
     front (`SIGN_OFF` 64, +16), then mops.
   - Other jannies keep clear of a fresh spill: `l5Zones()` + `l5KeepJannies()` (twice a second) send any janny who is
     in or heading through a 175x82 ellipse round it elsewhere, and `janTarget()` never picks a patch inside.
   - Camera: `spillPeek()` takes the shot at the drop (ends a follow; not over a show) and holds it until the puddle has
     been mopped away (~25 s, mop start + 10.8 s), instead of a fixed 7 s. The club's dance zoom leaves an `l5` peek
     alone (`stepDanceZoom` blocked while `director.spot.l5`).
   - Mopping: the janny stands beside the puddle at its own depth (`MOP_OFF` 38 px to the side), faces it and sweeps
     toward it and back (page-placed, ~2.6 s a stroke), stepping 6/12/16 px closer as the mopped frames shrink; its
     name box is hidden while mopping (class `l5nn`). The mop head touches the puddle in the video.
   - Puddle at wide view, art untouched: a soft additive sheen under it (radial gradient, `mix-blend-mode: screen`,
     104x40) and a light rim + cyan glow on the sprite (CSS `brightness(1.22) drop-shadow(...)`); the sheen pulses
     slowly and shrinks with the mopped frames (1 -> 0.86 -> 0.66 -> 0.46 -> 0.28), so the shrink reads.
   - "OOPS!/NOOO" and "OOF/OUCH" are now plated floats (point 4).
2. **Yacht** (`beach-l3.js`, "the party yacht")
   - No beach show starts or takes the camera from boarding until the riders are back on their spots:
     `Beach.l5.busy()` is read in the club's `stepEvents` (automatic shows wait; a show the panel asked for waits with
     "waiting (party yacht)" and doesn't time out meanwhile). The yacht itself waits while a show is on or asked for
     (panel's up to 200 s, the timer's up to 240 s), and while the coconut cart is out (the two had taken the camera from
     each other in one test); the cart waits for the yacht likewise.
   - Boarding is visible: the riders meet at the waterline at the end the yacht comes from (x 300 or 1620, 44 px above
     the shoreline), under a camera peek on that end (z 1.8; the camera's bounds put the stage edge in view); they wave
     out to sea (plated 👋 / 🛥️), then walk off that edge one after another. The yacht then comes in at once with its
     bow at the stage edge (x0 -260 / 2180 instead of -300 / 2220): no dead seconds. The peek lets go once the yacht is
     well in (anchor past x 560 / 1360), back to the wide view for the pass.
   - Return: a second peek on the beach access while the riders come back down, held until 5 s after the last one;
     the yacht stays "busy" (phase `home`) until they are at their spots (15 s at most).
   - The aft-deck rider stands 14 px higher (`AFT_LIFT`): head and shoulders show over the bulwark (cover piece).
   - The waders' waves are bubble-size plates (24 px 👋/🎉, up to 7 a pass).
3. **Cart** (`beach-l3.js`, "the coconut cart")
   - Down and up the gap by the lifeguard tower (and on the way in down the access) the cart faces west, so the vendor
     walks on its west side (x ~860-900), clear of the stairs' footprint (x 1010-1080); the route stays the approved one.
     No pops: the vendor walks round the cart's front when the facing changes (as before).
   - The cart no longer rolls over standing chatters: `cartBlocker()` looks at its body and 40 px ahead; it waits, and
     after 1.2 s asks a chatter on a beach spot to step aside (`cartAside`: another spot, the old one kept free while it
     passes); a show's chatter is waited for (9 s at most). The movement is now distance-based so it can pause.
4. **Text floats** (`index-l3.html` `l5Float`, exported to the beach as `C.l5Float`): bubble-size text (19 px bold
   Verdana, emoji 24 px) on a small dark plate with a 2 px border in the text's colour, starting just above the
   speaker's head and rising 22 px over 2.6 s. "COCO FRÍO! " + coconut, "+1 " + coconut, "¡OLÉ!", 🎉, the waves, OOPS/OOF.
   The coconut is page-drawn: a 10x10 pixel green young coconut with a cut top and a pink straw (`l5Coco()`, canvas ->
   data URL, shown 24 px high, pixelated); no art pack.
5. **Cart stop B**: moved from (1265, 1925) to `CART_B` (1290, 1975), queue places moved with it; only if all of it is
   clear dry sand (`dryMark`), else the L2 spot. That is 50 px lower (off the top edge of the wide view), east of the
   tower and its walk-round ring, nowhere near the volleyball court (x 383-731). The route goes east behind the tower
   along y 1925 to x 1190, then down to B. Both stops get a 10 s camera peek (`l5Peek`, as A had 7 s). At either stop the
   cart moves on once nobody has queued for 20 s (after the call and the 20 s fill): A took ~50 s in the videos instead
   of 90.
6. **Conga** (`index-l3.html`, "the conga line")
   - The marquee cue stays up until 2.5 s after the kick (`ms` 180 s, cut in `end()`), instead of switching back at 50 s.
   - The show's camera is a fixed shot (`CONGA_CAM` x 890, y 525, z 1.75) that holds the whole marquee (398-710,
     317-461) and the whole loop with the dancers; the cue reads in full the whole time.
   - The final kick: the line fans out (0.9 s) into a row on the medallion around (1205, 650), two rows (620 / 680,
     78 px apart, the front row offset half a step) if more than 4, sorted by x so nobody crosses; then two kicks
     together, alternate members to opposite sides, facing outward, "¡OLÉ!" plate. Followers walk 44 px apart (was 38).
   - Jannies keep off the loop while it runs (a 240x105 ellipse, same `l5Zones` mechanism; logged as "janny X keeps
     clear (conga)", 2-4 times a conga in the runs).
   - Walk mask check (`L5.probe()`): every point of the route, sampled every 10 px, is at least 40 px (24 px
     vertically) from any blocked pixel; the nearest props are high table 3 (avoid box 1241-1327, 715-735: about 41 px
     below the loop's corner at (1236, 674)) and the planter at 1440-1482, 671-701 (~95 px east of the loop). No clip.

### Videos (real chat, `?everyone=1`, 1920x1080, real speed; started by the page's test hooks)

All four started by the page's test hooks (`L5.conga()`, `L5.spill()`, `Beach.l5.yacht()`, `Beach.l5.cart()`, the
same calls the panel's Run event makes), with the club's camera freed first; the director stayed on. Each run logs the
camera target and the show status every second (`drafts/l5b/rec-<event>.log`): no show took the camera during any of
the four events. Kick chat was quiet (0-1 Kick lines a run), DGG filled the room with 13-33 chatters.

| Video | Length | What it shows |
|---|---|---|
| `drafts/l5b/conga.mp4` | 65.8 s | PepoTurtle in at the east door, 6 chatters line up, IULFRANKERZNAPPA joins from chat (Dancer), 2 latch on by the tail (9 in line); the marquee's CONGA cue readable in the same shot the whole time and up until 2.5 s after the kick; the line fans out on the medallion and kicks together ("¡OLÉ!" plate); jannies kept clear 4 times |
| `drafts/l5b/spill.mp4` | 37.5 s | RNHF (with a drink) spills at P2; the janny RightToBearArmsLOL waits beside and behind the puddle; nobody passes within 6 s, so RNHF steps back into it and slips in clear view ("OOF" plate); the janny steps in, sets the sign on its side, mops from beside the puddle (mop on it, name box hidden) until it is gone; the peek holds from the drop to the end of the mopping (~25 s); the other janny Titan kept clear |
| `drafts/l5b/yacht.mp4` | 68.5 s | trimmed from an 84.7 s recording (`drafts/l5b/rec-yacht/yacht-untrimmed.mp4`; the first 14 s were the wait for the paddleboarder, the last 2 s after the end). qwertzy123, RNHF, nevermetawiseman and just_Magnus meet at the west waterline under the peek, wave, walk off the edge; the yacht comes in at once left to right with all four on deck (the two aft riders show over the bulwark), waders wave (plates), the peek lets go for the wide pass; the riders come back down the access under the second peek. Limbo started the moment the yacht finished (it had waited) |
| `drafts/l5b/cart.mp4` | 152.4 s | FLIPMYBURGER in by the access, down the gap on the cart's west side (no pop at the stairs), stop A with the peek and "COCO FRÍO!" + pixel coconut: Umbraklaw, then Mopopolis, boobybrown, dannysartproject from chat; moves on 20 s after the last; BrokeCity steps aside on the way; stop B at the new spot with its peek: Taneli_Kaneli and Figgles from chat; off east, izuul and SFB7 step aside; 6 coconuts ("+1" + coconut plates), 149 s. The yacht's timer came during it and waited until the cart had left |

Discarded takes (re-recorded as the brief says): cart take 1 (Limbo started as the cart reached B and took the camera;
it led to the "next automatic show" check in `drafts/l5b/rec.mjs`, which waits for a due show to run first), take 3
(a show was on, the hook was refused), take 4 (`drafts/l5b/rec-cart/cart-take-yacht-overlap.mp4`: the yacht's timer
boarded during stop B and its peek took the camera; fixed in the page: the yacht and the cart now wait for each other).

### Frame cost (headless, 30 fps, index-l3 vs index)

`drafts/l5b/perf.mjs` (a copy of L5's, profile `edge-l5bperf`), 30 fps only (the brief's short check), one headless Edge
per page, `?everyone=1&director=0&hint=0&fps=30`, real chat; raw `drafts/l5b/perf30.out`, table
`node drafts/l5b/perf-table.mjs drafts/l5b/perf30.out`. No `blender.exe`, no other headless Edge in any segment.

| fps | page | segment | rAF/s | p50 | p95 | p99 | worst | >50 ms | walkers | during |
|---|---|---|---|---|---|---|---|---|---|---|
| 30 | index-l3.html | club | 119.6 | 8.3 | 8.6 | 8.7 | 91.7 | 1 | 25 |  |
| 30 | index-l3.html | conga | 120 | 8.3 | 8.5 | 8.6 | 8.9 | 0 | 32 | conga dance, 8 in line |
| 30 | index-l3.html | spill | 119.8 | 8.3 | 8.5 | 8.6 | 20.1 | 0 | 42 | spill (puddle + sheen + glow up) |
| 30 | index-l3.html | beach | 119.8 | 8.3 | 8.5 | 8.6 | 18.3 | 0 | 50 |  |
| 30 | index-l3.html | yacht | 109.8 | 8.3 | 8.6 | 33.3 | 100 | 10 | 52 | yacht sail, right to left |
| 30 | index-l3.html | cart | 119.1 | 8.3 | 8.5 | 8.7 | 16.9 | 0 | 55 | cart at A (queue, plates) |
| 30 | index.html | club | 119.9 | 8.3 | 8.5 | 8.7 | 24.8 | 0 | 25 |  |
| 30 | index.html | beach | 119.9 | 8.3 | 8.5 | 8.6 | 21 | 0 | 37 |  |

Reading: the conga (fixed camera, spread, plates), the spill (the new sheen with `mix-blend-mode: screen` and the
puddle's CSS glow) and the cart (plates, the stop-aside checks) cost nothing measurable: p95 8.5 ms and 0 frames over
50 ms, as settled. The yacht segment had 10 frames over 50 ms (worst 100). Followed up because the yacht's code changed:
- `drafts/l5b/t-long.mjs` (`t-long.log`, 30 fps, director off): pass 1, a whole pass with boarding and return, 14,880
  frames, **none** over 35 ms; pass 2 (after a beach show) 37 over 35 ms spread over sail, return and home, also after
  the yacht's sprites were gone (none with a call plate on screen in most).
- `drafts/l5b/t-base.mjs` (`t-base.log`): index.html settled beach, 90 s, 55 walkers: none over 35 ms.
- `drafts/l5b/t-prof.mjs` (`t-prof.log`, `t-prof/prof-1.cpuprofile`): a right-to-left pass with a CPU profile of 20 s
  of the sail: 1 frame over 35 ms in the sail, 1 in the return; the page's own JS in those 20 s is small (`drawImage`
  313 ms, `place` 96 ms, `onSand` 88 ms, nothing from the yacht code in the top 18); a second pass waited the whole
  time for a long beach show (the bonfire party) and saw 9 long frames during the wait, with 71 walkers.
So the yacht's long frames don't follow the yacht: a clean pass in each direction, the same kind of frames with no yacht
on screen. I read them as crowd / machine load, as in L5's round 1, but it is not proven; an uncapped A/B was not run
(only the 30 fps check the brief asks for).

### What still differs / open

- **Spill: the slipper is often the spiller.** In 2 of the 3 recorded spills nobody walked over the puddle within 6 s,
  so the spiller stepped back into it (as L5 allowed). The staging reads (clear view, janny beside), but a passer-by slip
  needs a passer-by; in the L5 runs it was 5 of 6. In a busy club it will mostly be a passer-by.
- **Spill: a janny far away.** In the perf run one janny was still walking to its waiting spot 23 s after the drop
  (the spill took 54 s). Added afterwards: a janny not at its waiting spot 16 s after it was sent (or 6 s after the slip)
  goes straight to the sign (`spill: janny X is late` in `L5.log`); checked in `drafts/l5b/t-spill.log` (3 spills: at P2 the janny waited and stepped in, 37 s; at P3 a janny coming from the far west side was sent round behind the booth, was late and went straight to the sign 6 s after the slip, 39 s; the third 28 s; no errors). The side is still picked from the spiller (a janny from the other side has the long way round).
  `L5.state().spill` now also shows the janny's position, target and route length.
- **Conga kick**: in a crowded club (30+ chatters) bystanders stand on and round the medallion and cheer toward it, so
  the fanned-out row can still look busy at the edges; the line itself no longer bunches. The row is 78 px a step (two
  rows of 4-6); emotes wider than that still touch their neighbours.
- **Yacht**: in the boarding peek the riders' 🛥️/👋 plates sit higher than the bubbles of the same chatters when a bubble
  is open (both start above the head); fine at stream size, noted. The yacht now waits for a running beach show (the
  bonfire party can take minutes): the panel's yacht gives up after 200 s ("not now (a show is on)").
- **Cart**: the cart still passes behind the lifeguard tower for ~5 s on its way to B (approved route along y 1925,
  behind the tower's piers); stop B itself is now clear of it. A show that starts while the cart rolls between stops
  still takes the camera (the cart yields to shows, owner's decision); only its peeks keep automatic shows from starting.
- **Not changed**: the art pack, the stand-ins' name boxes, the server's `CTL_EVENTS` (still needed for the panel
  buttons, see L5 open points), the live files.
- **Test hooks added**: `L5.probe()` (conga path clearance, marquee corners), `Beach.l5.geo()` (beach spots,
  obstacles, shoreline), `Beach.l5.yacht(dir)` (1 / -1 picks the direction), `Beach.l5.busy()`.

STATUS: DONE (L5b)


## L5c · Follow-up after the re-review (11 Dec 2026)

Same subagent and rules; re-review `drafts/l5b/review-opus.md` (spill and yacht PASS; conga and cart stop B FIX minor;
spill plate nits). Backups of the L5b state: `drafts/l5c/backup/`. Changed: `club/index-l3.html` +34 / -12 (4506 -> 4528),
`club/beach-l3.js` +16 / -7 (2752 -> 2761); LF, `node --check` clean. Live files, server, deploy and `club/art/life-b/`
untouched (checksums match); nothing committed.

### What changed
1. **Conga camera**: `CONGA_CAM` is now x 1000, y 540, z 1.6 (was 890 / 525 / 1.75): the view is stage x 400-1600, so
   the loop (1000-1345) and the kick row sit centre-right well inside the frame and the marquee's CONGA cue stays in
   frame (its left edge at the frame's edge). The kick rows are kept within ~1020-1350 (step at most 78 px, narrower for
   long lines), a little higher and further west (`CONGA_KICK` 1185, 645; rows y 614 / 664) so the front row stays clear
   of high table 3's stools.
   **Bystanders**: the conga's keep-clear zone (240x105 ellipse over the loop and its inside) now applies to idle
   chatters too (`all: true` in `l5Zones()`): twice a second anyone standing in it or heading for it (not in the line,
   not seated, not in a show; a talk group member leaves the group) is sent elsewhere, and `newTarget()` never picks a
   goal inside while the conga runs; people just walking through go on. Logged as "conga: N bystanders step off the
   loop" (5 at the start of the video in a 62-chatter club, then 1 now and then).
2. **Cart stop B (and A)**: the parked cart's keep-clear area is now the cart, the vendor and the sand right behind and
   in front of them (x -115..+120, y -95..+70 from its ground point), the queue places excepted (`cartHit`). Every
   spot there is taken while it stands (jannies' rake spots, which are overflow spots, included) and anyone on a spot
   there, of any kind, moves to another one, checked again every second while it is parked (`cartClear`).
   **Plates anchored**: `l5Float` now places its plate every frame from its speaker's position (rising 22 px over
   2.6 s), so "COCO FRÍO!" stays above the vendor and no plate drifts off its head while the camera zooms.
3. **Spill plates**: the same change puts "OOF/OUCH" above the slipper and "OOPS!/NOOO" above the spiller
   (`drafts/l5c/spill-plates.png`: OUCH over the slipper lying on the puddle, OOPS! over the spiller).

### Videos (real chat `?everyone=1`, 1920x1080, real speed, started by the test hooks; no show took the camera)

| Video | Length | What it shows |
|---|---|---|
| `drafts/l5c/conga.mp4` | 64.8 s | 62 chatters in the club (Kick busy too); 6 in line + 3 latched on (9); 5 bystanders step off the loop at the start; the line and the kick centre-right, the cue readable at the left; "¡OLÉ!" (take 1 before the kick-row tweak: `drafts/l5c/rec-conga/conga-take1.mp4`) |
| `drafts/l5c/spill.mp4` | 35.4 s | 67 chatters; nikolaus walks over the fresh puddle and slips at once; OOPS! above the spiller, OUCH above the slipper; still `drafts/l5c/spill-plates.png` |
| `drafts/l5c/cart.mp4` | 179.2 s | 59 chatters; 6 coconuts (A: 3, B: 2high, jascha, Shrek2); 5 step aside on the way; at B the area round the cart stays clear and the plate rides above the vendor; the yacht's timer came during it and waited ("not now (the coconut cart is out)") |

### The yacht's frame cost, settled (`drafts/l5c/t-ab.mjs`, `ab-table.mjs`)
index-l3 and index.html side by side at the same time: two headless Edges, same server and chat, 30 fps,
`director=0`, automatic shows off on both (test only), index-l3 sends the yacht; stats over the same wall-clock windows
taken from index-l3's yacht phases (raw `drafts/l5c/t-ab-l3/ab-l3.json`, `drafts/l5c/t-ab-base/ab-base.json`).

| window | page | s | rAF/s | p50 | p95 | p99 | worst | >35 ms | >50 ms | walkers |
|---|---|---|---|---|---|---|---|---|---|---|
| whole yacht | index-l3 | 74 | 82.4 | 8.4 | 24.7 | 25.2 | 41.9 | 9 | 0 | 80-87 |
| whole yacht | index | 74 | 81.7 | 8.4 | 16.9 | 25.1 | 41.7 | 4 | 0 | 78-89 |
| boarding | index-l3 | 10 | 70.6 | 16.6 | 25.1 | 33.4 | 41.8 | 3 | 0 | 84-87 |
| boarding | index | 10 | 73.4 | 16.5 | 25 | 33.3 | 33.4 | 0 | 0 | 85-89 |
| sail | index-l3 | 38 | 79 | 8.4 | 24.9 | 25.5 | 41.9 | 5 | 0 | 80-86 |
| sail | index | 38 | 79.8 | 8.4 | 24.8 | 25.3 | 41.7 | 4 | 0 | 78-87 |
| return + home | index-l3 | 17 | 84 | 8.4 | 16.8 | 25 | 41.8 | 1 | 0 | 84-87 |
| return + home | index | 17 | 82.1 | 8.4 | 16.9 | 25.1 | 33.4 | 0 | 0 | 83-87 |

With the same crowd (80-89 chatters) at the same moment, the yacht page and the plain page match: 0 frames over 50 ms
on either, p99 25 ms on both, 5 vs 4 frames over 35 ms during the sail. In the next 186 s, with no yacht on any page,
index.html alone had **58** frames over 50 ms (worst 125 ms, 77-90 chatters, a PEPE vs YEE fight running). So the 10
frames over 50 ms in L5b's yacht segment were load from the crowd and the machine, not the yacht.

### Still open
- The conga's tail latch-on now happens a little less in a packed club (bystanders are moved off the loop before they
  can stand by the tail); 3 latched on in the video.
- In a packed club the line's own members (some wide emotes) still overlap at the kick; nobody else stands among them.
- The cart passes behind the lifeguard tower for ~4 s on its way to B (approved route; optional in the review).

STATUS: DONE (L5c)
