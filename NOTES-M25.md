# M25 · Frisbee flight and bonfire reflection

9 Dec 2026 · Codex session `01a25c76-134a-7cb3-8172-a1cdfbc8013f`

The local candidate is [beach-h](club/art/beach-h/manifest.json). Open the [frisbee flight preview](drafts/m25/flight-preview.html) to see both catches at the landing camera. It opens directly from disk. The background holds surf frame 17 so the disc is easy to follow.

| Finding | 1 · Beach-g today | 2 · ImageGen draft | 3 · Beach-h render |
|---|---|---|---|
| 25 · Frisbee | [Original disc](drafts/m25/25-1-beach-g.png) | [Mid-pass concept](drafts/m25/25-2-imagegen.png) | [Mid-pass render](drafts/m25/25-3-beach-h.png) |
| 26 · Bonfire | [Original reflection](drafts/m25/26-1-beach-g.png) | [Wave reference](drafts/m25/26-2-imagegen.png) | [New reflection](drafts/m25/26-3-beach-h.png) |

All six stills use the 1920 × 1080 landing framing. Both findings share one design draft so they can be judged together. The original and candidate stills use the pack artwork at the same surf phase, without walkers. Sol's original live captures show the scene with real chat. [Landing](qa/sol-1/soak/landing.png) · [Settled beach](qa/sol-1/soak/beach-settled.png)

## Frisbee handoff

The pack manifest entry with ID `frisbee` has `kind: prop` and `draw: page`, like the volleyball. Its `flight` object records the point centers, stage-pixel arc, frame order and timings. The plate has clean sand at both the former disc and its painted contact shadow. [Manifest](club/art/beach-h/manifest.json) · [Sprite](club/art/beach-h/props/frisbee.png)

| Property | Value |
|---|---|
| Sprite sheet | 96 × 16 native px, three cells in one row, transparent straight alpha |
| One cell | 32 × 16 native px, drawn at 64 × 32 stage px |
| Center anchor | (16, 8) native or (32, 16) stage px, measured from the cell's top left |
| Throw / catch A | (1333, 1954) stage px, inward side of right-facing `frisbee-1` |
| Catch / throw B | (1521, 1912) stage px, inward side of left-facing `frisbee-3` |
| Suggested motion | 920 ms per flight, 32 stage px above the straight hand-to-hand line at midpoint, 480 ms held at each catch |
| Outbound bank | Cell 0 at −8° until 24% of flight, cell 1 level until 76%, cell 2 at +8° through the catch. Return in reverse order. |

For elapsed fraction `t` from zero to one, use `x = ax + (bx - ax) * t` and `y = ay + (by - ay) * t - 128 * t * (1 - t)`. Both endpoints are disc centers. Keep the final cell at the receiver until their return throw. The proof peaks 32 px above the interpolated line at midpoint (1427, 1901). For live actors, the two grips use an inward offset of 18 stage px and a rise of about 32 stage px from each spot. The other facing pair can use the same offsets if Claude selects occupied spots dynamically. The scene's four existing frisbee spots are intact.

