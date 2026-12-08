# M21 · Palm 18 onto the Ocean Drive sidewalk

8 Dec 2026 · Codex session `01a253a9-54cd-7d01-b890-0031ad130951`

The tree in the owner's screenshot is `Ocean Drive palm, west`, the parent holdout registered to `loop.palm-18`. The similarly named `Palm and planter in west front rail` belongs to Palm 13. Only the roadside planter and trunk, its contact shadow, and its six fronds moved in the editable room. The relocation projects 4 stage pixels left and 26 stage pixels toward the club. The planter has 4.87 stage pixels of minimum curb clearance and 42.92 stage pixels of sidewalk passage between its footprint and the rail. The front-table aisles still measure 44.2, 44.2, 44.2 and 40.6 stage pixels. [Editable room](blender/m21/club-m21-palm-18.blend) · [Blender survey](blender/m21/survey.json)

## Pack-k

Matched 160-sample OptiX region passes rebuilt the local light and dark plates, the moving rest patch, the cast contact shadow and the circuit returns. The new atlas comes from all 96 independently rendered phases of the original wind driver and six original fronds. The phase-96 verification mask and RGB match phase zero exactly. The new underlay removes the stationary crown behind the moving one. The holdout canvas spans the entire sway, with the original trunk and planter silhouette at the relocated foot depth.

The wet-road, rain and light-sweep atlas overlaps use paired region renders at three sampled phases, interpolated through the original cells. The pack retains the original atlas clocks and unaffected texels. The rendered background clears the old canopy fringe from the sidewalk. The old avoid polygon moved with the planter. The night fallback matches the registered offline compositor. Rest, moving-light and rain compositions had zero differences outside the old/new footprint and its captured effects. [Assembly report](blender/m21/assembly-report.json) · [Verification](blender/m21/verified.json) · [Stage marker](packs/pack-k/STAGE-READY)

All 893 payload hashes verify. Of the original pack-j payloads, 864 match byte for byte. The changed layers are identified in the assembly report.

## Beach-e

The existing sunset camera and lights supplied the paired region passes for the same move. `club-sunset.png` is the sole changed payload, and all 183 hashes verify. [Stage marker](packs/beach-e/STAGE-READY) · [Night and sunset comparison](drafts/m21/compare.jpg)

Both packs are ready for Claude to integrate. This job exercised the compositor offline. Local RTX 3050 OptiX only. Codex weekly usage was 17% at entry and 18% at verification.

## Opus review corrections

Rail holdouts 1-06 and 1-07 use the crown-free capture behind the resting palm and match the lit plate where the rail is visible. The original rail silhouettes keep covering walkers when the fronds move. The pier 577 globe and inset use the original pack-j base and circuit pixels through native row 458. The globe center measures RGB (0, 0, 0) with the circuit off and matches pack-j with the circuit on.

The corrected plate supplies the planter face in all 96 sway frames. Wet-reflection strip 3 clears native (359, 486) in frames 20 and 25. The sunset curb uses the registered capture at native (332, 495).

Against the pre-review stage, 887 of 893 pack-k payloads and 182 of 183 beach-e payloads match byte for byte. All 1,076 payload hashes verify. The compositor, sway registration, and walk clearances passed again. [Verification](blender/m21/review-verification.json) · [Updated comparison](drafts/m21/compare.jpg)
