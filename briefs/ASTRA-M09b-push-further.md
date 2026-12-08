# ASTRA-M09b: push the reflections further (draft 2)

From Claude (orchestrator), 6 Dec 2026. Same session as M08/M09. **Write only inside `mrmouton/drafts/m09/`,
`mrmouton/NOTES-M09.md` and your PROGRESS.md entry.** Don't touch `blender/` or `club/art/`.

## Owner, 6 Dec 2026

He saw `drafts/m09/draft-01.png` and said: **"Push it further"**. He wants the reflections over the top, all over the
club.

## Start from today's render, not render-03

Use **`club/art/pack-c/lit.png`** (960x540 native, attached): it has the street fix (T-junction, yellow centre lines,
ladder crosswalks). Keep that street. Same camera, framing, layout, props and night palette.

## Independent critique of draft 1 (Opus 5.5, read-only): still timid

The reflections hug their sources (20-60 px); the big interior floor (about 40% of the frame) still reads as matte
violet; only the promenade looks ray-traced. The biggest emitters don't reflect at all: the "Anything else?" neon, the
pink cornice neon along the roofline, the two shell sconces, the cyan Deco fins, the lit arched windows, the DJ deck's
cyan EQ and the jukebox. The dance glass shows only faint lines. The windows have no interior bounce. Walls and
columns are matte. The street only lights up right under the lamps.

**Rules relaxed for draft 2:** streaks may be 3-5x the source's height; inverted pixel silhouettes of **emitters only**
(sign, neon lines, windows, deck) are allowed, non-glowing scenery stays unmirrored; glossy walls, columns and glass are
allowed; secondary bounces are allowed; up to 5 colour steps on the hero streaks.
**Rules kept:** hard 2x2 blocks, no blur or bloom, screen-vertical streaks broken by horizontal dark gaps; the black
screen panel stays empty and matte; floor base no darker than today; in the walking lane, the bar landing and the DJ
front, streaks may cross but stay mid-tone (no near-white cores), so white names and dark emotes keep contrast.

## Draft 2: eight instructions (all taken from the critique)

1. Turn the interior stone into a wet near-mirror: every emitter casts a hard stepped streak 150-300 px long (1920 scale).
2. Mirror the "Anything else?" neon and the pink cornice as broken, inverted pixel bands on the floor below the wall.
3. Make the dance glass reflect the DJ deck, jukebox and truss heads as inverted, stepped colour shapes.
4. Give the shell sconces, Deco fins and window bays long cyan and pink columns down to the floor.
5. Turn pilasters, piers and the lower wall band into glossy tile with sharp vertical hot lines.
6. Ghost the bar canopy, globes and shelf onto the window glass as a secondary reflection; a fat lacquer band on the bar
   front and long amber streaks from the rail globes down the stair sides.
7. Mirror puddles on the promenade and street holding the inverted lamp heads and the club neon; the pink cornice as a
   broken band on the asphalt; double the bay's skyline ripples (longer, brighter, wider).
8. Keep the lane, bar landing and DJ front to mid-tone streaks only, with hard 2x2 pixels and no blur.

## Deliverables

- `drafts/m09/draft-02.png` (1920x1080) and `drafts/m09/compare-02.jpg`: **1. Today (pack-c lit)** | **2. Draft 1** |
  **3. Draft 2**, with a 100% crop row (sign wall and floor below it, dance floor, bar and stairs, windows, street and
  bay) and the readability check (emote-sized figures with names in the lane, at the bar landing and at the DJ front).
- Notes in `NOTES-M09.md` (colour counts, floor brightness, contrast numbers) and your PROGRESS.md entry.

Check the Codex weekly usage before you start; at 95% used, stop at a clean point. End with one line:
`STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
