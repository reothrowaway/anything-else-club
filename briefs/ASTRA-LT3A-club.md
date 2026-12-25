# ASTRA-LT3A: the club: Crossfade, and the lights-down rotation

First read `briefs/ASTRA-LT3-lighting-build.md` (rules for all). Worktree `wt/lt-club`, port 18780, pictures in `qa/lt-club/`, notes `NOTES-LT3A.md`.
Code: `club/3d-test.js` (materials, floor, mirror, bloom and final pass, `stepParty` call), `club/3d-party.js` (the dance floor lights), `club/3d-details.js` and `club/3d-life.js` (small lamps, string lights, halos), `club/3d-vehicles.js` only if needed.
Targets: `club-3.png` (lights up), `lightsdown-1.png`, `-2`, `-3` and `sheet-lightsdown.jpg`.

## 1. Lights up: Crossfade (always)
Beams from both truss stands meet above the dance floor. The back wall, floor and sidewalk no longer share one bright violet fill: a darker room with magenta edges, booths and stage picked out, richer reflections on floor and street.
The beams are calm here (slow drift), clearly weaker than with the dance floor on.

## 2. Lights down (the panel's "Activate dance floor", setting `partyLights`)
When it is switched on, the house lights go down over about a second, together with the party lights coming up, and back up when it is switched off (from wherever the blend is). Levels per light group: the table in `NOTES-LT1.md`, "LT2".
House lights are all of the club's own: neon trim, sign, shells, door fins, canopy, shelves, lamps, string lights, window glow, booths, violet fill, **and** their halos, bloom and mirror images on floor and street. Sign and LED screen stay as a low glow.
Three looks take turns while the lights are down: **Blue crossing, Amber orbit, Split signal**, each with its own floor pattern, beam colors and aim, mirror-ball glints and floor reflections as in its draft. Each holds about 40 s and melts into the next over about 5 s.
The look comes from the shared clock (as the beat does), so every open page shows the same one. `?downlook=1|2|3` holds one, for checking.
- Guests on the floor take its colors as they do today; guests elsewhere are a bit darker with some of the light from the floor on them, still easy to see.
- Quickdraw fades the party lights out today: the house lights come up with that, so the duel looks as it does now. Fireworks, rain and shows work in both states.
- At the beach the button keeps doing what it does today (light ring at the fire). When the camera leaves the club, nothing jumps.
- The city, bay and street fall back a little (about 65 %), the street lamps stay on.
- No flashing: slow movement, no brightness pulses over large areas.

## Done when
1. Beside `club-3.png` the live wide view has the same mood: darker room, beams crossing over the floor, magenta and violet reflections. 2. With the button on, the dance floor is the light source of the room, and each look is recognizable from its draft in a small picture.
3. No leftover: no halo, bloom or reflection of a lamp that is off. 4. Guests at the bar and booths can still be made out with the lights down. 5. Zoomed in 4x on dance floor, bar and booths it holds up. 6. `?lighting=old` is today's picture, button included.

Deliver `qa/lt-club/`: `up.png`, `down-1.png`, `down-2.png`, `down-3.png` (1920x1080, with real chatters, names and bubbles hidden), `zoom-floor.png`, `zoom-bar-down.png`, a strip of 6 frames of the lights going down, and one sheet draft | live for the four looks.
