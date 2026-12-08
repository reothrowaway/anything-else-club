# ASTRA-M17g: the club at sunset (ImageGen draft) + the beach re-lit from the sea

From Claude (orchestrator), 7 Dec 2026. Same session as M17-M17f. (A first version of this brief, with the sun over
the bay, was stopped before it produced anything; this replaces it.) The owner approved render-03 as the beach look.
During the beach pan **the whole scene turns to the show's banner sunset**, so the club needs its sunset state.
Today's night club stays the default; this is the second state.

**Owner, 7 Dec 2026:** "The sunset should be coming from the sea, of course it will never be seen on this view but
then we will make a final stream ending transition that moves the camera slowly over the users to point it at the sea
and sunset." So: **the sun sets over the ocean, behind the camera** (the bottom of the screen, beyond the beach). It
is never visible in the club view or the beach view. (The stream-ending transition is a later job, not this one.)

**Write only inside `mrmouton/drafts/m17/`, `mrmouton/blender/m17/` and `mrmouton/NOTES-M17.md`** ("M17g" section).
No RunPod, no page or server, not `blender/club.blend` or the look-01 files.

## 1. The club at sunset (ImageGen draft)

`drafts/m17/club-sunset-01.png`: the club's **default view** (zoom 1.25, centered: native box (96,54)-(864,486) of the
club frame, 768x432 art pixels) at 1920x1080, hard pixels snapped to that grid, **no chatters** (the page adds them).
Start from today's empty room (`suggestions/look-02/reference/empty-room-m10.png`, that box) for the exact camera,
layout and every prop; change only the light and the sky.

- **Light from the sea** (from the bottom of the screen, behind the camera): low warm orange-peach sunlight on every
  camera-facing surface (the sign wall, the club's front, rails, palms, the street side); long shadows falling
  **up-screen**, away from the camera, toward the bay; the street and sidewalk in front catch the warmest light.
- **The sky at the top is the far side of the sunset**: violet-to-pink afterglow over the bay, the skyline catching
  warm light on its camera-facing sides, a few windows lit; the bay mirrors that sky. No sun in view.
- **The neon stays on** (sign, Deco columns, shells, rails, DJ, bar), less dominant than at night but glowing. **The
  locked reflections stay exaggerated** on floor, street, glass and bay, and every reflection comes from a light or
  sky that is really there (the owner's rule from the beach drafts). The arched windows show the afterglow sky.
- Keep the approved pieces exactly (checker floor, sign, layout, mascot spots, rails, palms). Ideas only: look-02's
  `after/F1-1.png`, `after/A3-1.png` (their sun position is wrong now).

## 2. The beach re-lit from the sea (Blender)

Render-03's key light comes from the top of the screen. Move it to match: in a copy
`blender/m17/club-m17-beach-04.blend`, put the low warm sun over the sea (behind the camera, bottom of the screen) so
camera-facing sides are warm-lit and shadows fall up-screen toward the club. Change nothing else (layout, props, the
ten light-to-reflection pairs, the pixel pipeline). Same render check as before (no other blender.exe or OBS/browser
perf run, else CPU). Deliver `drafts/m17/render-04.png` (same view as render-03).

## Notes

"M17g" section: what each picture shows, what it can't (the crossfade during the pan), the ImageGen prompt
(collapsed), and anything that looked wrong. Check Codex weekly usage at start and end (stop at 95%). End with one
line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
