# ASTRA-F1: page-side fidelity fixes in the 3D club and beach (12 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's go (12 Dec 2026, on the QA5
audit): "It should build all". This job takes the audit's page-side fixes; the art and model fixes come in later jobs.

Read first: `AGENTS.md` (this repo), `../standby/AGENTS.md` (standing rules), the end of `PROGRESS.md`, and your own
audit `qa/astra-5/REPORT.md` (main checkout; crops in `qa/astra-5/crops/`, measurements in `qa/astra-5/checks.txt`).
Since 12 Dec 2026 the 3D club (`club/3d-test.html` + `club/3d-*.js`) is the default club page; don't change
regular-club files (`club/index.html`, `club/beach.js`, `club/beach-life.js`).

## Where you work

- Worktree `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/wt/f1`, branch `astra-f1`. Edit only files there.
  Commit on this branch if the sandbox lets you (`git add` exact files, never `-A`); if git refuses (index.lock in
  the main `.git`), leave the changes uncommitted and say so: Claude commits them. Don't push, merge or touch `main`
  or other worktrees. In parallel, `wt/l1` (Astra, job L1) adds small crowd animations in `club/3d-crowd.js` and
  `club/3d-beach.js`: keep your edits in those files tight and local so both merge cleanly.
- Test output: `wt/f1/qa-out/` (ignored). Frames show real public chat: never commit them.
- Notes: `wt/f1/NOTES-F1.md` (committed). Don't edit `PROGRESS.md`.

## What to fix (numbers from QA5)

1. **Road seam during the trip** (#1). The two base pictures are drawn source-over at 1−s and s
   (`club/3d-beach.js` draw()), leaving alpha 1−s+s² and a dark band at the club/park join. Keep the night base
   opaque and blend the sunset base over it; keep transparent props and additive lights right. Measure the last club
   row vs the first park row at s = 0, 0.5 and 1, down and back up. Any residual mismatch between the two road
   pictures: fix it if it is a page cause, list it if it is in the art.
2. **Quickdraw lights the cutout fringe** (#2). Nearly transparent edge pixels must not write actor depth or get lit
   as the character; light the character by its real coverage (premultiplied). Check both hats in motion, both rooms.
   Keep the scripted flash, the camera move and the timing.
3. **Limbo reflection on dry sand** (#3). The crossbar loop `club/art/pack-m/motion/loop.limbo-crossbar.png` has its
   floor reflection baked in. Split it into a clean pole and stands and a separate reflection piece (new files with
   new names; never re-save or overwrite an existing pack file, update any manifest/checksums you touch). On the beach:
   no reflection, a small contact shadow on the sand. In the club: the reflection only on the wet floor, beneath the
   participants. Check the lowest pass in both places.
4. **No floating texts over the shows** (#4). Owner, 12 Dec 2026: "the only one that should have like an interface or
   something showing is the quick draw". Remove the "PEPE WINS!" / "YEE WINS!" banners (fight, Reeducate), the
   sheep's "WELCOME TO THE CLUB!" / "WELCOME TO THE BEACH!" text and any other floating show text you find in the 3D
   page (`club/3d-crowd.js` evEl, `club/3d-shows2.js`, `club/3d-shows-beach.js`). Keep: the winning poses, the emoji
   pops (😱 💫 🎉 🤣 🧹 👑, coconut), the LED board's notes, chatter bubbles and name boxes, gift thanks, Quickdraw's
   interface. Run every show in the panel's list in both rooms and confirm no text floats over it.
5. **Name boxes cut by props** (#10): a prop (the beacon behind the right sofa, the front rail) cuts the middle out of
   a name box. Draw each name box as one unit: whole, or hidden with its chatter when the chatter is mostly hidden.
   Never "fix" names or bubbles overlapping each other (owner: overlaps are fine).
6. **Towel guests' rings** (#11): prone towel guests' rings stick out past the body and look detached. Inset the
   anchor for prone guests only, ring still readable.
7. **Door shell trim notches** (#15): dark notches in the fan trim above the doors by the LED board. Isolate the
   two-stage-pixel depth outline pass there (`club/3d-test.js` ~991-1007) before touching the mesh; fix the cause.
8. **Floor reflection streaks** (#14): try a finer breakup of the wide pink and blue dashes at the same strength
   (`club/3d-test.js` ~446-473). Keep the anchoring and the exaggerated reflection look (owner's standing rule). Put
   it behind `?streak=` (old/new) and deliver a side-by-side at the room camera and at the director's dance-floor
   zoom; default to the new one only if it clearly keeps the look. Say which you picked and why.

Rules: change only what each fix needs; tag edits with an `F1` comment. Keep the full render resolution and the
pixel-art look with exaggerated reflections. Files: `club/3d-*.js`, `club/3d-test.html`, new art files. Don't touch
`club/control.html`, `club/server.mjs`, `shared/`, the regular club files, or the models in `club/art/club3d-*`.

## How to check

- Server: `CLUB_STATE=<worktree>/qa-out/state node club/server.mjs 18784` from the worktree. Port 18784 only (job L1
  uses 18785; never touch 18770, 18765, 18790, 18778 or other ports). Real DGG + Kick chat.
- Page: `http://127.0.0.1:18784/?everyone=1`. **Real chat only**, never `?demo=1` or synthetic chat. Panel commands
  (`POST /ctl/cmd`) drive the trip and the shows.
- Headless Edge only, through `tools/edgeguard.mjs`; driver `drafts/q1/drive.mjs` in the main checkout (env `BASE`,
  `PAGE`, `QUERY`; set `MSYS_NO_PATHCONV=1` in Git Bash). Your QA5 tools are in `qa/astra-5/tools/`.
- **Videos in real time.** Record with `drive.mjs`'s `rec.start` / `rec.stop` (frames at their real timestamps; give
  `stop()` a name ending in `.mp4`). A recorder that steps a fake `performance.now` makes the DGG emotes (CSS
  keyframes on the real clock) race ahead; if you must step the clock, also pause and step `document.getAnimations()`.
- Each fix: before (from `main`) and after native 1080p crops at the same framing (4K too for 2, 3, 7), a real-time
  video for 1 (one trip down and back) and 2 (one Quickdraw). One contact sheet `qa-out/f1-sheet.png` with the
  before/after pairs, numbered as above. `node --check` every changed file; zero page errors.
- No perf pass; just say if anything visibly costs frames. No computer use, no owner apps, no Blender. Stop your own
  servers and headless browsers by exact PID (never `taskkill /T`); check none are left.
- Codex weekly usage (`bash ../standby/roxy3d/tools/codex-usage.sh`, ~10% at start): stop at a clean point at 90%.

## Deliverable

Changes on branch `astra-f1` (committed or left for Claude), `NOTES-F1.md` with per fix: the cause, what changed
(file:line), before/after evidence in `qa-out/`, and what is open or unverified; `qa-out/f1-sheet.png`. End with one
line: `STATUS: DONE` or `STATUS: PARTIAL <what is left>`.
