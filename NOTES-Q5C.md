# Q5C · HD people · 12 Dec 2026

Built in `wt/q5b` on `astra-q5b` from `95335f9`. Uncommitted for Claude. No changes to shared code, the regular club, the panel, the default resolution, or deployment.

**Keep 1080p as the default.** At the 1920×1080 stage, mean emote RGB error fell 71% at 1080p and 72% with the 960×540 room. All 160 comparisons improved. The 960 setting still saves room pixels. It no longer halves the resolution of the people.

## What changed

- `club/3d-test.js:857–890,909–914,960–985,1062–1076,1971–1994` keeps the room's native target, outlines, posterization, grade, bloom, seam and sunset. The final quad writes the matching room texel's depth to the canvas. At 960×540 each room pixel still covers 2×2 output pixels. Draw the people after the room and screen, then the HD rings, Quickdraw light and DOM. Camera changes use the same camera for all 3D passes. Shift+P rebinds the target and scale. The development path without the room pass (`glow=0`) still renders directly at its selected resolution.
- `club/3d-crowd.js:461–466,495–516,1936–1963,1993–2007,2134–2171` uses the real alpha edges, untone-mapped sRGB textures and the existing flip, tint, waterline and piece-cover tests. The aura no longer needs a beach-only second transfer. `club/3d-emotes.js:187–198` keeps linear filtering for chatters and a separate nearest-sampled texture for the janny, matching `club/index.html:160`. Same cpMOP selection, even if an ordinary chatter wears the same image.
- `club/3d-test.js:1592,2110–2117,2137` and `club/3d-mirror.js:33–39,101–127` sort the admission bands, wearables and mirrored event cutouts with people. Club and beach cutouts both use sRGB here. Solid sprites in `club/3d-shows2.js:295–297` and the limbo set write depth so a swimmer's ring cannot draw through the cabin. The wake, sheen, shadows and reflection stay translucent. The live floor copies still render with the room (`club/3d-crowd.js:1976–1991,2201–2216`). The baked room mirror camera already excluded layer 2 (`club/3d-test.js:367`).
- `club/3d-screen.js:116–129` writes visible screen depth. Ripples and duel rings use the canvas depth test as well as native depth and piece cover (`club/3d-beach.js:2048,2071`, `club/3d-crowd.js:2019–2036`). `club/3d-quickdraw.js:310–313,355–359,376,803–836` places props with the people. Only while the lights run it repeats the cutout draw into a temporary target, sampling the nearer of people and room depth for beams, pools and dimming. The target is released when the lights stop.
- Names, bubbles, plates and cinema filters retain their DOM order. Both pages load the same whole-stage SVG filter (`club/index.html:216`, `club/3d-test.html:247–250`, `club/look.js:1–3,100`). Look 3 was active during the wheel check. The color comparison pins it off.

## Matched captures

All evidence below is private in `qa-out/hd-people/` unless noted. Start with `overview.png`. Each `{dance,bar,torches,boombox,tower}-{wide,close}-{1080,960,1440,4k}-sheet.png` is regular | before | after at 1:1. For example, `dance-close-1080-sheet.png` and `tower-wide-960-sheet.png`. Omitting the resolution gives a five-column sheet covering 960 and 1080. The output pixels below the headings were checked byte for byte.

| Room | Canvas | Before MAE | After MAE | Reduction | Improved |
|---|---|---:|---:|---:|---:|
| 960×540 | 1920×1080 | 20.44 | 5.70 | 72.1% | 40/40 |
| 1080p | 1920×1080 | 19.66 | 5.70 | 71.0% | 40/40 |
| 1440p | 2560×1440 | 20.07 | 6.75 | 66.4% | 40/40 |
| 4K | 3840×2160 | 20.29 | 7.13 | 64.9% | 40/40 |

`scores.json` and `scores.csv` give per-pair results and two pixel probes each. Each row above averages 40 per-emote mean absolute differences in 8-bit RGB channels, using opaque interiors eroded by one source pixel. At dance-wide (516,677), MiyanoHype was (224,32,84) regular, (255,67,112) before and (228,35,84) after at 1080p. Source scaling, subpixel placement and browser downsampling at 1440p/4K still differ from the DOM. 99.8% of the aligned 2×2 blocks in the 960 scenery strips were exact repeats.

`tools/emote-compare.mjs:106–121,140–207` captures the actual renderer. `tools/emote-probe.mjs:3–31,34–126` instruments only the private browser session for timing, camera, crowd visibility and TEST placement. No prototype shader or renderer substitution. FeelsGoodMan, MiyanoHype, alarm and MOPPING share frozen source frames across both pages. Other walkers are hidden for stills and shown during timing. `tools/emote-sheets.mjs:16–24,32–56,70–118` builds the masks and sheets.

