# OPUS-M48a: 3D club, change the render resolution without a reload

For a **Claude Opus 5.5 subagent** (Codex at 90%: Opus does the work). Owner, 11 Dec 2026: "can you make it not reload the
page when res changes?" Today Shift+P on the 3D page (`club/3d-test.html`) cycles px 2 -> 1 -> 3 -> 4 (960x540, 1920x1080,
640x360, 480x270) by reloading with `?px=` (see `club/3d-test.js`, `PX`, `PX_STEPS`, the Shift+P handler; choice kept in
localStorage `club3d.px`). Make the change happen live, in place: same chatters, camera, director, scene (club or beach),
events and ending keep running.

Everything sized from `PX` must follow: the renderer size, the halo/bloom/depth targets (`setupHalo`, `nativeSize`,
`haloTarget`, its MSAA samples at px=1), the full-resolution layer (`HD`, `hdScene`, `HDU.hdScale`, `outScale`,
`pxScale`), the screen overlay (`screen.setDepth(..., nativeSize, PX)`, `club/3d-screen.js`), the cover map / occlusion
and name masks if they depend on it (`club/3d-occl.js`, `club/3d-pieces.js`), mirrors/reflectors, the outline pass, the
help line, and anything else that reads `PX` or the native size. `antialias` on the WebGLRenderer is fixed at creation:
px=1 already uses an MSAA target, so keep the renderer as is and resize/rebuild the targets. Free GPU memory of replaced
targets. Keep `?px=` and the saved choice working at load; Shift+P now switches live and still saves the choice.

Write only inside `mrmouton/`: `club/3d-test.js`, `club/3d-test.html`, `club/3d-screen.js`, `club/3d-occl.js`,
`club/3d-pieces.js`, `club/3d-mirror.js`, `club/3d-life.js`, `club/3d-emotes.js`, `drafts/3d-test/m48a/`, `NOTES-M48.md`
(section "M48a"). **Don't edit `club/3d-crowd.js` or `club/3d-beach.js`** (another job owns them now); if you need a hook
there, say so in the report. Back up changed files to `logs/*.bak-before-m48a`.

Check with real chat on 18778: switch through all four sizes in the club, during a show, at the beach (trip via the 18778
panel's `beach`, then `club`) and in free fly; after each switch, capture and compare with a fresh load at that `?px=`
(should look the same), no page errors, no WebGL errors, GPU memory not growing over repeated switches. Rules as in
`briefs/OPUS-M45-club-3d-parity-fixes.md` "Must stay the same / rules" (real chat only, scene back to `club`, no
commit/push/deploy, 18778 stays up, headless Edge only through `tools/club-shot.mjs` or `tools/edgeguard.mjs`, leave
nothing running, LF).

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
