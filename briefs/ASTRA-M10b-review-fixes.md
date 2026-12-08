# ASTRA-M10b: review fixes on the reflections still (stage 1, pass 2)

From Claude (orchestrator), 6 Dec 2026. Same session. **Write only inside `mrmouton/`.** Still stage 1: no pack renders.

Independent review of `drafts/m10/render-01-960.png` (Opus 5.5, read-only): **PASS WITH FIXES**. Same club, same wet
ray-traced look as draft 3 at full frame; layout, sign, bar, windows, bay and reflection energy match; 2x2 grid intact,
no mush, no reflections in impossible places, names 10-12:1. Crops: `%USERPROFILE%\AppData\Local\Temp\claude\s\165590303139\scratchpad\`
right.png, street.png, dance.png, left.png (draft 3 on top, Blender below).

## Must fix (before any pack render)

1. **Stray cream blob at the right edge** (1920 frame, about x 1860-1920, y 410-480): a flat beige patch where draft 3
   has a dark building with lit windows.
2. **Speckle noise on the asphalt**: scattered single bright pixels in the dark road (left street x 0-300, y 650-950;
   right street x 900-1400, y 1000-1080); draft 3 is clean dark road there. With a fixed seed it's stable, but it would
   shimmer across loop frames: clamp the glossy/indirect contribution or raise the quantize threshold, and prove it with
   two renders at different seeds (difference map of the road).

## Tune toward draft 3 (do these too; the owner wants it to look like the draft)

3. Street columns (bottom right): more warm amber lamp returns, chunkier broken pixel clusters, less even spacing (now
   too magenta, smooth and regular).
4. Promenade paving (y 830-950): distinct pink, cyan and gold vertical strokes across the stone instead of a smooth
   pink sheen.
5. Dance-floor ghosts (about x 640-700, y 570-670): the jukebox reflection reads as a crisp pink-outlined glass capsule
   standing on the floor; make it a soft warm smudge like draft 3, and stronger coloured returns along the floor's
   front lip.
6. Centre floor (x 800-1000, y 450-560): a few fewer streaks; peak luma in the protected areas back toward draft 3's
   63.8 (now 72.1).

Render `drafts/m10/render-02-960.png` (+ native) and `drafts/m10/compare-02.jpg` (1 today | 2 draft 3 | 3 render-01 |
4 render-02, crops of each point), re-run the measurements and rig checks, notes and PROGRESS entry. Stop there.
End with one line: `STATUS: DONE (stage 1 pass 2)` or `STATUS: BLOCKED - <reason>`.
