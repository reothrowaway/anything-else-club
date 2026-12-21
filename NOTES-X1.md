# X1 · Sunset reflections during the turn

21 Dec 2026 · `wt/x1` · `astra-x1` from `cd7783a` · session `01a299eb-1aa1-7f50-9916-bac8cc351893`

## Same camera at 16 seconds

1. [Today](qa/x1/02-today.png)
2. [ImageGen draft](qa/x1/03-imagegen.png)
3. [New shader](qa/x1/05-new-shader.png)

[Before strip](qa/x1/01-before-strip.png) · [First pass](qa/x1/04-first-pass.png) · [Final strip](qa/x1/06-after-strip.png) · [Stream ending](qa/x1/07-banner.png)

These pictures stay local because the captures include live chat. Each strip covers 10 to 20 seconds inclusive in 0.2 s steps. The numbered cells refer to camera time. The 960×540 frames in `before/f50.png` through `before/f100.png` and `v2/f50.png` through `v2/f100.png` come from the 1080p page. The camera and water time match between runs. Chat continues independently.

## What moved

At 11–14 s the orange, white and hot pink bands cross the shallows and offshore water in parallel. At 14.6 s a second orange line enters from the right. At 16 s it crosses the foreground and another is visible farther right. The six old lamp ridges used distance in X alone for their width. They ran down negative Y until a common cutoff at 124–129 m offshore in scene coordinates. The neon and parasol bands used the same axis. Wave noise disturbed their edges while their unbroken centers swept across the picture as the camera turned.

I projected the two western torch X coordinates through the 16 s camera at sea level. At Y = −126 m the −12.86 and −18.55 m stripes land near (527,384) and (893,355) on the 960×540 image. These line up with [both trails](qa/x1/before/f80.png). The nearer one also crosses (655,459) at Y = −123 m. The mirrored geometry fades from the shot separately. The sun enters around 17.6 s and its own glitter stays under it. I kept that path, the mirror and the actual offscreen sun position at 16 s.

## References and design

