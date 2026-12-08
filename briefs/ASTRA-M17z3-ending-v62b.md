# ASTRA-M17z3: ending draft 2b ("Surf Crane", reworked)

From Claude (orchestrator), 8 Dec 2026, ~00:40. Same Astra session as M17s-M17z.

## The owner's pick and notes (8 Dec 2026)

He picked **draft 2, "Surf Crane"** (`drafts/m17/ending-v62.mp4`) to work from: "none of them are perfect, but this one
maybe we can work with." His notes:

- **The first ~7 s are way too fast**: the zoom-in and the camera going down. "You can also see the club in the back,
  which is nice, but that camera movement is way too fast." Slow that first part down.
- **Dead air from ~7 s to ~15 s.**
- **Keep**: "I like the camera speed when the sun is coming into the shot, and the final shot gets established into the
  beach on the right and the sunset on the left. That's fine."
- **Length is free**: 25 s was never a rule. "You can extend this to the 30-something second mark ... we shouldn't be
  constrained that much about time if that compromises the camera movement."
- His standing rule still holds: **rebuild the camera move from scratch** (a new camera object and a new action; no keys,
  F-curves or samples copied from the v62 camera). Use v62 only as the reference for the start frame, the look back at
  the club, the sun-entry segment and the end frame.

## What Claude measured on v62 (frames every 100 ms + `drafts/m17/ending-v62-camera.csv`)

Sheets: `drafts/m17/ending-v62-analysis/sheet_0s.jpg`, `sheet_8s.jpg`, `sheet_16s.jpg` (one row = 1 s).

| Time | What happens | Camera |
|---|---|---|
| 0-1.5 s | slight push on the landing view | speed up to 6.9 m/s by 1.5 s |
| 1.5-4.0 s | **drops and tilts up**; lens goes ortho to perspective (1.5-3.5 s); the club and park line appear at the top 2.4-4.2 s | height 9.0 to 2.9 m (~2.5 m/s down), pitch 20.6 to 5.0 deg, speed peak **7.3 m/s at 2 s** |
| 4.0-6.3 s | low along the surf, the palm line recedes left; the turn whips | yaw rate peak **32.8 deg/s at 5.5 s** |
| **6.3-12.8 s** | **only sea and clouds (6.5 s of dead air)** | yaw 90 to 230 deg at 27 to 14 deg/s |
| 12.9-~21 s | sun enters frame right (12.9 s), centred ~14 s, headland ~14.6 s, beach and palms, settle | yaw rate ~14 deg/s at 12.9 s falling smoothly to 0 by ~21 s; screen speed ~22 px/frame falling to 0 |
| 21-25 s | still hold | |

So the owner's "first 7 s" is the descent + tilt-up + lens blend packed into 1.5-4 s and the whip turn at 4-6 s.

## Independent critique (Opus, read-only)

It confirms the owner's reading and sharpens it:

- **The drop is crammed into ~1.2-3.6 s**: lens blend 0.02 to 1.00 (0.16 to 0.86 in 1.8-3.0 s alone), pitch 22.5 to
  7.1 deg (peak -7.2 deg/s at 1.8 s), height 9.9 to 3.6 m (sinking ~3 m/s at peak), path speed peak 7.4 m/s at 1.8 s.
- **The pan starts before the drop ends**: yaw 8 deg/s at 3.0 s, peak 32.9 deg/s at 5.7 s with the camera at 1.7 m over
  the surf; screen motion also peaks at 5.7 s (41.6 px smoothed). The fastest part of the video is the end of the drop.
- **The club is on screen only ~2.3-4.5 s**, exactly the fastest stretch.
- **Dead air 7.0-12.9 s** (5.9 s of only sea, sky, clouds; from 6.3 s only a thin strip of beach at the left edge);
  yaw covers ~128 deg (95 to 223) in that time, slowing 25 to 14 deg/s.
- **Sun enters at 12.9 s at 13.9 deg/s**, headland ~14.6 s, still by ~21.5 s, 3.5 s held.

Its timing targets (use them as a starting point; the result counts):

