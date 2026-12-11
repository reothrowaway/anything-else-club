# M38 · 3D club matching pass 1

10 Dec 2026. Local test page. [After](drafts/3d-test/pass1/3d-after.png) · [Real club](drafts/3d-test/pass1/real/shot.png) · [M36 page](drafts/3d-test/pass1/3d/shot.png).

## What changed on screen

| Area | Pass 1 | Remaining difference |
|---|---|---|
| Sign, lamps and neon | The new glTF uses all seven authored pink-to-white sign bands. Tube charts keep their source radiance and the sign gets a separate gain. Lanterns, the concentric bar rings, shelf, deco fins and cornice keep their own colors. A short linear-light halo spills into adjacent native pixels. | The smaller tubes still have harder edges than the production plate. Its shell lamps show more shading through the glass. |
| Violet fill | The enamel charts carry the original baked color gradients. Combining emission with a small base-color contribution restores violet floors, street and alleys without running point lights over them. | The wash is more uniform in the 3D room. Cycles gives the furniture more contact shading. |
| Floor and street reflections | Three separate mirrored cameras capture geometry at the floor, road and bay elevations. Nearby geometry has the strongest return. A top-down GPU texture adds the long, broken fixture streaks. It uses the original M10 glossy-only sleeve positions for the street, cyan entrance and lounge accents, plus the exported truss heads and tile edges. Streaks turn toward a moving camera. | The broad glossy floor still has less variation near the DJ and dance tiles. The static mirrors omit walkers. Moving views update the mirrors in rotation. |
| Promenade hotspots | The M36 light nodes retain their names and positions in the file. The M38 page disables their runtime lighting. The paving instead gets a lower-strength share of the colored return and a lavender base. | Grout and tile boundaries are more pronounced than in the target. |
| Facade, city and windows | The builder softens each masonry chart around its own mean and cools it. The scene uses padded color swatches, separate repeating brick textures, and world-anchored blue and pink glints on the recessed glazing. | Facade relief is flatter. The window glints approximate the reflected canopy and portholes. |
| Bay and skyline | The towers retain their authored luminous windows. The bay combines its own mirrored view, colors from the twenty shimmer groups and animated, pixel-stepped ripples. | The 3D water uses a repeating wave pattern. The target has more irregular dark breaks between the columns. |

The room is drawn from glTF geometry in both camera modes. The supplied screenshots serve as comparison images. The separate page sprites, scrolling text and the planned outline and posterization pass are outside this build.

## Model and registration

[Builder](blender/m38/build_model.py) · [Geometry and camera verifier](blender/m38/verify.py) · [SHA-256 manifest](club/art/club3d-b/manifest.json).

The builder reuses the four M36 source charts previously baked on the local RTX 3050. It retrieves each named material cell before JPEG compression, combines its channels in linear light and packages 27 embedded PNG textures across 30 unlit materials. This pass required no new Cycles render. Repeating masonry uses mipmaps. The small shared swatches have padded edges and use base-level filtering to avoid sampling neighboring materials.

All 2,582 named scene nodes match M36. All 9,712 geometry accessors match in metadata and underlying bytes. The verifier projected nine M36 landmarks through the camera decoded from the new GLB. The middle and east door crossings differ from pack-m by 0.50 stage pixels. The west crossing, four dance corners, west stools and DJ approach round to 0.00 pixels. The SHA-256 of the M36 rollback GLB still begins with `8c42fd76`.

| Model file | Bytes |
|---|---:|
| club.glb | 38,988,356 |
| camera.json | 907 |
| lights.json | 470,321 |
| manifest.json | 519 |
| Whole club3d-b folder | 39,460,103 |

## Rendering cost

The room samples a prelit color texture without evaluating the 56 exported punctual lights per fragment. The three 768 × 432 half-float reflection targets cost 7.59 MiB in color storage, plus depth. At a parked camera they render once. During camera movement the page refreshes at most one mirror every 55 ms. The wet surfaces sample a mirror and a shared fixture texture per fragment.

