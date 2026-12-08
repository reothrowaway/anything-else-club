# ASTRA-M17c: beach draft, every reflection gets a real light

From Claude (orchestrator), 7 Dec 2026. Same session as M17/M17b. **Write only inside `mrmouton/drafts/m17/` and
`mrmouton/NOTES-M17.md`** (add an "M17c" section). No Blender, no RunPod, no page or server.

## The owner's note on draft-01

"The water reflections look good but don't make sense, there's reflections for lights that are not there ...
fireplace one makes sense but the others." His choice: **keep the strong reflection look and add the lights that cast
it**: tiki torches along the shore, string lights on the umbrellas, the tower's pink neon (a small neon sign on the
tower is fine). **No streak without a light above it.**

## What to make

`drafts/m17/draft-02.png`: draft-01 with only these changes (same 768x432 art grid at 1920x1080, same camera, layout,
props, chatters, name boxes, sunset light and palette):

- **Add the light sources**: a row of tiki torches with small flames planted along the wet-sand band and the
  waterline (spaced so they don't stand on chatter spots or block names), warm string lights on the three umbrellas,
  the tower's pink-neon trim glowing (optionally a small neon sign on the tower itself). No new structures; the
  approved layout stays.
- **Rebuild the reflections from those sources only**, by the club's rule: a streak is rooted at its light's foot on
  the wet sand or water and runs straight down the screen; higher lights cast longer streaks; streak color = the
  light's color (amber torches and fire, warm-white string lights, pink neon). **Remove every streak that has no light
  above it** (today's loose pink and cyan columns). The sunset sky may still tint the water as broad soft color
  bands, not as streaks. Dry sand stays matte.
- Fix the two garbled chatter sprites (near the frisbee lane and at the waterline) with clean emotes at their spots.

Check it yourself before you hand it over: for every streak in the water, name the light it belongs to (list them in
the notes). Notes section: what changed, the light-to-streak list, the ImageGen prompt (collapsed). One image only.

Check Codex weekly usage when you start (`bash ../standby/roxy3d/tools/codex-usage.sh`); at 95% used, stop at a clean
point. End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
