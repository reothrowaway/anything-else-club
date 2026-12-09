# ASTRA-M24: walk-behind pieces without a canvas each, then the stream-load test (A vs B)

From Claude (orchestrator), 9 Dec 2026. New job, new session (GPT-6.2 Astra, high effort, normal speed). Read
`AGENTS.md`, `../standby/AGENTS.md` ("Performance and OBS", "Working together"), the bottom of `PROGRESS.md`,
`NOTES-PERF-02.md` (all of it: the GPU-process flush cost and its "Open" section), `NOTES-M13.md`, and your own rig
`tools/m13-rig.ps1` (+ `m13-*.mjs/py/ps1`).

Owner, 9 Dec 2026, on the open list: "Do all". Two of the open items are yours:

1. **Occlusion redesign** (NOTES-PERF-02, Open): today every walk-behind piece that has a chatter behind it is its own
   canvas, redrawn with the current room colors every art frame (~35-115 canvas updates per frame, one GPU flush each).
   Make the page draw occlusion without one canvas per piece, for example by masking the chatter instead of copying
   the room into piece canvases. A chatter must look exactly as it does now: hidden where a piece is in front, the
   piece showing the current room (lights, loops, reflections, palm fronds, the vendor cart's own frames). Keep the
   special cases: `WALL_NEVER_OVER` (west-return wall never over anyone), `WALK_ON` surfaces, the cart's
   `base_y` 1010, `stripHoldout`, the bob layers from PERF-02 and the beach's own walk-behind pieces (`club/beach.js`
   uses the club's code for them, check it).
2. **Stream-load test** (owner's rule, "Test like the stream, judge by headroom"): the club has not been measured
   under the owner's real load since PERF-02's fixes and the beach. Run your M13 rig on **A = `club/index.html`**
   (live) and **B = `club/index-qa.html`** (your change), ABBA.

## Part 1: the change (only in `club/index-qa.html`; `club/beach.js` only if the beach needs it, as a copy
`club/beach-qa.js` loaded by the QA page)

- A switch to compare: `?occl=old` gives today's piece canvases on the QA page.
- **Pixel check before any timing**: headless real-chat screenshots, same moment, A vs B: club wide, three close-ups
  (bar, dance, the front tables/palms), the west wall with chatters near it, the cart, and the beach (`Beach.onCmd`
  'beach'). Report the differing pixels per shot (crop pairs where any differ). Freeze the clocks for the compare the
  way PERF-02's `stillCheck` did. Target: no visible difference.
- Count the GPU flushes per frame (trace, as in PERF-02) A vs B at the same crowd.
- If no design removes the per-piece cost without visible differences, say so with the evidence and stop Part 1
  there; Part 2 still runs (A only).

## Part 2: the rig (owner's OK for these tests is in the standing rule)

- Start only if the owner's OBS and VLC are closed and no `blender.exe` runs (abort otherwise, as M13 did). Never
  stream. 18770/18765/18790 are the owner's: leave them as they are.
- As in M13: a copy of the owner's collection with the club on a port of yours (18780-18789), his profile and NVENC
  **recording**, his VLC playing the 4K x265 film from `Z:` with GPU decoding via **game capture**, real chat only.
- Legs: OBS at **30** (his setting), **60**, and **uncapped**. Moments per leg: settled wide room, camera moves
  (wide <-> close every 4 s), a show (`party`, `fight`), the beach trip and the stream ending (`Beach.onCmd` 'beach',
  then 'ending', then 'club'). Report fps, p95, longest gap, OBS skipped frames and RAM/VRAM, A and B side by side,
  moments separate from the settled baseline.
- Restore everything exactly as M13 did (INIs, collection, profile, vlcrc by hash; QA collection and every
  recording deleted; your PIDs and ports clear; no `taskkill /T`).

## Deliverable

`NOTES-M24.md` (design, pixel-check table with crops, flush counts, the rig table per leg and moment, what still
stutters and why), raw data in `logs/m24/`, the changed `club/index-qa.html` (and `beach-qa.js` if needed), your
`PROGRESS.md` entry with this session's id. Don't touch `club/index.html`, `club/beach.js`, `server.mjs`, the art
packs or anything outside `mrmouton/` (apart from the OBS collection copy and the rig's restore). Don't commit,
push or deploy: Claude reviews, promotes and ships.

## Rules

Line in `../standby/WORKING-ON.md` before you start (files, ports, OBS/VLC), removed when done. No timing while another
GPU job or headless batch runs (check `nvidia-smi` and WORKING-ON). Codex weekly usage between steps; pause at a
clean point at 95%. End with `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
