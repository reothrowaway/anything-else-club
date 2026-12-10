# M35 · Admission ring

10 Dec 2026 · Anything Else? · Staging handoff for Claude · Codex session `01a260ca-b493-71d0-9aef-d209378224e5`

The owner chose [M33 design 3](drafts/m33/armband-3.png). The [test page](club/index-m35.html) draws a floor ring beneath each chatter and leaves the existing source-colored name box in place. A square K clasp identifies Kick. A round white disc with a blue D identifies DGG.

## Art and placement

- The [sprite atlas](club/art/armband-a/rings.png) is 140 × 228 native pixels. The [manifest](club/art/armband-a/manifest.json) records the rectangle and foot anchor of all 54 cells and the PNG SHA-256. The [generator](tools/m35-art.py) rebuilds both files. The PNG hash is `51888bbd76a9b588d80b4702676eec776fdb1e11c844aafe8be9837051c0dca6`.
- Each source has three ordinary footprints, 20, 24 and 30 art pixels wide by 9 high. The front band is two art pixels thick and the rear band is one. The base clasp is 7 × 7 with a 5 × 5 glyph. Both sources use a one-pixel `#0A0818` outline. Kick uses `#53FC18`, `#B8FF8C` and `#1F7A0C`. DGG uses `#3D8BFF`, `#9CCBFF` and `#1C3F9E`, plus white on the clasp.
- The target width is 1.2 times the visible emote width, rounded to the closest footprint. The script samples the alpha bounds of the page's decoded emote still once per asset and resolved box size. It uses the layout width while an image loads or if the browser cannot read its pixels. A resize or costume change updates the fit.
- The atlas draws at 2× with nearest-neighbor sampling before the walker's ordinary depth and camera transforms. Growth below 1.25× uses the base art, 1.25× to below 1.75× uses the 1.5× art, and 1.75× through 2.5× uses the 2× art. The shadow's continuous supporter growth is divided out. Each step has its own glyph drawing.

## Walker behavior

| Case | Page behavior |
| --- | --- |
| Standing, walking, dancing or queued | The back sprite sits between the shadow and body. The front sprite sits between the body and name. Both share the foot point. A bounce, a costume and the supporter glow belong to the body. The ring stays flat and steady. |
| Name and optional source oval | The tag moves from 7 to 15 stage pixels below the foot on marked walkers. While enabled, the admission ring restores the ordinary contact shadow for `?wear=ring`. Turning bands off restores the page's wear setting. |
| Stool or booth | The existing seated state selects only the clasp. Its anchor follows the emote's visible lower-left edge above the seat. A rail lean retains the floor ring. |
| Rails, stools and stairs | The walker element owns both sprites and the existing depth order. Floor placement follows the shadow anchor. Props occlude the whole actor. |
| Moderators | The walker's chat source selects the badge on a real moderator's penguin. A standby penguin acquires its badge when that source's moderator speaks. |
| Shows and mascots | Club cast members, M34 beach cast members and temporary performers lose the mark during their role. M34's gathered audience keeps it. The DJ sheep is outside the walker collection. |
| Beach and ending | The travel script preserves marks on ordinary chatters. The beach uses the same cells and outline. Occupied inner bonfire stumps use a clasp. In the sunset sequence, the ring travels with the actual walker or its copied figure over the video. |
| Reflection and cleanup | The floor-reflection renderer still samples only the emote. Removing a walker releases its size and shadow observers. The ring has no animation, timer or frame loop. A changing shadow scale updates the two transforms only when their values change. |

## Integration

The test copy adds `scaleAt` and `emoteStill` to `window.__club` and loads `<script src="/club/armband.js"></script>` after the main inline script. Use those same additions when integrating. Run `node tools/m35-page.mjs --check` to verify the test copy byte-for-byte against the current live source plus those additions. The script fetches the atlas and manifest relative to `/club/art/armband-a/`.

For a release, add `armband.js` to the deploy script's page-file copy and `armband-a` to its art-directory copy. The repository currently ignores new art directories. Allow-list `/club/art/armband-a/` or stage exactly its PNG and manifest when promoting.

