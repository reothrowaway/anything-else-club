# Anything Else? · Afterglow across the club

6 Dec 2026 · Astra M09

The tallest streetlamps cast the longest reflections. Inside, alternating cyan and lilac from the dance tiles catches the stone just beyond the glass. The blue bar-shelf light ends on the raised dais, leaving a quiet violet landing for the people waiting at the stairs. [Full draft](drafts/m09/draft-01.png) · [Three-way comparison, 100% details and walker checks](drafts/m09/compare.jpg)

## Where each light lands

| Receiving surface | Treatment |
| --- | --- |
| Satin stone and glass dance tiles | The truss heads have a narrow, bright return inside each diffuse pool. The glass catches strips of light from the trusses and DJ equipment. Along its front lip, each tile spills its own color onto the stone. The streaks taper in broken horizontal rows. The earlier floor veins are gone. |
| Bar top, chrome rings and raised dais | The polished lip picks up the blue bottle shelf. Warm and pink hits follow the canopy rings. Blue reaches the floor within the rail, where the shelf is visible. The central steps interrupt that reflection. The globes along the sides have their own amber returns. |
| Arched windows, jukebox, rails and booths | Pink and cyan light shows through the window panes with the mullions and outside view still readable. The jukebox has tight chrome highlights. The brass rail and curved vinyl catch shorter marks from nearby lamps. The lettering and mascots retain their silhouettes. |
| Promenade, street and bay | Tall globes cast long warm columns over wet paving. Pink rail lights produce shorter neighboring streaks, with dark asphalt between sources. On the bay, skyline lights break into horizontal ripples. The wet-street reference was Humberto Vidal's Ocean Drive photograph. [Photographer's gallery](https://humbertovidalphoto.com/gallery) |
| Matte surfaces | Brick, the building shells and roofs behind the club, foliage, planters and lettering give the eye stable edges. The black panel stays clear for page text. The center walking lane and the two queues retain diffuse violet light for dark emotes and outlined names. |

## Pixel and brightness checks

The same **60,302 native stone pixels** were measured in all three stills. The mask is reproducible from the two input PNGs: sample the upper-left pixel of each 2 × 2 block and select locations where Afterglow differs from render-03. It covers the M08 floor-edit footprint, excluding the checker pad and the original truss pools. Counts are distinct RGB triples. Brightness is Rec. 709 luma on the displayed 0–255 RGB values.

| Native measurement | Today (render-03) | Floor draft 3 | Reflections everywhere |
| --- | ---: | ---: | ---: |
| Distinct colors on the measured stone | 1,164 | 17,270 | **37** |
| Mean stone luma | 44.1 | 37.3 | **52.0** |
| Median stone luma | 43.7 | 33.1 | **47.0** |
| Mean center-lane luma | 42.3 | 36.1 | **45.5** |
| Mean bar-landing luma | 44.4 | 56.2 | **47.3** |
| Mean DJ-approach luma | 45.2 | 36.5 | **49.4** |
| Distinct colors in the under-bar stone crop | 89 | 5,026 | **15** |

The under-bar crop spans native x = 540–659 and y = 270–329. The landing sample spans x = 565–626 and y = 270–289. These explicit bounds permit a fresh comparison with the critique's figures, whose crop coordinates were unspecified. Even the smallest brightness increase on the measured stone was 2.1 luma units over render-03. The final PNG reopens as 1920 × 1080 with uniform 2 × 2 blocks. An RGB difference check found zero changes outside the selected receiving surfaces.

The comparison includes three **static** 32-pixel emote samples. Coral wears the light sheep at the DJ approach, Indigo wears the black cat at the bar landing, and Cove appears as the named cpMOP moderator in the center lane. White text over the brightest pixel in each name's bounding box measured **10.3:1, 11.8:1 and 12.7:1**, respectively, before adding the one-pixel dark outline. These numbers apply to the pictured locations.

## Handoff for the Blender build

Keep Cycles light groups per independently pulsing fixture, including its emitting mesh. Bake the minimum-light scene once. For each fixture, export only the added contribution above that minimum so the base, pool and reflection can reconstruct the intended look together. Test the shelf in isolation first. Its return should appear on the counter and dais and disappear behind the rail. Cycles light groups expose per-group lighting contributions for additive compositing. [Blender manual, Light Groups](https://docs.blender.org/manual/en/latest/render/layers/passes.html#light-groups)

I would vary roughness by surface. Start the satin floor near 0.22 and wet stone near 0.15, then tighten the chrome and broaden the vinyl from the fixed camera. Keep the image-plane ripple rows on satin, wet paving and water. Chrome needs a compact highlight that follows the fitting. Apply the stepped palette after summing light contributions so overlapping fixtures retain consistent colors. Drive the LED spill from the same clock and tile pattern as the glass, and give the bay its own ripple loop. Check the center lane and both queues at the brightest beat.

<details>
<summary>ImageGen direction and finish</summary>

The built-in ImageGen tool made one full-frame edit from render-03, with M08 Afterglow as its style reference. The generated light shapes were registered and clipped to the original surfaces, the streaks were anchored to fixtures, and the added highlights were reduced to four-step hue ramps at 960 × 540. The floor foreground was balanced against the measured original before nearest-neighbor enlargement.

One finished widescreen 16:9 full-frame pixel art edit. Image 1 (render-03) is the EXACT master plate: preserve its fixed camera, pixel registration, every object, footprint, street paint, architecture, checker tiles, signs, colors and composition. Image 2 is the accepted floor concept Afterglow, inspiration for exaggerated raytraced reflections. Redesign only the quality of reflective surfaces throughout the room, with crafted 1990s pixel art. Envision a vivid Art Deco club polished until the existing lights dance on nearly everything. Use color-rich jewel-like specular hits and unusually long elegant vertical streaks with dark intervals, several times stronger than today. Put the most spectacular reflections on wet street and tiled promenade below existing lamps, striped skyline glints in bay, real ghosts of pink and cyan light behind window mullions allowing view through. Short, controlled chrome glints on jukebox, brass rail near amber globes, lacquered bar lip and chrome canopy rings, center of vinyl booth seats and glass dance tiles catching mixer and trusses. The checker pattern and chairs stay in place. Warm tones on warm emitters only. No added sources. On interior dark violet satin stone keep the broad even violet baseline as BRIGHT as image 1, but catch the neon on the edges with dramatic discrete magenta/cyan/amber broken streaks. Let bright dance glass spill one short band of its alternating cyan/lilac onto the stone at its near edge. The two truss heads have both diffuse light pools and separate sharper narrow colored vertical highlights inside those pools. Keep a dark unpatterned walking corridor down the middle, subtly lighter than current purple shadow so dark emotes read. Protect DJ front and central bar stair approach from bright streaks. Bar shelf light is visible on the bar top and cuts off at the raised rail; zero reflected blue stripe below center steps. NO mirrored scenery, window frames, silhouettes or words. Streaks are rooted at the light’s foot, aligned straight down the screen, high fixtures cast longer streaks; crop reflections to each receiving surface, with real object occlusion. No marble veins, cracks or glitter everywhere. Crisp hard 2x2 pixel blocks at 960x540 native. A streak is a design of 3-4 clearly separated same-hue steps, broken by horizontal striations, absolutely no smooth gradients, blur, fuzzy bloom or soft photographic brushwork. Brick, walls, lettering, roofs, palms and planters remain matte. Keep master black screen empty and matte. No people, no overlay, no frame.

</details>



## Draft 2 · Push it further · 6 Dec 2026

The open stone now carries the upside-down strokes of the wall sign, broken pink cornice lines, long shell and fin reflections, and colored window light. **43.5% of the measured stone is at least 15 luma points brighter than pack C**, compared with 7.6% in draft 1. The central crossing still has visible reflections, with the brightest colors reserved for its sides. [Full draft 2](drafts/m09/draft-02.png) · [Pack C, draft 1 and draft 2 with detail and readability crops](drafts/m09/compare-02.jpg)

### Where to look

- **Sign wall and floor.** The sign's actual neon strokes are inverted in the stone beyond the dance pad. The underline, question mark and gaps in the script give it a recognizable shape. The pink cornice reappears as a broken stepped band. The shell lamps, cyan fins and lit windows put long columns across the floor, interrupted by dark horizontal rows. The strongest shafts were laid out over 150–264 stage pixels before clipping to the furniture and floor.
- **Dance glass.** The cyan EQ bars, amber jukebox arch and colored truss heads reflect inside the checker grid. Both squares of each check have their own reflected color, so the equipment reads beneath the glass.
- **Walls, bar and windows.** Sharp vertical glints pick out the glazed pilasters, piers and lower wall tiles. A wide cyan and rose lacquer stripe follows the curve of the bar. Three canopy rings, a shelf echo and globe highlights appear behind the window mullions. Amber columns run down the sides of the stairs.
- **Street and bay.** The puddles carry inverted globe heads and a broken pink cornice beneath the double yellow lines. The bay stretches the original skyline ripples to twice their vertical reach, then widens the crests. Across the same 6,540 native water pixels, the count above luma 104 rose from 800 in pack C to 2,786 in draft 2. Wet Ocean Drive was the reference for letting several neon colors share a puddle. [Humberto Vidal's Ocean Drive photograph](https://humbertovidalphoto.com/gallery)

### Matched measurements

These measurements use the M09 native stone mask and displayed RGB luma defined above. The landing figures below cover the full protected landing polygon. The draft 1 table above used a smaller rectangular landing sample.

| Measure | Today (pack-C lit) | Draft 1 | Draft 2 |
| --- | ---: | ---: | ---: |
| Distinct RGB colors across 60,302 stone pixels | 1,164 | 37 | **31** |
| Mean stone luma, 0–255 | 44.1 | 52.0 | **71.2** |
| Median stone luma | 43.7 | 47.0 | **58.1** |
| Mean center-lane luma | 42.3 | 45.5 | **67.6** |
| Mean bar-landing luma | 44.4 | 47.4 | **75.5** |
| Mean DJ-approach luma | 45.2 | 49.4 | **56.7** |

Every measured stone pixel meets or exceeds its own pack-C luma. Peak luma in the three protected walking areas is **93.6/255**, compared with **221.3/255** elsewhere on the stone. Each principal reflection uses up to five hard shades per emitter color.

The comparison uses the same three 32-pixel stand-ins and positions as draft 1. White lettering against the brightest pixel behind each sampled name measured **4.9:1 for Coral at the DJ**, **5.6:1 for Indigo at the bar**, and **7.2:1 for Cove, the cpMOP moderator, in the center lane**. The one-pixel dark outlines provide additional separation. These are static checks at the pictured positions.

### Source and export checks

The built-in ImageGen tool produced a new edit from pack-C lit with draft 1 as the lighting reference. I registered the generated reflections to pack C, transferred the original emitter shapes where their identity mattered, and restored the source road paint and black screen panel. Exact RGB checks passed on 3,346 masked road-paint pixels and 7,027 panel pixels. The exported PNG is 1920 × 1080 and every 2 × 2 block contains four identical pixels.

<details>
<summary>Draft 2 ImageGen prompt</summary>

EDIT the first attachment exactly in place, keep its fully framed 16:9 isometric empty Miami night club, stage layout, checker grid, architecture, signage, blank black screen and T-junction with double yellow lines and ladder crosswalks. Ref 2 is the REJECTED-AS-TOO-TIMID former lighting; exceed it radically, transform most of that purple floor. HERO CONCEPT — the floor looks like a lacquered blacklight mirror in a lost 1990s arcade scene. Create a gorgeous, extravagant, COLORFUL whole-room mirror study, almost liquid in shine, retaining dry physical geometry and a bright plum-violet floor base at least as light as reference 1. Fill broad areas of the interior stone, including central space, with 150–300 stage-pixel long mirror images of the actual emitters. Not little dots at fixtures' feet! Broken upside-down magenta cursive of the Anything else? SIGN and the long pink gently stepped parapet SPECIFICALLY reflected across the floor in perspective below that wall and into the front-left open space; disconnected but recognizable loops and curls of the letters. Below cyan fins and shell sconces use long tapering staggered cyan, coral and rose columns interrupted horizontally. Wide lilac, blue and rose panels from arched lit windows extend into the spacious right floor. A vivid second image of the DJ mixer’s cyan EQ bars and orange jukebox arch embedded upside-down in the violet-and-cyan checker glass; truss head shapes too. Glossy blue-black glazed pilasters and piers catch pinstripes of vertical neon in the lower wall band. Ghost the concentric bar canopy rings and amber globes and bottle shelf into the arched windows behind it. The curved bar front has a fat liquid lacquer line of pink turquoise; amber blades 3-5x lamp height run beside stairs. The front promenade and street become MIRROR PUDDLES with actual upside-down globe discs, broken inverted PINK CORNICE band cutting across asphalt, muted pink/cyan sign echoes between long lamplight streaks; retain road paint geometry. Double the neon skyline reflections across the bay. Pure magenta, electric cyan and peach-gold on amethyst; crisp hard bands in 3–5 shades per highlight, SCREEN VERTICAL stretch with deliberate horizontal dark ripples and gaps. NO blur/bloom/haze or high-res photoreal finish. Exaggerate, beautiful and deliberate, not uniform comb lines. Leave the walking lane, DJ approach and bar landing rich medium violet with subdued mid-tone reflections, no near-white specular cores there. Only bright emissive shapes repeat; avoid mirroring palm trees, wall masonry, furniture or buildings. Never add anything to the matte black panel. Same pixel-art scene at native 960x540, square 2x2 display pixels. No added people or decorative details.

</details>


## Draft 3 · A quarter less reflection · 6 Dec 2026

**Draft 3 removes 26.5% of the extra stone brightness that draft 2 added over pack C.** The strongest remaining reflections belong to visible sources. The checker lights catch the satin stone along the dance pad, warm rail globes flank the bar steps, and the streetlamps still throw full-strength columns onto the asphalt. [Full draft 3](drafts/m09/draft-03.png) · [Pack C, draft 2 and draft 3 with identical crops and walker positions](drafts/m09/compare-03.jpg)

The mirrored lettering in front of the pad is gone. A short broken pink fragment sits at the sign wall near the DJ stage. The asphalt zigzag and the canopy-shaped smears under the bar stairs are gone as well. Across the middle and right of the room, roughly one in three shafts gives way to dark violet stone. The surviving shafts taper about a third sooner, with the shell and fin returns trimmed to about 60% of their draft 2 reach. The window light on the stone is quieter, each pilaster carries one narrow stripe, and the EQ and jukebox footprints in the glass are blended one quarter back toward the original checker.

### Matched checks

| Measure | Today (pack-C lit) | Draft 2 | Draft 3 | Draft 3 target |
| --- | ---: | ---: | ---: | ---: |
| Mean stone luma | 44.1 | 71.2 | **64.0** | About 64 |
| Stone more than 15 luma points above pack C | 0% | 43.5% | **31.8%** | About 32% |
| Mean center-lane luma | 42.3 | 67.6 | **49.2** | At most 52 |
| Mean bar-landing luma | 44.4 | 75.5 | **53.0** | At most 55 |
| Peak luma across center lane, bar landing and DJ approach | 49.8 | 93.6 | **63.8** | At most 80 |
| Bay pixels above luma 104 | 800 | 2,786 | **2,300** | About 2,300 |

The brief's “about 64” was used as the absolute stone target. The quarter reduction is measured relative to pack C's illumination. The comparison uses the same 60,302 native stone pixels and 6,540 native water pixels as draft 2. There are 47 distinct RGB colors on the measured stone. The bay retains 99.5% of draft 2's mean luma.

| Static 32-pixel sample | Draft 2 name contrast | Draft 3 name contrast |
| --- | ---: | ---: |
| Coral, DGG walker at the DJ | 4.9:1 | **9.6:1** |
| Indigo, Kick walker at the bar | 5.6:1 | **11.3:1** |
| Cove, cpMOP moderator in the center lane | 7.2:1 | **12.1:1** |

All three names clear 7:1 against the brightest pixel inside the original label bounds, before the one-pixel outlines. The PNG reopened at 1920 × 1080 with uniform 2 × 2 blocks. RGB checks against draft 2 passed on the matte panel, T-junction paint, streetlamp column cores, truss pools, bar lip, jukebox chrome and sampled window glass.

<details>
<summary>Draft 3 ImageGen direction and finish</summary>

ImageGen edited draft 2. The cleared stone supplied the quieter violet fill. The final composite selectively shortened and thinned draft 2's reflected light, preserved the full-strength surfaces, and calibrated the walking areas on the native grid. The read-only distribution copy of pack-C lit supplied the unchanged baseline for measurement and comparison.

Edit this exact nightclub pixel-art plate in place. The approved neon material language is right. Reduce reflections by roughly a quarter, selectively. Locked composition and pixel registration. Remove ALL upside-down lettering from the floor between the dance pad and the bottom rail. Fill this area with deep satin violet stone and a little faint vertical cyan/lilac bounced light from the dance pad alone. Leave only a tiny pink remnant directly below the sign at the actual wall, on left of DJ riser. Remove the free-floating magenta zigzag band across the bottom asphalt, retaining rich vertical street lamp streaks and exact yellow double lines and ladder crosswalks. Completely remove the pink horizontal canopy arcs in front of the bar steps and down the center walking lane. Replace with medium violet satin and a few much shorter, midtone vertical streaks on the sides. On the other open floor eliminate every third column of light, shorten remaining columns by one third, moderate the cyan and pink window returns and shell sconces. Dark gaps between the surviving lights. Reduce just the EQ and jukebox ghosts in the dance glass a quarter. Save existing truss pools, hardware glints, glossy bar lip, second bounce in window glass, wet promenade, skyline in bay. Keep original pixel 2x2 aesthetic, palette, 16:9 camera, props and corners exactly. No people, no overlay, no blur, no new materials or motifs.

</details>
