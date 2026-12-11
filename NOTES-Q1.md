# NOTES-Q1: Quickdraw chat vote in the live 3D club (11 Dec 2026)

Builder: Claude Opus 5.5 (brief `briefs/OPUS-Q1-quickdraw-vote-3d.md`; Codex at 90%, so Opus builds). Not reviewed yet:
the independent read-only Opus review is the orchestrator's next step. Nothing committed or deployed.

## Base and files

- Base commit: `9688ea7` (9688ea793271a820c88ca0abc4ab2d8174339343, "3D club: 1440p and 4K resolutions"). `club/3d-test.html`,
  `club/3d-test.js`, `club/3d-crowd.js` were clean against it when copied (19:02 11 Dec 2026) and are still untouched.
- New: `club/3d-quickdraw.js` (the event, ~990 lines). QA copies: `club/3d-test-q1.html`, `club/3d-test-q1.js`,
  `club/3d-crowd-q1.js`. Open the QA page as `/club/3d-test-q1.html?everyone=1`.
- Tools: `drafts/q1/drive.mjs` (copy of `drafts/l5/drive.mjs`: headless Edge through `tools/edgeguard.mjs`),
  `drafts/q1/camcheck.mjs` (per-frame camera check), `drafts/q1/camseries.mjs` (the move's curves),
  scenarios `t-first.mjs`, `t-rec.mjs`, `t-perf.mjs`, `t-beach.mjs`, `t-int.mjs`, `t-long.mjs`, `t-dbg.mjs`, `sheet.sh`.

## The hooks in the copies (all marked `OPUS-Q1`)

`club/3d-test-q1.html`: loads `3d-test-q1.js` instead of `3d-test.js` (the only change).

`club/3d-test-q1.js` (+18 lines):
1. `import { makeQuickdraw } from './3d-quickdraw.js'`; `3d-crowd-q1.js` instead of `3d-crowd.js`.
2. `let ... quickdraw = null` beside life/screen/beach.
3. In `frame()`, before `occlNow`: `quickdraw.frame(now, dt)`, then `quickdraw.camera()`: while the move plays it returns
   its perspective camera and the page switches `cam`/`mode` to it (`mode = 'qd'`, only from the page camera); when it
   returns null the page camera comes back (`dirKey = ''`).
4. After the final pass and the screen/ring overlays: `quickdraw.post(cam)` (the light pass and the beams/pools).
5. Before `makeCrowd`: `quickdraw = makeQuickdraw({...})`, passed to the crowd as `E.quickdraw`.
6. `setTimeout(() => quickdraw.warm(pageCam), 2500)` (its shader programs made before the first show).
7. `window.club3d.quickdraw` (tests).

`club/3d-crowd-q1.js` (+21/-8 lines):
1. After `SHOWS`: `if (E.quickdraw) SHOWS.quickdraw = E.quickdraw.attach({...the crowd's tools...})` (the old show stays
   as the fallback when the module isn't there).
2. `go()`: first line asks `E.quickdraw.redirect(w, p)`: during the event nobody is sent into the cleared floor.
3. `onChat(..., panelAdd, meta)` and `onModMessage(..., meta)`: `E.quickdraw.vote(...)` at the top; a line that is only
   votes gets no bubble (`queueLine` skipped). The DGG listener passes `{ ts: m.ts, bot: features has 'bot' }`, the
   Kick listener `{ ts: Date.now(), bot: badges has 'bot' }`.
4. `pose()`: `if (w.qdCut != null)` the cutout's cut (the loser in the snow pile, only the hat out); the wet-floor copies
   are off while the move plays (`!E.quickdraw?.moving`: they are a page-camera picture and read as ghosts in 3D).

## What was built (storyboard v4)

- **Start**: automatic when a PARDNER and a YEEHAW wearer are in the room, or the panel's Run (stand-ins in costume, as
  before). The event's camera owns the shot; the page's director keys (W/Esc/F/R/D/T) stop it, also during the move
  (the module listens while `mode === 'qd'`, where the crowd ignores keys).
- **Clear the floor**: an ellipse round the duel (stage centre (1185, 640), 340 x 150 px) is cleared: everyone in it, or
  heading into it, goes to spread-out edge points (220 sampled points outside 1.25x the ellipse, each walker picks the
  one farthest from points already taken, minus a bit for distance), hurrying (1.7x). `go()` redirects every later target
  into the zone; a walker outside it only gets edge points on its own side (the straight way doesn't cross the floor);
  at most four routes (A* searches) a step, so the start doesn't stall a frame. Jannies mop at the edges (a janny whose
  mop strokes wander in is sent back out). Once the lights are down the crowd stands and watches: anyone idle off the
  floor stays put, turned to the duel (their own wandering crossed the floor in the dark); a walker with no way out, or
  leaving the club across the floor, waits out of sight. Newcomers (arrived after the start) wait outside (`hold`) and
  come in, staggered, at the end. Other chatters' name tags dim to 22%; vote-only lines show no bubble.
- **Lights down, spotlights**: the room's 97 materials are unlit `MeshBasicMaterial` (baked look; its 56 model lights
  are hidden), so a SpotLight cannot light the room itself. The two real `THREE.SpotLight`s (11.5 m above each mark,
  0.9 m toward the viewer, 6 deg half angle, 4.9 deg at HIGH NOON, 6.6 deg in the move) live in an overlay scene: they
  light the floor-pool receiver (a Lambert disc, added onto the picture), and their position, direction and angle drive
  one full-screen **light pass** after the final pass: it rebuilds each pixel's world position from the room's depth and
  multiplies the finished picture by 0.24 outside the cones and 1 (+ up to 0.36 for the leader) inside. So the room,
  its neon, the bloom and the screen dim together and the cowboys in the cones stay lit. Beams: open cone meshes, added,
  brighter near the lamp, hidden where the room is in front (soft depth test). Fade 1.8 s, then the spots slam on with a
  short stutter (0.3 s apart). Nothing is changed in the room's own materials or the final pass, and the pass isn't
  drawn when idle, so the room is restored exactly.
