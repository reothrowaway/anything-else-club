# U5 · Sunset polish

13 Dec 2026 · `wt/e1` · `astra-u5` from `b5cef3f`

### Owner review

* [Sunset at 1080p](qa-out/u5/final/U5-Sunset.mp4) and [Reverse Sunset at 1080p](qa-out/u5/final/U5-Reverse.mp4).
* [Last beach frame](qa-out/u5/ride/beach-crop.png) and [next frame in Sunset](qa-out/u5/ride/sunset-crop.png). [Full beach](qa-out/u5/ride/edge0.png), [first Sunset draw](qa-out/u5/ride/edge1.png) and [first moving draw after the fade](qa-out/u5/ride/edge2.png).
* [Clock, wildlife, couple and landing trace](qa-out/u5/final/run.json) · [Visual check of the DGG candidates](qa-out/u5/pool/sheet.png) · [Quiet-beach test](qa-out/u5/quiet/quiet.json). All of the above stay local because the captures contain real chat.

### Open water

In the owner's `sunset-water.mp4`, the fine water pattern alternated directions. The original wave coordinates used a sine/cosine orbit, and everything reset with the 11 s shot. Swell, small wavelets, the sun path and near-shore light ribbons now sample a repeating field at different forward rates. The flow goes toward the beach. Integral texture velocities keep the 256 s UV wrap continuous. The horizon uses filtered highlights and the open water is calmer away from the sun.

The colored squares match the celebration overlay's size, six colors, falling speed and short lifetime. Its canvas sits between the labels and event layer. A scoped CSS rule hides that canvas during live Sunset, including celebrations created after the transition. The event, chat and thank-you logic continue. I cannot identify the original event from the crop. A separate set of white flecks came from the static `Surf |` cards, material tag 8 in the exported mesh. I removed those from the live draw. The opening still has the beach's own painted surf.

### Reverse Sunset

`ending.seconds` still drives the approved camera, transition, title cue, couple blocking, projected beach positions and fixed 2% close-up fade. `ending.ambient` counts real time from begin. It never rebases when the camera turns or skips complete holds. The plane, pelicans, dolphin, gulls, sailboat, surf, current, palm sway, flames, glints, walk bounce and hearts use forward time. I removed the recorded throw history so the live disc and volleyball also keep playing. The banner wildlife fades as the camera leaves that composition. The pre-rendered rollback remains separate.

### Two walkers

The original selector skipped everyone with a beach route still in progress. It committed to a walk even with fewer than two picks. A later departure could also shorten the list permanently. A selected walker's hidden, held or unavailable sprite could suppress their costume. The owner clip does not distinguish which one happened.

Both paths now have their own costume and texture, independent of the wearer's current pose. A role prefers a settled chatter, then a recent eligible arrival. It checks identity on every step, excludes jannies and refills a vacancy. A quiet beach still shows both costumes. A slot without an eligible person has no name, chat record or badge. A complete image service failure leaves a small anonymous pixel cat and frog available locally. No new pack or movie download. The existing animated texture cache loads the two choices and one alternate per pool, then tracks selected emotes on the room clock.

The exact-name allow-lists in `3d-beach.js` intersect the live DGG list with the lifeguard filter. I inspected the pictures, including the holiday variants. For example, `PepeSteer` showed a snowman. The current pools contain 12 companions and 18 Pepe-family emotes. Selection is random on a fresh Sunset. Reversing and resuming preserves both choices. `Beach.log` records the selected names.

I limited only the beach module's view of existing chatters for a local [quiet-beach check](qa-out/u5/quiet/quiet.json). With zero, one, two, one and then all real walkers available, both `wcat` and `FeelsGimiMan` kept their loaded textures and both projected paths. [Zero eligible](qa-out/u5/quiet/quiet37.png) · [One](qa-out/u5/quiet/quiet39.png) · [Two](qa-out/u5/quiet/quiet41.png). End during the return resumed from 44.70 to 46.04 s. Returning cleared both roles. Other runs selected `YeeSmug + PepoTurtle` and `TeddYEE + FeelsGoodMan`.

### Foam references

