# ASTRA-M17b: styled ImageGen draft of the beach landing view

From Claude (orchestrator), 7 Dec 2026. Same session as M17. The owner **approved the M17 blockout layout** (7 Dec
2026): don't move anything. **Write only inside `mrmouton/drafts/m17/` and `mrmouton/NOTES-M17.md`** (add a section).
No Blender, no RunPod, no page or server.

## Deliverable

**One** styled draft with the built-in ImageGen tool: the **beach landing view** exactly as the stream shows it after
the pan, native box (96,900)-(864,1332) of your blockout = 768x432 art pixels, enlarged with nearest-neighbor to
1920x1080. Use `drafts/m17/blockout-01.png` (that box) as the layout input: same camera, same positions of court,
tower, frisbee lane, towels and umbrellas, bonfire ring, jannies' raking patch, wading line, sheep spot, sea. Save as
`drafts/m17/draft-01.png` (1920x1080, hard pixels, snapped to the 768x432 grid). No other views, close-ups or variants.

## Look

- **The sunset during the pan** (owner's pick): the show's banner palette (`suggestions/look-02/reference/
  offline_banner.png`): peach sand, teal sea, cream foam lines, violet-to-orange sky. In this view the horizon is
  behind the camera, so **no sun and no horizon line**: the sunset shows through light. A low warm key light from the
  top of the screen (west, behind the club), long shadows falling down-screen toward the sea, the whole view a notch
  darker than day; the sky appears only as its reflection in the wet sand and the surf.
- **The locked reflections**: dry sand stays matte (small glints at most). The exaggerated, over-the-top mirror goes
  on the wet-sand band and the surf: long vertical streaks of the tower, umbrellas, bonfire, palms and chatters, like
  the club's street reflections, with the violet-to-orange sky in the teal water.
- **Bridge to the club**: magenta/cyan umbrella stripes, pink-neon accents on the tower, so it reads as the same show.
- **Sand** mid-value, slightly rosy, low-frequency (two or three values, no speckle, footprints faint); brightest
  values only for foam, fire and glints.

## Characters and props

- **Chatters at true size**: about 16-20 art pixels tall (as in today's club), small generic emote-style figures
  (frogs, penguins, round cartoon faces, no real people's faces), each with a soft contact shadow and the club's real
  name box under them: dark navy fill, blue outline (DGG) or green (Kick), short white names of realistic length (no
  "@"). Fill the **44 spots** (court 4, frisbee 4, towels 8, bonfire 8, wading 8 with feet in the water, open sand 12)
  so name-box crowding at the bonfire and towels is visible; don't fix it by moving things.
- **Lifeguard tower**: South Beach style, teal body, coral roof, dark shaded underside, pink-neon trim; a sheep-and-cat
  emblem (two simple silhouettes, at least ~14 art pixels) on the camera-facing cabin side. The guard on duty is an
  emote-scale **penguin lifeguard** with binoculars (placeholder; no person).
- **Sheep** knee-deep in teal water with a thin foam ring (not on the cream foam band, where white-on-cream vanishes).
  Two cpMOP penguin jannies raking sand. The bonfire burning. Umbrellas and the net: no detail finer than 2 art pixels;
  the net a see-through mesh.
- No likeness of real people. MrMouton = "Dear Vice Leader", Destiny = "Dear Leader" in any text; never "The Cringe
  Crew".

## Notes

Add an "M17b draft" section to `NOTES-M17.md`: what the picture shows, what it can't (the pan, the crossing, the
night-to-sunset change, foam on the beat), the ImageGen prompt in a collapsed block, and any layout point that looked
wrong once styled. Opus critique of the blockout, for context: `reviews/review-m17-opus.md` (points 6-8 are for the
later Blender build and page, not this draft).

Check Codex weekly usage when you start (`bash ../standby/roxy3d/tools/codex-usage.sh`); at 95% used, stop at a clean
point. End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
