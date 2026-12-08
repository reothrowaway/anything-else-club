# Ocean Drive to South Beach

7 Dec 2026 · M17 layout review · Codex session `01a24e72-97c0-7550-a625-8fc0cb021000`

[Labelled blockout at 2×](drafts/m17/blockout-01.png) · [Editable Blender scene](blender/m17/club-m17-blockout.blend)

The gold line leaves the club through the existing west opening in the front rail, follows the sidewalk, and turns onto the painted Ocean Drive crosswalk. On the far curb it becomes a 2.38 m access path. The path crosses the winding Beach Walk and passes through an opening in the low Promenade wall. On the sand, the route ends between the court and the rescue tower. The same crossing serves the return trip.

## What informed the layout

- I started with the owner's words, “the beach across the club.” Google returned its search page, but the text interface did not expose image captions there. An image search using the same words surfaced beach clubs in several locations. I switched to named South Beach references for the actual site. [Google Images query](https://www.google.com/search?tbm=isch&q=the+beach+across+the+club)
- The city's aerial plan shows the order of the street, park, serpentine wall, dune and sand. I kept that sequence and compressed the park depth so the crossing and the beach fit one vertical camera move. The University of Florida site study shows the street crossings and the footpaths that continue to beach accesses. [City aerial plan, p. 4](https://docmgmt.miamibeachfl.gov/WebLink/edoc/265188/Presentation%20Zyscovich%20Architects%20ADCD%20Meeting%202%20%2801-22-21%29.pdf?dbid=0&repo=CityClerk#page=4) · [Katie Schwartz, pedestrian circulation analysis, PDF p. 23](https://ufdcimages.uflib.ufl.edu/UF/00/10/04/67/00001/Schwartz_Katie_Final_Capstone_Report_Revitalizing_Lummus_Park_A_South_Beach_Icon.pdf#page=23)
- Matias J. Ocner's drone photograph shows the path bending around groups of palms with open lawn between them. The tourism bureau's oblique Lummus Park aerial and its court photograph supplied the relationship between the Beach Walk, courts and broad sand. I placed the court landward of the towels, with room on its own side of the main access. [Ocean Drive drone photograph](https://www.matiasocner.com/drone) · [Aerial and court photographs](https://www.miamiandbeaches.com/things-to-do/beaches/south-beach-beaches) · [City park facilities](https://www.miamibeachfl.gov/city-hall/parks-and-recreation/parks-facilities-directory/lummus-park/)
- The tower reference was the series of freestanding, vividly painted Ocean Rescue stations on South Beach. An elevated cabin, shaded lookout deck and side stair make the tower recognizable at the club's camera angle. Its roof and windows use the show's coral and teal. The guard has a clear view over the wading shelf. [Ocean Rescue tower locations](https://www.miamibeachfl.gov/city-hall/fire/ocean-rescue/lifeguard-towers/) · [Kameron Brothers' tower photographs](https://kameronbrothers.com/exploring-miami/south-beach-lifeguard-towers)
- Look-02's F5-1, F5-2 and A1-1 suggested the group crossing and the sheep at the foam. The existing club survey determines the street direction and camera. [Owner's beach decisions](suggestions/look-02/BEACH.md)

## Camera and pan

The proposal adds **804 native rows below today's 960 × 540 frame**. Of these, 360 rows take the center of the scene across the street, through the park and onto the sand. The 432-row beach viewport begins at row 900, with another 12 rows below it. The entire beach landing fits at the same centered 1.25× zoom as the club.

| Outline | Native bounds, right and bottom exclusive | Native center |
|---|---|---|
| Today's full frame, solid pale gray | (0, 0) to (960, 540) | (480, 270) |
| Default club view, dashed blue | (96, 54) to (864, 486) | (480, 270) |
| Beach landing, solid mint | (96, 900) to (864, 1332) | (480, 1116) |

The pan travels 846 native pixels straight down, or 1,692 stage pixels. At 2× the stage is 1920 × 2688, and the beach center is (960, 2232). The native view at either end is 768 × 432.

The Blender copy uses the original 26° downward angle and a 50.5263176 m orthographic width, equivalent to 19 native pixels per horizontal meter. Horizontal sensor fit keeps that scale on the taller canvas. Vertical lens shift is −0.41875, and horizontal shift is zero. I moved the camera 32 m backward along its optical axis so the near clipping plane clears the foreground water. Seven original survey points, including a raised point and the road surface, reprojected within 0.00003 native pixels on both axes.

## Beach capacity

| Activity | Chatter places | Placement |
|---|---:|---|
| Volleyball | 4 | Two on each side of a 16 × 8 m court |
| Frisbee | 4 | Two at either end of the throwing lane |
| Towels and umbrellas | 8 | One spot per towel |
| Bonfire | 8 | One spot per seat around the fire |
| Wading | 8 | Staggered along the shallow shelf |
| Open sand | 12 | Small groups in the gaps beside the court, tower and fire |
| **Ordinary chatters** | **44** | Shared by DGG and Kick |

Two additional spots are reserved for cpMOP moderator penguins with rakes. The on-duty guard and the sheep in the foam are separate from the 46 chatter and moderator places. I reopened the saved scene and checked that all 44 named ordinary anchors lie inside the beach landing. The little hollow diamonds indicate available places. The sheet shows the guard, sheep and jannies in their proposed positions.

**Open for review.** Forty-four is the number of individually placed ordinary spots. For a larger audience, the proposed behavior is for the whole crowd to cross and for additional chatters to share the open sand. Traffic holds, crossing time, crowd distribution beyond the marked spots and the sunset transition still need a live implementation and check.

## Render and usage

The still came from the saved copy of `blender/club.blend`, using Blender 5.2.3 LTS, two CPU threads, Cycles CPU at one sample and CPU compositing. The flat colors distinguish the existing club, park, dry sand and water. The compositor's packed annotation layer can be switched off for geometry inspection. The model reopened with zero unpacked file dependencies. All 1,290,240 native pixels were compared to each of their four delivered pixels after nearest-neighbor enlargement. The original Blender file's SHA-256 matched before and after the work.

The project usage script reported **69% weekly usage at entry**, 71% before the first render, and **72% before the delivered render and at handoff**. These are account-wide readings. The session log at 03:17 UTC recorded 3,176,860 input tokens, including 3,086,464 cached, and 22,206 output tokens.

## M17b draft

7 Dec 2026 · [Beach landing at sunset, 1920 × 1080](drafts/m17/draft-01.png)

At the end of the pan, the viewer looks from land toward the surf. The low light comes from behind the club. The tower casts its shadow toward the water, where the coral roof, hot-pink trim, umbrellas and bonfire leave broken vertical reflections. The binocular penguin watches from the deck beside the sheep-and-cat emblem. Two cpMOP jannies work the raked patch. The sheep stands knee-deep in a teal pocket edged with foam.

I cropped the approved 2× blockout at (192, 1800)–(1728, 2664), using the right and bottom coordinates as exclusive bounds. The single built-in ImageGen call used that crop for geometry, the offline banner for color, the club still for its pixel work and reflections, and cpMOP for the staff. I aligned the generated props to the survey, filled the eighth towel footprint and sized the sheep for its wading spot.

All 44 ordinary emotes use the M17 positions. There are four on the court, four throwing the disc, eight on towels, eight around the fire, eight in the water and twelve on the open sand. I composited the club's public cartoon emote artwork at 16–19 native pixels tall, then clipped the waders at the water surface. The 44 chatter handles and two moderator handles are illustrative. Their rounded tags use the club's dark fill, white type, DGG blue (`#3d8bff`) and Kick green (`#3dff5a`). [DGG emote catalog](https://r2cdn.destiny.gg/emotes/emotes.json) · [Club name-box styling](club/index.html)

**What became visible once styled.** The rear fire-ring name boxes run behind the flame, and neighboring names partly cover each other. The rightmost umbrella also screens part of the chatter on the towel beneath it. The four open-sand positions west of the tower read as a short line when all four are occupied. I kept those positions for the owner's review. The crop shows the landing only. The camera pan, the crowd crossing Ocean Drive and returning, the night-to-sunset change and the beat-synced foam still need motion to assess.

The finished frame uses a 768 × 432 art grid. Nearest-neighbor enlargement at 2.5× produces alternating two- and three-pixel runs. I checked every one of the 2,073,600 output pixels against its native sample. Codex weekly usage measured 73% at entry and 74% after verification.

<details>
<summary>Exact ImageGen prompt</summary>

```text
Edit the FIRST image, a precise 16:9 orthographic game camera blockout of the approved South Beach landing. Deliver ONE full-bleed 16:9 game background at sunset. Treat the blockout as a tightly registered geometry pass. Trace its footprints, visual sizes, ground contacts, diagonals and crop edge for edge; replace flat materials and all annotation boxes, arrows, hollow spawn diamonds and frame with finished art. The second image is the show's sunset COLOR and sheep reference only, no typography or landscape composition from it. Image 3 is the show's finished isometric pixel art and exaggerated wet reflection reference. The last image is the specific black, white-bellied, orange-beaked penguin caretaker emote. No in-world text, handles, key, borders or overlays. The 44 ordinary emote chatters, their name tags, contact shadows and wading reflections will be composited at the exact survey anchors after this pass. Keep those spots VACANT. Paint the two working jannies, the guard and sheep now. No human figures.

CAMERA LOCK. Imagine drawing on the source's native 768x432 pixel grid, with (0,0) upper left. No zoom, tilt, perspective convergence or rearrangement. Sand fills the top; shallow teal Atlantic fills only the lower strip. Waterline cuts from approximately (0,345) to (768,273), rising gently to the right, matching its distinctive scallops. Do not depict a horizon, visible sun, sky, skyline, background buildings, beach seen from the water, or a distant sea at the top. The shore is close to the camera. Top of frame is land. No palm trunks in the frame.

Keep these positions AND SIZES, native pixels. The white-lined volleyball rectangle crosses (9,116),(297,71),(346,132),(60,179), mesh net between back-left post near (148,46) and front-right post (207,116), 2-pixel open cords, see-through. Include a small paused volleyball mid-flight. Upper middle, South Beach Art Deco lifeguard tower fits INSIDE x374..488 y39..151; stairs on left, deck facing viewer. Keep it small in the landscape. Teal cabin, coral stepped roof, hot pink-neon edge, dark cool shaded stilts. Camera-facing side carries a clean large readable two-silhouette plaque: a fluffy cream sheep beside a black pointy-eared cat, each ~14 pixels across. Tiny penguin lifeguard on deck holding paired binoculars to its eyes. At upper right open frisbee throwing lane around (628,94), with two modest cones and a floating coral disc. Eight small towels in two staggered rows bottom-left of court: centers (74,245),(129,234),(196,234),(253,225),(84,283),(143,272),(208,270),(267,259). Three magenta/cyan-and-cream striped sunshades at canopy centers (61,198),(188,177),(248,224), blocky bands at least 2 pixels. Preserve open views onto towels. Bonfire center (431,224), stone-and-low-seat ring extent approx x374..490, y198..249, eight low seating spots, bright little amber fire animating upward. Raking patch centered (673,195), two small cpMOP penguins on opposite sides in working poses with wood-handled toothed rakes like the reference bird, combed parallel lines. Sheep centered (590,306), fluffy off-white sheep with cream face and dark hooves knee-deep in teal water with a thin separate foam ring, leave a distinct teal gap from the pale breaking wave. Keep the approved open sand lanes vacant for chatters.

Art direct this as polished late-1990s isometric pixel art: meticulous chunky hand-clustered pixels and dark violet contour accents, jewel-like emitted neon trim, artfully lit silhouettes at true game scale. Establish sunset by low warm key from TOP of screen, long violet shadows down-screen toward the camera. Calm muted rosy-peach matte dry sand with only two or three broad ranges, only faint footprints, no gritty stippling, grain, scattered pebbles or confetti. It is dusk, markedly dimmer than daytime. Brightest values reserved for fire, foam and glints. Thin wet strand directly beyond dry sand, and especially the water, have the club's over-the-top mirror quality: unmistakable long VERTICAL rippling reflections in aligned columns beneath magenta/cyan umbrellas, coral/teal tower and bright bonfire, a few dark offscreen-palm reflections and luminous sky bands. A glowing fire column at x431, tower/pink neon breakup near x440, umbrella streaks x61/188/248; ocean remains rich teal between glints with violet, rose and peach-orange reflected color. Irregular broken cream surf lines and pools of teal behind them, coastal pixel-art water rather than a gradient. Sand separate from wet mirror. One coherent game frame, landscape 16:9.
```

</details>

## M17c

7 Dec 2026 · [Draft-02 at stream size](drafts/m17/draft-02.png)

Five bamboo tiki torches now stand along the wet strand. Each of the three umbrella rims carries a warm-white string, and the tower's pink roof tube has a brighter cap at its right end. The bonfire and the neon have separate columns. The tower's dry cast shadow is matte. The two smeared duck avatars, CloudSkips in the frisbee lane and FoamRunner in the shallows, now have a readable bill, eye and body at their original positions.

### Light-to-streak check

I traced the ten returns from left to right. Coordinates are native art pixels measured from the top left of the 768 × 432 landing. For the torches, the first row is the foot of the stake. For the fixtures on dry ground, it is the first wet sand directly below the light. The umbrella paths center on each string's middle bulb. The higher tower tube casts the longest reflection and carries through the bottom of the view.

| Visible light above the streak | Color | Center x | First wet row | Last visible row |
|---|---|---:|---:|---:|
| Far-left tiki flame | Amber | 31 | 329 | 414 |
| Left magenta umbrella string | Warm white | 61 | 306 | 373 |
| Tiki flame below the towels | Amber | 139 | 320 | 407 |
| Middle cyan umbrella string | Warm white | 188 | 300 | 370 |
| Right magenta umbrella string | Warm white | 248 | 290 | 354 |
| Tiki flame between the towels and fire | Amber | 344 | 301 | 394 |
| Bonfire | Amber-gold | 430 | 274 | 418 |
| Right end of the tower's pink roof tube | Hot pink | 472 | 276 | 431 |
| Tiki flame left of the sheep | Amber | 542 | 287 | 377 |
| Far-right tiki flame | Amber | 694 | 278 | 360 |

I used one built-in ImageGen edit for the fixtures, clean duck artwork and broken reflection shapes. I registered those edits against a reconstruction of draft-01 that matched the original PNG's SHA-256. The final pass retained all 44 chatter positions and all 46 name boxes, including the overlap at the right umbrella. I checked every output pixel against the 2.5× nearest-neighbor enlargement. All 193,822 native pixels in the protected land area matched draft-01 exactly. A separate brightness check found zero stray highlights in the 61,212 open-water pixels checked outside the ten reflection paths, beyond the breaking foam. Codex weekly usage measured 76% at entry and at verification.

<details>
<summary>Exact M17c ImageGen prompt</summary>

```text
Edit the attached approved 16:9 pixel-art Miami beach scene only where the owner requests new lights and their reflected highlights. Preserve the original pixels for all other art, registration, crop, silhouettes, sunset, sand, foam shapes, objects, emote positions and chatter name boxes. This is a fixed 768x432 native art grid shown enlarged. Absolute positions below use that native grid (x measured from left, y from top). No caption, callouts, border, vignette or new structures. No new sky, horizon or sun.

Place FIVE modest but very legible Miami tiki torches with warm, small flickering flames and charred woven bamboo baskets and narrow staked poles. Their grounded feet in the wet strip must be exactly (31,329), (139,320), (344,301), (542,287), (694,278). Each roughly 28–34 native pixels tall. A small layered amber core and orange halo at each wick, crosshatched basket, golden line on the pole, very small contact shadow at the foot. Leave existing emotes and tags unobstructed. Add a delicate warm-white incandescent string along each of the THREE existing umbrella valances, hanging in short dark-wire scallops following the canopy edge. Individual visibly glowing warm-white bulbs, not pink or blue. Intensify the existing tower's hot-pink neon roof trim on its exact two faces, preserving all cabin details, sheep-and-cat emblem, penguin and roof shape. Preserve the existing burning bonfire.

Remove the loose cyan, orange and pink vertical streaks on the old water. Rebuild the vivid glancing wet-sand/surf mirror from ONLY the sources visible in this shot. Five amber paths directly under the respective tiki feet going straight down in screen space, three warm-white paths beneath the lit umbrellas at x61, x188, x248, one long pink return beneath the neon eave, one powerful amber-gold return beneath the bonfire at x431. Keep the two central pink/gold paths legibly separate where possible under their respective lights. Root the landward lights' images right at the first wet sand beneath their source. Higher light above ground means longer vertical return. Use broken horizontal facets crossing each vertical column, hard-edged clustered pixels and prominent bright cores on little wavelets. No dislocated secondary hotspots. Broad violet, peach and orange sky tint over deep teal water is fine, but no vertical bright streak anywhere else. Original foamy surf contours, waterline and world geometry fixed. All dry sand matte, no colored mirror underneath the dry tower. All original game UI remains in place. Replace only the two smeared duck avatars at CloudSkips near frisbee and FoamRunner in shallows with clearly readable little cartoon emotes. Match the size and silhouettes of the rest. Output one landscape game frame.
```

</details>

## M17d

7 Dec 2026 · Codex session `01a24e72-97c0-7550-a625-8fc0cb021000`

[Beach landing render](drafts/m17/render-01.png) · [Blockout, approved artwork and Blender comparison](drafts/m17/compare-01.jpg) · [Editable beach scene](blender/m17/club-m17-beach.blend)

The beach scene starts from the approved M17 blockout. The original survey camera and all 44 page-walker anchors are present. The landing camera uses the club camera's rotation and the native survey rectangle (96, 900) through (864, 1332), with the upper bounds exclusive. I checked the projected corners and center against the native pixel grid.

The pan passes the palm lawn, sea oats, winding Beach Walk and coral Promenade wall. The access path runs through the original opening onto rose sand. The landing includes the taped volleyball court with a knotted see-through net, the frisbee cones and disc, three scalloped parasols with incandescent festoons, eight fringed towels, eight stump seats around the stone hearth, a raked patch and five bamboo tiki torches. The teal Ocean Rescue tower has a coral standing-seam roof, pink tube, sheep-and-cat plaque, window mullions, timber steps, deck and braced stilts. A penguin looks through blue-lensed binoculars on the deck. The M11 wool sheep stands knee-deep inside a broken foam ring. The two rakers have empty page-walker anchors. Canopies, bulbs, net cords, posts, flames, roof tube, tower parts, foam and palm fronds are editable objects.

**Light and water.** A low western sun casts the tower and parasol shadows toward the sea. Separate wet-strand and sea materials use wave normals, transverse color bands and broken glints. Each glint reads the position, height, color and power of one visible fixture. The three festoons each act as a single reflected source. The bonfire and the tower's right-hand neon electrode make the long gold and pink returns. I checked all ten columns in the saved still. Across 70,614 pixels beyond the breaking surf, zero pixels with red above 200/255 fell more than 13 native pixels from those columns. In a read-only reopen test I set the neon light to zero watts. Its reflection strength fell to zero and the nine other sources stayed active.

**Render.** Blender 5.2.3 LTS, Cycles CPU, four threads, 128 fixed samples, three maximum bounces, CPU Open Image Denoise with albedo and normal guides, Standard view transform, 0.01 box filter and zero dithering. The final still took **39.56 seconds** including the native PNG write. The delivered 1920×1080 image matched a 2.5× nearest-neighbor enlargement of every native pixel. The comparison uses three 1920×1080 panels, with a separate label strip above each. The [build script](blender/m17/beach.py) opens against the approved blockout. The [delivery script](blender/m17/compare.py) takes the native render through enlargement and comparison assembly.

**Differences from draft-02.** The page supplies the chatters, name boxes and jannies, so more of the towels, court and seats are visible in the Blender still. The modeled roof and stair have straighter edges, the sand has fewer red-violet patches, and the water has more regular wave crests and a narrower shoulder around the fire reflection. The surf sheep uses the existing M11 model.

**Coordination and usage.** I checked the shared activity board, process list and GPU before rendering. The final check showed a concurrent headless Edge depth audit. Rendering and denoising both ran on CPU. The board is outside the authorized write paths, so the coordination check was read-only. Weekly Codex usage was 77% at entry, 77% before the final render and 77% at handoff.
### Corrections after the follow-up

ComfYEE stops at (1395, 850) and pepoComfy at (1495, 838), in the middle of the right-hand sand. They enter from off the right edge on two nine-second paths. The foreground check cleared both paths, and they stay at least 40 px from the foam across all 330 decoded loop frames. The projected sizes are calibrated to the overlay's visibility range. [Revised couple paths](drafts/m17/final-06/couple-path.png) · [Anchors](packs/ending-b/anchors.json)

The existing loop was re-encoded at **11.29 Mbit/s**, close to the ending's **11.54 Mbit/s**. The download fell from 44.5 MB to 15.5 MB. The decoded loop seam is 0.493 mean RGB levels and the ending-to-loop handover is 0.427. [Loop](packs/ending-b/loop.mp4) · [Correction QA](drafts/m17/final-06/follow-up/post-follow-up-corrections-qa.json) · [Manifest](packs/ending-b/checksums.json)

## M17z7 (Sol): opening for beach-g

The ending now uses the staged beach-g right-hand sand, with two lit parasols, five towels and the coral tower stair and gate rail. The editable scene starts from the approved ending-b Blender revision. The same draft-06 camera and 3.0-frame motion shutter carry through. The handover blends from the beach-g plate through frame 40. The decoded opening is **2.843 mean RGB levels** from beach-g lit rest. [Blender scene](blender/m17/club-m17-ending-final-06-g.blend) · [Opening comparison](drafts/m17/final-06/beach-g/opening-comparison.png)

Only frames **1–405** went through Blender. The nine approved source frames from 406 to 414 were re-encoded to reach the next independent H.264 frame. Every decoded frame from **415–960** is byte-identical to ending-b. The 1080p ending is 12.81 Mbit/s, BT.709, H.264 yuv420p TV range. All changed-frame backside and unfinished-material masks cleared, and both splice checks passed. [Video QA](drafts/m17/final-06/beach-g/video-qa.json)

The export has **149 spot keys** per frame, including towels 9–13. It uses all five relocated spot coordinates in the staged beach-g pack. All **135** on-screen opening spots are visible, with at most **0.0071 video px** of registration error. Grid positions are preserved and visibility is refreshed in the edited frames. The couple data, loop and mask match ending-b. [Anchor QA](drafts/m17/final-06/beach-g/anchors-qa.json) · [Staged manifest](packs/ending-c/checksums.json) · [720p share copy](drafts/m17/share/ending-g-720p.mp4)

STATUS: DONE

## M17e

7 Dec 2026 · Codex session `01a24e72-97c0-7550-a625-8fc0cb021000`

[Render-02](drafts/m17/render-02.png) · [Blockout, draft-02 and render-02 comparison](drafts/m17/compare-02.jpg) · [Editable render-02 scene](blender/m17/club-m17-beach-02.blend) · [Rebuild from the M17d scene](blender/m17/review_fixes.py)

1. **Pixel finish.** The revised scene uses the actual `Club • native pixel bloom` compositor from `blender/club.blend`. The beach materials supply its major-silhouette ink, violet finish and optical-receiver passes. The compositor applies the club's M10 stepped highlight response and indexes the beach through a 129-swatch sunset palette. The final native PNG contains 122 distinct RGB colors. Cycles uses the club's 160 fixed samples, box filter, Standard view, zero dithering and disabled denoiser.
2. **Sunset.** A lower orange-pink key with a 0.5° sun casts long, hard-edged shadows over a violet fill. Broad rosy-peach bands replace the pebble mesh and the dark marks on the upper berm. Fabric on the shaded half of the parasols still shows its stripes.
3. **Visible sources.** The five tiki wicks are larger and have a short amber halo. The bonfire, tiki lamps and three sets of festoon bulbs contribute warm pools to the sand. The wider pink roof tube has a bright core and local bloom.
4. **Wet reflections.** The three festoons return warm white, the torches amber, the fire gold and the roof tube pink. The water and wet strand read the ten existing light controls. The return is split into horizontal facets with darker gaps and bright cores. The fire has a wider shoulder. Rose-peach wet sand gives way to violet and teal toward open water.
5. **Sheep.** The M11 wool sheep is larger, with extra crown scallops, a warm cream fleece and a warm muzzle. It stands at its original anchor. A shallow indentation in the breaking wave leaves teal water between the sheep and the crest. Four separate foam arcs surround its feet.
6. **Surf.** Irregular overlapping breakers taper to patches of foam. Small teal openings, eddies and trailing lips break up the shore at several scales.
7. **Raked sand.** The raking patch is part of the continuous dry-sand material. A tapered comb pattern changes both the surface normal and the color at the groove and its raised lip. The patch fades into the surrounding sand.
8. **Small props.** The airborne volleyball has larger, stitched blue, yellow and ivory panels. The tower plaque's sheep has a dark edge, face, ear and eye beside the cat. The disc has a short, light sand shadow directly below it.

**Verification.** Reopening both scenes confirmed identical camera transforms, orthographic scale, shifts, ten fixture positions and 44 chatter-anchor positions. I switched off each source in memory on both optical materials. All 20 checks extinguished its corresponding return and left the other nine active. All ten columns contain bright and dimmer rows in the still. Of 41,395 open-water pixels checked outside the ten reflection corridors and more than 50 native rows beyond the local shoreline, none had a red value above 200/255.

The final 768×432 landing took **59.12 seconds** on Cycles CPU with four threads and CPU compositing. The shared board reported a headless Edge depth audit. The 1920×1080 PNG passed a pixel-for-pixel check against nearest-neighbor enlargement. The comparison has three equally sized 1920×1080 panels. Weekly Codex usage was **77% at entry, 78% before the final render and 79% at handoff**.

**Remaining differences from draft-02.** The Blender tower casts a more geometric shadow, the court tape is brighter, and the water has broader bands of color. The static landing shows the modeled guard and sheep. The page supplies the chatters, name boxes and two jannies.

STATUS: DONE

## M17f

7 Dec 2026 · Codex session `01a24e72-97c0-7550-a625-8fc0cb021000`

[Render-03](drafts/m17/render-03.png) · [Approved blockout, ImageGen draft-02 and Blender render-03](drafts/m17/compare-03.jpg) · [Editable render-03 scene](blender/m17/club-m17-beach-03.blend)

1. **Penguin guard.** Camera-ray material overrides keep the roof practical's pink spill off the guard. The black coat, white belly, orange bill and blue binoculars read separately at native size. A belly pixel that was pink (#ffb4eb) now reads ivory (#fffefa).
2. **Under the tower.** The sand shader uses the raised deck's footprint to block the warm surface color and receive cool ambient shade. The former ochre patch between the stilts (#bc784f) now meets the existing violet cast shadow at #865264.
3. **Raked sand.** The existing furrows and raised lips retain their spacing and tapered ends. Their measured mean luminance difference across the interior is **2.71×** render-02. The interior averages 0.270 in linear luminance, slightly lighter than the adjacent sand at 0.265.
4. **Frisbee cones.** Both cones have brighter orange-red bodies, pale reflective bands and their existing dark outlines.
5. **Small details.** The sheep has a darker warm muzzle, two readable eyes and dark hoof tips. Only the three festoon returns shift toward amber-white. The mean linear luminance of the 1,650 bright court-tape pixels sampled in render-02 drops **18.2%** in render-03.

**Scope check.** I reopened both scenes and compared the landing camera, object transforms, light positions, light colors and power, the three compositor node graphs, and the native render settings. The only transform edits are the two small sheep eyes. Switching each of the ten source lights off in memory extinguished just its own return on both wet surfaces. All 20 checks passed.

**Delivery.** The final color render took **52.23 seconds** on Cycles CPU. A full-frame rerender also produced sample variation in unedited areas. A separate, temporary Blender mask selected the reviewed surfaces and the three actual umbrella reflections, including a one-native-pixel fringe. The delivered PNG uses render-03 inside that mask and render-02 outside it. All **317,313** native pixels outside the mask matched render-02 exactly. The 768×432 result was enlarged to 1920×1080 with nearest-neighbor sampling. The comparison has three labeled 1920×1080 panels. Reproduction uses the [scene edits](blender/m17/re_review.py), [selection pass](blender/m17/review_regions.py), and [delivery script](blender/m17/compare.py) with `--revision 03`.

The shared activity board was empty at the render check, with no Blender or OBS process listed. Weekly Codex usage was **79%** at entry, before the final render and at handoff.

STATUS: DONE

## M17g

7 Dec 2026 · Codex session `01a24e72-97c0-7550-a625-8fc0cb021000`

[Club sunset draft](drafts/m17/club-sunset-01.png) · [Beach render-04](drafts/m17/render-04.png) · [Editable beach scene](blender/m17/club-m17-beach-04.blend)

**Club.** The sun is over the ocean behind the camera. The foreground street, sidewalk and camera-facing Deco surfaces catch peach light. Shadows extend inland from the rail and palms. The arched windows show the far side of the sunset, with a violet-pink sky and bay, peach-lit building faces and a few lit windows. The sign, checker, DJ, bar, glass and wet paving retain their colored reflections. The room is empty for the page walkers.

I made one fresh ImageGen edit from the centered (96,54)–(864,486) native crop of the M10 empty room, using render-03 for its palette. I discarded the earlier bay-lit edit. I registered the new lighting against the source artwork to retain the sign lettering, checker corners, prop silhouettes, rail openings and fixture reflections. The generated palm shadows initially lined up with rail posts, so I aligned them to the foreground planters. At this zoom, the skyline is clearest through the arched glass. The club's cast shadows are an illustrated lighting study.

**Beach.** Render-04 starts from the approved render-03 Blender scene. I placed the existing low sun seaward of the camera and reversed the inland/seaward component of its direction. Its elevation, color, strength and angular size carry over. The tower now casts its long shadow behind the cabin, and the net casts its mesh shadow toward the club. The camera, beach geometry, ten practical lights, reflection controls and pixel compositor carry over from render-03. All ten registered columns still show bright returns. One inherited detail is the disc's small painted contact shadow, which does not rotate with the scene sun.

**Verification.** Both 1920×1080 PNGs matched nearest-neighbor enlargement from their 768×432 native images at every pixel. The beach's ground shadow for a one-meter vertical moves 9.1 native pixels right and 18.1 pixels up. The activity board listed an OBS/VLC timing session, so the 51.54-second color render used Cycles CPU at below-normal process priority and CPU compositing. Codex weekly usage measured **80% at entry and 81% at handoff**.

These stills show the two sunset views. The crossfade during the pan and the later camera turn toward the ocean are outside this draft.

<details>
<summary>Exact ImageGen prompt for the sea-lit club</summary>

```text
Precisely relight image 1, the actual empty Anything Else? club game frame, for a second state of the same fixed pixel-art scene. This is a material and time-of-day edit. Treat image 1 as a locked cel and keep its existing pixels' outlines, geometry, objects and exact four crop edges in register. Image 2 is the accepted beach for the peach, teal, amber and violet color family only; the new sun direction is the reverse of image 2.
The sun is setting over the OCEAN DIRECTLY BEHIND THE VIEWER, outside the picture below the foreground street. We are looking away from the sun, inland toward the bay. No sun, sun disk, golden horizon glow, beams or yellow reflection path anywhere in the sky, windows or bay. The line of light is from bottom foreground toward top background. Low orange-peach light strikes the camera-facing front of the sign wall, bar risers, steps, planter boxes, palm fronds, the outer club facade and inward-facing fronts of fixtures. The foreground street and sidewalk are warmest. Show several physically clear long violet CAST SHADOWS stretching from the feet of front rail posts and palms UP the screen, across the inner floor toward the bar and bay. Shadows of the stage and stools stay behind those objects. Keep warm lit fronts separated from cool violet occlusion.
In the small existing top slice and through the original arched windows: the QUIET OPPOSITE horizon of sunset, violet above dusty rose-pink, a few mauve cloud bands, a distant city with warm peach camera-facing building faces, a few lit windows, bay water reflecting lavender and pink in broken horizontal pixels. Never sunrise-orange backlighting. Preserve all window arches and mullions. Neon remains lit and legible: original cursive pink "Anything else?", pink roof lip, cyan Deco uprights, glowing shells, rails, DJ, bar, and the original checker dance floor. Keep the exaggerated pixel reflections on polished floor, street, glass and bay positioned beneath the real visible lamps, neon, lit checker or reflected sky. Distinguish the downward mirror images from the upward cast shadows. No unrelated streaks or new lights.
The camera is the original orthographic centered 1.25 zoom. Output image 1's exact arrangement, preserving the blank black screen and both decks of the DJ console, jukebox, sheep and cat wall emblems, bar shelves and stools, shell doors, lounge seats, tiny tabletops, all palms and rail openings, exact checker corners and pattern. Keep the empty walking space. No people, text overlays, UI, new objects, sky expansion or layout changes. Chunky stepped-color pixel clusters and dark silhouettes on a crisp 768x432 native art grid. Full bleed landscape 16:9. One image.
```

</details>

STATUS: DONE

## M17h · Club sunset and Lummus Park

7 Dec 2026 · Codex session `01a24e72-97c0-7550-a625-8fc0cb021000`

[Editable Blender scene](blender/m17/club-m17-sunset.blend) · [Club sunset](drafts/m17/club-sunset-render-01.png) · [Night, ImageGen and Blender comparison](drafts/m17/club-sunset-compare-01.jpg) · [Park mid-pan](drafts/m17/park-render-01.png)

**Switching states.** Open the scene and toggle **Scene Properties → Custom Properties → Sunset**. It opens at sunset. Clearing the checkbox restores the club’s original night world, material branches, stone swatches and fixture optics. The park switches to its night paint and the five park lights increase from 47 W to 160 W each. The two states share their cameras, geometry and animation controls.

**Club.** The approved beach-04 file supplied the extended site and sea-side sun. Its blockout club had grayscale materials, so I restored the architecture, packed wetness mask, animation and reflection sleeves from the original club file. The low sun strikes the camera-facing walls and projects shadows inland. The arched windows use bands of violet, dusty rose and lavender water, warm skyline faces and lit panes. The floor keeps its M10 glossy layer over a sunlit diffuse surface. The source-owned reflections can still respond to their fixtures.

**Mid-pan.** The far lane and running-bond sidewalk meet the marked crossing. A seafoam cab and a coral-canopy pedicab wait on opposite approaches. The route crosses palm lawn and Beach Walk, passes through the coral Promenade wall and follows a timber sand ladder between sea oats and sea grape. Park lamps, benches and the enamel Lummus Park sign sit beside the walking routes. The coconut blades and dune plants have local wind pivots. Both delivered views are empty of chatters.

**Framing.** The club renders the full 960×540 survey first so the original M10 wetness mask and silhouette pass use the club camera’s coordinates. Delivery crops native pixels (96,54)–(864,486). The mid-pan camera renders (96,477)–(864,909) directly at 768×432. Both PNGs use nearest-neighbor enlargement to 1920×1080.

**Verification.** All renders used Blender 5.2.3 LTS, Cycles CPU, four render threads and CPU compositing. The club pixel pipeline ran at 160 fixed samples with a box filter, Standard view transform, zero dithering and denoising off. The final club sunset took 89.23 s, the park 51.97 s and the comparison’s night panel 97.74 s. A separate 77.62 s CPU render of the original club provided a night control. Within the requested crop, the two night renders differed by an average of 0.41 levels per 8-bit RGB channel. Both delivery PNGs matched their nearest-neighbor enlargements at every pixel. The nearest projected park frond vertex was 108.5 native pixels from the crossing centerline over the surveyed access route.

**Differences from the approved draft.** The Blender masonry and bar front catch more coral light. The bay behind the arches has finer, straighter building silhouettes, and the floor reflections break into smaller pixel clusters. The rail and palm shadows follow the modeled occluders, so their widths and endpoints differ from the painted shadows.

**Codex weekly usage.** Entry and the first three render checks measured 81%. The next two lighting checks, all three final panel checks, the source-night check and handoff measured 82%. Before each render I read the activity board and checked for another Blender process. Claude’s M17h claim was the only entry each time.

STATUS: DONE

## M17i · Sunset and park review fixes

7 Dec 2026 · Codex session `01a24e72-97c0-7550-a625-8fc0cb021000`

[Editable scene](blender/m17/club-m17-sunset-02.blend) · [Club sunset render-02](drafts/m17/club-sunset-render-02.png) · [Three-way comparison](drafts/m17/club-sunset-compare-02.jpg) · [Park render-02](drafts/m17/park-render-02.png)

The file opens at sunset. Clear **Scene Properties → Custom Properties → Sunset** for the M17h night state.

1. **Arched windows.** Each original recess has a packed, nearest-filtered bay panorama behind its sash and palms. Violet and rose cloud bands descend to a narrow peach horizon about 47% down the center of the arch. The low skyline has a few lit panes above broken lavender water.
2. **Mascots.** The sheep’s fleece and face use separate cream porcelain tones. The cat’s eyes use cool white enamel. The pupils, dark outlines and plaque silhouettes retain their geometry.
3. **Upper masonry and far palms.** Reduced the warm contribution on the shell, bar drum, coping and lounge plinth before the glossy and neon passes. The distant crowns have deep teal folds. The low sidewalk, front posts and sofa fronts still catch the sea light.
4. **Center truss.** Rays through the pink diagonal hit the inactive floor-haze mesh. Its added sunset pigment had bypassed the event opacity. The material now follows that opacity, including at the left truss foot.
5. **Club floor.** The compositor smooths the interior of the dry stone pass before swatch indexing. The mirror returns are added separately. Survey-space seams follow the tile courses, and a quiet rose sheen picks up toward the front rail.
6. **Reflection sources.** Five street standards retain their centered returns. Amber inserts at the feet of the two west standards stay visible when the mid-pan crops their globes. Each insert follows its globe’s circuit. Detached interior-neon projections and offset street streaks are disabled at sunset. Four low curb lights supply the remaining rose and turquoise road accents. Two smaller lenses light the park paving. Each lens and its wet return share a strength control and a ground position. The east road returns end above the park crop. Cycles traces the lower wheels and frame of the pedicab into a short dark reflection, with the same treatment on the cab.
7. **Far sidewalk.** The running-bond pavers have warm pink pigment and a weaker glossy coat than the club sidewalk. The coat reflects the bay sky in broad wet patches and catches the two park-side curb lights. The mortar joints stay visible.
8. **Park and traffic.** Two close olive-green tones mark broad mowing bands in the lawn. A one-native-pixel edge marks the grass against the walking surfaces. The park palms use broader teal folded blades. The cab and pedicab have one-pixel silhouette ink and three face tones per paint.
9. **Dune plants.** The small scattered tufts give way to eleven broad sea-grape clumps and eight separate sea-oat sprays. Their sizes and spacing vary, with open sand at the wall opening and each plant pivoted for wind.
10. **Sand join.** A cool fill adjustment on the upper berm brings the park sand into the mauve-pink swatches of approved beach render-04. It tapers off toward the beach activities.

**Remaining visual differences.** The Blender bay has a more regular skyline and sharper horizontal ripples than the painted draft. The reflected street lights are fewer and shorter, particularly toward the east. The front rail still casts the shadow of its modeled posts and ironwork. The ImageGen draft paints that shadow more broadly.

**Scene checks.** All four bay panoramas are packed. I set each of the six new curb-light controls to zero in a verification load and checked that its lens and reflected facets both went dark. Restoring each control restored its original output. The visible park fronds clear the surveyed crossing centerline by at least 111.1 native pixels. The sea sun’s incoming direction remains (0.19599, 0.89087, −0.40980).

**Render and image checks.** Blender 5.2.3 LTS used Cycles CPU, four threads, CPU compositing, 160 fixed samples, box filtering, Standard color, zero dithering and denoising off. The final club sunset took 91.65 s, the park 56.50 s and the night panel 109.54 s. The independent M17h night control took 99.16 s and the original club night control took 75.56 s. The full 960×540 night render matched M17h byte for byte in RGB. As in M17h, the requested crop differed from the original club CPU control by 0.41 levels per 8-bit channel on average.

The two 1920×1080 PNGs passed exact nearest-neighbor checks against their 768×432 native views. Across the nine shared rows the club and park differed by 2.38 RGB levels per channel on average (M17h measured 2.44). The park-to-beach difference fell from 12.78 to 1.86. In the clear floor patch at crop coordinates (420,245)–(535,294), the mean difference from a 3×3 median fell from 0.66 levels to 0.17.

**Codex weekly usage.** The entry check reported 82%. Pre-render checks reported 83–85%, and the handoff check reported 85%. Each render started after checking the activity board and confirming that no other Blender process was running. No active timing run was listed.

STATUS: DONE

## M17j · Rooted street reflections

7 Dec 2026 · Codex session `01a24e72-97c0-7550-a625-8fc0cb021000`

[Editable Blender scene](blender/m17/club-m17-sunset-03.blend) · [Club sunset](drafts/m17/club-sunset-render-03.png) · [Night, ImageGen and Blender comparison](drafts/m17/club-sunset-compare-03.jpg) · [Park mid-pan](drafts/m17/park-render-03.png)

1. **Street lights.** Restored the original centered M10 reflection for each of the five standards and nine illuminated front-rail posts. The wet sidewalk and asphalt both catch the same fixture. The original brightness, ripple pattern and taper carry through the pan, with a warmer peach tint at sunset. Each return follows its source circuit and the road wetness control.
2. **Curb canisters.** Removed the four near-curb assemblies and both matching park-curb assemblies, including their reflections. The two amber lenses built into the feet of the west standards still identify those lights in the mid-pan.
3. **Traffic.** Cycles reflects the cab's seafoam doors, ivory roof and wheels, and the pedicab's coral canopy and frame, in their inverted positions. The wet asphalt breaks up these colors in horizontal facets. A tapered amber glint follows the cab roof lamp.
4. **Bay windows.** Warmed four pink and peach horizon swatches in the packed panoramas. The skyline, water and arches retain their M17i shapes.
5. **Lawn.** Both grass pigments now follow a single straight world-space direction with a hard boundary. The original palms and furniture cast shadows across the bands.

**Street light-to-streak register.** Each row identifies the light and its reflection by their common horizontal position in the full 960-pixel-wide club survey. The delivery crop runs from x 96 through 863. Standards 01 and 05 sit beyond its side edges. All other listed street lights can be traced in the club-to-park pan.

| Light | Native x | Wet return |
| --- | ---: | --- |
| Standard 01, outer west | 36.5 | Long peach-gold |
| Standard 02, west curb, amber foot lens | 134.5 | Long peach-gold |
| Standard 03, crossing, amber foot lens | 274.5 | Long peach-gold |
| Standard 04, east curb | 641 | Long peach-gold |
| Standard 05, outer east | 907.5 | Long peach-gold |
| West palm pier, opal globe and lit inset | 288.5 | Short rose-peach |
| Gold rail cap 06 | 370.5 | Rose-peach |
| Gold rail cap 07 | 446.5 | Peach-gold |
| Gold rail cap 08 | 520.5 | Peach-gold |
| Gold rail cap 09 | 609 | Peach-gold |
| East palm pier, opal globe and lit inset | 692.5 | Short rose-peach |
| Gold rail cap 10 | 718.5 | Rose-peach |
| Gold rail cap 11 | 786.5 | Rose-peach |
| Gold rail cap 12 | 853.5 | Rose-peach |
| Cab roof lamp | About 151, attached to the stopped cab | Short, broken amber streak below the reflected roof |

**Street brightness check.** I joined the native club and mid-pan views and checked them against M17h, M17i and the approved ImageGen draft. In seven-pixel-wide samples down the asphalt center of each return, mean 8-bit luma for standard 04 measured 189 in M17h, 93 in M17i and 195 in M17j. The same measurements for rail cap 07 were 157, 66 and 159. For cap 09 they were 151, 68 and 155. The M17i clear-floor patch at (420,245)–(535,294) and a dance-floor patch at (144,219)–(273,277) matched the final club render at every pixel.

**Scene and render verification.** Reopened the saved scene and verified the source driver and light group for all 14 street returns. All four bay panoramas are packed. The full 960×540 night render matched the fresh M17i night control in every RGB pixel. Both 1920×1080 sunset PNGs exactly matched nearest-neighbor enlargement of their 768×432 native views. Across the nine shared rows the mean absolute RGB difference was 2.51 levels per channel from club to park and 1.86 from park to the approved beach.

Blender 5.2.3 LTS used Cycles CPU, four render threads, CPU compositing and the existing 160 fixed samples. The final club sunset took 95.38 s, the park 56.80 s, the night panel 99.11 s and the M17i night control 106.33 s. The first street and vehicle checks took 93.21 s for the club and 60.57 s for the park.

**Codex weekly usage.** Entry and all six pre-render checks reported 85% used. The handoff check reported 86%. Each render started after rereading the activity board and checking for another Blender process. No active timing run or competing Blender process was present.

STATUS: DONE

## M17k · Dear Leader Park monument

7 Dec 2026 · GPT-6.2 Sol · Codex session `01a25077-1d63-77d0-8ef8-4191610ec51c`

[Three-image comparison](drafts/m17/park-sign-compare-01.jpg) · [One ImageGen draft](drafts/m17/park-sign-draft-01.png) · [Sunset render](drafts/m17/park-render-04.png) · [Editable Blender scene](blender/m17/club-m17-sunset-04.blend)

### References

- I started with the owner's exact words. Google Images did not expose results to the research tool, so I also searched for those words using the image index, then switched to named photo and archive references. [Google Images query](https://www.google.com/search?tbm=isch&q=Dear+Vice+Leader+Glorious+Happiness+and+Friendship+Park)
- The Pyongyang Folk Park photos show an inscription and upright stone forms sharing a sculpted base. Mansudae's cast figures on plinths informed the use of portrait relief and a stepped base. The Taesongsan Funfair slogan sign and Eric Lafforgue's Pyongyang billboard photo supplied the inscription's rhetorical tone and warm lettering field. [Pyongyang Folk Park photo plate, p. 16](https://bannedthought.net/Korea-DPRK/ForeignTradeMagazine/2013/ForeignTrade-2013-2.pdf#page=16) · [Mansudae monument](https://koryogroup.com/travel-guide/north-korea-guide-mansudae-grand-monument) · [Taesongsan photographs](https://www.aisleseatplease.com/blog/2014/5/15/dont-envy-anything-in-this-world) · [Pyongyang billboard photo, p. 15](https://www.ericlafforgue.com/storage/files/pages/nk-usa.pdf#page=15)
- Gorky Park's pale, symmetrical main entrance and flanking reliefs informed the chamfered shoulders and raised crest. The Moscow sculpture catalog's Myasnikov bust shows the smaller park-scale combination of a portrait and masonry base. [Gorky Park entrance photographs, p. 93](https://www.mos.ru/upload/documents/files/2716/honoraryrestorers_book_280x280_block_loRez.pdf#page=93) · [Moscow sculpture catalog, p. 14](https://um.mos.ru/upload/iblock/f6a/Moscov_Sculpture_Web.pdf#page=14)
- The Davis Center archive's red-star posters and radiating flare motifs informed the angular brass rays, red enamel and tightly spaced capitals. VDNH's gilt wheat relief informed the two stems and their kernels. The portrait uses the default leftmost grayscale WEOW tile in the supplied sheet. [Harvard poster collection](https://library.harvard.edu/collections/davis-center-library-poster-collection) · [VDNH wheat ornament](https://vdnh.ru/news/54747/) · [DGG emote catalog](https://cdn.destiny.gg/emotes/emotes.json) · [WEOW sprite sheet](research/emotes/WEOW.png)

### Build and checks

The single built-in ImageGen edit produced a monument that crowded Beach Walk. I traced its silhouette, scaled the monument onto the 768 × 432 grid and registered it to the original lawn in the concept panel. The rest of the approved view comes from park-render-03, with a small drawn concept shadow.

The editable copy replaces the six old sign objects with stepped cast stone, a framed oxblood enamel tablet, raised lettering, an off-white sandstone WEOW relief, bronze, gilt wheat and rays, and a faceted red star. The relief is a mesh cut from the first sprite tile, with depth tied to its grayscale tones and extra contrast around the glasses and beard. The title is on one line. The subtitle reads “PARK OF GLORIOUS HAPPINESS AND HARMONIOUS FRIENDSHIP” over two lines. Its lettering is small at the fixed camera. The Blender ornament has stronger outlines and simpler, chunkier wheat than the painted concept.

The projected monument is 95.4 × 71.4 native pixels and clears the crossing edge by at least 19.0 native pixels, with 40.8 native pixels to the route centerline. The check used the model vertices and no chatters. The existing `Sunset` switch drives the star's glossy enamel from 0.42 emission at sunset to 1.40 at night, verified after reopening the scene. The night check evaluated the material in Blender. The delivered render is sunset. Reopened both scene files and compared 2,962 retained objects for type, transforms, collection links, material names, topology counts and light output. The source scene SHA-256 matched before and after.

Blender 5.2.3 LTS used Cycles CPU, four threads, CPU compositing and the inherited 160 samples. The first pass took 59.05 s. The final pass with clearer lettering, face and star took 59.92 s. The 1920 × 1080 PNGs passed exact nearest-neighbor checks. The sunset PNG uses the original plate outside the monument-and-shadow region to eliminate unrelated Cycles sample differences. The comparison uses three full-size, side-by-side panels. [Build script](blender/m17/park_sign.py) · [Render script](blender/m17/render_park_sign.py) · [Comparison script](blender/m17/publish_park_sign.py)

**Codex weekly usage.** 87% at entry, before both renders and at handoff. The shared board listed the club street-curve glitch hunt, with no active timing run or other Blender process at either render check.

**Independent review.** The read-only Opus 5.5 CLI attempt returned “Not logged in.” The registered concept and final render are ready for the orchestrator's review.

<details>
<summary>Built-in ImageGen prompt</summary>

Edit reference image 1, the actual 1920x1080 M17j Miami park mid-pan render. Deliver ONE full-bleed landscape 16:9 finished concept, same crop, fixed orthographic camera, pixel style, sunset lighting and every original background object. Reference image 2 is ONLY the enlarged exact first grayscale DGG WEOW frame. Replace only the tiny green LUMMUS PARK sign in the center lawn immediately right of the access corridor and just left of the two center palms. Use the existing lawn pocket, keep all walking surfaces and all existing palms clear. The whole monument is only about twice the old sign's width and height in the original frame, around 220–235 stage pixels wide and 145–160 high, approximately x785–1000, base y595, in that exact pocket. Everything around it, including the two palms, crosswalk, winding Beach Walk, curb, road and rooted wet reflections, stays in register. No people or overlays.

Small three-dimensional Soviet park monument inspired by Gorky Park's pale, symmetrical monumental entrance, Pyongyang Folk Park's inscription steles, the red slogan fields of Pyongyang boards and Soviet poster lettering. A low stepped buff concrete plinth and chamfered stone shoulders frame a wide oxblood-red enamel tablet with a narrow warm gilt lip. Engrave the title in large heavy condensed squared gold capitals on ONE horizontal line: “DEAR LEADER PARK”. Directly below it engrave a discrete small subtitle, “PARK OF GLORIOUS HAPPINESS AND HARMONIOUS FRIENDSHIP”, wrapping within its own plaque if necessary. Over the tablet use a little round bronze/oxblood medallion and dimensional off-white sandstone bas-relief cut precisely from the shape of the supplied DEFAULT WEOW face, with swept short hair, the unmistakable dark pixel glasses, white forehead, and short dark beard. Small restrained golden wheat sprigs and a few geometric rays behind the medallion, a distinct faceted red five-point star right above it. The rays are discrete angular metal ornament; no circle of light, halo, wings, colored WEOW variant, blood, national flag, human photographic likeness or other icon.

Make the sunlit edges, shaded bevels, stone volumes and shadow look physically rooted. Same hard 768x432 native pixel grid, upscaled with nearest-neighbor only, with the original muted grass, pink sunset street and exaggerated traced reflections. Monument shadow travels up-screen and slightly right like the park lamps. Small highlights are reflections on enamel and metal. Grass stays matte. The final image is the park frame and its single in-world replacement monument, with no labels or border.

</details>

STATUS: DONE

## M17l · Dear Leader Park review fixes

7 Dec 2026 · GPT-6.2 Sol · Codex session `01a25077-1d63-77d0-8ef8-4191610ec51c`

[Three-image comparison](drafts/m17/park-sign-compare-02.jpg) · [Sunset](drafts/m17/park-render-05.png) · [Night](drafts/m17/park-render-04-night.png) · [Editable Blender scene](blender/m17/club-m17-sunset-05.blend)

The [Opus review](reviews/review-m17k-opus.md) called for five changes. The first-frame WEOW relief now has a continuous charcoal glasses band and darker cuts in the swept hair and goatee. The title keeps “DEAR LEADER PARK,” with the legs joined to the bowls on the R glyphs. A single line, “GLORIOUS HAPPINESS · HARMONIOUS FRIENDSHIP,” is cut into a separate cream band at a projected cap height of 6.23 native pixels. The long line is still dense at the fixed framing, especially at night. The pale buff stone has chamfered shoulders, a lit top and shaded returns. A short up-right lawn shadow is driven by the existing Sunset switch. Just to the right of the monument, 136 native pixels are more than 10 luma levels darker than in M17k.

The footprint and projected bounds match M17k. Clearance from the crossing edge is still 18.97 native pixels. I reopened both files and checked the 2,962 non-monument objects for type, transforms, collection links, material names, topology counts and light output. The M17k scene, render and ImageGen draft matched their pre-fix hashes. The sunset PNG retains the approved plate outside the sign-and-shadow region. Both new 1920 × 1080 PNGs passed exact nearest-neighbor enlargement checks from 768 × 432.

Blender 5.2.3 LTS used Cycles CPU, four threads, CPU compositing and 160 samples for both states. The first sunset pass took 58.85 s. The delivered sunset with a taller, heavier subtitle took 51.17 s. The single night render took 57.12 s. In the actual night frame the star reads red against the dark park and the gold title remains visible. Weekly Codex usage was 87% at entry, before every render and at handoff. No timing run or other Blender process was present at the render checks.

[Model changes](blender/m17/park_sign_fixes.py) · [Render script](blender/m17/render_park_sign_fixes.py) · [Comparison script](blender/m17/publish_park_sign_fixes.py)

STATUS: DONE

## M17m · Dear Leader Park second review fixes

7 Dec 2026 · GPT-6.2 Sol · Codex session `01a25077-1d63-77d0-8ef8-4191610ec51c`

[Three-image comparison](drafts/m17/park-sign-compare-03.jpg) · [Sunset](drafts/m17/park-render-06.png) · [Night](drafts/m17/park-render-06-night.png) · [Editable Blender scene](blender/m17/club-m17-sunset-06.blend)

The [Opus re-review](reviews/review-m17l-opus.md) called for four fixes. The default WEOW relief has two solid, two-native-pixel-high lenses joined by a one-pixel bridge. The caption now fits on two centered dark-on-cream lines, “GLORIOUS HAPPINESS” above “HARMONIOUS FRIENDSHIP,” with five-native-pixel capitals and one-pixel letter gaps. The wider line leaves 4.0 and 4.1 native pixels at the band edges. The band rises within the plinth, and all three R glyphs have an open diagonal leg that kicks out past the bowl.

The existing 11 sea-grape and eight sea-oat clumps now sway in both states. At night the same straight mowing pattern uses darker grass tones, and the taxi uses its existing tapered roof-reflection facets. The night render shows the stripe pattern, planting and a short wet streak centered beneath the actual roof lamp. I switched off the roof lens and the road wetness independently in Blender. Both checks extinguished the night streak.

The monument bounds match M17l and the crossing gap still measures 18.97 native pixels. The first changed park geometry or roof return projects at full club row 520.28. The approved club viewport ends at row 486. I checked the club by projection and compared 2,647 objects outside the permitted changes for type, transforms, collection links, material names, topology counts, visibility and light output. M17l's source scene, two renders and the ImageGen draft matched their pre-fix hashes.

Blender 5.2.3 LTS used Cycles CPU, four threads, CPU compositing and 160 samples for both states. Sunset took 51.46 s and night took 54.82 s. Both PNGs passed exact 768 × 432 to 1920 × 1080 nearest-neighbor checks. The sunset PNG retains the M17l plate outside the changed sign region. Weekly usage was 87% at entry and 88% before each render and at handoff.

[Model changes](blender/m17/park_sign_fixes_2.py) · [Render and circuit checks](blender/m17/render_park_sign_fixes_2.py) · [Comparison script](blender/m17/publish_park_sign_fixes_2.py)

STATUS: DONE

## M17n · Dear Leader Park owner inscription and third review fixes

7 Dec 2026 · GPT-6.2 Sol · Codex session `01a25077-1d63-77d0-8ef8-4191610ec51c`

[Three-image comparison](drafts/m17/park-sign-compare-04.jpg) · [Sunset](drafts/m17/park-render-07.png) · [Night](drafts/m17/park-render-07-night.png) · [Editable Blender scene](blender/m17/club-m17-sunset-07.blend)

The stone grew upward and the existing crest moved up with it. The subtitle reads “LONG LIVE THE ETERNAL” / “FRIENDSHIP OF DEAR LEADER” / “AND DEAR VICE LEADER.” It uses five-native-pixel capitals with one-pixel letter gaps and a clean diagonal on every N. The longest line has 3.0 and 2.1 native pixels of side clearance. The gold title has nine-native-pixel capitals and retains the open-leg R from M17m. The horizontal footprint stayed fixed and the crossing gap still measures 18.97 native pixels. [Opus review](reviews/review-m17m-opus.md)

The night taxi mirror starts at the roof lamp's ground projection and tapers straight down. In the rendered frame the amber centerline is continuous from native row 85 through 126, underneath the cab. The night streak follows both the roof lamp and road wetness and disappears when either is switched off. The shorter sunset return remains on its original setup. The changed reflection projects below full club row 561.

The sunset and night plates carry over the M17m pixels outside the affected monument and reflection areas. The first 22 native night rows match M17m exactly in RGB. I compared 2,960 objects outside the monument and taxi optics for type, transforms, collection links, material names, topology counts, visibility and light output. Both 1920 × 1080 PNGs passed exact nearest-neighbor checks from their 768 × 432 plates.

Blender 5.2.3 LTS used four Cycles CPU threads, CPU compositing and 160 samples. Sunset took 52.11 s and night took 54.58 s. Weekly Codex usage was 88% at entry, before both renders and at handoff.

[Model changes](blender/m17/park_sign_fixes_3.py) · [Render and circuit checks](blender/m17/render_park_sign_fixes_3.py) · [Comparison script](blender/m17/publish_park_sign_fixes_3.py)

STATUS: DONE

## M17p · Clear glasses on the WEOW relief

7 Dec 2026 · GPT-6.2 Sol · Codex session `01a25077-1d63-77d0-8ef8-4191610ec51c`

[4× face and WEOW frame comparison](drafts/m17/weow-glasses-check.png) · [Sunset](drafts/m17/park-render-08.png) · [Night](drafts/m17/park-render-08-night.png) · [Editable Blender scene](blender/m17/club-m17-sunset-08.blend)

The leftmost/default 28 × 28 WEOW tile supplied the reference. The glasses mesh now has two light, face-toned lenses, a thin bridge, one-native-pixel charcoal rims and one small dark eye in each lens. The 4× sheet shows the actual sunset render's 28 × 28 face crop and the original frame at the same nearest-neighbor scale. The lens fill beside each eye measures 119–120 luma levels brighter at sunset and 91 levels brighter at night.

I reopened both files and checked 3,018 non-glasses objects. The carved portrait's vertices, faces and material indices matched exactly. The source scene, M17n park renders and WEOW sheet retained their hashes. The delivered RGB changes are confined to the 18 × 7 native-pixel glasses region in both states. Hair, goatee and all pixels outside that region use the approved M17n plate.

Blender 5.2.3 LTS used Cycles CPU, four threads, CPU compositing and 160 samples. Sunset took 51.69 s and night took 54.90 s. Both PNGs passed exact 768 × 432 to 1920 × 1080 nearest-neighbor checks. Weekly usage was 88% at entry, before both renders and at handoff.

[Model changes](blender/m17/weow_glasses.py) · [Render script](blender/m17/render_weow_glasses.py) · [Image delivery and checks](blender/m17/publish_weow_glasses.py)

STATUS: DONE

## M17q · Original WEOW image in the medallion

7 Dec 2026 · GPT-6.2 Sol · Codex session `01a25077-1d63-77d0-8ef8-4191610ec51c`

[8× pixel comparison](drafts/m17/weow-portrait-check.png) · [Sunset](drafts/m17/park-render-09.png) · [Night](drafts/m17/park-render-09-night.png) · [Editable Blender scene](blender/m17/club-m17-sunset-09.blend)

The medallion carries the untouched first 28 × 28 WEOW tile. Blender packs the byte-exact PNG, samples columns 0–27 with Closest interpolation, sends RGB to an unlit emission shader and uses the original alpha for transparency. The old relief and glasses meshes are removed. The medallion was enlarged and shifted upward under the star. The plinth's left edge and ground contact match M17p. I checked the records of 3,014 objects outside the edited medallion and portrait.

The tile occupies the native box (344,174)–(372,202), with exclusive right and bottom edges. Each source pixel is one art pixel. That gives 56 × 56 pixels at the standard 2× stage scale and 70 × 70 in the existing 1.25×-zoomed park still.

Both delivered tiles matched **784/784 RGB pixels** against an independent linear-alpha composite of the original tile over the rendered backing. That includes 390 opaque pixels, 96 partially transparent pixels and 298 transparent pixels. The unlit portrait and backing bypass the park's optical grading. The render script centers samples on native texels, and the publication script carries the empty Blender backing through fully transparent texels to keep metal-edge sampling noise out of the comparison. The 8× sheet shows the actual sunset render beside the original frame composited over the same backing.

Blender 5.2.3 LTS used Cycles CPU at 160 samples, four threads and CPU compositing. The final sunset took 51.76 s and night took 54.60 s. Both PNGs passed exact 768 × 432 to 1920 × 1080 nearest-neighbor checks. Their pixel changes are confined to the medallion area. The M17p files and the original WEOW sheet retained their hashes. Weekly usage was 88% at entry and 89% before the final passes and at handoff.

[Model changes](blender/m17/weow_portrait.py) · [Render script](blender/m17/render_weow_portrait.py) · [Pixel verification](blender/m17/publish_weow_portrait.py)

STATUS: DONE

## M17s · Five stream-ending storyboards

7 Dec 2026 · Codex session `01a250cb-e0fb-71a0-a1f5-0466bb3d0f62`

[Five-sheet overview](drafts/m17/ending-sb-overview.jpg) · [Editable Blender scene](blender/m17/club-m17-ending-sb.blend)

| Draft | Camera path and timing | Blender start frame | Final GPU panels and render time |
|---|---|---:|---|
| [1 · Last light at the waterline](drafts/m17/ending-sb-01.png) | Start on the live beach. At 10 s the nearest parasol passes below the lens and the fire ring opens up. At 20 s a torch frames the sheep. Tilt across the breakers at 27 s and hold on the sun from 32–45 s. | 1 | Panels 3–5, 14.76 s |
| [2 · The high turn](drafts/m17/ending-sb-02.png) | Crane to 37 m by 12 s. At 24 s the lens looks down across the fire ring, sheep and shallows. Lift the horizon into view at 34 s. Complete the 180° turn and hold the wide sky from 39–52 s. | 1441 | Panels 3–5, 15.01 s |
| [3 · One more wade](drafts/m17/ending-sb-03.png) | Find the sheep at 9 s. Travel beside it at 18 s, then rise behind its fleece as it enters the gold reflection at 27 s. Hold above it from 33–42 s. The sheep and its broken foam ring move roughly seven meters offshore. | 2881 | Panels 4–5, 9.99 s |
| [4 · Beyond the break](drafts/m17/ending-sb-04.png) | Pass the fire at shoulder height at 9 s. Thread the waders at 17 s, drop to 42 cm above the surface at 25 s, then coast to a 55 cm-high hold from 31–38 s. | 4321 | Panels 3–5, 14.83 s |
| [5 · Last watch](drafts/m17/ending-sb-05.png) | Approach the deck from the water side at 10 s. The guard lowers its binoculars and raises a flipper at 18 s. Round the back wall at 28 s. The half-orbit ends with the sun beside the dark cabin and pink roofline from 37–48 s. | 5761 | Panels 2 and 5, 9.98 s |

**My pick is Draft 3.** The sheep gives the camera a reason to leave the crowd. Its head remains visible against the gold path at 27 s, so the final rise reads as a goodbye even without an end card.

**Opening and scene.** All five routes use the original M17d orthographic beach camera at the cut. Three survey points verified the native box (96,900)–(864,1332) to within 0.02 native pixel. The opening compositor combines the approved render-04 Blender plate with a fresh, depth-occluded character pass. There are colored markers at all 44 ordinary anchors and two separate raking penguins. At 384 × 216, 81,429 of 82,944 pixels match the approved plate exactly. The other 1,515 pixels contain the storyboard characters. The plate fades into the moving 3D view over the first second. The live page and its changing chatter positions were outside this storyboard check.

**Sea and sky.** The existing shallow shelf and torch returns continue into an offshore mesh reaching five kilometers seaward. A directional shader breaks the sun reflection across short ripples. Low modeled wavelets give the skimming camera foreground depth. A packed, procedurally painted 360° panorama places a low cream sun in orange and peach haze under violet rays and layered rose clouds. The show's offline banner supplied the palette. All reverse views are Blender camera renders.

**Render and verification.** The source was `club-m17-sunset-09.blend`. The storyboard copy runs at 24 fps. Each sheet shows five 384 × 216 keyframes enlarged exactly 2×, with a plan view and a height profile. The opening marker in the plan is drawn at a finite distance to represent its orthographic sightline. I reopened the saved scene and verified the landing camera at all five starts, the camera transform and lens throughout the endpoints of each hold, and both packed images. The five 2456 × 1210 sheets have identical opening panels. The 1210 × 2909 overview puts one sheet on each row.

After the owner's scheduling change, I finished the sheets in order on the RTX 3050 before assembling the overview. Blender 5.2.3 LTS used Cycles OptiX, 12 samples, three maximum bounces and CPU denoising. Thirteen final GPU frames took 64.57 s inside Blender's render call. The other eight distinct frames, including the shared landing, survived the earlier six-sample CPU pass. Weekly usage was 89% at entry and 91% before each serial GPU batch and at handoff. No competing GPU Blender job or timing run appeared in those checks. This delivery verifies the selected keyframes and holds. Continuous playback and a cut from the live page still need production review.

[Camera paths](blender/m17/ending_sb_paths.py) · [Scene build](blender/m17/ending_sb_build.py) · [Sky and water](blender/m17/ending_sb_world.py) · [GPU rendering](blender/m17/ending_sb_render.py) · [Sheet assembly](blender/m17/ending_sb_sheets.py)

STATUS: DONE

## M17t · Stream-ending draft videos

7 Dec 2026 · Codex session `01a250cb-e0fb-71a0-a1f5-0466bb3d0f62`

The five videos use the saved M17s camera and mascot animation. Blender scales the original 24 fps key times and Bezier handles onto a 30 fps timeline. Every move is rendered at 1920 × 1080. The first frame uses the original beach landing camera, the approved live beach plate, all 44 chatter markers and the two raking penguins. The compositor blends from the plate to the moving scene over the first second. Each final hold repeats its rendered endpoint.

RunPod started with zero pods and zero network volumes. Two short RTX A4000 allocations in EUR-IS-1 covered setup and the initial five-route timing study. Both were deleted. A secure L40S in OC-AU-1 supplied the production render with three Blender 5.2.3 workers, Cycles OptiX, four samples and OptiX denoising. Data centers were ranked by live stock class before GPU choice. Fifty-five full-resolution test frames took 88.25 s on the L40S. The pre-production cost projection, including the two earlier allocations, was $3.70 against the owner's $10 cap. The pod has a 32 GB container disk and zero network-volume capacity.

Every frame is checked before encoding for darkness, broad luminance jumps, one-frame reversals and motion through the travel interval. The final hold is checked for stability. FFmpeg encodes H.264 in yuv420p with fast start. FFprobe decodes and counts every output frame on the pod. Each download is verified by SHA-256 before publication. A second local decode checks the opening against the approved plate and samples the original storyboard poses and the views between them. [Cloud controller](blender/m17/ending_video_cloud.py) · [Blender worker](blender/m17/ending_video_worker.py) · [Cloud QA and encoder](blender/m17/ending_video_remote.py) · [Local playback check](blender/m17/ending_video_check.py)

| Delivered in order | Duration | Decoded frames | Sunset hold |
|---|---:|---:|---:|
| [01 · Last light at the waterline](drafts/m17/ending-v01.mp4) | 45 s | 1,350 | 32–45 s |
| [02 · The high turn](drafts/m17/ending-v02.mp4) | 52 s | 1,560 | 39–52 s |
| [03 · One more wade](drafts/m17/ending-v03.mp4) | 42 s | 1,260 | 33–42 s |
| [04 · Beyond the break](drafts/m17/ending-v04.mp4) | 38 s | 1,140 | 31–38 s |
| [05 · Last watch](drafts/m17/ending-v05.mp4) | 48 s | 1,440 | 37–48 s |

All 6,750 frames passed the pre-encode motion, flash and black-frame checks. All five downloads passed the codec, resolution, duration, frame-count and checksum checks. Reviewing the decoded fourth draft caught a brief obstruction the luminance checks missed. At 21 s the camera passed through Wader 6's head. The wader now steps 1.65 m sideways and returns between the 17 s and 25 s storyboard poses. Its mark at each pose and the entire camera path are preserved. I rerendered 211 frames, recovered the surrounding frames from the first encode, then checked and encoded the whole 38-second video again. The corrected pass had zero center-ray hits within 40 cm across all 211 frames. The peak area of abrupt luminance change fell from 21.0% to 2.9%. Each final MP4 was also inspected at the moments between storyboard poses.

### RunPod spend and closure

| Allocation | GPU and data center | GPU rate | Create-to-delete time | Estimated GPU and disk |
|---|---|---:|---:|---:|
| Setup and shutdown-timer check | RTX A4000 · EUR-IS-1 | $0.25/h | 0.009464 h | $0.00241 |
| Initial five-route benchmarks | RTX A4000 · EUR-IS-1 | $0.25/h | 0.086953 h | $0.02215 |
| Production benchmark, five videos and skim repair | L40S · OC-AU-1 | $1.09/h | 1.456326 h | $1.59433 |
| **Total** | | | **1.552743 h** | **$1.61889** |

The estimate includes each 32 GB container disk. The conservative upper estimate is $1.71, including startup, retries, transfer time and deletion. The provider's hourly ledger had posted $0.53219 at handoff and was still incomplete. Two post-deletion inventory checks using `runpodctl` confirmed **zero pods and zero network volumes**. Weekly Codex usage began at 91% and read 93% before the last delivery and after cleanup. [Allocation receipts](drafts/m17/ending-v-work/spend.json) · [Closed inventory](drafts/m17/ending-v-work/closed-inventory.json)

STATUS: DONE

## M17u · Draft 1 turns along the shoreline

7 Dec 2026 · Codex session `01a250cb-e0fb-71a0-a1f5-0466bb3d0f62`

[Final framing](drafts/m17/ending-v01b-endframe.png) · [Offline banner beside the render](drafts/m17/ending-v01b-endframe-vs-banner.jpg) · [Editable scene](blender/m17/club-m17-ending-sb-02.blend)

The original drift reaches the sheep at 20 s. The camera then sweeps around the breaking foam and lowers to 1.47 m over the sand. From 33 to 45 s the low sun and its glitter occupy the left of the frame. The right follows the wet strand around a cove to a limestone point. Ringed, leaning coconut trunks carry the club's folded fronds with split leaflets. Low dunes, sea-oat sprays, sand ripples and broken foam crescents follow the shoreline. The sun's reverse-view azimuth and the water reflection turn together after the sheep beat. The final image uses the banner's framing without its lettering.

The local RTX 3050 rendered the final framing at the club's native 960 × 540 grid in six-sample Cycles OptiX. The delivered still is an exact 2× nearest-neighbor enlargement. The comparison places the show's original banner on the left. Both files were delivered before provisioning RunPod. [Scene build](blender/m17/ending_banner_build.py)

[Draft 1b video](drafts/m17/ending-v01b.mp4) · [Sequence QA](drafts/m17/ending-v01b-work/alongshore-qa.json)

The downloaded H.264 contains 1,350 frames at 1920 × 1080 and 30 fps, exactly 45 s. The first 601 decoded frames, including the sheep at 20.000 s, have the same SHA-256 as the original video opening. Three Blender workers rendered the next 390 native frames through the first frame of the hold in 258.59 s. FFmpeg enlarged those frames with nearest-neighbor scaling and joined the new ending to the original opening. All 33 moving seconds registered motion. The complete sequence passed black-frame, large luminance-jump and reversal checks before encoding. The 12-second hold had zero pre-encode frame difference. A separate local decode verified the opening hash and the held image against the still. The original five video files retained their delivery hashes.

| RunPod allocation | GPU rate | Create to delete | Estimated GPU and disk |
|---|---:|---:|---:|
| RTX PRO 6000 Blackwell Server Edition MIG 1g.24gb · EUR-IS-2, 32 GB container disk | $0.69/h | 0.124608 h | $0.08657 |
| M17t carried forward | | 1.552743 h | $1.61889 |
| **Combined against the $10 cap** | | **1.677351 h** | **$1.70546** |

The combined conservative upper estimate is $1.82. The provider had not posted this allocation's billing bucket at handoff. After deletion, `runpodctl` confirmed zero pods and zero network volumes. Weekly Codex usage began at 93% and was 94% before the RunPod batch, at delivery and after cleanup. [Allocation receipt](drafts/m17/ending-v01b-work/spend.json) · [Closed inventory](drafts/m17/ending-v01b-work/closed-inventory.json)

STATUS: DONE


## M17v

7 Dec 2026. [Draft 1c](drafts/m17/ending-v01c.mp4) runs 34 seconds at 1920 × 1080, 30 fps. From the live landing the camera descends toward the striped parasols and turns left along the beach. The palms and headland enter first, followed by the sun at the left edge around 16 s. The camera settles at 22 s and holds the 1b banner framing for 12 s. The sheep remains incidental to the wide opening. The tower deck is empty in both the landing plate and the moving scene.

[Blender scene](blender/m17/club-m17-ending-1c.blend) · [Decoded frames at two-second intervals](drafts/m17/ending-v01c-work/camera-review.jpg) · [Opening tower detail, 1b and 1c](drafts/m17/ending-v01c-work/deck-review.png)

The camera turns monotonically left to the 1b endpoint. Its final transform and lens match the source scene. RunPod rendered 661 native 960 × 540 frames in Cycles OptiX, including the first frame of the hold. The encode uses nearest-neighbor enlargement and contains 1,020 H.264 frames. Motion registered in all 22 moving seconds. Pre-encode checks found zero black frames, large jumps or reversals, and identical hold frames. The decoded hold matched 1b to a mean absolute RGB difference of 0.80 on a 0–255 scale at 480 × 270. Visual review confirmed shoreline throughout the sunset reveal. [Sequence checks](drafts/m17/ending-v01c-work/direct-qa.json) · [Decoded comparison](drafts/m17/ending-v01c-work/decoded-qa.json)

RunPod reported one RTX PRO 6000 Blackwell MIG allocation at $0.69/h for 0.162566 h from create to deletion. Estimated M17v GPU and disk spend was $0.11294, bringing M17t–M17v to $1.81840 against the shared $10 cap. The combined conservative upper estimate is $1.95. The provider had not posted this allocation's billing bucket at handoff. Final inventory confirmed zero pods and zero network volumes. Weekly Codex usage read 94% before the scene build and 0% on the newly reported weekly window before provisioning and after cleanup. [Allocation receipt](drafts/m17/ending-v01c-work/spend.json) · [Closed inventory](drafts/m17/ending-v01c-work/closed-inventory.json)

STATUS: DONE


## M17w

7 Dec 2026. [Draft 1d](drafts/m17/ending-v01d.mp4) takes 21 seconds to turn right from the live beach landing, pass out over the water and reach the 1b banner. The camera holds for 7 seconds, making a 28-second film. The sheep, its foam ring and the lifeguard were removed from the scene. The opening plate blends in clean water and the empty tower deck. [Opening comparison](drafts/m17/ending-v01d-work/opening-detail.png) ? [Decoded sequence](drafts/m17/ending-v01d-work/decoded-camera-review.jpg)

The [Blender scene](blender/m17/club-m17-ending-1d.blend) contains exactly one camera, `M17w | Offshore right turn`. Its new action, `M17w | Offshore travel distance`, has one F-curve with six timing keys and two framing references. New drivers use a single distance value to move the camera along a descending circular arc and turn it 267.674? clockwise. The lens opens continuously from the live orthographic view to the 1b perspective. The worker asserts the camera and action names, one scene camera and zero camera-switch markers. The camera build and render worker do not import ROUTES. [Camera and action inspection](drafts/m17/ending-v01d-work/camera-proof.json) ? [Camera build](blender/m17/ending_offshore_build.py)

The first 3 seconds ease in, seconds 3?18 cruise, and seconds 18?21 ease out. Measurements from Blender's evaluated render camera on all 840 frames show 1.77696?1.77721 m/s and 14.8696?14.8717?/s through the cruise. The largest adjacent-frame cruise changes were 0.00023 m/s and 0.00164?/s. Both rates rose monotonically through the entrance, fell monotonically into the hold and remained zero on the hold. [Per-frame measurements](drafts/m17/ending-v01d-camera.csv) ? [Motion plot](drafts/m17/ending-v01d-camera.png)

The arc bows 6 m toward open water. For clearance at the wide opening, the terminal scenery was also drawn back from world X = ?19 m to ?23.68 m. The final camera sits at X = ?28 m and looks west into the original banner geometry. A separate 960 ? 540 object-ID mask rasterized 111 polygons from the terminal sand cells, all three swash ends and a vertical curtain down through the water. It used the evaluated camera, including the changing projection, and ignored scene occlusion so even a hidden intersection would count. Every one of 840 frames contained zero seam pixels. A control view aimed into the same geometry returned 63,023 pixels. The eastern beach survey was extended and its wading shelf blended into deep water after the first GPU preview exposed a second edge. [Mask totals](drafts/m17/ending-v01d-work/seam-qa.json) ? [Per-frame mask counts](drafts/m17/ending-v01d-work/seam-frames.csv)

RunPod rendered six-sample Cycles OptiX at 960 ? 540. FFmpeg enlarged it with nearest-neighbor sampling and encoded 840 H.264 frames at 1920 ? 1080 and 30 fps. All 21 moving seconds registered motion. The flash, reversal and black-frame checks passed. The source hold was static. After feathering the opening repair, RunPod rendered the first 250 frames again and copied the remaining 590 frames from the verified encode. Their decoded SHA-256 matched. The downloaded final hold differed from 1b by 0.77 mean absolute RGB levels out of 255 at 480 ? 270. [Render and splice checks](drafts/m17/ending-v01d-work/offshore-qa.json) ? [Downloaded video checks](drafts/m17/ending-v01d-work/decoded-qa.json)

Estimated M17w GPU and disk spend was **$0.22764** across four allocations, including the stopped visual pass and a setup retry. The combined M17t?M17w estimate is **$2.04605 of $10**, with a conservative upper estimate of **$2.25**. The latest billing bucket had not posted at handoff. RunPod confirmed **0 pods and 0 network volumes** after deletion. The local GPU was reserved for M17r throughout. Weekly Codex usage read 4% after cleanup. [Allocation receipts](drafts/m17/ending-v01d-work/spend.json) ? [Closed inventory](drafts/m17/ending-v01d-work/closed-inventory.json)

STATUS: DONE

## M17x ? Production beach pack for the live scroll

7 Dec 2026 ? GPT-6.2 Astra ? Codex session `01a24e72-97c0-7550-a625-8fc0cb021000`

[Pack manifest](packs/beach-a/manifest.json) ? [Walk geometry and occluders](packs/beach-a/scene.json) ? [Checksums](packs/beach-a/checksums.json) ? [Night proof](drafts/m17/pack-beach-a-night.png) ? [Sunset proof](drafts/m17/pack-beach-a-sunset.png)

### Art and page handoff

The editable source is the retained M17r merged scene, `blender/m17/club-m17-flight.blend`. The two park states, the sunset club, the sheep, and all animated and occluding geometry use a single registered orthographic survey camera. The M15 LED dance floor, mirror ball, bouncer, rope, vendor, limbo set and glassware are present in the sunset club. Its practical lighting is baked into the sunset base. The pink club sign, LED floor and bar still read at scroll scale, so I added no independent sunset-club lights.

Native images use 960 ? 1344 coordinates at 2? stage scale. The full proofs are 1920 ? 2688 nearest-neighbor PNGs. The park begins at stage y 1080 and the sunset-only beach starts at y 1800. To carry the approved beach lighting across the full width, I registered a guard-free M17g grade to the merged geometry and blended it through the sand at native y 880?900. Within the approved landing crop I preserved render-04 and used the matched guard-present/guard-absent GPU captures to replace the old guard. The sheep remains in the wading shelf. Both park states retain all 784 approved composite pixels of the default WEOW at native (440,651). Its unlit tile is excluded from the lamp energy masks.

**Page stacking.** Build a night surface from the existing pack-i club and the night park. Build a sunset surface from `club-sunset`, `park-sunset` and `beach-sunset`. Use the common sunset beach at the lower end of both surfaces. Within each state, draw the base, the source-over motion patches, then the plus-lighter light circuits. Choose frame `floor(seconds * 12) % 48` for all phase-locked sheets. The base already carries the first pose. Redraw it behind each moving patch to restore vacated pixels. Interpolate the two assembled surfaces, then draw live walkers and their page UI once. Use each occluder?s `base_y` for sorting. For an animated or dimmed piece, use its current silhouette alpha to sample the already-composited room color. `rest_file` and `rest_rect` give the still fallback. The lower beach in the full night proof shows the shared sunset art. Finish the live fade by the time the viewport bottom reaches stage y 1800 so the night-to-sunset boundary stays outside the visible scroll.

**Lighting and animation.** Each of the five torches, three umbrella festoons, the bonfire and the tower neon has its own measured additive source and water return. Changing a circuit controls both. The five individual flames and bonfire have synchronized animated emitter and reflection energy. The four visible Beach Walk lamps have separate circuits in both park states. The monument star has a night circuit with a localized red return on its own metal and stone. The sunset beach includes moving surf and foam, wading sheep, fluttering fabric, flames and fire. The two park states share the wind clock. Dedicated Cycles object-index silhouettes preserve the holes between the railings, net threads, foliage and tower legs.

**Walking.** The 13-point crossing route follows the club?s street-side exit, Ocean Drive stripes, park path and timber ladder onto the sand. The route and all 44 approved feet passed the walk/avoid mask check. Each spot carries a facing and an activity. There are four court spots, four frisbee, eight towels, eight bonfire, eight wading and 12 open sand. Two separate raking positions are reserved for named jannies. The page also has 96 overflow positions. DGG and Kick use the same coordinates. The empty tower deck has a bottom-center lifeguard anchor at stage (1127.63, 2006.78), elevation 1.788 m, scale 0.58, facing the sea. The page supplies its random emote and binoculars.

### Production and verification

The manifest has 149 registered assets across four bases, 92 depth cutouts, 19 light circuits and 34 motion sheets. Thirty cutouts and six light circuits carry synchronized animation, bringing the total to 70 animated assets. The 34 motion sheets cover ten night palms, ten sunset palms, five torch flames, the bonfire, three parasols, one wading sheep and four adjoining surf strips.

Two local Blender 5.2.3 Cycles workers shared the RTX 3050. The native color passes used 160 samples, the index passes used one sample, and the complete half-scale motion previews used four samples before the production motion run. At 12 fps the 48 cells cover four seconds. Both independently captured preview endpoints matched frame zero exactly. The 98 production color captures took 33.3 summed worker-minutes, the 98 corresponding index captures 9.2, and the 49 original-beach color captures 5.4. The 19 switched-light captures took 11.5 summed worker-minutes. From the first survey color render through the last beach color capture, 59.1 minutes elapsed locally. Worker times overlap. One missing Blender temporary tile interrupted the night worker. It resumed from the completed PNGs in a job-local temporary directory and finished all remaining frames.

Final review caught a dashed outline on moving umbrella fabric in the transferred color grade. The production beach motion now uses the approved M17g optical setup on moving pixels. Across five sampled poses, the mean per-channel difference on changed canopy silhouettes was 0.05?0.42 RGB levels against that independent lighting pass. The 48-step composite audit includes the loop wrap. Its largest full-frame mean step was 0.140 RGB levels at night and 0.137 at sunset.

The verifier opened every manifest entry, checked all 3,439 cells, and rehashed all 181 payload files with zero failures. The four registered bases plus their active layers reproduce both canonical rest composites exactly. The upper 1,080 rows of the night proof match the pack-i rest composition, enlarged 2? with nearest-neighbor sampling. Each comparison below uses the matching 768 ? 432 native crop. Differences are mean absolute RGB channel levels on a 0?255 scale.

| Approved view | Mean difference | 95th percentile | Identical pixels out of 331,776 |
| --- | ---: | ---: | ---: |
| Club sunset render-03 | 6.941 | 42 | 73,100 |
| Park render-09, sunset | 1.459 | 5 | 143,311 |
| Park render-09, night | 2.473 | 6 | 190,216 |
| Beach render-04 | 0.111 | 0 | 331,073 |

The club comparison includes the M15 props and LED floor added after the approved club still. The park comparison spans the club and beach joins as well as the park proper. On the beach, all 703 changed native pixels are confined to the removed guard and its shading.

**Handoff.** The bases and walk data shipped under `STAGE1-READY`, followed by the depth cutouts. `STAGE2-READY` covers the fully decomposed assets. `DONE` identifies the audited release. Claude owns page wiring and promotion to the two hosted clubs. RunPod spend was **$0.00 of $8.00**, with zero M17x pods and zero M17x volumes created or left behind. Weekly Codex usage was 1% at entry and 7% at final verification.

STATUS: DONE


## M17y — Final stream ending

7 Dec 2026. [Final video](packs/ending-a/ending.mp4) · [Page anchors](packs/ending-a/anchors.json) · [720p share copy](drafts/m17/share/ending-final-720p.mp4)

The final plays for 25 seconds at 30 fps. From the live landing it turns right along the strand and past a low coastal key, then settles into the banner view at 18 seconds. The final 7 seconds hold the sea and sun on the left and the beach, palms, dunes and headland on the right. The decoded video contains **1.50 seconds of only sea and clouds** (frames 371–415, zero-based). The conservative geometry test, which waits for the sun’s center to enter, measured 1.67 seconds. [Decoded reveal check](drafts/m17/ending-final-work/decoded-water-qa.json)

**Fresh camera.** The [editable production scene](blender/m17/club-m17-ending-final.blend) starts from the M17x merged flight scene. Its sole camera is `M17y | final seaward turn`, with new action `M17y | uniform rightward travel`. The two framing references, six new timing keys and descending track reproduce the 1d concept. The approved western cove and sky are static scenery. M17y adds an eastern coastal hammock and a low, planted barrier key that keep land in view longer. The camera eases in for 3 seconds, cruises from 3 to 15 seconds at 2.192 m/s and 17.845°/s, and eases out through 18 seconds. The lens reaches full perspective exactly at 3.0 seconds. Per-frame tracking of stationary props and distant bearings measured median on-screen displacement of 14.44–17.86 stage pixels/frame during the cruise, with a largest adjacent change of 0.87 pixel/frame. The 768 × 432 terminal-coast ID mask was empty on every one of 750 frames. Its positive control registered 33,118 pixels. [Camera and screen-space CSV](drafts/m17/ending-final-camera.csv) · [Motion plot](drafts/m17/ending-final-camera.png) · [Seam check](drafts/m17/ending-final-work/seam-qa.json)

**Opening and pixel finish.** M17x’s completed notes and manifest confirm the M17r merged geometry, with the accepted M17g render-04 pixels inside the landing and a directly rendered empty tower deck. The final uses the production geometry, the M17g beach pigments, and its own clean GPU render from the registered M17g landing camera. Both the sheep and its wake were removed before rendering. The first second carries the clean render’s color registration into the moving view. The footage contains no crowd pins or lifeguard. Each displayed frame comes from a 768 × 432 image, enlarged 2.5× with nearest-neighbor sampling. RunPod rendered the moving scene in Cycles OptiX at 24 samples and the registered native opening at 160 samples.

The directly rendered clean first frame differed from the finalized illuminated beach-a rest landing by **0.40 mean absolute RGB levels out of 255** at native resolution, including the removed sheep. At 1920 × 1080 the decoded first frame measured **3.14** against the nearest-enlarged lit rest, **3.68** against the page’s phase-zero flicker with the sheep layers disabled, and **7.27** against the literal sunset base PNG crop on its own. Stage 2 stores much of the illumination in additive layers. The held frame measured 2.98 RGB levels from the approved 1b reference at 480 × 270. [Downloaded-video comparisons](drafts/m17/ending-final-work/decoded-qa.json)

**Page handoff.** The finalized pack’s rest base still includes the sheep. Disabling the sheep animation and depth layers leaves its rest silhouette visible. To complete the live fade, Claude can crossfade the landing art to the paused first video frame beneath the existing chat overlay, then start playback. The directly rendered [clean landing PNG](drafts/m17/ending-final-work/master-crop.png) is also available for that handoff. Release wiring and promotion to both hosted clubs belong to Claude.

**Anchors.** There are 750 frame records with the same 143 keys in each: 44 named beach positions, 96 overflow positions, 2 jannies and the lifeguard. Feet are in 1920 × 1080 video pixels. Scale is 1.0 at the opening. The projection uses the same camera as the render, including its changing lens, and ray-tests the beach scenery for occlusion. Opening positions matched the pack’s registered stage coordinates within 0.009 pixel. In the opening, 116 feet were visible; all original positions are offscreen by the final hold. [Six decoded frames with projected feet](drafts/m17/ending-final-anchors-check.jpg)

**Encode and cost.** Both H.264 MP4s decoded locally through all 750 frames and have faststart metadata. The 1080p file is 19,601,287 bytes and the 720p copy is 10,096,328 bytes. Motion registered in all 18 moving seconds. Black-frame, flash and reversal checks passed; the pre-encode hold had zero frame difference. Estimated M17y GPU and disk spend was **$0.23723 of $7.00**, including the initial RTX 4090 preview and RTX PRO 6000 MIG production allocation. The conservative upper estimate is $0.27. Provider billing for the final allocation had not posted at handoff. After deletion, the provider listed **0 pods and 0 network volumes**. Weekly usage was 8% after cleanup. [Render QA](drafts/m17/ending-final-work/final-qa.json) · [Spend](drafts/m17/ending-final-work/spend.json) · [Closed inventory](drafts/m17/ending-final-work/closed-inventory.json)

STATUS: DONE

## M17z research

7 Dec 2026. A dolly changes where the observer stands. The aim control changes what the observer watches. Blender's crane and dolly rigs separate these jobs, and Schneider's example puts the position constraint ahead of the aim constraint. I will retain independent position, tilt, yaw and roll channels. Each camera will carry its own baked orientation so the western cove framing and the long clockwise turn are explicit. [Blender camera rigs](https://docs.blender.org/manual/en/3.0/addons/camera/camera_rigs.html) · [Schneider's rig and constraint order](https://github.com/philipischneider/create-tracked-cameras)

A Bézier parameter advances uneven distances along a bend. A sampled distance table lets an animator assign the timing separately. The same principle can be applied to projected image travel, where a meter near the viewer covers many more pixels than a meter at the horizon. For these five shots the timing target is a single rise and a longer fall in stage pixels per frame. Per-frame travel and yaw checks still run separately. [Kamermans, A Primer on Bézier Curves](https://pomax.github.io/bezierinfo/#tracing) · [Artist's worked example of keying evaluation time](https://blender.stackexchange.com/questions/21041/change-start-time-of-camera-following-a-path/21046)

Auto Clamped handles limit overshoot at extrema. Automatic handles can overshoot, and vector handles can put a corner in the velocity at a sparse key. Continuous Acceleration is useful for sparse hand-authored keys. Here the smooth functions are sampled at the actual 30 fps delivery cadence. Linear interpolation between dense samples preserves the measured poses. A fixed aim target would also tie the pan to the path geometry. Damped Track follows the shortest swing and Track To uses an up axis. Neither supplies the intended long clockwise aim history or the desired bank by itself. [Blender F-curve properties](https://docs.blender.org/manual/en/4.5/editors/graph_editor/fcurves/properties.html) · [Damped Track](https://docs.blender.org/manual/en/latest/animation/constraints/tracking/damped_track.html) · [Track To](https://docs.blender.org/manual/en/latest/animation/constraints/tracking/track_to.html)

DJI exposes speed, acceleration and deadband separately for gimbal following. That suggests letting an operator start aiming into a turn before the body catches up, or delaying the head on a crane. Blender's Noise modifier adds variation of adjustable scale and strength. Random shake would move the horizon during the settle. The waterline shot instead gets one bounded wave that tapers away. Cycles specifies shutter duration in frame intervals. A half-frame shutter at 30 fps integrates 1/60 s and softens a pan, but also blends the pixel silhouettes. These drafts retain the beach's crisp shutter treatment and measure motion directly. [DJI SmoothTrack](https://developer.dji.com/doc/mobile-sdk-tutorial/en/Mobile-SDK/basic-introduction/basic-concepts/gimbal.html) · [Blender Noise modifier](https://docs.blender.org/manual/en/5.1/editors/graph_editor/fcurves/modifiers.html) · [Cycles shutter](https://docs.blender.org/manual/en/latest/render/cycles/render_settings/motion_blur.html)

| Draft | Application to the shot |
| --- | --- |
| 1 · Cove Orbit | Bank into the cove arc, then unwind the horizon as the height settles. Keep independent aim and bank as in the gimbal rig. |
| 2 · Surf Crane | Lower the camera and tilt up early, then carry it sideways along the surf. Time the aim separately from the crane's travel. |
| 3 · Headland Reveal | Back away and rise while the orthographic entrance becomes perspective. Use projected travel to time the lens and pull-out together. |
| 4 · Waterline Glide | Bend the low track along the shore. Taper the small pitch and roll wave at both ends so the final horizon stays still. |
| 5 · Trailing Drift | Lead the turn with the head, let the body follow, then allow the remaining translation to die away across the last seconds. |

### M17z sheep-free beach handoff

The production beach re-render hid 58 objects, including the four broken foam rings. The rebuilt sunset base and third surf sheet both measure 0.000 mean absolute difference outside native scroll rectangle (658,1170)–(716,1230). A fresh surf-only coverage pass and a clean color pass restore the swash through all 48 phases. No additive light overlaps a changed sheep pixel. The new manifest and scene omit the sheep loop and holdout. Three PNGs were dropped: the wading loop and its static and animated depth assets. The other 174 payloads match beach-a byte for byte. All 178 staged payload hashes passed. The phase-zero page composition at 768 × 432 is the registered entrance master. [Pack handoff](packs/beach-b/STAGE-READY) · [Verification](drafts/m17/ending-v6-work/pack-check.json)

## M17z

Five independent cameras turn clockwise 267.674° from the sheep-free beach to the western cove. Each has a fresh Blender action with object and optics slots. Removing the prior camera and 384 offshore-key objects cleared the sand, rocks, foam and plants. Each route retains the connected eastern beach strip for its outgoing view. The shore at the end is the approved western cove. In frame one the corner label is transparent so it does not interrupt the page crossfade.

| Draft | Travel / yaw plateau, s | Travel / yaw peak at, s | Heading sweep | Frames at ≥1.5× parallax | Max raw / smoothed change, px/frame | Ease-out / ease-in | Last second, total stage px |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 · Cove Orbit | 1.43 / 1.47 | 10.82 / 5.72 | 295° | 55.2% | 0.299 / 0.273 | 2.82× | 0.250 |
| 2 · Surf Crane | 1.43 / 0.93 | 1.82 / 5.62 | 296° | 87.1% | 0.335 / 0.315 | 2.82× | 0.285 |
| 3 · Headland Reveal | 1.37 / 1.37 | 13.65 / 8.55 | 233° | 50.0% | 0.209 / 0.190 | 1.78× | 0.285 |
| 4 · Waterline Glide | 1.13 / 0.63 | 9.15 / 6.95 | 484° | 67.0% | 0.261 / 0.239 | 2.18× | 0.291 |
| 5 · Trailing Drift | 1.43 / 1.50 | 12.02 / 7.12 | 319° | 50.5% | 0.192 / 0.181 | 2.09× | 0.228 |

The speed audit reprojects a 13 × 11 grid onto a stationary ground/water plane, with distant bearings capped at 1,200 m. The parallax comparison uses the lower and upper two rows. These numbers characterize projected camera motion. The rendered-video checks below use actual image differences. A centered Gaussian with σ = 4 frames measures bumps. All five smoothed curves have one rise and one fall. The flat-rate test slides a ±3% window over every moving frame. A separate Blender evaluation of all 3,750 poses found less than 0.000008 m of positional error, zero yaw overshoot, and an identical camera matrix through each hold. The speed, aim, acceleration and projected-motion traces are in the individual CSVs and plots. [Baked camera check](drafts/m17/ending-v6-work/baked-camera-check.json)

The crane's peak yaw trails the peak travel by 3.8 s. The drift's peak yaw leads peak travel by 4.9 s. The pull-out gives the lens its own rising and retreating arc. The waterline shot tapers its 0.30° pitch and 0.23° roll oscillations, and the orbit unwinds its bank heading into the sun. The first shot's measured peak yaw is 35.6°/s, above the suggested 24°/s. The longer brake and screen-speed checks govern the final timing.

On the third route the sun enters over open water, followed by the western point on the right. The crane gives the longest clear look back along the connected eastern beach. The orbit and pull-out leave the original beach while the lens still points down, so their early frames emphasize the changing angle of the surf.

### Delivery and cost, 8 Dec 2026

All five drafts and their 720p copies were delivered in order. Each has 750 frames at 30 fps. The first 661 native frames use 768 × 432 Cycles OptiX at 24 samples; the remaining frames hold the final native image. The 1080p encodes use 2.5× nearest-neighbor enlargement and faststart. Every downloaded SHA-256 matched the encode receipt. All ten decoded videos passed the moving-image, black-frame, flash and reversal checks. Native holds have zero pixel difference. Against the sheep-free page landing, decoded 1080p frame-one RGB MAE ranges from 2.71 to 2.73 on the 0–255 scale. Draft 3 has the largest decoded hold color difference (0.780); phase-correlation displacement is under 0.006 stage pixel across every hold. Each draft has its own CSV and plot next to the 1080p file.

| Draft | Video | Share | Camera measurements |
| --- | --- | --- | --- |
| Cove Orbit | [1080p](drafts/m17/ending-v61.mp4) | [720p](drafts/m17/share/ending-v61-720p.mp4) | [CSV](drafts/m17/ending-v61-camera.csv) · [Plot](drafts/m17/ending-v61-camera.png) |
| Surf Crane | [1080p](drafts/m17/ending-v62.mp4) | [720p](drafts/m17/share/ending-v62-720p.mp4) | [CSV](drafts/m17/ending-v62-camera.csv) · [Plot](drafts/m17/ending-v62-camera.png) |
| Headland Reveal | [1080p](drafts/m17/ending-v63.mp4) | [720p](drafts/m17/share/ending-v63-720p.mp4) | [CSV](drafts/m17/ending-v63-camera.csv) · [Plot](drafts/m17/ending-v63-camera.png) |
| Waterline Glide | [1080p](drafts/m17/ending-v64.mp4) | [720p](drafts/m17/share/ending-v64-720p.mp4) | [CSV](drafts/m17/ending-v64-camera.csv) · [Plot](drafts/m17/ending-v64-camera.png) |
| Trailing Drift | [1080p](drafts/m17/ending-v65.mp4) | [720p](drafts/m17/share/ending-v65-720p.mp4) | [CSV](drafts/m17/ending-v65-camera.csv) · [Plot](drafts/m17/ending-v65-camera.png) |

One RTX PRO 6000 Blackwell 24 GB MIG ran for 56 min 53 s at $0.69/hour. Estimated job cost including disk is $0.659, with a conservative ceiling of $0.70 against the $5 cap. RunPod had not posted an invoice line at teardown. The closing account inventory confirmed zero pods and zero network volumes. Weekly Codex usage was 10%. Session 01a250cb-e0fb-71a0-a1f5-0466bb3d0f62. [Spend receipt](drafts/m17/ending-v6-work/spend.json) · [Closing inventory](drafts/m17/ending-v6-work/closed-inventory.json)

## M17z3 — Surf Crane 2b, 8 Dec 2026

The camera, projection and action were rebuilt from an empty camera rig. The crane drifts west as it lowers, looks across the tower to the club, curves along the wet strand, and turns right to the sunset. The ending uses v62's two measured speed curves as reference. Its positions, rotations and lens animation were authored independently. The landing plate is the sheep-free beach-b page at phase zero. The beach has no sheep or chatter pins, the tower deck is empty, and the offshore island is gone. The tower still carries the fixed sheep emblem from the live beach.

The native 1280 × 720 draft uses headless, one-sample EEVEE on a RunPod A40. Scene colors, the sunset panorama and a compact water reflection keep the geographic landmarks visible at this quality. The small corner DRAFT label fades in after the opening hold. The share file uses the same native encode. [Draft video](drafts/m17/ending-v62b.mp4) · [720p share copy](drafts/m17/share/ending-v62b-720p.mp4)

### Camera and scenery

The first nine seconds peak at 3.74 m/s of travel, 0.89 m/s of descent and 2.92°/s of tilt. V62 peaked near 7.4 m/s, 3 m/s and 7.2°/s respectively. The new camera is 2.71 m above the stage at 9 s. It reaches 2.16 m at 10 s. Traveling along the strand gives the receding torch line, wet sand and foam time to cross the lower frame.

The maximum yaw is 24.65°/s at 16.17 s. Travel peaks at 14.43 m/s at 18.93 s. Physical travel varies most from 16 to 20 s to keep the shore in frame. Its largest single-frame speed change is 2.94 m/s at 17.43 s. The turn rate and the projected screen speed each have one rise and one fall. The largest frame-to-frame change in projected motion is 0.396 raw and 0.388 smoothed stage px/frame. Travel and yaw have maximum ±3% plateaus of 1.50 s and 0.93 s. Their peaks are 2.77 s apart. Foreground motion is at least 1.5× horizon motion on 82.5% of moving frames. The direction of travel sweeps 380° while the camera faces progressively right through 267.67°. Ease-out lasts 1.506× the ease-in. The last moving second covers 0.271 stage pixel with zero yaw overshoot.

The optical measurements reproject the same 13 × 11 grid and use the same four-frame Gaussian smoothing as the v62 comparison. An independent Blender evaluation checked the actual EEVEE projection, its orthographic-to-perspective transition and both hold matrices at every frame. The worst projected grid error was 0.49 stage pixel, with a 99th percentile of 0.011 pixel. Both hold matrices were constant. [Per-frame CSV](drafts/m17/ending-v62b-camera.csv) · [Motion plot](drafts/m17/ending-v62b-camera.png) · [Evaluated camera](drafts/m17/ending-v62b-work/evaluated-camera.json)

The park now has mottled turf, a shell promenade with a limestone curb, sea grapes and palms. Inland planting breaks up the straight backdrop edge. The draft uses broad sand variation in place of the dotted rake texture, shorter water highlights, and a single subdued swash following the cove. Removing the isolated wind cards and rebuilding the water as shorter polygons along the strand cleared the triangular patch and prevented water from drawing over the sand. The fourth torch was moved 2.8 m along the strand for lens clearance. Frames 543-545 in the first full render crossed the bonfire flames. Moving the hearth, seats and fire together by 4.0 m inland and 1.4 m west removed the intersection. In the corrected render the reversal area across those frames is 0.11%. Every low-perspective camera position clears the nearest scene surface by at least 0.61 m. [Clearance check](drafts/m17/ending-v62b-work/clearance.json)

### Timeline and verification

| Time | Picture and motion |
| --- | --- |
| 0.00-1.00 s | Hold on the registered beach-b landing. |
| 1.00-9.00 s | Lower and tilt up while drifting west. The lens travels from 2% to 98% perspective over 2.37-7.97 s. |
| 5.57-11.17 s | The club, park and palms read behind the beach. The interval from 5.57 to 10.93 s gives 5.37 s with the club visible, yaw at most 10 deg/s, and optical motion under 25 stage px/frame. |
| 11.17-19.40 s | The low camera curves along the strand, passing torches as the right turn builds and begins to slow. |
| 19.40-21.23 s | The longest interval with only sea and sky lasts 1.83 s. V62's comparable gap was about 6 s. |
| 21.23-30.37 s | The sun enters from the right, the western cove comes around, and the camera settles with the sun to the left and the beach, dunes and palms to the right. |
| 30.37-34.87 s | The camera holds the banner composition for 4.50 s. |

Sun entry was identified in the decoded video by tracking the bright disc at its projected sky position. At entry, yaw is 13.86 deg/s against 13.93 in v62 at 12.90 s. Projected screen speed is 24.49 against 23.72 stage px/frame. Across the next 8.1 seconds, the relative RMS differences are 1.7% for yaw and 2.3% for screen speed. [Camera and visibility measurements](drafts/m17/ending-v62b-work/audit.json)

The material-ID pass counted zero unfinished park pixels across 1,046 frames. The finished turf reached 73,786 visible pixels in one 720p frame. The opening and ending holds repeat the corresponding static ID frame. For visibility timing the club or shoreline must cover at least 922 pixels, 0.1% of the frame. The accepted encode has 29 active one-second intervals, zero black frames, zero flash or reversal flags and a maximum decoded hold difference of 0.219 grayscale levels. Both local H.264 copies have matching SHA-256 and front-loaded MP4 indexes. The first decoded frame differs from the independently reconstructed beach-b start by 2.58/255 mean absolute RGB error. [Material mask by frame](drafts/m17/ending-v62b-work/v62b-mask.csv) · [Encode checks](drafts/m17/ending-v62b-work/v62b-qa.json) · [Local delivery check](drafts/m17/ending-v62b-work/delivery.json)

RunPod ran 3 short A40 allocations, each at $0.59/hour, including the preview setup and the rejected bonfire pass. Local GPU checks on an idle card were used for spot frames. The delivered render ran headless on RunPod. Estimated total including disk is $0.160, with a conservative ceiling of $0.21 against the $3 allocation. With the previous M17z ceiling of $0.70, the combined ceiling is $0.91 of $5. Final inventory confirmed zero pods and zero network volumes. Weekly Codex usage was 14%. Session 01a250cb-e0fb-71a0-a1f5-0466bb3d0f62. [Spend ledger](drafts/m17/ending-v62b-work/spend.json) · [Closing inventory](drafts/m17/ending-v62b-work/closed-inventory.json)

## M17z4 (Fable) · Ending draft 2c, 8 Dec 2026

Claude Fable 5.2 (high), brief `briefs/FABLE-M17z4-ending-camera.md`. One new camera move for the stream ending, built from scratch after the owner rejected 2b ("the camera movements are now fucked").

[Draft video](drafts/m17/ending-v62c.mp4) · [720p share copy](drafts/m17/share/ending-v62c-720p.mp4) (same file) · [Per-frame CSV](drafts/m17/ending-v62c-camera.csv) · [Plot with plan view](drafts/m17/ending-v62c-camera.png) · [100 ms contact sheets](drafts/m17/ending-v62c-analysis/) · [Checks](drafts/m17/ending-v62c-analysis/checks.json) · [Scene](blender/m17/club-m17-ending-v62c-draft.blend)

37.0 s, 1110 frames, 1280 × 720, 30 fps, H.264 faststart, draft graphics (EEVEE, flat scene colours, 16 edge samples), rendered on the local GPU with headless Blender in about 5 minutes. No RunPod.

### How the move is built

`blender/m17/ending_v62c_path.py` holds the whole move as six independent smooth curves, all cubic B-splines: one path in the ground plane, the travel speed along it, the yaw rate, pitch, height, a slight bank and the lens blend. Position is the path at an arc length, and the arc length is the integral of one speed curve, so there is no per-key timing and nothing can zigzag or stall. Every curve is evaluated exactly at each frame time. The camera object `Draft 2c | camera` and its action `Draft 2c | camera move` are new; the 2b camera, its action and a leftover full scene from an older ending were removed from the copy.

The route (see the plan in the plot): from the landing view the camera glides north-north-east and down, crosses the torch row 6.6 m up between torches 3 and 4, passes between torch 4 and the bonfire, comes down onto the open strand behind torches 4 and 5, circles torch 5 clockwise at 9 to 10 m while it pans across the sea, crosses back over the surf, and flies west along the torch row into the banner position. 101.2 m in all. The direction of travel only ever turns right; the tightest bend has a 6.7 m radius.

### Two scenery corrections in the copy

- **Bonfire and torch 4 are back where the live beach has them.** Draft 2b had moved the bonfire 4 m inland and torch 4 by 2.8 m to make room for its camera (`ending_v62b_scene.py`), so its render could not start on the live landing view; its video hid that by opening on the real beach picture and dissolving into the render. In 2c frame 1 lines up with the live beach again (checked by overlaying it on the live plate). The same two moves are still in `club-m17-ending-v62b.blend`; the final look has to be rendered from a scene with the live positions.
- **The sky wraps around north.** The sky panorama's image node was set to clamp, which gave the hard-edged strip behind the club that the 2b critique listed. Set to repeat; the final-look scene needs the same one-line change.

### Beats

| Time | Picture | Camera |
| --- | --- | --- |
| 0.00–0.83 s | Landing view, frames identical. | Motion stays under 0.1 stage px/frame until 1.23 s. |
| 1.2–9 s | Slow drop and tilt-up; the lens goes from the flat landing view to perspective inside it. | Height 8.35 to 6.7 m (sinking at most 0.32 m/s), pitch 26 to 8° (peak 3.27°/s at 3.9 s), lens 2 % to 98 % over 1.73–6.6 s, travel under 2.2 m/s. |
| 4.63–10.2 s | **The club, park and palm line are in frame for 5.6 s**, with the bonfire and tower in front. The bonfire leaves through the bottom edge at about 8 s, 11 m away. | Yaw rate under 10°/s until 8.6 s. |
| 10–11 s | Over the torch row; looking along the eastern beach and park palms. | 6.5 m up; nearest prop of the whole move: 5.43 m (top of torch 4, below and beside the camera, not in frame). |
| 11.6–19 s | The sea comes in from the right; torch 5 and the surf stay in the foreground while the camera pans across the water. | Second drop 6.3 to 3.5 m (peak 0.56 m/s); yaw rate above 22°/s from 12.3 to 16.2 s (peak 22.9); travel 2.8–3.0 m/s. |
| 18.97 s | **The sun enters** at the right, with the torch row lined up under it and the cove behind (19.3–20.8 s). | Yaw rate 13.7°/s, falling smoothly: 10.4 at 20 s, 6.0 at 22 s, 3.3 at 24 s, 0.7 at 28 s. |
| 20–28 s | Along the surf toward the sun, the torches 7 to 10 m to the right, the cove growing. | Travel swells to 7.35 m/s at 24.7 s, 3 m above the water, then eases; height 3.4 to 2.35 m. |
| 28–33 s | Settle into the banner shot: sea and sun left; beach, palms, dunes and headland right. | At rest at 33.0 s; under 0.1 px/frame from 32.33 s. |
| 33.0–37.0 s | Hold, 4.0 s of identical frames. | |

Land is in frame the whole time: the scenery pass never drops below 2.5 % of the frame (15.8 s: torch, surf and strand), so there is **no stretch of only sea and sky**.

### Raw per-frame numbers (nothing smoothed)

| Quantity | Worst change from one frame to the next | Where | Peak value |
| --- | --- | --- | --- |
| Travel speed | 0.046 m/s (1.4 m/s²) | 29.1 s, the brake | 7.35 m/s at 24.67 s |
| Yaw rate | 0.134°/s (4.0°/s²) | 9.57 s, the pan building | 22.94°/s at 14.33 s |
| Pitch rate | 0.079°/s | 1.6 s, the start | 3.27°/s at 3.93 s |
| Roll rate | 0.009°/s | 9.4 s | bank at most 0.69° |
| Climb rate | 0.013 m/s | 1.57 s | sinking 0.56 m/s at 12.6 s |
| Direction of travel | 1.27° | 21.6 s, rounding torch 5 | never turns left; 0 reversals |
| Screen motion measured in the rendered frames | 0.16 stage px/frame (speed, same tiles), 0.30 (vector, median of tiles) | 17.03 s and 15.9 s | 20.8 stage px/frame at 13.47 s |
| Screen motion predicted from the camera | 0.11 stage px/frame | 17.43 s | 20.2 stage px/frame |

Screen motion is measured by matching every textured tile of each rendered frame in the next frame (normalised cross-correlation, sub-pixel) and is given in stage pixels (1920 wide). The measured median rises once and falls once. For comparison, the earlier notes give a smoothed peak of 41 px/frame for v62 and 28 for 2b, and about 24 px/frame where the sun enters in both. Here the sun enters at the same pan rate, but the picture as a whole moves less (about 9 px/frame predicted) because the camera is circling the torch it looks past.

### What was checked

- `ending_v62c_check.py`: the table above, the travel direction, the club and land visibility from the scenery pass (0 unfinished-ground pixels on all 1110 frames), the sun's entry.
- `ending_v62c_verify.py`: the camera stored in the .blend against the designed poses on every frame (40 fixed points): at most 0.08 px on perspective frames; 0.31 px on the last frame that still uses the orthographic stand-in (frame 37). One camera, one camera action, one scene; bonfire and torch 4 at the live positions.
- `ending_v62c_clearance.py`: distance to props on every frame (5.43 m minimum, above).
- `ending_v62c_encode.py`: 1110 frames decoded from the delivered file, faststart, no black frames, share copy identical (SHA-256).
- The delivered video decoded and looked at every 100 ms (the five sheets). No jerk, wobble or near miss seen.

### Still rough

- **37 s**, two seconds over the 30–35 s target. The move itself runs 32 s. The length comes from the 60 m flight from torch 5 back to the banner position; making it shorter means flying faster than 7.4 m/s there.
- **Torch 5 is the foreground for about 7 s** (13.9–20.9 s). It enters at the bottom right corner 8 m away and leaves at the right edge 10 m away. That is the price of having no empty sea; a torch-free turn over the water would bring 4 to 5 s of sea and sky back.
- **10.2–11.6 s is plain**: sand and the palm line before the sea comes in.
- The camera flies over the torch row and past the bonfire at 6.5 m rather than dropping to 2 m at once; the drop comes in two steps (to 6.7 m by 9 s, to 3.5 m by 18 s) and a last one into the hold. A lower pass does not fit between torch 4 and the bonfire at their live positions.
- Scenery, unchanged from 2b: the cove's dark cut bank at 25–27 s and a near palm crossing the top right corner at 27–28 s (both also in v62). The tower still carries the sheep emblem.
- Draft look only. For the first few frames of the lens blend (about 1.2–1.5 s) the draft renderer's far-away stand-in camera adds up to 0.3 px of numerical noise; the final-look camera shader does not have it.
- Not done: final look, page anchors, a pixel comparison of frame 1 with the live beach (the draft shading differs; the props line up).

STATUS: DONE

## M17z5 (Sol): ten drafts

8 Dec 2026. [Godot launcher](godot/ending-d3/run-ending-drafts.bat) · [Top-down routes](drafts/m17/share/ending-d3-paths.png) · [Per-frame checks](drafts/m17/ending-d3/) · [Final report](logs/m17/sol-m17z5-final.md)

| Draft | Route | Duration / travel | Fire offset / eye elevation | Worst speed / yaw / pitch jump |
| --- | --- | ---: | ---: | ---: |
| 01 | Drops on the west side, passes low across the fire's seaward side, and runs west along the surf. Closest to v62b. | 34.0 s / 91.0 m | 2.34 m / 2.40 m | 0.0285 / 0.1062 / 0.0601 |
| 02 | Passes east of the fire and starts the seaward turn farther east, with a broad return over open surf. | 34.5 s / 107.0 m | 3.93 m / 3.13 m | 0.0340 / 0.1097 / 0.0581 |
| 03 | Threads inland between the fire and the tower, then crosses the west torch line on its way out. | 35.5 s / 77.7 m | 4.21 m / 3.29 m | 0.0209 / 0.0976 / 0.0610 |
| 04 | Keeps west of the fire and court, follows the inside bank, and turns into the banner from the outer shoreline. | 33.0 s / 77.3 m | 4.41 m / 2.82 m | 0.0255 / 0.1210 / 0.0550 |
| 05 | Takes a low east-side pass and stretches the turn into a diagonal farther offshore. | 36.0 s / 95.3 m | 4.18 m / 2.84 m | 0.0254 / 0.0916 / 0.0630 |
| 06 | Brushes the seaward side of the fire and peels west almost immediately for the shortest run. | 32.0 s / 58.4 m | 3.35 m / 2.71 m | 0.0219 / 0.1671 / 0.0544 |
| 07 | Goes inland along the east side of the lifeguard tower before taking the widest east-side turn. | 35.5 s / 114.7 m | 3.78 m / 3.61 m | 0.0312 / 0.0970 / 0.0607 |
| 08 | Passes west of the tower, goes around the landward edge of the volleyball court, then turns back through the surf. | 35.0 s / 93.6 m | 4.55 m / 3.17 m | 0.0335 / 0.0971 / 0.0584 |
| 09 | Approaches straight over the fire center and sweeps across the north side of the strand before turning out. | 34.5 s / 103.7 m | 0.09 m / 3.15 m | 0.0312 / 0.1039 / 0.0612 |
| 10 | Skims the fire from the west, rises gently across the inlet, then drops into the banner. | 36.5 s / 95.8 m | 2.82 m / 2.19 m | 0.0257 / 0.0892 / 0.0624 |

Fire offset is horizontal distance to the live fire center. Jumps use consecutive 30 fps samples. Travel is in m/s and yaw and pitch rates are in deg/s.

The Godot beach mesh, live bonfire and torch positions, and wrapped panorama come from the v62c draft. Face names were recovered from the pre-flatten source. The exporter finished the cove cut and its footing with neighboring apricot sand, corrected the winding and pigment of the mirrored western strand, closed the park perimeter with its adjacent turf pigment down below the beach, and continued the sea underneath the survey perimeter to close gaps. Godot uses inexpensive sand, water and flame shaders on the exported mesh.

All 10,395 frames cleared the 640 × 360 terrain/backside and inherited unfinished-material ID pass. The 96 × 54 coverage sample counted zero open-set pixels more than 1.2° below the horizon. Nearest solid prop clearance was 1.20 m. The closest shoreline clearance was 0.76 m at the stationary banner pose, with 1.04 m underneath at that pose. Session 01a253b2-c96d-7d53-b2e8-194a6b9dcbfe.

## M17z6 (Sol): final ending from draft 06

8 Dec 2026 · Session 01a253b2-c96d-7d53-b2e8-194a6b9dcbfe

[Stills](drafts/m17/final-06/stills/checkpoint.jpg) · [Final report](logs/m17/sol-m17z6-final.md) · [Spend](drafts/m17/final-06/spend.json) · [Scene](blender/m17/club-m17-ending-final-06.blend)

Frame 1 uses the registered beach-b phase zero and measures **0.887 RGB levels** against the nearest-enlarged lit rest at 1920 × 1080. Its difference against the live phase-zero composition is 0.000. The direct Cycles opening measured 5.185 against lit rest and is shown alongside the registered plate.

The 32.0 s camera has 960 original draft 06 samples at 30 fps. The maximum evaluated Blender projection error is 0.01040 stage px over 175 test points per frame. Motion blur is a centered 1.35-frame shutter, or 45 ms at 30 fps, during the move. The wider shutter softened the pan and its reflection more clearly in the 19 s comparison. The opening and held banner are sharp.

The production geometry still shows part of the live beach at **19.07 s**. The first frame with no shared surface is frame 574 at **19.10 s**. The original beach-b grade carries through that frame. The later grade, wider-offset water texture and animated sun shafts ease in from there. Fifty-six live fire, seating and torch mesh points match the v62c placement exactly. The scene uses the full beach production meshes and shaders from the M17 lineage.

The cove now has matching sand on the apron and footing, a front-facing western strand, a closed turf edge and a continuous offshore water surface. The foam runs on terrain-conforming poses, and the damp band animates in the sand shader. The swash’s 57,252 tested triangle centers across 26 frames stayed above the ground and water, with a minimum clearance of 37.1 mm. Outdoor foliage eases into a low-amplitude wind on 664 objects. The west street uses a rounded coral-and-ivory hotel, a low seafoam MiMo building, warm window pockets and a second roofline behind the palms.

The 9 checkpoint ID images counted zero unfinished or flagged backside pixels at 768 × 432. The 143 opening anchor feet match the beach-b stage coordinates within 0.00806 px. Full-length motion, flash, black-frame and ID checks, per-frame anchor occlusion, encoding and the staged ending-b pack follow the review gate.

RunPod used 2 workers for the completed checkpoint. The first allocation was closed after material compilation stalled, and a later partitioned GPU could not provide memory telemetry. Native Cycles materials and the OptiX custom camera were used on the retry. Posted balance movement is 0.1123 USD and the conservative runtime estimate across the attempts is 0.1536 USD. The remaining balance is 5.83 USD, with 0 pods and 0 network volumes after cleanup.

Research started with an image search for “low poly buildings Miami Beach” and local references for rounded corners, eyebrow awnings, projecting rooflines and recessed bays. The Google Images page was unavailable through the web tool, so the same query was also run in the available image search. [City of Miami Beach Art Deco](https://www.miamibeachfl.gov/architecture/art-deco/) · [City of Miami Beach MiMo](https://www.miamibeachfl.gov/architecture/mimo-miami-modern/) · [Miami Design Preservation League Ocean Drive references](https://mdpl.org/design-style/art-deco-design-style/) · [Blender OptiX custom-camera manual](https://docs.blender.org/manual/en/5.2/render/cycles/osl/camera.html)

### Stills 2

The revised checkpoint filters reflective and palette inputs before quantization, restores distinct hammock fronds, blends the shallow and offshore water, and regrades the overlapping cove shoreline. Two animated white foam edges and a soft damp band follow the beach profile. The rounded hotel and MiMo motel read as separate buildings by 6 s. The 9 s diagonal is the shadow of tiki torch 4, confirmed by sun-direction probes. [Stills 2](drafts/m17/final-06/stills-2/checkpoint.jpg) · [Final report](logs/m17/sol-m17z6-final.md)

The registered opening remains 0.887 RGB levels from beach-b lit rest and exact to live phase zero. Direct Cycles now measures 2.927 levels from lit rest. The fade reaches full Cycles at frame 40. Continuity ends at frame 574, 19.10 s. The selected shutter is a centered, midpoint-weighted 2.0 frames during the move, with sharp exposures for the opening and end hold. [Hand-over strip](drafts/m17/final-06/stills/handover-strip.png) · [Shutter comparison](drafts/m17/final-06/stills/shutter-comparison-2.png)

All 24 checkpoint masks count zero flagged pixels. The camera check covered 960 poses with 0.01040 stage px maximum error. The foam clearance check sampled 63,596 triangle centers across 26 frames. RunPod balance decreased by $0.1305 across Stills 2 and closed at $5.67, with zero pods and volumes. Full-length temporal QA follows approval. [Stills 2 QA](drafts/m17/final-06/stills-qa-2.json) · [Spend](drafts/m17/final-06/spend.json)

### Final delivery

The 32.0 s ending from draft 06 uses a centered 3.0-frame shutter during motion and sharp exposures during the opening and end hold. The live continuity zone ends at frame 574, 19.10 s. The lawn uses the live beach-b park pigments again. Beyond the continuity zone, the cove has two animated foam edges, gradual sun shafts and a sharp, moving glitter pattern during the banner hold. The pale sand tip at 19 s and the held water edge passed the decoded flicker checks. [Lawn comparison](drafts/m17/final-06/stills-2/lawn-comparison.png) · [Final frame sheet](drafts/m17/final-06/final-contact.jpg)

The registered opening is exact to the beach-b phase-zero source before encoding. The decoded 1080p opening is 2.831 RGB levels from lit rest. The revised preview and assembled 960-frame final both passed the black-frame, flash and flicker checks, with zero visible unfinished or backside pixels. The repaired terrain uses exterior camera shading on the closed cove and hammock surfaces, and the 31 s glitter visibly shimmers. All 137,280 anchor records verify, with 0.0112 stage px maximum serialized opening error. [Final QA](drafts/m17/final-06/final-qa.json) · [Decoded checks](drafts/m17/final-06/final-decoded-qa.json)

The staged ending-b pack includes the 1080p H.264 faststart video, anchors and verified checksums. The 720p share copy is also ready. RunPod balance decreased by $1.0029 from the lawn revision through final delivery, leaving $4.67. Confirmed zero pods and volumes. [Staged video](packs/ending-b/ending.mp4) · [Anchors](packs/ending-b/anchors.json) · [SHA-256 manifest](packs/ending-b/checksums.json) · [720p share copy](drafts/m17/share/ending-final-06-720p.mp4) · [Final report](logs/m17/sol-m17z6-final.md)

## M17z6 follow-up

The staged ending uses beach-f and the M22 sidewalk planters. The baked-in ball is gone, and the page has its own ball anchor. The 32 s ending and the 11 s held loop are 30 fps H.264, yuv420p TV range. The loop camera is completely still while the water, wind, glitter, and sky rays continue. The decoded opening is 2.552 mean RGB levels from beach-f lit rest. [Ending](packs/ending-b/ending.mp4) · [Loop](packs/ending-b/loop.mp4) · [720p share copy](drafts/m17/share/ending-final-06-720p.mp4)

Anchors add the 80 px ground lattice and two side-by-side paths for ComfYEE and pepoComfy. All 48 required landing anchors are visible in the opening. The walk clears foreground geometry, so the mask is transparent. All four staged hashes verify. [Anchor data](packs/ending-b/anchors.json) · [Couple path](drafts/m17/final-06/couple-path.png) · [Manifest](packs/ending-b/checksums.json) · [Follow-up report and QA](logs/m17/sol-m17z6-final.md)

STATUS: DONE
