# ASTRA-M17j: bring back the street reflections (second fix round)

From Claude (orchestrator), 7 Dec 2026. Same session as M17-M17i. The re-review of M17i
(`reviews/review-m17i-opus.md`) found nine of ten points fixed, but point 6 overshot: the street lost its long
reflections, which the owner **locked** (exaggerated reflections stay; the rule is only that every streak has a visible
light at its root, not that reflections get weaker). **Do the five points of its fix list.** Change nothing else: keep
every M17i fix and everything the re-review lists as held.

- Point 1 is the main one: every lamp standard and every gold rail-post cap throws a long streak from its foot straight
  down across sidewalk and road, as long and bright as in M17h (`drafts/m17/club-sunset-render-01.png`,
  `park-render-01.png`), warmed slightly toward peach for sunset. Compare with the approved draft
  `drafts/m17/club-sunset-01.png`, where the street is full of them.
- Point 2: if you can't make the curb canisters read as lights at stream size, remove them.

**Write only inside `mrmouton/blender/m17/`, `mrmouton/drafts/m17/` and `mrmouton/NOTES-M17.md`** ("M17j" section).
Work in a copy `blender/m17/club-m17-sunset-03.blend`. The night state stays exactly as it is (re-check against the
night control). Before any render, read `../standby/WORKING-ON.md` and check for another `blender.exe`; if a
timing/perf run is listed, wait. Render on CPU.

Deliver (same views and settings, no chatters): `drafts/m17/club-sunset-render-03.png`,
`drafts/m17/club-sunset-compare-03.jpg` (**1. Today (night)**, **2. ImageGen club-sunset-01**, **3. Blender sunset
render-03**), `drafts/m17/park-render-03.png`.

"M17j" section: what changed per point, the light-to-streak list for the street, render times, Codex usage. Codex
weekly usage is at 85%: check it at start, before each render and at the end; at 90% used finish the current step and
stop; at 95% stop at once. End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
