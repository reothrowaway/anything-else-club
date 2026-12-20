# ASTRA-V1R: room light: A2 arches, A3 bar glass, A4 mirror ball, B3 bar steps

Owner, 20 Dec 2026: build the rest of the V1 look ideas ("all ten"), after A1 lit guests shipped (093e87e). Three Astra
jobs run in parallel, split so they don't touch the same code; this one does **A2, A3, A4, B3**.

GPT-6.3 Astra, high effort. Work in this worktree (branch `astra-v1r`), write only inside it.
Read `AGENTS.md` here and `../../../standby/AGENTS.md` first. Commit on your branch when done; no push, merge or deploy.

## What to build

Read the report `../../qa/look-1/REPORT.md` (you wrote it) and the labeled pictures in `../../qa/look-1/labeled/`
(`overview-*.png`, one close-up per item, `dd-a*.png` for the DinkDonk side). Build each of your items as the report
describes it, at the spot its picture marks. Your files: club/3d-test.js (prepareLook, prepareWindowGlass), club/3d-party.js, new club/3d-*.js files if useful. The other two jobs own the other files; if you truly
need a small hook in a file outside your list, keep it to a few lines and say so in your notes (it will be merged).

Each item gets its own URL off switch (`?<item>=0`, e.g. `?a2=0`) that gives
exactly today's look, so before/after shots and a rollback are easy. No panel settings needed.

## Must stay the same

The 960x540-art pixel look and nearest-neighbor scaling, the exaggerated reflections, green/blue name boxes,
DinkDonk-style speech bubbles, jannies, Dear Leader's gold, A1's room light on guests (just shipped), the camera
framing, 30 fps cap, 1080p default, every show and event. Subtle and alive, not washed out; ideas add life or depth.
No per-frame allocations, no extra draw call per guest, small GPU cost (say what it costs). No likeness of real people.

## Check (real chat only, never demo)

Your own club server: `CLUB_STATE=<a copy of club/data/state in your qa folder> node club/server.mjs <port>`, ports
**18780-18781** only (the other jobs use the rest of 18780-18789). Page `/?everyone=1`, wait for real chat (2 min).
- `node --check` every changed JS file; no page errors; fps from `stats()` stays 30. No long perf runs.
- Deliver in `qa/v1r/` (git-ignored): for every item a matched before/after (same moment and camera,
  the item's switch off vs on) and **cmp-<item>.png**: a 3x nearest-neighbor crop of the item's spot, BEFORE | AFTER, labels
  on top. Moving effects (pulses, glints, waves, scuffs): pick the frame where the effect shows, and add a short
  3-6 frame strip if one frame can't show it. Save numbered progress pictures as you go.
- Stop your server and Edge by exact PID; check nothing of yours is left on your ports.

Log what changed in `NOTES-V1R.md` and one `PROGRESS.md` entry (newest at the bottom, date, Codex session id).
End with one line: `STATUS: done` (or `STATUS: blocked: <why>`).
