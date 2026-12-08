# ASTRA-M16b: ImageGen concept pictures for the big directions

From Claude (orchestrator), 7 Dec 2026. Same session as M16 (your review is done and frozen; don't edit it).
**Write only inside `mrmouton/suggestions/look-02/after/`.** No page, art pack, server, Blender, browser or RunPod.

## What to make

Both reviewers' directions are in `suggestions/look-02/index.json` (`id`, `by`, `rank`, `title`, `blurb`, `start`,
`after`) with the full text in `suggestions/look-02/fable-review.md` (Fable, ids F1...) and
`suggestions/look-02/astra-review.md` (yours, ids A1... in your rank order). For **every entry with
`"maker": "astra"`** make the pictures its `after` list names (one or two), with the built-in ImageGen tool, following
its `pictures` lines (Claude's summary of that direction's **picture plan**; the review text is the full version).
Skip the `"maker": "claude"` entries (F4, A4): they only reframe today's art, so Claude mocks them from real pixels.
That makes 10 pictures: F1-1, F1-2, F2-1, F3-1, F5-1, F5-2, A1-1, A2-1, A3-1, A3-2. These are **whole-scene concept pictures** that show the owner what the direction means for the whole
club, not small masked edits:

- Unless the picture plan proposes a new framing, start from today's wide still
  `suggestions/look-02/before/wide/shot.png` (or the empty room `suggestions/look-02/reference/empty-room-m10.png`)
  as the image input, keep the club's fixed isometric camera, and keep it recognizably the same club (sign, DJ
  riser, bar rotunda, checker floor, lounge, street, bay) while applying the direction across the whole scene. A
  direction with a new framing or new rooms paints that framing instead, in the same style.
- Style for every picture: pixel art at 960x540 native with hard 2x2 pixel blocks (snap the result to that grid,
  nearest-neighbor, no blur), the owner's locked look of exaggerated ray-traced reflections everywhere with
  magenta/cyan neon. Show the club busy: small generic emote-style chatters (frogs, penguins, round cartoon faces,
  no real people's faces) with small name boxes (green or blue outline) and one or two speech bubbles, readable at
  room size. The white sheep DJ and black cat bartender stay. No likeness of real people. MrMouton = "Dear Vice
  Leader", Destiny = "Dear Leader" in any text; never "The Cringe Crew". Don't use the stream-overlay frame
  (`clip57`) as an ImageGen input (it has a real person); describe the overlay layout in words if a picture needs it.
- Save each picture as `suggestions/look-02/after/<id>-<n>.png` at 1920x1080 (n = 1 or 2, as `after` lists). No
  variants beyond that, no close-ups.
- `suggestions/look-02/after/NOTES.md`: per picture, one line on what it shows and what it can't show (motion,
  transitions), plus the ImageGen prompt in a collapsed block.

Check Codex weekly usage before you start and every few pictures (`bash ../standby/roxy3d/tools/codex-usage.sh`);
at 95% used, stop at a clean point and say which pictures are missing. End with one line: `STATUS: DONE` or
`STATUS: BLOCKED - <reason>`.