The fixture field uses one batched draw into a 1024 × 1280 RGBA8 texture, 5 MiB. It refreshes when the horizontal lighting direction or perspective eye changes. A page-camera zoom reuses it. The water ripple moves in the surface shader. Window glints also run in the material shader. The halo adds one full-screen draw with nine samples of the scene color. At the default 960 × 540 its color target costs 1.98 MiB plus depth. Full-resolution mode uses a multisampled target.

## Capture and timing

[Capture and timing runner](blender/m38/check.ps1) · [Frame meter](blender/m38/meter.js). The runner uses `tools/club-shot.mjs`, the local server on 18787 and a separate headless Edge profile on 18788. A Node load hook changes only the helper's hardcoded debugging port and, for timing runs, adds `--disable-frame-rate-limit` and `--disable-gpu-vsync`. The delivered capture uses the standard flags, `PAGE=/club/3d-test.html`, `QUERY=dgg=0&kick=0`, a 1920 × 1080 viewport and a 15-second fill.

Headless Edge reported ANGLE D3D11 on the NVIDIA GeForce RTX 3050 6GB Laptop GPU. Each timing covers eight seconds at the settled page camera, after exercising zoom, free fly, orbit, help and camera reset. Floor picking returned a hit. Each pass had zero chatters, zero reported page errors and WebGL error code 0. The separate full-resolution check returned a 1920 × 1080 drawing buffer and 40 draw calls.

| 960 × 540 run | Draw calls per frame | Animation frames/s | Median interval | 95th percentile | Longest interval |
|---|---:|---:|---:|---:|---:|
| [Pass 1](blender/m38/timing/result.txt) | 40 | 746.7 | 1.2 ms | 2.3 ms | 7.8 ms |
| [Halo disabled](blender/m38/no-halo/result.txt) | 39 | 528.9 | 1.9 ms | 2.8 ms | 8.1 ms |
| [Wet surfaces disabled](blender/m38/no-wet/result.txt) | 34 | 604.0 | 1.6 ms | 2.5 ms | 6.4 ms |

The full pass submitted 521,810 triangles per settled frame. Six draws come from batching the wet receivers separately and one from the halo. These single-run frame intervals include browser scheduling. The disabled-effect runs happened to be slower, so the timings do not establish an incremental GPU time for either effect. They cover an empty headless room. Production OBS load and an active crowd were outside this measurement.

The delivered PNG is 997,937 bytes, SHA-256 `3dc6aa3147f39b947c1ee32c79953dfa1a3ded497c5764661ecb01e13da53ad8`. The HTML is 3,066 bytes and the page module is 40,206 bytes. The local packaging and verification scripts are in [blender/m38](blender/m38).

Cleanup verified zero Edge processes with the M38 profile. Test server PID 42708 was stopped by exact PID and ports 18787–18789 had zero listeners afterward. Weekly usage was 89% at handoff.

## Image comparison

The fixed-camera still shows longer gold, pink and cyan streaks on the street and a quieter lavender promenade. The dance floor is brighter and more evenly lit than the target. The silhouettes of the lamp and tile returns still repeat more regularly than they do in the production render.

[Comparison script](blender/m38/compare.py). The measure below is mean absolute sRGB channel error on a 0–255 scale. Both captures are reduced to native size, then blurred by two native pixels to emphasize lighting and palette. The full-scene measurement excludes the bottom 40 native rows containing the 3D help overlay. The target's page sprites and screen content remain in the comparison.

| Compared region | M36 error | M38 error |
|---|---:|---:|
| Scene above the help overlay | 44.6 | 19.2 |
| Sign and wall | 50.6 | 16.2 |
| City roofs | 45.3 | 13.2 |
| Window bays | 44.0 | 18.8 |
| Water and skyline | 59.5 | 22.0 |
| Street and promenade | 44.7 | 23.5 |
