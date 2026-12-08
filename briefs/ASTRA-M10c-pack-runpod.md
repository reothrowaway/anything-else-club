# ASTRA-M10c: stage 2, the art pack in the reflections look (RunPod, up to $5)

From Claude (orchestrator), 6 Dec 2026. Same session. **Write only inside `mrmouton/`** (the RunPod helper and
`runpodctl` in `../standby/` may be read and used, not edited).

## Approval

- Independent re-review of `drafts/m10/render-02-960.png`: **PASS**, ready for the full layered pack.
- **Owner, 6 Dec 2026: render it on RunPod, "you can go to 5"** → hard cap **$5.00 total** for this job (GPU, volume,
  storage), drafts included.

## What to make

A new staging pack **`club/art/m10/`** with the same contract as `club/art/pack-c/` (read its manifest and
`NOTES-M07.md`), rendered from the M10 scene (render-02 settings), so the page can swap it in without code changes:
- `base.png` with the lights at minimum, `lit.png` = render-02 native; the rest composite must rebuild render-02 exactly
  (report max channel error).
- **Every light mask now carries its own reflections** via the Cycles light groups (one per fixture, same ids as today:
  `sign.NN`, `tile.rNcN`, `lantern.NN`, `spot.N.N.*`, `windows.*`, neon circuits ...), so a reflection pulses with its
  light on the beat.
- Depth pieces, doors, scene.json: keep pack-c's (re-cut a piece only if its pixels changed, e.g. glossy pilasters).
- Motion loops whose look changed: anything with moving reflections (truss sweeps on the wet floor, water, wet road and
  window reflections, rain and ripples, vehicle head/tail lights on the wet asphalt, jukebox/deck ghosts in the dance
  glass). Loops that only move matte things may be reused if their pixels are unchanged; say which.
- No speckle: the two-seed rule from M10b holds for every loop (no seed-varying isolated pixels; loops must not shimmer).
- `manifest.json`, `checksums.json` (SHA-256), size and decoded-memory numbers like M07.

## RunPod rules (owner's standing rules, `../standby/AGENTS.md`)

- Before the paid full run: automated motion, flash and rain checks plus a **cheap full-length draft**, also on RunPod.
- Several Blender workers per GPU (aim for ~100% GPU, check `nvidia-smi` on the pod); pick the data center with the best
  availability over the fastest GPU.
- Stay inside **$5.00** all in; check spend as you go and stop before the cap. Delete pods and volumes afterwards and
  confirm none are left (`runpodctl pod list`, volumes too). Never put API keys or account details in any file.
- Note the spend (per pod, per hour, total) in `NOTES-M10.md`.

## Hand-back

`club/art/m10/` + `drafts/m10/pack-check.jpg` (rest rebuild vs render-02 with a difference map, a contact sheet of the
changed loops with first/last frames, and three light masks shown alone to prove reflections ride with their light),
notes, PROGRESS entry. Codex usage between steps; at 95% used stop at a clean point (and still delete the pods).
End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
