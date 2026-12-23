# ASTRA-ST1: the club's static objects redesigned. ImageGen drafts only (owner, 22 Dec 2026)

Read `AGENTS.md`, `../standby/AGENTS.md`, `../standby/docs/workflows/design.md` (Object, steps 1-3 only) and `research/RESEARCH.md` (the show).
Work in this folder. No server, browser, Blender or page code.

Goal: drafts the owner picks from by number. The picks are then modelled in Blender as real 3D models for the club page (it has a free camera),
so every draft must show a thing that can be modelled.
Owner's words: "you should do another run but this time to redesign static objects on the scene, like for example the watch tower, or the bar,
or the walls or club lights, etc". On the vehicle drafts made the same way (`drafts/vehicles/`, `NOTES-VH1.md`): "these are really good".

## Today (`drafts/statics/today/`)
`club.png` and `club-4k.png` (whole club, fixed isometric camera), `beach.png`, `park.png`. Close crops: `bar.png`, `sign-wall.png`, `window-wall.png`,
`dj-stage.png`, `truss-lights.png`, `lounge.png`, `street-rail.png`. Emotes and penguins in them are chatters added by the page: leave them out.

## The objects
**Two different options each (a and b), the ones the owner named:**
- **1 Watch tower** on the beach (lifeguard tower on stilts, stairs to the front, sheep and cat sign, yellow flag). Miami Beach's towers are famous for wild
  colors and shapes: use that.
- **2 Bar** (round canopy with neon rings, curved counter, bottle shelves, nine stools, stairs).
- **3 Walls**: 3a/3b the sign wall with its two shell doors, 3c/3d the wall with the four arched windows.
- **4 Club lights**: the truss towers with three heads and mirror ball, the globe lamps, the tube sconces, as one family.

**One option each:** 5 DJ stage and console. 6 Jukebox. 7 Dance floor frame and edge. 8 Lounge: round sofas, tables, stools. 9 Street front: brass railing,
pillars, planters, street lamps. 10 Beach umbrellas, towels and loungers. 11 Bonfire with its seats. 12 Volleyball net and court. 13 Shore torches.
14 Dear Leader Park: monument, benches, lamps.

## Must stay the same
- **Place and footprint** of every object, its height within about 15 %, and where people walk, sit, stand and enter: counter, stools, doors, stairs, seats and paths
  stay where they are. Chatters use all of them.
- The camera direction, night neon light in the club, sunset light on the beach, wet floor with over-the-top reflections, crisp pixel art (2x blocks).
- The "Anything else?" neon script and the LED screen: same place, size and wording. The sheep and the black cat stay the mascots. The monument keeps its portrait
  and its exact words: DEAR LEADER PARK / LONG LIVE THE ETERNAL FRIENDSHIP OF DEAR LEADER AND DEAR VICE LEADER.
- No real brands, no likeness of real people beyond the portrait that is there, no "Cringe Crew", no people or emotes in the drafts.

## How
1. Research: image search for each object and for its real setting (Miami Beach lifeguard towers, Art Deco bars and theaters, club lighting rigs). Link the sources, short parts
   list with real sizes for each.
2. Generate each one from its crop, in place. Try again where a result is weak, pick the best yourself. Options a and b must differ in idea, not only in color.
3. Lettering that is off gets another try, not paint-over.

## Done when
1. All drafts are there, and each is clearly better than today: more depth, material, light and character, readable at stream size.
2. Each still has today's place, footprint, seats, doors and stairs.
3. Together they look like one club, and the 3D vehicles would fit beside them.
4. Parts are right and connected. Nothing melts or floats. Lettering is exact.

Deliver in `drafts/statics/`: `1a.png`, `1b.png`, `2a.png` ... `14.png` (large, no labels in the picture), labelled sheets 1920 px wide with **today | a | b** (`sheet-1.jpg` for 1-2,
`sheet-2.jpg` for 3-4) and **today | new** (`sheet-3.jpg` for 5-9, `sheet-4.jpg` for 10-14), and two whole pictures at 1920x1080 made from the stills:
`club-new.png` (your best picks together in the club) and `beach-new.png`. Notes in `NOTES-ST1.md` (sources, parts, prompts, what ImageGen got wrong).
Write only there. ImageGen only, no GPU work, no commits, don't edit `PROGRESS.md`. Stop at a clean point at 90 % Codex weekly usage. End with a `STATUS:` line.
