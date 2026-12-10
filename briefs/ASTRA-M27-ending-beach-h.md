# ASTRA-M27: the stream ending's opening for beach-h

For **GPT-6.2 Astra, high effort**. Write only inside `mrmouton/` (new files under `blender/m27/`, `drafts/m27/`,
`packs/ending-d/`, plus a `NOTES-M27.md`). Read `../standby/AGENTS.md`, `AGENTS.md`, `PROGRESS.md` (latest entries),
`NOTES-M17.md` section "M17z7" and `NOTES-M25.md` first.

The owner said yes (10 Dec 2026, "Ye re render"): re-render the ending's opening so it shows the **beach-h** beach that
is live now. Terra QA3 (`qa/terra-3/REPORT.md`, findings 6 and 7) found two places where the cut from the live beach
into the ending changes the picture:

- **6, frisbee:** beach-h removed the disc that was painted hanging in the air (the page now draws it as a sprite that
  flies between the frisbee players, or rests on the sand). The ending video still has the old baked disc, at about
  screen (1715, 112) in its first frame.
- **7, bonfire reflection:** beach-h breaks the bonfire's gold reflection into wave-shaped crests, glints and gaps. The
  ending still shows the old narrow, hard-edged band (about x 1035-1130, y 750-1080 at 3.04 s).

## Inputs

- Live ending: `club/art/ending/` (= `packs/ending-c/`), scene `blender/m17/club-m17-ending-final-06-g.blend`
  (Sol M17z7, beach-g objects in frames 1-405; frames 415-960 byte-identical to ending-b).
- Beach-h: `blender/m25/beach-h.blend`, scripts `blender/m25/render.py`, `shore.py`, `finish_scene.py`, `pack.py`;
  pack `club/art/beach-h/` (clean sand where the disc was, the bonfire light crop extended left, the fire-owned swash
  sheet). The disc's flight data is in `club/art/beach-h/manifest.json` (entry `frisbee`).

## Do

1. Carry the beach-h changes into the ending scene: no baked disc and no disc contact shadow (clean sand, as beach-h),
   and the bonfire's wave-broken optical return on the wet strand and water (same material change as beach-h; the tower
   keeps its shader). Save as `blender/m27/club-m27-ending-h.blend`. Nothing else in the scene changes.
2. Re-render **only the frames where the disc, its shadow or the bonfire reflection is visible**, with the same
   settings as the live ending (pipeline, samples, 3.0-frame shutter, sharp opening, native pixel finish), and the
   plate-to-render hand-over (frames 1-40) against the **beach-h** lit rest. Every other decoded frame stays
   byte-identical to ending-c; bridge to the next independent H.264 frame as Sol did.
3. Anchors: keep the format and every existing key. Add two keys per frame for the disc, `frisbee-a` and `frisbee-b`:
   the projected catch points A (1333, 1954) and B (1521, 1912) stage px from the beach-h manifest, with the same
   projection, scale field and `visible` rule as the other spot keys, so the page can draw the disc over the video.
   Recompute `visible` for frames you re-render.
4. Checks as before: frame 1 vs the beach-h lit rest (mean RGB levels, a number), no disc anywhere in the new frames,
   gold-texel count of the reflection on frame 1 vs beach-h, backside/unfinished masks on changed frames, flicker at
   the seam between re-rendered and kept frames, decoded encode (yuv420p TV range, BT.709, same bitrate class).
5. Deliver to a new staging folder **`packs/ending-d/`** (ending.mp4, loop.mp4 unchanged, anchors.json,
   couple-front.png, checksums.json, a `STAGE-READY` marker like ending-c), one still `drafts/m27/compare.png`
   (three labeled panels at 1920x1080 frame 1 and ~3.0 s: 1. ending-c today, 2. beach-h landing, 3. ending-d), a 720p
   share copy `drafts/m27/ending-h-720p.mp4`, and `NOTES-M27.md`.

## Must stay the same

The camera, timing, couple data, loop, title, every frame outside the re-rendered range, the 1920x1080 size and
the anchor format. No other art changes.

## Don't

- **Don't deploy, don't commit or push, and don't touch `club/`** (including `club/art/ending/`). Claude reviews,
  wires the disc into the page and ships.
- **RunPod: hard cap $2.00 for this job** (owner, 10 Dec 2026). Render on RunPod per the house rules (several Blender
  workers per GPU, data center with the best availability, the existing tooling in `../standby/roxy3d/cloud/` and the
  M17z7 setup). Delete every pod and network volume afterwards, confirm 0 pods / 0 volumes, and write the spend to
  `drafts/m27/spend.json`. Never write API keys into files. Local GPU only for quick checks, and only when no other
  `blender.exe` runs.
- Test servers, if any, on ports 18780-18789 only; stop them by exact PID.
- Pause at a clean point at 95% Codex weekly usage.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
