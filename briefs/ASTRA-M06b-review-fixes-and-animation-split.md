# ASTRA-M06b: review fixes, then split the club into animatable parts

From Claude (orchestrator), 6 Dec 2026. Same session as M06. **Write only inside `mrmouton/`.** Re-read
`mrmouton/AGENTS.md` (new rules: "Make it alive", titles "Dear Vice Leader" / "Dear Leader").

**Owner, 6 Dec 2026: "the blender part still needs some work to really look the same as the imagegen".** The goal of
part 1 is that the Blender render really looks like draft 04 at full frame: same richness of light and colour, same
detail density, same outlines, same mood. Not "close": side by side, a viewer should see the same club. Iterate
(render-02, -03, ...) and compare with draft 04 at full size and in 100% crops after each pass, until nothing
noticeable differs; list in the notes what still differs and why, if anything can't match. Only then do part 2.

## 1. Fix what the independent review found

Read `reviews/review-m06-opus.md` (verdict PASS WITH FIXES). Fix, in `blender/build_club.py` and `club.blend`:

- **Blockers:** the sheep reads as a pig (bumpy wool top, dark face, dark legs, as in draft 04); the black cat's eyes
  must match (two round white eyes with pupils); the jukebox grille must become the draft's dot grid or plain slats,
  with the coloured band under the crown back (nothing that reads as a symbol); the club's left side wall needs the
  draft's warm window rows, violet tone and the stepped Deco parapet with pink neon.
- **Important:** a stronger "Anything else?" sign (thicker strokes, glow, unbroken underline, an "s" that reads as
  "s"); shell sconces with ribs and frames; bottles on the bar shelves; amber insets in the rail pillars, bigger lamp
  globes and warm light pools; the lounges back to the draft's magenta and shape; the city behind as lit fronts rather
  than repeated roofs; a darker DJ booth with an outline; darker outlines and more warm light overall.
- Keep what the review liked: dance floor, truss light pools, gold railings, arched windows, wet street, foreground
  palm silhouettes, the clean 3x pixel grid, the camera match.

Render `drafts/m06/render-02.png` (+ native) and `drafts/m06/compare-02.jpg` (draft 04 | render-01 | render-02, plus
100% crops of each fixed area). Check each blocker yourself at 100% before handing back.

## 2. Split the model so everything can move (owner: "really alive and dynamic")

Read `club/PLAN.md`, section "Animation". Restructure the scene (keep the look) so every moving part is its own
animatable piece, named consistently, ready for the art pack's loops and layers:

- every **door** (main entrance, side doors, the doors by the DJ) as a leaf on a hinge, open and closed poses;
- every **palm** with fronds on bones or shape keys driven by one shared **wind** control (strength, gust phase moving
  left to right), so all palms sway out of phase but together;
- **neon** strips, the sign (with each letter separable for a flicker), light columns, sconces: separate emissive
  materials with a strength value to key;
- the **dance floor** tiles (48) each with its own emission control; **truss spots** with aimable heads and beam cones;
- **DJ** turntables (platters spin), mixer LEDs, speaker cones; **jukebox** bubble tubes, light band, record;
- **bar** shelf lights, lounge candles; the **screen** as a clean rectangle the page draws on;
- **street**: lamp lights, the wet reflection layer; a lane path for cars both ways; city window groups that can switch;
  aircraft lights on the towers; a searchlight; clouds and the moon; the bay's shimmer;
- awnings and flags on the Ocean Drive fronts with the shared wind.

Write `blender/ANIMATION.md`: every animatable piece, its object names, its control (property, range), and how you
would render it for the page (looping video layer, image sequence, or a light mask the page pulses), with a proposed
loop length and frame rate. No animation renders yet: Claude will send the art-pack brief after this.

## Deliverables

- Updated `blender/club.blend`, `blender/build_club.py`, `drafts/m06/render-02.png` (+ native), `compare-02.jpg`
- `blender/ANIMATION.md`
- Additions to `NOTES-M06.md` and a short entry at the bottom of `PROGRESS.md`.

Before rendering: check `../standby/WORKING-ON.md` and `nvidia-smi` for another `blender.exe`. Check the Codex
weekly usage between steps; at 95% used, stop at a clean point.

End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.

## Addendum (owner, 6 Dec 2026, sent while M06b runs)

Render every pass at **both** native sizes: 640x360 (3x blocks, as now) and **960x540 (2x blocks)**, both scaled
with nearest-neighbour to 1920x1080 (`render-NN-640.png`, `render-NN-960.png`), and show both in the compare image
next to draft 04. The owner will pick the pixel size from that side-by-side.
