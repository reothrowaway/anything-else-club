# U6 · Yee rides through the club

13 Dec 2026 · astra-u6 · 3D page only

## Reference and design

I started with [wheelchair on Google Images](https://www.google.com/search?tbm=isch&q=wheelchair) and used image searches for the components. The compact [Rogue frame in profile](https://www.newvisionsmedical.com/product/rogue-rigid-ki-mobility) and [TiLite frame](https://www.permobil.com/en-au/products/manual-wheelchairs/tilite-twist) informed the side and plan views. The [rear wheel and handrim](https://www.hmemedicalshop.com/rear-wheels-with-handrims-for-invacare-wheelchair-24-1133310.html) and [caster fork assembly](https://wheelchairparts.net/blue-aluminum-caster-fork-assembly-with-4x1-40-soft-roll-wheels-in-silver-color/) informed the separate rolling and steering pivots.

The [sling seat](https://wheelchairparts.net/18-x-16-invacare-ultra-light-sling-seat-non-padded/), [tension back](https://howirollsports.com/products/tilite-replacement-tension-adjustable-backrest-upholstery), [desk arms](https://www.ezwalkerrollators.com/drive-silver-sport-us-canada) and [swing-away footrests](https://www.ebay.com/itm/145040809383) provided the seating details. The [DeBug beach chair](https://www.homemobilityexperts.com/products/debug-fixed-stainless-steel-fixed-legrest-beach-wheelchair) inspired wider tire shoulders. The final chair keeps open spokes and a visible handrim on sand.

The ImageGen draft set the palette and silhouette. I used an ice-blue hoop, coral hub and eight spokes for a readable side view, magenta piping under the arm pads, a curved navy sling, crossed tubes, twin push grips and two separate ribbed footplates. The editable Blender 5.2.3 scene and page share the same face definitions and pivots. The Cycles detail uses the club's 26° elevation and violet, pink and cyan light. The in-room comparison is the actual page at 1080p and 1.25× wide zoom.

## Runtime

- `club/art/wheelchair-a/model.js` builds four mesh groups totaling 1,880 triangles per chair. The pack with SHA-256 checksums is 4,513 bytes. Shared vertex buffers, four instanced batches and their matching reflections serve the whole crowd. Matrices and instance data are reused. Only a new rider needs a motion record.
- `club/3d-wheelchair.js` integrates distance in the ground plane, with opposite wheel travel on turns. Each caster follows its own pivot with a five-unit trail. The club mirror projects onto the floor. Sunset uses its own Z-up reflection pass. Motion in Sunset is separate from the frozen beach positions. The camera and 2% fade are unchanged.
- The crowd and Sunset couple use the same `isYee` from `club/3d-beach.js`. It matches `/yee/i` plus diNoThanks, diNOWAY, FeelsPeekMan, KYEK and YAM. The active emote counts, including costumes and named image tokens. Jannies are exempt. `?wheelchair=0` disables the feature. The emote keeps its standing dimensions and sits at the sling height. Short emotes get a depth offset to keep them in front of the handles. YEEHAW's face sits at column 74 on a 100-pixel sheet, so its horizontal anchor compensates for that extra action space. Chat rings and names stay at the floor. Hats, drinks, glow and bubble anchors follow the rider.
- The raised bar, its stairs, DJ riser and stools are excluded. Riders park on the floor beside tables and booths. A change on the raised deck transfers at its foot. The regular queue stays in use. Party lights send riders to the floor or bonfire ring for one eased revolution over four beats of each sixteen.
- The trip follows the same gate and crossing, then turns west along the promenade to a level entrance beyond the left edge, in both directions. The detour can bring riders back after the camera arrives. The timber ladder and lifeguard duty are excluded for riders. New beach arrivals enter from the sides. Riders skip wet spots, paddleboards, prone towels and inner fire stumps. They can park in the outer fire ring. A change in the water transfers to dry sand. On the ladder or a paddleboard, a newly eligible walker finishes the crossing or board trip before taking a chair.
- Duelists and conga participants keep their chairs, with the chair level and the emote lean limited to 12°. Limbo and yacht deck copies select other performers. The existing scripted-show rule can hide the chat ring while a performer has a role. The live Sunset couple uses its own current costume, independent of the chosen owner's normal emote. The video rollback is unchanged.

## Local evidence

All art and QA files below are local in `qa-out/`. The comparison crops show the same 640×360 area of the 1920×1080 frame. DOM chatter labels and bubbles were hidden for these two captures only.

1. Today · `1-today-detail.png` (`1-club.png` full frame)
2. ImageGen draft · `2-draft.png`
3. In-page render · `3-room-detail.png` (`3-room.png` full frame). The editable master is `U6.blend`, with the isolated Cycles render in `3-blender.png`.

Headless Edge via edgeguard, local server 18780 and debugger 18781, isolated CLUB_STATE under qa-out, real DGG and Kick chat with `?everyone=1`. I used Make someone talk on real chatters to exercise Yee names and costume changes. I directed a real rider along test marks with the existing routing and follow controls for repeatable turns and pauses. The clips contain real chat and are private review material.

| Final 1080p recording | Duration | Active guests | Riders | Page fps | Captured frames |
| --- | ---: | ---: | ---: | ---: | ---: |
| `U6-club-final.mp4` | 20.10 s | 49–51 | 4 | 30 | 596 |
| `U6-beach-final.mp4` | 19.87 s | 67–70 | 3–4 | 30 | 610 |

One page sample per second, excluding moderators, performers and departures from the guest count. The full walker counts were 52–54 and 71–74 respectively. CDP captured 596 frames over 20.08 s and 610 over 19.83 s, including compositor updates. FFmpeg used the timestamps to encode 30 fps in real time. See `club-final.json` and `beach-final.json`. Both captures had zero page exceptions, console errors or caught warnings.

I tested all eight live DGG names. A real DGG chatter and a real Kick chatter switched from wading to YeeSmug on dry sand and back to walking with PEPE. Additional checks included a blocked bar route, reachable table, party lights, both directions of the park trip, Sunset and Reverse Sunset, the reflection at the couple's stop (`sun-hold-detail.png`), and the height-limited YEEHAW animation. Earlier Shift+P smoke tests reported 30 fps at 1440p, 4K, 960×540 and 1080p. A local motion test passed 15 scale and heading combinations, 200 stationary frames per case, equal and opposite pivot travel and caster settling. Syntax, pack SHA-256 and whitespace checked.

A panel PEPE vs YEE show on the beach selected a seated Yee performer and finished. With `?wheelchair=0`, two Yee wearers were on foot and the page had zero chair meshes. The headless browser and server were stopped, the profile removed and the assigned ports checked free.

## Owner follow-up · 13 Dec 2026

The People panel has **Yee emotes in their true form**, checked by default. The server stores `yeeTrueForm` as a boolean. Its settings stream updates existing wearers in place. Switching off restores ordinary movement and removes the chairs and reflections in the same frame. Switching on seats the current wearers. The switch leaves the Sunset casting pools intact.

- [Local off/on clip](qa-out/U6-toggle.mp4) · 11.23 seconds at 1920×1080. The test placed the live People panel over the club to show the clicks. The page reported 30 fps with 87–90 walkers. All eight chair and reflection batches went to zero on the first frame after the switch. All three eligible wearers were seated on the first frame back. Live messages changed the count during recording. See `qa-out/toggle/switch.json`.
- Real DGG and Kick chat on 18780 and headless Edge on 18781, with `CLUB_STATE` in `qa-out/toggle/state`. The live roster matched 13 of 347 names. Make someone talk covered all five additional names on real Kick chatters. Both jannies stayed on foot. The unchecked setting survived a panel reload. A string instead of a boolean returned HTTP 400. With `?wheelchair=0` the server setting stayed on and the page built zero chair meshes.
- I switched chairs off and on during the trip, on the beach and in live Sunset. In the first Sunset the backrest obscured part of YAM's face. The rider now turns toward the partner at the stop, using opposite wheel travel. I checked the final turn and the switch with YeeMODS and PepeLaugh. The couple's marks, camera and fade are unchanged. See `qa-out/toggle/sunOn.png`, `sunOff.png` and `sunAgain.png`. No page errors or warnings during the checks.

## Opus follow-up · 13 Dec 2026

The club and beach compare the chair's forward axis with the camera direction. For rear views the emote moves toward the camera along the viewing ray, keeping its projected size and seat height. Short emotes still get this adjustment at all angles. The lifeguard pick uses the current riding rule, so Yee names can take the post when chairs are off.

- Local 1080p stills under `qa-out/review-fixes/` show YEE facing directly away in `club-facing-away.png` and `beach-rear.png`. Both showed the full mouth at 30 fps with 90 and 82 walkers respectively. The earlier clips predate this change.
- Real chat on 18780 and 18781 with a fresh state folder. Make someone talk switched real walkers to YEE while descending, ascending and paddleboarding. All three kept moving along their routes and got chairs after landing. See `transfers.json`. The lifeguard filter against the live list admitted all 13 Yee names with chairs off and zero with chairs on. No page errors or warnings.

## Review and limits

A separate read-only Astra visual check passed the room-scale comparison and noted that the far arm pad crowds the face. The early show-mark capture hid the ring. The final ordinary-walker comparison shows both chat rings. The owner reported an Opus pass on `d317f48` with the follow-up above. No OBS or hosted test, dedicated native Kick or 7TV Yee image, exhaustive show matrix, or long 4K run. No push, merge or deployment by Astra.
