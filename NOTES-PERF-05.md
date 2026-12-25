# PERF-05 · with the new lighting (LT3)

25 Dec 2026 · Claude (Opus 5.6) · branch `claude-lighting`

**Short version.** The new lighting costs about 3 % more graphics work and 0.3 ms of page work per frame in the club. The pass mostly removed moments where the picture stood still.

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
Real chat, headless Edge, 1080p, all under `standby/cache/gpu.lock`; another session worked on the same card in between.
- New against old lighting (`?lighting=old`), both pages open in turns at 60 fps, medians of three, club: 1.115 against 1.085 GHz busy, 4.78 against 4.45 ms page work (34 and 36 guests). The page opened first always holds a few more guests, so the order
  was swapped; with the new light opened first the noise was larger than the difference.
- Uncapped with 28 to 38 guests: club 2.7 ms a frame, lights down 2.8, beach 2.2, Sunset 1.6 to 2.3.

## Looked at and left alone
- `lookUp` in `3d-ready.js` waits about 0.4 s once, right after the club appears, while the browser is still building programs.
- What is left per frame is one draw per chatter part. Batching the crowd stays the next lever.
