# PERF-05 · with the new lighting (LT3)

25 Dec 2026 · Claude (Opus 5.6) · branch `claude-lighting`

**Short version.** The new lighting costs nothing that can be measured. The pass mostly removed moments where the picture stood still.

| Stop | Before | Now | How |
|---|---:|---:|---|
| Sunset begins | 70 ms (up to 0.2 s on a busy PC) | none in the trace | The programs for the rings at the guests' feet were made on that click. `ending.prime()` has them made and drawn once beforehand, in the club, one moment every 0.25 s |
| Sunset, in the turn (6 to 7 s) | 50 ms (up to 0.2 s) | none in the trace | The redesigned beach props were drawn for the first time in the flight. Same `prime()` |
| First chatter wading into the sea | 48 ms | not seen again | One hidden reflection drawn in the first frames and kept (`3d-crowd.js`), as with the duel's ring |
| About 3 s after the club appears | 855 ms in one piece | 54 ms | Sunset's programs are made in the background (`ending.compile()`), then checked as before |
| About 2 s after the club appears | 185 ms (new with the shore light) | in slices, the longest run of them 108 ms | `bakeShore` pauses between its steps |

Every frame: no layout read when no page picture is shown (`3d-mirror.js`), the walk-behind pieces are asked once instead of twice (`prepared`, `3d-test.js`), an emote sheet that
hasn't moved isn't worked out again (`3d-emotes.js`), the lights-down light is skipped while the lights are up (`roomLight`), and only the drawn part of the beams is sent to the graphics card (`3d-party.js`).

## Measured
Real chat, headless Edge, 1080p, under `standby/cache/gpu.lock`, repeated on 25 Dec from 10:28 with no other session at work (the first numbers, taken beside another session, said 3 % and 0.3 ms).
- New against old lighting (`?lighting=old`), both pages open, in turns at 60 fps, medians of three. Graphics card busy x clock in GHz, page work per frame:

| | Old | New | Guests (old, new) |
|---|---:|---:|---:|
| Club | 0.70, 5.32 ms | 0.65, 5.37 ms | 29, 33 |
| Club, opened in the other order | 0.61, 6.11 ms | 0.57, 5.57 ms | 42, 43 |
| Lights down | 0.64, 6.96 ms | 0.58, 6.79 ms | 68, 68 |
| Beach | 0.43, 6.72 ms | 0.43, 6.37 ms | 83, 83 |
| Sunset | 0.30, 5.38 ms | 0.25, 5.28 ms | 88, 88 |

- Without a frame limit, 28 to 59 guests: club 3.1 ms a frame, lights down 3.3, beach 4.3, Sunset 2.5 to 3.9.
- That run still showed one stop of 0.06 s about 7 s into Sunset: the ripple under the first guest standing in the sea was built then. One is now drawn in the first frames and kept (`stepRipples`, `3d-beach.js`); a new trace without a frame limit shows no late program and one gap of 42 ms.

## Looked at and left alone
- `ending.prime()` has its price where it runs: one stop of about 0.2 s and one of 0.1 s, some seconds after the club appears, instead of in the middle of Sunset.
- `lookUp` in `3d-ready.js` waits about 0.4 s once, right after the club appears, while the browser is still building programs.
- What is left per frame is one draw per chatter part. Batching the crowd stays the next lever.
