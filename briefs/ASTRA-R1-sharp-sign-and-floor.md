# ASTRA-R1: a sharp "Anything else?" sign and dance floor in the 3D club (12 Dec 2026)

Model: GPT-6.3 Astra, high effort, normal speed. Orchestrator: Claude Opus 5.5. Owner's go: "All right, go ahead"
(12 Dec 2026).

Read first: `AGENTS.md` (this repo) and `../standby/AGENTS.md` (standing rules, art workflow), the end of
`PROGRESS.md`, `NOTES-M38.md` (how `club/art/club3d-b` was built from the M36 bakes). Since 12 Dec 2026 the 3D club
(`club/3d-test.html` + `club/3d-*.js`, model `club/art/club3d-b/club.glb`) is the default club page, rendering at 1080p
by default (1440p and 4K options).

## The owner's request

Screenshots (read-only): `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/drafts/r-owner/5.png` (dance floor),
`6.png` (the sign).

- Dance floor: "Does the dance floor lights, these squares, have like a diffused effect, or is it just that they're low
  resolution? ... if they are ... low resolution, then they should be updated to be more appropriate resolution."
- Sign: "The same thing about the anything else sign, that it looks kind of pixelated. I understand that it's the whole
  kind of idea of the scene, but also at the same time pixelated in a bad way."

Claude's reading: the surfaces were baked from the 960x540 club art and the model's samplers are linear (glTF
samplers 9729), so at 1080p and up each art pixel is 2x2+ screen pixels with a smeared edge: soft and stair-stepped at
once. The glow and halo are intended; the muddy edges are not.

## What to make

1. **The "Anything else?" neon sign**: the same design, color and tilt (already approved: don't redesign), with a clean
   tube edge and core at 1080p, still sharp at 4K. Keep its glow/halo and its reflections.
2. **The dance floor tiles**: the same pattern, colors and light animation, with crisp tile borders and clean light
   squares at 1080p (and 4K). Keep the reflections on and around it.
3. **A list (don't fix yet)** of other surfaces that look soft or stair-stepped the same way at 1080p (LED board, bar,
   jukebox, signs, ...) with a crop each, so the owner can choose what's next.

How is up to you (higher-resolution bake from the Blender source, a vector/procedural neon, per-texture sampler
choice, ...). The owner's direction for the 3D club: still the pixel-art club look, but with texture detail that holds
up at 1080p and above. Put the result in a new model folder (`club/art/club3d-c/`, with its manifest and SHA-256),
keep `club3d-b` as the rollback (`?model=`), and make the page load the new one by default only once it checks out.
Keep the scene's geometry, camera landmarks and lights the same (<= 0.5 px at the room camera), and watch load size and
frame cost (report both; the model is 39 MB today).

## Where you work

- Worktree `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/wt/r1`, branch `astra-r1`. Edit only files there (plus
  Blender working files under `wt/r1/blender-r1/`, ignored). Commit your own changes when they work if the sandbox
  lets you (`git add` exact files, never `-A`); if git refuses, leave them for Claude and say so. Don't push, merge or
  touch `main` or the other worktrees (`wt/r2`: Astra designing a stand-up paddleboarder; `wt/r3`: Astra fixing
  layering, transition and routing bugs in `club/3d-*.js`).
- Sources (main checkout, ignored by git, read-only: copy what you need into `wt/r1/blender-r1/`):
  `C:/Users/maxsp/Desktop/Angelthump_H264_4K/mrmouton/blender/m38/` (club3d-b builder `build_model.py`, verifier,
  compare script) and the M36 bakes it used (see `NOTES-M36.md`, `NOTES-M38.md`).
- Code: only the default model path in `club/3d-test.js` (tag `R1`) if you switch it; nothing else in `club/3d-*.js`.
- Test output: `wt/r1/qa-out/` (ignored). Notes: `wt/r1/NOTES-R1.md` (committed). Don't edit `PROGRESS.md`.

## How to check

- Server: `CLUB_STATE=<worktree>/qa-out/state node club/server.mjs 18784` from the worktree (ports 18784-18786 are
  yours; never touch 18770, 18765, 18790, 18778 or other ports). Real chat only (`?everyone=1`), never `?demo=1`.
- Headless Edge only (`tools/edgeguard.mjs`; driver `drafts/q1/drive.mjs` in the main checkout, env `BASE`, `PAGE`,
  `QUERY`; `MSYS_NO_PATHCONV=1` in Git Bash). `?px=` picks 1080p / 1440p / 4K.
- Deliverable images (one each, labeled): `qa-out/sign-compare.png` and `qa-out/floor-compare.png`: before (club3d-b)
  and after (club3d-c) at the room camera, 1080p full frame crop of the area plus a 4K crop; `qa-out/soft-list.png`
  for point 3. Frames with chatters show real chat: never commit them.
- GPU (RTX 3050, shared): before a Blender bake or render check `nvidia-smi` for another `blender.exe` (the
  paddleboard job may render); wait for it rather than running at the same time.
- No computer use, no owner apps. Stop your own servers, Blender and headless browsers by exact PID (never
  `taskkill /T`); check none are left on 18784-18786.
- Codex weekly usage: stop at a clean point at 90% used.

An independent Opus reviewer will compare before and after at room size; Claude relays its points to you in this same
session.

## Deliverable

`club/art/club3d-c/` + the default switch on branch `astra-r1`, the three images, `NOTES-R1.md` (method, sizes, frame
cost, what is open). End with one line: `STATUS: DONE` or `STATUS: PARTIAL <what is left>`.
