# M30 · Miami Beach club palms

10 Dec 2026 · Codex session `01a26002-4e06-7fd3-ab86-c4149d542270`

All 14 club-floor pots alternate by palm ID. The odd-numbered pots hold golden canes, including the white planter at the west gate rail. The even-numbered pots hold young Canary Island dates. The 28 outdoor numbered palms and 12 palms in the glazed bay views are Mexican fans. [Night draft](drafts/m30/club-palms-draft.png) · [Editable Blender scene](blender/m30/club-m30-palms.blend)

## Round 2 corrections · 10 Dec 2026

- **East-door date, palm-04.** The one dry feather now sits high behind the rosette. I narrowed the stock and its diamond scars to 47% of their previous modeled width and raised the crown attachment. The fixed camera now shows a slim section of trunk down to the white planter rim. The disco ball still sits in front of the lower planter, as it does in Pack L. The date comparison now uses this planter so the clearance is visible at room size. [East-door comparison](drafts/m30/compare-date.png)
- **Foreground fans, palms 39–42.** Each live blade now splits about halfway back toward its hinge. A raised violet rib and dark valley run along each finger. These faces catch enough light for the folds to read where one dark blade crosses another. The fan comparison shows the three crowns cut by the bottom-right camera edge, alongside the full M28 specimen. [Foreground comparison](drafts/m30/compare-fan.png)
- **Golden canes.** Each of the seven clumps has two short colored caps, cyan on the leftmost frond tip and muted magenta on the rightmost. Interior leaflets and midribs use green and gold. At room size the colored tips are subtle, especially in the smallest pots. [West-door comparison](drafts/m30/compare-cane.png)

I checked the saved scene and all nine comparison panels. The camera, all 54 palm roots, the 20 planter meshes, and the 13 palm contact-shadow meshes passed the registration checks. Both sidewalk ghost measurements and all three road/floor reflection measurements reproduced the previous round’s values to the reported precision. The updated draft awaits independent review. [Pixel checks](blender/m30/check_revision.py) · [Blender geometry and material checks](blender/m30/verify.py)

## Round 1 corrections

The first draft’s thin foliage disappeared against dark glass, and the side-street fans looked alike. The revised Blender scene puts a one-native-pixel indigo edge **inside** the visible palm silhouette. The mask respects lamps, rails, and window frames in front of the foliage. Broader leaf surfaces carry cyan and magenta facets along the folds. Their shapes and highlights are in the editable scene.