Run from the worktree root with fresh output names. The first command was run before editing the renderer. The original source frames and baseline metadata are retained in `qa-out/hd-before/`.

```powershell
node tools/emote-compare.mjs hd-before --baseline
node tools/emote-compare.mjs hd-people --before=hd-before
node tools/emote-sheets.mjs qa-out/hd-people
```

## Frame time

Headless Edge, NVIDIA RTX 3050 Laptop 6 GB, ANGLE D3D11. Checked `nvidia-smi` before both runs. Desktop apps were present, with no competing render or compute job evident. See both runs' `gpu.txt` and `meta.json`, plus `timing.json`. Six seconds per cell after settling, four TEST wearers plus regular live chat and jannies. Counts exclude jannies, scripted actors and TEST. Times are intervals between rendered frames in ms.

| Room | Page cap | Before mean / p95 | After mean / p95 | After fps | Real before / after |
|---|---|---:|---:|---:|---:|
| 1080p | uncapped | 8.35 / 8.60 | 8.39 / 9.90 | 119.17 | 21 / 21–23 |
| 960×540 | uncapped | 8.33 / 8.60 | 8.36 / 8.90 | 119.66 | 21 / 23–24 |
| 1080p | 30 | 33.34 / 34.30 | 33.33 / 34.70 | 30.00 | 21 / 24 |
| 960×540 | 30 | 33.33 / 34.40 | 33.33 / 33.60 | 30.00 | 21 / 24 |

Both modes held 30 fps. Uncapped means differed by under 0.05 ms near the browser's 120 Hz cadence. The 1080p uncapped p95 rose 1.3 ms. Different live crowds and short windows limit attribution. This measures normal club cadence. OBS, exact GPU cost, and worst-case Quickdraw lighting at 4K remain unmeasured.

## Motion and depth checks

Reviewed 1920×1080 headless Edge captures of the ordinary 3D page with real chat, with no probe installed. Each MP4 has a matching `-frames.jpg` contact sheet. The movies use timestamped JPEG samples on a 15 fps timeline, so judge timing from the separate benchmark. They cannot rule out every single-frame artifact. I inspected the sampled frames and closer crops for ordering, edge halos, color changes and flicker.

| Evidence | What to look for |
|---|---|
| `director.mp4`, `wheel-filter.jpg`, `fly.mp4` | 25–27 walkers across the director and fly clips, reflected copies on the wet floor, wheel zoom under look 3, then Tab, forward and sideways movement past the floor toward the bar and O for orbit. |
| `trip.mp4`, `trip-up.mp4`, `return.mp4` | Down through sunset and the crossing to the beach landing at 960×540. Return trips at 960×540 and 1080p. Live resolution switching also exercised with Shift+P. |
| `limbo.mp4`, `yacht.mp4` | 960×540 room with 1920×1080 people. The performer passes under the bar. Three riders travel between hull and rail. A first pass exposed a swimmer's ring crossing the cabin. The rerun showed the hull and rail writing depth, with wake and reflection depth writes off. See `yacht-overlap.jpg` for the wader behind the bow. |
| `quickdraw.mp4`, `quickdraw-cut.jpg` | Built-in `qdtest=1&qdvote=8` test votes, spotlight pools, name plates, the Yeehaw winner move and return. The bright transition at 13.2 s is the authored 320 ms flash in `club/3d-quickdraw.js:685`. Close-ups still expose the limited source detail. |
| `ending.mp4`, `ending-loop.jpg` | Cross-fade through the movie, waterline clipping, rings and the title loop. No blank frame observed. |
| `spill.jpg`, `leader.jpg`, `duel.jpg`, `fight.jpg`, `cart.jpg` | Panel runs of the spill, Dear Leader, beach duel with rings and cloud, and coconut cart. These supplemental stills predate the final solid-prop depth change. |

The trip clips used the page's shorter trip settings (`beachsecs=9&beachpace=2`). Only the comparison driver creates the four labeled TEST actors. No fake chat or injected chatters in the footage. The live room was DGG-heavy. The animated Kick/7TV case is covered by the comparison.

`clips.json` records a full decode and frame-luminance check. No unexpected full-frame flash or persistent edge halo stood out. `node --check` passed on all eight changed club modules and three comparison tools. `git diff --check` passed. Zero page errors in the comparison and motion runs. Local ports 18785, 18786, 18788 and 18789 only. Edge ran under `tools/edgeguard.mjs`. Confirmed no remaining test PIDs, tagged Edge processes or listeners. QA files with real chat stay local.
