# M12 · Ocean Drive pedicab · 6 Dec 2026

[Street, ImageGen draft and Blender render at 2× and room size](drafts/m12/greenery-pedicab.jpg) · [Editable Blender scene](blender/m12/club-pedicabs.blend) · [Staged manifest](club/art/m12/manifest.json)

## Greenery survey

The pots by the doors, on the club floor, at the railings and by the sidewalk all hold palms. The builder makes each pot from a rim, a soil-colored cap and a palm trunk with its own fronds. The distant foliage and window silhouettes are palms too. I checked the native room image, the builder, the 1,140 original scene objects and the pack’s 54 palm motion entries. The two loose sidewalk leaves already have their own animation. I found no bush, flower bed, hedge or other low planting, so I skipped the greenery loop and its comparison crop as the brief allows. [Scene inventory](logs/m12/planting.json) · [Plant construction](blender/build_club.py) · [Pack-f room](club/art/pack-f/lit.png)

## Pedicab references

- I started with the owner’s word “pedicab,” then looked for Miami Beach and Ocean Drive pedicabs at night. Sobe Rides describes three-wheel passenger tours from 1500 Ocean Drive. Tropical Pedicabs’ operator album shows Miami vehicles. [Google Images, pedicab](https://www.google.com/search?tbm=isch&q=pedicab) · [Miami Beach tour operator](https://www.soberides.com/tourinfo) · [Miami operator photographs](https://www.flickr.com/photos/tropicalpedicabs/albums/72157631298558570)
- The manufacturer’s gallery supplied references for the covered bench, separate bicycle front end, rear wheels and canopy supports. Its Broadway specifications identify the running and brake lights. The Ocean Drive night photograph supplied the hotel and street lighting context. [Manufacturer gallery](https://pedicab.com/gallery/) · [Broadway pedicab specifications](https://pedicab.dreamhosters.com/pedicabs/the-broadway-pedicab/) · [Ocean Drive at night](https://commons.wikimedia.org/wiki/File:Ocean_Drive_NB_past_5th_Street_intersection_Miami_Beach_at_night.jpeg)

I generated one design using the club’s street crop as the camera and lighting reference. The rear carriage has a bowed turquoise canopy, coral wheel arches, a plum bench and a violet-clad passenger. The amber-shirted cyclist sits ahead of the canopy. Both figures are generic. In the native comparison the Blender canopy has a straighter leading edge and the carriage side reads lighter than in the draft. The wet-road return in panel 3 comes from a second ray reflected at the asphalt elevation. [Original ImageGen draft](drafts/m12/pedicab-imagegen.png) · [Lane 1 page capture](logs/m12/page/lane-1.png) · [Lane 2 page capture](logs/m12/page/lane-2.png)

## Pack and playback

Each lane has its own body, headlamp and tail-lamp assets at the existing traffic anchor. The body plays 16 poses at 12 fps and sets speed to 0.45. Opposing pedals carry the shoes through one revolution, the knees bend, the rider shifts weight and all three wheels turn twice. Head and tail passes contain the lenses and wet-road light. The rig repeats beyond frame 17 in the editable scene. Captures used local OptiX on the RTX 3050. [Builder](blender/m12/build.py) · [Capture](blender/m12/capture.py) · [Packing and readback](blender/m12/pack.py)

| Check | Result |
| --- | --- |
| Indexed SHA-256 files | 843 verified, 0 bad |
| Pack-f inheritance | All 835 original asset entries and PNGs match. The scene JSON is byte-identical. |
| Atlas readback | All 32 body cells and four lamp cells match their source pixels. Both individually captured endpoints match frame 0. |
| Blender scene readback | All 1,140 original object transforms, 55 light settings, camera projection and both lane anchors matched. |
| Rest reconstruction | The club’s Canvas compositor reproduced all 960 × 540 RGBA pixels exactly. |
| Traffic on the page | Both lanes spawned the pedicab with three parts, advanced through frame 8, wrapped to 0 and removed the vehicle after the 22.22-second crossing. |

The browser check used an isolated headless page with the production loader, compositor, holdouts and traffic functions. The staged pack is ready for Claude’s independent Opus comparison of panel 3 against panel 2 at room size. The local GPU job has finished. Claude registered this job in the sibling workspace and owns that reservation’s cleanup. [Verified checksums](club/art/m12/checksums.json) · [Frame verification](logs/m12/verification.json) · [Blender readback](logs/m12/scene-check.json) · [Browser checks](logs/m12/page/checks.json)

Codex session `01a24c59-6588-7422-9e45-1614e29b4e38`.

## Review B · 6 Dec 2026

Opus requested more visible lamps, deeper coral paint, a broken wet-road reflection and a bowed canopy. The revised comparison uses the original ImageGen design. The first three panels show the street, draft and render at 2× and native size. The lower panels show each direction and the two pedicabs together in a single page capture. [Revised comparison](drafts/m12/pedicab-b.jpg) · [Original comparison](drafts/m12/greenery-pedicab.jpg)

The headlamp now sits above the fork on a dark mount. Each rear corner carries a raised ruby marker. The capture records the visible lens geometry separately, including the far marker in both views. The packer resolves each core to two adjacent native pixels and adds a narrow colored glow. All six cores retained their exact values on the page, including in the full-room capture. The headlamp reads RGB (255, 244, 204) and the two tail lamps read RGB (255, 16, 42). [Lamp checks](logs/m12/review-b/verified-lamps.json) · [Both lanes on the page](logs/m12/page/both-lanes.png)

Both carriage rigs use the same deeper coral side panels, magenta wheel arches and warmer piping. The fabric rises along its length and bows across its width, with a lowered hem at each end. The wet-road finish blurs the reflected Cycles pass in both directions, compresses it toward the wheels and fades it into broken streaks. The strongest reflected body contribution at frame 0 is 16 out of 255 across the two directions. The six reflected lamps peak between 85 and 162 on the same scale.

The local RTX 3050 rerendered both lanes. All 843 hashes passed. The six pedicab PNGs and manifest are the only indexed files that changed. The 16-frame bodies still close exactly, and the production compositor reproduced the rest image with zero differing RGBA pixels. Both pedicabs advanced, wrapped and exited at their recorded speed. The staged revision is ready for independent re-review. [Pack verification](logs/m12/verification.json) · [Page checks](logs/m12/page/checks.json) · [Editable Blender scene](blender/m12/club-pedicabs.blend)

## Review C · 6 Dec 2026

The headlamp now has a two-by-two native-pixel core at `#FFF4D6` and a one-pixel warm glow. I removed the dark rim from the body atlas and gave the glass a smaller frosted cup on a silver bracket. A tapered strip of light lies on the asphalt ahead of each front wheel. It spans 15 native pixels in both directions. [Revision C at 2× and room size](drafts/m12/pedicab-c.jpg) · [Editable scene](blender/m12/club-pedicabs.blend)

The page check used the club’s own `vehicleEl` and `additiveToAlpha` functions. I sampled the lamp core, glow and forward streak from the walker-layer screenshots with the lamps on and off. Both cores measured exactly `#FFF4D6`. The 12 surrounding glow pixels and the road streak matched the expected alpha composite within two RGB levels. Only the two body sheets, the two headlamp sheets and the manifest changed in the checksum index. All 843 hashes passed, both loops closed exactly and the rest rebuild had zero differing RGBA pixels. [Lamp readback](logs/m12/review-c/verified-lamps.json) · [Page checks](logs/m12/page/checks.json)