- Cowboys walk (1.6x speed) to the fixed marks (P (1075, 640), Y (1295, 640) stage px), grow to 1.5x, face each other,
  and get PARDNER / YEEHAW plates in the board's colours under them (their own name tags hidden meanwhile). (The crowd's
  supporter check resets every size every 5 s; the module puts 1.5x back before each crowd step, so it never drifts.)
- The board and the edge points are made once at `warm()` (2.5 s after load), so their first paint (~100-150 ms in
  headless Edge for the 2x board with its glows) never lands in an event; the board stays in the page, invisible
  (`opacity .001`, `will-change`), between events.
- **Board**: `.qdb` = the storyboard's `.board` CSS at scale(2) (1400 x 208 px, top centre, screen-fixed in `#stage`):
  pink tube frame, cyan fins, script title, cyan PARDNER / pink YEEHAW tube with the white spark, outlined counts and
  percentages, voters line, gold timer chip, TEST VOTES tag. Flickers on (1.15 s) and buzzes. Titles: Showdown!, Last
  chance!, Counting the last votes…, Chat picked X, Coin flip.
- **Vote**: 30 s from the board coming on (`?qdvote=` only for quick tests), +5 s grace (LOCKED, still counting). Each
  message counts once by `src|nick|text|ts`; every PARDNER/YEEHAW counts (DGG emote tokens, also `PARDNER:wide`, and the
  upper-case names as text; Kick: the word in any case and Kick/7TV tokens of that name). `panelAdd` (make someone talk)
  and lines flagged bot don't count; mods count. Votes float up from the bottom into the board's ends (max one icon a
  voter a second, at most 60 on screen). The leader sways and twirls a spinning gun at the hand (DOM, page camera), the
  one behind jitters and sweats (💦 every 1.5 s); they swap on a flip; the leader's spot burns brighter.
- **HIGH NOON** (last 5 s): the director's framing pushes from zoom 2.0 to 2.6, the spots tighten, a tumbleweed sprite
  rolls across just behind them, the board shakes through 5-4-3-2-1, HIGH NOON text.
