# NOTES-L2: blockouts of the owner's four life picks (10 Dec 2026)

Opus 5.5 subagent, brief `briefs/OPUS-L2-life-picks-blockouts.md` (Codex at 90%, so Opus does the work Sol would do).
Blockout only: plain boxes, lines, arrows and labels. No styled art, Blender, page or server changes.

- `drafts/l2/club-blockout.png`: C1 conga line, C2 janny spill, drawn over a dimmed copy of
  `reviews/life-pass-1/gemini-club.png`.
- `drafts/l2/beach-blockout.png`: B1 party yacht, B2 coconut cart, drawn over a dimmed copy of
  `reviews/life-pass-1/gemini-beach.png`.
- `drafts/l2/make-blockouts.py` redraws both. It needs PIL, which isn't installed in this PC's Python. I ran it with
  an existing local Python venv outside this project, read only; nothing was installed.

**Scale.** Both stills use the rooms' rest cameras: the club is centered on (960, 540) at zoom 1.25, and the beach landing view on
(960, 2232) at zoom 1.25 (`landing_view` in beach-j). Every box is drawn at its true **stage** size, so it shows
1.25x larger in the still, as a chatter does. Native 960x540 sizes are half the stage sizes. A chatter's emote is
`personH x K(0.6) x SIZE(1.25)`: **44x44** stage on the club's medallion floor (personH ~59) and **51x51** on the sand
(personH 68).

## Research

