# M18 · Ocean Drive high tables

7 Dec 2026 · Codex session `01a25061-d691-7333-a729-31eb742bcfbf`

Four small cocktail tables seat eight people along railing sections 1, 2, 3 and 5, counting from the left. The angled booth fence and planter pinch section 4. At the easternmost table both coral cushions show above the foreground ironwork, which conceals most of the legs. The first three sets give the clearest view of the pedestal, feet and rings. [Side-by-side comparison](drafts/m18/m18-compare.jpg) · [Blender draft at stage size](drafts/m18/3-blender.png)

## Photographic references

The first request used the owner's exact words in Google Images. Its results page was inaccessible through the research tool, so I ran the same words through the image index, then searched for Ocean Drive terraces and furniture details. [Exact Google Images search](https://www.google.com/search?tbm=isch&q=small+round+tables+in+clubs+with+high+chairs)

| Detail | What informed the draft | Photographs |
| --- | --- | --- |
| Terrace layout | The Betsy's reception setup spaces small round high-tops along its Ocean Drive deck. The club's sets follow the railing, with room to pass on the inside. | [The Betsy, upper Ocean Front Deck](https://thevendry.com/venue/122223/the-betsy-south-beach-miami-beach-fl-miami-beach-fl/space/21729) |
| Neon at night | The Clevelander's open-air counter shows how purple light separates stool silhouettes and how narrow highlights carry across a reflective surface. | [Clevelander venue gallery](https://www.clevelander.com/gallery.htm) · [Nighttime patio photograph](https://www.miamiherald.com/public/latest-news/gj6vuw/picture251758868/alternates/FREE_1140/cleve.jpg) |
| Round top and edge | Lancaster's overhead and three-quarter views show the slim lip and overhang. The draft uses dark teal lacquer with a cyan reflection and a champagne-metal rim. | [Lancaster round bar-height table, product photos](https://www.webstaurantstore.com/documents/specsheets/lancaster_table_seating_164b30rxwhm.pdf#page=1) |
| Pedestal and foot | The Ardek brass bar table has one narrow column and a broad weighted disc. Both profiles remain visible between the stools. | [Ardek furniture photographs, page 8](https://scansw.com.au/wp-content/uploads/2025/09/Ardek-Furniture-Brochure-2025.pdf#page=8) |
| Stool construction | Richardson's backless swivel stool has a round padded seat, splayed chrome legs and a circular rail for the sitter's feet. One footrest ring and a separate metal edge under the cushion survive at room size. | [Richardson model 1952, product photos](https://www.richardsonseating.com/products/double-ring-bar-stool-model-1952) |

## Comparison plates

All three panels use the same fixed-camera crop, native pixel bounds `[165, 241, 960, 508)`, from the 960 × 540 stage artwork. The individual PNGs display each art pixel as a 2 × 2 block. Labels sit above the crop. [Today](drafts/m18/1-today.png) · [ImageGen](drafts/m18/2-imagegen.png) · [Blender](drafts/m18/3-blender.png)

The built-in ImageGen tool edited the pack-i crop. It captured the teal top, rolled edge and coral seats, but placed its last group on the sidewalk. For the registered concept plate, I extracted the unobstructed furniture from the second group, placed it at the four surveyed positions, and restored the existing foreground silhouettes over the furniture and its returns. The raw generation is included for comparison. [Original generated frame](blender/m18/imagegen-source.png) · [Plate assembly](blender/m18/plates.py)

**ImageGen prompt**

> Edit this fixed-camera 795 by 267 ultra-wide pixel art crop, keep exact shot and pixel positions. New furniture ONLY inside the club, on the PURPLE FLOOR IMMEDIATELY BEHIND the front gold railing. Keep pavement and all gate openings empty. Place four little bar-height round cocktail tables, one each just behind sections 1, 2, 3 and 5, skipping the pinched fourth section in front of the angled booth fence. EXACT floor center fractions in the source crop from left and top: (0.101,0.784), (0.406,0.64), (0.604,0.543), (0.916,0.367). Per table use a slim single champagne-metal pedestal and weighted disc foot, small glossy deep peacock teal lacquer circular top with thin brass edge reflecting pink/cyan; 2 (exactly two) backless round coral-pink piped bar-height stools opposite either side, four splayed chrome legs and round footrest ring. Empty tops. In the 795px source, each tabletop is approximately 18-21 pixels wide and projects as an ellipse. Height from ground to tabletop approx 21px, each stool cushion 10 pixels wide and 15px high from ground. Preserve view of the room and silhouette of existing gold rail, gates, palms, booth, lamps, floor textures. Exaggerate wet reflections directly beneath feet, magenta bounce, narrow cyan and gold edge glints. Crisp 2D game pixel art accurately matching input pixel pitch. No text, labels or new lighting. Retain the entire original composition, at approximately 3:1 aspect.

The Blender copy contains twelve independent meshes in the M18 collection. Each stool has four legs, glides, a footrest ring and a piped vinyl cushion. The model extends the room's existing wet-stone polish locally under the furniture so Cycles can resolve the reflected legs and underside colors. A pair of 160-sample local OptiX region renders supplied the furniture difference for the pack-i rest plate. The room camera and lighting are inherited from M15. The Blender cushion highlights are softer than the concept's piping, and the real rail interrupts the eastern reflections. [Editable room](blender/m18/club-m18-tables.blend) · [Model builder](blender/m18/build.py) · [Region render setup](blender/m18/render.py)

## Placement checks

| Table | Railing section | Floor center on 1920 × 1080 stage | Verified local aisle width |
| --- | --- | --- | --- |
| 1 | 1 | 477, 849 | 44.6 px |
| 2 | 2 | 975, 781 | 44.6 px |
| 3 | 3 | 1284, 725 | 44.6 px |
| 4 | 5 | 1765, 668 | 42.0 px |

The JSON has eight `kind: seat` rows and four table polygons in left-to-right order. Each polygon covers the top's overhang projected onto the floor. Each seat's `x,y` is the stool's center at floor level. Its `anchor` is the camera projection of the cushion crown. Reopening the saved scene confirmed all twelve mesh identities, all four footprint centers and all eight pairs of coordinates. [Seat and collision data](drafts/m18/seats.json) · [Saved-scene checks](blender/m18/check_saved.py)

The furniture footprints lie within their own rail sections and on the walkable floor. All eight foot positions connect to the Ocean Drive sidewalk through the pack-i walk mask with the new table polygons applied. The width check sampled a 40-pixel-diameter moving circle along the inside edge of each set, including the existing avoid shapes, the dance floor and the new furniture envelopes. These are local aisle measurements. The three gate spans stayed clear. The check used scene.json SHA-256 `3798d3694bc5a8594ab23aa07ea00c72c7ba7f86e98478027090393598b4c537`. Owner viewing and independent Opus review are pending. [Geometry checks](blender/m18/verify.py)

## Second draft · Opus review fixes

8 Dec 2026 · SOL-M19 · Codex session `01a253a9-54cd-7d01-b890-0031ad130951`

1. **Reflections.** Cut the local polish ceiling from 0.93 to 0.47. The reflected material grades toward violet, breaks up across the stone facets and fades to zero by 60% of the furniture height. In paired 48-sample fixed-camera passes, the brightest sampled return fell from 173 to 82 RGB levels. Total added light in the registered floor windows fell 81% with the shorter, broken returns. The long lilac and blue streaks and magenta blobs dropped out.
2. **Contact.** Added one feathered violet contact decal under each of the four pedestal feet and each of the 32 stool glides. The deck-height rail conceals the foot contacts at table 4 in the wide shot. The other three sets show dark contact in paired passes with the decals enabled and disabled.
3. **Legs and footrests.** Splayed the stool legs 9.5° with wider mounting points, a base about 1.4× the cushion diameter and a single footrest at roughly one third of the stool height.
4. **Cushions.** Flattened the profiles, brightened the coral crowns and added a narrow pale welt above the darker side band. The seat anchors follow the new crowns.
5. **Pedestal foot.** Increased the disc diameter from 22.6 to 26.4 stage pixels and reduced its profile height from 4.6 to 2.7. Changed its finish to muted champagne.
6. **Tabletop rim.** Added a continuous champagne border around each teal top. The visible metal extends around the back edge in the fixed-camera shot.
7. **Footprints and aisles.** The new convex envelopes surround each full set, including the stool feet, footrest and tabletop overhang. Each covers about 85 × 21 stage pixels. I moved table 4 and its two stools 2 stage pixels toward the rail to recover aisle clearance. The sampled lanes measure 44.2, 44.2, 44.2 and 40.6 pixels, respectively. All eight approach points connect to the sidewalk. The seat points sit inside their prop envelopes and serve as the seated anchors. All three gate spans are clear.
8. **Pack handoff.** Each `HighTable.N.Top` is a separate mesh marked for a tabletop holdout. Draw that holdout above stool b’s seated chatter and before the front sitter where needed. Keep the four existing rail sections independently addressable. At table 4, use the section 5 rail cutouts `depth.street-rail-5-01` through `-04` to cover both sitters. The pack step can combine the relevant rail cutouts into a per-set layer using their existing masks and anchors.

The original room camera and existing ImageGen concept supply the second-draft comparison. The editable file reopened with four separate tops, all eight seat feet and crown anchors, all 36 contact patches and full projected coverage of the revised footprints. The draft is ready for Claude’s second review. [Comparison](drafts/m18/m18-compare-02.jpg) · [Blender draft](drafts/m18/3-blender-02.png) · [Editable room](blender/m18/club-m18-tables-02.blend) · [Seats](drafts/m18/seats.json) · [Aisle check](blender/m18/verify_02.py)

## Third draft · Second Opus review fixes

8 Dec 2026 · SOL-M19 · Codex session `01a253a9-54cd-7d01-b890-0031ad130951`

1. **Champagne metal.** Lowered metal roughness and added directional light and shadow tones. The foot has a bright center, a burnished bevel and a darker outer edge and underside. The column and stool legs now carry directional metal highlights.
2. **Contact.** Tightened all 36 decals and made them near-black. Paired passes show the thin contact under the visible feet and glides. The foreground rail covers table 4’s contact points.
3. **Footrest.** Kept one elliptical ring per stool, with bright front arcs, shaded rear arcs and darker back legs. Its full front-to-back vertical projection measures 5.69 native pixels under the fixed camera.
4. **Cushions.** Brightened the coral crowns and welt above a dark, one-native-pixel side band.
5. **Rim.** Recessed the dark teal fascia below a brighter brass band roughly one native pixel thick in the fixed-camera shot.

The approved seats and collision file match the second draft byte for byte. All eight aisle approaches still pass and the four local clearances are 44.2, 44.2, 44.2 and 40.6 stage pixels. Reopened the editable scene and confirmed its tabletop meshes, contacts and seat projections. Used local CPU draft passes while the other Blender job was running. [Comparison](drafts/m18/m18-compare-03.jpg) · [Blender draft](drafts/m18/3-blender-03.png) · [Editable room](blender/m18/club-m18-tables-03.blend)

## Fourth draft · Re-review 2

8 Dec 2026 · Codex session `01a253a9-54cd-7d01-b890-0031ad130951`

The footrest is a thicker, tilted ellipse with a pale bright front arc, a shaded but distinct rear arc and open space between them. The back-leg swatches are roughly 30% darker than the front legs. Native-pixel camera probes of each stool mesh found seven or eight columns with open space and 2–7 native pixels of vertical separation between the two arcs. The wide shot shows the ovals on the first three sets and the existing foreground rail covering the fourth. [Silhouette check](blender/m18/verify_footrests.py)

The two optional color changes are included. The cushion crown’s blue swatch value dropped about 15%, and the outer foot bevel’s three swatches are about 20% darker. The aisle checks still pass at all four tables with the approved seats and avoidance data. [Fourth-draft comparison](drafts/m18/m18-compare-04.jpg) · [Blender draft](drafts/m18/3-blender-04.png) · [Editable room](blender/m18/club-m18-tables-04.blend)

## Fifth draft · Re-review 3

8 Dec 2026 · Codex session `01a253a9-54cd-7d01-b890-0031ad130951`

Rebuilt the eight footrests as flat, horizontal oval rings supported by short dark brackets. Each ring sits at 33% of the stool height and projects to 8.36 × 2.97 native pixels from the fixed camera. Subpixel probes found open columns with 2.00–2.38 native pixels between the near and far arc centerlines. The ring keeps the brightest stool metal and the rear leg keeps its darker finish.

A planar ray probe traced the lilac glint under table 1’s right stool to the bright ring arc. The replacement material reduces only that stool’s ring reflection. In matched CPU drafts the four bright floor samples dropped from RGB (179, 102, 229) to at most (118, 75, 153). The seat file and the four 40-pixel aisles still pass. [Fifth-draft comparison](drafts/m18/m18-compare-05.jpg) · [Blender draft](drafts/m18/3-blender-05.png) · [Editable room](blender/m18/club-m18-tables-05.blend)
