# F1 · 3D club and beach fidelity

12 Dec 2026 · Codex session 01a26b5d-dcee-7f73-acbc-fe620bef738b · branch `astra-f1` · base `a44a642e55fc37aa1bd80334561e2fd1cb545b43`

[Native comparison sheet](qa-out/f1-sheet.png) · [Trip](qa-out/final/trip.mp4) · [Quickdraw](qa-out/r1-final/quickdraw.mp4) · [Fix round 1](#fix-round-1)

The media, traces and capture helpers stay in this worktree under ignored `qa-out/`. They contain real chat. The links are local. File references below are under `club/` and evidence paths under `qa-out/`.

## 01 · Road

Two source-over draws at 1−s and s left a transparent band. At equal z the two base images could also arrive in either order. `3d-beach.js:208–210,429–435` puts night first at that depth and keeps it opaque. State fades on transparent pieces, circuit gain and additive compositing still use the original rules. One more line came from the last texel row of `pack-m/lit.png`. On the central asphalt its median RGB is 17/8/49. The penultimate row and first park row both read 36/27/97. `3d-test.js:1045–1047` extends the adjacent row over that two-stage-pixel border during the handoff. Neither painting was changed.

The fixed camera test uses panel trips in both directions. For stills only, it holds the join at y 540, zoom 1.25, and selects the three blend amounts while chat and animation continue. `road.txt` gives the last club and first park rows across x 480–1379 plus the park canvas readback. `main/` and `final/` have the corresponding PNGs named for the destination and s. The movie uses the normal camera and fade.

Median stage RGB at y 539 / y 540. The last column gives the minimum park alpha out of 255.

| Direction | s | Main club / park | F1 club / park | Main → F1 alpha |
| --- | ---: | --- | --- | ---: |
| Down | 0 | 17,8,49 / 36,27,97 | 36,27,97 / 36,27,97 | 255 → 255 |
| Down | 0.5 | 59,28,69 / 59,30,68 | 68,38,93 / 68,38,92 | 192 → 255 |
| Down | 1 | 97,49,89 / 97,49,90 | 97,49,89 / 97,49,90 | 255 → 255 |
| Up | 1 | 97,49,89 / 97,49,90 | 97,49,89 / 97,49,90 | 255 → 255 |
| Up | 0.5 | 59,28,69 / 59,30,68 | 68,38,93 / 68,38,92 | 191 → 255 |
| Up | 0 | 17,8,49 / 36,27,97 | 36,27,97 / 36,27,97 | 255 → 255 |

The band is gone. At half and full sunset the two rendered medians still differ by one blue level, consistent with rounding through different canvas and shader paths. Neighboring rows on each side have the same respective medians. Individual painted reflection marks differ across the two images. Comparing the source rows over x 240–689 after excluding the night border, the median absolute difference is 0/0/0 at both endpoints but the mean is 17.9/13.3/8.2 at night and 14.7/12.9/6.1 at sunset. I kept that painted variation.

## 02 · Quickdraw

The multiply pass used the nearest depth for an already blended pixel, lighting visible floor through both hats. `3d-quickdraw.js:346–383,816–858,1254–1269` shares one spotlight calculation. The room gets its own pass before the people draw (`3d-test.js:1978`). Cast, props and rings get their own fragment light. The auxiliary depth still occludes the additive beams and pools. `3d-crowd.js:496–517` rejects coverage below 6% before depth and premultiplies the tinted actor color for blending. The flash, vote, move and timing are unchanged. Beach Quickdraw uses the original beach finish without the club light sequence.

See `02-a1.png` and `02-b1.png` at 1080p and `02-a2.png` and `02-b2.png` at 4K. These use matching camera close-ups on each hat during voting. The underlying textures still have soft edges. The initial shader hook missed the sprite tint and alpha multiply. See Fix round 1 for the correction and refreshed crops. The club movie follows both actors with the scripted camera. See also the beach sequence in `live/beach-quickdraw-*.png`. The initial movie in `final/quickdraw.mp4` caught one deciding vote for Pardner and the holiday snowball sequence. The first run also saw a zero-vote round. Other seasonal finishes were not exercised.

## 03 · Limbo

The three one-frame PNGs included wet returns and stray pixels. New `assets/limbo-f1-{crossbar,set,near-stand,reflection}.png` files separate opaque silhouettes from the mirror fragments at the original grid and offsets. Original pack, manifests and checksums are untouched. `3d-life.js:17–18,140,484–498` draws a soft, non-depth-writing reflection in the club room pass before people. `3d-pieces.js:28–39,84` uses the clean art in both the static mask and the moving coverage sheet. This matters because a reflected pixel in either one can still punch through the participant. `3d-test.js:1454–1468`, `3d-crowd.js:1399–1400` and `3d-mirror.js:123` put two small contact shadows below the beach stands and feet. The sand gets no mirror layer.

See `03-club-1.png`, `03-beach-1.png` and their `-2.png` 4K counterparts. Both after shots were taken during the hold under the pole (phase 3). The 4K frames catch the full lean. Live poses and nearby chat differ.

## 04 · Floating text

`3d-crowd.js:1207–1239,1309–1314,1470–1487,2382–2391` keeps a one-shot flag for the Fight reveal, drops both result cards and the welcome bubble, swaps fight punctuation for emoji and limits the beach role labels to Quickdraw. Rings, poses, reactions, LED notes, gift thanks, names and speech remain. The two 3D show modules already use emoji and the coconut picture. No changes were needed there.

See `04-fight.png`, `04-welcome.png`, `live/*.png` and the traces. Panel commands exercised Fight, Quickdraw, Reeducate, both welcomes, Dear Leader, party and Limbo in their respective room variants. Conga and Spill ran in the club, Yacht and Coconut cart on the beach. The opposite-room requests for those four have no show there. The first run ended during the cart, so the final run repeated it through `final/cart-end.png`. A DOM observer found no non-Quickdraw result or welcome cards, duel labels, banners or alphanumeric show pops. Visual checks covered the two rooms including the winning poses. Ordinary chat can still cover a show.

## 10 · Whole names

`3d-crowd.js:2370–2380` switches visibility once per tag. `3d-test.js:1271–1290` and `3d-pieces.js:140–190` replace polygon clipping with a 5 by 5 grid over the cutout, inset from transparent margins, following the sprite pivot, tilt, size and waterline. At least 13 covered samples hide the whole tag. The default uses the same active scenery, priority, mover frames and boombox exception as before. Optional depth mode uses the same majority rule. This is a body estimate, so unusually asymmetric emotes may change visibility a little early or late. Chat-on-chat overlap is untouched.

See `10-beacon.png` for the hidden case and `10-rail.png` for the intact case. For repeatability the still probe held an existing janny at the obstruction. The beacon comparison uses the original QA5 room view. The extra rail check uses the same rail area with a small difference in settling zoom. The optional depth path was inspected in code only.

## 11 · Towels

The feet pivot stays put as a towel guest lies sideways. `3d-test.js:1628–1634` moves both halves of the admission ring toward the torso by 36% of scaled height times the horizontal component of the lean. Only settled, tilted towel guests outside the ending qualify. See the same lower-left towel group at the wide beach camera in the sheet and `live/beach-wide.png`.

## 15 · Door fans

`door-probe1.png` and `door-probe2.png` show main, main with outlines disabled, then the local fix. The depth ink darkened narrow gaps in the curved trim. `3d-test.js:1008,2021–2031` marks the two Entrance shell materials before merging and excludes them from the outline pass alone. Other surfaces keep their outlines. No geometry changes. See `15-1.png` and `15-2.png`. The original stepped silhouette remains.

## 14 · Floor returns

`3d-test.js:22–23,466–473` changes the floor grid from 9.5 by 8 to 15 by 13 cells per world unit. Axes, jitter, strength and dark-gap probability stay fixed. I picked `?streak=new` as default. The room keeps long, saturated alternating pink and blue columns and the director peek breaks up the large rectangles. The dance crop mean changed from RGB 98.00/78.57/157.23 to 98.21/78.54/157.00. These are live captures with different guests, not a photometric calibration. `?streak=old` restores the original grid. See `streak-room.png` and `streak-dance.png`.

## Initial coverage and handoff

I used guarded headless Edge on 18784, isolated state, `?everyone=1`, real DGG and Kick subscriptions and panel commands. I disabled automatic camera movement for comparison views. Main comparisons use the unmodified page, a browser replay of the base revision's JS and the original QA5 captures. The two road and hat probes control the camera for stills only. Different live crowds, poses and particle phases are expected. The full show run preceded the final base ordering and border fix, light coverage for attachments and wide-emote sampling cap. I rechecked the affected views on the final page.

The final trace reached 1,371 DGG messages and zero Kick messages. Live Kick presentation remains unverified. No synthetic chat was used. No page errors occurred. The only diagnostic in the comparison run was the Canvas2D readback warning from the road probe. All seven changed JS files passed `node --check` and the tracked diff passed `git diff --check`.

The local copy of the Q1 driver used a debugging pipe and its real-time recorder at 1080p. Trip recorded 1,825 frames over 62.4 seconds (29.2 fps) and Quickdraw recorded 1,237 over 55.9 seconds (22.1 fps). I decoded and sampled both movies, including the Quickdraw close-up. The capture skipped frames, especially in Quickdraw. Switching to 4K for stills visibly stalled capture. No performance pass, OBS check or hosted test was run. The server and guarded browsers were stopped and the port, profiles and processes checked.

This worktree is for local review. The evidence stays untracked and no merge, push or deployment was attempted.

## Fix round 1

12 Dec 2026 · Codex session 01a26b5d-dcee-7f73-acbc-fe620bef738b · branch `astra-f1` · review base `0c52663956e318f6159dcfc55b65f94e48124e6e`

[Round 1 comparisons](qa-out/r1-sheet.png) · [Real-time club Quickdraw](qa-out/r1-final/quickdraw.mp4) · [Room camera](qa-out/r1-soft.png)

### Sprite coverage and Dear Leader

My first review missed a silent shader replacement failure. The r187 sprite fragment in `vendor/three/build/three.module.js:577` has no premultiplication include. The old hook therefore skipped both the gold tint and the alpha multiply. With source blend factor ONE, even faint texels added their full color. The earlier conclusion that the cutout edges were correct was wrong.

`3d-crowd.js:496–519` keeps the 6% alpha test, inserts the original gold tint before the final brace and multiplies output RGB by alpha once. The spotlight gain follows that step. I checked the linked WebGL program on a real walker and during Dear Leader in each room. Before, the flag was set but both expressions were absent. Now the tint, explicit multiplication and premultiplied blend define are present. The red and white hat turns gold along with the face. The aura stays separate.

The first corrected close-ups exposed a second edge where partly transparent actors blocked an entire floor pool. `3d-quickdraw.js:310–353,386–402,859–875` now writes coverage into the existing single-channel people target during its depth pass. Each beam and pool blends the two visibility results according to that coverage. This reuses the draw and target. The original spot timing, flash and camera are unchanged. Overlapping translucent actors still share a single nearest depth.

See `r1-leader-club.png`, `r1-leader-beach.png`, `r1-room.png` and `r1-soft.png`. For both hats see `r1-02-a1.png` and `r1-02-b1.png` at 1080p and `r1-02-a2.png` and `r1-02-b2.png` at 4K. The corresponding `02-*.png` pairs use the original main baseline. The soft edges blend into the room without the blown-out outline. The seasonal snowballs and snow particles remain visible.

### HD lighting and compiled materials

`3d-test.js:906–914` applies the same actor lighting when building each HD material, including a replacement on a reused mesh. `3d-crowd.js:2026` and `3d-beach.js:2156` use this path for duel rings and water ripples. `3d-quickdraw.js:1274–1290` marks patched materials for recompilation after changing the program key and compile hook. The admission band batch's linked shader included the lighting branch.

The regular club show uses floor pools. The regular beach show creates HD duel rings but leaves the club spotlights off. I checked both. For `r1-final/ring-probe.png` only, I briefly enabled the existing duel roles on the club cast during voting. Both HD programs linked with lighting active at room level 0.24 and both spots at 1. In `r1-final/beach-rings.png`, the visible duel and ripple programs linked with the effect inactive. The still probe was cleared before the movie.

### Prone guests

`3d-test.js:1622–1626,1642` computes the prone inset before the band eligibility check. Both the standard shadow and the two chat-specific wear variants use the same inset as the admission ring, even if a band is hidden. Upright guests keep zero offset. See `r1-towel-towel-wide.png` and `r1-towel-left.png`.

### Recheck

I compared the prior commit's JS with the worktree on the isolated 18784 server. Guarded headless Edge used the Q1 driver with its debugging pipe and real chat only. Still probes used a stationary existing janny, room framing at zoom 1.25, and close-up cameras on each actor during voting. The extra stills in `r1-match/` check both facing directions for a matching view. Animation phases and the live crowd differ between captures. The movie uses the normal show, camera and clock.

The 1080p movie captured 2,002 frames over 55.9 seconds at real timestamps and encoded at 30 fps. I decoded the movie and checked the vote, both hats during the move, the holiday effects and the return. There were no votes in this round and the coin flip chose Yeehaw. The final run reached 184 DGG messages and zero Kick messages. Both subscriptions connected, but live Kick presentation remains unverified. No performance pass was run.

All four changed JS files passed `node --check`. The five browser runs have empty `errors.json` files. I stopped my server by PID and verified no F1 browser, listener on 18784 or temporary profile remained. The captures stay in ignored `qa-out/`.
