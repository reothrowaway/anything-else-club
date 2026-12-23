# ASTRA-ST4: review of two reflections. Report only (23 Dec 2026)

Read `../standby/docs/workflows/review-and-qa.md`. You didn't build these. No edits, no server, no browser, no GPU, no commits.
Pictures in `logs/veh/sea4/`.

A. People mirrored in the sea (owner: "build them yeah"). `sr0.png`, `sr1.png`: the beach, 0.25 s apart; `sr-sun1.png`, `sr-sun2.png`: the same moment in Sunset; `sea-before.png`: before (other people).
B. The light below the sun in Sunset. Owner: "the distant one, the one closest to the sun, the camera moves but this reflection is static and looks more like part of the waves or ocean instead of a
   reflection". `old-NNN.jpg` before, `new-NNN.jpg` now; NNN = frame at 30 fps (015 to 030 are 0.1 s apart). Clip: `logs/veh/cap/sun-before-after.mp4`.

Done when: A. it reads as that person's reflection, starts at the waterline, fits the torch and lamp reflections and doesn't distract. B. the far light reads as sunlight glittering on water,
not as painted waves; it joins the nearer light without a visible step; no harsh flicker. Not part of this: the big soft patches close to the camera and the thin line across the water.

Answer in `logs/veh/REVIEW-ST4.md`, under 250 words: a verdict for A and for B, then at most 5 fixes with picture, place and what to change. "Nothing to fix" is a good answer. End with `STATUS:`.
