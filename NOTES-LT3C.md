# LT3C · Sunset “Sunburst”

25 Dec 2026 · Codex 01a2aae0-4236-7441-98b3-1da395542f58 · wt/lt-sunset · astra-lt-sunset · base fbd789d6f6fd11bbe0d96381f4d4b340b7d6e6e7

[Draft and live at 27.6 s](qa/lt-sunset/draft-live.png) · [Flight](qa/lt-sunset/flight.png) · [Motion strips](qa/lt-sunset/strips.png) · [Full-size cove](qa/lt-sunset/t27.png)

## Changes

- `club/3d-ending.js` passes the existing plate's stage coordinates to `litShore` with the shared uniforms. The plate still dissolves from 2.4 to 6.6 s. The sky, coast, props and water use the same smooth weight from 2.4 to 14.4 s, driven by camera time in either direction. The surf arrives later under full Sunburst. The ambient clock still runs forward.
- `club/3d-sunburst.js` uses the panorama's disk and clouds, a fan in angular coordinates and an amber horizon. The sea keeps the two-sheet correction, wave cells, phase, speed, glint shapes and size blends of 23 Dec. Only the width and color of the light change. Shore highlights use world coordinates, surface height, the sun direction and the existing run-up state. The damp-edge stipple now follows the grains on the beach.
- A single static mask projects the actual cove silhouettes down the bank. The length and cross-slope are art-directed to show the shadows at the low camera angle. The existing final glow reads the backlit edges of the moving fronds, trunks, rocks and grass through the picture's alpha. No changes to camera samples, actor code, titles, fireworks or the movie.
- `?lighting=old` skips the mask and new lighting. The shared lighting file is untouched.

## Cost

One extra draw into one 2560 × 1024 single-channel target with mipmaps at load, about 3.33 MiB, no depth. Its temporary geometry shares coast positions and has its own subset of indices. No new per-frame draws, passes, lights per guest or allocations. Three extra samples on cove sand (mask, grain, broken reflection). The rim reuses the four glow samples. No new sky or sea samplers. Widening the bright band brings some more fragments into the existing gleam loop, up to 12 existing noise reads per newly covered fragment. The shared opening call costs whatever LT3B supplies (zero reads in the stub). No timing run, as requested.

## Checks and limits

- Muted headless Edge with edgeguard, one browser at a time, local port 18782, isolated state, real chat only. The local server connected directly to DGG and Kick. Nothing was listening on 18765. No relay started. Two fresh default loads with the final code had no page errors. Both code files pass `node --check` and use LF.
- `qa/lt-sunset/` has the seven 1920 × 1080 frames. The times are 0, 4, 10, 16, 21.5, 27.6 and 32 s. The flight and strips use precise camera and ambient times, with DOM labels and titles hidden for lighting comparison. The four five-frame strips span ±0.2 s at 0.1 s intervals. I saw no lighting jump, band or line moving with the camera in those samples. This is sampled coverage.
- Numbered folders show the baseline, iterations and checks. `14-ridge` contains the final source frames. `16-final-live` shows actual page playback, both neon titles, fireworks, chatter labels, the pair and reverse playback to the beach. The largest live run during development had 34 walkers at the start. No synthetic crowd. A separate credits overlay was unavailable in this checkout.
- `13-shore` is a local integration preview. Edge used the then-current LT3B test, beach, vehicles, shore and light modules in memory. The pink beach and turquoise surf carried into Sunset and came back on reverse without a visible lighting cut. This worktree alone still has the identity version of `litShore`. Recheck the combined opening after merge.
- The old-lighting cove matches the unedited baseline byte for byte at 21.5, 25, 27.6 and 32 s. Earlier frames include different live guests and animations. The video rollback advanced with audio muted. A combined switch check with searoll, b1, b5, s2, s4, s5, s6, refl and statics off loaded live WebGL without a page error.
- The live fan is more regular than the draft, with finer glints and a narrower bright rim on the wash. The palm shadows follow the contours more and are broader in the foreground. The shadow bake holds the resting fronds while the visible fronds sway. Independent visual review, merged-build checks and performance measurement remain with the coordinator. No commit, merge, push or deployment.

25 Dec 2026 · LT5 follow-up on the joined build 57775776. [Beach at 4, 5 and 6 s](qa/lt-sunset/fix-1.png) shows one leftward shadow per object. The set now lights props from the right and samples the same shore mask as the beach picture before blending, so the fade never shades the picture twice. [Cove at 34 s](qa/lt-sunset/fix-2.png) shows tapered trunks and separate fronds extending right across the wet sand. Their shadows stay fixed at the palm roots while the fronds sway. I checked the forward frames and live reverse through the fade back to the beach in one muted Edge browser. Both fresh loads ran without page or WebGL errors. The local relay was unavailable, so the club connected directly to DGG and Kick. No timing runs.