I started with Google Images searches for [ocean reflection sunset](https://www.google.com/search?tbm=isch&q=ocean+reflection+sunset), [sun glitter path on the sea](https://www.google.com/search?tbm=isch&q=sun+glitter+path+on+the+sea) and [lights reflecting on water at night beach](https://www.google.com/search?tbm=isch&q=lights+reflecting+on+water+at+night+beach). The result pages gave me no usable thumbnails. I found and inspected these photographs directly.

- [Brocken Inaglory, Sun glitter](https://commons.wikimedia.org/wiki/File:Sun_glitter.jpg) shows dense broken light below the sun and a few much more widely separated short hits on nearby wave tops.
- [Troy Allen, MacArthur Causeway, Miami](https://unsplash.com/photos/city-lights-reflect-on-the-water-at-night-mLnGwMK88LI) shows pools of warm light fanning out toward the viewer, with dark troughs separating them.

The built-in ImageGen draft used the actual 16 s frame and [this prompt](qa/x1/prompt.txt). I kept its cool foreground and scattered gold toward the sun. The first shader pass had too many dotted rows and nearly white tips. The final pass spaces them out, warms the right side and uses larger ripples in the distance. The shader follows the existing oblique swell, so some tips slope more and cluster more irregularly than the painted ones. The original sky stays intact.

## First pass and checks at 3d8430b

- Only the coast fragment shader in `club/3d-ending.js` changed. Each lamp now uses the distances along and across the viewing ray projected onto the sea. Its column widens, breaks up and fades within five meters. Beyond Y = −122 m the shader skips all eight lamp calculations. The neon and parasol origins use their original X positions and the local wading shelf.
- The open-water highlights reuse the existing filtered noise lookup, swell and chop. The viewing direction weights the color. World coordinates and forward ambient time place and move the glints. The existing `skim` envelope still blends the effect in and out. No new passes, textures or assets.
- [Consecutive 30 fps samples](qa/x1/08-motion.png) span 16–16.5 s. [Fixed camera](qa/x1/09-ambient.png) spans ambient 255.5–256.5 s through the repeat. I saw moving glints and no remaining sweeping ribbon, obvious repeated tiles, synchronized flash or cutoff jump in the samples.
- [Beach, landing, sizes and banner](qa/x1/10-endpoints.png) and [live hold](qa/x1/11-live.png). The opening and time-zero framing match visually, including the painted reflections. Moving chatters and bubbles differ between captures. The shader branch is off at zero and after 19.5 s. On a six-pixel grid, all 14,400 samples matched before and after at each of 20, 21 and 25 s. All 12,864 samples matched across the lower-left banner water and surf (x < 1150, y ≥ 680) at 41 s. The couple, title, camera, fades, name and bubble code, classic page and movie are untouched.
- Muted headless Edge via `tools/edgeguard.mjs`, isolated `qa/x1/state`, real `?everyone=1` only. Started Sunset via the local panel command. For stills I held the ending tick in the QA page and set camera and ambient times explicitly. With the normal tick restored, the Reverse Sunset command took the camera from 16.2 s back to the beach. Ambient advanced from 18.45 to 20.97 s as the camera returned to 13.71 s. Landing reached inactive Sunset with 47 chatters. Shift+P rendered 1440p, 4K, 960×540 and 1080p again. Zero page exceptions or console errors in the completed captures.
- A separate live `?fps=0` 1080p spot check reported 120 fps in `stats()` with 18 chatters at 13.31 s and 19 at 16.02 s. These are brief page readings on a shared GPU. No isolated GPU cost comparison was attempted. The initial QA run used 18780 and 18781 and released them. Another job subsequently occupied those ports, so the remaining captures used 18782 and a private Edge pipe.
- Independent Opus review of `3d8430b` passed with nits. The reviewer saw no camera-locked ribbons and wanted stronger shore lights, tighter cyan dashes, more distant gold and removal of the small wave offset.

## Fix 1 · 21 Dec 2026

[13 s before](qa/x1/15-before-shallows-fix1.png) · [13 s after](qa/x1/16-after-shallows-fix1.png) · [3. New shader at 16 s](qa/x1/05-new-shader-fix1.png) · [10–20 s strip](qa/x1/06-after-strip-fix1.png) · [Banner](qa/x1/07-banner-fix1.png)

The [1080p before](qa/x1/12-before-13-fix1.png) and [1080p after](qa/x1/14-after-13-fix1.png) show the same 13 s camera and water phase. The smaller pair above catches fewer live paddlers in front of the torch. All references marked before in this section come from `3d8430b`.

At 13 s the camera is on the landward side of the foreground torch. The old signed distance rejected the water beyond it, regardless of the falloff length. I let the same viewer-aligned column catch scattered light on both sides of the lamp, with a soft 18 m reach and a fade as the eye passes the source. Narrower spread, brighter peaks and a lower minimum leave dark gaps between the sparks. The pink neon and white festoon use the same test. The [first trial](qa/x1/13-trial-fix1.png) confirmed the reflection followed the torch out of view.

During the skim, finer wave tips replace most of the broad cyan crest highlight. I dropped the sub-texel offset, used the pixel footprint to ease out fine tips in the distance and let the existing swell carry gold farther toward the horizon. No added lookups, passes or assets. In the lower left of the 16 s still (x < 900, y ≥ 810, every other column), the average vertical run of cyan pixels fell from 3.30 to 2.22 px. Runs at least six pixels tall fell from 72 to 45. I counted pixels with green and blue above 164 and red below 150. On the right (x ≥ 1250), the highest sampled warm glint moved from row 504 to 477.

The new [51-frame strip](qa/x1/06-after-strip-fix1.png), [30 fps samples](qa/x1/08-motion-fix1.png) and [ambient wrap](qa/x1/09-ambient-fix1.png) show broken light on the shallows, clear open water after the lamps leave and no visible synchronized flash. [Beach, time zero, reverse landing and banner](qa/x1/10-endpoints-fix1.png) retain the framing and painted beach reflections. Live chatters and overlays vary. Against `3d8430b`, all 14,400 grid samples matched at 20 s and all 12,864 banner water and surf samples matched at 41 s.

Muted headless Edge via edgeguard on a private pipe, isolated real-chat server on 18785. Reverse Sunset ran from 16 s to inactive beach with 90 chatters and zero page errors. Brief uncapped 1080p readings on the shared GPU were 119 fps with 71 chatters at 14.31 s and 120 fps with 77 at 16.74 s. The test processes exited and ports 18785–18789 were free.
