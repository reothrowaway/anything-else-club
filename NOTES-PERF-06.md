# PERF-06 · less per guest, and memory that comes back

26 Dec 2026 · Claude · branch `claude-perf6`, from main `dc61c36` · tested on the PC 27 Dec 2026

**Short version.** Same picture, about 16 to 17 % less page work per frame in the club with real chat (about 12 % at the beach, none in Sunset), and the page no longer keeps every emote ever worn.

| Change | Where | Why |
|---|---|---|
| The duel's lights rest while no duel is lit | `3d-quickdraw.js` | Their cones were sent to the graphics card again for every guest, drink and glow in every frame: a third of all uniform calls. three.js never compares arrays |
| A cutout's anchor is sent once | `3d-quickdraw.js` | three.js sent its default first, then the sprite's own |
| Vehicles out of the picture aren't drawn | `3d-vehicles.js` | Each has up to 7 layers and about 35,000 triangles a frame; all of them were drawn in every shot |
| An emote nobody has worn for 10 minutes is dropped | `3d-emotes.js` | Each kept its decoded frames (about 3 MB for 40 frames of 128 px) and, for DGG's, a hidden animated element, until the page was reloaded |

Switches: `?lean=0` = the first three as before. `?emoteidle=` minutes (0 = never drop, as before).

## Numbers on the PC (27 Dec 2026)
RTX 3050, headless Edge, real chat, 83 to 89 guests, uncapped. One page, the same crowd: old and new drawing took turns every 24 frames (medians, average of two runs of 8 s).

| Page work per frame | Before | Now | |
|---|---:|---:|---|
| Club, wide | 4.4 ms | 3.7 ms | -17 % |
| Club, close-up | 3.6 ms | 3.0 ms | -17 % |
| Dance party | 4.9 ms | 4.1 ms | -16 % |
| Beach | 4.1 ms | 3.6 ms | -12 %, varied between runs |
| Sunset | 2.9 ms | 2.9 ms | no difference |

Two separate pages in turns were too noisy to use (a busy browser on the same PC).

## Numbers in the cloud
Cloud machine without a graphics card, **stand-in chat and made-up emotes** (82 guests; the real chats can't be reached from there), drawing itself skipped, old and new in turns on one page, medians of six.

| | Before | Now |
|---|---:|---:|
| Page work per frame, wide shot | 6.5 ms | 5.7 ms |
| Page work per frame, close-up of the dance floor | 3.9 ms | 3.5 ms |
| Uniform calls per frame, club (crowd and traffic differ a little) | about 2,480 | about 1,110 |
| Renderer memory: before 48 new emotes, with them, after the sweep | 845, 974 MB, stays | 845, 974, 825 MB |

## Checked
- One frozen moment drawn the old and the new way in turns: 0 of 2,073,600 pixels differ in the wide shot, close-up, dance party, lit duel, trip down, beach, Sunset and free fly.
- 2,000 stand-in guests coming and going: script memory, page elements and textures level off (about 44 MB of script memory).
- A dropped emote worn again loads with all its frames. Limbo, beach, Sunset and the way back: 0 page errors.
- On the PC with real chat: club, party, lit duel, trip, beach, Sunset and back, 0 page errors. Seven frozen scenes (wide, close-up, street, party, lit duel, beach, Sunset): no pixel differs because of the change.
- `?emoteidle=0.05` (3 s) to force the sweep: about 80 emotes dropped, none of them worn by a guest, paddler, yacht passenger or the Sunset couple; the ones that came back were drawn within 33 ms.
- Portable test OBS, no stream: 30 fps in every scene, no skipped frames, 0 page errors.

## Open
- The full 10 minutes and the memory of a long stream were not measured on the PC.
- The one page crash on the way to the beach (25 Dec) was not reproduced. Full memory after a long run would fit, but that is a guess.
- What is left per frame is one draw per chatter part. Batching the crowd stays the next lever.
