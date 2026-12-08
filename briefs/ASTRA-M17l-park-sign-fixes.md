# M17l: fix round on the Dear Leader Park monument (GPT-6.2 Sol)

From Claude (orchestrator), 7 Dec 2026. Same Sol session as M17k. The independent Opus review
(`reviews/review-m17k-opus.md`) gave **FIX(small)**: **do its five fixes** (WEOW face recognizable with the dark
glasses band, hair and goatee of the default frame; one readable subtitle line; pale buff cast stone with stone volume
instead of a marquee look; closed R glyphs; a short up-right shadow). Keep everything the review says works: layout,
footprint, spelling, the corridor clearance (don't let it grow toward the path), nothing else in the scene changes.

Also render the **night state** of the same view once (`drafts/m17/park-render-04-night.png`) so the lit star and
sign can be checked, not only the material switch.

Write only inside `mrmouton/blender/m17/`, `mrmouton/drafts/m17/`, `mrmouton/NOTES-M17.md` ("M17l" section). Work in
`blender/m17/club-m17-sunset-05.blend` (copy of -04). Before any render read `../standby/WORKING-ON.md` and check for
another `blender.exe` (if a timing/perf run is listed, wait); render on CPU. Don't run reviews yourself: Claude does.

Deliver: `drafts/m17/park-render-05.png` (sunset), `drafts/m17/park-render-04-night.png`,
`drafts/m17/park-sign-compare-02.jpg` (**1. Today (park-render-03)**, **2. ImageGen park-sign-draft-01**, **3. Blender
park-render-05**). Codex weekly usage is 87%: check at start, before each render and at the end; at 90% finish the
current step and stop; at 95% stop at once. End with `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
