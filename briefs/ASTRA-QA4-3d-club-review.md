# ASTRA-QA4: review of the 3D club and beach (report only)

From Claude (orchestrator), 11 Dec 2026. New job, new session: **GPT-6.3 Astra at high effort, normal speed** (owner,
11 Dec 2026: a session that "will go over the 3D version of the club and beach ... first of all compare it to the
regular version, see what's lacking compared to that one, and it will also look at the 3D club itself and see what it
lacks, what inconsistencies it has, and what could be improved, what could be added to make it look better").

Read first: `AGENTS.md`, `../standby/AGENTS.md` (hard rules, "Working together", performance rules), `club/PLAN.md`,
`README.md`, and the bottom of `PROGRESS.md` (everything from 10 Dec on: the 3D club's M43-M48 parity work and the
Quickdraw vote). The 3D notes: `NOTES-M43.md` to `NOTES-M48.md`, `NOTES-Q1.md`. Earlier reports of the 2D club:
`qa/sol-1/REPORT.md`, `qa/terra-3/REPORT.md` (don't repeat their 2D findings).

**Goal: a ranked, evidence-backed list of what the 3D version lacks, gets wrong or could do better. Do not fix
anything.** Claude checks each finding against the code and decides what to build.

## The two versions

- **Regular (2D) club, the reference**: `club/index.html` (pixel art pack `club/art/pack-m/`), the beach
  `club/beach.js` + `club/beach-life.js` (`club/art/beach-j/`), the stream ending (`club/art/ending/`), the panel
  `club/control.html`, the server `club/server.mjs`. Hosted at https://club.2-29-56-208.sslip.io/.
- **3D club** (the owner's chosen future, 11 Dec 2026): `club/3d-test.html` + `club/3d-test.js` and the modules
  `club/3d-*.js` (crowd, beach, beach-life, life, mirror, occl, pieces, emotes, screen, quickdraw), three.js 0.187
  in `club/vendor/three/`, models `club/art/club3d-b/` and the beach model the page loads. Hosted at
  https://test3dclub.2-29-56-208.sslip.io/. The same `club/server.mjs` and panel drive both.

## What to report

1. **What the 3D version lacks compared to the regular one.** Go through the regular club feature by feature and
   check each in the 3D page: room life and props, walkers (pathing, seating, groups, dancers, ranks, VIPs, Dear
   Leader / Dear Vice Leader), jannies (cpMOP penguins, mods only, always some mopping), names and bubbles (green
   Kick / blue DGG name boxes, bubbles as in DinkDonk), every show and event in the panel's list (run each), combos,
   confetti, the director and keys, looks/filters, the panel's settings and commands (do they all work and reach the
   3D page?), the beach trip down and back, the beach hangouts and life, the stream ending with live chatters, Alt+C
   and its hint, loading screen, help. For each gap: missing, partly there, or different, with evidence.
2. **The 3D club and beach on their own**: inconsistencies (art that doesn't match between club and beach, scale
   mismatches, sprites vs 3D geometry, lighting that disagrees with the baked look, reflections, occlusion/walk-behind
   errors, z-fighting, seams, popping, clipping through props, things floating or sinking), camera problems (zoom
   limits, framing, jumps), what looks cheap or unfinished at stream size (1920x1080 and 960x540), console errors and
   warnings, and anything that breaks with real chat over time.
3. **What could be added or improved to make it look better**, using what 3D allows that the 2D club can't
   (camera moves, real lights, depth, parallax, reflections, weather, motion), within the club's rules: keep the
   pixel-art look with exaggerated reflections everywhere (AGENTS.md), the owner's "add life" direction (people,
   staff, small motion, chat reactions), no real people's likeness. Rank by impact for the effort, and say roughly
   what each would take.

Judge it the way the owner sees it: the page with real chat (`?everyone=1` only, never `?demo=1` or fake floods), at
the wide view and zoomed in, at stream size. Compare matching screenshots of the two versions side by side where it
helps. Read the code to explain causes.

Performance only where it shows (a visible stutter, a show that drops frames); no full perf pass. Only time when no
other GPU job runs: check `nvidia-smi` for `blender.exe` and both `WORKING-ON.md` files (`../standby/WORKING-ON.md`).

Existing tools you may use (read them first): `tools/edgeguard.mjs`, `tools/club-shot.mjs`, `tools/club-cast.mjs`,
`drafts/q1/drive.mjs` (a headless Edge driver for the 3D page; in Git Bash set `MSYS_NO_PATHCONV=1` or `PAGE=/club/...`
turns into a Windows path). Write new scripts in `qa/astra-4/tools/`.

## Rules

- Your ports: **18780-18789** only (Claude uses 18771-18779; **18778 is the owner's own 3D test server, never touch
  it**). `CLUB_STATE=<your temp dir> node club/server.mjs <port>`. Never stop or use 18770, 18765, 18790. Add one line
  to `../standby/WORKING-ON.md` when you start (who, what, ports) and remove it when done.
- Headless Edge only, through `tools/edgeguard.mjs`; stop every server and browser you start by exact PID (never
  `taskkill /T`) and check none are left at the end. Never drive the owner's apps (no computer use). No RunPod, no
  Blender renders, no OBS, no VLC.
- The hosted clubs read-only: load the pages, never send panel commands to the main club; on the 3D Test Club at most
  a few harmless ones.
- Codex weekly usage was 90.0% at the start; the owner OK'd this job past the usual 90% stop (11 Dec 2026: "Run Astra
  anyway"). Check it (`bash ../standby/roxy3d/tools/codex-usage.sh`) at the start and every ~20 minutes, and at 98%
  used stop at a clean point and write the report so far, so the limit never cuts it off unfinished.
- Aim to finish within about 2-3 hours.

## Write

Only in `qa/astra-4/` (report, screenshots, short clips as frames or mp4 made with `logs/m07/tools/ffmpeg.exe`,
scripts, raw data) and one `PROGRESS.md` entry at the bottom (append only; with the Codex session id). Never edit
`club/`, `briefs/`, `tools/`, `blender/` or anything else. Deliver `qa/astra-4/REPORT.md`:

1. A feature table: regular club vs 3D (same / partly / missing / different), with evidence for each row that isn't
   "same".
2. 3D-only findings (inconsistencies and defects), ranked most visible first, each with where (file:line or area,
   screen position, time), how to see it, the evidence file, a fix direction, and how sure you are.
3. Improvement ideas, ranked by impact for effort, with a rough size for each.
4. What you checked and found fine, and what you could not check and why.

End with `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
