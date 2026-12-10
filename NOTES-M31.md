# M31 · More life in the club room

## M31c · Review fixes · 10 Dec 2026

[Room-size comparison, plate 3](drafts/m31/club-3-render.png) · [All 189 frames](drafts/m31/sheets.png) · [Editable Blender scene](blender/m31/club-life.blend) · [Current manifest](club/art/club-life-a/manifest.json) · [SHA-256 inventory](club/art/club-life-a/checksums.json)

All six sheets use a one-native-texel dark plum outline (`#311d37`) sampled from the club sheep. The packer adds the outline after snapping each pose to the native grid. The frog and skater retain their approved Blender poses. Their source render hashes match M31b.

| Piece | Revision and packed-frame check |
|---|---|
| C1 · Raccoon | A continuous dark mask crosses the eyes above the pale muzzle. Rounded ears, darker gray fur and plum shading under the body and on the legs hold the face and apron apart. In every loaded walk pose the cyan and coral glasses each occupy at least 4 × 4 native texels, with one dark texel between them. |
| C4 · White ibis | The bird holds a pale apricot folding fan out beyond its body on the open pose. Two dark ribs spread from the hinge. The cell grew from 19 × 19 to 25 × 22 native texels (50 × 44 stage px) with the same camera scale. Padding adds 1 texel left, 5 right, 1 above and 2 below. The local anchor moves from (20.36, 35.58) to (22.36, 37.58) stage px to keep the feet on the same seat. All four edges are transparent in all 26 poses, including the hop-off. |
| C5 · Bongo frog and C9 · Flamingo skater | The outline follows the frog's hands and cream drumheads, and the skater's legs and wheels. Both sheets retain their original cells, anchors and timing. |
| C7 · Tethered balloons | The coral crown clears the top edge in every pose. At their closest approach the colored balloon bodies leave two native texels between them. Across the 12 poses the turquoise center moves 1.24 stage px peak to peak and the coral center moves 2.32. The tether foot stays fixed. |
| C10 · Brown pelican | Brown-gray plumage and a dark neck stripe contrast with the pale crown. The long closed bill rests along the breast. In pouch frames 3–6 it rises as one pointed shape with the pouch underneath. In wing frames 4–7 the primary feathers separate along the edge. The idle crown travels three native rows. The feet sit at (1279, 798), three stage px left of M31b. Mirror the stored right-facing art about the perch anchor so the bill faces left, toward open space. Across all 38 poses and 96 phases of the neighboring palm, the bill side clears the fronds by at least 9 stage px. The post keeps its steady light and original sorting depth. |

The pack check passed for 189 frames in 25 clips, including straight alpha, the outline, mirrored rows, anchors, timing and all seven SHA-256 entries. The ibis is the only sheet with a new cell size and local anchor. Plates 1 and 2 are byte-identical to their M31b versions. Plate 3 uses the revised mounting instructions at the original 1.25× framing. The pack remains staged for review.

## M31b · Blender staging · 10 Dec 2026

[1. Today](drafts/m31/club-1-today.png) · [2. ImageGen draft](drafts/m31/club-2-draft.png) · [3. Blender render](drafts/m31/club-3-render.png) · [All animation frames](drafts/m31/sheets.png)

[Editable Blender scene](blender/m31/club-life.blend) · [Staging manifest](club/art/club-life-a/manifest.json) · [SHA-256 inventory](club/art/club-life-a/checksums.json)

Plate 2 preserves the eight-piece proposal Claude reviewed. Plate 3 follows the approved selection, including the new flamingo and pelican. All three use the same supplied 1920×1080 chat frame at 1.25×. The angle of the skater's legs, the raccoon's ringed tail and the gap between its glasses are visible against open parts of that frame.

