# V3FX · Fireworks, mirrors and PEPE vs YEE

22 Dec 2026 · `astra-v3fx` · base `f1ea1c67` · Codex session `01a29d5b-1fb7-7111-8b79-9108824289df`

## B · Fireworks

**Shows → Life → Fireworks** sends the same one-off command in either room. A single support event worth at least five units starts the 12-second version. Both chat paths use the existing tier, sub count, donation and Kicks conversions. The threshold applies before the optional supporter size and name treatment. The event never takes the director or show queue. Quickdraw pauses its clock and hides the bursts and wash. Repeated triggers extend the run without duplicating lights.

The annual run starts ten seconds before 1 Jan in America/New_York and lasts through the first minute. A page opened during the interval joins in progress. `?fwtest=1` starts the long run without changing the clock. `?fireworks=0` disables the whole event, including the test. The gap between launches is 990 ms normally and 480 ms for New Year. Each color rises over 290 ms and fades independently. A cyan cat appears among peonies, rings and falling willows.

The same small spark texture sits beyond the skyline, on the blue areas of the four recessed windows and in the live Sunset sky. The default 1.25× camera crops most of the skyline. Use `?widezoom=1` to see the towers. The water, pavement and violet floor use their own existing broken rows. The beach gets the wash on the surf, softer light on the sand and a tint through the existing guest light. No sound, captions or movie changes.

