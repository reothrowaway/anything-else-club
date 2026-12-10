# Music beside the bonfire

10 Dec 2026 · M36 design review

The owner chose the patch of sand between the east stumps and the orange towel. The boombox stands at **(1334, 543)** in the 1920 × 1080 landing view, or **(1259.2, 2234.4)** in beach world coordinates. Its speakers face the camera so the cassette, cones and beat are legible at chatter height. [Owner’s crop](drafts/m36/owner-placement.png) · [Blockout](drafts/m36/blockout.png) · [Three designs at landing size and 100%](drafts/m36/props-compare.png)

## What fits beside the fire

The blockout uses 20 staggered dancer marks on dry sand. Its 50 × 55 pixel boxes approximate the body of a regular chatter. The five emotes in the posed capture have a nominal on-screen height of 64 pixels before their individual dance transforms. The shape widens north of the speaker and leaves its face visible from the landing camera. Use alternating marks for the first ten dancers and fill the remaining gaps in a busy room. The densest arrangement allows the same overlap between emotes, names and bubbles as the club. The 20 foot points and the prop anchor passed the beach-j sand and obstacle polygon check. This is a layout check. A full crowd still needs a stage 2 movement test. [World-coordinate marks and geometry check](drafts/m36/work/geometry.json)

| Neighbor | What changes |
| --- | --- |
| Orange towel, umbrellas and shoreline | The prop sits about 108 screen pixels west of the orange towel’s left edge, measured from its anchor. Its right edge still leaves a strip of sand. Keep the towel and its guest at `towels-9`. Reserve the closest dance marks last if a lounging emote extends into their space. The dancers’ southernmost feet stop at y=625, above the torch line and the wet sand. |
| Ordinary sand, overflow and jannies | The capacity check finds `open-sand-6/7/8` and `overflow-51/52/62/69/70` close enough to compete with a dancer. In particular, `overflow-62` lands on the cabinet. Exclude that one whenever the prop is present. Let only one resident claim each of the other neighboring positions and its overlapping dance marks. The dedicated rake points are outside the group. Apply the same exclusion when a janny chooses an overflow patch. |
| Fire seats and M34 party | Keep the stumps and the fire at world (1053, 2238). Two east stump guests, `bonfire-1/8`, and the procedural outer ring are close to western dance marks. Give occupied seats clearance. M34 casts up to twelve on an ellipse with world radii 175 × 79. Its east mark lands around screen (1295, 548), only 39 pixels from the box anchor. At show start, close ordinary dance reservations, let the show take available dancers once, and send uncast neighbors to free dry-sand spots away from its ring. Quiet the box’s visual pulse during the show. Reopen the everyday marks on finish or interruption and let eligible people walk back. |
| Limbo, duels and welcome | The limbo bar is west at `open-sand-9`. Its reserved crossing spans roughly x=650–930, y=390–575 on the landing. The east duel center is around (1700, 119), and the Dear Leader’s welcome mark is near (520, 115). Those sets and the tower greeting retain their marks. A borrowed dancer yields immediately to `holdForShow`; paths to and from the box must honor the active limbo detour. |
| Arrival and through traffic | The volleyball lines, ladder and tower stair lie outside the footprint. The sand itself has no single fixed through lane. Walkers fan out from the ladder or enter from either edge. Leave the strip south of the group open, carry the cabinet footprint into the existing obstacle-aware path planner, and allow arrivals to reach the group from either end. |

## Prop designs

| Draft | What to look for at landing size |
| --- | --- |
| [1 · Chrome cassette](drafts/m36/prop-1.png) | The handle, twin cones and cassette window give the silver box its silhouette. Warm edge reflections tie the metal to the nearby fire. |
| [2 · Sport cassette](drafts/m36/prop-2.png) | A bright molded shell and dark grilles separate the speakers from the sand. The colored housing makes a stronger visual landmark. |
| [3 · Beach cooler](drafts/m36/prop-3.png) | A swing lid and hard-sided body read as beach gear. Speaker grilles and rising notes explain why people gather around it. |

**My pick is 2, the sport cassette.** In the small landing views, the yellow shoulder and dark handle stay distinct against the pink sand. At 100%, the dark circular speaker and cassette door explain what the dancers have gathered around. The chrome version catches the strongest firelight, but some of its panel detail merges into the sand at distance. The cooler has the simplest outline and needs the floating notes to read as a music source.

