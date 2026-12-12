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

The local editable model is `blender-r2/sup.blend`. The construction script `blender-r2/build.py` runs in background Blender 5.2.3 with factory settings. Cycles on CPU renders transparent tiles at 3× sample size, with the beach’s orthographic camera 26° down and 19 native pixels per meter. Flat emission materials paint the sunset on the rail, paddle and deck, like M37. The board is deliberately oversized to match the draft at the landing zoom. Its yaw and the V wake each have 64 headings. The paddle and blade eddy have 24 frames, the reflection 12. The local `blender-r2/pack.py` uses nearest sampling and a plum silhouette to build the four [sprite sheets and SHA-256 manifest](club/art/sup-a/manifest.json).

The [module](club/3d-sup.js) uses the regular walker from either chat. Each keeps their existing speech, tag settings, admission ring and reserved spot. Only guests settled on open sand, towels or bonfire marks can go. The timed pick skips moderators, cast, other activities and the previous rider when possible. A rider walks to the water at stage x 590, launches, rounds the west turn at x 335, glides to x 1605, and returns inshore. At the landing the outer leg reaches about y 2600. Distance is measured on the foreshortened sea. Each 1.5 s stroke adds a push and glide. A lap takes about 28 s. The rider walks back onto the sand and resumes their original activity.

The first check is 3.5 s after landing. Subsequent groups start 65–92 s apart when available. With 16 or more walkers the club tries a second departure 12.5–15.5 s later, once the first rider is afloat. The existing background paddler and yacht share the lane by taking turns. A requested yacht stops new launches. The board, wake and reflections draw into the beach picture before rain. A separate foreground sprite lets the shaft cross the rider. The cutout takes the place of the draft’s yellow figure. The standard name setting can hide its tag. Use `?sup=0` to skip loading the pack and disable these rides.

## Local review

The comparison and video contain real chat. Both stay in the ignored `qa-out/` folder along with the QA driver and local server state. The hosted deploy script discovers `3d-*.js` and the literal art directory automatically. This branch is for Claude to review and integrate. No changes to the classic club or control panel.

- `qa-out/sup-compare.png` has three 1920 × 1080 views at the 1.25× landing zoom. The before and after shots have different live crowds. The right panel uses `qa-out/after.png`. The middle panel is the draft at the same framing. The in-page board is slightly shorter than the draft, with a darker outline, a shorter grip and an admission ring. Bright torch columns break up the reflection.
- `qa-out/sup.mp4` runs 32.63 seconds. The first real-time screencast only delivered 6.1 distinct frames/s, so the final clip steps the page clock at 30 Hz in headless Edge. FFmpeg decoded all 979 H.264 frames at 1920 × 1080. The clip covers the approach, launch, west turn, eastern turn, two simultaneous riders, landing and walk-off. The second rider is still out when the clip ends. Chat continued to arrive in wall time. This capture is for motion review only.
- Local server on 18787, isolated state, real chat with `everyone=1`, Q1 driver adapted for the worktree and port 18788, own Edge profile under `qa-out/`, cleanup via edgeguard. DGG supplied the verified rider. Kick subscribed but a Kick ride was not confirmed. No synthetic chat. The real-chat test used the waders from this branch, before Claude’s separate depth change.
- Stage checks used the actual beach command. I saw the original background paddler delay the first group, so it now yields during the trip and for the first 30 s at the beach. The board turned correctly but a negative sprite scale left the paddle on the east side. Mirroring the individual atlas cell fixed it. I added a small grip to bridge the gap to narrow cutouts. The panel’s ending and restart each cleared an active ride. Restart restored the club with no riders retained.

- The first handoff test caught the background paddler starting between the yacht's one-second checks. The final change counts a chatter's lap as a pass and checks the lane on landing. On replay the manual yacht waited at 15:10:01, boarded with no riders out at 15:10:30 and sailed at 15:10:40 with the background paddler still waiting. Restart returned 35 walkers to the club. The timer uses the same lane check. I did not wait for a separate automatic sailing.
- All four edited or added JavaScript modules passed `node --check`. The HTML import map parsed. All four PNG dimensions and SHA-256 digests matched the manifest. The test server and headless Edge closed. No listeners remained on 18787–18789 and no Blender process remained.

### Frame times

The Q1 driver sampled uncapped animation frame intervals for eight seconds per setting in the same Edge session. Both runs used 1080p, the landing camera with director off, names always visible, no recording and no Blender render. The page reported no errors or warnings.

| Setting | Walkers at start and end | Frames | Mean | Median | p95 | Longest |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| `sup=0` | 20 to 25 | 1,721 | 4.65 ms | 4.5 ms | 6.7 ms | 9.8 ms |
| `sup=1`, one active rider | 14 to 22 | 1,935 | 4.14 ms | 4.0 ms | 5.5 ms | 21.9 ms |

Real chat, concurrent GPU load and different crowd sizes limit this comparison. The lower mean with a rider does not establish a speedup. The enabled run had a longer worst frame. No OBS or hosted measurements.

### Open

The required independent Opus 5.5 visual verdict is pending. The local Claude CLI reported no login. Claude should compare panels 2 and 3 at room size and relay any material differences. The model, renders, prompt, source photos and QA files are in the worktree for that pass.
