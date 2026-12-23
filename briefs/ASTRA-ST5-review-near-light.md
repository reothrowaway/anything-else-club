# ASTRA-ST5: review of Sunset's light close to the camera. Report only (23 Dec 2026)

Read `../standby/docs/workflows/review-and-qa.md`. You didn't build this. No edits, no server, no browser, no GPU, no commits.
Pictures in `logs/veh/sea5/`: `old-NNN.jpg` before, `new-NNN.jpg` now, NNN = frame at 30 fps (000 to 009 are 0.1 s apart); `earlier-16s.jpg`, `final-28s.jpg`, `final-36s.jpg` = now, other moments.
Clip, before left, now right: `logs/veh/cap/near-before-after.mp4`.

Owner: "Fix them": the light close to the camera was big soft patches that kept their shape, and a thin line ran across the water (old-084 to old-100, lower third).

Done when: 1. the near light reads as sunlight glittering on water, moving with it, no patches, ovals or repeats. 2. Far and near light are one reflection without a step or gap. 3. No line across the water.
4. Same look as the rest; no harsh flicker. Not part of this: sky, palms, sand, people, lettering.

Answer in `logs/veh/REVIEW-ST5.md`, under 200 words: verdict, then at most 4 fixes with picture, place and what to change. "Nothing to fix" is a good answer. End with `STATUS:`.
