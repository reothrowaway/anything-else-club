# ASTRA-LT3C: Sunset "Sunburst"

First read `briefs/ASTRA-LT3-lighting-build.md` (rules for all). Worktree `wt/lt-sunset`, port 18782, pictures in `qa/lt-sunset/`, notes `NOTES-LT3C.md`.
Code: `club/3d-ending.js` only (plus a small own file if it helps). Target: `sunset-1.png` (that frame is about 27.6 s into Sunset).

- A golden fan of rays from the sun into a deep red and maroon sky, the horizon glowing gold; a broad, bright golden road on the sea that runs on into the wet sand along the shore; dark teal sea with golden crests; warm rim light on palms, rocks and grass;
  long palm shadows across the cove's sand toward the viewer's right; the sand deep orange instead of evenly bright.
- Sunset starts on the beach picture (`opening`, the `plate` uniform) and flies out over the sea to the cove. The beach gets the "Sea glass" look (pink sand, turquoise surf) in job LT3B. Call `litShore(color, stagePixel)` from `club/3d-light.js` on that picture with its `shoreUniforms`
  (today it returns the color unchanged), and let the light turn from there into Sunburst over the first part of the flight, smoothly, sky, sea, sand and props together. Reverse Sunset runs it backwards. No visible change of light within a second anywhere.
- The waves and glints on the sea got their movement right on 23 Dec 2026 after several rounds with the owner (`ROLLING_SEA`): keep how they move, change only their light. No line or pattern may slide with the camera.
- Chatters in Sunset keep their size, places and fades and stay readable against the darker sand. Fireworks in the sky still show. The end texts and the credits stay readable.
- `?ending=video` and the other switches keep working.

## Done when
1. At 27.6 s it has the mood of `sunset-1.png` at first glance. 2. Rays, road of light, wet sand and shadows all point back to the sun, in every frame of the flight. 3. Start and reverse have no jump in light. 4. Nothing bands, flickers or slides: check a strip of frames 0.1 s apart at 12, 18, 21.5 and 25 s.
5. `?lighting=old` is today's picture.

Deliver `qa/lt-sunset/`: `t0.png`, `t04.png`, `t10.png`, `t16.png`, `t21.png`, `t27.png`, `end.png` (1920x1080), a sheet of 12 frames over the whole flight, and one sheet draft | live at 27.6 s.
