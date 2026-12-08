# SOL-M17z5: ten fresh ending moves, cheap drafts, owner picks one

For **GPT-6.2 Sol at xhigh effort** (owner, 8 Dec 2026: "6.2 sol xhigh"). Write only inside `mrmouton/`.

From Claude Opus 5.5 (orchestrator), 8 Dec 2026. Owner on draft 2c: "nah it's fucked". His reasons, in his words
(paraphrased only where speech-to-text garbled them):

- "It's not doing a fly-through from closer to the ground, going through the fireplace. It's kind of moving in place."
  (2c circles torch 5 for ~7 s and drops in steps; v62b flew low past the bonfire, and he liked that.)
- "You can literally see the backside of the hill, which has no textures." (the cove's dark cut bank, ~25-27 s, and any
  other back side of terrain).
- "A lot of things were changed from 62b ... something gets fixed, but something else gets broken. So we don't really
  advance." He no longer wants fix-rounds on one draft. He wants **ten different moves from the start, in cheap drafts**,
  and will pick the one that lands.

So this job is **breadth, not polish**: ten genuinely different choreographies, each simple, each passing the hard
checks below, rendered fast. Nothing gets tuned to death; the owner picks, and only then do we refine that one.

## Context

Read `AGENTS.md`, `NOTES-M17.md` (all M17z sections, especially "M17z4 (Fable)": how draft 2c was built and checked) and
`briefs/FABLE-M17z4-ending-camera.md`. Videos for reference: `drafts/m17/share/ending-v62-720p.mp4`,
`ending-v62b-720p.mp4`, `ending-v62c-720p.mp4`.

## Locked: every one of the ten drafts keeps these (the owner already approved them; don't break them)

