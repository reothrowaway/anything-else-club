# ASTRA-VH2: review of the 17 vehicle models. Report only (22 Dec 2026)

Read `../standby/docs/workflows/review-and-qa.md`. You didn't build these. No edits, no server, no browser, no GPU, no commits.

The owner picked all 17 ImageGen drafts ("All 17, these are really good"). Claude built them in Blender; the page draws them live in three.js
on the club's street. Judge the pictures.

- `logs/veh/three-remakes.jpg` (today | draft | new, 1-5), `logs/veh/three-new-1.jpg` (6-11) and `three-new-2.jpg` (12-17) (draft | new)
- `logs/veh/club-0.png` to `club-8.png`: pairs of them in the real page at 1920x1080, `logs/veh/v-fly.png`: free camera, `logs/veh/trip.jpg`: during the trip to the beach
- `logs/veh/r1.png`, `r2.png`, `r3.png`: all of them on a plain wet road
- the full drafts: `drafts/vehicles/01.png` to `17.png`

Done when:
1. At street size every vehicle is recognized at once as its draft: shape, colors, signature part (fins, light bar, cone, sheep, jet ski, dance floor).
2. Light, outline and pixel look belong to the club. Reflections on the wet road are as bold as the club's.
3. Lettering is right and readable: TAXI, COP SLOP, DEAR VICE LEADER, CAFECITO, BAA EXPRESS.
4. Nothing floats, sticks through or is missing. Wheels stand on the road. Drivers sit right.
5. Sizes are right to each other, the lanes, the curb and the chatters.
6. 6 and 13 no longer look like one specific real car. (Changed on purpose, like the driver's side on 10 and 11.)

Not a fault: a real mirror shows the dark underside first; headlight pools are faint; small camera differences to the drafts.

Answer in `logs/veh/REVIEW-VH2.md`, under 500 words: verdict per vehicle (PASS / PASS WITH FIXES / FIX), then at most 10 differences, most important first, each with
picture, place and what to change. "Nothing to fix" is a good answer. End with a `STATUS:` line.
