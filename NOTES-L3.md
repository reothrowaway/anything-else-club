# L3 · Three chat reactions (QA copies only)

10-11 Dec 2026 · Claude Opus 5.5 subagent (Codex at 90% weekly usage) · brief `briefs/OPUS-L3-chat-reactions.md`

Owner, 10 Dec 2026: "Yes, add them" to the L1 life pass's three page-only picks. Built in two new copies; nothing
else in `club/` was touched, nothing committed, pushed or deployed.

- `club/index-l3.html` = `club/index.html` + L3, loads `/club/beach-l3.js` instead of `/club/beach.js`
- `club/beach-l3.js` = `club/beach.js` + L3
- Test page: `/club/index-l3.html?everyone=1`

## What changed where

### 1 · Named in chat walks over (`?namecall=0` off)

`index-l3.html`, section "chat reactions (L3)" (before "chat (both crowds)"):
- `l3OnChat(w, text, tokens)` is called from `onChat` after `queueLine`. `l3Named()` splits the line into words
  (Kick `[emote:..]` tags removed first), skips words under 3 or over 25 letters, the speaker's own name, everyday
  words (`L3_COMMON`, about 300 words incl. chat, mods, based, dgg, destiny, mouton) and any DGG or 7TV emote name, then
  looks the word up in `walkers` as `d:` and `k:` (the speaker's own chat first). Mods' lines (`onModMessage`) never
  walk over.
- `nameCall(s, o)`: skips speakers or named chatters in a show (`script`), the door queue (`queued`), the camera's
  follow, the ending's couple, leaving, held for an arrival, a dancer speaker, a named dancer or anyone on the dance
  floor, pairs more than 900 stage px apart (L3_FAR, about 25 s of walking), a pair seen in the last 2 min
  (`L3_PAIR_MS`), and more than 4 at once (`L3_MAX`). Then:
  - named chatter already in a talk group with room: the speaker joins that group (`joinGroup`);
  - named janny: a listener group on the janny, exactly as a lone talker goes to one (`g.jan`);
  - anyone else: a two-person group anchored on them (`g.anchor`): they stop where they are (seated ones stay seated,
    a stool they were walking to is given back) and `l3Held` keeps them there while the speaker is with them.
  - The speaker takes the slot on their own side, then the other side, then back/front (`l3Slots`; the side whose
    spot nobody else is heading for first, because `go()`'s `roomFrom` nudge put a speaker straight in front of the
    named one in a crowd). Talk lasts 20-40 s (`s.l3Stay`), up to 8 s more while the speaker still has lines.
- Group code changes: `groupCenter` follows `g.anchor`; `joinGroup(w, g, order)` takes a slot order; `hangOut` doesn't
  join anchor groups (a pair stays two); the "alone, go tell a janny" and "lonely" rules skip anchor groups; audience
  is 1 for anchor groups; `stepGroups` ends the pair when the named one moves on (`l3Stays`: leaving, cast, beach,
  new dancing emote, moved > 40 px) and turns the named one (or janny) to face the speaker (`l3Face`).
- `retire()` leaves the two of a running walk-over alone (the named one is often a quiet chatter; in a full room they
  were retired mid-talk). The tick holds `l3Held` walkers (not when a show, the queue or the exit took them).
- Beach: `beach-l3.js`, section "chat reactions at the beach (L3)": `l3NameCall(s, o)` (via `Beach.l3.nameCall`), only
  when landed (`B.mode === 'beach'`), both on their spot (`there`, `atMark`), not in a show, not the couple, not the
  boombox marks. `l3Beside()` finds a free point 58 px beside the named one: dry sand beside a dry chatter, water
  beside a wader; not on the fire ring, tower, a prop, a party or dance mark, or another chatter. The speaker gets a
  `talk-N` spot there (`setOff`), the named one's spot rotation and wading wander are paused; on arrival both face
  each other for 15-30 s; then the speaker `pickSpot`s back into the normal rotation and the named one's timers restart
  (`l3EndTalk`). `stepWalkers` skips walkers in a call (`b.l3`, `b.until === Infinity`).

### 2 · Janny on call (`?jancall=0` off)

- `L3_JAN_RE`: `janny`, `jannies`, `mods` or `cpMOP` as whole words, any case (DGG's own penguin emote is `MOPPING`;
  per the brief it is not a trigger). Mods' own lines never call. Cooldown 2 min per caller, 20 s overall.
- Club, `callJanny(c)`: the two nearest free jannies (not in a show, not listening to someone, not already on call) are
  tried; `l3PatchBy` picks a patch of club floor 0.7-1.25 person heights from the caller (never the dance floor; at
  most three route searches). `j.l3Call` then makes `janTarget()` return patches round the caller, so the janny's own
  mop strokes run there. `stepL3()` (only while a janny is on call) starts the 10-15 s when it reaches the caller and
  `l3Salute()` floats "o7" over up to 6 chatters near the caller (caller first) and "🧹 on call" over the janny.
- Beach, `l3CallJanny(c)`: the nearest raking janny on the sand comes to a dry point beside the caller (`rake-call-N`
  spot, its normal rake pose), rakes there, then moves to the caller's other side halfway through, 10-15 s in all,
  then back to `rakeSpot`. Same o7 / "on call" floats (`C.floatAt`, now exported on `window.__club`).
  `wantedJannies()` keeps a janny on call on the beach until the call is over (it had been swapped off mid-call).

### 3 · Beach ball over the crowd (`?beachball=0` off)

`beach-l3.js`: `l3BallStart` on the existing combo detector (`club-moment` kind `combo`, the 4-same-emote-in-10-s
`cheer()`) or a message burst (16+ lines in 5 s, counted in `l3OnChat`, all lines incl. mods' and `!` lines). Only at
the landed beach, not during a show (running or queued), the party, limbo, the trip down or up, or the ending; 2-4 min
between rounds; needs 3+ chatters in the crowd box.
- Crowd box: the brief's x 900-1450, y 330-550 at the rest (landing) view, bottom taken to 630 so the front half of the
  bonfire ring counts too (stage x 912-1352, y 2064-2304); dry, on their spot, no towel liers, no jannies.
- A second ball and shadow (the volleyball's sprite, `props.ball` / `ball-shadow`, own elements; the court's ball is
  untouched) is batted head to head: from the hitter's head height, a 70-120 px arc, 0.9-1.35 s, to another crowd
  member 70-320 px away; each hitter hops (`l3Hop`: `cheerUntil` plus a hop on top of their own pose) and turns to the
  next. After 15-25 s a long hit (1.7-2.1 s, 170-230 px arc) into the surf: a ripple ring where it lands and the ball
  fades. A show starting mid-round sends it to the surf at the next hit; leaving the beach hides it at once.
- Per frame: nothing when no round runs; during a round one transform for ball and shadow; the crowd is looked up only
  at each hit.

### Test hooks (nothing on the page uses them)
`L3.state()`, `L3.log`, `L3.callJanny(nick)`, `L3.nameCall(a, b)`, `L3.named(nick, text)`; `Beach.l3.state()`,
`Beach.l3.ball()` (a round now, cooldown ignored).

## What was seen (real chat only, ?everyone=1, own server 18775, headless Edge via edgeguard)

Driver `drafts/l3/watch.mjs` (club minutes, then a real trip down with `Beach.onCmd({cmd:'beach'})`, then the beach);
logs `drafts/l3/run1.out` .. `run3.out`, `off-*.out`; all frames in `drafts/l3/run1..3/`. The yellow rings and labels
in the `-crop` stills are drawn by the test harness for the still only (removed right after), not by the page.

- **Named in chat, club**: comes up all the time in a busy DGG chat: 15 in 6 min (run1), 17 in 8 min (run2), 21 in 5 min
  (run3). With the final code (run3): walks of 1-28 s, talks 15-45 s ("talked out" is the usual end). Named jannies
  (MrMouton, Bing, Titan, Spiero) stop and listen. Stills `1-club-namecall-*.png`: side by side, facing each other.
- **Named in chat, beach**: 15 in 7 min (run1), 7 in 8.5 min (run2), 7 in 4 min (run3); walks 2-8 s, talks 18-26 s.
  Stills `3-beach-namecall-*.png`.
- **Janny on call**: **did not come up naturally** in about 30 min of club and beach watching: the harness counted every
  DGG line matching the trigger words in the three switch-off runs (about 12 min, ~1,100 lines): none. So it was
  **forced through the test hook on a real present chatter, once per room in each of the three watch runs** (six in
  all, each near the end of that room's watch when none had come): club run1 demosth3n3s (that caller was retired by
  the full room a few seconds later, so run2/run3 picked a caller who had chatted in the last 30 s), run2 Rayvalhan,
  run3 noangels (janny Joshthemex mopped beside them, o7s); beach run1 Factology, run2 Kyle (janny nickstarman raked
  beside them, o7s and "on call"; it was then swapped off the beach mid-call, fixed in `wantedJannies`), run3
  MeowgicalCat.
  Stills `2-club-jancall-*-FORCED-*.png`, `4-beach-jancall-FORCED-raking-o7.png`.
- **Beach ball**: came up by itself every time (never forced): combos (Cucked, OMEGALUL, OhNo, YesHoney) and bursts;
  15-22 hits per round, ending in the surf. Stills `5-beach-ball-*.png` (the ball over the bonfire crowd).
- Page errors and warnings (exceptions, console error/warning, log entries): **none** in run1-3 (defaults) and in the
  three runs with `?namecall=0`, `?jancall=0`, `?beachball=0` (each: club, trip down, beach). With a switch off its
  feature never ran (state shows it off; no walk-overs / no ball).

## Frame cost A/B

`drafts/l3/perf.mjs` (logs `perf1.out` .. `perf3.out`): headless Edge per leg, `?everyone=1&director=0&fps=N`, 75 s
fill, 25 s settled club, a real trip down, 75 s, 25 s settled beach; uncapped = `?fps=0` + Edge without frame limit or
vsync. Frame times are the browser's rAF intervals (as `tools/club-perf.mjs`; headless Edge ticks about 100 Hz here, so
at the 30/60 caps the page draws on a subset of them). 86-90 walkers in every segment. Before each segment the script
waits for 20 s without `blender.exe` and samples it every 2 s during the segment: another session's L4 Blender job
(WORKING-ON.md, local GPU) was rendering on and off. **Segments with Blender running are marked "not counting".** The
whole first pass (`perf1.out`, 30 fps, both pages) had Blender running and is left out.

| fps | room | page | rAF/s | p50 | p95 | p99 | worst | >50 ms | |
|---|---|---|---|---|---|---|---|---|---|
| 30 | club | index-l3 | 54.7 | 16.6 | 33.5 | 50.0 | 58.4 | 9 | first leg, see below |
| 30 | club | index | 94.8 | 8.4 | 18.6 | 20.1 | 671 | 2 | |
| 30 | club | index-l3 | 84.5 | 9.7 | 19.6 | 20.5 | 47.9 | 0 | not counting (Blender) |
| 30 | club | index | 93.5 | 9.7 | 19.3 | 20.0 | 67.0 | 1 | |
| 30 | club | index | 98.9 | 9.6 | 18.6 | 19.6 | 28.1 | 0 | (order reversed) |
| 30 | club | index-l3 | 91.6 | 9.7 | 19.4 | 19.9 | 21.7 | 0 | (order reversed) |
| 30 | beach | index-l3 | 117.3 | 8.3 | 8.5 | 16.7 | 16.9 | 0 | |
| 30 | beach | index | 103.7 | 9.6 | 10.2 | 10.6 | 19.8 | 0 | |
| 30 | beach | index-l3 | 102.9 | 9.7 | 10.2 | 10.8 | 89.1 | 1 | |
| 30 | beach | index | 103.5 | 9.6 | 10.2 | 10.6 | 20.0 | 0 | |
| 30 | beach | index | 103.5 | 9.7 | 10.2 | 10.6 | 20.0 | 0 | (order reversed) |
| 30 | beach | index-l3 | 102.9 | 9.6 | 10.2 | 18.6 | 20.1 | 0 | (order reversed) |
| 60 | club | index-l3 | 102.8 | 9.6 | 10.2 | 10.6 | 104.8 | 1 | |
| 60 | club | index | 103.4 | 9.6 | 10.2 | 10.7 | 28.9 | 0 | not counting (Blender) |
| 60 | beach | index-l3 | 104.0 | 9.6 | 10.2 | 10.5 | 20.0 | 0 | |
| 60 | beach | index | 103.9 | 9.6 | 10.2 | 10.4 | 15.9 | 0 | |
| uncapped | club | index-l3 | 140.0 | 5.5 | 13.9 | 17.8 | 24.8 | 0 | |
| uncapped | club | index | 136.2 | 5.6 | 14.4 | 16.5 | 32.2 | 0 | |
| uncapped | beach | index-l3 | 198.8 | 4.7 | 7.5 | 10.0 | 15.0 | 0 | |
| uncapped | beach | index | 178.5 | 5.2 | 8.5 | 10.7 | 17.7 | 0 | not counting (Blender) |

Reading: no measurable cost. The one bad segment (the very first, index-l3 club at 30: p95 33.5, 9 frames over 50 ms)
did not come back in two re-runs of the same leg (p95 19.4-19.6, 0 over 50 ms, one with the pages in reverse order);
no Blender was seen in it, but the L4 job and the M42 job's headless Edge were both active in that hour, so treat it as
load from outside. Single worst frames (67-671 ms) show on both pages. No page errors in any leg. During these
segments 1-2 walk-overs were running; no beach-ball round happened to run in a measured segment (a round costs one
transform for the ball and one for its shadow per frame, and a crowd lookup per hit, about once a second).

## Open
- The janny call depends on chat saying janny/jannies/mods/cpMOP; in these sessions nobody did. If the owner wants it to
  show more often, `MOPPING` (DGG's penguin) could be added as a trigger.
- The named one's spot at the beach can be behind the bonfire stumps; a speaker standing beside them is fine, but the
  named one may be partly hidden (as any bonfire sitter).
- A ball round can start right as the landing limbo starts (seen once): it then ends after one hit. Queued shows now
  block a start; a show that starts within the first hit still ends the round early (as intended).
- `index-l3.html` is a copy of the 10 Dec `index.html` (with the armband ring and gold WEOW); if `index.html` changes
  before promotion, merge the L3 hunks (see the diff) rather than copying the file over.
- Diff size: `club/index-l3.html` +254 / -13 lines vs `club/index.html` (3585 -> 3826 lines); `club/beach-l3.js`
  +266 / -1 vs `club/beach.js` (1986 -> 2251).

STATUS: DONE
