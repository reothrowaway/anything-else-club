# M27 · Beach-h in the stream ending

10 Dec 2026 · Codex session `01a25fcb-699a-78c2-af8f-ddadca733050`

The [editable scene](blender/m27/club-m27-ending-h.blend) starts from the approved ending-c master. It hides the flying rim and raised center and bypasses the separately painted shadow in the dry-sand material. The wet strand and Atlantic water use the bonfire node group from the beach-h scene. The tower and the other lamps keep their optics. The opening's packed color correction was cleared within the changed sand and water footprints. [Scene build](blender/m27/build_scene.py) · [Reopened scene and camera checks](drafts/m27/scene-proof.json)

The camera sees the changed area in two intervals. Frames **1–288** cover the opening and the disc's exit. Frames **337–447** cover the later view of the bonfire reflection as the camera turns. Those 399 frames include a two-frame guard at the edges for the centered 3.0-frame shutter. The nominal optical footprint was measured on the scene geometry at 1/32 m sampling. The camera check covered all 960 poses and measured a maximum difference of 0.01041 stage px from the approved path. [Footprint measurement](blender/m27/measure_support.py)

The registered landing comes from the live beach-h sheets, including the fire-owned swash beneath the additive light. Rebuilding the M25 phase-17 reference reproduced the approved pixels and its 2,984 bright gold texels. The phase-zero rest contains 2,970 bright gold texels in the same native-water region. [Landing layers and checks](drafts/m27/landing-qa.json)

The anchor file adds `frisbee-a` and `frisbee-b` on all 960 frames. Their opening video coordinates are (1426.25, 192.50) and (1661.25, 140.00), both visible at scale 1. They stay visible through frames 262 and 277, respectively. All 149 existing spots and 403 grid entries retained their coordinates and scale. Recomputing visibility on the 399 selected frames changed zero existing spot or grid flags. The couple data matched ending-c. [Anchor verification](drafts/m27/anchors-qa.json)

Four Blender 5.2.3 workers shared one RunPod RTX 4090. They used the ending-c render worker, the 768×432 native camera crop, 256 Cycles samples and a 0.007 adaptive threshold. The opening stays sharp through frame 40. At frame 41 the existing 3.0-frame shutter takes over. The render took 908 seconds. All 399 color images and 399 backside/unfinished masks matched their transfer hashes. Every mask cleared. A full-image template search across all 399 native frames found zero matches for the old disc or its shadow. The projected color check detected the old disc in 283 ending-c frames and found zero magenta samples on the 285 testable target frames. [Render receipt](drafts/m27/render-proof.json) · [Native picture checks](drafts/m27/visual-raw-qa.json)

The measured RunPod balance decrease across all attempts was **$0.33137** against the **$2.00 cap**. That includes the first SSH connection attempt. The conservative time-at-rate estimates total $0.43469. A second account inventory after download confirmed **0 pods and 0 network volumes**. [Spend and cleanup](drafts/m27/spend.json)

## Final images and encode

The decoded frame-1 mean absolute RGB difference from beach-h lit rest is **2.005 levels out of 255**. Both pictures contain **2,970 bright gold native texels**. At the 1920×1080 display size the decoded ending contains 17,764 bright gold pixels and the reference contains 18,509. Color subsampling affects the threshold at stroke edges. At frame 92 (3.03 s) the gold breaks into offset crests beside the pink tower return. Outside the disc and fire test rectangles, the decoded difference from ending-c averages 1.025 RGB levels. The middle column of the comparison holds the landing camera at both times. [Full-size comparison](drafts/m27/compare.png) · [Final visual measurements](drafts/m27/visual-qa.json)

The final movie has one 1920×1080 H.264 High track at 30 fps, with BT.709 color and TV-range yuv420p. Its 15.27 Mbit/s compares with 12.81 Mbit/s for ending-c. Sixteen pictures in the two original H.264 groups restore the decoder's reference frames for the retained footage. This keeps frames **289–336** and **448–960** exact, including pictures inside the two splice regions. Independent software AVC and Windows D3D11 hardware decoding agreed on every pixel of all **960 frames**, with exact 1/30 s timestamps. All **561 retained pictures** matched ending-c byte for byte. [Assembly record](drafts/m27/assembly.json) · [Hardware and software decode comparison](drafts/m27/hardware-qa.json)

## Review handoff

The [1080p ending](packs/ending-d/ending.mp4), [anchors](packs/ending-d/anchors.json), original loop and original couple mask are staged with [four SHA-256 checksums](packs/ending-d/checksums.json) and a [ready marker](packs/ending-d/STAGE-READY). The 1080p SHA-256 is `9bb20d8706d66c8cb8512c758fd5c1cd358dcd3f6058a2a964c8a288a880830f`. The [720p share copy](drafts/m27/ending-h-720p.mp4) also decoded to 960 frames over 32.0 s. The three changed/retained image seams passed, as did the full-video flash and flicker checks. [Video QA](drafts/m27/video-qa.json)

Claude owns the page-side disc integration and deployment. This job delivered staging files only. Weekly usage was 38% at entry and 47% at handoff.

STATUS: DONE
