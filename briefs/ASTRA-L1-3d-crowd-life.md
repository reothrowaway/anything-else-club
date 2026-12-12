# ASTRA-L1: four small crowd animations in the 3D club and beach (12 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's go (12 Dec 2026, on the QA5
audit): "It should build all". This job takes the audit's page-built life ideas; the ones needing new art (wristband
check, door breeze, rake marks, napkin, ghost crab) come in a later job.

Read first: `AGENTS.md` (this repo; "Make it alive"), `../standby/AGENTS.md` (standing rules: life means people,
staff, small motion, chat reactions), `club/PLAN.md` "Animation", the end of `PROGRESS.md`, and your own audit
`qa/astra-5/REPORT.md` "Animation ideas" (main checkout). The 3D club (`club/3d-test.html` + `club/3d-*.js`) is the
default club page; don't change regular-club files.

## Where you work

- Worktree `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/wt/l1`, branch `astra-l1`. Edit only files there.
  Commit on this branch if the sandbox lets you (`git add` exact files, never `-A`); if git refuses, leave the changes
  uncommitted and say so: Claude commits them. Don't push, merge or touch `main` or other worktrees. In parallel,
  `wt/f1` (Astra, job F1) fixes the trip's road blend and the show texts in `club/3d-beach.js` and `club/3d-crowd.js`:
  put your code in its own functions or a new module (`club/3d-crowd-life.js` is fine) with small, local hooks, so
  both merge cleanly.
- Test output: `wt/l1/qa-out/` (ignored). Frames show real public chat: never commit them.
- Notes: `wt/l1/NOTES-L1.md` (committed). Don't edit `PROGRESS.md`.

## What to build (QA5 ideas 01, 02, 03, 09)

1. **Bar toast.** When two nearby guests with drinks exchange a reply or mention in real chat, they face each other,
   lift their glasses, hold together for a beat and lower them. Start with standing drink holders
   (`club/3d-crowd.js` ~2192-2205), then counter glasses if it reads well. Limit the lift so a glass never crosses a
   face or the counter, keep each depth line, honor drinks-off, cancel when one leaves, cool down per pair.
2. **Follow the DJ.** At a phrase boundary after a combo, the DJ sheep cues one lean (its existing hype pose), the
   nearest two dancers copy it, a second pair answers a beat later, then everyone returns to their own phase. Not
   during a show or a shared cheer; not every phrase.
3. **Watch out for the ball** (beach). On a long, low volleyball shot near the court, one spectator outside the court
   leans back, then turns to look after the ball (ball arc and landing from `club/3d-beach.js` ~1230 on). One per
   shot; not towel guests, waders, jannies, paddleboarders or players; no net clipping.
4. **Friends at the crossing.** On the return trip, the first guest safely on the sidewalk turns toward the line and
   waves (a short hop or tilt plus a small 👋 pop, like the shows' emoji pops); someone farther back answers after
   clearing the street. Only on the sidewalk; no route delay, no extra walkers, no change to the return timing; cancel
   when the camera leaves.

Rules: real chatters only (no invented walkers, no text over the scene; the owner allows small emoji pops). Readable
at room distance at stream size (1080p), and at the director's zooms. Keep the pixel-art look and the full render
resolution. Each piece behind a flag (`?toast=0`, `?djfollow=0`, `?balldodge=0`, `?crosswave=0`) and all four off
with `?life=0`. Tag edits with an `L1` comment. Files: `club/3d-*.js`, `club/3d-test.html`. Don't touch
`club/control.html`, `club/server.mjs`, `shared/`, regular-club files or the models.

## How to check

- Server: `CLUB_STATE=<worktree>/qa-out/state node club/server.mjs 18785` from the worktree. Port 18785 only (job F1
  uses 18784; never touch 18770, 18765, 18790, 18778 or other ports). Real DGG + Kick chat.
- Page: `http://127.0.0.1:18785/?everyone=1`. **Real chat only**, never `?demo=1` or synthetic chat. You may force a
  trigger for a check (a test hook that fires the reaction on real walkers already in the room, like the existing
  `?qdtest=1`), but never fake chat messages or walkers.
- Headless Edge only, through `tools/edgeguard.mjs`; driver `drafts/q1/drive.mjs` in the main checkout (env `BASE`,
  `PAGE`, `QUERY`; set `MSYS_NO_PATHCONV=1` in Git Bash).
- **Videos in real time.** Record with `drive.mjs`'s `rec.start` / `rec.stop` (frames at their real timestamps; give
  `stop()` a name ending in `.mp4`). A recorder that steps a fake `performance.now` makes the DGG emotes (CSS
  keyframes on the real clock) race ahead; if you must step the clock, also pause and step `document.getAnimations()`.
- Deliver one short real-time video per animation at the room camera (and one at a director zoom), each 5-15 s, plus
  a still each in `qa-out/l1-sheet.png`. `node --check` every changed file; zero page errors over a 10-minute run with
  all four on.
- No perf pass; say if anything visibly costs frames. No computer use, no owner apps, no Blender. Stop your own
  servers and headless browsers by exact PID (never `taskkill /T`); check none are left.
- Codex weekly usage (`bash ../standby/roxy3d/tools/codex-usage.sh`, ~10% at start): stop at a clean point at 90%.

## Deliverable

Changes on branch `astra-l1` (committed or left for Claude), `NOTES-L1.md` per animation: what triggers it, how it
works (file:line), how often it fired in the 10-minute real-chat run, evidence in `qa-out/`, what is open. End with one
line: `STATUS: DONE` or `STATUS: PARTIAL <what is left>`.