| Sheet | Stage cell | Native cell | Packed poses | Action and placement |
|---|---:|---:|---:|---|
| C1 · Raccoon | 62 × 54 | 31 × 27 | 88 | Four directions, each with a loaded walk, one-glass return and handoff. Eight poses per 0.8 s walk and six per 1.2 s handoff. A single server leaves the foot of the bar steps after a mapped DGG or Kick guest sits. |
| C4 · White ibis | 38 × 38 | 19 × 19 | 26 | One seated idle, ten fan poses over 1.8 s, seven hop poses over 0.7 s, eight walk poses over 0.8 s. The coral bill, feet and fan break up the white silhouette at Booth 1479 left. |
| C5 · Bongo frog | 44 × 46 | 22 × 23 | 9 | One idle and eight play poses per two beats. The hands take turns striking the unequal cream heads. Feet at (361, 715), about 16 stage px right and 8 up from the first proposal. |
| C7 · Balloons | 36 × 56 | 18 × 28 | 12 | Twelve poses over 4.8 s. The brass foot sits at the center of the cocktail table, (1503, 657). The two strings leave the foot beside the votive. |
| C9 · Flamingo skater | 56 × 60 | 28 × 30 | 16 | Eight stride poses each way, 1 s per cycle. The upright neck, bent supporting knee and outstretched free skate distinguish the glide from a walk. One pass every 60–120 s along the lower-right sidewalk. |
| C10 · Brown pelican | 62 × 46 | 31 × 23 | 38 | Eight idle, eight weight-shift, ten pouch-stretch and twelve single-wing poses. One gesture every 14–30 s. The feet sit at (1282, 798) on the crown of the street lamp; its ground depth is 876. |

### Reference and scale

