# ASTRA-LT1: better lighting for the club, park, beach and Sunset. ImageGen drafts only (owner, 25 Dec 2026)

Read `AGENTS.md`, `../standby/AGENTS.md` and `../standby/docs/workflows/design.md` (Object, steps 1-3 only). Work in this folder. No server, browser, Blender or page code.

Goal: three lighting drafts of each place, twelve pictures, that the owner picks from by number. The picks are then built in the live three.js page.
Owner's words: "take one screenshot each of the club, park, beach and sunset, prompt astra to use imagegen to make the lighting better, it should make 3 images of each,
after that post them here and i'll choose which ones you need to pursue".

## Today (`drafts/lighting/today/`, 1920x1080 from the live page): use these as the ImageGen inputs
- `club.png`: night, neon. `park.png`: the park between the club and the beach, at sunset. `beach.png`: sunset from above. `sunset.png`: the ending, sun on the horizon.
- Chatters were taken out. What they left behind (faint ghost reflections on the club floor, small dark ovals on the sand and paths) must not be in the drafts.
- `*-with-chatters.png` only show how busy the places get. Never give them to ImageGen (they contain faces of real people).

## The drafts
For each place **three different lighting ideas** (1, 2, 3), not three strengths of one idea. Think like a lighting designer: where the main light comes from and its color, warm against cool,
pools of light and real darkness between them, light that lands on the things near it (floor, sand, palms, walls), shadows with one clear direction, rim light, glow, haze or shafts, light in the
water and in wet surfaces. First write down in a line or two what is weak in today's picture, then let each idea fix it its own way.
The time of day stays: club at night, the other three at sunset or the last light after it.

## Must stay the same
- **Only the light changes.** Camera, framing, layout, every object, its place, shape and size, and the pixel art (2x blocks, crisp edges) stay. No new objects except light itself.
- The look the owner loves: over-the-top reflections in floor, street and water. Never less than today.
- It must stay readable with 40 to 60 small emotes walking around: no black areas where people walk, no glare over them.
- Lettering exact: "Anything else?" on the club sign, DEAR LEADER PARK / LONG LIVE THE ETERNAL FRIENDSHIP OF DEAR LEADER AND DEAR VICE LEADER on the monument. The LED screen may show today's text.
- The monument's portrait isn't redrawn: put today's portrait pixels back in afterwards (tinted to the new light if needed). No other people, no emotes, no brands.

## How
1. Short image research per place (real night clubs, parks at dusk, Miami Beach at sunset, pixel art with strong light). Link the sources.
2. Generate each draft from today's picture, look at it beside today's, and try again where the layout moved, things changed shape or the light is weak.
3. Every draft must be something a real-time three.js page can do: light baked into the models, light pools, shafts, glow, shadows, color of sky and fog, reflections. Say how in one line each.

## Done when
1. Twelve pictures, each clearly better lit than today at first glance.
2. The three of one place are easy to tell apart as small pictures.
3. Laid over today's picture, buildings, props, paths and shoreline are in the same place.
4. Lettering is right and nothing melted.

Deliver in `drafts/lighting/`: `club-1.png` ... `sunset-3.png` (1920x1080, no labels in the picture) and one sheet per place, `sheet-club.jpg`, `sheet-park.jpg`, `sheet-beach.jpg`,
`sheet-sunset.jpg`: 1920x1080, 2x2, labelled **today | 1 | 2 | 3** with a short name for each idea, under 2 MB. Working files in `drafts/lighting/work/`.
`NOTES-LT1.md`: what is weak today, per draft the idea in one or two sentences and how to build it, your pick for each place, sources, prompts, what ImageGen got wrong.
Write only there. ImageGen only, no GPU work, no commits, don't edit `PROGRESS.md`. Stop at a clean point at 90 % Codex weekly usage. End with a `STATUS:` line.
