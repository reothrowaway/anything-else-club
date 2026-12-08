# M15 · Look-01 production study

7 Dec 2026 · Codex session `01a24e3b-947a-7b83-819d-f05a8aca6cf6`

## Photographic references

The approved [look-01 pictures](suggestions/look-01/after/NOTES.md) set the composition, palette and scale. The photographs below supplied construction and material details. Direct Google Images results were inaccessible through the search tool, so I also searched its image index for each item. The setting reference shows the way Ocean Drive's neon separates the sidewalk furniture from the buildings. [Ocean Drive at night](https://commons.wikimedia.org/wiki/File:Ocean_Drive_at_Night_(1).jpg)

| Item | Detail studied | Photographs |
| --- | --- | --- |
| F8 · Lit panels | Dark panel frames around pink and blue diffusers, reflections continuing through the glass | [MOKA modular LED floor](https://www.mokalighting.com/en-es/collections/led-dance-floor-series/Floor-Tile-Series) |
| F7 · Terrazzo medallion | Radial brass dividers of different lengths, fine aggregate and restrained stone colors | [Kubisak brass sunburst inlay](https://kubisakmodern.design/tables/terrazzo-marble-with-brass-sunburst-inlay-coffee-table) · [Miami Art Deco interiors](https://www.re-thinkingthefuture.com/architects-lounge/a433-art-deco-through-10-buildings-in-miami-florida/) |
| A3 · Dominoes | Ivory tiles, black pips, bent chains, hand scale and a crosswise double | [Domino Park, Calle Ocho](https://www.miamiandbeaches.com/things-to-do/attractions/explore-calle-ocho-in-little-havana) · [Table and hands](https://onthegrid.city/miami/little-havana/domino-park) |
| A4 · The next record | Open lattice sides, thick top rim and offset jacket tops | [Gil & Roy loaded record crate](https://www.gilandroyprops.tv/products/black-plastic-milk-crate-with-assorted-vintage-vinyl-records) |
| A5 · Fresh lime | Cantilever lever, conical strainer, weighted foot and clearance for a receiving glass | [Choice commercial citrus juicer](https://www.webstaurantstore.com/choice-mcj-1-manual-commercial-citrus-juicer/407MCJ1.html) |
| F6 · Mirror ball | Faceted mirror rows, short spindle, dark gaps and separate pinspot | [ProX mirror ball, motor and pinspot](https://www.idjnow.com/prox-mb-20-20-inch-mirror-ball-with-motor-and-pinspot.html) · [ADJ motor and mounting plate](https://proadv.com/american-dj-1-rpm-mirror-ball-motor/) |
| A1 · Cafecito cart | A compact worktop on wheels, small white serving cups and octagonal cafetera | [Cafécito Cart photographs](https://www.zola.com/wedding-vendors/wedding-bar-services/cafecito-cart-by-1928-cuban-bistro) · [Cuban coffee and service](https://volcanicacoffee.com/blogs/news/what-is-cuban-coffee-guide-cafe-cubano) |
| F3 · Door staff | Broad alligator jaw, white dinner-jacket lapels, brass ball finials and velvet rope sag | [Alligator profile](https://prints.grahamsaxby.com/products/alligator-grin-1) · [White dinner jacket](https://www.brooksbrothers.com/classic-fit-wool-1818-dinner-jacket/MZ00093.html) · [Rope and stanchions](https://www.ebay.ca/itm/186247859118) |
| F5 · Bottle service | Tilted bottle in a reflective bucket, a fountain above the neck and warm spill on the table | [VIP table service](https://peachesandcream.hu/en/asztalfogalas) · [VIP signs and bottle presentation](https://nightclubsigns.com/blogs/latest-blogs/bottle-service-pricing-strategies) |
| A2 · Limbo | Weighted stands, separate crossbar, supports at the head of each stand | [GoSports Get Low limbo set](https://www.playgosports.com/products/gosports-get-low-limbo-premium-wooden-limbo-game) |
| F2 · Drinks | Stemmed and straight-sided glasses, parasol, mint and pale beer head at an Ocean Drive bar | [Havana 1957, Ocean Drive](https://www.miamiandbeaches.com/l/eat-and-drink/havana-1957-ocean-drive/12863) · [Glass silhouettes](https://www.vocabineer.com/types-of-drinking-glasses/) |

## Build

The editable room retains the pack-h camera and M10 glossy materials. The LED material uses the existing 48 tile objects, their fixture groups and the original strength drivers. Each tile has a registered UV face, a dark gasket, a colored rim and a brighter center. The compositor still receives the reflected console and jukebox through the glass. Local OptiX photographed the floor region and each panel turned on and off at 160 samples. The static packer applies the display-space difference inside the changed regions and apportions the light layers there. [Floor builder](blender/m15/floor.py) · [Static layer packer](blender/m15/pack_static.py)

The terrazzo has separate brass dividers, stone chips, sheep fleece and cat profile. The booth table carries five ivory dominoes. The record crate has a slotted wall, three jackets, an exposed LP and a cyan center label. The citrus press stands on the left end of the bar with a cut lime in the strainer and a glass below. The queue posts sit beside the entrance. [Fixture geometry](blender/m15/fixtures.py)

The editable scene contains the event pieces, both new characters and the six-glass study in separate M15 collections. Moving parts have individual meshes and rigs. The `phase` property runs from 0 to 1. The vendor and bouncer each have two poses selected by `state` (0 for idle, 1 for serve or wave). The atlas photographer advances those controls while keeping the original club clocks still. The sheet retains the color seen in the room and the traced return beneath the figure. The vendor's pavement return fades into broken horizontal bands. The mirror-ball pinspots and bottle embers use separate Blender emission passes registered to the same camera. [Current Blender scene](blender/m15/club-m15-f5-spray.blend) · [Sparkler geometry](blender/m15/f5_spray.py) · [Revision geometry](blender/m15/opus_model.py) · [Emission passes](blender/m15/opus_emission.py) · [Character rigs](blender/m15/characters.py) · [Region photographer](blender/m15/capture.py)

## What to inspect at room size

The middle column uses the approved picture registered to the club camera. The two outside columns use the page compositor. Each comparison includes native-size and 2× crops. State loops have a separate idle midpoint. In the whole-room image the vendor serves and the bouncer waves. [Whole room](drafts/m15/all.jpg)

| Study | Asset and remaining visible difference from its draft |
| --- | --- |
| [F8 · LED panels](drafts/m15/F8.jpg) | All 48 `tile.rNcN` controls keep their IDs, geometry, dimensions and additive blend. The Blender cores are brighter and their gradients more regular. The console and jukebox reflections cross the panels. |
| [F7 · Terrazzo](drafts/m15/F7.jpg) | Static stone and dull brass between the steps and lounge. A room-size pass widened the rays and engraved the profiles' eyes, muzzles and whiskers. The sheep's fleece outline is flatter than the draft. |
| [A3 · Dominoes](drafts/m15/A3.jpg) | The 16-frame hand loop starts with the coral sleeve at seat height. The hand carries the double to its registered contact pose halfway through. The tabletop candle still competes with the pips at room size. |
| [A4 · Record crate](drafts/m15/A4.jpg) | The crate sits at 40° on the riser. Both visible walls have navy slots. A coral sleeve leans from the rim below the exposed black disc and cyan label. A camera first-hit mask supplies the walker silhouette. |
| [A5 · Lime press](drafts/m15/A5.jpg) | Static appliance plus `loop.bar-lime-press` in `bar.press`, 18 frames at 12 fps. The green half and glass stay in place as the lever moves. The chrome reads paler than the draft. |
| [F6 · Mirror ball](drafts/m15/F6.jpg) | The grout sits behind the cyan, magenta and white facets across the ball's face. The ball and additive pinspots share a 24-frame music clock. Each frame has 52 distinct 2×2 spots. Between 36 and 38 are centered on the checkerboard, with a second row sweeping the stage apron and a few on the surrounding floor. |
| [A1 · Cafecito](drafts/m15/A1.jpg) | `mascot.vendor` has 32-frame idle and 24-frame serve states, underlays and moving depth masks. The coral-shirted vendor wipes, tips the pot, looks along the sidewalk and offers a white cup. The cart front is simpler and its paving reflection more visible. |
| [F3 · Bouncer and rope](drafts/m15/F3.jpg) | The magenta velvet is one shade brighter. Four depth slices follow the rope between the brass posts east of the entrance. The bouncer's 32-frame idle and 24-frame wave use the reviewed atlases. |
| [F5 · Bottle service](drafts/m15/F5.jpg) | Two white neck pixels meet a continuous 1×4 gold stem. Three two-pixel streaks follow the fan outward. All 20 frames contain 17 gold or amber pixels and two white pixels, spread across an 8–10-pixel fan with three clear rows below the lamp. The silver bucket and its warm spill use the positions accepted in the previous review. Both assets use group `vip` and rest 0. |
| [A2 · Limbo](drafts/m15/A2.jpg) | Thirteen-pixel feet support pink chrome posts with cyan edge highlights and bright caps. The bar carries alternating red-coral and cream stripes. The far stand, crossbar and near stand have separate walker holdouts at 682, 692 and 699. A dancer at the under mark sorts at 690. |
| [F2 · Drinks](drafts/m15/F2.jpg) | Six rendered glasses occupy equal cells in the transparent sheet. The amber parasol and lime garnish reduce to a few pixels at room size. [Drink sheet](club/art/m15/sprites/drinks.png) |

## Page data

- `queue.gap` is [818, 882]. The four waiting positions run from [902, 898] to [1000, 883], nearest the gap first. Each position and 25 samples along each connecting segment passed the original walk and avoid polygons.
- `limbo.under` is [497, 690], `from` is [486, 662], and `to` is [509, 719]. All three are walkable points on the surveyed checkerboard.
- `drinks` describes a 6 × 1 sheet with 11 × 16 native cells, drawn at 22 × 32 stage pixels. Each drink uses a bottom-center anchor. `drink_spots` maps each of the 17 exact seat names to `{x,y,z}`. Camera rays confirmed an upward-facing counter or tabletop at every anchor. [Surface survey](logs/m15/refinement/captures/table-survey.json) · [Manifest](club/art/m15/manifest.json)

## Verification and review

All 880 SHA-256 entries passed. Against the M15 delivery reviewed by Opus, 834 files match byte for byte and 46 changed. Pixel comparison found zero differences outside the requested regions and loops. Against pack-h, 703 of the original 841 PNGs match byte for byte. All 218 M15 motion and light cells passed atlas readback, both character state pairs share their entry cells, and the rest rebuild matches the fallback exactly. [Checksums](club/art/m15/checksums.json) · [Revision comparison](logs/m15/opus1/revision-check.json) · [Pack verification](logs/m15/opus1/verified.json)

On port 18784 both the regular club page and Claude's QA page loaded the candidate with 216 lights, 153 loops, six doors, six sweeps and 187 walker holdouts. The run recorded zero page exceptions, missing images or failed pack requests. In the browser's Canvas compositor, both pack-h and M15 rebuilt their respective fallback images with zero differing RGBA pixels out of 518,400. The headless browser closed and the port was released. [Page check](logs/m15/page/check.json) · [M15 Canvas rest image](logs/m15/page/m15-rest.png)

The saved final Blender scene also passed a continuous-phase check for all nine animated states. At phase 1 every dependent object's evaluated world transform returned to its phase-0 transform within 0.0001, and each state moved at the interior sample. [Rig closure](logs/m15/rig-closure.json)

Claude's first independent Opus 5.5 review passed F2, F3, F7, F8, A1, A3 and A5 and requested fixes for F5, F6, A2 and A4. This delivery addresses those four and the smaller A3 and F3 adjustments. The six affected comparison sheets and the whole-room image were regenerated from the club page. The five other item sheets match their previous SHA-256 hashes. Claude owns the next visual review. Codex weekly usage measured 70% at the start of the corrections and 72% after the page check. [First review](logs/m15/review-1.md) · [Browser rest and sheet checks](logs/m15/opus1/page-rest-check.json)

Claude’s second review passed F6, A2, A4, A3 and F3 and requested a denser F5 spray. The final F5 pass reuses the accepted bottle and room-light plates. Only the spark mesh was rendered, on the local RTX 3050. In the staged pack, 879 of 880 checksummed files matched the preceding delivery byte for byte. The sparkler atlas accounts for the one changed entry. The wrap frame matched frame 0, and the staged page reproduced all 19 lit pixels in the frame-0 and midpoint captures used for F5.jpg. The rest rebuild matched all 518,400 pixels. Claude owns the F5 visual decision. [Per-frame measurements](logs/m15/f5-spray/spark-check.json) · [Page and sheet checks](logs/m15/f5-spray/page-verified.json)

