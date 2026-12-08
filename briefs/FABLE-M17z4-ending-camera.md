# FABLE-M17z4: the stream-ending camera move, built by Claude Fable 5.2 (high)

From Claude Opus 5.5 (orchestrator), 8 Dec 2026, ~02:00. The owner looked at Astra's draft 2b and said: **"The camera
movements are now fucked. We had this issue before. Have Fable 5.2 high do it."** So this move is yours.

## Context (read first)

- `mrmouton/AGENTS.md` (the rules for this project: rebuild camera moves from scratch, draft graphics for camera drafts).
- `NOTES-M17.md` sections "M17z research", "M17z", "M17z3" (how the five drafts and 2b were built), and the briefs
  `briefs/ASTRA-M17z-ending-five-moves.md` and `briefs/ASTRA-M17z3-ending-v62b.md` (the owner's notes and the targets).
- The videos: `drafts/m17/share/ending-v62-720p.mp4` (draft 2, the one the owner picked to work from) and
  `drafts/m17/share/ending-v62b-720p.mp4` (Astra's rework, rejected). Camera tables: `drafts/m17/ending-v62-camera.csv`,
  `drafts/m17/ending-v62b-camera.csv`. 100 ms contact sheets of v62: `drafts/m17/ending-v62-analysis/`.

## What the video is

A pre-rendered stream ending for a pixel-art club overlay. It starts **exactly** on the live beach landing view (the page
crossfades the live beach into frame 1, so frame 1 must stay as it is), drops low over the surf while looking back
along the shore at the club and park, turns **right** out over the sea, finds the sun, and settles on the held banner
shot: sea and sun on the left; beach, palms, dunes and headland on the right (the end framing of v62/v62b is approved).

## What the owner wants (his words, 8 Dec)

- v62's first ~7 s were "way too fast" (the drop/zoom-in and the camera going down); seeing the club in the back is nice.
- v62 had "dead air" from ~7 s to ~15 s (only sea and sky).
- He likes v62's speed when the sun comes into the shot, and the final settle into the banner shot.
- Length is free: 30-something seconds is fine if the move needs it.
- The turn stays **to the right** (he rejected a left turn earlier: it shows a raised dune area that doesn't fit).
- His rule: **build the move from scratch** (new camera, new action; nothing copied from an older camera's keys).

## Why v62b is "fucked" (Claude's measurement of `ending-v62b-camera.csv`)

- **The camera position zigzags from ~15.5 to ~21 s**: x goes 4.1, -0.0, -2.7, -2.6, 1.9, 6.0, 9.5, 8.0, 5.6, 2.6, -1.5
  and travel speed jumps 3.7, 8.7, 12.6, 2.3, 13.3, 11.5, 9.4, 14.2, 11.1, 14.2 m/s every half second. Its checks used a
  *smoothed* screen-motion number, which hid this.
- **A stall at ~5.5-6.5 s**: position frozen at (-2.5, -116.8) for about a second while the drop continues.
- **A near miss at ~10-12 s**: travel jumps to 6.2 m/s and the camera skims past the bonfire and the lifeguard tower
  (the fire fills the frame).
- The hold at the end is ~8 s (should be ~4-5 s).
- What v62b got right and should stay: still for the first ~1.5 s; the slow drop and tilt-up (~2-9 s); the club,
  park and palm line readable for ~5 s (~6-11 s); the shore and torches kept in frame so only ~2 s is plain sea; the
  sun entering at ~14 deg/s and the settle; no yaw rate above ~24 deg/s.

## The job

Design and build **one** new camera move (draft 2c) that does what the owner asked, smoothly:

1. Make the camera path **one smooth curve**: few control points, a single position spline, travel timed by arc length
   with one smooth speed profile (rise, cruise that varies gently, fall); aim (yaw/pitch) and roll on their own smooth
   curves with offset timing where it helps. No position reversals, no stalls, no per-key slow-downs.
2. Keep a safe distance from the bonfire, the tower, umbrellas, torches and palms (nothing passes closer than it would
   for a real drone shot; no prop fills more than ~1/4 of the frame).
3. Beats (approximate, adjust if the move needs it): still ~1-1.5 s; slow drop and tilt-up with the lens blend
   (ortho-like to perspective) hidden inside it; the look back at the club/park ~5 s; leave the shore with the coast
   in frame, at most ~2-3 s of sea only; sun entry at ~14 deg/s falling smoothly to 0; hold ~4-5 s. Total ~30-35 s.
4. **Check it with raw numbers, not smoothed ones**, per frame: camera position, travel speed, its per-frame change,
   yaw/pitch/roll rates and their per-frame change, and **screen motion measured from the rendered frames** (optical
   flow or tracked points, unsmoothed). Report the worst per-frame jump of each and where it is. No reversals of travel
   direction. Write `drafts/m17/ending-v62c-camera.csv` and a plot `ending-v62c-camera.png`.
5. Then **watch your own render frame by frame** (contact sheets every 100 ms) before delivering, looking for jerks,
   wobble, near misses and unfinished scenery (the grey park ground in v62 at ~2-3 s must not show; the beach has no
   sheep and the sea no island).

## Render: draft graphics

Render with a fast draft renderer (EEVEE at low settings, or Workbench/solid with scene colours), 1280x720, 30 fps, a
small "DRAFT 2c" label, H.264 faststart. Frame 1 should match the live beach landing view as closely as the draft look
allows. Use the **local GPU** with headless Blender only (`../standby/tools/blender-5.2.3-windows-x64/blender.exe -b ...`):
a draft-graphics render is faster here than starting a cloud pod. Before rendering, check that no other `blender.exe`
uses the GPU (`nvidia-smi`). Never open a visible Blender window and don't drive other apps (no computer use). ffmpeg:
`blender/m17/flight-work/ffmpeg.exe`. Python with PIL/numpy:
`~/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe -I`.

Start from the scene in `blender/m17/club-m17-ending-v62b-draft.blend` (it has the sheep-free beach, the finished park
ground and the scenery fixes), saved as a **new** file `blender/m17/club-m17-ending-v62c-draft.blend` with a new camera
and action; delete or disable the old cameras in your copy so nothing of theirs leaks in.

## Deliver

- `drafts/m17/ending-v62c.mp4` and a copy at `drafts/m17/share/ending-v62c-720p.mp4`
- `drafts/m17/ending-v62c-camera.csv` / `.png`, your 100 ms contact sheets in `drafts/m17/ending-v62c-analysis/`
- `blender/m17/club-m17-ending-v62c-draft.blend` and your scripts as `blender/m17/ending_v62c_*.py`
- A section "M17z4 (Fable)" at the end of `NOTES-M17.md`: the beats with times, the worst raw per-frame jumps, what you
  checked and what is still rough.

Write only those new files (plus that notes section). Don't touch `packs/`, `club/`, other drafts or other agents'
files. Don't use RunPod. End your report with `STATUS: DONE`, `STATUS: PAUSED - <where>` or `STATUS: BLOCKED - <reason>`,
and put the delivered video path and the worst raw jumps in the first lines of the report.
