# M06 · Ocean Drive club in Blender

6 Dec 2026 · Astra · Codex session `01a2494e-a901-7440-b1de-d169bee2e807`

The fixed-camera still is ready for Claude's independent review. The comparison puts the prototype and approved ImageGen design together on the left, the Blender render on the right, and matching full-size crops underneath. [Comparison](drafts/m06/compare.jpg) · [1920 × 1080 still](drafts/m06/render-01.png) · [Native still](drafts/m06/render-01-native.png)

## Camera and placement

The orthographic camera looks down 26°. Its horizontal span is 50.526 m, or 38 image pixels per meter at 1920 × 1080. A standing 1.8 m person projects to 61.5 px, between the far and near walker heights in the M04 map. The doors reach about 2.3–2.5 m at the crown, the stool seats are 0.79 m above the bar floor, and the platform is 0.905 m high. Each floor survey point was intersected with its modeled elevation. This preserves the small changes in apparent tile width across the drawing under a single orthographic camera. [M04 survey](club/data/scene-04.json)

| Landmark | Check in the 1920 × 1080 frame | Result |
|---|---|---|
| Dance floor | Project the four top vertices of each of the 48 tile meshes through the saved camera and compare with its four M04 grid intersections | Maximum error below 0.001 px across 192 corner instances |
| Dark screen | Project the four display corners and compare with the M04 screen polygon | Maximum error below 0.001 px |
| Pink script | Compare bright stroke pixels in the final PNG with bright stroke pixels in the same sloped region of draft 04 | 95% of reference pixels lie within 2.24 px of a rendered stroke. The reverse distance is 2.00 px at the 95th percentile. The largest reference-to-render gap is 7 px |
| Whole sign | Compare the glass mesh's projected bounds with the M04 box, (352, 192)–(761, 356) | Glass spans (354.2, 192.2)–(758.5, 351.5). The largest inset is 4.5 px at the lower edge |
| Bar counter | Sample the bottom edge of the warm counter lip at nine columns from x = 1075 to x = 1290 in both pictures | Median vertical difference 1 px, maximum 4 px. At x = 1183 the reference edge is y = 409 and the render edge is y = 410 |

The tile and screen figures measure geometry. Stroke and counter figures include rasterization, lighting and the final enlargement. Furniture contours, tree crowns and distant buildings were compared visually.

## Model and rendering

The scene has 264 mesh objects, 34 local lights and 12 top-level collections. The room, neon glass, lamps, screen, bar, street and individual dance tiles can be isolated. Luminous glass on equipment is parented to its fixture. The script follows the approved handwriting as swept tubing. The saved model renders with all materials and geometry inside the file. [Editable Blender scene](blender/club.blend) · [Rebuild script](blender/build_club.py)

From the project directory, after checking the shared GPU, rebuild with the project's Blender 5.2.3 executable:

```powershell
& '../standby/tools/blender-5.2.3-windows-x64/blender.exe' -b --factory-startup --python-exit-code 1 -P blender/build_club.py -- trials
```

The builder reads the M04 survey and approved M03 image, saves the scene, renders both native trials, and writes the nearest-neighbor 1920 × 1080 PNG. Omit `-- trials` for the selected 640 × 360 render only.

I chose **640 × 360 at 3×**. In the 480 × 270 trial, the glass strokes, platter rims and truss diagonals share too many four-pixel blocks. Across the sign, the 95th-percentile distance from the design's bright ink was 3 px at 480 and 2.24 px at 640. Every 3 × 3 block of the delivered frame was checked against its native pixel. [480 × 270 trial](logs/m06/trial-480.png)

Blender 5.2.3 LTS, Eevee, local RTX 3050 Laptop GPU, four render samples, Standard view transform, 0.55 px reconstruction filter and zero output dithering. Faceted base colors, local light spill and a one-native-pixel depth outline separate the shapes. Fog Glow runs at native size before enlargement. The shared GPU was clear of other Blender processes for the final pair. The first 480 render took 15.47 s including initialization, followed by 0.71 s for the 640 render in the same process. Opening the delivered blend in a fresh Blender process and rendering at 640 took 15.22 s. Its RGB pixels matched the delivered native PNG exactly.

