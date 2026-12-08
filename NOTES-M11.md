# M11 · Live mascots · 6 Dec 2026

[Phase 1 comparison](drafts/m11/phase1.jpg) · [Built-in ImageGen prompts](logs/m11/imagegen-prompts.json)

**Sheep DJ — pick 2A.** The headphone cup breaks up the scalloped fleece, and the forward hoof meets the mixer while the other sits over the left platter. 2B puts the long ears and high forelock in silhouette. [2A in the booth](drafts/m11/sheep-a-in-place.png) · [2B in the booth](drafts/m11/sheep-b-in-place.png)

**Black cat bartender — pick 2A.** The warm eyes, red bow tie and silver shaker are three distinct marks at room size. In 2B the pour is visible, but the glass is easy to lose against the lit counter. [2A at the bar](drafts/m11/cat-a-in-place.png) · [2B at the bar](drafts/m11/cat-b-in-place.png)

## References

- Started with the owner's exact phrases in Google Images. The direct responses exposed no image elements, so I also searched both phrases with the image-search tool. The sheep-at-the-decks and cat-at-the-bar illustrations supplied staging references. [Google Images, “sheep DJ”](https://www.google.com/search?tbm=isch&q=%22sheep+DJ%22) · [Google Images, “black cat bartender”](https://www.google.com/search?tbm=isch&q=%22black+cat+bartender%22) · [Sheep DJ illustration](https://coloringcircus.com/coloring-page/space-sheep-suit/) · [Cat bartender illustration](https://www.chichi-pui.com/posts/96db3ed6-642f-4713-be80-32c95866ab4c/)
- In the sheep photos, the ears extend past the wool and the muzzle reads as one dark shape. The black cat's upright tail leaves a gap behind the body, while the eyes catch light even where the coat is dark. [Suffolk sheep and fleece](https://newmoorbarn.com/products/exmoor-horn-suffolk) · [Paipai at Blue Cross](https://www.bluecross.org.uk/pet/paipai-2183179)
- The scratching photo shows contact away from the spindle. The two-deck setup gives the other hoof a separate target on the center mixer. [Pioneer turntable and hand placement](https://pioneernz.co.nz/pages/features-plx-crss12) · [Two decks and battle mixer](https://www.guildfordsl.com/plx-1000-djm-s11-set)
- The bar photos show the tilt of the tin relative to the glass, how the metal catches a hard highlight, and how the bow tie separates from the vest. The folded cotton towel gives the wipe pose a wide, low shape. [Shaker, pour, vest and bow tie at Hotel Alpenhof](https://www.alpenhof.at/en/wining-dining/wining-dining/wine-cellar-hotel-bar/) · [Soho House staff uniform and pour](https://stockmfgco.com/blogs/partners/soho-house-uniforms-by-stock) · [Folded bar towels](https://www.chefscloset.com/bar-mop-48-oz-extra-heavy-weight/)
- The overhead view of the Habbo lounge shows how much of a tiny standing character remains visible behind a counter. I used the head, ears and working paws to carry the pose in the club's shallower camera view. [Classic isometric lounge and DJ booth](https://habbosecurity.es/articles/4574-vuelven-las-salas-clasicas)

## How to read the comparison

The first column comes from the published page compositor's archived rest capture. I compared all 960 × 540 RGB pixels with the current pack-e lit frame and found zero differences. Each panel crops 160 × 88 native pixels, then doubles them with nearest-neighbor sampling. The booth crop starts at native (200, 190), the bar at (508, 148). The wall plaques and deck layout are part of the original frame. [Published page rest frame](logs/m10d/page-published/rest.png) · [Current lit frame](club/art/pack-e/lit.png)

ImageGen received each station's crop as the camera and lighting reference. The four transparent concepts are waist-up views. Their 21–23 native-pixel heights leave room for the hidden lower body within the roughly 28-pixel walker height. The sheep stands between the left platter and mixer. The cat stands just right of the bottle shelves, where its eyes and tail clear the illuminated bottles. Both options at each station use pack-e's native booth or counter depth masks, with an allowance for the reaching hoof or glass. A short mirrored strip on each work surface previews the reflected color. These are still composites for selection. [Sheep 2A source](drafts/m11/sheep-a-imagegen.png) · [Sheep 2B source](drafts/m11/sheep-b-imagegen.png) · [Cat 2A source](drafts/m11/cat-a-imagegen.png) · [Cat 2B source](drafts/m11/cat-b-imagegen.png)

Codex session `01a24c23-77df-78c3-8496-f350dc6ff21c`.

## Phase 2 · 6 Dec 2026

The read-only phase 1 critique selected Sheep 2A and Cat 2A. The comparison sheet shows the original pack-e page at rest, the selected ImageGen draft at its original size, and the Blender result. It also shows both scales for frame 0 and the midpoint of each state, followed by the full 960 × 540 room. The Blender panels come from the staged sheets drawn with the club page's Canvas compositor. [Phase 2 comparison](drafts/m11/phase2.jpg)

The sheep measures **60.88 stage pixels tall** with the whole rig visible. Its wool has a warm white crown, gray shadow between lobes and side lighting from the cyan and pink cups. The dark muzzle projects in front of the forelock. The longer ears extend beyond the wool. The head leans forward of the screen bezel, while the console hides the waist. One hoof works the left platter in scratch. Both reach outside the fleece in hype. [Editable club and mascot rigs](blender/m11/club-mascots.blend)

The cat measures **67.61 stage pixels tall** with its feet visible. The curved tail leaves an opening beside the body. The camera finish gives black fur a one-native-pixel cyan and magenta edge. Pale yellow eyes and a vermilion bow sit above the shaker. The shake rises on the wall side of the head. For the 2B pour, the tin tips toward a cyan-rimmed glass, the drink level rises, and the glass slides along the counter. The turquoise towel has two dark woven stripes. [Saved-rig measurements](logs/m11/rig-check.json)

| Character | Loop | Frames at 12 fps | Clock |
| --- | --- | ---: | --- |
| Sheep | Groove, scratch, hype | 24 each | Music, four beats at 120 BPM |
| Cat | Idle | 48 | Ambient |
| Cat | Shake, cheer | 24 each | Ambient |
| Cat | Pour, wipe | 36 each | Ambient |

Timeline markers in the Blender file locate all eight actions and their duplicate endpoints. The controls animate the head, spine, ears, arm segments, hooves or paws, and the bartender's eyes, tail and tools. Cropped local OptiX passes used the club camera, the room geometry as holdout, and the two real worktops for the reflected rays. A separate empty-worktop capture isolates each mascot's reflection. The saved scene retains all 1,031 original object transforms and 55 lights. [Rig builder](blender/m11/build.py) · [Capture](blender/m11/capture.py) · [Native-pixel finish](blender/m11/frames.py)

The staged catalog adds eight motion sheets and five bartender holdouts. The bar has walkable space behind the bartender. Each cat state supplies its current silhouette to a separate blank-at-rest holdout at stage depth 422. The existing counter sections restore their surface in front of that silhouette. At the DJ booth, the walkable audience area starts in front of the existing console holdout. The page can enable one state per mascot at level 1 and switch at frame 0. All eight sheets default to level 0. [Staged manifest](club/art/m11/manifest.json) · [Packing and readback](blender/m11/pack.py)

All **837 indexed hashes** verified. The 822 original PNG assets match pack-e byte for byte. All 240 exported cells were decoded from their atlases and checked against the capture pipeline. Each mascot has one pixel-identical entry pose across its states, and all eight independently captured endpoints match their entries. The production loader and Canvas compositor, run in an isolated headless Edge context, rebuilt the rest frame with **zero differing pixels**. A foreground depth probe covered both figures. A probe behind the bartender restored 388 mascot pixels and preserved the gap beside its tail. [Checksum index](club/art/m11/checksums.json) · [Frame verification](logs/m11/verification.json) · [Canvas checks](logs/m11/page/checks.json)

At frame 0, the sheep spans 48 stage pixels from crown to the booth edge. The cat spans about 48 stage pixels from ear tip to the counter at its center, compared with 41.72 for the painted cat plaque. I also reopened the editable file and rendered the full room from its saved camera. [Saved-room render](logs/m11/saved-room-frame.png)

The pack is staged for Claude's independent phase 2 visual review and page wiring.

## Phase 2B · 6 Dec 2026

The independent phase 2 review requested five changes. The longer gray lop ears now extend outside the wool with a one-native-pixel cyan and magenta rim. Two small ivory eyes leave the dark muzzle visible. The spine leans and turns toward the mixer, one hoof stays on the controls throughout groove, and the turned wool hem casts a darker scalloped edge at the console. The projected full heights are 62.52 stage pixels for the sheep in its turned pose and 67.61 for the cat. [Revised comparison](drafts/m11/phase2b.jpg) · [Prior comparison](drafts/m11/phase2.jpg)

The bartender lifts the tin beside the head after moving it across at chest height. At pour frame 18 there are 4.32 native pixels between the projected edge of the nearer eye and the tin. The towel unfolds across the warm counter surface. Its visible width grows from 6 pixels folded to 15 at wipe frame 18 and 16 at the ends of the broad stroke. Both stripes are visible at all three measured working poses, and the towel center sweeps 21.4 native pixels. The measurements use the club camera and first visible surface at native pixel centers. [Rig measurements](logs/m11/rig-check.json) · [Detail comparison](logs/m11/review-b/fixes.png)

All eight sheets were rerendered from the saved model on the local RTX 3050. The eight sheet PNGs were the only indexed files whose digests changed from phase 2. In the bartender's entry crop, 23 pixels changed by at most three RGB levels after rerendering. All 837 staged hashes passed, all 240 atlas cells passed readback, both mascots' states share an identical frame 0, and all eight loop endpoints match it. The page compositor reproduced the rest frame with zero differing pixels and passed both walker-depth tests. [Frame and checksum checks](logs/m11/verification.json) · [Page checks](logs/m11/page/checks.json) · [Full-room Blender render](logs/m11/review-b/saved-room-frame.png)

## M11W · White fleece · 6 Dec 2026

The final independent review passed M11B and requested more white on the lit side of the sheep at room size. The wool variant broadens the two light bands on the crown and shoulder and shifts them toward neutral white. In the staged groove entry frame, 108 fleece pixels qualify as near-white, up from 21 in pack-g (all RGB channels at least 230 and channel spread at most 16). The sheep's neon rim and silhouette alpha were checked against pack-g for every exported frame. The booth top carries the brighter reflected wool. [Groove frame 0 at native size and 2x](drafts/m11/wool-before-after.jpg) · [Editable material variant](blender/m11/club-mascots-wool.blend)

The stage began as a full copy of pack-g. Local OptiX rendered the 24-frame groove, scratch and hype loops and one extra endpoint per loop. All three entry poses and endpoints matched byte for byte. Of 843 indexed files, exactly the three sheep sheets changed. The 840 others, including the cat, M12 pedicab, manifest and scene, matched pack-g by SHA-256. All 843 regenerated checksums passed. The page compositor rebuilt the rest frame with zero differing pixels and passed its eight state-entry comparisons. [Staged checksums](club/art/m11w/checksums.json) · [Atlas verification](logs/m11/wool/verification.json) · [Canvas checks](logs/m11/wool/m11w/checks.json)