The brief says to start with Google Images searches of the owner's exact words. This job had no browser, so I couldn't
look at the image results. These are the queries for the owner or the build job:
[conga line](https://www.google.com/search?tbm=isch&q=conga+line),
[janny spill slip mop](https://www.google.com/search?tbm=isch&q=janny+spill+slip+mop),
[wet floor sign mop slip cartoon](https://www.google.com/search?tbm=isch&q=wet+floor+sign+mop+slip+cartoon),
[party yacht passing](https://www.google.com/search?tbm=isch&q=party+yacht+passing),
[coconut cart vendor](https://www.google.com/search?tbm=isch&q=coconut+cart+vendor).
I used web search instead:

- **Conga.** A single-file line in which each dancer holds the shoulders or hips of the one in front. The step is
  **1-2-3-kick**, and the kick alternates legs.
  ([Wikipedia](https://en.wikipedia.org/wiki/Conga_line), [Library of Dance](https://www.libraryofdance.org/dances/conga/),
  [Dance Bibles](https://dancebibles.com/conga-line/)).
  Miami holds the world record: 119,986 people at Calle Ocho, 13 Mar 1988
  ([Guinness](https://guinnessworldrecords.com/world-records/69605-longest-conga-line)). That makes the conga a fair
  Miami beat.
- **Wet floor.** Staff go to the spill at once and keep people away. The sign goes on the wet patch, then the patch is
  mopped and the sign removed afterwards ([Cincinnati Insurance](https://www.cinfin.com/cincinnati-insurance-resources/property-and-liability/wet-floor-slip-fall),
  [HSE](https://www.hse.gov.uk/cleaning/topics/slips.htm), [CMM](https://cmmonline.com/articles/what-facility-pros-should-know-about-safety-signs)).
  US signs are yellow A-frames and often bilingual, "Caution Wet Floor / Cuidado Piso Mojado"
  ([Office Depot](https://www.officedepot.com/a/products/3680601/Boardwalk-Caution-Safety-Sign-For-Wet),
  [Staples](https://www.staples.com/product_1173835)).
- **Party yachts.** Miami party boats leave Miami Beach Marina or Bayfront Park and pass South Beach. They run as open-air
  clubs with party lights at sunset and after dark, color lights the guests can pick, and 8-speaker sound
  ([miami.gov](https://www.miami.gov/Government/Buy-Miami/Buy-Miami-Discount-Listings/South-Beach-Party-Boats),
  [letsbatch](https://letsbatch.com/experiences/519ffd4e-2b07-42f6-a664-00fdf69bfba9),
  [AAA](https://aaa.com/tripcanvas/thing-to-do/miami-party-boat-with-open-bar%2C-dancing-%26-skyline-views-15081P421),
  [sailo](https://sailo.com/boats/Miami_Beach_FL/Motor/rental_boat_50933)). Common charter sizes are 55 ft flybridges
  and 75 ft yachts ([tagvenue 55' flybridge](https://www.tagvenue.com/us/rooms/miami/64693/ocean-view-yacht-charters/55-flybridge?event-offer=birthday)).
  Swim buoys keep boats away from the swimmers
  ([Miami Beach water quality](https://www.miamibeachfl.gov/water-quality/water-quality-miami-beach/)). Kiteboards
  have to stay 300 ft out ([Ocean Rescue](https://www.miamibeachfl.gov/city-hall/fire/ocean-rescue/)). So the yacht
  passes beyond the paddleboarder, never through the waders.
- **Coconut vendors.** Miami's coconut sellers push a cart of green coconuts, cut the top off and add a straw
  ([Saveur, Flagami](https://www.saveur.com/dispatch-miamis-juice-and-cuban-food-mecca/),
  [Miami New Times, Coconut Grove market](https://www.miaminewtimes.com/food-drink/the-faces-of-the-coconut-grove-farmers-market-8539902/),
  [Edible South Florida](https://ediblesouthflorida.ediblecommunities.com/food-thought/coco-man)). I found no source
  for a named vendor on South Beach itself, so the cart is generic: pushcart, parasol, a pile of green coconuts, a
  cooler.

## What the code already uses (read only)

Club (`club/index.html`, `art/pack-m/scene.json`):

| Area | Stage px |
|---|---|
| Medallion | about (1050-1300, 600-710), center ~(1175, 655) |
| High table 3 | blocks (1245-1320, 680-730), at the medallion's lower right |
| Dance floor | (378,606), (756,552), (946,693), (526,759) |
| Doors | middle (815,468), east (952,431) |
| Bar-stair pillars | blocked at x 1100-1138 and 1262-1300, y 510-546 |

- The fight runs at `openPoint(1050,640)` and quickdraw at `openPoint(1250,700)`, both on or next to the medallion.
  Shows run one at a time through the event director (small shows every 3-6 min, the party every 12-20 min).
- Dance zoom: 5 or more dancing-emote chatters for 3 s.
- Combo cheer: 4 or more chatters post the same emote within 10 s, with a 30 s cooldown.
- Jannies: `JAN_MIN` 2 by default, up to 6, with `mopStrokes`.
- The beat is 118 BPM.

Beach (`club/beach.js`, `beach-life.js`, `art/beach-j/scene.json`, `art/life-a/`):

| Item | Stage px |
|---|---|
| Arrivals from the beach access | (904, 1846) |
| Tower cabin | (950-1168, 1878-2046), piers to ~2075, stairs to (1012-1078, 2130) |
| Bonfire | (1053, 2238) |
| Boombox | (1259, 2234), dance marks (1131-1360, 2069-2340) |
| Wading spots | x 598-1164, y 2419-2459 |
| Paddleboarder lane | y 2564, x 120-1800, at 10-18 px/s, at least 60 s apart |
| Splash | x 260-1680, y 2500-2650 |

- The paddleboarder sprite is 86x42 stage (rider ~32 px tall), so the open water is drawn at about **18 px per meter**.
- Beach show centers:

  | Show | Center (stage px) |
  |---|---|
  | Duel | (1552, 1896) |
  | Dear Leader | (608, 1892) |
  | Limbo | (824, 2173) |
  | Bonfire party | the fire; its gather marks reach (1023, 2137) |

---

## C1: conga line across the medallion floor

**What.** A new mascot leader comes out with maracas. 3-10 chatters line up behind it, hands on shoulders, and the line
snakes twice round the brass medallion on the beat (1-2-3-kick). It then cuts across the middle and breaks up with
one big kick.

**Size.**
- Leader: a 64x72 stage cell (32x36 native), figure about 56 px tall, a little taller than a chatter, like the raccoon
  server's 62x54.
- Followers: the chatters themselves at 44x44, spaced **38 px** along the path, so they overlap a little and read as
  holding on.

**Path and spots (stage px).**

| Point | Where |
|---|---|
| START | the bar-stair foot (1190, 572); the leader walks there from the east door (952, 431) |
| Loop, clockwise on screen | (1190,572) (1290,590) (1345,628) (1322,664) (1236,674) (1150,712) (1060,708) (1000,672) (1000,626) (1080,588) |
| Cut across | (1322,664) to END (1170, 650) |

- The loop is about 800 px. It keeps about 20 px off high table 3 and more than 80 px off the dance floor.
- Speed is about 40 px/s: steps on beats 1-3, kick on 4. At 118 BPM a bar is 2.03 s and moves about 80 px.
- Timing:

  | Phase | Time |
  |---|---|
  | Gather (the leader beckons, followers walk to their slots) | ~8 s |
  | Two laps | ~40 s |
  | Cut across | ~4 s |
  | Break-up | ~4 s |
  | **Total** | **~55 s** |

**Trigger.** The club takes no chat commands. The conga starts from any of three things, with an 8 min cooldown:

1. **Dance combo.** 4 or more chatters post the same *dancing* emote (`DANCE_RE`) within 10 s. This is the existing
   combo window, so the conga is the combo's bigger payoff, at most once per 8 min.
2. **Event director.** The conga joins the small-show rotation (automatic: `small: true`, every 3-6 min). It needs at
   least 4 free chatters in the club.
3. **Panel.** Run event → "Conga line". It fills missing places with the nearest free chatters, as `fillRole` does, and
   stand-ins only if fewer than 3 are in the room.

**How chatters take part.**
- First in: the combo posters, then the nearest free chatters wearing a dancing emote, then the nearest free chatters,
  up to 6 at the start.
- While it runs, anyone who posts a dancing emote, or the combo emote, latches on at the tail, up to 10.
- Followers hop on beats 1-3 and tilt into the kick on 4, page-side, with no new chatter art.
- Chatters near the loop who don't join cheer (`cheerUntil`). The DJ sheep hypes for the length of the conga.

**Yields.**
- It is a show, so it never overlaps the fight, quickdraw, reeducate, the leader arrival, the DJ welcome or the dance
  party.
- A camera key or a panel camera command ends it, as with other shows. The camera holds the medallion at about z 1.6.
- The beach trip ends it at once: the line releases, then the trip departs.
- Dance zoom doesn't arm during it. Dancers aren't pulled off the dance floor if fewer than 5 would stay.
- C2 doesn't start during the conga. Jannies never join; they keep mopping off the loop.
- It never runs at the beach.

**Sprite frames for a later Blender build (leader only).**

| Clip | Frames | Facings / fps |
|---|---|---|
| conga walk (step-step-step-kick) | 8 | SE, SW, NE, NW; 8 fps, locked to the beat |
| maraca shake idle | 6 | |
| beckon ("join me") | 8 | |
| final kick and bow | 8 | |

- Optional: two tiny glove hands, 4x3 native, laid on each follower's shoulders, so "hands on shoulders" reads at
  stream size.

**Leader mascot options** (an animal, no real people; the sheep DJ and the cat bartender stay at their posts):
1. **American alligator with maracas** (recommended). It's Florida's own, its long body naturally reads as the head of
   a line, and nothing in the cast looks like it.
2. **Scarlet macaw with maracas.** A Little Havana and Jungle Island color note, the most readable red in the room.
3. **Roseate spoonbill.** A pink Florida native, but close to the flamingo skater outside.

**Open questions for the owner.**
1. Leader: (a) alligator (recommended), (b) macaw, (c) spoonbill?
2. How often: (a) dance combo + event director, cooldown 8 min (recommended), (b) dance combo only, (c) panel only?

## C2: janny spill, slip and mop

**What.** A chat spike knocks a drink out of a chatter's hand on the main walkway. The next walker to cross the puddle
slips: feet out, sits, gets up. The nearest janny (a cpMOP penguin) comes over with a yellow wet-floor sign, sets it on
the puddle and mops it away. Then the sign goes too.

**Size.**

| Piece | Stage px | Native |
|---|---|---|
| Puddle | 64x24 | 32x12 |
| Splash | 40x28 | 20x14 |
| Wet-floor sign | 22x34 | 11x17 |
| Slipping walker | 44x44 (the chatter, rotated page-side) | |
| Janny | ~50x52 (his emote + mop) | |

**Path and spots (stage px).** The walkway is the stream from the middle door (815, 468) and the east door (952, 431),
past the truss, down to the floor.

| Spot | Where |
|---|---|
| **P1 (955, 560)** | the main one, the door crossing |
| P2 (1060, 640) | west edge of the medallion |
| P3 (1385, 612) | the walk to the east booths |

- All three are off the dance floor.
- Pick the spot nearest to where the spiller stands.
- In the drawn case, the janny goes from his patch to the sign spot (930, 590), then to his mop spot behind the puddle
  (962, 538), and mops in strokes across it (`mopStrokes`, centered on the puddle).
- While the sign stands, a 90x40 ellipse round puddle and sign is blocked in the floor mask, so walkers route round it.

**Trigger.** A **chat spike**: messages from DGG and Kick together, counted over a rolling 10 s.
- At least **15 messages from 8 or more different chatters**, and at least **2.5x** the average 10 s count over the
  last 5 min.
- At most one spill per 6 min. Club only.
- Not while a show, the conga, the beach trip or the ending runs. A camera follow doesn't block it.
- Panel: Run event → "Janny spill".

**How chatters take part.**
- The spiller is the nearest drink-carrier (about half carry one of the six drinks) who chatted during the spike. If
  there is none, the nearest walker on the walkway.
- Their drink sprite drops, with a small splash.
- The slipper is the first non-janny walker whose route passes within 26 px of the puddle before the sign is up. If
  nobody crosses within 6 s, the spiller slips.
- Slip, page-side, ~2 s: a 0.35 s slide forward 18 px and a 70 degree tip back, sits 1.2 s with a float ("!" or
  "OOF"), and gets up in 0.5 s.
- Chatters within 150 px turn and cheer.
- The janny says nothing new. The existing o7 salutes from nearby chatters fire when he arrives.
- Timing:

  | Phase | Time |
  |---|---|
  | Spill | 0 s |
  | Slip | 1-6 s |
  | Janny arrives (1.3x walk speed) | 6-12 s |
  | Mops; the puddle shrinks in 4 steps | ~10 s |
  | Sign picked up | 3 s later |
  | **Total** | **~25 s** |

**Yields.**
- Never starts during shows or the conga. If a show starts mid-gag, the puddle and sign stay until the janny finishes:
  the janny isn't in the show's cast.
- If no janny is on duty (`JAN_MIN` 0), a stand-in janny walks in from the nearest door, as `janDuty` does, and leaves
  after.
- The director may peek at the puddle for 7 s at z 2.2, only if Auto is on and nothing else holds the camera.

**Sprite frames for a later Blender build.**

| Piece | Frames |
|---|---|
| Puddle | 4 shrinking sizes, 32x12 to 10x4 native, with the club's exaggerated floor reflection |
| Drink splash | 6, 20x14 native |
| Wet-floor sign | standing; carried, 9x14 native, shown beside the janny's emote; unfolding, 3 |
| Stars over the slipper (optional) | 6, 16x8 native |

- At 11x17 native the sign can't hold readable text. Use the yellow A-frame with the slipping-man pictogram; the
  bilingual wording only shows on a close-up variant.

**Open questions for the owner.**
1. How often: (a) at most once per 6 min, on a spike (recommended), (b) at most once per 15 min, (c) panel only?
2. Who slips: (a) the next passer-by, else the spiller (recommended), (b) always the spiller, (c) nobody slips, only
   the spill and the mop?

## B1: party yacht passing on the beach's ocean

**What.** A two-deck party yacht cruises along the beach's ocean, beyond the paddleboarder, with string lights, a
bimini flybridge and silhouettes dancing on deck. Notes rise from it, visual only (the beach has no sound). A V wake
trails behind, and a few seconds later the wash rolls up to the shore.

**Size.**

| Piece | Stage px | Native |
|---|---|---|
| **Whole yacht** | **340x130** | 170x65 |
| Hull, waterline to deck | 340x46 | |
| Main cabin | 210x40 | |
| Flybridge and bimini | 140x44 | |
| Deck dancers, 6 | 12x30 each | |
| Wake V | ~320x80 behind the stern | 160x40 |

- At the open water's scale (~18 px/m), 340 px is a **60 ft (18 m)** charter yacht, the common Miami party-boat size.
- Against the scene: the yacht is 4x the paddleboarder (86x42) and 6.7 chatters long (51 px each).

**Path (stage px).**
- Lane at **waterline y 2625**, horizontal like the paddleboarder's lane.
- It enters off frame at x -200 and exits at x 2120, or the other way round; pick a direction at random per pass.
- At the rest view the frame shows x 192-1728 and y down to 2664, so the hull sits just above the frame's bottom edge.
  The boat's top (y 2495) stays below the waders' marks (y 2419-2459). The ocean is the foreground in this camera,
  so "farther out" means lower on screen.
- About 65 px/s (~7 knots): about 30 s in frame, 36 s edge to edge.
- Wash: 3 lines leave the wake and reach the wet band about 6 s after the stern passes each x.

**Trigger.**
- A timer at the beach only: `Beach.mode === 'beach'`, landed, not scrolling, not the ending.
- First pass 90-180 s after landing, then every 6-10 min.
- Panel: Run event → "Party yacht".
- No chat trigger is needed: it is background life that chatters react to.

**How chatters take part.**
- Waders, and chatters standing within 120 px of the waterline, turn toward the yacht and cheer or wave
  (`cheerUntil`) while its center is within ±350 px of them in x.
- When the wash arrives, waders bob 2.5x higher for 2 s (`wadePose` amplitude). The sanderling flock runs up from
  the wash.
- Cheap extra: the lifeguard's binoculars turn to the yacht.

**Yields.**
- Paddleboarder: they share the water. The paddleboarder doesn't start while the yacht is out, or for 20 s after. The
  yacht waits for a running paddleboarder to finish.
- Splash: no conflict.
- The ending: the yacht never starts once the ending is asked for, and is hidden at once if the ending starts mid-pass.
  The ending video has its own sailboat.
- Trip back to the club: the yacht is hidden with the beach.
- Beach shows, the bonfire party and the boombox: no conflict. The yacht keeps passing, and the shows' cast doesn't wave.
- No camera move by default.

**Sprite frames for a later Blender build.**

| Piece | Frames |
|---|---|
| Yacht cruise loop, 170x65 native | 8 (bow slap, flag flutter, string-light chase), both directions rendered for the sunset light |
| Deck dancers | 4-frame bounce on the beat, 6 silhouettes, 6x15 native each (or baked into the loop at 118 BPM) |
| Exaggerated reflection strip under the hull | 8, wobbling, the club look |
| Wake V | 6-frame loop, 160x40 native |
| Wash lines | 3 sprites, 100x8 native, 8-frame travel |

**Open questions for the owner.**
1. Size: (a) 340x130, a 60 ft yacht at the paddleboarder's scale (recommended), (b) 520x200 at the props' scale
   (umbrellas, tower): it would fill the foreground and hide the waders, (c) 220x85, a small cabin cruiser?
2. On deck: (a) faceless dancing silhouettes (recommended), (b) 3-4 real chatters ride along wearing their emotes?

## B2: coconut cart vendor

**What.** A new mascot vendor pushes a coconut cart with a parasol onto the sand and calls "COCO FRÍO!" (a float, no
sound). It stops twice. At each stop up to three chatters queue, and each gets a green coconut with a straw, carried
like the club's drinks.

**Size.**

| Piece | Stage px | Native |
|---|---|---|
| Cart with parasol | 96x96 | 48x48 |
| Cart body | 96x44 | |
| Vendor | 50x62 | 25x31 |
| Queue | 3 chatters, 51x51 each | |
| Coconut prop for chatters | 22x24 | 11x12 |

**Path and spots (stage px), as drawn.**

1. IN by the beach access, like the chatters: (904,1780) to (904,1846).
2. Down the open gap left of the tower, (935,1925) to (940,2040).
3. **STOP A (900, 2140)**, the main stop, ~90 s. The vendor is at the cart's east end (957,2137). The queue is
   (846,2172), (832,2214), (820,2256), the open-sand 9-11 column. This is the "empty mid-center sand" Gemini named,
   between the court, the tower stairs and the bonfire.
4. Back up the gap, then east behind the tower roof along y 1925. It passes behind the cabin for about 3 s.
5. **STOP B (1265, 1925)**, right of the tower, ~60 s. Vendor (1322,1922), queue (1262,1972), (1222,1994),
   (1184,2016).
6. OUT east along y 1925 to x 1840, off frame.

- Speed ~35 px/s. Travel is ~1,400 px, about 40 s. The whole visit is about 3.5 min.
- The cart crosses the arrivals' column (open-sand 1-4): it stops for up to 3 s, then walkers within 40 px step aside.
- While the cart stands, the overflow points under it are marked taken.

**Trigger.**
- A timer at the beach only, landed and not ending: first visit 3-5 min after landing, then every 8-12 min.
- Panel: Run event → "Coconut cart".
- No chat commands.

**How chatters take part.**
- At each stop the vendor calls; that is the cue. Anyone who chats within 30 s of the call and isn't busy (court,
  bonfire, boombox dance, wading, show) walks over and queues, nearest first, up to 3 at a time.
- If nobody chats, the 2 nearest idle open-sand or overflow chatters come.
- Each customer stands at the front for ~4 s: the vendor chops, hands over, and a "+1 coco" float shows. The customer
  walks back to their own spot carrying the coconut for 60 s.
- The beach gulls (ground area 620-1020, 2150-2340) can hop toward stop A and fly off when walkers come, using the
  existing gull behavior.

**Yields.**
- Doesn't come during a beach show (duel, Dear Leader, limbo, the bonfire party), the trip or the ending.
- If a show starts while it's stopped, the queue is released (the show may take them). At A, during limbo or the party
  (whose marks reach (1023,2137)), the cart packs up and rolls on to B. At B, during the duel, it leaves east at once.
- Hidden at once when the ending starts.
- Boombox dancers, raking jannies (1445,2185 / 1606,2174) and the volleyball court: no overlap.
- An optional director peek at A for 7 s at z 1.8.

**Sprite frames for a later Blender build.**

| Piece | Frames |
|---|---|
| Cart: rolling (wheels) | 4 |
| Cart: parasol flutter, on the shared wind | 4 |
| Cart: still pose | 1 |
| Cart: pile of green coconuts and a small cooler | in the art |
| Vendor: push-walk | 8, facing W and E (and SW/NE for the gap) |
| Vendor: idle | 6 |
| Vendor: call | 6 |
| Vendor: chop and hand over | 8 + 6 |
| Coconut with straw (chatters' prop) | 1 |

**Vendor mascot options** (not the sheep, cat, raccoon, frog, ibis, flamingo, pelican or penguins):
1. **Green iguana in a straw hat** (recommended). A Miami-famous animal, with a readable spiny, long-tailed silhouette
   and a green that matches the coconuts.
2. **Florida manatee in a sun hat** (Gemini's pick). A big round shape that reads at small size, but a sea animal
   pushing a cart on sand is a stretch.
3. **Loggerhead sea turtle in a straw hat.** It nests on Miami Beach, but its slow shape reads close to the manatee
   gag.

**Open questions for the owner.**
1. Vendor: (a) iguana (recommended), (b) manatee, (c) sea turtle?
2. Stops: (a) two, A in the middle sand and B by the tower (recommended), (b) only A, (c) roams with three short stops?

## Check

- I looked at both PNGs at 1920x1080. Every label is 19-30 px bold on a dark plate and readable at full size. Boxes
  follow the rest-camera transform, so they show at true stage size x1.25, the scale the chatters in the still have.
- Both stills are dimmed to 58% so the boxes read.
- Not checked live: no server, browser or GPU was used. All coordinates come from `scene.json`, the manifests and
  the page code.

STATUS: DONE
