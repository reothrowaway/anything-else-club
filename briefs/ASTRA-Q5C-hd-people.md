# ASTRA-Q5C: "HD people" in the 3D club (12 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed, continuing Codex session `01a2696e-12b5-74f0-9200-91ec47e9980c`
(you built the prototype). Orchestrator: Claude Opus 5.5. Owner's go: "Yes, build it" (12 Dec 2026), after your
comparison (`qa-out/emote-compare.md`).

## What the owner asked for

The chatters' emotes in the 3D club look washed out and dithered next to the regular club. Your prototype (walkers drawn
at full resolution after the room's effects, colors kept) came out 72% closer to the regular club in 40 of 40 pairs.
Build it properly into the 3D page.

Since your comparison the owner also made **1080p the default** (`club/3d-test.js` PX_STEPS `[1, 0.75, 0.5, 2]`,
commit fc152ae on main, rule in `AGENTS.md`). The fix must work at every choice: 1080p (default), 1440p, 4K and 960x540.
At 960x540 the room keeps its 960x540 picture and the people are drawn sharp over it.

## Where you work

- Worktree `wt/q5b`, branch `astra-q5b`, fast-forwarded to main (95335f9). Edit the real 3D files on this branch
  (`club/3d-test.js`, `3d-crowd.js`, `3d-emotes.js`, `3d-mirror.js`, others as needed); the branch is the QA copy.
  Leave `shared/`, the regular club (`club/index.html`, `beach*.js`) and `club/control.html` unchanged.
- Your comparison tools (`tools/emote-compare.mjs`, `emote-probe.mjs`, `emote-sheets.mjs`) are untracked here; keep them
  working and update them so they compare the real page (not only the probe's in-memory copy).
- The sandbox blocks git commits: leave changes uncommitted; Claude commits. Notes in `NOTES-Q5C.md` (new). Don't edit
  `PROGRESS.md`.

## Must keep working (your prototype's open list, plus what the page does today)

- Ordering and occlusion: people go behind and in front of the room's pieces as today (bar, booth, rope, palms, rails,
  the tower, umbrellas, the piece-cover and waterline shaders), behind the screen, under/over the rings, and with the
  event props (limbo set, yacht deck and passengers, the coconut cart, spill sign and puddle, the fight cloud, the
  Quickdraw set and spotlights, Dear Leader's glow).
- Camera paths: page camera with director moves and wheel zoom, free fly and orbit (Tab/O), the trip down and back,
  the stream ending (including the cross-fade you fixed), Quickdraw's winner camera move.
- Reflections: chatters' floor copies and the mirror pass still show people (exaggerated reflections are an owner rule).
- Names, bubbles and plates stay where they are (DOM over the canvas); the jannies stay cpMOP penguins.
- No change to the room's look: its pixel grid at 960x540, the outlines, posterization, grade and the cinema filters
  (people under a cinema filter should get the filter like the room does: check what the regular page does and match).
- Performance: same or better. Measure uncapped and at 30 fps at 1080p and 960x540 (headless; check nvidia-smi first).

## Checks

- Real chat only, ports 18785-18789, headless Edge via `tools/edgeguard.mjs`, stop your processes by exact PID, stop at
  90% Codex usage. TEST walkers only through your comparison driver (owner-approved for comparisons).
- Rerun your comparison on the real page: regular | before (main) | after, at 1080p and 960x540; sheets in
  `qa-out/hd-people/`.
- Short videos (in `qa-out/hd-people/`) of: a crowded club with the director moving, the trip down to the beach, a
  limbo and the yacht at the beach, a Quickdraw with its winner move (`?qdtest=1`), free fly through the club, the stream
  ending. Look at each for people popping in front of or behind things wrongly, flicker, halos at the edges and color
  shifts.
- `node --check` every changed file; zero page errors.

## Deliverable

Uncommitted changes on `astra-q5b`, the updated tools, `NOTES-Q5C.md` (what changed with file:line, the evidence file
names, measurements, what is open). End with `STATUS: DONE` or `STATUS: PARTIAL <what is left>`.