- **The move** (live 3D, `MOVE` in the module, 16.6 s from the lock): hand-in at the lock to a perspective camera 600 m
  out with a narrow lens that frames the page view exactly at the duel's chest height (framed height 10.93 m both),
  under a 0.32 s white flash; a dolly-zoom crash dive onto the medallion during the grace (shared by both outcomes: max
  difference 0); at 5.2 s the branch: whip to floor level over the loser's shoulder (DRAW!), whip to a low hero angle with
  a 17 deg Dutch tilt and a hard shake (BANG!), 270 deg orbit round the winner (fast 150 deg/s, bullet time ~28 deg/s,
  fast) while the loser spins down and lies flat (a floor-aligned plane with the loser's own cutout, not a sprite), whip
  up past the mirror ball (2.2 m from it, it crosses the picture), then a dolly-zoom out back to the page camera's wide shot
  (the director's crop is moved there while out of sight, and pinned for the last 1.2 s). Lights come back up from 13.5 s
  to 16.3 s (exactly 1 at the landing), neon "<Winner> wins!", the crowd floods back and cheers, newcomers walk in.
  The shots are laid out for a 1.9 m figure and scaled to the cowboys' real height (the club's cutouts stand ~0.54 m tall
  at 1.5x in the model's world). Keys: target, yaw, pitch, log distance, log framed height, roll; monotone cubic
  (Fritsch-Butland) per channel, so no overshoot; PARDNER's win is YEEHAW's mirrored (u flips, roll flips); the ball
  rise and the landing are in room coordinates.
- **Holiday** (1 Dec - 6 Jan by the page's date; `?qdholiday=1/0`): SPLAT!, a slow-motion volley of six snowballs,
  puffs, and a snow pile grows over the loser with only the hat out (cutout cut at 64%).
- **Beach**: no clearing, dimming or move: the beach cast as before, the board and the vote, then today's finish
  (DRAW!, BANG!/SPLAT!, the spin) with the vote's winner.
- **Test votes** (`?qdtest=1`, off by default): votes only (no chatters, no chat lines), ~1-7 a second rising to the
  end, a few voters spam 2-7; `?qdlean=p|y` leans them 68/32. The board shows TEST VOTES.
- Also `?qdmove=0` (no move: today's finish in the club).

## Checks (test server 18771, `CLUB_STATE=drafts/q1/state node club/server.mjs 18771`; headless Edge via edgeguard)

All runs with real DGG + Kick chat (`?everyone=1`), started from the panel path (`POST /ctl/cmd {cmd:'runEvent',
event:'quickdraw'}`), 1920x1080. **No page errors or warnings in any run** (`errors.json` in each run folder).

### Camera, per frame (`node drafts/q1/camcheck.mjs`, `drafts/q1/camcheck-final.json`)

The move sampled at 60 and 30 fps for both winners, with and without the BANG shake, cowboy height 0.81 m (measured
in the page at 1.5x). Largest values (time in s from the lock):

| run | turn deg/s | max turn change a frame (deg/s) | fov change deg/s | screen motion px/frame (mean of the duel's points) | its largest change a frame | isolated spikes |
|---|---|---|---|---|---|---|
| YEEHAW 60 fps | 194 @ 8.55 (orbit) | 18.3 @ 7.48 | 77 @ 15.07 (landing zoom) | 56.9 @ 7.6 (whip to BANG) | 45.2 @ 7.62 | none |
| YEEHAW 60 + shake | 195 | 38.3 @ 8.08 | 77 | 56.9 | 45.2 | none |
| YEEHAW 30 fps | 194 | 32.6 @ 7.97 | 77 | 102.4 @ 7.6 | 77.9 @ 7.63 | none |
| YEEHAW 30 + shake | 194 | 42.9 @ 8.13 | 77 | 102.4 | 77.9 | none |
| PARDNER 60 fps | 195 @ 12.3 (orbit end) | 18.3 | 77 | 56.9 | 45.2 | none |
| PARDNER 60 + shake | 195 | 36.6 @ 8.05 | 77 | 56.9 | 45.2 | none |
| PARDNER 30 fps | 194 | 32.6 | 77 | 102.4 | 77.9 | none |
| PARDNER 30 + shake | 194 | 38.2 @ 8.37 | 77 | 102.4 | 77.9 | none |

- A "spike" = a frame's screen motion over 8 px and more than twice both neighbours: none in any run (the shake added
  three small ones in an earlier version, gone after it was scaled to the cowboys' size).
- Position speed peaks at 848 m/s at 16.2 s: the dolly-out from ~10 m to 600 m in log distance (the picture barely
  changes there: the framed height is held); its largest change a frame (65 m/s at 60 fps, the last frame, 600 m out) is
  0.1 of the distance a second. The interpolation is C1 (no speed steps); acceleration steps at keys only.
- Hand-in and landing: the move's ends frame exactly the page camera's framed height (10.931 m at the HIGH NOON shot,
  22.737 m at the wide shot), 600 m out (fov 1.04 / 2.17 deg). Shared opening: the same for both winners (max
  difference 0). Mirror ball: passed at 2.21 m (14.8 s), in the picture 0.82 s (YEEHAW) / 0.55 s (PARDNER). Lowest
  camera point 0.22 m (floor 0.04 m).
- `drafts/q1/camseries.mjs Y` prints the turn rate and speed/distance every 0.1 s: fast whips at 5.3-6.2 (DRAW), 7.5-7.9
  (BANG), 8.4-8.7 and 12.1-12.6 (orbit's fast thirds), bullet time 9.3-11.3 at ~20 deg/s, the ball whip 12.7-13.6, the
  landing 14.8-16.6 easing to 0.
- The vote counter: `node drafts/q1/votecheck.mjs` (11 cases: emote tokens, `:wide`, several in one line, Kick words in
  any case, Kick/7TV tokens, mixed lines, lookalikes like "yeehawww"): all pass.

### Events (videos in `drafts/q1/`)

Recorded at 1920x1080 from the panel's Run, 62 s each (1.5 s before the run to ~5 s after the end), with 960x540 phone
copies (`*-960.mp4`) and contact sheets (`*-sheet.png`, a frame every 2.5 s):

| video | votes (P / Y), voters | result | room after vs before |
|---|---|---|---|
| `drafts/q1/q1-test-yeehaw.mp4` (`?qdtest=1&qdlean=y&qdholiday=0`) | 114 / 226, 129 | Chat picked YEEHAW | same |
| `drafts/q1/q1-test-pardner.mp4` (`?qdtest=1&qdlean=p&qdholiday=0`) | 206 / 115, 129 | Chat picked PARDNER | same |
| `drafts/q1/q1-real-chat.mp4` (real chat only, `?qdholiday=0`) | 0 / 0, 0 | Coin flip (PARDNER) | same |
| `drafts/q1/q1-holiday.mp4` (real chat only, holiday by today's date) | 0 / 0, 0 | Coin flip (YEEHAW): SPLAT!, snowballs, PARDNER in the snow pile | same |

"Same" = taken at once when the event ended, compared with before the run (`t-rec.mjs`): page camera drawing, mode
page, look unchanged (off), light level 1 and spots 0 (pass not drawn), director crop (960, 540, 1.25) and the
orthographic view offset (192, 108, 1536, 864) exactly as before, labels not dimmed, no walker held, sent to an edge,
hidden, posed, enlarged or cut, no prop visible, board hidden; only the "wins!" text still fading (removed 2.6 s later).
The floor was empty at the lock in all four (0 non-cast walkers in the zone); 15-47 newcomers waited outside and came
in at the end. Real chat cast stand-ins (fillRole) because nobody wore PARDNER/YEEHAW; nobody in DGG/Kick typed a vote
during these runs, so the real-chat runs end on the coin flip, as the brief expected.

Other checks:
- Interruptions (`drafts/q1/interrupt.log`): the T key during the move (9.1 s) and the panel's Restart during the vote
  both end it with everything back (page camera, light 1, nobody held or at an edge, no props, labels normal).
- Beach (`drafts/q1/beach/`): the panel's beach trip, then Run: the cast on the sand, the board and the vote, then
  today's finish; no dimming or move; back to the club after; no errors.
- 1.5x holds for the whole event (`t-big.mjs`: bigTo 1.5 sampled from the dim to the landing).
- Long frames (`t-long.mjs`, px 2, 30 fps cap): after the fixes, one frame of 55 ms (5 s into the vote) in a whole event;
  before them 92-153 ms at the start (A* for everyone at once, the board's first paint).

### Performance (headless Edge, 1920x1080 window, real chat 38-72 chatters, `?qdvote=10`, holiday by date; frame time =
interval between the page's finished frames; `drafts/q1/perf-final.log`)

No Blender or other agent's GPU job was running (WORKING-ON.md: only the owner's 18778 test server; nvidia-smi: no
blender.exe), but the GPU showed 11-20% use from other desktop apps before each leg.

| leg | settled room (idle) mean / p95 / max ms | vote (lights down) | the move | frames > 50 ms in the move |
|---|---|---|---|---|
| px 2, 30 fps cap | 33.3 / 35.1 / 50.9 | 33.3 / 36.8 / 52.0 | 33.3 / 35.5 / 42.9 (30 fps) | 0 |
| px 2, uncapped | 4.1 / 5.5 / 11.9 (242 fps) | 5.6 / 10.3 / 19.2 (180 fps) | 3.6 / 5.5 / 15.0 (279 fps) | 0 |
| px 1, 30 fps cap | 33.3 / 35.4 / 36.8 | 33.3 / 36.0 / 48.3 | 33.3 / 35.7 / 42.3 (30 fps) | 0 |
| px 1, uncapped | 4.4 / 6.7 / 49.9 (228 fps) | 4.3 / 6.0 / 12.5 (235 fps) | 3.8 / 5.7 / 25.3 (266 fps) | 0 |

The rest of the event ("other": clearing, dimming, the end) had one long frame in two legs: 173.5 ms (px 1 capped) and
91.6 ms (px 1 uncapped); not pinned down (the `t-long` run after the fixes had none). The move is cheaper than the
settled room (the near camera sees fewer chatters, names and bubbles). Headless Edge is not OBS: an OBS check with the
owner's load is still to do (owner rule "test like the stream").

## Open, unverified or for the owner

- **Each page counts on its own** (no server change, as the brief says): two pages (OBS and a hosted club) count the
  same chat but can differ by a vote or two (connect times), and a coin flip draws its own winner on each page. The
  storyboard's note "the server keeps the count" would need a server change (not done).
- Kick lines reach the page with no id or time (the server's SSE sends nick, text, colour, badges), so their dedupe key
  uses the page's receive time; DGG's `msg.ts` is also the page's receive time. A replayed line would count again (none
  is replayed today). Passing Kick's message id through the server would fix it (a server change).
- DGG plain-text `yeehaw` in lower case doesn't count (only the emote and its upper-case name); Kick counts any case.
- Bots: only DGG's `bot` feature and a Kick `bot` badge are left out (the page knows no other bot list).
- The room's life (mascots, the frog, traffic) isn't cleared from the floor; a mascot can wander through a shot.
- Outlines: the final pass's outline strength depends on the camera's distance, so the hand-in and the landing (600 m
  out) lose the pixel outlines for a moment; the white flash and the neon "wins!" cover it. Not changed (final pass
  untouched on purpose).
- The look director keeps running; its SVG filter applies over the dimmed picture (the dim carries through).
- The twirling gun is the 🔫 emoji (on Windows a water pistol) in DOM, shown with the page camera only.
- Only the 2D club's Quickdraw (`club/index.html`, `beach.js`) is unchanged, as briefed.
- Not checked in OBS (portable QA OBS) and not by the independent Opus reviewer yet.
- `?qdmove=0` (today's finish in the club) was written but not run.

## Fix round 1 (11 Dec 2026, after the independent Opus review of the four videos: FIX)

Each point checked against the code first; all ten were right. What changed (all in `club/3d-quickdraw.js` unless
said; the copies' hooks are unchanged):

1. **DRAW! shot.** The camera was 0.4 m behind a loser card that is 2.5 m wide: a huge foreground blob, and the winter
   YEEHAW's own snowball animation flicked through it. Rebuilt: a long lens (15 deg, then 14.5) 5.0 m behind the loser, to
   the side and twice the cowboys' height up, so only the loser's head and hat show, steady, at the bottom left (centre at
   ndc -0.74..-0.71, top 28-34% up from the bottom across the whole beat; mirrored to the right for a PARDNER win, so the
   whip to BANG doesn't cross the duel line). The winner is centred at ~25% of the height.
2. **Snow pile.** It stood at the mark's feet, round, and as bright as the spot. Now: a drift on the sprite's own base, as
   wide as the figure (at most 1.2x its height, not the emote's wide box), turned to the camera every frame, its top at
   70% of the cowboy's height with the cut at 66%, so the hat comes out of its top. Darker, bluish shading (max 0.5
   linear, was 1.0). The loser's cone gets no leader boost once the winner is decided (was 0.2). The loser's plate is
   hidden once down or buried.
3. **Mushy close-ups.** The smooth filter (`3d-emotes.js`) is kept. The shots are framed from the cutouts' real size:
   BANG at 42% of the picture's height, the orbit at 40% (checked: the winner's card never over 41.2% in any frame).
4. **Orbit.** It now aims at the winner's visible centre (its real feet from the page, half its height up) instead of the
   fixed mark, and sweeps the other way: its slow third passes behind the winner, opposite the loser, 1.55 m up, so the
   loser's fall or burial shows above and beyond the winner's head. Checked per frame: the winner's centre is inside 80% of
   the picture in 100% of frames from BANG to the orbit's end, the loser is in the picture in 100% of the slow third and
   above the winner's head in 87% of it. Edge chatters the camera passes within 2.2 m of are hidden while it is that close
   (they are in the dark outside the cones) and come back at 2.6 m.
5. **Clutter.** From the lock to the landing every name box and every bubble but the two duelists' is hidden (`#labels.
   qd-move`, `.bub.qd-off` by opacity; chat still counts and queues); at HIGH NOON a bubble that would cross the HIGH NOON
   band (y 836-960) is hidden.
6. **TEST VOTES** sits inside the board now (bottom left, beside the PARDNER circle).
7. **Board icons.** Each circle shows a still of the duelist's own cutout, cropped square round the middle of its drawn
   pixels (made when the lights go down); the emote itself stays as the fallback (beach, still loading).
8. **Vote framing**: zoom 3.0 for the vote and 3.4 at HIGH NOON (was 2.0 / 2.6): the duelists about twice as big. In a tie,
   0/0 included, both sway gently and every 3-5 s one glances out at the crowd and back, sometimes with a float
   (👀 🤠 😤 🫡); the leader/sweat poses are as before when someone leads.
9. **"Hitch" after the cut.** Measured first (`drafts/q1/t-lock.mjs`: frame intervals and three.js program count from
   before the lock to 1.5 s after): the page kept a steady 30-36 ms and compiled no program at the cut (127 before and
   after). The frozen frames were the move itself: it started from rest 600 m out with a 1-degree lens, so for ~0.3 s the
   picture barely changed (the screencast then sends no new frames). Fix: the dive starts at speed under the white flash
   (the hand-in key is no longer a stop key). Also `warm()` now compiles the scene and the overlay with the move's
   perspective camera and draws both once into a 64x36 target, as asked (no compile was seen there, so this is a guard).
10. **"<Winner> wins!"** has a dark radial backing (rgba(14, 4, 30, .82) in the middle), readable over the lit room.

Also: DRAW!, BANG! and SPLAT! moved up to y 300 (they covered the winner's face), and the board goes out at the DRAW
(6.3 s) instead of 7.3 s. The BANG shake is slower (about 7 Hz, was 13 Hz): at 30 fps the faster one aliased into
single-frame spikes once the shots were scaled to the cowboys' real size.

**Note: the winter YEEHAW.** In December DGG serves the winter YEEHAW emote, which throws snowballs in its own animation,
so the bullet version (`?qdholiday=0`) also shows snowballs coming from YEEHAW. Nothing to fix.
Also the duelists' plates are capped at 1.1x (were 1.6x at the closer framing they were bigger than the duelists), and
the board icons are read from a copy of the cutout made for reading (reading the cutout's own canvas twice made Chrome
log a readback warning in the second event of a page).

### Fix round 1 checks

- **Camera per frame** (`drafts/q1/camcheck-final.json`, cowboy height 0.81 m, card widths 2.54 / 1.2 m): no isolated
  spikes in any of the eight runs (both winners, 60/30 fps, with/without the shake). Largest: turn 182 deg/s (YEEHAW,
  8.55 s, the orbit's fast third) / 212 deg/s (PARDNER, 13.2 s, the whip past the ball); turn-rate change a frame 15.3
  (60 fps) / 32.3 (30 fps) deg/s, with the shake 18.3 / 31.0; screen motion 30.6 px/frame (YEEHAW, 60 fps) and 52.3
  (PARDNER, 60 fps, the ball whip), 51 / 99 at 30 fps; fov change at most 82 deg/s (the whip from DRAW's 14.5 deg to
  BANG's 40). Hand-in and landing: framed heights 10.931 / 22.737 m, equal to the page camera's. Shared opening: max
  difference 0. Lowest camera point 0.20 m. The hand-in is no longer a stop key, so the move starts at speed at t = 0
  (under the white flash): a deliberate step from the still page camera.
- **Framing** (same check): winner's card at most 41.2% of the picture's height from BANG to the end of the orbit, its
  centre inside 80% of the picture in 100% of those frames; loser in the picture in 100% of the slow third, above the
  winner's head in 87% of it; DRAW!: the loser's middle at ndc -0.74..-0.71 (mirrored +0.71..+0.74), its top 28-34% up
  from the bottom.
- **Lock** (`drafts/q1/lock-r1.log`): frame intervals 26-42 ms from 0.5 s before to 1.5 s after the cut at the 30 fps cap,
  three.js programs 127 throughout (no compile at the cut).
- **Long frames** (`drafts/q1/long-r1.log`, px 2, 30 fps cap, a whole event): over 45 ms: 137 ms in the idle room before
  the run (1.3 s into the measurement, not the event), 46-47 ms at the clearing and the dimming, 60 ms as the vote
  starts, 60 ms in the orbit (9.4 s), 63 / 46 ms 2.5 s after the landing (the crowd flooding back). The floor was empty
  at the lock.
- **Interruptions** (`drafts/q1/interrupt.log`): T during the move and the panel's Restart during the vote both restore
  everything (page camera (960, 540, 1.25), light 1, nobody held, at an edge, hidden or enlarged, no props, labels
  normal); no errors or warnings.
- Vote counter: 11/11 pass.

### Fix round 1 videos (re-recorded, same names; 960 copies and sheets remade)

| video | votes P / Y (voters) | result | floor at the lock | room after vs before |
|---|---|---|---|---|
| `drafts/q1/q1-test-yeehaw.mp4` | 73 / 251 (125) | YEEHAW | empty | same |
| `drafts/q1/q1-test-pardner.mp4` | 244 / 112 (133) | PARDNER | empty | same |
| `drafts/q1/q1-real-chat.mp4` | 0 / 0 | coin flip, YEEHAW | empty | same, then the Dear Leader arrival (queued by real chat) took the camera 0.1 s later |
| `drafts/q1/q1-holiday.mp4` | 0 / 0 | coin flip, YEEHAW: snowballs, PARDNER in the drift | empty | same |

No page errors or warnings in any run. Open from the first round stays open (each page counts on its own, Kick lines
have no id, OBS check, `?qdmove=0` not run).

## Fix round 2 (11 Dec 2026, after the re-check: 8 of 10 fixed; two left and one minor)

1. **DRAW! on a PARDNER win.** Right: the shot framed the loser's card middle, and the winter YEEHAW's face sits right of
   its box's middle, so the mirrored shot left him off the right edge; his own animation also threw snowballs through
   the long lens. Now:
   - during the 5 s grace each duelist's cutout is sampled every 150 ms and the frame with the narrowest drawn pixels is
     kept as a still (that is the frame without a thrown snowball);
   - the DRAW! camera is solved on the loser's visible pixels: the visible middle across the card (mirroring included)
     and the visible top, so that point lands at ndc (-0.76, -0.34) for a YEEHAW win and (+0.76, -0.34) for a PARDNER
     win: head and hat in the bottom corner. Sideways offset and height are found by bisection (4 rounds);
   - the loser is held on that still from the branch (5.2 s) to the BANG (7.95 s), then gets his animated cutout back.
   Camera check (YEEHAW face at 0.66 of its card, top 12% down, as a worst case): the visible top stays at ndc x
   -0.76..-0.73 (mirrored +0.73..+0.76) and 31-33% up from the bottom through the whole beat.
2. **Snow pile.** Right: the cut sprite is a billboard at the card's base, the drift a 3D lump, so at high and side
   angles the hat came apart from the drift. Now the hat is its own cutout: the top 42% of the loser's visible pixels in
   the still, a sprite standing in the drift's top centre (its lower fifth inside the drift), placed every frame on the
   pile's top, so it turns with the pile from every angle. Once the drift has grown (97%) the rest of the loser is
   hidden. Checked in the orbit and in the rise (`drafts/q1/r2a/`): the hat sits on the drift's top in every frame.
3. **Muzzle flash.** Two causes: it was small (0.3 m), and it was drawn in the room's picture with no depth, so the light
   pass read the dark wall behind it and dimmed it to a quarter. Now it is a star of rays round a hot core (128 px
   texture), 0.95x the cowboy's height across, 0.34 s with a one-frame strobe, drawn in the overlay scene after the light
   pass (compiled at warm-up), and the winner's spot pops (boost 2.2 falling to 1 over 0.25 s) with the shot.

Also in round 2 (found while re-running perf, which the previous round skipped): the perf legs showed one 250-270 ms
frame per event in the "other" bucket. Located with `drafts/q1/t-land.mjs` (per frame: interval, the room's renders,
the crowd step, the overlay, this module): the GPU work and the scripts stayed under 10 ms; the stall was the browser's
first paint of the 150 px neon "<Winner> wins!" (gone when the text was left out), plus 70-150 ms frames when ~90 name
boxes were restyled at once (lights down, names back). Fixes:
- the six screen texts (HIGH NOON, DRAW!, BANG!, SPLAT!, Pardner wins!, Yeehaw wins!) are made once at warm-up and stay
  in the page at opacity 0.001 as their own layers; an event shows them by animation and cancels it to put them away;
- the names are dimmed and hidden through their layer's opacity (`#labels` 0.22 / 0), not each box's style;
- the names come back 2 s after the landing (after the "wins!" flash has peaked), not at the landing frame;
- a walker leaving the cleared floor never takes an edge point whose straight way passes within 95 px of a mark (one
  had crossed a spotlight in the last check).
After them the long-frame check found nothing over 58 ms in a whole event (`drafts/q1/long-r2c.log`, before the exit
change).

### Fix round 2 checks

- **Camera per frame** (`drafts/q1/camcheck-final.json`, YEEHAW's visible middle at 0.66 of its card, top 12% down):
  no isolated spikes in the eight runs; largest turn 182 deg/s (YEEHAW) / 212 deg/s (PARDNER, the ball whip); turn-rate
  change a frame 15.3 (60 fps) / 32.3 (30 fps), with the shake 18.3 / 31.0; screen motion 30.5 / 52.3 px a frame at
  60 fps (51.1 / 99.3 at 30 fps); fov change at most 82 deg/s; winner at most 41.2% of the height; loser in the slow
  third 100% (above the winner's head 87%); DRAW!: the loser's visible top at ndc x -0.76..-0.73 (YEEHAW win) and
  +0.73..+0.76 (PARDNER win), 31-33% up from the bottom; hand-in / landing framed heights 10.931 / 22.737 m = the page's;
  shared opening identical; lowest camera point 0.20 m.
- **Performance** (headless Edge, real chat 43-90 chatters, `?qdvote=10`, holiday by date; no Blender or other agent's GPU
  job; desktop GPU use 0-29% before the legs; `drafts/q1/perf-final.log`):

| leg | settled room mean / p95 / max ms | vote | the move | other (clearing, dimming, end) max |
|---|---|---|---|---|
| px 2, 30 cap | 33.3 / 34.9 / 36.3 | 33.3 / 35.2 / 51.2 | 33.3 / 36.2 / 51.3 (30 fps) | 46.7 |
| px 2, uncapped | 3.5 / 4.9 / 13.3 (284 fps) | 3.0 / 4.6 / 11.2 (329 fps) | 2.8 / 4.1 / 13.8 (362 fps) | 17.7 |
| px 1, 30 cap | 33.3 / 34.6 / 35.6 | 33.4 / 41.6 / 71.1 | 33.3 / 38.0 / 51.9 (30 fps) | 55.2 |
| px 1, uncapped | 4.5 / 5.4 / 13.1 (223 fps) | 3.7 / 5.4 / 12.0 (274 fps) | 2.7 / 3.6 / 51.6 (369 fps) | 21.0 |

  The 250-270 ms frames of the "other" bucket are gone (worst now 55 ms); at most one frame over 50 ms in the move per leg.
- **Long frames** (`t-long`, px 2, 30 cap, whole events): two runs with nothing over 58 ms (`long-r2-1`, `long-r2-2`); one
  earlier run (`long-r2.log`) had a single 605 ms frame 3.9 s into the dive (nothing of this module runs then; not seen in
  the two repeats or the four perf legs: a one-off, cause not found) and 64 ms when the names came back.
- **Interruptions** (`interrupt.log`): T in the move and Restart in the vote restore the room (after the T a DJ sheep
  welcome queued by chat started; its camera, not ours); no errors.
- **Videos** (re-recorded, same names, 960 copies and sheets):

| video | votes P / Y (voters) | result | room after vs before |
|---|---|---|---|
| `drafts/q1/q1-test-yeehaw.mp4` | 124 / 225 (124) | YEEHAW | same |
| `drafts/q1/q1-test-pardner.mp4` | 254 / 99 (126) | PARDNER: YEEHAW's head and hat steady bottom right at DRAW! | same, then a Dear Leader arrival (from chat) took the camera |
| `drafts/q1/q1-real-chat.mp4` | 0 / 0 | coin flip, YEEHAW | same |
| `drafts/q1/q1-holiday.mp4` | 0 / 0 | coin flip, YEEHAW: PARDNER's hat on top of the drift | same, then a Dear Leader arrival took the camera |

No page errors or warnings in any run. Still open: each page counts on its own; Kick lines have no id; no OBS check;
`?qdmove=0` not run.
