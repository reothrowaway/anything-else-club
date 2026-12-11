# ASTRA-M36: export the club as a real-time 3D model (3D test page)

For **GPT-6.2 Astra, high effort**. New Codex session. Write only inside `mrmouton/` (`blender/m36/`, `club/art/club3d-a/`,
`drafts/m36/` and `NOTES-M36.md`). Read `../standby/AGENTS.md`, `AGENTS.md`, the latest `PROGRESS.md` entries and
`NOTES-M32.md` first.

## Why

Owner, 10 Dec 2026: a test version of the club page that draws the room **live in 3D in the browser** (three.js,
WebGL 2) instead of the pre-rendered pixel-art pack, "all the same, but different engine", to see how it looks.
Claude writes the page (`club/3d-test.html`); you supply the model. It's a proof of concept: nothing live changes.

## Do

Export the current club scene, `blender/m32/club-m32-wind.blend` (the scene pack-m comes from), to one **binary
glTF** for three.js. Work on a copy (`blender/m36/club3d-export.blend`); never save over the m32 file.

1. **What's in it:** the club room and everything the page's fixed camera sees (street front, sidewalk, palms, signs,
   bar, DJ booth, dance floor, furniture, mascots that are part of the scene). Leave out render-only helpers (holdouts,
   light-catcher planes, mask objects, cameras other than the page camera). Keep the objects as separate named nodes
   (not one merged mesh) so the page can find the floor, dance floor, screen, signs and glass by name.
2. **Materials for real time:** glTF metallic-roughness materials. Bake procedural or node-heavy colours to textures
   (≤ 2048 px each, JPEG/WebP where there is no alpha). Neon, signs, screens and lamps get an **emissive** colour or
   texture with their strength. The floor, bar top, glass and wet street keep a low roughness so the page can show
   reflections. Vertex colours only where they already are the material.
3. **Lights:** export the scene's lights as `KHR_lights_punctual` (point/spot/sun) with sensible intensities; list
   in the notes any light that glTF can't carry (area lights, mesh emitters) and its position, colour and strength
   so the page can approximate it.
4. **Camera:** include the page camera as a node named `PageCam`. glTF can't carry Blender's lens shift or sensor fit,
   so also write `club/art/club3d-a/camera.json`: type (persp/ortho), position and rotation in **glTF axes (Y up)**,
   vertical FOV or ortho height, shift_x/shift_y, sensor fit and the render aspect, such that a three.js camera with
   these numbers frames the room exactly like the 1920x1080 page (pack-m base plate).
5. **Size:** the whole `.glb` ≤ 40 MB (Draco or meshopt compression is fine; say which, since the page then needs
   the matching decoder). Apply modifiers; keep the palm crowns as rest-pose meshes (no wind).
6. **Check:** reproject at least six known floor points from `club/art/pack-m/scene.json` (doors, bar front, DJ booth
   front, dance floor corners) through the exported camera and report the pixel error against the plate (aim < 4 px at
   1920x1080). Re-import the `.glb` into an empty Blender scene and render **one** still from `PageCam` with EEVEE at
   low settings (`drafts/m36/club3d-reimport.png`, 1920x1080) to show what came through. No other renders.

Deliver `club/art/club3d-a/club.glb`, `club/art/club3d-a/camera.json`, `club/art/club3d-a/lights.json` (the lights
glTF couldn't carry), a `club/art/club3d-a/manifest.json` with SHA-256 of each file, the still, and `NOTES-M36.md`
(what's in the model, node names of floor/dance floor/screen/glass, the material bakes, sizes, the reprojection table,
what's missing or approximated).

## Must stay the same

`blender/m32/` and every live pack and page file. Don't touch `club/index.html`, `club/beach*.js`, `club/server.mjs`,
`club/art/pack-*` or `club/control.html`. No commit, push or deploy.

## Rules

- **Local GPU only**, and only for the one EEVEE still and the bakes. Before baking or rendering read
  `../standby/WORKING-ON.md` and check `nvidia-smi` for another `blender.exe` or a perf test; your M34/M35 jobs may be
  running at the same time, so take turns with them. Blender runs in the background (`-b`), never a visible window.
- Pause at a clean point at 95% Codex weekly usage and say where you stopped.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
