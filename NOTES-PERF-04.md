# PERF-04 · 3D club performance pass

22 Dec 2026 · Claude (Opus 5.6) · branch `claude-perf4`, from main `fc1796e` (V3)

**Short version.** The 3D club was limited by the page's own code, not by the graphics card. Same picture, less work per frame, and four
stalls gone: a walking animal, the first Sunset, the first duel and an invisible board that repainted all day.

## What changed

| Change | Where | Why |
|---|---|---|
| Flat see-through cutouts are drawn once (`forceSinglePass`) | `3d-crowd.js`, `3d-test.js`, `3d-screen.js`, `3d-beach.js` | three.js draws a double-sided see-through mesh twice and looks its program up again three times per frame. Every chatter's floor copy did that |
| The still room is off the per-frame walk (`settleRoom`, `?settle=0` = as before) | `3d-test.js` | 4,373 objects, 29 of them drawn, were walked and recomputed every frame |
| Quick floor lookup (`firstHit`) | `3d-life.js` | A walking skater, ibis or raccoon tested the whole room (3,443 meshes, 1.1 million triangles) for every new pixel: up to 67 ms in one frame |
| The hidden vote board rests (`restBoard`) | `3d-quickdraw.js` | Its two emotes kept playing while invisible, so the browser repainted the board with each step |
| Sunset warmed at six moments | `3d-ending.js` | The graphics driver finishes a program at its first draw. The first Sunset paused about 0.1 s as it started |
| One duel ring drawn in the first frame and kept | `3d-crowd.js` | Its program was built when the first duel started, and dropped after each duel |
| Name styles written only on change, no layout for an empty prop list | `3d-crowd.js`, `3d-mirror.js` | Small |

## Numbers

Live version against branch, open side by side in one headless Edge at 1080p with the same real chat, in turns, medians of three. The club at 60 fps with 91
people, the beach uncapped with 107. The first duel was measured on the branch before and after its own fix, not on the live version. The first Sunset: one run of the old files and one of the
new ones on main.

| | Live (or before) | Branch |
|---|---:|---:|
| Club: page work per frame | 9.8 ms | 6.1 ms |
| Club: browser graphics process, CPU per frame | 25.9 ms | 13.7 ms |
| Club: slowest 1% of frame gaps | 32.0 ms | 25.7 ms |
| Club: share of the graphics card at 60 fps | about 20% | about 21% |
| Beach: page work per frame | 8.6 ms | 6.3 ms |
| Beach: uncapped | 109 fps | 148 fps |
| First Sunset on a fresh page, longest gap | 102 ms, as it starts | 27 ms |
| First duel on a fresh page, longest gap | 118 ms | 43 ms |
| Room-life step, longest in 50 s of ordinary running | 67 ms | 4 ms |

**In the portable OBS** (60 fps, the club, 27 and 29 people, one matched round with nothing else running): both hold 60 fps with no gap over 22 ms. The page uses 23% of
one core instead of 34%, the browser's graphics process 43% instead of 47%, the graphics card 21% and 22% of its full speed. Earlier OBS rounds had unequal
crowds or another job's OBS beside them, so they don't count. One of those showed the branch higher than live in the club (49% against 39%), with 49 people
against 38 and a second OBS running. A repeat of the matched round was stopped before it finished.

## Checked

- **Same picture.** One frozen frame with real chat (20-24 people), drawn six times the old way and six times the new way, in turns: from the club camera, on the
  way to the beach and in free flight, no pixel of 2,073,600 differs between every old and every new draw. (Single draws of the same version already
  differ on up to about 200 pixels.) An earlier check with 80 people agreed. 1440p and free flight were looked at once, no page errors.
- **Same lookups.** 220 random stage pixels: the same point as three.js's own raycast every time, 0.36 ms instead of 1.69 on average. The review
  checked 1,500 more. Door leaves swing, so they are always tested whole.
- **Independent code review** (read-only Opus agent): no blocking defect. Taken: door leaves, and a stronger pause rule for the board. Left: sorting
  the largest mesh takes about 10 ms once, a few seconds after the reveal.

## Corrected before shipping

An earlier version of these notes said the first Sunset froze for up to 224 ms, 7-8 s in. That test pressed Sunset 9 s after the beach button, but the trip down takes 27 s,
so those gaps were in the trip, on a busy PC, and don't show a fault of the page. `sun.mjs` waits for the beach and measures Sunset itself.

## Looked at and left alone

- **Fireworks.** The page's part is about 0.5 ms per frame.
- **Beach picture.** Already redrawn 24 times a second and uploaded in 0.06 ms per frame.
- **Name tags and bubbles.** Hiding them all saved little.
- **Party, conga and limbo starts.** 13 ms at most in the page's code with 84 people.
- **What is left** is one draw per chatter part (about 15 graphics calls each). Batching the crowd is the next lever, and a rewrite of how chatters are drawn.

## For the next pass

- `TIME_ELAPSED` timers read as long as the frame when the page is limited by the CPU. Use GPU load x clock at a fixed 60 fps instead.
- An uncapped browser spins its compositor thread. Don't read the GPU process's total CPU there. Use a trace of `CrGpuMain`.
- Test scripts (local): `logs/perf4/`. `rig.mjs` keeps live and branch open side by side, `ab.mjs` compares them, `first.mjs` finds first-use stalls,
  `obsab.mjs` does the same in the portable OBS.
- Never cut a test off with `timeout` while it holds `standby/cache/gpu.lock`: on Windows it can't give the lock back.
