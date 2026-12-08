# Anything Else? · Interior floor studies

6 Dec 2026 · Astra M08

**My pick is 4, Club Rooms.** The curved tile band tells a walker where the bar steps begin. The rugs make the booths feel occupied even when they're empty, and the dark wood leaves room for names across the middle. It also had the highest contrast in the sampled name positions. For a single architectural centerpiece, I'd choose the fan in 1. [Six-way comparison and 100% floor crops](drafts/m08/sheet.jpg)

| Draft | Caption | Building it in Blender later |
| --- | --- | --- |
| [1. Collins Fan](drafts/m08/draft-01.png) | A bronze fan opens from the front entrance across plum terrazzo, picking up the shell shape above the doors. | **Moderate.** Draw the fan once in floor coordinates, with separate materials for its fields and dividers. Check the two outer arcs at 960 wide so their narrow ends survive rasterization. |
| [2. Tidal Tile](drafts/m08/draft-02.png) | Petrol-blue and dusty-rose chevrons run from the DJ end toward the booths in broad, quiet bands. | **Low.** One repeating tile and a floor-aligned UV map. Set the repeat against a booth's width so the points read as architecture at the room camera. |
| [3. Afterglow](drafts/m08/draft-03.png) | Pink and blue light catches the polished stone below the bar and trusses, leaving the central aisle dark. | **Moderate for the still, higher for motion.** Use a dark satin material and bake separate reflection contributions for the bar, trusses and lanterns. Those highlights should dim with their fixtures. |
| [4. Club Rooms](drafts/m08/draft-04.png) | Smoked parquet joins the entrances, a tiled apron wraps the bar steps, and double-edged plum rugs sit beneath the booths. | **Moderate.** Give the main floor a parquet material, fit flat rug shapes to the booths, and model the apron and narrow bronze trim around the checker pad. The apron-to-stair fit needs the most care. |
| [5. Midnight Bow Ties](drafts/m08/draft-05.png) | Three lavender-and-jade stone bow ties cross midnight marble, a small joke borrowed from Miami Beach formalwear. | **Low to moderate.** Instance one two-tone bow and center knot on the floor. Keep the marble veins broad and sparse enough to survive the native render. |

## Miami Beach references

The first searches used the owner's wording with Miami, then Ocean Drive nightclub floors, Art Deco terrazzo, 1980s Miami nightclubs and neon reflections. Google Images returned pages without usable thumbnails to the text client. Image search and the photo sources below supplied the visual references. [Opening Google Images search](https://www.google.com/search?udm=2&q=the+floor+inside+in+general+is+kinda+monotone+Miami+Art+Deco+club+floor)

