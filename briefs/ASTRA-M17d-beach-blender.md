# ASTRA-M17d: build the beach in Blender, one draft render

From Claude (orchestrator), 7 Dec 2026. Same session as M17-M17c. The owner **approved draft-02** (7 Dec 2026) as the
target. This is step 3 of the art workflow: build it as an editable model and render it from the club's camera.
**Write only inside `mrmouton/blender/m17/`, `mrmouton/drafts/m17/` and `mrmouton/NOTES-M17.md`** (add an "M17d"
section). Don't edit `blender/club.blend`, the art packs, the page or the server, or the look-01 build (`blender/m15/`,
`club/art/m15/`, `drafts/m15/`). No RunPod. This is a draft, not a full render or a pack.

## Build

- In `blender/m17/club-m17-beach.blend` (start from your approved blockout copy): replace the beach boxes with real
  geometry and materials for the landing area and the strip above it as far as the pan passes: dry sand, the
  wet-sand band, surf and foam lines, shallow and deeper water, the volleyball court and see-through net, the three
  striped umbrellas with their warm string lights, eight towels, the bonfire ring with seats and fire, the South Beach
  lifeguard tower (teal body, coral roof, pink-neon roof tube, the sheep-and-cat emblem plaque on the camera-facing
  side, stairs, stilts), five tiki torches along the wet strand, the frisbee lane cones, the raked patch, Lummus Park
  palms, Beach Walk, Promenade wall and the access path. Keep every position of the approved blockout.
- **Sunset light** as in draft-02: low warm key from the top of the screen (west, behind the club), long shadows
  down-screen, darker than day, no sun or horizon in this view.
- **Reflections: only from real lights.** The ten streaks of draft-02 (five torches, three umbrella strings, the
  bonfire, the tower's pink tube) are the only bright streaks in the water and on wet sand, rooted at the light's foot,
  straight down the screen, longer for higher lights. An orthographic camera's flat mirror shows one sky color, so give
  the water and wet sand wave normals and let the sky show only as soft color bands. Dry sand stays matte.
- **Characters**: the penguin guard with binoculars on the tower deck and the sheep knee-deep in teal water with a foam
  ring (reuse the M11 sheep look). Chatters and the two janny penguins are page walkers: leave their spots empty.
- Build each moving or occluding part as its own object for later layers (see `reviews/review-m17-opus.md` point 6):
  tower cabin/legs/stair, net and posts, umbrella canopies, fire, torch flames, foam.

## Render (one draft still)

- Before rendering, check `../standby/WORKING-ON.md` and `nvidia-smi`/tasklist for another `blender.exe` or an OBS or
  browser performance run; if one is running, render on CPU instead. Add a line to `../standby/WORKING-ON.md` while you
  render and remove it after.
- Render the **beach landing view** (native box (96,900)-(864,1332), 768x432 art pixels) at the club's pixel style
  (hard pixels, same pipeline as the club), enlarged nearest-neighbor to 1920x1080: `drafts/m17/render-01.png`.
  No chatters.
- Make `drafts/m17/compare-01.jpg`: three labeled images in order: **1. Approved blockout (today: nothing there)**,
  **2. ImageGen draft-02**, **3. Blender render-01**, at the same size.

## Notes

"M17d" section in `NOTES-M17.md`: what was built, the render settings and time, what still differs from draft-02, and
the Codex usage. Check Codex weekly usage at the start, before the render and at the end
(`bash ../standby/roxy3d/tools/codex-usage.sh`); at 95% used, stop at a clean point. End with one line:
`STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
