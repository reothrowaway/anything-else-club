# ASTRA-M26: Sol QA1's beach-trip findings, fixed in `club/beach.js`

From Claude (orchestrator), 9 Dec 2026. New job, GPT-6.2 Astra, high effort, normal speed. Read `AGENTS.md`, the
bottom of `PROGRESS.md`, `qa/sol-1/REPORT.md` and `qa/sol-1/beach-review.md` (Sol's traces).

Owner, 9 Dec 2026: "Okay do everything" (all of Sol's QA1 findings). Claude is fixing the server, panel and club-page
findings in `club/server.mjs`, `club/control.html`, `club/index.html`, `club/loading.js` and `shared/core.js` at the
same time. The beach findings are yours, in **`club/beach.js` only**.

## What to fix

First check each finding against the current code (line numbers in the report have moved). If one is already fixed
or wrong, say so with the evidence and skip it.

- **4. Ending cancel and replay.** A late rejected `video.play()` from an older ending must not call `stopEnding()` or
  set beach mode after a newer `club`/`beach` command: scope every playback completion and rejection to the active
  ending (a token or generation number). Replaying the ending from `ended` must first restore the previous couple
  (walker state, costumes, detached elements, foreground layers) before building the new overlay.
- **5. Reversal mid-trip.** A `club` command while the camera is on its way down (or `beach` on the way up) must
  turn around from where the camera is, at its current speed, without re-running the statue stop or the 10 s rest.
  The statue stop belongs only to a full trip down from the club.
- **6. Routes and crossing.** Club-to-beach transfers and returns should use the same obstacle-aware routing as walks
  on the beach (no straight segments through scenery); check the half and full offset lanes stay inside the walk
  polygons and fix the ones that don't. `Beach.crossing` must stay set while any returning walker is still inside the
  crossing area (including the late ones that `settleReturns()` handles), not clear when the camera settles. The
  club page only reads `window.Beach.crossing` (`{x0, x1, y0, y1}`; cars hold before it and no new car spawns while
  it is set); keep that shape.
- **21. Excess janny on an interrupted handback.** When the janny count drops and the camera returns while the
  departing stand-in is still walking out, `toClub()` deletes it. Make the arrival path and the interruption path
  use the same janny transfer logic, so no janny vanishes.
- **22. Beach redraw cadence.** The 24 fps beach timer resets to the current tick, so at the page's 30 fps it paints
  at 15 fps. Carry the remainder (as the club art does) so it paints at about 24 at 30 fps, 24 at 60 and uncapped.
  Measure the beach paint rate and its draw cost before and after at 30 fps (headless is fine for this one).
- **24 (beach part).** The beach's action-notes array is bounded at 30 and the acknowledgement compares lengths, so
  notes stop once it is full. Use a running counter.
- **27 (beach part).** Extra randomized beach reservations can keep walkers after a crowded reset: clear a walker's
  beach state and reservations when it is removed.

## What must stay the same

The camera trip's look (10 s rest, the statue zoom-in 37.5% and 2 s hold, the zoom-out, ~27 s to land), the ending's
look and timing, the art packs, `club/index.html`. Don't change the `window.Beach` names the club page uses.

## Test and deliverable

- Real chat only (`?everyone=1`), your own server: `cd club && CLUB_STATE=<your temp dir> node server.mjs 1878x` on
  ports **18783-18784**. Exercise each fix in headless Edge (`tools/edgeguard.mjs`) with panel commands sent to your
  own server only: a full trip, a reversal at the start, middle and end of the trip down, ending start, cancel, replay
  from ended, janny count change during a return. No errors in the console.
- `club/beach.js` changed, `node --check` clean. Notes in `NOTES-M26.md` (each finding: what was wrong, what you
  changed, how you tested it, numbers for 22), raw logs in `logs/m26/`, your `PROGRESS.md` entry with the Codex
  session id.

## Rules

Write only inside `mrmouton/`. Don't edit any other club file, the M24 QA files (`club/index-qa.html`,
`club/beach-qa.js`) or the art. Don't commit, push or deploy: Claude reviews and ships. Another Astra job (M25, art)
uses ports 18780-18782 and the GPU; don't time anything while its Blender renders. Your line in `WORKING-ON.md` (in
`mrmouton/`) before you start, removed when done. Stop your test servers and browsers by exact PID. Codex weekly
usage between steps; pause at a clean point at 95%. End with `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