The three ImageGen designs occupy 46 × 30, 45 × 30 and 38 × 28 pixels respectively on the 960 × 540 composition grid. Their display sizes are 92 × 60, 90 × 60 and 76 × 56. All use the same ground anchor, rounded to the nearest two-pixel boundary for drawing, and the same five walkers. The two rising notes and the broken reflection under each cabinet show the beat in a single frame. [ImageGen prompts](drafts/m36/work/imagegen-prompts.md)

## Visual references

The first lookup used the owner’s words. Google Images did not return its results page to the research tool. The parallel image search returned a beach rental photo that shows the cabinet at a believable scale. [Google Images · small boombox on the beach](https://www.google.com/search?tbm=isch&q=small+boombox+on+the+beach) · [Seaside Beach Parties · retro boombox photographed on the beach](https://seasidebeachparties.com/products/retro-boombox)

| Subject | Detail used |
| --- | --- |
| 1980s silver cassette stereo | The broad front panel, dark circular speakers, cassette windows, carry handle and metal highlights survive a steep size reduction. [The Henry Ford · Sharp GF-777, circa 1984](https://www.thehenryford.org/collections/explore/artifact/494532) · [Edo-Tokyo Museum exhibit photo · Sharp GF-999](https://commons.wikimedia.org/wiki/File:Sharp_GF-999_Boombox_-_Exhibit_at_Edo_Tokyo_Museum_(edited).jpeg) |
| Late-1980s and early-1990s sports styling | The bright casing, heavy dark grilles, buttons and telescoping antenna suggest a second silhouette. [iFixit · Sony Sports CFS-930](https://www.ifixit.com/Device/Sony_Stereo_Cassette-Corder_CFS-930) · [Pineapple Retro · Sony Sports 903L with antenna raised](https://www.pineappleretro.co.uk/products/vintage-1980s-sony-sports-boombox-yellow) |
| People dancing around portable music at sunset | The group reads from varied poses and spacing around a small source. Keep gaps for the viewer to see the equipment on the sand. [Getty Images · wide view of friends dancing to a portable speaker on a tropical beach at sunset](https://www.gettyimages.co.uk/detail/photo/wide-shot-of-female-friends-dancing-on-tropical-royalty-free-image/1451820647) |
| Miami Beach gatherings | The South Pointe gathering and North Beach drum circle give local references for dancers and onlookers sharing a loose circle around music. [Miami Herald · Miami Beach drum circles](https://www.miamiherald.com/news/local/community/miami-dade/miami-beach/article272472217.html) |
| Alternative 1, portable outdoor speaker | A compact upright cabinet with a top grip and grille occupies about the same space. [Turtlebox · Cub outdoor speaker on the shore](https://turtleboxaudio.com/products/turtlebox-speaker-cub) |
| Alternative 2, cooler with speakers | Igloo’s 1989-inspired Playmate puts two speakers on a cooler. The lid gives the third draft a recognizable outline even when dancers cover its lower half. [Igloo · KoolTunes design and original colors](https://www.igloocoolers.com/blogs/news/rewind-hit-play-kooltunes-is-back) |

## Stage 2 handoff

1. **Draw the selected prop on the beach’s native grid.** Use a fixed ground pivot, one rest frame and two cone or grille states. Give the ground reflection its own shallow layer under the cabinet. A short sequence of two rising notes and a warm sand glint can carry the beat at normal zoom. Sort the cabinet by its foot position against people behind and in front. Keep the sprite nearest-neighbor throughout the camera move.
2. **Reuse the club’s emote test for both chats.** Expose the existing `isDancer(w)` from `club/index.html` through the `__club` bridge. In `club/beach.js`, let `pickSpot` allocate a free dance key for an eligible resident. Both `toBeach` and `arriveDirect` already go through that reservation flow. Use `setOff` and obstacle-aware routes to reach it. In `stepWalkers`, reconcile actual emote changes after arrival, including gaining or losing a dancing emote, and keep eligible dancers from drifting to ordinary activity spots on the idle timer. Exclude mods, performers, the ending couple and show-held walkers. If full, retain a normal free spot and offer the next free mark to a waiting dancer.
3. **Use one visual clock.** When `arrive` settles the dancer on a music mark, clear the ordinary open-sand pose. Let the existing `place` dance branch handle that settled state as it already does for the floor and M34’s party. Pick bounce, sway, spin, jump or shuffle once on arrival. Derive cone attack, sand glint and note lifetimes from the same beat, `t * BPM / 60000` (118 BPM by default). Keep the box’s beat visual only, including during a show. The existing `partyMusic` setting stays off.
4. **Preserve show and trip ownership.** Bonfire-party casting temporarily takes precedence as described above. For other shows, use `holdForShow` and recheck current emote, reservation and venue in `releaseFromShow` before restoring a dance mark. On a trip up, stop admitting dancers, release their keys and let the existing ladder routes take them home. If the trip reverses or the tab reloads, rebuild claims from the current venue and walkers. The boombox stays anchored to the sand as the camera travels.
5. **Handle both endings.** The current grid-based ending uses `project` and `putAt` in `stepOverlay`. Transfer the cabinet with its ground reflection using the same projected world anchor and visibility as the people. Suspend new arrivals to the dance group while the ending owns the scene. The older anchor-key ending needs an explicit prop anchor or a fade into the cut. For dancers, reuse its nearest-free-visible anchor fallback for unfamiliar spot keys. On ending failure, cancellation or return, restore the normal depth layer and reconcile all reservations once.
6. **Check the busy cases.** Walk to the box from both entrances with real chat. Check a full dance area beside an occupied towel, a janny raking, mid-dance emote changes, the bonfire handoff, limbo crossing, a duel summons, trip reversals and both ending paths. Verify the panel’s audio switch and page silence throughout. These remain implementation checks for Claude.

## Capture and verification

The isolated server on port 18785 served the working tree’s live `/club/index.html?everyone=1`. Headless Edge used port 18786, a fresh profile and a 1920 × 1080 viewport at device scale factor 1. Beach-j landed at camera (960, 2232), zoom 1.25. The final capture saw nine DGG messages and zero Kick messages. Five real DGG walkers kept their own emotes and were posed using the existing dance moves for the still. The picture demonstrates the layout; automatic selection by dancing emote remains stage 2 work. [Unposed landing](drafts/m36/work/landing.png) · [Capture measurements](drafts/m36/work/sample.json)

The test harness stopped its server and profile-specific browser processes by PID and verified both ports were free after each run. Both captures reported zero page exceptions or console warnings/errors. The comparison sheet’s lower row uses direct screenshot crops. All production files and the neighboring M35 work were outside the write scope. [Cleanup receipts](drafts/m36/work/cleanup.jsonl)

## Real-time club export

10 Dec 2026 · M36 club 3D proof of concept

[EEVEE re-import still](drafts/m36/club3d-reimport.png) · [Binary glTF](club/art/club3d-a/club.glb) · [Editable Blender scene](blender/m36/club3d-export.blend) · [Camera](club/art/club3d-a/camera.json) · [Mesh emitters](club/art/club3d-a/lights.json) · [SHA-256 manifest](club/art/club3d-a/manifest.json)

The room, street, skyline, railings, furniture, palms and fixtures are separate named geometry. The export contains 2,525 mesh nodes, 521,734 triangles and 3,449 glTF primitives across 46 metallic-roughness materials. Its 37,122,664 bytes include every texture. It uses standard JPEG, KHR_lights_punctual and KHR_materials_emissive_strength. It requires no geometry or texture decoder beyond the browser’s JPEG support. Byte-identical buffers share storage without quantization. The GLB’s SHA-256 is `8c42fd76b2895791bd77243396acfda3864aeb5e1f614f446489ec55a27b659f`.

### Geometry and page lookup

| Part | Exact glTF node name or pattern |
|---|---|
| Room foundation and colored floor surface | `Terrazzo • continuous room foundation` and `Violet floor • pools of reflected color` |
| Dance floor | `Dance tile • row 1 col 1` through `Dance tile • row 6 col 8`, 48 meshes |
| Main screen | `Screen • dark display surface` and `Screen • recessed metal bezel` |
| Club lettering | Individual `Sign.` nodes beginning with `Sign.01.A` |
| Glazing | `Ocean window 1 • recessed glazed vista` through `Ocean window 4 • recessed glazed vista`, with corresponding `• luminous glass` nodes |
| Wet street, counter and decks | `Wet asphalt, broken reflections and lane paint`, `Island • crescent bar counter` and `DJ • illuminated console` |
| Fixed camera | `PageCam` |

The vendored three.js GLTFLoader preserves each original glTF node name in `object.userData.name`. Use that value for exact matches because the loader sanitizes `object.name`. Materials share texture sheets. Independent fixture overrides should clone the affected node’s material before editing it.

The export evaluates frame 1 in M32 and freezes world transforms and geometry. All 54 approved palm specimens are at rest. The model includes the cafecito vendor and alligator’s standing meshes at their page locations, plus the fluffy sheep and black cat bar medallions. The moving M11 DJ and bartender are separate page assets. The dynamic screen, emote walkers, chat bubbles, jannies, weather and light cues belong to the page. Conditional limbo and VIP bottle-service geometry, the hidden glassware study, fixture reflection sleeves, ray-only apertures, projected pinspots and truss light cones/pools were excluded. The street’s prepainted reflection overlay was already disabled in M32.

### Color, light and reflections

Local RTX 3050 OptiX baking sampled the source shader graphs for 1,815 distinct source materials, including source materials in conditional groups subsequently omitted. The bake sampled the two dance-tile color ramps, running-bond brick, grout, enamel normal shading and authored color gradients into base-color and emission sheets. Shared images and per-corner texture coordinates carry the color. Repeating masonry uses separate texture pairs to retain the original course dimensions. All 54 embedded images are opaque JPEGs at 1024 × 1024 or 384 × 192. Two blended materials and one masked material retain opacity through material factors. The export preserves lit lettering, lamps, screen accents and gradient tile emission. The floor, street, glass and counter use roughness of 0.17 or less.

The brick color variation repeats across four bricks by four courses. Some multi-input colors and transparency controls reduce to the resting state. The original source includes Cycles-only reflection controls and a pixel-art compositor. The EEVEE still keeps the letter shapes, cyan/pink panel centers, palms, glazing and facade alignment. The sheen is smooth, especially across the street, where the long pixelated pink and gold returns in pack-m become short highlights. Browser reflections depend on the page’s lighting and reflection implementation.

The GLB carries 49 point lights and seven spotlights. The resting VIP sparkler bounce is zero. M32 contains no area lights. The sidecar records 1,257 emitting material regions across 900 nodes with area-weighted world centers, linear RGB and strength. It includes the emissive tile tops and fixture faces. Select individual sidecar entries when an extra nearby light is needed. Treating every region as a separate realtime light would double-count lighting already represented by the punctual lights and emissive materials. The current test-page helper reads `.lights` or an array, so it needs an explicit `mesh_emitters` adapter to use this optional data.

### Camera registration

PageCam is orthographic. Its full width is 50.526318 and height is 28.421053 world units at 16:9. Both Blender shifts are zero. The sidecar uses Y-up world coordinates and an x, y, z, w quaternion. Clone the imported orthographic camera for three.js or set left/right to ±25.263159 and top/bottom to ±14.2105265. The current page camera helper instantiates a perspective camera, so the existing page still needs this integration.

The checks below use the transform and magnitudes decoded from the binary glTF. The three door crossings are the mean positions of their original two hinge nodes. Each dance corner is a top vertex of the corresponding source panel. The bar and DJ approach spots in scene.json are painted walk points. Their world positions came from intersecting the original M32 camera rays with the z=0 floor prior to export. The latter two check the camera round trip. [Full precision results](blender/m36/verified.json)

| Check | Pack-m at 1920 × 1080 | Exported pixels | Error, px |
|---|---:|---:|---:|
| West door crossing | 285, 563 | 285.00, 563.00 | 0.00 |
| Middle door crossing | 815, 467 | 814.50, 467.00 | 0.50 |
| East door crossing | 952, 431 | 951.50, 431.00 | 0.50 |
| Dance corner 1 | 378, 606 | 378.00, 606.00 | 0.00 |
| Dance corner 2 | 756, 552 | 756.00, 552.00 | 0.00 |
| Dance corner 3 | 946, 693 | 946.00, 693.00 | 0.00 |
| Dance corner 4 | 526, 759 | 526.00, 759.00 | 0.00 |
| West bar stools approach | 1156, 465 | 1156.00, 465.00 | 0.00 |
| DJ steps approach | 454, 597 | 454.00, 597.00 | 0.00 |

### Re-import and files

Blender 5.2.3 started with an empty scene and imported the GLB for one 1920 × 1080 EEVEE still, using eight samples and the source’s Standard color transform and world color. EEVEE reported shadow-buffer pressure of up to 2,593 pages against its 2,048-page allocation, so some shadows may be missing in that still. The initial exporter resolved the actual JPEG files by URI on this machine. The delivered GLB embeds those exact bytes. Independent clean re-imports matched all 54 decoded images, 46 material texture bindings and 2,582 objects, including mesh coordinates, normals, UVs, face indices, transforms, lights and camera. Browser frame rate and shadow behavior were outside this model check. [Re-import comparison](blender/m36/reimport-equivalence.json)

| File | Bytes |
|---|---:|
| club.glb | 37,122,664 |
| camera.json | 907 |
| lights.json | 470,321 |
| club3d-export.blend | 6,845,800 |
| club3d-reimport.png | 3,082,390 |

The original M32 file retained SHA-256 `e9970105164959bd0bca78676de795c203461ed756a67a26fb8337313b1022e0`. The assets and still are local for review.