I chose a short pass that a stationary receiver could catch. The beach sunset photos show the flattened upper face and reach at the catch. Vancouver Ultimate League's guidance explains how spin stabilizes a flat flight. Duration and height here are animation choices for the authored separation. [John Rowell's Gokarna beach photographs](https://www.john-rowell.com/blog/2016/1/16/gokarna-more-than-just-beaches) · [Beach catch at sunset](https://mauirippers.com/blogs/news/easy-diy-beach-games-for-every-beach-day) · [Vancouver Ultimate League throwing and catching](https://www.vul.ca/content/players/throwing-and-catching)

## Bonfire reflection

The water now breaks the gold into wide crests, narrow glints and dark gaps. Two crossing swells shift the center and width of the bonfire's optical return in the wet-strand and Atlantic materials. The tower keeps its original shader. The candidate uses a narrower lateral excursion than the draft where the reflection approaches the pink neon. Shoreline photographs informed the bright core, the interrupted horizontal glints and the change in width toward the viewer. [Vadim Sadovski's shoreline bonfire](https://unsplash.com/photos/bonfire-near-body-of-water-during-night-time-AmtDxJpEEEg) · [Beach fire reflected in shallow water](https://www.premierliveaboarddiving.com/assets/img/anne-bonny/4-ANNE_BONFIRE.jpg)

I rendered the landing with the old return, the return extinguished and the new return. The registered differences remove old gold baked outside the original additive light crop. Beach-h extends the bonfire light crop to the left without moving its flame. A small, fire-owned swash sheet sits above the existing surf patch and below the additive lamp. Its 48 frames carry the corrected pixels where moving foam covers and uncovers lit water. The original surf sheet, its placement and its phase are byte-identical.

## Verification and handoff

- Verified all 192 beach-g SHA-256 entries and all 194 beach-h entries, including manifest coverage and native sheet geometry. The two new files are the disc and the bonfire swash correction. The three changed entries are the beach base, the bonfire light sheet and the manifest. [Beach-h checksums](club/art/beach-h/checksums.json)
- Compared the polished candidate against beach-g over all 48 landing frames. Every pixel outside the two edit regions matched. At phase 17 the count of bright gold texels grew from 2,841 to 2,984. The increase ranged from 4.0% to 7.6% over the loop. The check counted water-region texels with red above 200, green above 160 and red at least 25 above blue. [Measurements](blender/m25/verification.json)
- Checked release, midpoint, both holds, both return phases and the loop seam in the local preview. Claude reported that independent review passed both original fixes before requesting the polish below. Production flight integration is Claude's handoff.
- Editable [Blender scene](blender/m25/beach-h.blend). Rebuild locally in order with [scene and disc passes](blender/m25/render.py), [48 shoreline phases](blender/m25/shore.py), [clean sand and mid-flight scene](blender/m25/finish_scene.py), [pack assembly](blender/m25/pack.py) and [frame comparison](blender/m25/review.py). The starting scene is `blender/m17/club-m17-beach-04.blend`. The two shoreline scripts open the staged M25 scene. Pack assembly expects a fresh copy of beach-g at beach-h.

## Post-review polish · 9 Dec 2026

Each bank now has a one-native-pixel coral rim, 12 pixels long, following the top face inside the dark outline. Its color, RGB (242, 142, 128), comes from the landing palette. The alpha silhouette matches the reviewed sprite in all three cells. [Polished frisbee still](drafts/m25/25-3-beach-h.png)

The full-plate check searched every native template position for the old disc and, separately, its painted shadow, allowing two levels of error per RGB channel. Both patterns were found exactly once in the beach-g positive control. A second check compared the original locations directly with the clean Blender sand. It caught one faint shadow texel at stage (1560, 1920), which the polish restores. All 235 disc and 164 shadow texels in the registered comparison now match the clean render exactly. [Pixel check and results](blender/m25/polish-verification.json)

| Complete beach-h plate | Native pixels | Old disc matches | Old shadow matches |
|---|---:|---:|---:|
| beach-sunset | 960 × 444 | 0 | 0 |
| park-sunset | 960 × 360 | 0 | 0 |
| park-night | 960 × 360 | 0 | 0 |
| club-sunset | 960 × 540 | 0 | 0 |

Five isolated gold dashes occupy gaps in the water. Nine selected right-hand stroke ends near the top and bottom retract by 3–9 native pixels. The lit lower strokes at screen y 940–1030 use colors sampled from the existing water palette at every phase. Across the 48 frames, texels that stayed bright gold had a median blue-channel decrease of 19–20 levels. Their mean weighted sRGB brightness changed by −1.77 to +0.40 levels on a 255-point scale. [Polished reflection still](drafts/m25/26-3-beach-h.png)

The reviewed and polished beach-h composites matched outside the authorized regions in all 48 frames. The check also compared every lit texel in the adjacent tower-return mask and found zero changes. Only the disc sprite, bonfire light atlas and one shadow texel in the beach base changed among the 194 hashed payloads. The finish is applied on the native grid during pack assembly, after the Blender passes. [Pixel finish](blender/m25/pixel_finish.py) · [Verification code](blender/m25/polish_check.py)

## ImageGen

Built-in ImageGen used the [registered landing reference](drafts/m25/landing-reference.png). The [original generated image](drafts/m25/imagegen-source.png) is saved alongside the review stills. The prompt was:

> Edit the supplied clean pixel-art beach landing still, at the exact same fixed-camera widescreen 16:9 framing. Only two local edits. Move the small coral/magenta frisbee from the upper-right sand (89% across, 10% down) to mid-pass between the two cone markers, about 82% across, 12% down. Keep the two cones. Restore clean sand and eliminate the old disc shadow. Show the spinning disc nearly flat, a shallow coral ellipse with dark magenta rim, slight bank, subtle top highlight, no motion trails. Directly below the bonfire, reshape ONLY the existing gold reflection on wet sand and water: a strong yellow-white broken path, ribbons with differing widths sweeping out left then right, dark gaps, smaller glints ending at irregular lengths. Make its outer silhouette meander conspicuously rather than a straight column. Preserve the adjacent straight pink neon reflection and all other reflections. Match existing warm palette, hard-edged pixel-art blocks, original lighting and all props. Keep everything else registered; no figures, text, labels, borders or UI.