References for the design were the [Biscayne Bay New Year photograph](https://www.reutersconnect.com/item/miami-skyline-on-new-years-eve/dGFnOnJldXRlcnMuY29tLDIwMjY6bmV3c21sX01UMUFOQURMMDAwRjdXRDZH), the [Brickell Key display](https://www.youtube.com/watch?v=3B-UmC_pu7U) and the [Firework Crazy effects guide](https://fireworkscrazy.co.uk/a-guide-to-firework-effects/). I used the descriptions of skyline silhouettes, water reflections and burst shapes. Direct image search was rate limited. All patterns and sprites are original.

## C · Room reflections

The existing floor mirror stores height in alpha after the room's bloom markers. The floor capture skips the thin tile bed so the DJ desk and jukebox reach the checkerboard. One less displaced sample preserves the feet and thin legs. Height fades the upper walls and the light streaks remain separate. The tiles use the same projection, with less reflection during party lighting. `?mirrorroom=0` restores the previous capture and floor.

## 13 and 14

- A pooled sprite shares each moving body's exact frame, including the stopped taxi. The shader folds the image about the sloped tire line, compresses it and breaks it into dim horizontal rows. The pedicab uses its own axle geometry above the existing painted streaks. `?carrefl=0` leaves the original vehicle cards.
- The fight uses a reusable 124×96 canvas with stepped puffs, stars, fists and a compressed floor smear. The same show controls casting, the argument, the cloud, the reveal and cleanup in both rooms. `?fightart=0` keeps the CSS and emoji cloud. The visual reference was the battle cloud in the [BnF guide to comic symbols, page 2](https://bdnf.bnf.fr/uploads/fiches/11.%20Ideograms%20in%20Comics.pdf#page=2).

## Rendering cost

| Change | Additional draws, passes and storage |
| --- | --- |
| B | One two-triangle skyline draw while visible. One 384×96 RGBA8 texture (144 KiB) and matching reusable CPU buffer, created on first play. The sky and windows share it. No added render pass or guest draw. Idle skips particle work, texture updates and the skyline draw. The frame guard and uniform branches remain. |
| C | No extra draw, scene pass or texture. One extra mirror lookup per violet floor or dance tile fragment. |
| 13 | One sprite draw per visible vehicle in the room pass, sharing its original texture. No additional pass. |
| 14 | One DOM canvas during the fight. No extra WebGL draw, pass or texture. |

## Local checks and handoff

The private `qa/v3fx/` folder holds `cmp-B.png`, `cmp-C.png`, `cmp-13.png`, `cmp-14.png`, full 1920×1080 after stills, the six-frame `B-strip.png` and numbered progress stills. Keep these out of the public repo because they include real chat. The comparisons hold the scene and camera in the capture driver. It turns off the fireworks uniforms, restores the old mirror capture and blend, hides the extra vehicle sprites or draws the old cloud at the same mark for the before pictures. The strip samples the long run. No capture overrides ship.

Muted headless Edge through edgeguard, local ports 18783 and 18784, isolated state, real DGG and Kick feeds with `?everyone=1`. Checked the panel command, single Kick gift and DGG mass gift Test buttons, expiry, Quickdraw wait and resume, New Year test, both fights, live Sunset, the beach, passing traffic and a stopped taxi in rain. Miami midnight for 1 Jan 2027 resolved to 05:00 UTC. Checked the long run by advancing only its own elapsed time. The actual calendar rollover and real paid gifts were not observed. All four switches off loaded together. Multiple fresh loads reported no page errors. No OBS or timing run.

This is a local branch handoff. Independent visual sign-off remains open. The sandboxed review runner lacked a login and automatic approval review rejected sending the private chat pictures to a separate external job. No push, merge, deployment or PROGRESS edit.

## Fix 1 · Resting view at 1.25×

22 Dec 2026 · `astra-v3fx` · base `cafe1727` · Codex session `01a29d5b-1fb7-7111-8b79-9108824289df`

The original skyline mostly fell outside the stream crop. Each arch now frames a full shell. A strip behind the roof repeats the display over Ocean Drive. Six gold fountains flank the DJ and follow the back edge of the tiles. The sparks fall, bounce and leave shorter reflections in broken rows. The light on the floor, road and bay follows the visible shells, with overlapping colors blended during New Year. At the beach the same shells break across the water below the shore. Sand and guest light fade inland. Sunset keeps its own original shell paths and timing. The car and fight art are unchanged.

I used the descriptions of [paired indoor spark fountains](https://nyloungedecor.com/rentals/item/indoor-sparklers/) and [night fireworks reflected in the sea](https://commons.wikimedia.org/wiki/File%3ADSC_6222_Dazzling_fireworks_explode_over_the_water_casting_colorful_reflections_across_the_night_sea.jpg) for the staging and reflection shapes.

The `club-moment` listener accepts `{kind:'duelwin', side:'P'|'Y', ms:8000}`. Three volleys, fountain colors and sweeping truss lights follow the winner. Pepe gets green and cyan, Yee gets gold and pink. The event overrides the Quickdraw wait for its own cue. A suspended regular display can resume afterward. The title and camera belong to Quickdraw. `?fireworks=0` also disables this listener.

The furniture blend is 1.95× its previous weight, capped at 0.91 to retain the surface. The neon streaks are added separately. The tiles keep the party fade and broken rows. `?mirrorroom=0` still restores the original floor from before V3FX.

### Rendering cost after fix 1

The active club uses two draws for the roof and stage combined. The six truss heads add 18 quads to the existing party batch, one draw if the rig was otherwise off. The beach uses its existing surface shader. There are no additional scene passes or per-guest draws. A pooled 384×256 RGBA8 texture (384 KiB plus its CPU buffer) supplements Sunset's 384×96 texture (144 KiB). Both use nearest filtering. The fountains reuse 1,920 particle seeds. When idle there is no particle update, texture upload or fireworks draw. The mirror change adds no draws, passes, lookups or textures over the first version.

### Local checks

- `qa/v3fx/cmp-B.png` pairs effects off and on for the club, beach and both winner colors at 1.25×. The driver dispatches the event by hand and holds a centered stand-in title in both frames. Integration with the separate Quickdraw change still needs checking. `cmp-C.png` compares the previous furniture blend against the new one on the same captured room. The original boards are in `fix1/previous/`.
- The full 1920×1080 stills and six-frame `B-strip.png` sit beside the boards. Numbered progress pictures are in `fix1/`. The pictures contain live chat and stay local.
- Used muted headless Edge through edgeguard, isolated state on ports 18783 and 18784, and real chat. Checked fresh loads, the panel cue, both winner events with Quickdraw still waiting, expiry, party lights during a win, New Year resuming, live Sunset and all four switches off. No page errors observed. No timing run or independent review of this revision.

## Fix 2 · Club floor light

22 Dec 2026 · `astra-v3fx` · merged base `c6b8572` · Codex session `01a29d5b-1fb7-7111-8b79-9108824289df`

The violet floor and the raised medallion now receive the same light from four window pools and a pool under the stage fountains. Each window follows its own shell. The fountain pool takes its color and intensity from the six live jets. The pools fade across the room without sampling the dash pattern. The bright reflected streaks keep their broken rows.

The inlay combines a graded violet field and a shared material for the figures and brass. A height and radius check confines the light to the inlay on that shared material. Dark enamel catches less light and the fleece keeps its highlights. The change adds one reusable RGB uniform, no draw, scene pass, texture or per-guest work. The fireworks, truss animation, street, bay, beach and Sunset keep their previous effects.

### Checks on the merged club

- Muted headless Edge through edgeguard, ports 18783 and 18784, 1920×1080 at 1.25×, real DGG and Kick feeds. Used the panel commands for Fireworks and Quickdraw. The latter used the built-in six-second test vote (`?qdvote=6&qdtest=1`) with a lean toward each side in separate runs. The merged show dispatched its own winner event and drew its own title.
- `qa/v3fx/cmp-B2.png` shows the panel burst, Pepe win and a nearest-neighbor 2× crop of the medallion. For each pair the capture driver held the scene at the same instant and switched just the floor and inlay shader expressions back to Fix 1 for the left image. Full-size after frames are `B2-club-after.png` and `B2-win-after.png`. Progress shots are in `fix2/`. Keep the captures private because they contain real chat.
- As a brightness check, sampled every fourth pixel along each axis in the floor area, excluding the medallion and identical pixels. Mean 8-bit luma went from 117.0 to 119.6 in the burst and 133.1 to 135.1 in the win. The stronger color near the bar falls off toward the front rail.
- The uninterrupted Yee round finished at 1.25× with the light and fountains off. Also checked all four rollback switches together. Multiple fresh loads passed without page errors. No timing run or separate visual review.