1. Frame 1 is the live beach landing view (bonfire and torch 4 at their live positions, as in the v62c scene; the v62b scene has them moved, don't use it), held
   still ~1-1.5 s.
2. The camera **travels**: a fly-through, always moving forward along its path. **No orbiting or circling in place**,
   no hovering, no stepwise drops. One path, one speed profile (rise, cruise, fall).
3. **Low to the ground**: after the opening drop the camera flies low (roughly 1.5-4 m) over the sand and surf, and
   passes **close by the bonfire / through the fire area** (flames may sweep through the edge of the frame for a
   moment; the camera must not clip through geometry: flames are fine, logs, seats, torches, tower and palms are not).
4. The club and park in the back are seen for a few seconds early on (he likes that).
5. The turn goes **right**, out to sea, and the sun comes into shot at about v62's speed (~14 deg/s, falling smoothly).
6. It ends on the approved banner shot (sea and sun on the left; beach, palms, dunes and headland on the right) and
   holds ~4-5 s. Total ~30-37 s.
7. **Never show the back side of anything**: no untextured or dark terrain backs (the cove cut bank at 2c's 25-27 s),
   no flat grey ground, no backdrop edges, no prop backs that were never finished. Make this an automated check: a
   material/ID pass (or face-normal/backface pass) that flags those surfaces, counted on every frame; a draft with any
   flagged pixels is re-pathed before it is shown. If a back side can only be avoided by a large detour, you may give
   that surface the neighbouring material in the draft scene and say so.
8. Smooth by raw numbers (as in M17z4; `blender/m17/ending_v62c_check.py` is a working example): no travel-direction reversals, no stalls inside the move, no per-frame jumps
   in speed or turn rate, nothing nearer than a real drone would fly. Automate it; don't show a draft that fails.

## Free: what should differ between the ten

Path shape, height profile within "low", which side of the bonfire and the tower it passes, how long it stays with
the club, where the turn to sea starts, how wide it swings before the sun, the pacing of each beat, whether it skims
the surf or the sand. Make them **really different** (not ten variations of one curve), and keep each one simple:
a handful of control points, one spline. Draft 01 should be the closest to v62b's route (low past the fire), done
cleanly; the other nine explore.

## Build and render

- Start from `blender/m17/club-m17-ending-v62c-draft.blend` (Fable's 2c scene) (props at live positions, sky wrap fixed), saved
  as **new** files; each draft gets its own new camera and action (no keys copied from older cameras, including 2c's).
- **Cheap draft graphics**: Workbench (solid, scene/material colours) or EEVEE at the lowest useful settings,
  **640x360**, 30 fps, a small label "DRAFT 3-NN" in a corner. Speed matters more than looks: the motion is what gets
  judged. Local GPU, headless Blender only (`../standby/tools/blender-5.2.3-windows-x64/blender.exe -b`), check
  `nvidia-smi` first, never a visible window, no computer use, no RunPod.
- ffmpeg: `blender/m17/flight-work/ffmpeg.exe`. Python: `~/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe -I`.

## Deliver

- `drafts/m17/share/ending-d3-01-360p.mp4` ... `ending-d3-10-360p.mp4` (H.264 faststart).
- One overview `drafts/m17/share/ending-d3-overview.jpg`: a strip per draft (one frame every 2 s) so the ten routes
  can be compared at a glance, plus a top-down map `ending-d3-paths.png` of the ten paths over the beach with the
  bonfire, tower, torches and palms marked.
- Per draft: camera CSV in `drafts/m17/ending-d3/` with the raw checks and the back-side pixel count per frame.
- Scripts as `blender/m17/ending_d3_*.py`, scenes as `blender/m17/club-m17-ending-d3-NN-draft.blend` (or one .blend with
  ten cameras, your choice).
- A section "M17z5 (Sol): ten drafts" at the end of `NOTES-M17.md`: one line per draft (what makes it different,
  length, closest pass to the fire, worst raw jump), and anything you changed in the draft scene.

Write only those new files plus that notes section. Don't touch `packs/`, `club/`, other drafts or other agents' files
(another Claude session is editing `club/beach.js` and `club/index*.html` right now). Another Sol job (M19: `packs/beach-c`,
`blender/m18`, `blender/m19`) may render on the same local GPU: check `nvidia-smi` before each render batch and wait for
any other `blender.exe` instead of running two at once. Stop only your own processes, by exact PID. Pause at a clean
point if Codex weekly usage reaches 95%. Report with the share paths and a one-line summary per draft first, then `STATUS: DONE`,
`STATUS: PAUSED - <where>` or `STATUS: BLOCKED - <reason>`.

## Addendum (owner, 8 Dec 2026, ~03:40): drafts in Godot, live viewer, not Blender videos

Claude stopped your first minutes on this job (nothing written) for one owner change. The owner: "what we actually did for
these drafts to be made quickly was running these camera movements in Godot." He picked that. This **replaces the
"Build and render" and "Deliver" video parts above**; the locked list, the free list and the checks stay as they are.

This is the workflow the owner agreed for DinkDonk on 7 Nov 2026 (`../standby/roxy3d/godot-spike/WORKFLOW.md`):
**Godot = quick drafts that the owner watches live; Blender = the final**, with the camera path carried over as JSON.

- **Engine**: Godot 4.7.2, `../standby/tools/godot-4.7.2/Godot_v4.7.2-stable_win64.exe` (use it, don't change it).
  Read `../standby/roxy3d/godot-spike/` for working examples (`export_lobby_v2.py` Blender to glTF, `main_v97.gd`,
  `live_view.gd`, `run-live.bat`, `tools/qa-fly/campath.py` in `../standby/`), read only; never write in `../standby/`.
- **Scene**: export `blender/m17/club-m17-ending-v62c-draft.blend` once to glTF with headless Blender (scene colours,
  the sun/sky panorama, sea, surf, torches with their fire, bonfire, tower, palms, park, the club in the back). It
  doesn't need Cycles quality; it needs to read like the beach so the owner can judge the moves. The first view should
  resemble the live landing view.
- **Project**: a new Godot project in `mrmouton/godot/ending-d3/` (project.godot, scene, scripts, the glTF and the ten
  paths). Each path is a JSON file in **Blender coordinates** (per-frame position, aim, lens at 30 fps, plus the few
  control points it came from), so the picked one ports back to Blender unchanged.
- **Live viewer for the owner**: `mrmouton/godot/ending-d3/run-ending-drafts.bat` (Forward+, 1600x900 window, like
  `run-live.bat`). Keys: **1-9 and 0** pick draft 01-10, **Space** play/pause, **R** restart from frame 1, **Left/Right**
  scrub, **Tab** free fly, on-screen draft number, time and a progress bar, keys listed on screen. Each draft plays
  in real time at its true speed.
- **Never open a Godot window yourself** (owner rule, 14 Nov 2026): every check runs with `--headless` (load the scene,
  play all ten paths, compare camera transforms/JSON, exit). Only the owner starts the .bat. No preview videos.
- **Checks** stay automated and run before you report: the raw smoothness and clearance numbers per path (from the
  JSON), and the back-side check. For the back-side check you may render tiny Workbench ID frames of each path in
  headless Blender (not delivered) or project the flagged faces in Godot headless; your choice.
- **Deliver**: the project and .bat above, `godot/ending-d3/paths/d3-01.json` ... `d3-10.json`, the top-down map
  `drafts/m17/share/ending-d3-paths.png`, per-path check CSVs in `drafts/m17/ending-d3/`, scripts as
  `blender/m17/ending_d3_*.py` and in the project, and the NOTES-M17 section (one line per draft as above). No mp4s.
- Write access: `godot/ending-d3/`, plus the files listed above. GPU: Godot headless barely uses it, but headless
  Blender batches still wait for any other `blender.exe` (the Sol M19 job).
