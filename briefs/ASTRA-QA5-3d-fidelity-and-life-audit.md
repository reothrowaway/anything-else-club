# ASTRA-QA5: visual fidelity and life audit of the 3D club and beach (report only)

From Claude (orchestrator), 12 Dec 2026. New job, new session: **GPT-6.3 Astra at high effort, normal speed**.

Owner, 12 Dec 2026: a session "in charge of adding more animations to the club and beach ... at the same time it will
focus on visual fidelity overall by examining everything and seeing if it's pixelated or looks wrong." This job is the
first step: an audit. **Do not fix or build anything.** Claude checks the findings, the owner picks what gets built,
and each pick becomes its own Astra build job later.

Read first: `AGENTS.md`, `../standby/AGENTS.md` (hard rules, "Working together", art workflow), `club/PLAN.md`
("Animation"), the bottom of `PROGRESS.md` (11-12 Dec: Q5A/Q5B/Q5C, R1, R3), `NOTES-R1.md` and its crops
`wt/r1/qa-out/soft-list.png` (read-only; don't write in `wt/`), `qa/astra-4/REPORT.md` (don't repeat its findings
unless they are still visible), `NOTES-Q5B.md`, `NOTES-Q5C.md` if present.

## The page

The 3D club is the default club page: `club/3d-test.html` + `club/3d-test.js` and `club/3d-*.js` (crowd, beach,
beach-life, life, mirror, occl, pieces, emotes, screen, shows2, shows-beach, quickdraw), model `club/art/club3d-c/`,
beach model `club/art/beach3d-a/`, beach pack `club/art/beach-j/r3/`. It renders at 1080p by default (Shift+P /
`?px=` for 1440p, 4K, 960x540). The art packs stay 960x540 pixel art; the owner's direction for the 3D club (R1, the
"Anything else?" sign and dance floor in `club3d-c`): **keep the pixel-art look and exaggerated reflections, but with
texture detail that holds up at 1080p and above**. Pixel art itself is fine; pixelation that reads as low resolution,
stair-stepped curves, smeared or blocky detail is not.

## Part 1: visual fidelity

Examine everything at the room camera (the page camera, director off, settled) and at the director's usual zoom-ins,
at 1080p first, then 1440p and 4K. Cover the club room, the street strip, the beach (go down with the panel's beach
trip), the trip itself, the return, the stream ending, and the shows while they run. Look for:

- bad pixelation: stair-stepped curves and rims, blocky or smeared textures, texture detail far below the screen
  resolution, aliasing or shimmer while the camera moves;
- wrong color: washed out, off-grade, pieces that don't match the room's look;
- mis-layering: things drawn over chatters that should be behind them (or behind that should be in front), name
  boxes or bubbles cut by props, sprites sinking into or floating above the floor;
- seams, z-fighting, gaps between pieces, flicker, popping (pieces appearing or vanishing, LOD or mip jumps),
  reflections that break or disagree with their source;
- anything else that looks wrong or cheap at stream size.

Start from R1's nine surfaces (floor medallion specks, LED board dot grid, bar canopy arcs, jukebox and DJ deck rims,
bottle shelves, door lamp shell trim, railings and globes, window reflection streaks, lounge seat backs) and the R1
reviewer's two (the curved purple stage steps, blocky floor-reflection streaks). Confirm or reject each, then find the
rest. For each finding: a native-resolution crop (1080p, plus 4K where it differs), where it is (screen position,
mesh/material/texture or file:line), the cause if you can tell (texture size, mesh tessellation, a page effect, sampler
settings, the 960x540 pack drawn into 3D), a fix direction and its rough size (page change, texture rebake, Blender
remodel), and how sure you are.

## Part 2: animation and life

List what already moves (`club/3d-life.js`, `club/3d-beach-life.js`, the shows, the crowd) against `club/PLAN.md`
"Animation" and what a real club and beach on a Miami night would show. Then rank **new** animation ideas for the
club, the street and the beach by how much life they add for the effort. Fit the owner's rules: add life (people,
staff, small motion, chat reactions), not lighting polish; no real people's likeness; the show's own mascots (the
fluffy sheep, the black cat) are fine; keep the pixel-art look. Note things on the PLAN list that are missing or only
half there in 3D (doors opening for chatters, palms swaying, awnings, clouds and stars, city window lights, aircraft
lights, wet-street shimmer, steam, rain shower, haze, spotlight sweeps, mixer LEDs, speaker cones...). Check what the
paddleboarders job (R2) adds so you don't propose it again (`briefs/ASTRA-R2-paddleboarders.md`; don't touch
`wt/r2`). For each idea: what it is, where, what triggers it (clock, wind, beat, chat), how it would be built (page
code, 3D mesh, Blender loop, sprite sheet), a rough size, and the risk (frame cost, occlusion).

## How to look

- Real chat only: `?everyone=1`, never `?demo=1` or fake floods. Let the room fill before judging it.
- Your own server: `CLUB_STATE=<your temp dir> node club/server.mjs <port>` on **18784-18786 only**. Claude uses
  18774-18777, the other session 18771-18773 and Astra R2 18780-18783 / 18787-18789. Never use or stop 18770, 18765,
  18790, 18778 (the owner's own 3D test server).
- Headless Edge only, through `tools/edgeguard.mjs`; the driver `drafts/q1/drive.mjs` (in Git Bash set
  `MSYS_NO_PATHCONV=1`). Read `tools/club-shot.mjs`, `tools/emote-*.mjs` and the R1 scripts in `wt/r1/blender-r1/`
  for ways to hold the camera, fix the beat (`beat=0`) and take native crops. New scripts go in `qa/astra-5/tools/`.
- Short clips for flicker, popping or motion: frames or mp4 made with `logs/m07/tools/ffmpeg.exe`.
- No perf pass. One GPU: before any timing check `nvidia-smi` for `blender.exe` (R2 may be rendering); a screenshot
  pass is fine while it renders.
- Stop every server and browser you start by exact PID (never `taskkill /T`) and check none are left at the end. Never
  drive the owner's apps (no computer use). No RunPod, no Blender renders, no OBS, no VLC. Hosted clubs: not needed.
- Codex weekly usage was 9% at the start. Check it (`bash ../standby/roxy3d/tools/codex-usage.sh`) every ~20 minutes;
  at 90% used stop at a clean point and write the report so far.
- Aim to finish within about 2 hours.

## Write

Only in `qa/astra-5/` and one `PROGRESS.md` entry at the bottom (append only, with the Codex session id). Never edit
`club/`, `briefs/`, `tools/`, `blender/`, `wt/` or anything else. Deliver:

1. `qa/astra-5/REPORT.md`:
   - **Fidelity findings**, ranked most visible at stream size first, each with its crop file, place, cause, fix
     direction, size and confidence. Say for each of R1's nine and the reviewer's two whether you confirm it.
   - **Animation ideas**, ranked by life added for the effort, each with trigger, build approach, size and risk;
     then the PLAN items still missing in 3D.
   - What you checked and found fine, and what you could not check and why.
2. `qa/astra-5/fidelity-sheet.png`: one contact sheet of the top fidelity findings (native crops, numbered as in the
   report, short caption each), readable at a glance.
3. `qa/astra-5/life-sheet.png`: one sheet with a still for each of the top animation ideas showing where it goes.

End with `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
