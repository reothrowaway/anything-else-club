# ASTRA-LT5: fixes after the review of the joined build (25 Dec 2026)

All parts are merged and your worktree now has the joined build. Independent review: `../light/reviews/review-lt4.md`, its pictures: `../light/qa/m1/`. Same session, same rules (LT3), only your own points, small local edits, no commits.
Another session measures speed: use one browser, only for the pictures you need, no timing, no loops of runs.

**LT3A, club** (`3d-crossfade.js`, `3d-party.js`)
1. Lights up: both fans need brighter, narrow cores so their crossing over the dance floor reads in the wide view (`up.png`: the left rig nearly disappears).
2. Blue crossing: narrower beam glow, so the checkerboard stays visible under it (`down-floor.png`, left tiles).
3. The round sheep-and-cat medallion is darker than in all four drafts: give its brass ring and figures the light of the moment (gold rim when the lights are up, a weak tint when down).

**LT3B, shore** (`3d-shore.js`, `3d-light.js`)
1. The umbrella shadows look like round purple holes (`beach.png`): flatter, softer toward the far edge, lighter, still joined to the pole. Also a little lighter: the solid block of the tower's shadow.
2. The crosswalk in the park (`trip05`, `trip06`): the lamp's reflection turns the white stripes into hard, flat yellow. Keep a soft warm reflection, stripes stay white. The thin bright yellow line along the curb: warm, not neon.

**LT3C, Sunset** (`3d-ending.js`, `3d-sunburst.js`)
1. **Must fix:** at 4 to 6 s tower, umbrellas, torches and stools throw two shadows at once, left (the beach picture) and right (your set). One shadow per object, all the way, forward and in reverse. Simplest: on the beach the set's shadows fall where the beach picture's do
   (direction in `3d-shore.js`: -32, -4 half-pixels per meter of height), and don't darken the picture's own shadows while both are drawn. Props' lit side and reflections shouldn't contradict it.
2. The palm shadows on the cove's sand (`s0034.png`) read as smeared stripes and blobs, not as palms. The draft shows clear trunks and fronds lying on the sand toward the viewer's right. Make at least the two nearest palms recognizable.

Deliver: before | after of each point next to your earlier pictures (`fix-<n>.png`), one paragraph in your notes. End with a `STATUS:` line.
