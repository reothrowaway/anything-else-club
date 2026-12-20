# Beach and Sunset • 20 Dec 2026

Branch `astra-v1b` from `093e87e`. Session `01a29395-9ef8-7b71-a737-d57f93d05fad`.
The four additions default on. Append the switch to `/?everyone=1` with an ampersand to turn one off.

| Switch | Where to look | What changed | Cost |
| --- | --- | --- | --- |
| `b1=0` | Sunset hold, right of the wheel | Nearest-filtered tide marks recede on the wave clock. Fixed grains and a 2×2 ordered dither at 960×540 break up the edge. Wet sand reflects up to 72% of the mirror image, dry sand 42%. | A static 192×96 shore lookup (144 KiB), one 935-byte texture update per active surf frame and three reads on low sand in the cove. No new pass. |
| `b2=0` | Both rings around the fire | Stump sitters and standing guests cast 76-stage-pixel plum wedges with hard edges and two opacity levels. Shadows fade with distance and sit below contact shadows and admission rings. Riders, towel poses, boards and waders are excluded. | One shared batch when visible, a 32 × 256 nearest-filtered atlas and up to 128 quads. Sunset reuses the geometry during the handoff. |
| `b4=0` | Either side of the volleyball net | A cut starts 14 native pixels behind the hitter. Two grains lift, then settle. The mark fades in 870 ms. | Six reusable slots on the existing 24 Hz plate. Eight tiny rectangles per active mark. No extra WebGL draw or upload. |
| `b5=0` | Wide Sunset, under the left clouds | Short turquoise streaks appear where the swell and chop peak together. They fade toward the horizon and the gold reflection. | Arithmetic on existing wave samples. No new texture read or draw. |

These are resource counts. No GPU timing run was requested. The camera, events, walker logic, guest lighting, pixel scale and frame cap are unchanged.

## Integration

- `club/3d-ending.js` owns the sand, sea and Sunset floor batch. `club/3d-beach.js` owns the shadow atlas, placement and volleyball stamps.
- `club/3d-test.js` adds the fire batch in `stepDecals`. The only adjacent edit is in `quadBatch.add`. Two direct writes per UV pair replace the temporary eight-number array so each new shadow can use the existing batch helper without allocating one.
- No new assets, panel controls or changes to the other V1 jobs. The movie fallback stays as it was.

## Opus review of `814f90f` • 20 Dec 2026

The original smooth sand edge looked airbrushed. The new lookup uses the closest high-water sample in both world coordinates, so the dune behind the beach cannot inherit wetness from a distant section with the same X. The effect tapers out between 1.8 and 2.8 meters from the run-up line and at the cove boundary. The grain reads texel centers at mip zero. The optional textures are safe to skip during cleanup with `b1=0`.

The fire atlas now uses 43% and 34% opacity within the circle. Including the inner row removed the spot ID test from the shadow loop and made the unused stump check in `stepDecals` unnecessary. Both renderers use order −2 for fire shadows. B5 stayed unchanged.

The shore lookup matched a direct nearest-section search in all 18,432 cells, including a second check with reversed, unevenly spaced sections. Moving the scuff exposed a possible collision on a same-side return from court 3. That return now moves the mark up five native pixels. Testing both directions at every court spot over the full lifetime left at least 3.6 native pixels of clearance from bright lines and net trim.

## Local checks

The private review gallery is `qa/v1b/index.html`. Each item has full-size before and after frames, a labeled 3× nearest-neighbor crop and, where motion matters, a strip. Numbered stills show progress. The images and isolated state stay out of Git.

The capture harness held the camera and simulation still for each pair. It changed only the corresponding shader define, fire batch visibility or scuff layer. Beach crops hide the name and speech overlays in both frames. The sea and sand strips advance the water clock at fixed framing. The volleyball strip follows a second real hit. A separate reload checked all four URL switches off together and another checked the defaults.

### Review captures

I judged the full 1920×1080 frames first, then replaced the B1, B2 and B4 comparisons. Every RGB sample in all four 3× comparisons matched its source pixel. The new B1 frame shows the broken edge and wheel reflection. The B2 frame shows the circle of shadows beyond the rings. The B4 cut and grains clear the hitter's ring.

The beach frame had 45 DGG and 11 Kick chatters. Seven stump sitters, six outer guests and one passerby cast shadows in one extra draw (106 calls off, 107 on). The beach, wide sea with 70 chatters, hold with 82, reverse and return to the beach with 86 all read 30 fps in spot checks. Fresh loads with all four switches off and with defaults on also read 30 fps.

All three scripts passed `node --check`. No page errors. The capture harness produced one canvas readback performance warning. The isolated server and muted headless Edge stopped. No test profile processes or active sockets remained on 18784–18785.

## First pass at `814f90f`

The 1080p check reported 30 fps on the beach with 45 chatters, on the wide sea at 19 s with 56, at the Sunset hold with 59, during reverse and back at the beach with 71. Earlier spot readings included 28 fps during arrivals and 29 during a preview. These are short `stats()` readings, with other worktrees active on this PC. They do not measure uncapped headroom. The real-chat run covered the beach trip, rally and both Sunset directions. It did not exercise every show.

In a frozen beach frame with 14 shadow casters from both chats, the renderer counted 123 calls without the fire batch, 125 with the default two-sided passes and 124 with the single pass used here. All 14 passed the dry standing guest check. All four comparison crops matched every RGB sample in their sources at 3×. The capture harness generated a canvas readback performance warning while copying the plate for the scuff comparison.

The final page loaded without capture hooks and ran at 30 fps at 1080p with 56 chatters. In a subsequent frozen frame, ten wedges took one draw. The single-pass replay matched the live frame pixel for pixel. The two-pass replay differed at three pixels by at most five channel levels. All three changed scripts passed `node --check`. No page errors. The isolated server and muted headless Edge stopped, with no remaining profile processes or active sockets on 18784–18785.
