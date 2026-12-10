# M37 · Chrome cassette at the beach

10 Dec 2026 · GPT-6.2 Sol, high effort · Codex session `01a260f6-2964-7551-86c0-0cb67508427d`

The candidate uses design 1 and the owner's mark east of the bonfire. The editable cabinet is [boombox.blend](blender/m37/boombox.blend). The seven PNG assets and their SHA-256 hashes are in [boombox-a](club/art/boombox-a/manifest.json). Stage the feature from [index-m37.html](club/index-m37.html) and [beach-m37.js](club/beach-m37.js).

## Art and the eight review points

| Review point | Implementation |
| --- | --- |
| Flat chrome | The upright cabinet is yawed 23° and its deeper shell shows a broad silver top and a shaded right face. The rest sprite has 303 `#cfd2dc` chrome pixels and 106 `#8c90a4` shade pixels. The shade defines the right side and the lower rail. The top has a `#f6f8ff` specular edge and `#8ee6f2` sky return. The `#ffb46a` rim stays inside the one-native-pixel `#2a1530` outline on the west edge. |
| Silhouette | The mesh contains a carry handle, dark `#531b50` speaker cones, bright `#ded2e4` dust caps, a `#352c46` cassette window, metal cassette door, transport buttons, and rubber feet. Two cream `#ffe7ad` note sprites have plum edges. |
| Grounding | The 53 × 14 native-pixel shadow combines a dark contact shadow with a soft upper-right cast. The cast layer's peak alpha rose from 40 to 50. The sand receives the shadow before rain. |
| Scale and spot | The largest cabinet frame is 38 × 28 native pixels. The stage shows it at 76 × 56 with nearest-neighbor sampling before the 1.25× landing zoom, or about 95 × 70 in the landing. The ground mark is world (1259.2, 2234.4), landing (1334, 543). The east party mark moves inward toward the fire. `overflow-62` is excluded from resident and janny assignments. |
| Speaker clearance | The flanks and near north arc fill first. The first seven marks are 73–131 landing pixels from the box. Farther north marks fill next and foreground marks fill last. Holds account for nearby ordinary spots and the active party marks. |
| Beat | The four states are rest, kick, decay and release. Each uses the same flat materials and cassette geometry. The kick moves the cones and squashes the body one native pixel around its ground pivot. Decay restores the case while the cones settle. Release is byte-identical to rest. The page uses the existing BPM and dance moves. Notes rise 24 stage pixels and fade, with a cap of three. |
| Idle and party | At idle the cabinet stays at rest and emits one slow note every 6–8 seconds at 118 BPM. The bonfire party pulses the cabinet on the same beat and clears its notes. The existing `ctl.partyMusic` setting controls the beach party's `s.music` start, step, and stop hooks. The owner leaves it off. |
| Depth, rain and endings | The body sorts against walkers from its front-bottom edge. Tags near the cabinet and during a grid ending sit above it. The beach's same rain drops are drawn over the body. The grid ending uses the projection of the cabinet's world ground anchor for both cabinet and shadow. The anchor-key ending fades the ground-locked prop under the incoming video. |

The Blender build uses the beach's 26° orthographic view and 19 native pixels per meter. The camera profile comes from `blender/m17/beach_pack_render.py`. Cycles rendered the cabinet tile at four times native resolution on each axis using the local RTX 3050. The pack selects the center sample of each native pixel and quantizes it to the flat palette. This keeps edges and the cassette window from picking up blended colors as the cones move. The comparison's middle panel uses the original M36 ImageGen draft.

## Page and Claude handoff

- Claude's saved candidate already carries the first M37 page merge. Apply the revised priority order and sprite-sized rain bounds from `beach-m37.js`, and use the rebuilt art pack. The QA index now carries the same party-music hook as that candidate.
- Bring across the M37 beach reservations, path handling, prop and ending code from `beach-m37.js`. Keep the QA index's script tag pointed at `beach-m37.js` while reviewing. The shipping index should load the integrated `beach.js`. Add the seven PNGs and manifest to the repository's art allow-list on promotion. The panel retains its existing labels and commands.
- The model and art pack build with `tools/m37-build.py` in background Blender and `tools/m37-pack.py pack` in Python with Pillow. The review sheet comes from `tools/m37-pack.py review`.
- The QA files start from the live-file snapshot around `c9405d1`. The control and live HTML files received concurrent edits during M37. Merge the M37 changes into Claude's current index when promoting.

## Opus review follow-up

