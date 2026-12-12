# R2 • Sunset paddleboards

12 Dec 2026 · Astra · `astra-r2` from `b6e60d2` · [brief](briefs/ASTRA-R2-paddleboarders.md)

## References and draft

I started with Google Images for [paddle surfing](https://www.google.com/search?udm=2&q=paddle+surfing) and [stand up paddle board](https://www.google.com/search?udm=2&q=stand+up+paddle+board). Google served a challenge page without thumbnails. I used the following references through web search and direct photo and catalog downloads.

- The [Red Paddle Co catalog, pages 8–10](https://storage.ua.prom.st/1615979_2021_catalog_red_paddle_.pdf#page=8) shows the Ride from above and on the water. I used the round nose, narrow rail above the surface, deck pad, diagonal graphics, centered stance and the small disturbance along the hull.
- [Biscayne Paddle’s Miami gallery](https://www.biscaynepaddle.com/gallery-of-tours) and [sunset photo](https://static.wixstatic.com/media/8248cd_64220067e7a14c0490cfa5038cee7592~mv2.jpg) show the board at three quarters with the water catching the sky as broken highlights.
- [REI’s forward stroke](https://www.rei.com/learn/expert-advice/paddle-boarding-paddles-and-strokes.html) and the [PSUPA manual, printed pages 13–15](https://www.psupa.com/wp-content/uploads/2019/04/fundamentals-1-2019-V1.03.pdf#page=17) informed the T grip, reach, plant, draw and recovery. The near-side paddle and the chatter lean share the same stroke clock.

Built-in ImageGen made one draft, locally saved as `qa-out/draft.png`. Its source was the unpopulated 768 × 432 landing crop from beach-j, before live sprites, firelight or chat. Prompt follows.

> Edit target: the supplied sunset beach game plate. Keep this exact entire 16:9 composition and its pixels, 26 degree orthographic fixed camera, no cropping or zoom. Add only ONE TINY stand-up paddleboard sprite in the foreground sea, its center at 60% of the image width and 87% height. Board is only 8.5% of image width (about the width of one beach umbrella), heading right, almost horizontal. Referencing Red 10'6 Ride all-round shape and Biscayne Bay sunset paddling: low, slender rounded ivory longboard, turquoise deck pad, coral pink diagonal racing stripes on nose and tail, dark plum underside, warm peach light on its rail. A small simple round yellow smiley emote placeholder, about 3% of image width, stands centered on the board, holding one tall narrow dark shaft with bright golden edge, T grip and teardrop orange paddle blade dipping in water next to the right half of the board. Tiny broken cyan V wake, paddle ripple and exaggerated short shimmering pink and cyan reflections below it. Match crisp pixel art, limited palette, flat clusters, no antialiasing. Preserve every beach detail and all negative space. No other people, text, interface, horizon or sky.

## Build and playback

The local editable model is `blender-r2/sup.blend`. The construction script `blender-r2/build.py` runs in background Blender 5.2.3 with factory settings. Cycles on CPU renders transparent tiles at 3× sample size, with the beach’s orthographic camera 26° down and 19 native pixels per meter. The board is oversized to match the draft at the landing zoom. Its yaw and the V wake each have 64 headings. The paddle and blade eddy have 24 frames, the reflection 12. The local `blender-r2/pack.py` uses nearest sampling to make the four [sprite sheets and SHA-256 manifest](club/art/sup-a/manifest.json).

The [module](club/3d-sup.js) uses the regular walker from either chat. Each keeps their speech, name settings, admission ring and reserved spot. Only guests settled on open sand, towels or bonfire marks can go. The timed pick skips moderators, cast, other activities and the previous rider when possible. The first check is 3.5 s after the camera lands. Groups start 65–92 s apart when available. With at least 16 walkers the club tries a second departure 12.5–15.5 s after the first pick, once the first rider is afloat. The background paddler and yacht share the lane by taking turns. A requested yacht stops new launches. Use `?sup=0` to skip loading the pack, disable rides and release the launch gap.

### Changes after the 12 Dec 2026 Opus review

Merged `main` at `377e07d` into `astra-r2` at `32589b4`, retaining the 10–42 pixel wader band, quarter immersion, title and emote changes.

- The shaft sits beside the rider, behind the cutout. The offset follows the emote width. Removed the long horizontal grip. The paddle keeps a small T at the top. The rebuilt Blender board has a warm rail with no added outline, pink nose sparkle and longer turquoise pad. Two trailing ripples open into a V. A stack of pink and orange highlights shimmers under the board.
- The board, paddle, reflection and wake use the depth-tested people layer every rendered frame. The board follows the same projected feet as the cutout, nine stage pixels below them. The walker shares its depth as they step on and off so the nose cannot cover the rider. Only the board and paddle write depth. The water effects blend behind them.
- Packed spots, overflow and subsequent wading leave a gap 112 stage pixels either side of x 700. Guests launch and land there at y 2448. The west hook turns at x 395 clear of the lower label. The long glide reaches y 2568–2584, turns near x 1605 and comes back outside the shallows. Distance accounts for the camera angle. Each 1.5 s stroke adds a push and glide. A lap takes about 27 s. The rider walks ashore and returns to their activity.
- A mid-ride removal releases the chat entry immediately and fades the cutout and board together over 0.8 s, then releases the cutout texture. A regular trip back to the club takes the shorter arc of the same deep-water course back to the launch gap, then hands the rider to R3’s walking route. Restart and the ending can clear riders immediately.

## Local review

Real chat only, with isolated state on port 18787 and the Q1 headless Edge driver under edgeguard on 18788. The comparison and video contain real chat and stay under the ignored `qa-out/`. DGG supplied the verified riders. I did not confirm a Kick rider. No classic club or control panel changes.

- `qa-out/sup-compare.png` shows the 1.25× landing view three times at 1920 × 1080. The left panel is the merged beach with `?sup=0`. The middle is the original ImageGen draft, enlarged with nearest sampling. The right shows a live chatter on the Blender board in frame 358 of the recording. Different captures have different guests. The chatter replaces the placeholder, with the usual admission ring and name behavior.
- `qa-out/sup.mp4` follows a full trip from the approach through both turns to the walk-off. The capture steps the Edge page clock at 30 Hz for motion review while chat continues in wall time. FFmpeg decoded all 964 H.264 frames at 1920 × 1080 (32.13 s).
- Across 816 riding frames at 30 Hz and the earlier 1,628 at 60 Hz, the maximum measured drift from the intended offset was below 0.000001 stage pixels. The biggest step was 4.36 pixels at 30 Hz and 2.18 at 60 Hz. Both laps kept the launch gap clear of waders. Outside the approach channel the board center stayed at least 30.3 stage pixels beyond the deep edge of the wading band. The west turn stayed in view above the label.
- Earlier real-time runs with `?fps=30` and `?fps=60` measured 29.8 and 60.1 frames/s over about eight seconds each. All 239 and 482 samples respectively kept the sprite and board aligned to within 0.000001 stage pixels. Sending the club command during each ride gave the sequence ride, return, land, walking back to the club. The rider joined the normal route in both runs.
- I called the page’s removal function on a real rider during a crossing. The walker left the roster immediately, the cutout still had about 58% opacity at 350 ms, and the cutout and board were gone at 1.2 s. The original R2 tests also exercised two simultaneous riders, ending, restart and the manual yacht waiting for a landing before boarding. The automatic yacht uses the same check. I did not wait for a separate automatic sailing.
- All four changed JavaScript files passed `node --check`. The PNG dimensions and SHA-256 digests matched the manifest. The headless tests reported no page errors or warnings.

### Frame times before the final art and R3 merge

The earlier unmatched runs are excluded. I alternated A and B four times in the same uncapped Edge session on the RTX 3050. A used `?sup=0` and B had one active rider. Both used the same 14 visible DGG walkers at 1920 × 1080, 1.25× landing view, director off, names always visible. I admitted only real chat, then stopped incoming messages to both pages and checked identical walker keys throughout. For this test both pages had Kick, standby moderators and ambient life sprites disabled to reduce differences. Only the measured page ran scene frames during a sample. Each switch allowed 620 ms to settle, then collected 2.6 s of animation frame intervals. No recording. I checked for Blender before and between samples and after the last sample.

| Setting | Intervals | Mean | Median | p95 | p99 | Longest |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A · `sup=0` | 3,515 | 2.961 ms | 2.8 ms | 4.7 ms | 6.0 ms | 8.1 ms |
| B · `sup=1` | 3,495 | 2.977 ms | 2.8 ms | 4.3 ms | 6.0 ms | 27.9 ms |

The mean difference was +0.016 ms per frame with a rider. In run order, paired A/B means in ms were 2.876/2.938, 2.792/2.894, 2.756/3.023 and 3.544/3.059. The largest single interval with boards enabled exceeded a 60 Hz frame budget. The measurement includes browser scheduling and shared GPU activity. The walkers matched, but spot choices and animations were independent. An earlier matched 15-walker run before the last boarding and ring adjustments had means of 5.51/5.49 ms and p99 of 10.8/14.2 ms. Neither run establishes a reliable speed difference.

### Opus recheck on 12 Dec 2026

The merged page passed the live 60 fps return check. The club command reached the rider near x 519, y 2560. They retraced the west turn and landed at x 700, y 2448 before joining R3’s walking route. No page errors or warnings. In the full lap video the chatter changes to a thin animated emote near landing.

Opus passed R2 with five nits. Merge `7a04954` brings in `main` at `ff8cee0`, including R1’s sign and floor and R3’s return timing. I shortened the wake to two tapering stern ripples with fading opacity, widened the pink reflection and brightened its core. The diagonal paddle stays outside the tilted cutout in either direction. The board appears fully opaque only as its rider steps on. The trip back now uses the same gap as the launch. The updated video and right panel use the merged page. The left panel retains the earlier board-off reference. No push or deployment.
