# ASTRA-M10: build the reflections look in Blender (stage 1: the still)

From Claude (orchestrator), 6 Dec 2026. Same session as M06/M07 (you built `blender/club.blend` and the pack).
**Write only inside `mrmouton/`.** Re-read `mrmouton/AGENTS.md` (new: "Look: exaggerated reflections everywhere",
"Which chat a chatter is from").

## Owner, 6 Dec 2026

He loves the look of "pixel art with a lot of raytraced reflections" and approved **`drafts/m09/draft-03.png`**
(attached; made by the floor-drafts session as an ImageGen edit of `club/art/pack-c/lit.png`): "Yes start". The
Blender club must now really look like draft 3. Read `NOTES-M09.md` (drafts 1-3, numbers, the three critiques) and
`briefs/ASTRA-M09c-dial-back.md`.

## Stage 1 (this run): the still

1. In `blender/club.blend` / `build_club.py` (back up the M07c blend first): real ray-traced reflections where draft 3
   has them: a wet near-mirror interior stone floor, the dance-floor glass, the bar's lacquer lip and chrome, the
   window glass (ghost of the bar and globes), glossy pilasters with one hot line per pier, the jukebox chrome, gold rail
   glints, the wet promenade, street and bay. Matte where draft 3 is matte: brick, palms, planters, roofs, the sign's
   wall, the black screen panel, the centre walking lane, the bar landing and the DJ front (mid-tone at most there).
2. **Emitters reflect, scenery doesn't** (the look's rule): screen-vertical streaks from each light's base, broken by
   horizontal dark gaps (horizontal micro-ripple / anisotropic roughness about 0.15-0.25), 3-5 hard colour steps, no
   blur or bloom smear, palette-quantised at 960x540, exact 2x blocks. No sign mirror in front of the dance pad, no
   asphalt zigzag, no smear on the bar landing (all removed in draft 3).
3. **Renderer:** Cycles (Eevee can't split reflections per light) with **one light group per fixture** (emissive meshes
   included), so later each light's reflections land in that light's own additive mask and pulse with it on the beat.
   Plan the group list to match the pack's light ids (`sign.NN`, `tile.rNcN`, `lantern.NN`, `spot.N.N`, `windows.*`,
   neon circuits...). Pick samples and denoising that keep hard pixel edges; report render time per frame.
4. Keep everything that's approved: layout, camera, the M07c street, the animatable rig (re-run the rig checks).
5. Render `drafts/m10/render-01-960.png` (+ native) and `drafts/m10/compare.jpg` labeled **1. Today (pack-c lit)** |
   **2. ImageGen draft 3 (approved)** | **3. Blender render**, with 100% crop rows (sign wall and floor below it, dance
   floor, bar and stairs, windows, street and bay) and the same measurements as M09c (mean stone luma, % of floor with
   strong reflections, bay highlights, name contrast at the DJ, bar and lane). Compare 3 with 2 yourself at full frame
   and fix the biggest differences before handing back.

**Stop after stage 1.** No pack renders yet: Claude gets an independent review and the owner's OK first. In the notes,
estimate stage 2 (re-rendering the pack with light groups: base, lights, loops whose reflections move such as sweeps,
water, rain and vehicle lights) in GPU hours on this PC, and what RunPod would cost instead (no RunPod now).

Before rendering: `../standby/WORKING-ON.md` and `nvidia-smi` for another `blender.exe` (the Christmas session may be
rendering; never touch its processes; wait rather than lower quality if GPU memory runs out). Codex usage between steps;
at 95% used, stop at a clean point.

Deliverables: the blend + script, `drafts/m10/`, `NOTES-M10.md`, your PROGRESS.md entry. End with one line:
`STATUS: DONE (stage 1)` or `STATUS: BLOCKED - <reason>`.
