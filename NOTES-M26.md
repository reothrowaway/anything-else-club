# M26 beach trip and ending

9 Dec 2026 · Codex session `01a25c76-134a-7483-b38a-39e843a6fe72`

All seven assigned findings reproduced in the source at entry. The production change is confined to `club/beach.js`. The local club ran on port 18783 and Edge used debugging port 18784. Each run had a fresh headless profile, isolated club state and a 1920 × 1080 page with `?everyone=1`. All commands went to the local club. [Browser checks](logs/m26/scenarios-final/checks.jsonl) · [Local panel commands](logs/m26/scenarios-final/commands.jsonl)

## 4. Ending cancellation and replay

The old player's rejection handler could send the camera back to the beach after a Club command. The loop callback could also hide the main player after a replay. Replaying discarded the overlay while its first two actors still owned their ending poses and costumes.

Each ending now owns a generation from preparation through the loop. Canceling to Club or Beach invalidates its handlers. Replay restores the live layers before rebuilding them. The couple keeps its reserved beach spots during the ending and recovers its previous poses, costumes, depth and wading state. The lifeguard, volleyball, shadow, foreground mask and title are restored or removed with their owning overlay.

Edge played the actual ending and loop. A browser probe held a main-player promise and delivered its rejection after Club. The return continued. Two natural video completions exercised replay, and the original pair stayed connected and recovered their prior emotes. A second probe released a loop continuation after Beach and checked that both players stayed hidden. [Playback and actor checks](logs/m26/scenarios-final/checks.jsonl)

## 5. Reversing the camera

A reversal used to restart a full transition. Reversing toward the beach could send the camera back up to the statue. An interrupted trip now starts from the active camera position and velocity, brakes the incoming motion over at most 0.6 seconds and eases directly to the new destination. The sunset fade starts from its current opacity.

The browser reversed the descent during the initial rest, during the statue approach and near landing. It also reversed the ascent toward the beach. A separate 60 Hz check compared full uninterrupted camera paths against the original at 4,143 samples, including a zoomed-in club start. Position and zoom matched at every sample. The standard descent retains its 10-second rest, 37.5% statue zoom, 2-second hold and 27-second landing. Twelve analytical interruption cases had zero position discontinuity and at most 0.36 stage px/s difference between adjacent 1 ms velocity samples at the command. [Browser camera frames](logs/m26/scenarios-final/motion.jsonl) · [Full-path comparison](logs/m26/full-path.json) · [Reversal measurements](logs/m26/camera.json)

## 6. Transfer paths and the crossing

The old transfer legs bypassed the beach detour planner. Several offset waypoints also lay outside the crosswalk, path or ladder. The beach now uses the same clearance test for local walks and transfers. Obstructed segments take a short route around the tower and fire. A walker can approach a bonfire seat inside its activity circle from the near side. Sand returners rejoin the foot of the ladder, and a walker already on the crossing changes direction on its current lane.

Both installed packs passed geometry checks at lanes −1, −0.5, 0, +0.5 and +1. The checks split each lane segment at every walk-polygon boundary, tested the intervals for coverage, sampled 101 points per segment and tested 2,850 combinations of lane, direction and declared or overflow destination. Every lane sample was inside a walk polygon. Every tested transfer cleared the obstacle interiors apart from deliberate approaches to or departures from a spot inside a circle. [Geometry results](logs/m26/geometry.json) · [Calculation](logs/m26/geometry.cjs)

The original club-mode branch cleared the traffic flag while late walkers still used the road. It now checks occupancy after handing walkers back, using the existing `{x0, x1, y0, y1}` rectangle. The browser checked the flag after each beach step, including after the camera reached the club and after the last walker left the crossing. The final pass observed 539 occupied frames in club mode, zero missed holds and a cleared flag at the end. [Crossing observation](logs/m26/scenarios-final/checks.jsonl)

## 21. Janny handback

The completed beach exit handed a stand-in back to the club, while an interrupted exit deleted the walker. Both paths now call the same exit handler. The browser lowered the panel's janny count to zero, retained the departing stand-in's object reference, and sent Club before arrival. The same object and element stayed in the room, with the club controlling the walker again. [Janny interruption](logs/m26/scenarios-final/checks.jsonl)

## 22. Beach paint cadence

The timer used to discard the unused portion of the 41.67 ms paint interval. It now carries that remainder into the next page tick. The measured cost covers JavaScript wall time from the main beach clear through the final foreground mask draw. GPU completion and OBS encoding are outside this measurement.

| Renderer | Page cap | Beach paints/s | Timed paints | Mean ms/paint | P95 ms/paint | Mean draw ms/s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Original](logs/m26/before/paint.jsonl) | 30 | 14.97 | 246 | 0.578 | 0.80 | 8.65 |
| [Corrected](logs/m26/after-clean/paint.jsonl) | 30 | 24.00 | 393 | 0.580 | 0.80 | 13.93 |
| [Corrected](logs/m26/60/paint.jsonl) | 60 | 23.99 | 394 | 0.634 | 0.90 | 15.21 |
| [Corrected](logs/m26/uncapped/paint.jsonl) | Uncapped | 24.00 | 396 | 0.685 | 0.90 | 16.44 |

At the 30 fps page cap, mean draw cost per paint stayed within 0.003 ms of baseline. Drawing the additional frames raised mean draw time per second from 8.65 to 13.93 ms. M25 started Blender during an earlier candidate window, which was discarded. All three accepted candidate windows ran after M25 finished.

## 24. Beach command notes

The original array stopped growing at 30, so comparing its length could miss every subsequent command note. Each appended note now increments `Beach.logCount`. The retained log still holds 30 strings. In the browser, 34 Wide commands at the beach increased the counter from 20 to 54 and retained the newest ignored-command message. The acknowledgement consumer in `club/index.html` belongs to Claude's parallel change. [Command and counter check](logs/m26/scenarios-final/checks.jsonl)

## 27. Reservation cleanup

Numbered reservations were checked on reuse, but generated `extra-*` keys could retain removed walkers indefinitely. Cleanup now follows actor removals from the people and ending layers, checks walker identity across DOM moves, and releases only the departing owner's reservation. It also clears the removed walker's beach state, transfer timers and references held by the beach.

To exercise the overflow branch with real chat, the browser probe temporarily made the fixed spots unavailable in memory. It restored them before the panel reset. The test held references to the original walkers and checked both their state and the actual reservation map after reset. All five removed walkers had their beach state cleared and zero retained reservations. [Reset checks](logs/m26/scenarios-final/checks.jsonl) · [Browser procedure](logs/m26/scenarios.mjs)


## Handoff

The final scenario received 215 real DGG messages. Kick subscribed and supplied no messages during that run. Edge recorded zero JavaScript exceptions and zero console error calls. Network diagnostics recorded a favicon 404 and a canceled media range request. The actual ending and loop played. [Browser diagnostics](logs/m26/scenarios-final/diagnostics.jsonl) · [Local server](logs/m26/scenarios-final/server.log)

`node --check club/beach.js` and `git diff --check -- club/beach.js` passed. All seven owned server and browser runs closed by exact PID, their profiles were removed, and ports 18783 and 18784 were free at handoff. Weekly usage was 37%. Claude owns the page-side change for finding 24 and release to the hosted clubs. [Cleanup receipt](logs/m26/cleanup.json)

