# M32 · Approved palms in the Anything Else? club

10 Dec 2026 · Codex session `01a26063-d002-71b1-9d76-b1678cd7f239`

## Club

Pack-m starts from pack-l. The 14 indoor pots alternate golden cane and young Canary Island date palms. All 28 numbered outdoor trees and the 12 glazed-window specimens use the approved Mexican fans. The editable wind rig keeps the M30 meshes at their approved upright pose. Each outdoor blade bends from its hinge under the original eight-second wind control. The dry skirt yields less than the live blades. [Room at rest](drafts/m32/pack-m-night.png) · [Wind rig](blender/m32/club-m32-wind.blend)

The 1920 × 1080 still comes from the pack compositor drawing the native 960 × 540 base, rest pieces, closed doors, circuit returns, underlays and frame-zero motion. It uses exact nearest-neighbor doubling. The pack also carries the all-circuits-off composition as `dark.png` and the composited night fallback as `lit.png`. [Staged pack](packs/pack-m/)

Registered 160-sample local OptiX exposures supplied the dark, lit and crown-free surfaces. The build measured 226 fixture pass names in each scene, plus a separate on/off comparison for the VIP booth spill. Circuit textures grow where their new returns reach beyond the original rectangle. Water, rain, atmosphere and the six truss sweeps use paired quarter-cycle exposures interpolated through the original atlas cells, following M21 and M22. The sidewalk enamel keeps M22's glossy-ray exclusion. The repaired curb bands in frames 20 and 25 of strips 2 through 8 were checked against pack-l, including the translucent edges.

The 96 outdoor phases and a separate closing exposure were captured together. Two further sets of exposures recover foliage hidden behind neighboring palms when their springs take different phases. Per-pixel underlays use the surface revealed during the gust, with a crown-free capture for surfaces hidden throughout. The 14 indoor atlases repeat their approved rest cell. The window valances retain the page's frame-zero behavior.

All palm roots, planter positions, foot depths, walk polygons, avoid regions, doors, entries and seats retain their registrations. The planter/trunk holdouts span the crowns' full sway, including the four foreground pieces clipped by the bottom of the camera. The unchanged page IDs preserve the west-return and mascot-vendor rules. The formerly hidden `loop.palm-vista-1-3` now has a visible sliver and its own underlay. `palm-vista-2-1` is completely hidden in the fixed camera. [Walk-behind check at the two gate and three sidewalk pots](blender/m32/foot-check.png)

## Beach handoff

The sparse overlay uses beach-h as its checksum base. Four of the same club palms cross native row 540 into the park plates. The six park sway atlases carry some street background where their separate foliage moves aside. Those background pixels were updated through the original 48 phase masks. All nine image files differ from beach-h. The overlay contains these eleven files.

| Files | Count | Change |
|---|---:|---|
| `club-sunset.png`, `park-night.png`, `park-sunset.png` | 3 | New club palms and their continuation across the camera join |
| `motion/loop.night.sway.palm-07.png`, `motion/loop.night.sway.palm-08.png`, `motion/loop.night.sway.palm-09.png` | 3 | Replaced club background behind the night park fronds |
| `motion/loop.sunset.sway.palm-07.png`, `motion/loop.sunset.sway.palm-08.png`, `motion/loop.sunset.sway.palm-09.png` | 3 | Same background correction in the sunset light |
| `manifest.json`, `checksums.json` | 2 | The manifest points `scroll.top_night` to `pack-m`. The checksum table covers the complete beach-h overlay. |

Claude can copy the nine images into the next beach pack, merge the one manifest field into its own revision, and regenerate that pack's checksums. Of the checksummed payloads, only `manifest.json` also differed between beach-h and the local beach-i at verification. All 194 merged-over-h checksums passed, including 184 payloads identical to beach-h. The three sidewalk planter silhouettes matched the night club at all 554, 555 and 557 visible native pixels. The foreground palm pixels on both sides of the join matched their extended-camera exposures exactly. [Sparse beach files](packs/m32-sunset/) · [Beach verification](blender/m32/scroll-verification.json)

The separate Lummus Park coconut palms, including the foliage in sway sheets 07–09, remain the existing park species. The palms farther down the beach and the beach landing plate also retain their existing art. All work was local to the RTX 3050. Claude owns integration and shipping.

## Verification and review

Pack-m contains 895 SHA-256 payloads. Of pack-l's 893 payloads, 351 match byte for byte and 542 changed. The two additions are `dark.png` and `motion/loop.palm-vista-1-3.under.png`. All 890 previous asset IDs remain, with the new underlay bringing the manifest to 891. The build report lists each changed filename. [Hash and lighting report](blender/m32/night-report.json)

The fixed camera and 1,283 scene objects matched the approved M30 file at rest. The geometry check covered 54 palm specimens, 20 planters and four glazed vistas. Five offline compositions covered rest, live lighting and rain. Every changed pixel fell within the measured palm and effects regions. All 8,085 protected curb samples matched pack-l. The first and closing wind silhouettes matched at every native pixel. Independent Cycles sampling produced a maximum closing-frame color difference of 6 levels on a 0–255 scale. [Geometry comparison](blender/m32/geometry.json) · [Pack verification](blender/m32/verification.json)

Two stress poses put adjacent outdoor palms at opposite wind extremes. Every visible palm pixel had foliage coverage in both poses. Where fronds interlock, the page draws one whole palm in front of the other. The foreground palm differed from the Blender reference at 86 of 20,773 palm pixels in one pose and 139 of 21,148 in the other. The 99th-percentile color differences were 14 and 16 levels respectively. These comparisons used the offline page-layer compositor. Live browser playback is pending Claude's integration review. [Mixed-wind comparison](blender/m32/mixed-check.json)

For visual review, follow a walker behind both gate pots and the three sidewalk pots, then past the west return and mascot vendor. Watch the window fans and the roofline as neighboring fronds cross, the wet curb under a light sweep, and the four street crowns as the beach camera leaves the club. The night still shows the page's closed-door rest pose.
