# ASTRA-VH1: vehicles remade, and more of them. ImageGen drafts only (owner, 22 Dec 2026)

Read `AGENTS.md`, `../standby/AGENTS.md`, `../standby/docs/workflows/design.md` (Object, steps 1-3 only) and
`research/RESEARCH.md` (the show). Work in this folder. No server, browser, Blender or page code.

Goal: drafts the owner picks vehicles from by number. The picks are then modelled in Blender as real 3D models for the club's street
(the page has a free camera), so every draft must show a thing that can be modelled.
Owner's words: "want you to remake the vehicles, and add more, as always drafts by imagegen".

## Today (`drafts/vehicles/today/`)
- `sheet.png`: the five vehicles now, 3x. One plain sedan shape, recolored for car, taxi and police, a scooter, a pedicab.
- `street-1.png` to `street-6.png`: the club page with them on the street (1920x1080, fixed isometric camera), `strip.png` crops of it.
  A sedan is about 180x90 px there, the scooter 78x68, the pedicab 142x128. Two lanes: the near one drives to the upper right (check
  the direction in the stills), the far one to the lower left. Miami at night, wet road, neon reflections.

What is weak: flat bodies with two tones, no interior, no chrome or trim, no driver, tiny wheels, all cars the same, nothing Miami, and little
of the over-the-top neon reflection that the rest of the club has.

## The vehicles
**A. Remakes (1-5):** 1 car: a 1950s Miami convertible, top down, two-tone pastel with chrome and tail fins. 2 taxi. 3 police cruiser ("COP SLOP" on
the door, a wink from the show). 4 scooter with rider. 5 pedicab with driver, passengers, canopy and string lights.

**B. New (6-17), your research may improve a choice, say so in the notes:**
6 low, wedge-shaped 1980s supercar in white or hot pink. 7 lowrider with underglow that can bounce. 8 stretch limo for **DEAR VICE LEADER** with small
flags. 9 open-top party bus with neon, dancers' places empty. 10 Cuban coffee and sandwich food truck (**CAFECITO**). 11 ice cream truck with a big cone.
12 lifeguard pickup with rescue board and beacon. 13 pastel surf van with boards on the roof. 14 golf cart with string lights. 15 big cruiser
motorcycle with sidecar. 16 fluffy sheep delivery van: the show's sheep mascot as a giant woolly shape on the roof (sign **BAA EXPRESS**). 17 tow truck
with amber beacons, hauling a jet ski.

## How
1. Research: a Google Images search for each vehicle and for Miami's Ocean Drive at night. Link the sources. Short parts list with real sizes for each.
2. Generate with today's street stills as the reference for camera, light and pixel look. Try again where a result is weak, and pick the best one yourself.
3. If ImageGen is off on lettering, fix it by another try, not by drawing over it.

Must stay the same: the camera direction, the club, the wet street, night neon light, crisp pixel art (2x blocks, as the stills), the vehicles'
place on the two lanes. No real brands, logos or badges, no likeness of real people. No "Cringe Crew". Drivers and riders are simple generic figures.
Write only in `drafts/vehicles/` and `NOTES-VH1.md`.

## Done when
1. All 17 are there, each clearly a different vehicle at stream size (about 180 px long for a car).
2. Every one is seen from the club's camera direction, stands on its wheels, and its parts match the photos. Nothing melts or floats.
3. Sizes are right to each other and to the people and the crosswalk: limo and bus longer, scooter small.
4. Reflections and lights are as bold as the club's: chrome catching neon, lit interiors, head and tail lights, a mirrored copy on the wet road.
5. The lettering is spelled exactly as given.
6. The street picture still looks like the club.

Deliver in `drafts/vehicles/`:
- `01.png` to `17.png`: one picture for each vehicle, large, on a plain dark wet road, from the club's camera, no labels in it.
- `sheet-remakes.jpg` (today | new, for 1-5) and `sheet-new-1.jpg` (6-11), `sheet-new-2.jpg` (12-17): labelled with number and name, 1920 px wide.
- `street.png`: one 1920x1080 still of the club's street with four or five of them at their right size on the two lanes, made from a street still.
- `NOTES-VH1.md`: sources, parts lists, prompts, what ImageGen got wrong.
Limits: ImageGen only, no GPU work, no commits, don't edit `PROGRESS.md`. Stop at a clean point at 90% Codex weekly usage. End with a `STATUS:` line.
