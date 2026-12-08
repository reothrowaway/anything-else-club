# M20 · Front high tables in pack-j and beach-d

8 Dec 2026 · Codex session `01a253a9-54cd-7d01-b890-0031ad130951`

Both packs use the four approved draft-05 sets. The original seats, scene camera and colors came from [M18](NOTES-M18.md). The comparison shows the calm starting state of the club compositor with its native background, lights, motion and sweeps, alongside the existing ImageGen concept and sunset plate. All four panels use the same camera crop. [Comparison](drafts/m20/compare.jpg)

## Pack-j

Paired 160-sample OptiX region passes captured the furniture with the circuits on and off, and with the fronds hidden for the underlying plates. The separate light-group passes supplied weights for the existing light circuits. Matched 96-sample region renders at three phases supplied the wind, wet reflections, rain, haze and moving spot changes. The assembler interpolates the regional differences across the original frame sheets and preserves the alpha and timing of their effects. It retains foreground pixels supplied by the existing fronds and character poses. [Capture script](blender/m20/capture.py) · [Assembly script](blender/m20/assemble.py) · [Layer inventory](blender/m20/assembly-report.json)

The pack carries eight seats, eight tabletop drink anchors and four furniture footprints. It includes a holdout for each tabletop and column, one for each stool frame, and one for the front railing at table 4. Each tabletop's depth is between the fore and aft seat feet. The table 4 rail sorts in front of both seated positions. The new holdouts include transparent bottom margin so the page's strip splitter retains these depth values. An additional frond-free object-index render registers furniture revealed by the wind. [Scene data](packs/pack-j/scene.json) · [Manifest](packs/pack-j/manifest.json)

All 893 payload hashes verify. Of the 880 original payloads, 801 match pack-i byte for byte. The changes comprise two base plates, 33 light circuits, 21 motion files, six rest patches, 15 existing depth assets and two JSON files. Thirteen new depth assets supply the furniture and rail. Both packs rebuild their own lit fallback exactly at rest. The offline checks exercised three compositor states across six phase selections, verified all affected atlas cells outside the edit windows, and checked tabletop/rail sorting and drink positions. The four aisles measure 44.2, 44.2, 44.2 and 40.6 stage pixels. [Verification](blender/m20/verified.json) · [Stage marker](packs/pack-j/STAGE-READY)

## Beach-d

Paired 160-sample OptiX passes from the sunset club camera show the same tables with the sunset lighting and holdout geometry. Applied their local difference to the existing club-sunset plate. All 183 hashes verify, with 182 payloads matching beach-c byte for byte. `club-sunset.png` is the sole changed payload, and the manifest and beach scene data match their source hashes. [Sunset draft](drafts/m20/3-pack-sunset.png) · [Stage marker](packs/beach-d/STAGE-READY)

Both paths are staged for Claude's integration check. This job exercised the compositor offline. Claude owns the live-page check. No RunPod. Weekly Codex usage was 17% at entry and final verification.
