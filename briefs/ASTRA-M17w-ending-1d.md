# ASTRA-M17w: ending draft 1d = 1b, faster, smooth, no sheep, no visible seam

From Claude (orchestrator), 7 Dec 2026. Same Astra session as M17s-M17v. Draft 1c (turn left) is rejected.

## The owner on 1b and 1c (7 Dec 2026)

- **1b is the best one; keep its right turn.** "If you pan to the right you actually come in from the sea, so you never
  end up seeing" the dune (1c's turn left showed the raised dune/palm area, which has height and doesn't fit the flat
  beach).
- **Too long**: "45 seconds, way too much"; make it a little faster.
- **No sheep at all** in this transition (no detour to it, and not in the frame).
- **No speed change**: "around 20 seconds, when it starts panning to the right a little bit quicker to the sunset ...
  that's a little bit juddery, because it's going from one panning speed into another, and it shouldn't do that."
- **The seam**: "you can kind of see the left side part ... it has no texture, so it's invisible ... you just need to
  go with the camera a little bit further, and the camera would not be able to see this part."

## What Claude measured on 1b

Frames every 200 ms: `drafts/m17/ending-v01b-analysis/sheet_<N>s.jpg` (one row per second) and
`zoom_25-27.png`. Camera path recomputed from `blender/m17/ending_sb_paths.py` with the M17u poses:

- Keys at 0 / 10 / 20 (sheep) / 23.5 / 27.5 / 33 s, then a **12 s static hold to 45 s**. The monotone Hermite
  interpolation slows near every key: speed 1.5 m/s at 10 s, 2.7 at 16 s, **1.7 at 20 s, then 4.9 m/s at 22 s**;
  yaw rate **12 deg/s at 20 s jumping to 20 deg/s by 21.5 s** (61 deg of turn between 20 and 23.5 s versus 94 deg in the
  10 s before), then dips again at 23.5 and 27.5 s. That is the judder the owner sees at ~20 s.
- 20-21.2 s the view swings off the sheep onto open water; 21-25 s is plain water while the horizon rises.
- **The seam** (25-27 s, right side of frame, see `zoom_25-27.png`): the near end of the coast extension shows as a
  floating sand spit with the old beach's teal water under it and a raw orange edge where the extension mesh ends.

## Draft 1d

- Same start (the live beach landing view) and **the same final framing as 1b** (sea and sun left, beach, palms,
  dunes and headland right), reached by **turning right, approaching from the sea side** as in 1b.
- **Remove the sheep** from this transition (hide it for the whole video) and drop the sheep key.
- **One continuous move with no speed changes**: few keys (start, maybe one mid pose, the end), and time the curve so
  speed and turn rate rise smoothly once at the start, stay even through the middle, and settle once into the hold
  (ease in, constant, ease out; no slow-downs at intermediate keys). Check it numerically: write per-frame speed and
  yaw rate to `drafts/m17/ending-v01d-camera.csv` and a small plot `ending-v01d-camera.png`; no step or dip anywhere
  between the ease-in and the ease-out.
- **Shorter**: total about 25-30 s, of which the closing hold is about 6-8 s (say what you chose).
- **Keep the camera far enough out** that the extension's near end (the seam) is never in frame; verify on every
  frame (an object-ID or holdout mask check, not by eye) and report the result.
- Leave the tower deck empty (the lifeguard is a page-drawn random emote).

Render on RunPod (1080p30, draft look, same motion/flash/black-frame checks), deliver `drafts/m17/ending-v01d.mp4`.
**The $10 cap covers M17t-M17w together** ($1.82 spent); delete every pod and volume afterwards, confirm 0/0, write the
spend. Write only new files in `mrmouton/blender/m17/`, `drafts/m17/ending-v01d*` and `NOTES-M17.md` ("M17w"). Don't
touch the running M17r job's files (`club-m17-flight*`, `flight-*`) or the local GPU (M17r uses it). End with
`STATUS: DONE`, `STATUS: PAUSED - <where>` or `STATUS: BLOCKED - <reason>`.

## Owner's rule for camera moves (7 Dec 2026), overrides anything above that suggests editing 1b's path

"When suggesting changes before to these transitions, one of the issues that kept flaring up is that [the] changes in
the camera movement specifically, since they're really delicate, would get intermixed between the old camera movements
and everything, and it would result in some jerky movements that were a pain to fix. So the best idea might be to try
to **remake all the movements** instead of taking them and just correcting the things that I told you."

So for 1d: **build the camera move from scratch.** A new camera object with a new action (no copied keyframes,
F-curves, constraints, drivers or keys from `M17s 01 | Low drift` or `ending_sb_paths.py` ROUTES), designed as one move
from the live landing view to the 1b end framing. Use 1b only as a reference for the start frame, the end frame and
the idea (turn right, from the sea side). In the notes, prove the old camera and its action are not used by the
render (scene camera name, action name, keyframe count) and include the per-frame speed/turn-rate check.
