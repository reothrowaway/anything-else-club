# ASTRA-M17y: the final stream-ending video (from 1d), with the chatter anchor table

From Claude (orchestrator), 7 Dec 2026, overnight. Same Astra session as M17s-M17w. The owner is AFK and asked for the
ending to be finished, QA'd and live by morning. 1d (`drafts/m17/ending-v01d.mp4`) met his points; an independent
review (Opus) gave FIX(small). This job makes the **final** version. Per the owner's rule, **build the camera move
fresh again** (a new camera and action, nothing copied from 1d's), keeping 1d's design: start on the live beach
landing view, turn right and come in from the sea side, one move (ease in, constant, ease out), end on the same
banner-style hold as 1b/1d (sea and sun left; beach, palms, dunes, headland right).

## Fix these (from the review)

1. **The open-water stretch**: 1d shows only open water and the cloud band for ~8 s (8.6-16.4 s). Keep it to **4 s or
   less** without breaking the constant rate: e.g. a path that keeps the shoreline at frame left longer, or a slightly
   higher constant yaw rate (stay under 20 deg/s).
2. **The orthographic-to-perspective blend** must finish inside the ease-in (0-3 s), not run its own S-curve to 9 s.
   Add a screen-space motion check (optical flow or tracked points per frame) next to the speed/turn-rate CSV, so the
   whole move is shown to be even on screen.
3. **The opening frame must equal the live beach**: render from the same production scene and look as the beach
   art pack (`packs/beach-a/`, made by the other Astra job M17x; read its `NOTES-M17.md` "M17x" section and manifest for
   the scene file), in the **club's pixel pipeline**: render the landing box at native 768x432 and enlarge it
   nearest-neighbor to 1920x1080 (2.5x, like the page at zoom 1.25), every frame. Verify frame 1 against the page's view
   of `packs/beach-a` (its sunset beach base cropped to the landing box (192,1800)-(1728,2664), enlarged 2.5x nearest):
   report the mean difference. **No chatter pins or grey figures** (the page draws the real chatters over the video).
4. **No sheep anywhere** (the page fades the sheep out on the live beach before it cuts to the video) and **no patch**
   where it was: render the water without it rather than painting it out. **Empty tower deck** (the lifeguard is a
   page-drawn random emote).

## The anchor table (new)

`anchors.json` so the page can draw the chatters over the video, frame by frame:
`{ "fps": 30, "frames": [ { "<key>": [x, y, scale, visible], ... }, ... ] }`, one entry per video frame, x/y = the
point on the 1920x1080 video where a chatter standing on that spot has their feet, scale = their size relative to
frame 1 (1.0 at the live landing view), visible = 0 when the point is out of frame or hidden behind scenery. Keys:
each `beach_spots` id from `packs/beach-a/scene.json` (e.g. `court-1`), `janny-1`/`janny-2` (its `janny_spots` in
order), `overflow-1` ... `overflow-N` (its `overflow_spots` in order), and `lifeguard` (its lifeguard anchor). Check
it: overlay dots from the table on ~6 frames (`drafts/m17/ending-final-anchors-check.jpg`).

## Deliver

`mrmouton/packs/ending-a/ending.mp4` (H.264, 1920x1080, 30 fps, under 30 MB, faststart) and
`mrmouton/packs/ending-a/anchors.json`, plus `drafts/m17/ending-final-camera.csv/.png` and a short 720p copy
`drafts/m17/share/ending-final-720p.mp4`. Motion, flash and black-frame checks as before. Render on **RunPod, budget
$7.00** for this job (tonight's $15 total; the pack job has the other $8); delete every pod and volume afterwards,
confirm 0/0, write the spend. Never write keys into files. Write only new files in `mrmouton/blender/m17/`,
`mrmouton/packs/ending-a/`, `drafts/m17/ending-final*` and `NOTES-M17.md` ("M17w" section for 1d too, then "M17y").
Don't touch `packs/beach-a/` or the M17x job's files. End with `STATUS: DONE`, `STATUS: PAUSED - <where>` or
`STATUS: BLOCKED - <reason>`.
