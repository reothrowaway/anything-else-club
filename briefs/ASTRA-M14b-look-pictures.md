# ASTRA-M14b: one ImageGen picture per look suggestion

From Claude (orchestrator), 7 Dec 2026. Same session as M14 (your review is done and frozen; don't edit it).
**Write only inside `mrmouton/suggestions/look-01/after/`.** No page, art pack, server, Blender, browser or RunPod.

## What to make

Both reviewers' suggestions are in `suggestions/look-01/index.json` (`id`, `by`, `rank`, `title`, `start`) with the
full text in `suggestions/look-01/fable-review.md` (Fable, ids F1...) and `suggestions/look-01/astra-review.md`
(yours, ids A1... in your rank order). For **every** entry make **one** picture with the built-in ImageGen tool that
shows the club with **only that change applied**, so the owner can see what the idea means:

- Start from the entry's start still `suggestions/look-01/before/<start>/shot.png` (1920x1080, real chat, filters
  off). Same camera, framing, layout, props, chatters, name boxes and bubbles, lighting mood, and the pixel-art look
  (960x540 native, hard 2x2 pixel blocks, nearest-neighbor). Keep the locked look: exaggerated ray-traced reflections
  everywhere, magenta/cyan neon, night, wet street. No likeness of real people; MrMouton = "Dear Vice Leader",
  Destiny = "Dear Leader"; never "The Cringe Crew".
- Keep everything outside the change pixel-identical: composite the ImageGen result back onto the start still
  through a mask of the changed area (as in M08), then snap it to the 2x2 pixel grid. If a change is motion (a loop
  or an event), show one representative frame of it.
- Save `suggestions/look-01/after/<id>.png` (1920x1080). One image per entry, no variants, no close-ups or extras.
- `suggestions/look-01/after/NOTES.md`: per id, one line on what the picture shows and anything it can't show (for
  example motion), plus the ImageGen prompt in a collapsed block.

Check Codex weekly usage before you start and every few pictures (`bash ../standby/roxy3d/tools/codex-usage.sh`);
at 95% used, stop at a clean point and say which ids are missing. End with one line: `STATUS: DONE` or
`STATUS: BLOCKED - <reason>`.
