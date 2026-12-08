# ASTRA-M17h: the club's sunset state in Blender, and the park strip

From Claude (orchestrator), 7 Dec 2026. Same session as M17-M17g. The owner approved `drafts/m17/club-sunset-01.png`
(ImageGen draft of the club at sunset) and `drafts/m17/render-04.png` (the beach lit from the sea). Sun over the sea,
behind the camera, never in view (`suggestions/look-02/BEACH.md`, "Later decisions").

**Write only inside `mrmouton/blender/m17/`, `mrmouton/drafts/m17/` and `mrmouton/NOTES-M17.md`** ("M17h" section).
Don't edit `blender/club.blend`, the art packs, the page or server, or the look-01 build (`blender/m15/`,
`club/art/m15/`, `drafts/m15/`). No RunPod. Drafts only, no pack.

**Before any render**, read `../standby/WORKING-ON.md` and check for another `blender.exe`: if any line says a
timing/perf run (OBS, browser, GPU) is going, **don't render**; wait and check again every few minutes. Render on CPU.

## 1. The club's sunset state

In a copy `blender/m17/club-m17-sunset.blend` (from `club-m17-beach-04.blend`): add the sunset lighting as a second
state of the same scene (a switchable set of lights/world/materials, so night and sunset render from one file and the
night state stays exactly as it is). Match the approved ImageGen draft: low warm light from the sea side (bottom of the
screen, behind the camera) on camera-facing surfaces, shadows falling up-screen, violet-pink afterglow in the sky over
the bay and in the arched windows, the skyline catching warm light, the neon on but less dominant, the locked
exaggerated reflections from real lights and sky only. Use the club's own pixel pipeline (as in M17e).

Render the club default view (native box (96,54)-(864,486)) in the sunset state: `drafts/m17/club-sunset-render-01.png`
(1920x1080, no chatters), and `drafts/m17/club-sunset-compare-01.jpg`: **1. Today (night)** (same box of the night
state), **2. ImageGen club-sunset-01**, **3. Blender sunset render**.

## 2. The park strip (mid-pan)

Style the part between the club and the beach in the same file, in both states: Ocean Drive's far half and far
sidewalk, Lummus Park (palms, lawn, park lamps), the winding Beach Walk, the Promenade wall, the dune with sea oats
and sea grape, the beach access path. Keep palm canopies clear of the crowd's crossing corridor so the stream of
chatters and name boxes stays visible; leave room on Beach Walk for page passers-by later. Opus notes for this strip:
`reviews/review-m17-opus.md` point 7.

Render the **mid-pan view** (native box (96,477)-(864,909), sunset state): `drafts/m17/park-render-01.png`
(1920x1080, no chatters).

## Notes

"M17h" section: what was built, how the two states switch, render settings and times, what still differs from the
draft, Codex usage. Check Codex weekly usage at start, before each render and at the end; at 90% used, finish the
current step and stop; at 95% stop at once. End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
