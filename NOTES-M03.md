# M03 · Miami Beach at night

6 Dec 2026 · Concept drafts for Anything Else?

[Numbered contact sheet](drafts/m03/sheet.jpg)

## Visual references

I searched the owner's two phrases in order. The direct Google Images requests returned search pages without usable thumbnails here. The same queries in the image-search tool surfaced the Sagamore's view over a DJ's shoulder and the small, purple-lit club floor pictured by Tripster. Placing the DJ at one edge leaves the audience a clear view of the booth and screen. [Miami Beach party vibe on Google Images](https://www.google.com/search?udm=2&q=Miami+Beach+party+vibe) · [Miami Beach club vibe on Google Images](https://www.google.com/search?udm=2&q=Miami+Beach+club+vibe) · [Sagamore interior and DJ photographs](https://www.sagamoresouthbeach.com/blog/best-nightclubs-miami-beach/) · [South Beach club photographs](https://www.tripster.com/travelguide/the-11-best-nightclubs-in-miami-where-to-go-for-a-good-time/)

- **Dance floors and DJ booths.** The modular illuminated floor and low booth establish the relationship between the mixer, its operator's standing height, and the lit panels underfoot. Reflections and the script sign at Basement informed the darker surrounds. [MK Music & Events booth and dance floor](https://mkmusicandevents.com/product/led-dj-booth/) · [Mirror floor panels](https://mkmusicandevents.com/product/led-mirror-infinity-dance-floor-2/) · [Basement at the EDITION](https://www.miamiandbeaches.com/l/nightlife/basement-at-the-edition/46508)
- **Ocean Drive.** The hotel facades have distinct profiles at night. Bands of light pick out the architecture above the much smaller palms, awnings and café furniture at sidewalk level. Draft 05 carries that scale change the length of the block. [Ocean Drive at dusk](https://www.miamiandbeaches.com/getContentAsset/c8e9ef5f-bd0d-41bb-b879-d815fed14461/7eab3ba5-a41a-4047-ad08-bad4a225d248/Large/shutterstock_449408050-2_Ocean_Drive_evening_1440x900_Large.webp?language=en-US) · [Ocean Drive night photos](https://www.miamiandbeaches.lat/ocean-drive)
- **Rooftop pools.** South Beach hotel photographs supplied the relationship between pool coping, cabanas and ocean views. The lighting designer's installation photographs supplied the nighttime color separation between the bar, palms and deck. [1 Hotel South Beach pools](https://www.1hotels.com/south-beach/do/pools-and-beaches) · [O'Brien Lighting at the Clevelander](https://obrienlighting.com/project/clevelander-south-beach-hotel)
- **Retro lounge.** The late-1980s nightclub interior shows chrome rails and pools of red and blue light. A contemporary turquoise glass-block bar supplied a clearer material reference for the way individual blocks catch pink backlighting. [Archival nightclub interior photograph](https://i.pinimg.com/originals/19/73/83/1973832153d45b3fd8df9f8c0204b87d.jpg) · [Common Decency bar photographs](https://www.havecommondecency.com/photos)
- **Pixel art.** The fan's frame sets the icy squares, chunky outlines, raised bar, jukebox and purple shadows in draft 04. An isometric pixel club provided a second reference for small stools, speakers and a readable floor at game scale. [Fan's club frame](research/cringe-crew/frame-03s.png) · [Isometric club room](https://www.habbo.de/room/6656276)
- The lobby supplied the diagonal cutaway and practical light pools for 01–03. The offline banner supplied the cream sheep, dark palms and bands of foam, especially visible beyond the stage in 05. [DinkDonk lobby](../standby/roxy3d/out10t/full.png) · [Anything Else? offline banner](research/kick/offline_banner.png)

## Floor maps and scale

Each map uses 1920×1080 image coordinates with the origin at top left. In the 960×540 checks, green marks walk polygons, red marks exclusions, yellow numbered dots mark feet in JSON order, and white brackets show estimated adult height. The bracket labels give pixels **at full resolution**. The estimates use the vertical rise from a prop's base to its seat, handrail or door head. Apply the same scale to both chat sources. Some front-sidewalk doors and rails read larger than the mid-floor fixtures. The measured ranges below retain that change with depth.

All five signs, screens, DJ consoles and dance-floor centers fit to the left of x=1000. The roof in 02 is the playable level. The sidewalk visible stories below it stays outside its map. These checks cover static placement on the painted floor. They do not measure live crowd behavior.

All five selected ImageGen outputs were 1672×941. The exports use a centered 16:9 crop and proportional enlargement to 1920×1080, with Lanczos sampling for 01–03 and nearest-neighbor sampling for 04–05. The unchanged selected ImageGen outputs are the files ending in `-orig.png`.

## 01 · Ocean Drive Deco

An open Ocean Drive nightclub pairs a pink checkerboard with a jukebox and a raised teal bar that looks over the dancers.

**Hangouts** — DJ booth, jukebox, dance floor, dance floor edge, bar steps, lounge aisle, promenade entrance, Ocean Drive sidewalk.

The raised bar's stool seats and rail give a rear estimate of 55 px. The tall double entrance doors give 77 px on the foreground sidewalk. [Plate](drafts/m03/draft-01.png) · [Floor map](drafts/m03/floor-01.json) · [Placement check](drafts/m03/check-01.jpg)

**Exact ImageGen prompt**

```text
One finished widescreen 16:9 night environment plate for the Anything Else? stream, edge to edge, no inset, captions or UI. High orthographic isometric 3/4 camera looking down about 35 degrees, diagonal axes, complete roofless cutaway with open front. Pull back to see a whole forty-meter venue: standard doors about 62 px high, bar counters about 29 px high, stools around 21 px tall in the final 1920x1080. A future mid-floor adult will be 50 px high. The venue is entirely unoccupied: no people, DJs, staff, figures, silhouettes, human posters or reflections. Preserve a generous continuous open midtone floor for 50–150 small chat walkers. Stream layout is asymmetric: confine the entire pink script sign, the large blank dark rectangular poll display, the unattended DJ equipment, and the geometric center of the dance floor to the LEFT HALF of the frame. Put secondary lounges and decor in the right half. No other readable lettering or real venue branding.

Pre-rendered 3D with the DinkDonk lobby's miniature architectural realism: modeled small hardware, bevels catching light, deep night shadows, localized magenta and cyan neon spill, quiet surfaces between practical pools of light. Diagonal foreground sidewalk strip, world continuing beyond its curb.

Ocean Drive Deco club. Look down into a full city corner nightclub built into a coral Streamline Moderne hotel. Along the rear LEFT wall place a pink handwritten tube sign reading exactly “Anything else?” directly above a separate wide blank blue-black poll screen. An unattended compact DJ booth, two speaker stacks and a little cream sheep plush sit below it. A generous luminous checkerboard dance floor is centered at x=38% beside the entrance; mix soft pink and lilac tile lighting, keep the central floor clear. A few steps climb to a raised side bar on the right, with a ribbed teal face, small chrome stools and a black-cat tile on the backbar. A honey-lit jukebox near the wall. The near strip is Ocean Drive: palm tree grates, terrazzo sidewalk, curving canopy edge and glimpses of neighboring hotel fronts, dark pavement with neon reflections. Crisp warm windows make the night believable.
```

**Exact ImageGen edit prompt for the selected plate**

```text
Redesign the FIRST attached plate (Ocean Drive club) to show a wider, more grounded city block. The SECOND attachment (DinkDonk Cinema) is the camera and scale target: match its exact steep 35-degree diagonal projection, door size, detailed pre-rendered game background, deep near-black night values between lights, magenta and cyan lighting pools. Use the first plate's theme and left-hand show sign, big blank poll screen, DJ booth, polished checkerboard floor and mascot decor, but pull the camera back by a factor of two. Make all normal doors, stools, bar, club furniture and jukebox HALF as big in the picture. The music wall can still have a big legible hot-pink script “Anything else?” and generous poll screen. Show the enlarged dance hall with some warm intimate alcoves and the Ocean Drive sidewalk/neon neighboring architecture at the edges. Dark blue/purple paving around the checkered floor. No front wall. Sign, screen, unattended decks and floor center stay entirely within the leftmost 50% of the image. Human-scale doors subtle: about 60px tall in a 1920x1080 image. No people of any size anywhere, no shadows of people, human posters or real brands. The whole finished widescreen shot is full bleed, one 16:9 image.
```

## 02 · Rooftop Sunburst

A terrazzo sunburst marks the dance court on a hotel roof, with the Atlantic behind the striped cabanas and a long pool along the right.

**Hangouts** — DJ booth, poll screen, sunburst dance floor, open terrace, cabana approach, pool edge, pool bar, terrace tables.

The rear cabana openings and small bar stools give 51 px. The near terrace chairs give about 66 px. [Plate](drafts/m03/draft-02.png) · [Floor map](drafts/m03/floor-02.json) · [Placement check](drafts/m03/check-02.jpg)

**Exact ImageGen prompt**

```text
One finished widescreen 16:9 night environment plate for the Anything Else? stream, edge to edge, no inset, captions or UI. High orthographic isometric 3/4 camera looking down about 35 degrees, diagonal axes, complete roofless cutaway with open front. Pull back to see a whole forty-meter venue: standard doors about 62 px high, bar counters about 29 px high, stools around 21 px tall in the final 1920x1080. A future mid-floor adult will be 50 px high. The venue is entirely unoccupied: no people, DJs, staff, figures, silhouettes, human posters or reflections. Preserve a generous continuous open midtone floor for 50–150 small chat walkers. Stream layout is asymmetric: confine the entire pink script sign, the large blank dark rectangular poll display, the unattended DJ equipment, and the geometric center of the dance floor to the LEFT HALF of the frame. Put secondary lounges and decor in the right half. No other readable lettering or real venue branding.

Pre-rendered 3D with the DinkDonk lobby's miniature architectural realism: modeled small hardware, bevels catching light, deep night shadows, localized magenta and cyan neon spill, quiet surfaces between practical pools of light. Diagonal foreground sidewalk strip, world continuing beyond its curb.

South Beach rooftop pool party. The entire upper terrace of a stepped Deco hotel seen from an adjacent taller roof. Anchor the left third with a low stepped peach rooftop stairhead: large empty framed poll display inset in its face, readable pink script “Anything else?” on its crowning fin, and a compact unmanned twin-deck DJ table beside its base. Left-center dance court with concentric terrazzo sunburst inlays, subtle pin lights, clear walking space. A slender aquamarine lap pool stretches along the RIGHT half. Two small coral-striped cabanas and a short pool bar sit on the far rim. Warm brass sconces, dark wet coping and moonlight on rippling water. A cream sheep motif on a folded cabana towel and tiny black-cat plaque. Drop down the front edge to a narrow sidewalk visible below; behind the roof a thin band of low neon roofs, distant beach and dark ocean. Make the terrace floor the main subject with room between pool, bar and DJ.

Scale and framing have production priority. See a WHOLE city block with a vast public hall; at least twenty-five normal doors could fit across the width of the image. Keep the furniture much smaller than in a typical interior illustration. Each small bar stool seat is about 12 pixels wide at 1920 image width, each ordinary hotel door is about 2 percent of the image width or less. Camera is far away and high, like an intricately detailed miniature strategy game map.
```

## 03 · Flamingo After Hours

A shell-shaped stage faces a sunken compass-rose floor, while a chrome bar and glass-block booths catch the light from a flamingo and a palm.

**Hangouts** — stage steps, compass rose, dance floor edge, poll viewing aisle, neon palm booth, chrome bar, flamingo lounge aisle, front sidewalk.

The rear double doors and chrome bar stools give 48 px. The entrance doors and bench at sidewalk level give 66 px. [Plate](drafts/m03/draft-03.png) · [Floor map](drafts/m03/floor-03.json) · [Placement check](drafts/m03/check-03.jpg)

**Exact ImageGen prompt**

```text
One finished widescreen 16:9 night environment plate for the Anything Else? stream, edge to edge, no inset, captions or UI. High orthographic isometric 3/4 camera looking down about 35 degrees, diagonal axes, complete roofless cutaway with open front. Pull back to see a whole forty-meter venue: standard doors about 62 px high, bar counters about 29 px high, stools around 21 px tall in the final 1920x1080. A future mid-floor adult will be 50 px high. The venue is entirely unoccupied: no people, DJs, staff, figures, silhouettes, human posters or reflections. Preserve a generous continuous open midtone floor for 50–150 small chat walkers. Stream layout is asymmetric: confine the entire pink script sign, the large blank dark rectangular poll display, the unattended DJ equipment, and the geometric center of the dance floor to the LEFT HALF of the frame. Put secondary lounges and decor in the right half. No other readable lettering or real venue branding.

Pre-rendered 3D with the DinkDonk lobby's miniature architectural realism: modeled small hardware, bevels catching light, deep night shadows, localized magenta and cyan neon spill, quiet surfaces between practical pools of light. Diagonal foreground sidewalk strip, world continuing beyond its curb.

Retro neon lounge, the most intimate and shadowy of the series. In the cutaway left section of an 1980s Miami supper club a broad sunken octagonal dance floor with two steps and dark inlaid plum tile faces an open fan-shell stage. A compact unattended analog DJ console with turntables, cassette deck and a cream sheep pin sits on the low stage at far left. A FORWARD-facing framed dark poll screen and a separate pink script “Anything else?” sign both sit wholly within the leftmost 45%, tucked into the stepped band shell above the stage. On the right a curved stainless-steel bar glints with peach pin lights, with lattice glass-block partitions, tucked plum velvet semicircular booths and a black cat coaster motif. One neon flamingo and a palm outline cast restrained teal and rose pools. Avoid bright checkerboard or general floodlighting; the open sunken dance floor center is x=38%. A narrow diagonal front sidewalk with quiet streetlamps slips past the entrance.

Scale and framing have production priority. See a WHOLE city block with a vast public hall; at least twenty-five normal doors could fit across the width of the image. Keep the furniture much smaller than in a typical interior illustration. Each small bar stool seat is about 12 pixels wide at 1920 image width, each ordinary hotel door is about 2 percent of the image width or less. Camera is far away and high, like an intricately detailed miniature strategy game map.
```

## 04 · Pixel Porthole Club

A jukebox and two truss lights flank an icy checkerboard in a purple-brick Deco hall with arched windows and a raised bar.

**Hangouts** — DJ steps, jukebox, checkerboard, spotlight aisle, bar steps, window lounge, front rail, Ocean Drive sidewalk.

The stage-side doors give 55 px. The taller front rail and gate pillars give about 68 px. [Plate](drafts/m03/draft-04.png) · [Floor map](drafts/m03/floor-04.json) · [Placement check](drafts/m03/check-04.jpg)

**Exact ImageGen prompt**

```text
One finished widescreen 16:9 night environment plate for the Anything Else? stream, edge to edge, no inset, captions or UI. High orthographic isometric 3/4 camera looking down about 35 degrees, diagonal axes, complete roofless cutaway with open front. Pull back to see a whole forty-meter venue: standard doors about 62 px high, bar counters about 29 px high, stools around 21 px tall in the final 1920x1080. A future mid-floor adult will be 50 px high. The venue is entirely unoccupied: no people, DJs, staff, figures, silhouettes, human posters or reflections. Preserve a generous continuous open midtone floor for 50–150 small chat walkers. Stream layout is asymmetric: confine the entire pink script sign, the large blank dark rectangular poll display, the unattended DJ equipment, and the geometric center of the dance floor to the LEFT HALF of the frame. Put secondary lounges and decor in the right half. No other readable lettering or real venue branding.

True chunky hand-placed pixel art like the fan's old club GIF: draw on an imagined 480x270 canvas enlarged with hard nearest-neighbor pixels. Chunky stepped contours, limited indigo/purple/pink/ice-blue palette, clustered highlights and two-to-three-step ramps, crisp dark outlines, modest pixel dithering. Broad readable light and dark shapes. Keep the high diagonal isometric camera.

Pixel-art Deco club. Create an original broad, playful Miami dance hall, its stepped shell open to the front sidewalk. Left wall: a prominent readable hot-pink pixel script “Anything else?” above a separate blank dark wide poll display. Tuck a compact unattended pixel DJ deck below the display and a chunky amber jukebox beside it. Light-up blue and lavender checkerboard dance floor centered at x=35%; keep it generous and open with deep blue aisles. On the right, a raised timber bar a few steps up with small stools and seamed rail, a tiny cream sheep plush and black cat wall icon. Behind it a round Deco bay and oversized curved windows with porthole lights show palms and bands of neon from the opposite street. Two small truss lamps make stepped pools of light. Leave wide gaps in the low front rail to reach the diagonal sidewalk. Give the pixel clusters the bold silhouette and blue-purple night values of a classic animated pixel club.

Scale and framing have production priority. See a WHOLE city block with a vast public hall; at least twenty-five normal doors could fit across the width of the image. Keep the furniture much smaller than in a typical interior illustration. Each small bar stool seat is about 12 pixels wide at 1920 image width, each ordinary hotel door is about 2 percent of the image width or less. Camera is far away and high, like an intricately detailed miniature strategy game map.
```

**Exact ImageGen edit prompt for the selected plate**

```text
Use the first image as the layout and the second (the fan's old animated club) as the pixel-art reference. Redraw the first club with the big, economical, crisp pixel clusters, dark violet shadows and luminous icy blue / lavender floor tiles of the second. Match the second's chunky pixels faithfully, as if painting at 384x216. Keep the high diagonal first-image camera and wide open venue. Darken the walls to indigo brick, lower the ambient light, pick out the rounded Miami Deco architecture with bands of neon cyan and pink and warm porthole lamps. Keep the blank screen, readable “Anything else?” pink script, unattended DJ and checker floor in the left half, jukebox against the wall, raised bar with a couple miniature sheep and black cat decorations at right, palms outside the windows and front sidewalk. Pull back a little to make stools about 20px high and doors 60px high in a 1920x1080 export. Keep the walking ground clear, no people, no real brands. Single full-bleed widescreen 16:9 pixel-art club background at night.
```

## 05 · Ocean Drive Block Party

A temporary stage turns a crossing into a dance floor between the beachfront promenade and a row of pastel sidewalk cafés.

**Hangouts** — stage apron, crosswalk dance floor, speaker wing, hotel colonnade, café curb, café doorway, open roadway, beachside corner, palm walk.

The hotel doorways give 46 px. The nearer striped road barriers and sidewalk posts give about 59 px. [Plate](drafts/m03/draft-05.png) · [Floor map](drafts/m03/floor-05.json) · [Placement check](drafts/m03/check-05.jpg)

**Exact ImageGen prompt**

```text
One finished widescreen 16:9 night environment plate for the Anything Else? stream, edge to edge, no inset, captions or UI. High orthographic isometric 3/4 camera looking down about 35 degrees, diagonal axes, complete roofless cutaway with open front. Pull back to see a whole forty-meter venue: standard doors about 62 px high, bar counters about 29 px high, stools around 21 px tall in the final 1920x1080. A future mid-floor adult will be 50 px high. The venue is entirely unoccupied: no people, DJs, staff, figures, silhouettes, human posters or reflections. Preserve a generous continuous open midtone floor for 50–150 small chat walkers. Stream layout is asymmetric: confine the entire pink script sign, the large blank dark rectangular poll display, the unattended DJ equipment, and the geometric center of the dance floor to the LEFT HALF of the frame. Put secondary lounges and decor in the right half. No other readable lettering or real venue branding.

True chunky hand-placed pixel art like the fan's old club GIF: draw on an imagined 480x270 canvas enlarged with hard nearest-neighbor pixels. Chunky stepped contours, limited indigo/purple/pink/ice-blue palette, clustered highlights and two-to-three-step ramps, crisp dark outlines, modest pixel dithering. Broad readable light and dark shapes. Keep the high diagonal isometric camera.

Pixel-art Ocean Drive block party, entirely outdoors. Compose a CLOSED diagonal stretch of dark asphalt as the social floor; the left half features a low temporary music stage with chunky speaker stacks and unattended decks, under a huge blank blue-black screen and legible pink script “Anything else?” at the stage crown. A flush dance patch on the road uses painted crosswalk bars lit with pink and turquoise square lights, centered around x=38%. Café terraces with chairs under folded striped parasols and jewel-lit windows line the right. Build the rear street wall as three distinct two-story pastel Deco fronts with stepped parapets, eyebrows, portholes, coral and turquoise edge tubes. A gap at the far end reveals a sliver of night beach, dark ocean and two cream foam lines from the stream banner. Small cream sheep and black cat decals on stage cases. Foreground sidewalk strip has a low curb, a couple of palm tree grates and widely spaced closed-road sawhorses at its ends. Clear open roadway between all gathering areas. No cars, people, or lettering besides the show sign.

Scale and framing have production priority. See a WHOLE city block with a vast public hall; at least twenty-five normal doors could fit across the width of the image. Keep the furniture much smaller than in a typical interior illustration. Each small bar stool seat is about 12 pixels wide at 1920 image width, each ordinary hotel door is about 2 percent of the image width or less. Camera is far away and high, like an intricately detailed miniature strategy game map.
```

**Exact ImageGen edit prompt for the selected plate**

```text
Zoom out on the FIRST attached block-party draft by 40 percent to include the full neighborhood block with the sea at the back. Use the SECOND attachment (fan's old nightclub GIF) to match the low-resolution chunky pixel size, limited color palette, deep purple night shadows and stepped chunky clusters; the THIRD attachment gives the high diagonal isometric camera pitch and level of zoom. Paint an empty night street outside, adults must be only about 50 pixels tall at 1920x1080. The cafe doors should each be around 60 pixels high, tables 23 pixels high. Make the road a long diagonal with a bend at the far end. Keep the big blank poll screen, pink script “Anything else?” and compact DJ stage in the left half, center the dance patch at x=38%. Give this beautifully composed diagonal street fair small-scale charm: little sidewalk patios to the right, a short hotel colonnade, crosswalks, a short line of low bicycle racks, palm grates, dark beach horizon, striped shop shades, a few chairs stacked near closing time. Show broad walkable ground suitable for the live chat. Cream sheep and black cat as small stage decals. Keep the camera high looking down like the third attached plate, making a game background for a crowd, not a close shot of celebration. Big chunky pixels like the second attached plate, no people, no real names or logos. A single uninterrupted widescreen 16:9 scene.
```