- 0-1 s: hold the landing view (so the page's crossfade lands on a still frame).
- 1-9 s, the drop: lens blend spread over ~4 s (e.g. 1.5-5.5 s); pitch 26 to ~7 deg by ~8 s, no faster than 3.5 deg/s;
  height down to ~2 m by ~9 s, sinking no faster than 1.5 m/s; path speed at most 4 m/s; yaw at most 8 deg/s until ~8 s.
- 6-11 s, the look back at the club: drift **west** during the drop (v62 drifts east to x = +20) so the camera looks back
  along the shore at the club at a bearing of ~90-100 deg; the club on screen for **at least 5 s** with yaw at most
  10 deg/s and screen motion at most ~25 px/frame.
- 11-15 s, the sea crossing: fly along the waterline so the eastern beach stays at the left edge until yaw ~130 deg
  (leaves ~92 deg of sea-only yaw instead of 128); cross it in at most ~4 s with yaw at most ~26 deg/s.
- From the sun entry on: v62's 12.9-21.5 s profile (13.9 deg/s entry, ~8.6 s settle), starting around 15 s; then hold.
- **Not taken**: its "turn counterclockwise across the beach" alternative. The owner rejected the left turn in 1c (it
  shows the raised dune/palm area). Keep the right turn.
- **Not taken literally**: "reuse the v62 segment unchanged". The owner's rule is a new camera; match the segment's
  numbers instead.

Other things a viewer would notice in v62 (fix those that the new path still shows):

- 2.3-4.5 s: the park ground behind the palms and the club is flat, untextured grey-green (point 5 below).
- 2.4-3.4 s: a dotted moire patch in the sand right of the cones, centre frame (old sheep holdout or a scroll
  rectangle?).
- 3.0-4.0 s: a hard-edged flat pink strip on the horizon behind the palms (backdrop edge).
- 13-17 s: the sun's glitter path smears into streaks while the camera pans.
- 16.5-18 s: the foam entering bottom right reads as loose white squiggles, not surf.
- ~17 s: one untextured water triangle at the bottom centre.

Its frames: `%USERPROFILE%\AppData\Local\Temp\claude\s\638257118968\scratchpad\critique62\` (f2.6, f3.3, f6.6, f17.0 .png).

## Draft 2b: what to build

1. **Opening, slower** (about twice as long as v62's 0-6 s, i.e. ~9-12 s for the part up to leaving the shore): the
   push, the descent and the tilt-up as one calm move, peak travel well under v62's 7.3 m/s (aim ~3-4 m/s), descent
   rate ~1 m/s or less, the lens blend hidden inside it. Let the **look back at the club** (the club, the park and the
   palm line at the top of frame) be readable for ~3 s instead of v62's ~1.8 s, still moving (no stop).
2. **No dead air**: between leaving the club view and the sun entering, **at most ~2-3 s of frame with only sea and
   sky**. Do it with the path, not with a faster whip: keep the shoreline/palms in frame longer while turning (curve
   the path so the coast stays at frame left/right), let the sun come in earlier, or turn less on open water. No yaw rate
   above ~25 deg/s anywhere; one smooth rise and fall, no dip or step.
3. **From the sun entering to the end: keep v62's feel.** Match its profile: from the sun's first appearance at the
   frame edge, the yaw rate starts around 14 deg/s and falls smoothly to 0 over ~8 s, screen speed ~22 px/frame
   falling to 0; the same banner end framing (sea and sun left; beach, palms, dunes, headland right). Report the
   difference against v62's 12.9-21 s segment (rates within ~10%).
4. **Hold** ~4-5 s at the end. Total length whatever the move needs, likely ~30-35 s.
5. **The grey ground**: in v62 at ~2-3 s the area behind the park palms is plain grey, untextured ground. In 2b every
   frame must show finished scenery there: either finish that ground (continue the park lawn, promenade and planting in
   the same look) or frame so it stays hidden; verify with an object-ID or mask check on every frame, not by eye.
6. Fix the other critique items the new path still shows (moire patch, backdrop edge, smeared glitter, scribbly foam,
   the water triangle), or say why one can't be fixed in a draft.
7. No sheep, no island, empty tower deck, first frame = the sheep-free live beach (`packs/beach-b/`), no chatter pins.
8. The numeric checks from the M17z brief still apply (no flat middle, no bumps, settle). Also write the timeline table
   above for 2b (when each beat happens) and the per-frame CSV + plot.

## Deliver

`drafts/m17/ending-v62b.mp4` (H.264, 1920x1080, 30 fps, faststart, final look like v62) and
`drafts/m17/share/ending-v62b-720p.mp4`, plus `drafts/m17/ending-v62b-camera.csv/.png`. Render on **RunPod, cap $3.00**
for this job (inside the remaining M17z $5 cap: $0.70 spent). Delete every pod and volume afterwards, confirm 0/0, write
the spend. Never write keys into files. Write only new files in `mrmouton/blender/m17/` (`*v62b*`), `drafts/m17/ending-v62b*`,
`drafts/m17/share/ending-v62b*` and `NOTES-M17.md` ("M17z3"). Don't touch `packs/`, `club/` or the other drafts. Watch
Codex weekly usage (10% at hand-off), pause at 95%. End with `STATUS: DONE`, `STATUS: PAUSED - <where>` or
`STATUS: BLOCKED - <reason>`.

## Addendum (owner, 8 Dec 2026, ~01:00): draft graphics, not the final look

Claude stopped this run while you were still designing (nothing rendered, no pods) for one owner change: **camera
drafts are rendered with draft graphics** ("Blender has this draft mode ... basic graphics, just so this is done
faster"). This overrides "final look like v62" in Deliver above.

- Render 2b with a **fast draft renderer**: EEVEE (low samples, no heavy effects) or Workbench/solid with scene colours
  (material or texture colour, simple lighting), whichever renders fastest while the sun, sea, shore, club, palms and
  the banner framing stay readable. Skip the club pixel pipeline (768x432 + 2.5x nearest) for drafts; 1280x720 or
  960x540 at 30 fps is enough. A small "DRAFT" label in a corner.
- Motion is what the owner judges: same camera, timing and framing as the final will have. The grey-ground and other
  scenery checks still apply to what the camera sees (mask check), even if the draft look hides texture detail.
- Render wherever is quickest: RunPod per the house rule (cap $3 unchanged) or, if EEVEE needs a display and RunPod
  can't run it headless, the local GPU (check that no other job uses it first). Say which and why in the notes.
- The final look (Cycles, pixel pipeline, anchors) comes only after the owner approves the move.
