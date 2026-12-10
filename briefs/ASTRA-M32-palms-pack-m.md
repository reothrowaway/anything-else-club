# ASTRA-M32: the new palms as a full club pack (pack-m)

For **GPT-6.2 Astra, high effort**. New Codex session (stage 2 of your M30 work). Write only inside `mrmouton/`
(`blender/m32/`, `drafts/m32/`, `packs/pack-m/`, a staged beach-pack file set under `packs/m32-sunset/`, and
`NOTES-M32.md`). Read `../standby/AGENTS.md`, `AGENTS.md`, the latest `PROGRESS.md` entries, `NOTES-M30.md` (your palm
draft and its stage-2 plan), `NOTES-M22.md` (how pack-l was built from pack-k) and `NOTES-M21.md` first.

The owner approved the M30 palms (10 Dec 2026, "Yes, build it") after the independent review passed in round 3:
Mexican fan palms outside, golden cane and young Canary date palms alternating in the club's pots, exactly as in
`blender/m30/club-m30-palms.blend` and `drafts/m30/club-palms-draft.png`. Don't redesign them.

## Do

Build **pack-m** = pack-l with the new palms, following your own stage-2 plan in NOTES-M30 (Stage 2 estimate, points 1-5):

1. Plates and lighting: base, lit and dark plates, resting silhouettes, every circuit return the foliage touches.
2. Reflections: floor and wet-road returns, rain and light-sweep cells the palms touch; keep the M22 planter
   glossy-ray treatment and the cleaned curb strips of pack-l.
3. Wind and underlays: outdoor palms on the club wind (96 phases + closing pose, species-appropriate bend); indoor
   potted palms stand still (the page keeps `palm-01`-`14` and window valances at frame 0, see `INDOOR_WIND` in
   `club/index.html`), so they need a correct rest frame. Rest patches and full-sway underlays without halos or seams.
4. Walk-behind pieces: re-cut planter, trunk and foreground masks at the original foot depths (same ids, so the page's
   rules keep working: `west-return`, `mascot-vendor`, palms); crown-free RGB on pieces the moving leaves cross.
   The walk areas and avoid regions in `scene.json` stay as they are unless a trunk moved; list any change.
5. Assembly: same manifest format and asset ids as pack-l where the asset still exists, new bounds, atlas cells and
   checksums; a `STAGE-READY` marker. Hash-check every unaffected payload against pack-l.
6. The club as seen from the beach trip: the beach pack's `club-sunset.png` (and any other beach-pack plate that
   shows these same club/street palms) must match. Stage only the changed files with their manifest/checksum
   changes in `packs/m32-sunset/`, based on the beach pack in `club/art/beach-h/`; another session is making
   `beach-i` (beach-h + sea oats) at the same time, so Claude merges your files into the next beach pack. List which
   files changed. Palms elsewhere on the beach and park plates are out of scope this round; list them in the notes.

Deliver `packs/pack-m/` (complete, STAGE-READY), `packs/m32-sunset/`, one still `drafts/m32/pack-m-night.png`
(the composited rest frame at 1920x1080 from the page's own layers, not a Blender beauty render) and
`NOTES-M32.md` (what changed, hash results, what to look at in review).

## Must stay the same

The camera, room layout, every non-palm asset (byte-identical where untouched), the planters, the 1920x1080 stage
and 2x art, ids the page depends on, the wind clock.

## Rules

- **Local GPU only** (no RunPod budget for this job). One GPU is shared with other jobs: before every render batch
  read `../standby/WORKING-ON.md` and check `nvidia-smi` for another `blender.exe` or a running perf test. Right now the
  life session is running a ~30 min perf test ("please no GPU jobs"); wait until its line no longer says so. Add your
  own line to WORKING-ON.md while you render and remove it afterwards.
- Don't touch `club/` (no page or live pack changes), no commit, push or deploy. Claude reviews, wires and ships.
- Pause at a clean point at 95% Codex weekly usage and say where you stopped.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
