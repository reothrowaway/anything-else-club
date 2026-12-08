# M22 · Ocean Drive sidewalk planters

8 Dec 2026 · Codex session `01a253a9-54cd-7d01-b890-0031ad130951`

Palm 19's base overlapped the curb. Palm 20's old base also extended off the sidewalk, and its trunk had only 0.71 stage pixels of curb clearance. Both trees now use the same planter mesh and enamel materials as Palm 18. Palm 19 moves 1.20 Blender units toward the club, and Palm 20 moves 1.00. The saved scene keeps the original object names and wind drivers. [Editable Blender scene](blender/m22/club-m22-palms-19-20.blend)

| Palm | Base clearance from curb | Sidewalk passage |
|---|---:|---:|
| 19 | 5.16 stage px | 48.60 stage px |
| 20 | 10.62 stage px | 43.78 stage px |

Both footprints fit the walkable area and clear the existing obstacle polygons. The front table aisles measure 44.2, 44.2, 44.2, and 40.6 stage pixels. [Survey](blender/m22/survey.json)

## Pack-l

Registered local OptiX region passes update the base and lit plates, circuit returns, wet reflections, rain, rest patches, and the 96 original wind phases for each palm. The closing pose matches the first silhouette. The new walk-behind masks contain the planter and trunk. Their RGB matches the final lit plate pixel for pixel. Visible pixels in the other re-cut holdouts also match the lit plate. Where a moving crown crosses them, the holdout contains the crown-free surface. Verification compared the protected lamp pixels, looked for stray planter and wet-road pixels, and checked fixed-phase live and rain compositions. All 893 hashes verify, with 846 payloads byte-identical to pack-k. [Verification](blender/m22/verified.json) · [Stage marker](packs/pack-l/STAGE-READY)

## Beach-f

The matching sunset region passes move both palms and their wet-road reflections in `club-sunset.png`. That is the only changed beach-e payload. All 183 hashes verify. [Stage marker](packs/beach-f/STAGE-READY) · [Before, night, and sunset comparison](drafts/m22/compare.jpg)

Both packs are staged for Claude's review. Codex weekly usage was 20% at entry and 21% at verification.

## Opus review corrections

The new Cycles captures exclude the planters and trunks from glossy rays, while keeping their shadows and the road's light streaks. The rebuilt night plate matches the reflection-free capture across the edited road pixels. In the sunset capture, the planter enamel matches the warm peach of Palm 18. The pier 1385 inset uses the pack-k base and circuit pixels. Its center is black with the circuit off and matches pack-k with the circuit on.

Matched the 900 opaque curb pixels and 1,620 translucent fringe pixels to the neighboring frames. Curb edits are confined to frames 20 and 25 of strips 2 through 8. The reflection cleanup also applies across the phases of strips 6 and 7. The 15 walk-behind pieces passed the lit and crown-free pixel checks again. All 893 night and 183 beach hashes verify. Relative to the pre-review stage, 873 night and 182 beach payloads match byte for byte. [Review verification](blender/m22/review-verification.json) · [Updated comparison](drafts/m22/compare.jpg)