The default is on. The test URL `?everyone=1&band=0` starts with bands off. The panel setting can call `window.ClubArmbands.on(true)` or `on(false)` when the saved setting arrives or changes. To preserve a URL override as the other panel options do, skip the panel assignment when the URL contains `band`. Claude owns the live page, panel integration and release.

## Real-chat visual checks

[Three-way comparison and 100% details](drafts/m35/compare.png) · [Beach still](drafts/m35/beach.png) · [640 × 360 compressed phone frame](drafts/m35/phone.jpg)

The two club captures use the same wide camera as design 3 and the same frozen crowd as each other. The first four detail crops come from a separate mixed-source capture with 14 ordinary live DGG walkers. The public Kick channel was offline. The page processed 25 genuine historical messages through its regular Kick listener, spanning 15:46:10 to 16:37:24 UTC on 10 Dec 2026. They supplied 16 ordinary Kick walkers in that capture. Three speaking moderators had rings, and both stand-in penguins had bare feet. A real DGG chatter was seated for the detail. For the fifth detail, a separate local ten-sub support event grew a real DGG chatter to 2×. The QA script placed that walker on clear floor and temporarily hid neighbors. The saved frame uses the 2× atlas cells and retains the supporter glow. [Session counts and initial candidates](drafts/m35/qa-coverage.json) · [Visually verified crop coordinates and sources](drafts/m35/qa-crops.json)

The beach still shows both band colors against the sand. At phone size the green band and blue-white rim are easier to distinguish than the individual letters. The smaller D in particular needs the full-size view to read reliably. The source-colored name boxes remain an additional cue whenever the page shows them.

On a real walker, switching the feature twice produced a single two-part ring. The legacy source oval returned when bands were turned off. The name moved to 15 px, the door queue and beach travel kept their marks, and the club and beach cast states hid them. Two ring nodes on a stationary walker received zero attribute writes in five seconds. The seated clasp also accounts for asymmetric transparent padding when the page flips an emote. [State checks](drafts/m35/qa-supplement.json)

During sunset video playback, 63 marked walkers had moved onto the visible overlay. Switching bands off cleared all 63 marks. Switching them back on restored all 63. Every ring element belonged to a walker. [Ending check](drafts/m35/qa-ending.json)

## Frame timing

The final headless Edge run used the club's full-resolution reflection canvas. The same 80 walker objects stayed present for all four 12-second samples at the same camera zoom. The roster included 58 ordinary live DGG walkers, 16 ordinary Kick walkers from genuine chat history, four chatting moderators and two stand-in jannies. Frame intervals come from the page's actual walker-update timestamps. [Raw timing, CPU time and frame percentiles](drafts/m35/qa-timing-current.json)

| Page cap | Rings off | Rings on | 95th-percentile frame interval, off → on |
| --- | ---: | ---: | ---: |
| 30 fps | 19.1 fps | 16.4 fps | 78.2 → 175.6 ms |
| Uncapped | 19.2 fps | 15.3 fps | 92.0 → 163.7 ms |

At 80 walkers, the rings-on samples were slower in both modes. All four samples fell below 30 fps. The RTX 3050 laptop GPU also had background activity, and a process check during the benchmark found zero Blender processes. The page reported “Dear Leader arrives: finished” at the end of every sample. Activity during event teardown was not independently timed. One off/on pair per mode establishes the observed difference on this PC. Background load and event timing limit how precisely that difference can be attributed to the rings. OBS and streaming were outside this headless measurement.

An earlier four-segment capped run with the previous half-resolution reflection renderer held 30.0 fps with rings off and on at 22 walkers. The earlier 24-walker four-way run also held the 30 fps cap, with considerable variation when uncapped. A preliminary 83-walker run lost cohort members and was excluded from the comparison. [22-walker measurements](drafts/m35/qa-timing-30.json) · [24-walker measurements](drafts/m35/qa-timing.json)

The QA server and guarded Edge sessions were closed. The final cleanup check found no M35 browser processes or listeners on ports 18780 and 18781.
