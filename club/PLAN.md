# Anything Else? club: plan to match the DinkDonk lobby (6 Dec 2026)

Owner, 6 Dec 2026: "the idea is to be the same as dinkdonk, so start on everything that encompasses that".
Live prototype: https://club.2-29-56-208.sslip.io/ (deploy: `bash mrmouton/club/deploy/deploy.sh`; open pages reload
themselves within 30 s). Reference: `../standby/lobby.html`, `../standby/docs/lobby.md`, `../standby/docs/art-pipeline.md`.

Rules that carry over: real chat only (no demo chatters); keep full render resolution; art by Astra (research ->
ImageGen -> Blender -> independent Opus review), page work by Claude; no likeness of real people (the sheep and the
black cat are the hosts' stand-ins); MrMouton = "Dear Vice Leader", Destiny = "Dear Leader"; GSN acronym only; no
"The Cringe Crew".

| # | Piece | DinkDonk lobby has | Club today | Who | Status |
|---|---|---|---|---|---|
| 1 | Blender scene | `out10t` pack from a .blend, fixed iso camera | Blender scene, render-03 at 960x540 | Astra M06 | done |
| 2 | Art pack | base + light/mist layers, video loops, @2x for zoom, SHA-256 manifest | pack-e live: M10 reflections look (base, 164 depth, 215 lights with their reflections, doors, 133 loops, 6 sweeps, traffic) | Astra M07/M10/M15 | done 6 Dec 2026; pack-i live 7 Dec 2026 (look-01: LED dance floor, medallion, mirror ball, bouncer + rope, cafecito vendor, sparkler bottle, limbo set, record crate, lime press, dominoes, drinks; pack-h rollback) |
| 3 | Depth | walkers sorted against prop layers | polygon cut-outs of the picture (M04) | Claude, from pack 2 | done for now |
| 4 | Walker plans | doors, routes, talk spots, idle at counters, emote facing | doors, seats and lean spots, emote facing, A* routes round the furniture, talk groups at hangout spots (DinkDonk's), 5 dance moves, walk-out | Claude | done 6 Dec 2026 |
| 5 | Director camera | zooms to busy spots, wide <-> close | live: DinkDonk's director (#cam, follows arrivals, peeks at busy spots, F/R/W/D keys, panel card) | Claude | done 6 Dec 2026 |
| 6 | Screen | poll screen, films, titles | live: Kick title, head count, DGG + Kick polls, thank-yous, "Dear Vice Leader" lines | Claude | done 6 Dec 2026 |
| 7 | Staff and mascots | staff, janitor, cat | live: sheep DJ (groove, scratch, hype) + black cat bartender (idle, shake, pour, wipe, cheer), pack-f | Astra M11, Claude wiring | done 6 Dec 2026 |
| 7b | Jannies (owner: "remember always") | mods become cpMOP penguins that mop; with no mods chatting, mods are picked so jannies are always on duty | live: MOPPING penguins, stand-ins from MOD_LIST, o7 salutes | Claude | done 6 Dec 2026 |
| 8 | Timed events | PEPE vs YEE, Quickdraw, Reeducate, ... | live: PEPE Dan vs YEE Mouton, Quickdraw, Reeducate, Dance party, Dear Vice Leader arrives; subs/gifts confetti | Claude | done 6 Dec 2026 |
| 9 | Control panel | per-room panel: director, events, filters, settings | live: /control.html (filters, showers + shower/stop, jannies minimum, reload pages); admin key hosted | Claude | done 6 Dec 2026 (add director/events when they exist) |
| 10 | Cinema filters | 13 in-page looks, director every 30 s | live: the 13 DinkDonk looks in the page (look.js), Auto every 30 s by default, ?look= pins one | Claude | done 6 Dec 2026 |
| 11 | Street life | vehicles, rain, mist | live: traffic (cars, taxis, police, scooters with wet-road lights), showers every 8-20 min, drain steam | Astra loops + Claude | done 6 Dec 2026 |
| 12 | Both chats | DGG | DGG + Kick (D/K badges, Kick + 7TV emotes) | Claude | done; Kick untested on the hosted page until they go live |
| 13 | Hosting | hosted edition with rooms and keys | one public page | Claude | done (prototype) |
| 14 | Performance | stream-like perf passes | stream-load test under the owner's OBS/VLC load (Astra M13/M13b): fixes live, camera moves 24.4 -> 30.0 fps at his 30 fps setting | Claude + Astra | done 6 Dec 2026 |

## Animation: it must feel alive (owner, 6 Dec 2026: "be really thorough")

Everything that would move in a real club on a Miami night moves, on one shared clock (BPM for the music, one wind
field for everything the wind touches). Astra builds and renders these as loops or layers in Blender (each moving part
its own object, rigged or keyed so it loops cleanly); Claude drives them in the page, and triggers the event-driven
ones from chat.

**Building and doors**
- Every door opens when a chatter walks in or out (main entrance, side doors, the doors by the DJ), and closes after.
- Window glass: reflections of the passing cars and neon; curtains or blinds stir in the open windows.
- Awnings and flags on the Ocean Drive fronts flap in the wind.

**Wind and nature (one wind field, gusts travel across the scene)**
- Palm fronds sway, every palm (planters inside, street palms, the ones behind the buildings), each a little out of
  phase; gusts roll through left to right.
- Bushes and flower beds rustle; leaves or litter skip along the sidewalk in gusts.
- Clouds drift past the moon; stars twinkle; the bay shimmers with neon reflections; distant boat lights bob.

**Lights and music (on the beat)**
- The "Anything else?" sign: a power-on sequence when the page loads, a rare buzz or flicker of one letter.
- Neon strips and Deco light columns pulse with the beat; shell sconces breathe slowly.
- Truss spotlights sweep their beams over the floor and change colour; a haze or fog machine puffs over the dance floor.
- The dance floor runs tile patterns (waves, checkers, chases, a burst under a crowd).
- DJ booth: turntables spin, mixer LEDs dance, speaker cones pump.
- Jukebox: bubble tubes rise, the lights cycle, the record spins when someone stands at it.
- Bar: the back shelf lights shimmer, candle flames on the lounge tables flicker, glasses glint.

**Street (front strip)**
- Cars pass both ways with headlights and tail lights on the wet road; now and then a police car with lights
  (the show's "Cop Slop" wink), a scooter, a pedicab, a taxi stopping to drop someone off.
- Reflections on the wet street shimmer; puddles ripple; street lamps hum, one flickers; moths around a lamp.
- Steam from a drain; an occasional light rain shower (with ripples), then dry again.
- City behind: window lights switch on and off, red aircraft lights blink on the towers, a searchlight sweeps the sky.

**Chatters (page)**
- Walk with a step bob; face where they walk (`emote-facing.json`, as the lobby does).
- Dance with varied moves on the floor (bounce, sway, spin, jump on combos); cheer together when chat spams one emote.
- Sit on the bar stools and sofas, lean on the railings, stand and drink at the bar, gather at the jukebox and the
  DJ, step out to the sidewalk; arrive through the doors or along the sidewalk, leave the same way.
- Staff and mascots (no real people): the black cat bartender mixes drinks, the sheep DJs.

**Events**: confetti and light bursts for subs and gifts; the existing DinkDonk-style skits adapted (PEPE Dan vs
YEE Mouton); a "Dear Vice Leader" arrival moment.
