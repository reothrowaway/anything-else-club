# ASTRA-M24b: M24's edges match live at every zoom, then the stream-load rig again (A vs B)

From Claude (orchestrator), 9 Dec 2026. Follow-up in your M24 session (`codex exec resume`), GPT-6.2 Astra, high
effort, normal speed. Re-read `AGENTS.md`, the bottom of `PROGRESS.md` (my entries from 13:25 on), your own
`NOTES-M24.md` and `qa/terra-2/REPORT.md`.

Owner, 9 Dec 2026: "Do 1, 2 and 3", meaning: fix M24's edge shift (1), measure the new ending, statue stop and return
under the stream load (2), and fix the return hitch (3, done by Claude, see below).

## What changed since your baseline (Claude, live and in the QA copy)

The live files and your QA copies both carry these (your M24 changes in `index-qa.html` and `beach-qa.js` are kept;
don't revert mine):

- **Ending preload** (`beach.js`): `anchors.json` is parsed ~4 s after page load; the ending's video players are made
  when the trip down starts (was: all at the ending, your 312.6 ms gap).
- **Statue stop** (`beach.js`): the camera rests 10 s on the club, then scrolls to the Dear Leader Park monument
  (906, 1345) while zooming in 37.5%, holds 2 s, and zooms back out on the way to the beach (lands ~27 s after `beach`).
- **Return hitch** (`index.html`, `WARM_MS`): while the camera is at the beach the hidden club now draws a warm frame
  every 0.5 s instead of 1.5 s. Your 246.4 ms return gap was the club's own art frame ~6 s into the return paying GPU
  raster for pictures that had gone cold (traced headless: 55-60 ms in single `drawImage` calls; 0.75 s still cold,
  0.5 s and every frame clean). `?warmms=` sets the interval for tests. Live and pushed (be42d10).

## Part 1: the edges (only `club/index-qa.html`, and `club/beach-qa.js` if the beach needs it)

Your frozen comparison: B's grouped canvases match A at native resolution and at 1x camera zoom, but differ when
magnified (cart 10,154 px, wide 7,829, bar 4,339, beach 3,253, dance 666). You traced it to how Edge samples
differently sized/placed display canvases after the camera transform. Make B's display canvases sample like A's at
every zoom: for example the same origin and pixel grid as the per-piece canvases (snap each group's bounds to the
grid the pieces sit on, same size rounding, same `image-rendering`), or whatever your evidence points to.

- Target: **0 differing pixels** in all eight views of your frozen A/B/A comparison, plus the camera's closest zoom
  on the cart and on the bar (extra views). Same harness, same freeze.
- Keep the flush saving: report flushes per frame A vs B again (same trace method). If matching the edges costs most
  of the saving, say so with numbers.
- If 0 is not reachable, stop Part 1 with the evidence (which pixels, why) and run Part 2 on A only.

## Part 2: the rig again (owner's OK is in the standing rule)

Same rig, same rules and restore as your M24 baseline (OBS 30, 60, uncapped; his NVENC recording, VLC 4K HEVC from
`Z:` via game capture, real chat, two runs per leg, ABBA when B is in). Start only when the owner's OBS and VLC are
closed and no `blender.exe` runs; check `WORKING-ON.md` and `nvidia-smi` (no timing while another headless batch
runs). Never stream; leave 18770/18765/18790 alone. Your ports this time: 18780-18784 (Sol has 18785-18789).

Report, A and B side by side, the same phases as before, and these moments on their own lines:

1. **Beach trip**, with the statue zoom-in, the 2 s hold and the zoom-out as separate rows.
2. **Ending start**: the longest gap from the `ending` command to 5 s after the video shows (was 312.6 ms).
3. **Return to club**: the longest gap, and where it falls (was 246.4 ms in the return fade).
4. RAM, VRAM and the beach-stay frame times against your baseline (the 0.5 s warm frames cost a little at the beach).

Also note whether uncapped Edge still underflows the ending video's decoder.

## Deliverable

A new `## M24b` section at the end of `NOTES-M24.md` (edge fix, pixel table, flushes, the rig tables, what still
stutters and why), raw data in `logs/m24b/`, the changed `club/index-qa.html` (and `beach-qa.js` if needed), your
`PROGRESS.md` entry with the session id. Don't touch `club/index.html`, `club/beach.js`, `server.mjs`, the art packs
or anything outside `mrmouton/` (apart from the OBS collection copy and the rig's restore). Don't commit, push or
deploy: Claude reviews, promotes and ships.

## Rules

Your line in `../standby/WORKING-ON.md` before you start (files, ports 18780-18784, OBS/VLC), removed when done.
Codex weekly usage between steps; pause at a clean point at 95%. End with `STATUS: DONE` or
`STATUS: BLOCKED - <reason>`.
