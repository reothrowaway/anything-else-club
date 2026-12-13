# U2 · Yacht, monument, limbo and Sunset

13 Dec 2026 · `wt/u2` · `astra-u2` from `28ed0ba6d44761ac6c71c25da7f4a943df9c88e7`
Codex session `01a26cb5-bbb1-73d0-89c0-dfb1fff73fcc` · [Brief](briefs/ASTRA-U2-yacht-trip-limbo-sunset.md)

## What changed

- **Yacht.** The panel button, Play it now and the timer use the same launch. The stern starts at the left of the beach view. The hull travels right at 65 stage pixels per second and stays in motion until the wake clears the stage. Waders still wave and bob. The yacht has no camera shot. It releases a director close-up and delays new automatic turns. A show already running keeps its own camera.
- **Passengers.** Up to four recent guests from either chat provide the animated pictures. Copies have their own sprites between the hull and rail. They never enter the roster or claim a spot. No boarding, return walk, duplicate speech or changes to the originals' routes. Moderators and stand-ins are excluded. Fewer eligible guests means fewer riders. A first recording showed a short emote behind the upper rail, so the final pass lifts the upper pair and compensates for short pictures.
- **Boards.** Chatters on boards can finish their lap and the background paddler can finish crossing. Both courses run farther inshore. New departures wait for the yacht to clear. The yacht never waits for a board, show or cart.
- **Monument.** I used the same interpretation of “50% more” as the 9 Dec change from 25% to 37.5%. The extra zoom is now 56.25% over the interpolated framing, giving 1.953125× from the default 1.25×. Both legs ease to zero speed and acceleration at the two-second hold. The return retains R3's continuous cruise and gate-based arrival timing, with no second monument stop.
- **Limbo.** The old pose restarted its clock at the hold and again on departure. Now the distance to the bar controls one smooth lean. It starts within 19 stage pixels, holds at 48° within four pixels and unwinds on exit in both rooms.
- **Sunset.** Both panel controls and both show list entries send scene commands. The existing `ending` command goes forward. `sunsetBack` reverses live WebGL and saves `beach` for reconnects. A repeat press leaves the reverse clock running. Sunset during reverse resumes forward playback. Reverse outside Sunset is a no-op. During loading or on the emergency movie path it returns directly to the beach. The neon title choices still match the artwork.
- **Long holds.** E1 originally retraced all time spent watching the stationary loop. After two full repeats the reverse clock now skips whole 11-second loops, keeping the current phase and one full repeat for the couple's entrance. No camera samples or art files changed.

## Local review

Real chat only, `/?everyone=1`, isolated state under `qa-out/state`, port 18783. Guarded headless Edge at 1920 × 1080 with the main checkout's Q1 driver. Videos use the original screencast timestamps. All evidence stays in ignored `qa-out/` because it includes live chat.

- [Party yacht](qa-out/final/U2-yacht.mp4) · 32.0 s, 924 captured frames. The [natural timer](qa-out/final/auto.json) and [panel](qa-out/final/manual.json) both launched with the background paddler already out and the director enabled. Across 923 and 922 updates respectively, all three copies stayed on deck, x never decreased, zoom stayed at 1.25× and no follow or peek was set. The board stayed out for the whole timer pass and the first 400 updates of the manual pass. See the [timer still](qa-out/final/timer.png) and [crossing](qa-out/yacht-check.jpg). A third launch interrupted by Sunset left zero copies and no active yacht.
- [Monument trip](qa-out/final/U2-trip.mp4) · 28.9 s, 795 captured frames. The [live trace](qa-out/final/down.json) covered 800 updates in 27.0 s. Peak zoom was 1.95312×, peak speed 211.97 stage px/s and camera rotation stayed fixed. The two legs change direction only across the stationary hold. I also sampled the production function at 30 and 60 fps with 8, 15 and 40 seconds of travel. At the default 15 seconds the maximum change in speed per frame was 3.05 and 1.52 stage px/s respectively. No sudden speed or turn changes.
- [Club limbo](qa-out/club-check.png) and [beach limbo](qa-out/beach-check.png) · baseline above, revised below. Left to right, approach, arrival at the bar, hold, exit. Full-size stills and angle samples are in `qa-out/before/` and `qa-out/after/`. Each original trace crossed 35° three times. Each revised trace crossed it once and held 48° through the bar.
- [Sunset forward and back](qa-out/final/U2-sunset.mp4) · 85.9 s, 2,371 captured frames. The [trace](qa-out/final/sunset.json) covers 2,488 active updates. The clock reversed at 40.07 s and decreased through the fade. All 78 original beach walkers retained object identity, exact x and y and spot key at handoff. No couple remained. The server recorded the beach destination on reverse.
- **Back to the club.** A separate trial resumed forward playback during reverse and then took the normal trip back up. The [return trace](qa-out/final/up.json) covers 1,047 updates over 34.86 s at 1.25×. No turn, peak speed 53.08 stage px/s. Restart also saved the correct club destination.

## Checks and limits

The final run logged 510 DGG messages, zero Kick messages and [no page errors or warnings](qa-out/final/errors.json). Kick subscribed successfully. The earlier limbo run's later Sunset instrumentation missed the asynchronous start and logged errors in the QA wrapper. I fixed the wrapper and repeated the full recording and handoff check in `qa-out/final/`. Use that folder for all videos. The two limbo comparisons predate the wrapper failure.

I checked decoded frames and full FFmpeg decode with `-xerror` for all three final videos. Changed scripts passed syntax checks. I checked the panel handler payloads locally, including Play it now, and sent the commands through the local server. The long-loop phase calculation passed isolated checks through 10,000 seconds. I did not run a multi-hour broadcast, exercise the movie fallback, test in OBS or see a live Kick line. The U2 server and browser sessions are closed. No push, merge or deployment.

Git refused to create the U2 index lock during staging. Per the brief, the changes are left unstaged for Claude. From the U2 worktree the exact file list is

```sh
git add -- NOTES-U2.md club/3d-beach-life.js club/3d-beach.js club/3d-crowd.js club/3d-ending.js club/3d-shows-beach.js club/3d-sup.js club/3d-test.js club/control.html club/server.mjs
```