I looked at [Philipp's Maspalomas Beach photograph](https://unsplash.com/photos/waves-breaking-on-maspalomas-beach-q4mw004V1N8) for the narrow lavender edge, scalloped run-up and broad reflection on wet sand, and [Brooke Balentine's sunset shore photograph](https://unsplash.com/photos/gentle-waves-wash-onto-a-sandy-beach-at-sunset--boxOd85nPU) for the warm broken crest behind the shallower wash. Neither image ships with the club. The new surf samples the eleven existing shore profiles at different phases along the cove. The wave runs up quickly and drains more slowly. A continuous translucent sheet connects the broken crest to the sea, with small gaps appearing as the foam thins. The cove surf comes in after the opening beach plate has gone.

### Beach handoff

The yellow rings were a single procedural orange ellipse replacing both the real band and its shadow. The moving shot now reads the page's actual decal batches, UV cells, opacity, and keyed front and back halves. Each quad follows its own walker's displacement. This also keeps towel offsets, stump sitters' flat rings, optional chat-colored wear rings and automatic janny exclusions. The wading ripple uses the page's shader, size and clock. The moving sprites use the same animated image, signed scale, dance offsets, cut, gold tint, glow, hat and held-drink images. The paddleboard parts follow the rider, and the lookout now reads the painted inner emote span instead of the wrapper.

I sampled the GL canvas and cloned its name layer at the end of successive page draws with the normal clock running. The pair is cropped at (242,420), 960 × 552 pixels at native resolution. The unclipped frames include the water. They omit speech bubbles, unrelated event UI and other DOM overlays. The MP4s show the whole page. The stills used `names=always&wear=hat` in addition to the timing query.

* [Final frame data](qa-out/u5/ride/handoff.json) for draws 10 and 11 show 18 visible walkers at (960,2232,1.25). Each retained the same costume, signed dimensions, hat and band flags, label visibility, wet cut and spot. In 53.4 ms including capture overhead, four image frames and eight rotations advanced. The paddleboard carried its rider and label onward. Across the whole image 6.30% of pixels changed, with a mean absolute channel change of 0.70 on a 0–255 scale. At +0.027 s after the 1.4 s fade the full deck and its reflection remain visible.
* An [additional pair](qa-out/u5/edge/beach-crop.png) and its [next frame](qa-out/u5/edge/sunset-crop.png) cover more waders and two seated walkers. These preceded the fix for the lower edge of the boards in the moving view. [Frame data](qa-out/u5/edge/handoff.json) for draws 10 and 11 show the same camera (960,2232,1.25), 24 visible walkers, two jannies, two seated by the fire, towels, standing walkers, five fully wading, one just entering the water and two on boards. All 24 retained their image identity, signed dimensions, hat and band flags, label visibility, wet cut and spot. The waterline and bands stayed aligned. The jannies kept their own treatment.
* There were 53.9 ms between callbacks including the readback. Twelve animated image frames advanced, 15 rotations advanced and two boards carried their riders and labels onward. Across the whole canvas with labels, 4.29% of pixels changed, mean absolute channel change 0.97 on a 0–255 scale. This includes the moving water and fire. The first draw is still mostly the beach. I also checked draw 53 at +0.026 s with the moving camera renderer fully visible.
* Both samples contained only DGG walkers. I did not see a Kick arrival in either pair. Both chats use the same source UVs and textures as the beach, with no channel color override. The [renderer check](qa-out/u5/edge/probe.json) separately exercised gold, supporter, towel and dancing states over 16 draws using temporary render flags and pose inputs on four real walkers, with names hidden. All four carried their scale, hat and label projection. The gold walker also carried its tint, aura and glow. An empty canvas in the celebration position was hidden. No chat, users, messages or events were synthesized.
* The moving perspective changes sprite depth, specular highlights, shadow foreshortening and reflection sampling. On the way out the beach plate gives way to the 3D shore. Speech bubbles still leave during Sunset. The couple has its own walk later in the move. The fixed 2% close-up fade can still allow large foreground sprites. The board kit now draws as four painted layers underneath the rider so the sea cannot slice off the bottom of the deck.

### Playback checks

Both 1080p recordings use Q1 `rec.start` and `rec.stop` in real time at the 30 fps cap. Both files passed full FFmpeg decode checks. The forward file runs 56.80 s and the reverse file 53.97 s. The room stayed live between takes. This is a fresh Sunset for the return so the two costumes changed. The forward run drew `TeddYEE + Hmm`. The return drew `ComfyDog + PepeLaugh`. These four images were static. An [earlier run](qa-out/u5/video/run.json) recorded 38 distinct cells of the animated `YEEHAW` while the camera ran backward.

The final [trace](qa-out/u5/final/run.json) shows both owners and projected paths on every sampled hold frame from 37 s onward. During the reverse hold the plane advanced from x 391.7 to 1026.2 with zero backward steps, the ambient clock never decreased and the [dolphin](qa-out/u5/final/dolphin.png) cycled through all 24 cells. The landing preserved object identity, spot keys and x/y for all 31 walkers with beach positions at the start of the second take. No roles or movie elements remained. The first run's direct return also preserved all 24 positions. No page errors or warnings in either recording.

### 1080p at the 30 fps cap

I ran the same [timing scenario](qa-out/u5/bench.mjs) with the original five entry files from `b5cef3f` on a separate local page, then the updated page. I repeated the U5 run after correcting the paddleboard draw order. Both tests used unmodified Q1, Edgeguard, 1920 × 1080, `?everyone=1&director=0&label=0&px=1&fps=30`, real DGG/Kick connections on 18783, and recording off. GPU checks found no Blender. Processes inherited the owner's low CPU priority. The runs had different live traffic and background load. The baseline went from 13 to 24 walkers and the initial U5 run from 25 to 42. The final U5 run went from 13 to 27.

I measured intervals between page updates at `Beach.step` with `performance.now()`. Switch includes the beach fade. Move includes the full positive-time approach to the loop. Reverse includes the stationary hold, camera travel and landing. Landing repeats the last part of Reverse to show the beach handoff separately.

| Build | Phase | Frames | Mean fps | p95 ms | Worst ms | Over 50 ms |
|---|---|---:|---:|---:|---:|---:|
| b5cef3f | Switch | 43 | 30.00 | 42.6 | 45.9 | 0 |
| b5cef3f | Move | 960 | 30.00 | 34.6 | 51.7 | 1 |
| b5cef3f | Loop | 419 | 29.87 | 34.6 | 103.9 | 3 |
| b5cef3f | Reverse | 1423 | 29.97 | 34.0 | 85.7 | 1 |
| b5cef3f | Landing | 40 | 29.09 | 41.0 | 85.7 | 1 |
| U5 initial | Switch | 43 | 30.00 | 33.6 | 34.3 | 0 |
| U5 initial | Move | 960 | 30.00 | 33.7 | 37.8 | 0 |
| U5 initial | Loop | 421 | 29.96 | 33.8 | 66.6 | 1 |
| U5 initial | Reverse | 1425 | 30.00 | 33.6 | 59.7 | 1 |
| U5 initial | Landing | 42 | 30.00 | 33.6 | 59.7 | 1 |
| U5 final | Switch | 44 | 30.00 | 33.6 | 35.9 | 0 |
| U5 final | Move | 959 | 30.00 | 34.3 | 36.9 | 0 |
| U5 final | Loop | 420 | 30.00 | 34.1 | 49.8 | 0 |
| U5 final | Reverse | 1422 | 29.98 | 34.4 | 79.1 | 1 |
| U5 final | Landing | 41 | 29.28 | 34.2 | 79.1 | 1 |

[Original trace](qa-out/u5/base/trace.json) · [Initial U5 trace](qa-out/u5/timing/trace.json) · [Final U5 trace](qa-out/u5/post/trace.json) · [Final page log](qa-out/u5/post/errors.json). The final move and loop averaged 30.00 fps. Reverse averaged 29.98 fps. Its only interval above 50 ms was the 79.1 ms frame as the beach came back into view. The renderer program count rose from 111 to 112 at that point. The trace cannot separate shader cost from other work or scheduling delays. With the same low priority the original also had late frames, including 103.9 ms in the loop and 85.7 ms on return. No sustained starvation showed up at the cap. This measures page updates. OBS presentation was outside this test. The [camera test](qa-out/u5/camera.txt) still passes all 1,290 samples, 5,164 rays and 10,402 visible landmark projections. No change to the path, 1.4 s fade, title options, 2% close-up setting or movie assets.