- **Mexican fan.** The 40 fan crowns are 27–34% wider at the same projected height. Each paddle opens from its own raised stalk and curls at the tips. Three shorter front fans cover the crown center. Dark hanging fronds sit above a banded trunk with a magenta side facet. The side-street, bay, and foreground trees alternate between three crown proportions, with separately varied rotation, tilt, leaf count, and droop. The bay and window crowns now read as dark masses against lit scenery. At the smallest street and window sizes, neighboring pleats still merge more often than in M28. [Current fan comparison](drafts/m30/compare-fan.png) · [UF/IFAS species photographs](https://ask.ifas.ufl.edu/publication/ST670/pdf)
- **Golden cane.** The seven clumps keep their individual yellow stems. Overlapping inner leaflets give each green spray more body, and a narrow highlight follows the upper side of each feather. The west-door specimen spreads 7% wider than before and is taller and more upright than the M28 planter illustration. The west gate rail still partly hides the smaller clump there. [West-door comparison](drafts/m30/compare-cane.png) · [NC State stem and leaf photographs](https://plants.ces.ncsu.edu/plants/chrysalidocarpus-lutescens/)
- **Canary Island date.** The rosettes spread 30% wider. Their outer fronds arch below the crown, with saturated teal bodies and cyan and magenta tips. A thicker stock carries larger diamond scars. Two amber stalks hang toward the camera beside it. The west-door date shows the stalks clearly. In the smallest pots, amber reads as a warm cluster and individual trunk diamonds occupy only a few pixels. [Current date comparison](drafts/m30/compare-date.png) · [NC State form and fruit photographs](https://plants.ces.ncsu.edu/plants/phoenix-canariensis/)

### Sidewalk ghosts and crown reflections

Courtyard palms 13 and 11 produced pale angular reflections beside street lamps 03 and 05. The revised scene excludes these two palms from glossy rays, retains their camera visibility and contact shadows, and gives the other crowns a dimmer version of their own pigment when seen in reflection. The lit-window, lane-paint, and lamp streaks remain visible in the street.

The table measures the flagged areas in the finished still. For each area, the check selects native pixels where the first draft was more than eight display-luma levels brighter than Pack L. It then measures those same pixels in the revision. Values are median excess brightness over Pack L on a 0–255 display scale. This measures the removal of the bright shapes without counting street lights that were already present. [Pixel check](blender/m30/check_revision.py)

| Review area, stage coordinates | Native pixels compared | First draft | Revision |
|---|---:|---:|---:|
| Sidewalk around (565, 962) | 169 | 29.2 | 0.0 |
| Sidewalk around (1835, 708) | 123 | 29.2 | 0.0 |
| Road at x 20–60, y 800–830 | 244 | 39.9 | 2.9 |
| Road at x 100–150, y 890–920 | 290 | 64.6 | 0.0 |
| Floor at x 1330–1360, y 520–560 | 85 | 16.5 | 0.8 |

The three comparisons use the existing M28 illustrations at their original stage scale. Pack L and the revised render use the same crop in the outer panels. The still is a 32-sample local OptiX exposure through the M22 camera and compositor, with the palm outline applied at 960 × 540 and the final image doubled by nearest neighbor. The nine image crops and exact 2× expansion passed pixel comparison. All 54 root positions match the first draft, and the largest projected height change is under 0.05 stage pixel. Round 2 accepted the room-size outlines, date rosettes, reflection cleanup, bay and window silhouettes, and variation between fans. [M28 selection and photo research](NOTES-M28.md)

## Placement

Height is measured from the soil surface or outdoor trunk foot to the highest vertex. The next column gives the projected height in 1920 × 1080 stage pixels. Lean is the inclination of the trunk, or of the tallest principal cane, measured from vertical. The heading gives its horizontal direction, with 0° along Blender +X and 90° along +Y. The frond count includes the dry ones. Each specimen has a named Blender collection and separate editable stem and frond meshes. The 12 window specimens follow the plane of the existing shallow relief.

| Palm ID | Location | Species | Height (Blender units) | Stage height (px) | Lean | Heading | Fronds |
|---|---|---|---:|---:|---:|---:|---:|
| palm-01 | Palm at west door, left | Golden cane | 3.13 | 103 | 13.9° | -132° | 27 |
| palm-02 | Palm at west door, right | Canary Island date | 2.26 | 83 | 5.1° | -10° | 17 |
| palm-03 | Palm beside jukebox | Golden cane | 1.43 | 61 | 8.1° | -89° | 15 |
| palm-04 | Palm between east doors | Canary Island date | 2.13 | 79 | 4.5° | -12° | 12 |
| palm-05 | Palm at bar left | Golden cane | 1.38 | 52 | 1.8° | 175° | 20 |
| palm-06 | Palm at bar bench | Canary Island date | 1.34 | 52 | 7.4° | 109° | 13 |
| palm-07 | Palm at bar rail end | Golden cane | 1.38 | 55 | 16.4° | 121° | 24 |
| palm-08 | Palm left of window sofa | Canary Island date | 1.10 | 45 | 6.7° | 133° | 12 |
| palm-09 | Palm at middle window | Golden cane | 2.59 | 85 | 11.4° | -83° | 21 |
| palm-10 | Palm behind east booth | Canary Island date | 1.77 | 70 | 4.9° | 144° | 16 |
| palm-11 | Palm at east booth end | Golden cane | 1.85 | 79 | 12.3° | 45° | 29 |
| palm-12 | Small palm between lounge rails | Canary Island date | 1.09 | 39 | 7.2° | -31° | 13 |
| palm-13 | Palm and planter in west front rail | Golden cane | 2.22 | 78 | 9.9° | -68° | 17 |
| palm-14 | Palm and planter in east front rail | Canary Island date | 1.86 | 68 | 7.9° | -116° | 16 |
| palm-15 | Side street palm, north | Mexican fan | 3.71 | 128 | 6.7° | 166° | 21 |
| palm-16 | Side street palm, middle | Mexican fan | 3.49 | 132 | 6.2° | 145° | 24 |
| palm-17 | Side street palm, south | Mexican fan | 3.72 | 133 | 7.1° | -31° | 24 |
| palm-18 | Ocean Drive palm, west | Mexican fan | 2.12 | 77 | 7.0° | 98° | 20 |
| palm-19 | Ocean Drive palm, middle | Mexican fan | 2.03 | 75 | 7.1° | 43° | 25 |
| palm-20 | Ocean Drive palm, east | Mexican fan | 2.15 | 74 | 1.9° | -156° | 24 |
| palm-21 | Bay skyline | Mexican fan | 3.60 | 131 | 3.3° | 86° | 21 |
| palm-22 | Bay skyline | Mexican fan | 3.54 | 118 | 6.0° | 10° | 25 |
| palm-23 | Bay skyline | Mexican fan | 3.32 | 119 | 4.6° | 108° | 24 |
| palm-24 | Bay skyline | Mexican fan | 2.61 | 98 | 5.6° | 127° | 20 |
| palm-25 | Bay skyline | Mexican fan | 4.26 | 150 | 6.6° | 50° | 25 |
| palm-26 | Bay skyline | Mexican fan | 2.97 | 96 | 3.9° | -48° | 23 |
| palm-27 | Bay skyline | Mexican fan | 2.85 | 90 | 7.2° | -22° | 21 |
| palm-28 | Bay skyline | Mexican fan | 2.94 | 103 | 4.7° | 105° | 24 |
| palm-29 | Bay skyline | Mexican fan | 2.46 | 89 | 5.0° | -61° | 24 |
| palm-30 | Bay skyline | Mexican fan | 2.29 | 83 | 5.8° | -128° | 20 |
| palm-31 | Bay skyline | Mexican fan | 2.66 | 95 | 5.8° | -88° | 25 |
| palm-32 | Bay skyline | Mexican fan | 2.93 | 98 | 5.3° | 141° | 23 |
| palm-33 | Bay skyline | Mexican fan | 1.93 | 72 | 7.1° | -10° | 20 |
| palm-34 | Bay skyline | Mexican fan | 2.25 | 83 | 6.6° | 88° | 25 |
| palm-35 | Bay skyline | Mexican fan | 2.70 | 100 | 2.7° | -22° | 24 |
| palm-36 | Bay skyline | Mexican fan | 3.77 | 127 | 4.8° | 127° | 21 |
| palm-37 | Bay skyline | Mexican fan | 3.34 | 117 | 4.3° | -96° | 24 |
| palm-38 | Bay skyline | Mexican fan | 3.79 | 126 | 4.1° | 5° | 23 |
| palm-39 | Foreground | Mexican fan | 4.99 | 174 | 5.0° | 176° | 20 |
| palm-40 | Foreground | Mexican fan | 4.35 | 165 | 3.5° | 34° | 24 |
| palm-41 | Foreground | Mexican fan | 4.46 | 146 | 6.9° | -141° | 23 |
| palm-42 | Foreground | Mexican fan | 4.35 | 164 | 3.7° | 61° | 21 |
| palm-vista-1-1 | Window relief | Mexican fan | 1.77 | 61 | 4.8° | 26° | 24 |
| palm-vista-1-2 | Window relief | Mexican fan | 2.85 | 98 | 1.1° | -162° | 23 |
| palm-vista-1-3 | Window relief | Mexican fan | 1.74 | 61 | 1.3° | 21° | 20 |
| palm-vista-2-1 | Window relief | Mexican fan | 1.87 | 63 | 0.1° | -36° | 25 |
| palm-vista-2-2 | Window relief | Mexican fan | 2.98 | 102 | 5.3° | -27° | 24 |
| palm-vista-2-3 | Window relief | Mexican fan | 1.84 | 61 | 1.3° | -29° | 20 |
| palm-vista-3-1 | Window relief | Mexican fan | 1.74 | 62 | 2.3° | 148° | 25 |
| palm-vista-3-2 | Window relief | Mexican fan | 2.77 | 99 | 0.1° | -45° | 23 |
| palm-vista-3-3 | Window relief | Mexican fan | 1.84 | 61 | 0.6° | -30° | 21 |
| palm-vista-4-1 | Window relief | Mexican fan | 2.04 | 67 | 3.6° | -42° | 25 |
| palm-vista-4-2 | Window relief | Mexican fan | 2.93 | 101 | 6.0° | 139° | 23 |
| palm-vista-4-3 | Window relief | Mexican fan | 1.64 | 60 | 2.5° | 138° | 20 |

Reopening both files confirmed identical fixed-camera transforms, orthographic scale, and camera shifts. All surviving faces in the 20 planter meshes and four window backgrounds matched by world coordinates, winding, and material. All 13 existing palm contact-shadow meshes also matched. The placement survey records the base and projected bounds for each replacement. Wind and walker occlusion need the phase-by-phase checks below. [Placement measurements](blender/m30/placement.json) · [Reopen verification](blender/m30/verify.py)

## Stage 2 estimate

Allow **3–6 local RTX 3050 GPU hours** for the approved night pack and **another 3–6 working hours** for rigging, assembly, and review. For a local build the GPU rental cost is **$0**. Electricity depends on measured workstation power and the owner’s tariff. These are planning estimates. M22 captured 97 cropped sway poses of its two palms in about three minutes. The earlier whole-room pipeline budgeted 3–5 local GPU hours. M30 spans the room, includes the window cutouts, and has substantially more fronds. The estimate assumes shared captures for trees on the same wind clock. [M22 wind log](blender/m22/wind.log) · [Earlier room estimate](NOTES-M10.md)

1. **Plates and lighting.** Render the registered lit and dark plates and resting silhouettes at production quality. Recalculate affected circuit returns wherever the new foliage casts a shadow, blocks a fixture, or picks up spill. Compare neutral, all-on, and isolated circuits at the same seed.
2. **Reflections.** Rebuild floor and wet-road returns affected by foliage and trunks, including overlapping rain and light-sweep cells. Retain the M22 sidewalk planter glossy-ray treatment. Check the curb and protected pier lamps against Pack L.
3. **Wind and underlays.** Bind the editable fronds to the club wind controls with species-appropriate bending. Capture 96 phases and the closing pose for each affected group, including shallow window reliefs. Generate rest patches and clean full-sway underlays with the moving crowns removed. Check for stationary foliage, blank halos, and a visible seam between the last phase and the first.
4. **Walk-behind pieces.** Recut the planter, trunk, and foreground masks at their original foot depths. Use crown-free RGB for rail, lamp, and furniture pieces crossed by the moving leaves. Verify the original avoid regions and manually inspect a walker passing in front of and behind each gate planter and the three Ocean Drive planters.
5. **Assembly.** Register new bounds, origins, source controls, atlas cells, and checksums. Compare the composited rest and moving states with the new captures, and hash-check unaffected assets. This estimate covers the night club. Claude’s independent visual review and the owner’s decision precede the pack build.
