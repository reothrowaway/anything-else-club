# M17q: rebuild the monument's WEOW portrait from the emote's own pixels (GPT-6.2 Sol)

From Claude (orchestrator), 7 Dec 2026. Same Sol session as M17k-M17p. **Owner on M17p: "No that's not fixed lmao."**
Side by side with the emote (`research/emotes/WEOW.png`, first 28x28 frame), the monument face is a different drawing:
warm skin tones, thick black boxy glasses with dot eyes, heavy brows. The emote is a **greyscale** face whose glasses
are **soft mid-grey frames**, not black, with the eyes barely darker than the skin. The hand-painted glasses (M17l-M17p,
from review notes that misread the emote) are the problem.

**Owner, 7 Dec 2026: "Just copy paste the emote there."** So, literally:

- Put the emote's **first frame, unchanged**, in the medallion: the 28x28 pixels of `research/emotes/WEOW.png`
  (x 0-27), **one emote pixel = one native art pixel** (28x28 native, 56x56 stream px), same colors, same alpha shape.
- In Blender: an image-texture plane with **Closest** interpolation and an **unlit/emission shader** (no sunset light,
  no shading, no tint, no stone, no relief), aligned to the native pixel grid, so the rendered pixels equal the emote's
  pixels exactly in both sunset and night (verify: the 28x28 block in the render matches the emote frame pixel for
  pixel over the medallion background, given alpha).
- Remove every earlier hand-made face: the carved relief, glasses band, rims, eye dots, hair and goatee painting.
- Enlarge the medallion to fit it; the monument may grow **upward** only (keep the left edge at x 770 and everything
  below as in M17n/M17p: title, subtitle, stone, star, wreath, rays, shadow).

Write only inside `mrmouton/blender/m17/`, `mrmouton/drafts/m17/`, `mrmouton/NOTES-M17.md` ("M17q" section). Save
`blender/m17/club-m17-sunset-09.blend` (copy of -08). Before rendering read `../standby/WORKING-ON.md` and check for
another `blender.exe`; render on CPU. Don't run reviews yourself.

Deliver `drafts/m17/park-render-09.png`, `drafts/m17/park-render-09-night.png` and `drafts/m17/weow-portrait-check.png`:
the monument face crop next to the emote's first frame, both at 8x, same scale, plus the pixel-match result. Codex usage 88%: at 95% stop. End
with `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
