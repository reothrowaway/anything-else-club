# M23 · Right-hand beach towels and lifeguard stair

8 Dec 2026 · Codex session `01a253a9-54cd-7d01-b890-0031ad130951`

The right-hand sand now has two striped parasols and five towels copied from the left-hand group. The closest two towels have 44.7 stage px of clearance. The dry sand uses the original color bands with the rake grooves removed. The seven new stair treads rise to the original 1.80 m deck and meet a 1.08 m gate opening. The stair rails run from the sand to the opening, and the shortened coral rail protects the rest of the front deck. The cabin, deck, piers, lifeguard anchor and volleyball area retain their original registration.

The stair follows the access arrangement shown in photos of William Lane's towers. The handrail follows the stairs to the raised deck, and the deck railing ends at the stair opening. [Architect’s gallery](https://williamlane.com/new-life-guard-stands) · [Orange stair and wraparound deck](https://architizer.com/projects/lifeguard-towers/) · [Tower engineering project](https://www.o-n.com/projects/specialty/miami-beach-lifeguard-towers/)

## Beach-g

Both umbrellas retain the left group's flutter motion in independent 48-frame sheets. There is a separate pole mask under each moving canopy. All 103 verified holdout cells match the final composed plate at their occupied pixels. The isolated-speck check passed, and the existing light files and volleyball assets are byte-identical. Seven of the 183 source payloads changed, nine were added, and all 192 hashes passed. [Pack verification](blender/m23/verified.json) · [Stage marker](packs/beach-g/STAGE-READY) · [Before, left reference, and final comparison](drafts/m23/compare.jpg)

The five new spots are `towels-9` through `towels-13`. Both janny keys remain in order. `janny-1` moved 24 stage px onto open sand, and three overflow points moved clear of the towels. The stair and both umbrella poles are registered in `avoid`. The current page reads the new towel spots through its existing towel activity and uses its existing tower and bonfire detours.

## Ending handoff

Append the collection `M23 | Right beach and tower access` from the saved model at its existing world transforms. The placement file lists the old access stair and rail pieces to hide, the dry-sand, wet-sand and Atlantic materials to replace, and the moved spot coordinates. Transfer the material bindings with the new practicals so their pools and water streaks follow the correct fixtures. The new canopy drivers were checked at the start, quarter turn and loop closure in the reopened Blender scene. Read the updated beach scene for the new towel and moved janny and overflow keys. [Editable Blender scene](blender/m23/club-m23-beach-right.blend) · [Transfer names and positions](blender/m23/placement.json) · [Scene data](packs/beach-g/scene.json)

## Opus review corrections

The stair and rails now use the tower’s coral enamel. The stair, stair rail, and deck each measure median RGB (205, 96, 103) on their visible pixels. The shortened post clears the cabin sign in the wide crop, and the deck landing stays in place. [Stair comparison](blender/m23/review-stair-compare.png)

Both parasol light layers were rendered from copies of the left-hand fixtures and their linked sand and swash shader branches. The layers carry the rim bulbs, warm sand pools and shoreline streaks. The base holds the resting fabric with its bulbs and dark wire ring excluded, and each flutter frame replaces the resting silhouette with its current pose and the visible sand. Checked the composed result in frames 0, 12, 24 and 36 and matched both holdout sheets to the composed plate across all 48 frames. [Optics phase check](blender/m23/review-optic-phases.png)

Restored 171 out-of-prop base pixels from beach-f within the flagged wet-sand band, preserving the nearby towel fringe. Raking janny 2 and overflow 63 and 65 moved 20 stage px onto open sand. All 192 payload hashes verify, with 178 payloads byte-identical to the pre-review stage. The source light and volleyball files still match beach-f. [Review verification](blender/m23/review-verified.json) · [Updated comparison](drafts/m23/compare.jpg)
