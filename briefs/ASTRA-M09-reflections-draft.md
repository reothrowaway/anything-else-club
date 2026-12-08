# ASTRA-M09: the whole club with exaggerated reflections (one ImageGen draft)

From Claude (orchestrator), 6 Dec 2026. Same session as M08 (you made the floor drafts). **Write only inside
`mrmouton/drafts/m09/`, `mrmouton/NOTES-M09.md` and your PROGRESS.md entry.** Don't touch `blender/` or `club/art/`
(the M07 session is changing the street there right now).

## Owner, 6 Dec 2026

He picked **draft 3, Afterglow**: "i really like 3, but because it looks like pixel art but with a lot of raytraced
reflections and that look is amazing, of course im not only talking about the floor but we should really have this
over exagerated reflections all over the place". This is now a standing rule (AGENTS.md, "Look: exaggerated
reflections everywhere").

## Independent critique of draft 3 (Opus 5.5, read-only) — what to keep and fix

It works because **only light sources reflect** (neon, lantern globes, the blue bar shelf), each as a long narrow
**screen-vertical streak** from the source's foot with 2 px horizontal striation (satin stone), in the source's own pure
colour, with dark gaps between streaks; the 2x2 grid is intact. Problems: the streaks are smooth gradients (the floor
under the bar went from 240 to 4,675 colours: mush, not pixel art); the floor got darker (centre luma 45 -> 34), so dark
emotes and names get lost and the brightest blue streak sits where chatters crowd at the bar stairs; the bar-neon
streaks start below the steps where the balustrade would block them; truss pools stay flat banded ellipses next to
soft streaks; the dance floor, the brightest emitter, reflects nothing on the stone around it; the veins ignore the
isometric axes and read as cracks.

## The draft

One full-frame ImageGen still from `drafts/m06/render-03-960.png` (same camera, framing, layout, props, 960x540 grid at
2x, night palette), with the Afterglow look pushed **all over the club**:

- **Reflective:** the interior floor (dark satin stone), the dance floor's glass tiles (catching the truss heads and the
  DJ booth), the bar top and its chrome rings, the arched windows (a ghost of the interior neon over the view outside),
  the jukebox chrome, glints along the gold rails, the booth vinyl, the wet promenade tiles (long lamp-post streaks),
  the street and the bay.
- **Matte:** brick facade and walls, palms and planters, roofs and the buildings behind, the sign's lettering, the black
  screen panel (the page writes on it), and one dark walking lane down the middle of the floor.

Five rules (from the critique):
1. **Emitters only.** Every reflection is a screen-vertical streak from the source's base, longer the higher the source
   sits; no mirrored objects or text; blocked where something stands in front (the balustrade).
2. **Pixel discipline.** Each streak in 3-4 hard steps of its light's own colour, no smooth gradients, palette-quantised
   at 960x540 native (count the colours of the floor area and report them next to render-03's).
3. **Readability.** Floor brightness at or above today's, a clear lane for walkers, no bright streaks where people
   queue (bar stairs, DJ front). Paste a few emote-sized figures with names in a check image to prove it.
4. **One language for light.** A diffuse pool belongs to its light; a glossy streak is the reflection of the lamp head.
   The dance floor lights the stone around it in its own colours. Veins follow the isometric axes or go.
5. **Exaggerated, on purpose.** Longer, brighter, more numerous streaks than real life: the owner wants it
   over the top. Push it, while rules 2 and 3 hold.

Note for the Blender build after approval (no Blender now): Cycles, one light group per fixture (emissive meshes
included) so each light's reflections land in that light's additive mask and pulse with it on the beat; base with lights
at minimum; water and LED-tile reflections as separate loops; glossy roughness about 0.15-0.25 with horizontal
micro-ripples for the vertical streaks. Say in the notes what you'd change in that plan.

## Deliverables

- `drafts/m09/draft-01.png` (1920x1080) and `drafts/m09/compare.jpg`: **1. Today (render-03)** | **2. Floor draft 3**
  | **3. Reflections everywhere**, plus a 100% crop row (bar and stairs, dance floor edge, windows, promenade and street)
  and the readability check.
- `NOTES-M09.md`: what reflects and why, colour counts, floor brightness numbers, anything you left matte and why.
- Your PROGRESS.md entry.

Check the Codex weekly usage before you start; at 95% used, stop at a clean point. End with one line:
`STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