- The four rebuilt sprites match their SHA-256 manifest. The old `#a7afc5` tint has zero pixels in the new frames. Decay changes 39 native pixels in the speaker region and retains the rest silhouette. All warm pixels sit inside the west-side outline. The shadow's cast peak is 50 alpha. [Enlarged frame check](drafts/m37/render/frame-proof.png)
- The partial crowd settled on six marks 73–131 landing pixels from the box. All 20 marks filled with distinct claims under load, and an excess dancer received an ordinary spot. Emote changes, name tags, the bonfire handoff, limbo, the duel, and both beach trips passed. [Main QA run](drafts/m37/checks/1796925959004/checks.jsonl)
- The first entrance test timed out with the dance marks at capacity. A separate real-chat pass reserved space and tracked one walker reaching a dance mark from each entrance. It then captured the unobstructed landing with four dancers and sampled four rain-affected cabinet pixels at a rain level of 0.28. [Entrance and still checks](drafts/m37/checks/1796926279647/checks.jsonl) · [Rain crop](drafts/m37/rain-crop.png)
- The beach party ran with its music switch off. Turning it on in the isolated panel initialized the existing music hook, stepped it eight times, and stopped it once on interrupt. The test restored the switch to off. [Audio hook check](drafts/m37/checks/1796925959004/audio.jsonl)
- The grid screenshot is from about 4.24 seconds into the camera move. The cabinet and shadow use the projected ground point, which moved from (1334, 543) to (1381.5, 612.9) at the sampled moment. The anchor-key screenshot captures the box during the incoming video's crossfade, with opacity measured at 0.50 before and 0.83 after the screenshot. Both paths restored the beach layer. [Grid frame](drafts/m37/ending-grid.png) · [Anchor-key frame](drafts/m37/ending-anchor.png)
- Real DGG chat supplied the residents. QA temporarily equipped catalog dance emotes on those residents to reproduce the crowds. Kick was offline and delivered zero messages. The 29.37-second dance clip is 1920 × 1080 at 30 fps. FFmpeg decoded all 881 frames and reported a video stream only. [Dance-area recording](drafts/m37/dancers.mp4)
- Both review runs finished with zero browser errors and released their Edge profiles and test ports. The hashes of the live index, beach, and panel files matched their preflight values.

## Original M37 verification

The browser harness ran the actual club on ports 18782–18783 with isolated state, a fresh headless Edge profile, and `?everyone=1`. Real DGG chat supplied the walkers. During the crowd and switch checks the harness temporarily equipped existing catalog emotes on those walkers. The Kick connection subscribed and the channel status reported offline. Kick delivered zero messages.

| Check | Result |
| --- | --- |
| Entrances and leisure | Real residents reached the cabinet from the west and east. The idle cabinet stayed at rest and emitted one note. The busy cabinet cycled all four frames with at most three notes. [First pass](drafts/m37/checks/1796924265519/checks.jsonl) |
| Capacity and name tags | After moving two crowd marks to clear neighboring reservations, all 20 filled with distinct claims. Excess dancers got ordinary spots. With the panel's name setting enabled, a rounded DGG name tag rendered in front of the cabinet. [Revised capacity pass](drafts/m37/checks/1796924702836/checks.jsonl) |
| Emote changes | A real resident gained a dance mark, moved to a different free mark on a second dance emote, returned to an ordinary spot on YEE, then reached a dance mark again. The earlier full-room attempts showed waiting residents taking the vacated marks first. [Switch pass](drafts/m37/checks/1796924981481/checks.jsonl) |
| Shows and weather | The bonfire show cleared ordinary dance claims and note sprites, pulsed the cabinet and restored dancers after release. The limbo contestant crossed and finished. The duel's cast took its marks and released. Light rain passed over the cabinet. The cabinet stayed fixed to its sand mark as the camera traveled in both directions. [Scene checks](drafts/m37/checks/1796924265519/checks.jsonl) |
| Endings | The grid path projected the cabinet and shadow during playback and restored their beach layers on return. The check sampled the start and 16 seconds. The anchor-key pack played while the prop faded under the cut, then restored the beach layer. The first legacy attempt used the wrong local URL and logged 404s; the corrected run used `/mm/packs/ending-a/` and completed with zero browser errors. [Ending checks](drafts/m37/checks/1796924702836/checks.jsonl) |

The revised capacity and ending pass and the emote-switch pass finished with zero browser log or JavaScript errors. The model was saved in Blender and all seven PNG digests matched their manifest. FFmpeg decoded all 881 frames of the 1920 × 1080, 30 fps H.264 recording. It runs 29.37 seconds with a video stream only. Headless checks used software rendering after the first launch attempts hit an Edge GPU-process error. The editable art was rendered separately on the local RTX 3050. Browser and server ports were released after each run.

[Three 1920 × 1080 comparison panels](drafts/m37/compare.png) · [100% crop](drafts/m37/crop-100.png) · [640 × 360 JPEG at quality 33](drafts/m37/phone.jpg) · [Dance-area recording](drafts/m37/dancers.mp4)

