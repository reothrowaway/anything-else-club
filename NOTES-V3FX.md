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