## Stream-size review

The first render broke the handwritten letters into loops and hid the bottle rows behind the central drum. I narrowed the stroke extraction to the bright core, set the shelves forward, and corrected the height of the canopy fins. Further passes restored the open truss booms, gave the jukebox a segmented crown and grille, broadened the palm fronds, redrew the mascots as raised enamel plaques, and corrected the wet street and distant bay. The screen stays blank and the front rail openings remain clear for both chats.

The source still has heavier dark contours around the DJ stage and bar stools, more sculpted upholstery, and brighter cyan and pink reflections in the arched windows. The hotel roofs, palm crowns and broken street reflections repeat more regularly in Blender. Those differences are clearest in the side-by-side sheet. The production layer pack follows the independent review.

## Photo and rendering references

| Part | Detail used | Source |
|---|---|---|
| Ocean Drive exterior and courtyard | Stepped crowns, horizontal eyebrows, neon bands and palms between buildings | [Hotel Breakwater](https://www.thebreakwaterhotel.com/) · [Clevelander photo gallery](https://www.clevelander.com/gallery.htm) |
| Club interior, island and seating | Curved counter, stool spacing, upholstered lounge groups and small cocktail tables | [Park Central South Beach lobby bar photograph](https://www.miamiandbeaches.com/l/hotels/park-central-south-beach/25547) · [Dalia interior photographs](https://www.opentable.com/r/dalia-miami-beach) |
| Doors, entrance fins and wall lighting | Tall Deco entrance trim, fluted fittings and a ribbed fan of amber glass | [Beacon Hotel photographs](https://beaconsouthbeach.com/) · [Scalloped shell sconce](https://www.bulbsquare.com/products/modern-art-deco-scalloped-shell-amber-glass-shade-brass-frame-1-light-wall-sconce-lamp-for-bedroom) |
| Dance floor | Individual square diffusers, continuous panel surface and shallow edges | [MOKA SFX panel photograph](https://m.media-amazon.com/images/I/71iKHLWFdQL._AC_SL1000__.jpg) |
| DJ booth and decks | Two platter wells, tonearms, mixer channels and faders | [Technics and Pioneer DJ setup photograph](https://www.radiocolon.com/es/large/2-Technics-SL1210-MK7-%2B-Pioneer-DJM750-i17340.jpg) |
| Jukebox | Lit horseshoe crown, glazed selection area, side tubes and grille | [Rock-Ola Bubbler](https://www.rock-ola.com/products/bubbler-vinyl-45-bluetooth-walnut) |
| Stage towers | Four upright chords, alternating diagonal braces and a base plate | [Global Truss F34 catalog photograph and drawing, p. 38](https://www.globaltruss.com/pub/media/globaltrdownloads/downloads/g/t/gta_catalog_feb_2019_online-compressed.pdf#page=38) · [Totem assembly](https://www.123dj.com/lighting/stands/global-truss-white-lighting-truss-6-56-ft-f34-totem-system.html) |
| Street, lamps, rails and planted palms | Pool of light below each standard, stepped curb, courtyard guardrails, low planters and layered fronds | [Lummus Park lighting photographs](https://www.louispoulsen.com/en-us/professional/applications/projects-cases/public-spaces/lummus-park) · [Dorchester Hotel courtyard](https://www.miamiandbeaches.com/l/hotels/the-dorchester-hotel/1426) · [Ocean Drive promenade photograph](https://www.gordian.com/resources/miami-beach-public-safety-project/) |
| Pixel rendering | Orthographic silhouettes, limited shading ramps, deliberate outlines, low-resolution rendering and integer enlargement | [Blender Studio's 3D pixel-art study](https://studio.blender.org/blog/3d-pixel-art-in-blender/) · [Imersa Studios' pixel-sprite rendering guide](https://imersastudios.com/blog/tutorials/how-to-turn-3d-models-into-pixel-art/) |

## M06b · reviewed still and animation split · 6 Dec 2026

Render-02 is ready for Claude's visual review and the owner's pixel-size choice. The comparison puts four full 1920 × 1080 frames across the top and matching 100% crops beneath them. View at actual image size to judge the wool, cat pupils, grille slats, lettering and stair edges. The unsuffixed render-02 is the 640 version for compatibility with the original brief. [Full-frame comparison and crops](drafts/m06/compare-02.jpg) · [640 at 3×](drafts/m06/render-02-640.png) · [960 at 2×](drafts/m06/render-02-960.png) · [640 native](drafts/m06/render-02-native.png) · [960 native](drafts/m06/render-02-960-native.png)

| Review area | Change and 100% check |
|---|---|
| Mascots and jukebox | Rebuilt the sheep's scalloped wool silhouette, dark ear, muzzle and four feet. The cat has equal circular white eye meshes and centered dark pupils. Both pupils survive at 640. Their round outlines read more clearly at 960. The grille has plain parallel vertical slats and a pink, cyan and gold selector below the crown. |
| West wall and sign | Added warm divided glazing at two sill heights, violet return walls, stepped coping, a separate upper roof and tall Deco crown. Relocated the hot neon toward the front of the fascia so it remains visible at both sizes. The script follows the approved contours in three depths of modeled glass, with an unbroken underline and open counters in “else”. |
| Entries, bar and DJ | Flat-topped blue pilasters surround ribbed shells with pink, amber and cream glass. Three rows of bottle shoulders and necks are visible against dark shelving. The island has front-facing colored tubes and a separately lit central marquee. The DJ body has a dark lip, blue light bar, recessed speakers and separate platters. |
| Seating, street and city | Restored the magenta curved seats, divided backs and rolled arms, amber post insets, larger globe lights and pools on the paving. Varied the Ocean Drive fronts, brought the silhouettes between roofs forward and added brighter cyan and pink bay reflections. The camera, floor perimeter and arch openings retain their surveyed positions. |

The most visible remaining differences are the more regularly spaced hotel windows, repeated palm blade and railing shapes, and harder boundaries between the bar and stair highlights. Draft 04 varies the outline and reflected color with each stroke. The reconstruction uses repeated individual fixtures that must turn, dim or move independently. At 3× the eye holes, bottle shoulders and narrow chair seams sometimes share a native pixel. At 2× those details separate while the silhouettes still have square edges.

### Current build and verification

Blender 5.2.3 LTS, local RTX 3050 Laptop GPU, Eevee, four samples, Standard view transform, 0.38 px reconstruction filter and native-resolution fog glow. The final paired build took 18.30 s for 640 × 360 including renderer initialization, then 1.94 s for 960 × 540. The first exploratory iterations preceded the dual-size addendum. The paired passes after it were inspected at both sizes. The saved camera defaults to 640 for compatibility. Both full-size PNGs were verified against an exact integer repetition of every native RGB pixel. Reopening the delivered blend in a fresh Blender process reproduced both native frames with zero differing RGB pixels.

From the project directory, after checking the shared GPU, rebuild both sizes with the following command. The builder reads the M04 survey and the approved draft for lettering, and imports the adjacent rig helper. The saved scene contains its meshes, materials, drivers and camera. [Builder](blender/build_club.py) · [Rig helper](blender/club_animation.py)

```powershell
& '../standby/tools/blender-5.2.3-windows-x64/blender.exe' -b --factory-startup --python-exit-code 1 -P blender/build_club.py
```

The saved-scene audit passed 43 checks and evaluated all 1,661 drivers. Six hinged leaves reached their 82° endpoints. Shared wind moved 348 fronds across 54 palms and all eight fabric panels, then returned them to their rest shape after 192 frames. The tests also exercised independent tile and letter blackouts, six tracked spot assemblies, the music controls, a record play cue, linked lantern spill, aircraft blinking and both traffic directions. The four screen vertices project within 0.00004 px of the survey in the 1920 × 1080 frame. The rig was sampled without rendering animation. [Animation controls and layer plan](blender/ANIMATION.md) · [Saved-scene checks](logs/m06b/rig-checks.json) · [Exact object inventory](logs/m06b/inventory.json)

## M06c · wall surfaces and third render · 6 Dec 2026

The four columns show draft 04, render-02 at 960, render-03 at 960 and render-03 at 640. Each full frame occupies 1920 × 1080 pixels. Below each frame, the first two crops reproduce the owner's bar and west-wall views. The remaining rows cover the ten review items at the same display scale. Open the comparison at 100% to judge the joints, glasswork and contours. [Four-way comparison](drafts/m06/compare-03.jpg) · [960 at 2×](drafts/m06/render-03-960.png) · [640 at 3×](drafts/m06/render-03-640.png) · [960 native](drafts/m06/render-03-960-native.png) · [640 native](drafts/m06/render-03-native.png)

| Area | Changes checked against draft 04 |
|---|---|
| Walls and drum | The sign-wall brick supplied the joint scale and violet palette. Staggered courses run behind the mascot plaques, between the west windows and around the returns. The parapet, terrace faces and stage risers have their own dressed surfaces. Radial tiles and visible joints turn with the canopy. Its deeper violet tiers carry pink and cyan bands, a projecting marquee and warm fluted crown. |
| West facade and lettering | A thicker lavender stepped coping carries the lit roof edge. The forward fluted tower now meets the fascia over the sign, and the rear tower remains visible above the west return. The script follows the approved contours with a magenta body and narrower pale filament. Three pairs of simple brass pulls move with their doors. |
| Contours, windows and city | Major prop silhouettes have a near-black outer contour two native pixels wide at 960 and one at 640. Raised pink and cyan reflection bands cross the arched glazing behind the window palms. Layered neon wraps the pink hotel corner, and navy-teal fronds separate the roofs. Taller illuminated blue and magenta towers and a shoreline light define the bay. Roof boxes were removed and the working flag moved below the roofline. |
| Stage, street and props | Dark violet steps and thin edge lights support the DJ booth. The jukebox has amber wood and a round, dark grille with straight slats. The sheep has a lighter face and small dark eye. Lavender railing posts carry narrow amber insets, including two palm piers with independent glass and spill circuits. The brass rail uses open scrolls. |

Measurements use the same registered rectangles on the 1920 × 1080 RGB images. Luma is calculated on display RGB with Rec. 709 coefficients. Saturation is the mean HSV saturation on a 0–1 scale. [All region measurements](logs/m06c/e-color.json)

| Region and measurement | Draft 04 | Render-02 at 960 | Render-03 at 960 |
|---|---:|---:|---:|
| Whole frame, mean RGB | 87.1 / 56.9 / 138.2 | 85.3 / 61.2 / 125.5 | 86.7 / 57.4 / 136.9 |
| Whole frame, saturation | 0.687 | 0.629 | 0.678 |
| Sign, luma | 69.9 | 90.7 | 75.5 |
| Drum, luma | 95.0 | 103.2 | 95.5 |
| DJ stage, luma | 75.9 | 102.3 | 73.9 |
| Arched windows, saturation | 0.715 | 0.663 | 0.712 |
| West wall, luma | 70.5 | 75.1 | 71.5 |

The largest remaining differences in the owner crops are the even spacing and contrast of the modeled joints and the more uniform highlights across the bar. Draft 04 breaks up those highlights and softens individual joints in shadow. Across the wider scene, the drawn palms have more varied silhouettes and the far bay has a brighter horizon. The 960 grid resolves the curved drum tiles, bottle necks and eye details more clearly. Both versions are supplied for the owner's choice.

The final Eevee build took 21.67 s for the 640 native frame including initialization and 2.14 s for the 960 frame. A fresh Blender process ran all 43 rig checks, evaluated 1,731 drivers in that audit, and reproduced both native RGB frames pixel-for-pixel. Each 1920 × 1080 PNG also matched an exact integer enlargement of its native. Comparing inventories found all 644 M06b controlled objects plus the two new palm-pier circuits. The screen quad projects within 0.00004 display pixels of its surveyed corners. [Saved scene](blender/club.blend) · [Animation guide](blender/ANIMATION.md) · [Rig checks](logs/m06c/rig-checks.json) · [Pixel and inventory checks](logs/m06c/verification.json)