- **Terrazzo and inlay.** The Wolfsonian's Essex House floor detail shows how a few large shapes can carry a composition. At the Loews on Collins, three starbursts answer fixtures overhead. Draft 1 uses one fan to answer the club's shell lamps, with muted metal against the violet floor. [Wolfsonian Deco walk, terrazzo detail](https://wolfsonian.org/_assets/docs/miami-beach-deco-walk.pdf#page=10) · [Loews lobby photographs and divider-strip credits](https://ntma.com/awards/loews-hotel/)
- **Tile, checks and rugs.** McKenzie's Esmé project photographs put warm checker tile at the bar, turquoise checks in the outdoor lounge, and a red runner across pale stone at the entrance. Draft 2 takes the scale and color pairing into chevrons. Draft 4 uses material changes to signal where to walk, sit and order. [Esmé Hotel photo plate, page 9](https://static1.squarespace.com/static/640770e92dc69666974a8e37/t/67803d7843c7343c0408710d/1736457620856/McKenzie%2BRFP%2BCompressed.pdf#page=9)
- **Club light.** Richard Southall's commissioned Oceana photograph shows how colored floor light and darker seating can share a room. Draft 3 concentrates reflections under existing fixtures. Robert Wasserman's 1987 Collins Avenue interior is a period reference for the distance between small tables and overhead beams. [Oceana nightclub photograph](https://www.emphasis-studio.co.uk/p/88613frt/30073639595/x2005-copyright-nightclub-nottingham?pcp=41) · [Wasserman photograph in Billboard, page 77](https://www.worldradiohistory.com/Archive-All-Music/Billboard/80s/1987/Billboard-1987-02-21.pdf#page=77)
- **Marble.** A historic Fontainebleau lobby postcard shows the dark stone bow ties spaced across a light field. Draft 5 inverts the values and limits the count so the silhouettes read from the club camera. [Fontainebleau history walk](https://www.fontainebleau.com/miamibeach/history-walk/) · [Historic lobby postcard](https://www.flickr.com/photos/dickjohnson/53359955033)

## Chatter readability

The crops below put the sheep and black cat from the accepted scene at 32 stage pixels wide. The 13-pixel white labels have a one-pixel dark outline. “DGG” and “Kick” identify the two samples. This is a static check with light and dark emote stand-ins.

![Two emote-sized figures and outlined names on each proposed floor](drafts/m08/readability.png)

I sampled the brightest floor pixel behind each label before adding the figures or outlines. The lower white-text contrast ratio across the two positions was **4.8:1, 9.7:1, 6.7:1, 10.9:1 and 4.9:1** for drafts 1 through 5. I brought down the bronze and pale stone inlays after checking the first crops. These readings cover the marked samples. A walker crossing an existing truss light can encounter a brighter background.

## Image preparation

The built-in ImageGen tool produced five separate edits of render-03. Draft 04 supplied the style reference. Each floor was composited through a mask derived from the accepted image, and its colors were balanced against the original violet lighting. The checker pad, stage, dais, furniture and exterior came from render-03. Reopening the five exported PNGs confirmed 1920 × 1080 dimensions, uniform 2 × 2 pixel blocks and zero changed RGB pixels outside the floor mask or inside the protected checker area.

<details>
<summary>ImageGen prompts</summary>

**Shared direction**

Precise floor-only edit of reference 1, the accepted Miami beach club scene. Reference 2 is style only. Deliver one identical 16:9 full-scene still, locked camera, registration, framing, props, floor boundaries and lighting. Keep checker dance floor exactly as supplied, keep stage, trusses, stairs, bar dais, seats, walls, rails, outdoors, black screen, signs and lettering intact. Only design the flat dark violet walkable floor. The motif must lie in the same isometric plane as the checkerboard. Keep pixel-art style, crisp nearest-neighbor clusters on a 960x540 native grid. Keep floors dark, below the brightness of the furniture, with large shapes, sparse accents and generous negative space for chat emotes and small names. No people, text or new props.

**Floor directions**

1. Collins Fan. A single grand asymmetric Art Deco fan inlaid into deep aubergine terrazzo between the two foreground entries and the bar steps. A half-sun of seven long brushed champagne-bronze dividers, enveloped by two thin sweeping arcs, with smoke-blue and plum poured fields. Much of the field remains open. Make the fan broad and elegant and focal, oblique ellipse on the floor, quiet matte aggregate. Give it the bespoke character of an Ocean Drive lobby.

2. Tidal Tile. Oversized matte cement tiles forming offset stepped lozenges and chevrons, like a woven 1930s geometric tile carpet flush with the entire open floor. Use muted petrol teal and dusty rose over night plum, very few near-tone joints. Strong architectural repeats with solid fields, different from the checker dance pad. Keep low contrast but make the pattern visibly bold at thumbnail size.

3. Afterglow. Smooth near-black amethyst polished stone, without medallions or ornamental tile, capturing fragmented reflections from the two fixed trusses, the pink wall neon and the warm lanterns. Use physically anchored, elongated aligned pink, cyan and gold light pools in perspective with a broad, relatively dark central lane. Restrained clusters of polished stone highlights, dry satin surface, no water, no reflected legible text. No added lights or raised objects.

4. Club Rooms. Zone the floor by real use. Curved plum cocktail rugs with neat woven double hems underneath the two right-hand crescent banquettes, a broad run of smoked walnut parquet on the central promenade, a band of petrol blue and muted rose rectangular tile just in front of the bar steps, a slim bronze threshold on the outside of the checker mat. Route the timber in the direction of travel, using large scale blocks and dark values. All flooring flush to ground.

5. Midnight Bow Ties. A tailored midnight-blue marble floor with a few very widely spaced oversized lapidary bow-tie inlays inspired by Morris Lapidus's Fontainebleau lobby, a playful formalwear theme. In each bow, two stone trapezoids of muted lavender-grey and jade pinched to a small central knot; stagger across the open space following the isometric axes. Large calm honed stone slabs, very occasional long subdued vein. Avoid a field of tiny emblems, keep motif recognizable and iconic at room size.

</details>