An Ocean Drive photograph shows a skater passing the Barbizon in a sleeveless top and shorts, with one quad skate forward and the other leg extended. The flamingo borrows the stance and sportswear cut. Its teal racerback, plum shorts and coral wheels pick up the club palette. The push leg folds underneath on recovery while the supporting boot stays level. [Ocean Drive skater photograph](https://media.vrbo.com/lodging/108000000/107770000/107761200/107761191/w750h557x0y0-b6da6dbd.jpg) · [Miami Herald, skaters on Ocean Drive](https://www.miamiherald.com/news/local/community/miami-dade/miami-beach/article261918290.html)

The pelican's folded brown-gray wing, pale crown and bill angled toward its breast follow a Florida perch photograph. The idle bird occupies up to 36 × 28 stage px beside a 78 px post. The larger transparent cell leaves room for the backward wing extension and upward pouch stretch. The ibis uses the adult white plumage, dark primary tips and downcurved coral bill that distinguish it from the pink skater. [Florida pelican on a post](https://unsplash.com/photos/pelican-perched-on-wooden-post-near-body-of-water-during-daytime-g4VZpS1COJA) · [Pelican wing stretch](https://www.flickr.com/photos/stuartonline/55032838593/) · [Pelican head throw](https://www.oceanlight.com/spotlight.php?img=20036) · [American Bird Conservancy dimensions](https://abcbirds.org/birds/brown-pelican/) · [Cornell Lab white ibis field marks](https://www.allaboutbirds.org/guide/White_Ibis/id)

### Handoff to Claude

- Each sheet has one action per row. Read its frame count and stage anchor from the manifest. The left-facing skater and the raccoon's two west-facing views already have pixel-flipped art and reflected anchors. The room placement, sorter depth and candidate pack-l holdouts are recorded per piece. The Blender file opens with a cast lineup. Each animal or prop also has its own scene, camera, editable parts, keyed transforms and timeline markers. The per-row playback rates in the manifest set the final timing.
- The raccoon has two checked docks. For Booth 1385 left it stops at (1349, 426) and releases the cyan highball at the seat's existing (1376, 408) drink spot. For Cocktail chair right it stops at (1487, 674) and serves (1512, 657). Transfer the glass to the table on handoff frame 5, counting from zero. Give the existing drink renderer ownership at that point. If the guest leaves early, the server can retrace the route with both drinks.
- Keep the ibis cushion selectable. Once a chatter reserves Booth 1479 left, interrupt the fan, release the ibis and move its anchor from the cushion at (1437, 524.9) to the approach at (1437, 562) during the hop. The exit path proceeds to door 3. Seat depth is 562 until the ibis lands, then use its walking feet. The balloon foot stays with the tabletop. The pelican sorts just above its support at 876.125 and never drives the lamp.
- The skater route was sampled at intervals of at most 0.5 stage px inside pack-l's sidewalk. The interior lane had at least 17.1 px of obstacle clearance. Spawn and despawn use a separate clipped extension at the east edge. Its plate-3 pose at (1475, 793) leaves clear space between the flamingo, the palm, and the real chatter under the rightmost speech bubble.

### Checks on the staged files

The six straight-alpha PNGs contain 189 active cells across 25 clips, including mirrored views. All seven SHA-256 entries passed. The checker inspected every active frame, blank padding cell, alpha edge, playback row and mirrored anchor. It also checked that fully transparent pixels store zero RGB. [Pack checker](blender/m31/check_pack.py)

- The cyan and coral glasses each occupy 4 × 4 or 4 × 5 native pixels above the tray in all 16 original loaded-walk frames. At least one transparent native column separates them throughout.
- The frog has eight distinct playing silhouettes. I widened the raised forearms after the first room-size check so the hand clears the torso before striking.
- Peak-to-peak travel measured 1.26 stage px for the turquoise balloon and 1.95 for the coral balloon. The base pin is identical in all twelve frames. The proof preserves the lit votive in front of the centered mount.
- The skater stands 56 stage px tall throughout the eight-pose stride. The pelican reaches 42 stage px high during its pouch stretch and 44 stage px wide during its wing stretch.

The local Cycles renders used the shared Blender queue and checked other Blender processes before each render. Checks covered the staging files, room-size stills and pack-l geometry. The live chat triggers, integration and Claude's independent room-size review are pending. Weekly usage was 60% at handoff.

## Stage 1 · Original proposal

10 Dec 2026 · Stage 1 · GPT-6.2 Astra design · Codex session `01a26008-0204-7be1-9b1b-0c748436dec9`

[Open the numbered 1920×1080 draft](drafts/m31/club-life.png) · [Open the supplied 1.25× club screenshot](drafts/m31/club-today-1.25x.png)

The bar-to-booth tray run (C1) is my first pick. You can follow the two drinks from the cat's bar to a seated chatter across the open purple aisle. The frog's response to the DJ (C5) gives the other side of the room a musical partner. The gecko (C3) and napkin (C8) reward a quieter look at the front rail.

## What the references changed

- The first searches were the owner's two phrases on Google Images. Google served a JavaScript interstitial for both. Equivalent image searches surfaced avatar clubs with most of their movement concentrated on the dance floor. The current screenshot already has that composition. I looked at actual Ocean Drive service aisles and outdoor tables to find work for the quieter half of the frame. [Google Images, club animations](https://www.google.com/search?tbm=isch&q=club+animations) · [Google Images, more life in a club](https://www.google.com/search?tbm=isch&q=more+life+in+a+club) · [Club Cooee dance reference](https://en.clubcooee.com/updates/show/135113669)
- Clevelander's poolside VIP tables, the Betsy's rooftop seating and the lighting designer's Clevelander photos show how close bar work, terrace seating and live entertainment sit on Ocean Drive. The Pelican Hotel's service photo gives the tray a useful silhouette. Keep the two glasses above the raccoon's shoulder, with open space underneath the tray. A full-size glass rack gave the barback a recognizable prop even after the design was reduced to three inverted glasses. [Clevelander Beach Club](https://www.clevelander.com/clevelander-beach-club.htm) · [The Betsy Ocean Front Deck](https://www.thebetsyhotel.com/gather/venues/ocean-front-deck) · [Clevelander lighting photographs](https://obrienlighting.com/project/clevelander-south-beach-hotel) · [Pelican Hotel](https://pelicanhotel.com/experience-miami/) · [Cambro glass racks](https://www.cambro.com/Products/warewashing/camracks/camrack-glass-racks-full-size/) · [O*NET service and stocking tasks](https://www.onetonline.org/link/summary/35-9011.00)
- A house gecko is a good fit for a steady rail lamp. UF/IFAS describes geckos waiting near lights at night and green iguanas taking shelter to sleep. Anoles came up in the same Florida lizard research. Pelicans at rest on pilings, gulls around feeding pelicans, surface fish and a manatee's breath all depend on an open-water sightline. In this wide shot the foreground is a road, and the rear water is broken up by window mullions, bar fixtures and neon. The gecko can use an existing wall at its actual scale. The ibis and frog in the draft are costumed club characters. [UF/IFAS house geckos](https://blogs.ifas.ufl.edu/lakeco/2024/01/30/managing-house-geckos/) · [UF/IFAS green iguanas](https://ask.ifas.ufl.edu/publication/UW485) · [UF/IFAS anoles and geckos](https://blogs.ifas.ufl.edu/sarasotaco/2024/08/14/wild-sarasota-lizard-land/) · [Cornell Lab brown pelican](https://www.allaboutbirds.org/guide/brown_pelican/lifehistory) · [National Park Service manatees](https://www.nps.gov/ever/learn/nature/manateepage.htm)
- Mango's evening shows and event photography suggested two beats worth seeing from across the room, a percussionist raising one hand and lounge guests posing for a picture. The camera's ejected white-bordered print gives the pose a payoff while the lamps burn steadily. I considered a photographer's flash, a bubble or fog machine, confetti and streamers. The existing page already plays floor haze and sub/gift confetti, and the chat bubbles occupy much of the dance floor. A fan opening in profile gives a booth its own readable gesture. [Mango's dinner show](https://miami.mangos.com/dinner-show) · [Ocean Drive event photographs](https://worldredeye.com/2023/10/mangos-ocean-drive/) · [Smithsonian bongos](https://americanhistory.si.edu/collections/object/nmah_895791) · [Folding fan construction](https://www.metmuseum.org/art/collection/search/461196) · [Fujifilm camera, print slot and tripod mount](https://www.instax.com/wide_evo/assets/pdf/manual_naen_202501.pdf#page=6) · [Chauvet event effects catalog](https://www.chauvetdj.com/catalogs/ChauvetDJ/eu/current/downloads/2020%20DJ%20Catalog-A4-Wide-EU-DIGITAL.pdf#page=23)
- Miami terrace photos show how little of a straw survives against a patterned bar. The pale fold of a napkin pinned by a short glass has a broader edge. Two unequal balloons tied low at a booth can share that breeze and still move at different speeds. [The Grove table and cocktail gallery](https://thegrovemiamibeach.com/gallery/) · [Bayshore Club cocktail and napkin photograph](https://www.bayshoreclubmiami.com/files/2025-bsc-private-event.pdf#page=13) · [Miami balloon centerpieces](https://partandcomiami.com/)

## Placement and timing

Stage sizes are width × height before camera zoom. The screenshot column gives the **upper-left corner in the supplied 1920×1080 wide shot**, so the reviewer can find each item next to its C label. Each native texel covers 2 stage px and about 2.5 screenshot px. For stage placement at this centered 1.25× camera, stage x = (screenshot x + 240) / 1.25 and stage y = (screenshot y + 135) / 1.25. Bounds cover the subject and its handheld props. Reflections, labels and travel distance are extra.

| ID | Piece and spot | Stage px | Screenshot x, y | Distinct frames and playback |
|---|---|---:|---:|---|
| C1 | Raccoon tray server, aisle below the bar steps | 48 × 42 | 1315, 550 | 8 walk poses / 0.8 s cycle. 6 service poses / 1.2 s handoff. |
| C2 | Opossum barback, behind the left half of the curved bar | 40 × 32 visible | 1171, 317 | 10 poses / 2.4 s lift, shelve and duck. |
| C3 | House gecko, purple masonry under the front gold rail | 16 × 8 | 979, 893 | 6 poses / 0.42 s per dash. A still pose between dashes. |
| C4 | Ibis with a folding fan, left seat of the upper-right pink booth | 34 × 34 | 1544, 472 | 10 poses / 1.8 s open, fan twice and fold. |
| C5 | Frog on bongos, beside the left edge of the dance floor | 38 × 40 | 167, 719 | 8 poses / 2 beats, 1 s at 120 BPM. One 4-bar phrase. |
| C6 | Instant camera on a low tripod, aisle facing the upper-right lounge | 28 × 32 | 1515, 577 | 8 poses / 1.6 s swivel and eject. Hold the print 1.2 s, then settle in 0.4 s. |
| C7 | Two tethered balloons, table edge of the lower-right booth | 32 × 52 with strings | 1632, 620 | 12 poses / 4.8 s baseline sway. |
| C8 | Napkin corner pinned by an amber tumbler, front-left teal high-top | 22 × 14 with glass | 341, 860 | 7 poses / 1.4 s lift, flutter and settle. |

## Page cues and Blender build for the selected pieces

**C1 · Tray service.** When a DGG or Kick chatter settles at a booth, reserve the service destination and send the raccoon from the foot of the bar steps along the open aisle. Keep the drinks level as the feet alternate. Pause, lower one glass to the table and return with the other. Allow 35–65 s before the next trip. If the guest leaves early, carry the drinks back. Rig the legs and serving arm separately, keep a level constraint on the tray, and parent each glass so the handoff can release it. Depth-sort by the server's feet and carry the broken floor reflection with each step.

**C2 · Glass restock.** Give the barback a 45–85 s cooldown after a bar visit from either chat. Wait for the black cat to finish its current service gesture. The opossum rises at the left, lifts the teal rack until three inverted rims clear the counter, slides it back and ducks. In Blender, key the shoulders and elbows to handles on one rigid rack. Separate the glasses, rack, body and forearms. Clip the torso behind the curved counter lip and give the rack a short reflected edge there. The lift should cross the bottle silhouettes so the rack reads in motion.

**C3 · Gecko dash.** The gecko lies flat below the rail cap, within the pool of steady lamplight. After 20–50 s at rest, send it 24–40 stage px along the wall in two short dashes with a pause between them. The tail catches up on the last pose. Give the flattened body four splayed feet and a two-bone tapered tail. Key it against a fixed wall plane with a dark contact shadow and a sand-colored back. At eight by four native texels, the dash and abruptly still tail do more work than the toes.

**C4 · Booth fan.** Seat the ibis when the left cushion is free. Reserve only that cushion while the ibis is present. Every 11–25 s, open the fan below the downward-curved bill, make two strokes with the wing, fold it and rest. In Blender, seat the torso behind the original booth front. Hinge the pleated apricot fan and its ribs at one pin in the dark wing. Give the far rim a warm highlight and keep the eye and bill clear in the open pose.

**C5 · Bongo answer.** During a dance-party phrase, start a four-bar response on the next downbeat, alternating the two drum heads. Hold the hands low between phrases. An elevated wrist should be visible before each contact. Build unequal wood shells with separate pale drum skins, a low stool and a seated treefrog with independently keyed forearms. Keep its silhouette inside the dance-floor edge, shade the undersides purple and reflect the drum rims in short broken strokes. The existing music sets the timing.

**C6 · Booth picture.** Once two real chatters from either feed occupy the neighboring lounge seats, turn the lens toward them and eject a blank, pale-pink print with a cream border. Hold the print before it slips into the catch tray. Trigger once per seated pair per visit, with a 60 s cooldown. Build the tripod feet, swiveling head, lens, card and catch tray separately. Key the card along a short rail. The white border crossing the dark slot is the cue a viewer can see. Keep the camera's reflection beneath the tripod and the booth lamps steady.

**C7 · Tethered balloons.** Tie unequal coral and sea-glass balloons to a weight on the lounge tabletop, clear of the candle. Keep the two necks separated by a sliver of dark background at maximum lean. Drive the baseline sway continuously from the terrace wind, letting the shorter tether turn back first. Build two ellipsoids, neck knots and separate tether curves. Pin the lower ends to the same weight. Use crisp cyan and coral reflection facets and a small reflected spot on the table rim.

**C8 · Pinned napkin.** A gust lifts one free corner at the front-left standing table. The glass holds the opposite corner down. Let the raised triangular edge rise 4 stage px, flutter once, then settle. Accept a patio gust at most once in an 18–45 s interval so some sways pass without a lift. Pin the folded mesh under the tumbler and key just two corner bones. A pale top face, rose underside and one dark fold read better at eleven by seven native texels than a linen texture would. Keep the glass and its contact reflection still.

## Draft check and handoff

The built-in ImageGen tool generated the eight illustrated additions in one call, guided by the supplied screenshot. I fitted them to their native-pixel footprints, composited them over the source frame, and added the numbered review labels and short floor reflections. A decoded RGB comparison found 17,350 changed pixels, all within the eight marked areas. Both frames measure 1920×1080.

The still shows all eight cues together for selection. The gecko's dash, the rack rising past the bottles and the napkin's lift are the three actions whose readability most depends on timing. Motion and loop seams await the selected Blender builds. Claude's independent review and the owner's picks are the next decision.

<details>
<summary>ImageGen prompt used for the transparent artwork</summary>

```text
Edit target: the attached real stream screenshot of the Anything Else? Miami nightclub, fixed 1.25x cinema wide camera. Make a registered transparent foreground overlay for ONE in-place concept still. The compositor will put it straight back over this exact screenshot. Canvas 1920x1080 landscape or same 16:9 aspect. Use the screenshot as your spatial and stylistic guide. Return the eight new additions, isolated in place on fully transparent alpha; leave the underlying architecture, set props, floor, chat/name boxes, seated people and street out of the overlay. Do not output labels or typography; the compositor will position the eight C labels at final scale. This is a sparse in-situ composition, with large empty transparent regions, not a row, sheet, menu or equal grid. Every subject must be present. Pay special attention to the gecko and napkin. No cutaway floor, scene behind a prop, background patches, border, vignette, checkerboard, extra animals, shadow disks or floating base. Do not center or group the additions. Use sharply stepped small pixel-art clusters, finished 90s isometric prerender, source camera angle, glossy exaggerated cyan/magenta rim reflections with plum shadows; real-world objects distinct in silhouette with readable mascot eyes. Dark plum outline as in existing sheep and black cat. Floor reflections will be composited.
Coordinates below are from upper left of full reference and describe final boxes. Each character has at most the height of the screenshot chatters; tiny subjects stay tiny.
C1 box (1315,550)-(1375,602) masked grey raccoon server in ivory waistcoat, full body walking screen right; hold a horizontal silver tray at shoulder level with two colored cocktails, coral and amber. Midstride.
C2 box (1175,309)-(1220,352) cream Virginia opossum barback with long pink nose and rounded ears. Three-quarter bust, arms lifting a small teal rack of three upside-down clear glasses. Body ends cleanly at counter level.
C3 box (975,878)-(994,885) very small sand-colored house gecko, kinked tail tapering to a point, four splayed feet, facing right, viewed from above, gripping the front rail.
C4 box (1543,478)-(1582,518) peach ibis lounge guest in side view, long downcurved coral bill, seated bust with a single open pleated apricot hand fan in its wing. Distinct from a flamingo; no long standing legs.
C5 box (168,718)-(215,769) small jade treefrog hand percussionist on short stool, both palms poised over mismatched twin honey-wood bongos. Front three-quarter pose, animated face, eyes above drum heads, one hand raised.
C6 box (1765,588)-(1799,629) matte seafoam retro instant camera and three short widely splayed tripod feet; one blank pale coral instant print with thick ivory border half emerging. Optical lens round and dark.
C7 box (1666,604)-(1706,668) two unequal small helium balloons on two taut strings to a single table anchor, one deep coral and the other translucent sea-glass teal with crisp small highlights. To the LEFT of the instant camera with a clear transparent margin.
C8 box (340,860)-(368,878) short amber tumbler sitting on a folded ivory paper cocktail napkin, free corner rising in a triangular sail tipped with pink light. Small isometric tabletop object.
```

</details>

