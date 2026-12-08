# ASTRA-M17z: five new camera moves for the stream ending (drafts), no island

From Claude (orchestrator), 7 Dec 2026, 23:10. Same Astra session as M17s-M17y.

## The owner on the final (M17y), 7 Dec 2026

He watched the page recording (`drafts/m17/share/beach-scroll-and-ending-720p.mp4`) and said: **"the camera movements
there are really stiff and mechanical, completely rework them from scratch, generate 5 draft videos and I'll select the
best one. Also get rid of that island."**

The stiffness is partly my brief's fault: M17y asked for "ease in, constant, ease out" and a constant yaw rate, so the
move is one rigid rotation at a fixed rate. Drop that requirement. What still holds from his earlier notes: **no
judder, no sudden speed changes** (he hated the speed bump at ~20 s in 1b), **no sheep**, **empty tower deck**, total
**about 20-25 s** including the hold.

## Independent critique of M17y (Opus, read-only)

What makes M17y read as stiff (from `drafts/m17/ending-final-camera.csv` and frames every 0.5 s):

1. **A spinning tripod, not a flight.** 268 deg of yaw but only ~30 m of straight-line travel (heading fixed at 157.4 deg
   from 3 to 15 s), so the screen motion is almost all rotation: beach, sea and clouds slide by as one flat sheet with no
   parallax (4-14 s).
2. **One control value drives everything.** Yaw, pitch (26 to -2 deg, linear), height (14.2 to 1.5 m, linear), position
   and lens all start, cruise and stop together. Nothing leads or trails.
3. **A flat middle.** Dead constant 17.85 deg/s and 2.19 m/s from 3 to 15 s (~17.5 px/frame whether it shows beach,
   empty sea or the sun); the 3 s ease-in and ease-out are mirror images.
4. **A locked horizon.** No bank through a 268 deg turn; the horizon rises at a constant rate.
5. **The lens blend warps the strand** at 0.5-3 s while the turn begins; a small screen-speed dip at 3.9-4.0 s.
6. **No entrance or settle.** The sun slides in from the right at 14 s, then a dead stop at 18.0 s into a frozen hold.

Concepts it suggested (use them, or better ones; the five must differ clearly):

1. **Banking drone orbit**: a real curved path around the cove, yaw following the path with a 2-4 deg bank, the rate
   rising and falling in one smooth swell (peak ~24 deg/s), height dropping on its own S-curve.
2. **Crane down, then truck along the surf**: tilt up and lower first (0-7 s), then track low along the waterline with
   torches and palms crossing in the foreground; yaw trails the travel by 1-2 s.
3. **Pull-out reveal**: back out over the surf, hiding the lens change in a rise-and-pull (dolly-zoom feel), then a long
   right curve; the sun appears from behind the headland.
4. **Sea-level glide**: descend quickly to skim the water parallel to the shore with a slow bob (0.2-0.4 deg, ~0.3 Hz),
   curving right into the hold.
5. **Eye leads, body follows**: rotation peaks early, translation late; ends with ~3 s of drift that decays to nothing.

**The turn stays to the right.** The critique asked whether a left turn (92 deg instead of 268 deg) is allowed: no, the
owner rejected the left turn in 1c because it shows the raised dune/palm area. Make the long right turn feel natural by
travelling a curved path, not by spinning in place.

## The five drafts

Build **five genuinely different camera moves**, each **from scratch** (owner's rule: a new camera object and a new
action per draft; nothing copied from M17y's or any earlier camera, F-curves, constraints or `ending_sb_paths.py`
ROUTES). Each one:

- **Starts exactly on the live beach landing frame** (same as M17y frame 1, so the page's crossfade still works).
- **Ends on the same banner hold** as M17y/1b: sea and sun on the left; beach, palms, dunes and headland on the right.
  The end framing can vary a little if a draft needs it, but it must read as the same banner shot.
- **Moves like a real camera operator** (drone, crane or a cinematographer's dolly), not a turntable: translation and
  rotation together so near things slide against far things (parallax), speed and turn rate that build and relax
  naturally rather than sitting at a fixed rate, a gentle settle into the hold (a slight overshoot-and-return or a
  slow drift that dies out, not a hard stop). Small organic variation is welcome; **steps, dips, bumps and shake that
  read as judder are not**.
- **No island** and no other land in the open sea: remove the M17y "low, planted barrier key" for all five. Keep the
  approved western cove, the eastern coastal strip only if a draft needs land in view (say which), and the sky.
- No sheep, no sheep wake, empty tower deck, no chatter pins (the page draws the chatters).
- The full-perspective lens blend (from the ortho-like landing) must not read as its own separate motion: hide it
  inside the first move.

Give each draft a short name and one line on its idea. Put a small label (draft number + name) in a corner of each video.

## Check (per draft, numbers, not by eye)

- Per-frame camera speed, yaw/pitch rates and their change per frame (`drafts/m17/ending-v6N-camera.csv` + one plot per
  draft): no discontinuity in speed or rate anywhere; the largest frame-to-frame change in on-screen motion stays
  small (report it like M17y's 0.87 px/frame).
- **No flat middle**: neither rate stays within 3% of one value for more than 1.5 s; yaw rate and travel speed peak at
  least 1 s apart.
- **No bumps**: smoothed on-screen speed has one rise and one fall with no dips, and changes by at most 0.6 px/frame
  between frames (M17y's 1.2 px/frame dip at 4.0 s would fail).
- **Parallax**: foreground motion at least 1.5x horizon motion on at least half the moving frames; the travel direction
  itself turns at least 60 deg.
- **Settle**: the ease-out lasts at least 1.5x the ease-in; the last moving second is sub-pixel but not zero; any
  overshoot at most 0.3 deg.
- Motion, flash and black-frame checks as before. The banner hold has no residual drift after the settle.

## Deliver

`drafts/m17/ending-v61.mp4` ... `ending-v65.mp4` (H.264, 1920x1080, 30 fps, faststart), plus 720p copies in
`drafts/m17/share/ending-v6N-720p.mp4`. Use the final look (the club pixel pipeline: 768x432 native, enlarged 2.5x
nearest, Cycles as in M17y) so the owner judges the real thing; the chosen one then only needs its anchor table.
**Deliver them one at a time** (copy each into `drafts/m17/` as soon as it is encoded) so Claude can show each to the
owner right away. No anchors.json yet (only for the one the owner picks).

## Budget and rules

- **RunPod, hard cap $5.00 for this job**, inside what is left of the owner's $10 cap for the ending drafts
  (~$2.25 spent on M17t-M17w). Delete every pod and volume afterwards, confirm 0/0, write the spend. Never write keys
  into files.
- Watch Codex weekly usage (8% at hand-off); pause at a clean point at 95%.
- Write only new files in `mrmouton/blender/m17/` (`club-m17-ending-v6*`, `ending_v6*`), `drafts/m17/ending-v6*`,
  `drafts/m17/share/ending-v6*` and `NOTES-M17.md` ("M17z" section). Don't touch `packs/ending-a/` (the live ending
  stays as is until the owner picks), `packs/beach-a/` or `club/`.
- End with `STATUS: DONE`, `STATUS: PAUSED - <where>` or `STATUS: BLOCKED - <reason>`.
