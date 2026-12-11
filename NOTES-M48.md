# NOTES-M48

## M48b: "Restart the scene" panel command (Opus 5.5 subagent, 11 Dec 2026)

Brief: `briefs/OPUS-M48b-club-restart-command.md`. Owner, 11 Dec 2026: "this should have a restart option so if the scene
was on the beach it goes back to the club etc, this should also be in the normal vers".

### What it does (both pages alike)

Panel, Pages card: **Restart the scene** (between Reload and Empty). On every open page, at once (no scroll):
- stops a running show and drops one waiting to start (as T);
- ends the beach trip (either way), the beach, or the ending (video, overlay, clones, couple, title) wherever it is;
- everyone at the beach or on the way stands in the club (a dancer on the dance floor, anyone else on the club's own
  floor off it), nobody removed (that stays "Empty the club"); walkers still in the club stay where they are;
- camera on the wide shot (no follow, spot or dance zoom), the director carries on (its next turn in 0.4-0.7 of its
  interval); the beach remembers "club" (localStorage), so a reload stays in the club.

The server keeps its scene record as `{ want: 'club', rev+1, at, how: 'restart' }`, so a page that missed the command
(closed, reconnecting, or reloaded at the beach) also jumps back at once when it connects; a page loaded later starts
in the club.

### Exact changes per file (live files; backups `logs/*.bak-before-m48b`; full diff `drafts/restart/m48b.diff`)

- `club/server.mjs`: `'restart'` added to `CTL_CMDS`; `CMD_NAMES.restart = 'Restart the scene'`; `setScene(want, sent, how)`
  stores an optional `how`; the command handler treats `restart` like the scene commands: `setScene('club', ..., 'restart')`
  (new revision, saved first, then broadcast with `sceneRev`); loading `scene.json` keeps `how: 'restart'` only with
  `want: 'club'`.
- `club/control.html`: one button `<button data-cmd="restart">Restart the scene</button>` with the help text "Back to the
  club at once: stops a show, the beach trip or the ending; everyone stays." (the generic `[data-cmd]` handler sends it).
- `club/index.html` (normal page):
  - `restartPoint(w)` after `inClubFloor` (dancer: `dancePoint()`, else a `randPoint()` on the club floor off the dance
    floor; `nearestClear`), exported on `window.__club`;
  - `restartScene()` before `runCmd`: clears `events.queue`, `events.interrupt('panel restart')`, `Beach.restart()`,
    director reset (wantNext/spot/follow/turnAt, `next` = now + 0.4-0.7 x interval), dance zoom off with its cooldown,
    `cam` set to `{960, 540, WIDE_Z}` with zero velocity; returns the ack text;
  - `runCmd`: `if (m.cmd === 'restart') return restartScene();` first;
  - `reconcileScene`: (1) waits for `Beach.ready` (retry every 1 s), as the 3D page has since M44: without it a page
    reloaded at the beach compared the record before `recall()` put it back there, used the revision up as "club =
    club" and stayed on the sand (found in run 2); (2) `want === 'club' && s.how === 'restart' && B.mode !== 'club'` ->
    `restartScene()` and a "caught up" ack.
- `club/beach.js`: `B.restart()` after `B.onCmd`: `gen++`, pending/turn cleared, `stopEnding()`, `endLimbo()`,
  `partyMarks = null`, `clearBeachShot()`; for each walker: `upAt`/`departAt` cleared; anyone with `w.beach` or a couple
  part: name lowered, actor layer restored, spot released, ball target dropped, unwaded, beach/couple/pose/zy cleared,
  placed with `C.restartPoint(w)` when outside the club (`!inClub`), path cleared, `C.release(w)`; then `couple = null`,
  `B.mode = 'club'`, `active = false`, `sun = 0`, `instantUntil = 0`, `clubHidden = false`, `crossing = null`,
  `show(false)`, `dropLifeguard()`, club sun opacity 0, `remember('club')`, a note; returns the mode it was in.
- `club/3d-crowd.js` (3D page): the same `restartPoint`, `restartScene`, `runCmd` line and `reconcileScene` restart line
  (it already waited for `B.ready`); `restartPoint` added to `clubApi`.
- `club/3d-beach.js`: the same `B.restart()`, except the club-sun line (3D reads `B.sun` each frame).
- `club/beach-shows.js`, `club/3d-beach-life.js`: no change needed (shows stop through `events.interrupt`; beach life
  follows `B.mode`). Not touched: `club/3d-test.js`, the L3 QA copies.

**For the L3 QA copies** (`club/index-l3.html`, `club/beach-l3.js`, `club/control-l3.html`): carry the `index.html`,
`beach.js` and `control.html` hunks of `drafts/restart/m48b.diff` as they are.

### How it was checked

Edited copies in `drafts/restart/src/`, `node --check` (inline scripts of the HTML parsed), then a test server on
**18777** running the new `server.mjs` from a staging copy of `club/` (own state folder, the live settings copied in; art
folders linked; removed afterwards). One headless Edge through `tools/edgeguard.mjs` (`drafts/restart/run-restart.mjs`),
normal `/` and 3D `/club/3d-test.html` side by side, real DGG + Kick chat, commands posted to `/ctl/cmd` as the panel
does. Each case: state of both pages 0.7 s and 2.5 s after the restart; captures `drafts/restart/<case>-before|after-<page>.jpg`.

| Case | Before | After (both pages, at 0.7 s already) |
|---|---|---|
| a. show in the club ("DJ sheep welcome") | show playing, camera zoomed | club, no show, cam wide, 10 -> 10 chatters |
| b. mid trip down (17 s in) | toBeach, 10 walking down | club, nobody outside, 14 -> 14 |
| c. beach landing + "Bonfire dance party" | beach, 23 on the sand, show playing | club, no show, 24 placed back in, 30 -> 30 |
| d. ending video playing (live chatters) | ending | club, video gone, 28 placed back in, 42 -> 42 |
| e. both pages closed at the beach, restart sent, reopened (run 2: 3D caught up; run 3, after the reconcile fix: normal page caught up) | localStorage "beach" | "reloaded at the beach" then "restart: in the club at once" within 1 s |
| f. pages loaded afterwards | - | club, no show |

No page errors on either page in any run. Server record afterwards: `{"want":"club","how":"restart"}`. Logs:
`drafts/restart/run1.log`, `run2.log`, `run3.log`, `results.json` (with the panel log). Test server stopped by exact
PID, no Edge left, 18778 untouched.

### Left / notes

- **18778 needs a restart** to know the command (it runs the old `server.mjs`; until then the panel button answers
  "Unknown command"). Pages and panel served from it already have the new code.
- Restarting from the "ended" still (after the video finished): the ending's sky life (plane, pelican, dolphin in
  `beach-life.js` / `3d-beach-life.js`) fades out over its usual 1.2 s instead of vanishing; not touched (outside the
  normal page's file list).
- Like the 3D page, the normal page's catch-up now retries every second until the beach pack is ready; if the pack
  never loads it keeps retrying quietly (same as 3D).
- Not committed, pushed or deployed (brief).

## M48a: 3D club, the render resolution changes live (Opus 5.5 subagent, 11 Dec 2026)

Brief: `briefs/OPUS-M48a-club-3d-live-resolution.md`. The owner asked on 11 Dec 2026: "can you make it not reload the page when res changes?"

### What changed

Shift+P on `club/3d-test.html` still cycles px 2 -> 1 -> 3 -> 4. It now switches in place, with no reload.
- Everything keeps running: the chatters, the camera, the director, the scene (club, trip, beach), shows and the ending.
- The choice is still saved in localStorage `club3d.px`.
- `?px=` on the address is updated with `history.replaceState`, so a later reload keeps the size. A new deploy's
  auto-reload is one such reload.
- At load, `?px=` still wins, then the saved choice, then 2.

`club/3d-test.js`:
- `PX` and `HD` are now `let`. `HD_OK` is the address's choice (`screen`/`screenhd`). `HD = PX > 1 && HD_OK` is updated
  on each switch.
- `makeHaloTarget()` holds the part of `setupHalo` that depends on the size:
  - the room's target: `W/PX x H/PX`, 4x MSAA at px=1;
  - its depth texture: now made whenever `outline` or `HD_OK` is on;
  - the canvas size: 1920x1080 with HD, else native;
  - `HDU` (native size, scale, depth, picture).
- New `setPx(n)`:
  - makes a new room target and frees the old one (`dispose()`, which in three r187 also frees its depth texture and
    MSAA buffers);
  - points the bloom prefilter and the final pass at the new picture and depth;
  - sets the final pass's `native`, `pxScale` (outline step) and `outScale`;
  - calls `screen.setMode` and `screen.setDepth`;
  - without the halo (`glow=0`), it only resizes the canvas.
- These don't depend on the size and are left as they are: bloom (240x135), mirrors and reflectors (768x432), the cover,
  height, wall and seen maps (3d-occl.js, 3d-pieces.js) and the help line (it reads `PX` every frame).
- `hdScene` (the full-resolution ripple and duel rings) is now made whenever the address allows it, at px=1 too.
  - Reason: `3d-crowd.js` and `3d-beach.js` choose the rings' materials once, when they are made, and the size can now
    change afterwards.
  - The one look change: **at px=1 the rings are now drawn over the finished picture**, one stage pixel per native pixel.
    Before, they were drawn in the room picture, so they got the outline, grade and stepping.
  - At px 2-4 nothing changes. A fresh load at px=1 and a live switch to px=1 match.
- `window.club3d` adds `setPx`, `px`, `hd`, `haloTarget` and `haloQuad` (debug).
- The renderer is kept: `antialias` is still set once, at load (`PX === 1`). px=1's MSAA comes from the room target,
  as before.
  - Loaded at px=2-4 and switched to 1: the only thing drawn straight to the canvas is the rings' edges, without the
    canvas MSAA.
  - Loaded at 1 and switched up: the screen and ring edges are antialiased.
  - Neither showed in the captures.

`club/3d-screen.js`:
- Both materials are kept: the depth-tested overlay shader and the room's basic material.
- New `setMode({ px, hd })`:
  - moves the screen quad between the room scene (px=1, `screenhd=0`) and the overlay scene (hd);
  - repaints the lines it shows when the LED pitch changes: 3/2 px at full size, else 4/2.
- `overlay` is now a getter: the overlay scene only while hd.

`club/3d-mirror.js` (found by the WebGL check, not caused by the resize):
- **The problem.** The beach lifeguard's binocular `<img>` swaps between the left, right and front pictures (20x16,
  19x16, 18x16). The mirrored sprite kept one texture for that element. three r187 re-uploads into the storage of the
  first size, which gave `GL_INVALID_VALUE: glTexSubImage2D: Offset overflows texture dimensions` (glGetError 1281) all
  through the beach. The picture wasn't updated either.
- **Who saw it.** It showed on fresh loads too. In run 2, page B never switched size and still had it.
- **The fix.** An `img` or `canvas` entry whose picture size changes gets a new texture. The old one is disposed.

`club/3d-test.html`: the doc comment covers M48a and the key line now reads "Shift+P the next resolution (live, no reload)".

Not touched: `club/3d-crowd.js`, `club/3d-beach.js` (another job owns them) and `club/3d-occl.js`, `3d-pieces.js`,
`3d-life.js`, `3d-emotes.js` (no size dependence). No hook was needed in crowd or beach.

### How it was checked

Driver: `drafts/3d-test/m48a/work/drive.mjs`, with `png.mjs`, `probe.mjs` and `crop.mjs`.
- Two headless Edges through `tools/edgeguard.mjs`, with real DGG + Kick chat on 18778.
- Page **A** switches live with real Shift+P key events (CDP).
- Page **B** is loaded fresh at the same `?px=` for each comparison.
- Show, trip and back to the club used the 18778 panel's own commands (`runEvent fight`, `beach`, `club`).
- Runs: run1 and run2 (first passes), probe/probe2 (where the WebGL warning came from), **run3: the final code,
  everything below**.
- Captures: `drafts/3d-test/m48a/run3/` (`<scene>-px<n>-live.png` next to `-fresh.png`). Crops are in
  `drafts/3d-test/m48a/compare/`.

| Step (run3) | Result |
|---|---|
| Club, px 1/3/4/2 vs a fresh load | All 4 identical in every size-dependent value: canvas and drawing buffer, room target size/samples/depth size, final pass native/pxScale/outScale and its texture links, HDU, screen placement and material. Block check: px=3 0.947 vs 0.942, px=4 0.928 vs 0.930 (share of uniform NxN blocks) |
| During a show (fight) | 4 switches in 12 s. The show kept running ("PEPE Dan vs YEE Mouton: playing" before and after); camera, director and walkers kept going |
| Trip to the beach | A switch to px=1 mid-trip. The trip went on (`toBeach` -> `beach`) |
| At the beach, px 3/4/2/1 vs a fresh load (B loads into the beach) | All 4 identical in the size-dependent values. Picture differences were framing: B was in the "Dear Leader arrives" or Limbo show |
| Way back (`club`) | 3 switches mid-trip. Arrived in the club |
| Free fly (D, Tab), px 1/3/4/2 vs a fresh load at the same fly pose (`fly=1`) | All 4 identical. Top band (static room) differs 0.4-1.4 of 255 on average |
| Screen LED | `compare/screen-px1-live-vs-fresh.png` (in the room, 3 px pitch) and `screen-px3-live-vs-fresh.png` (overlay): the same |
| WebGL errors | `gl.getError()` was 0 after every step. No WebGL console warnings in run3. In run2, before the mirror fix, the beach logged 1281 and "Offset overflows" on A and on fresh B |
| Page errors | none (A and B) |
| GPU memory, live WebGL objects (counted by wrapping create/delete): renderbuffers 5 and framebuffers 12 at every step | Textures: +5 in 40 s with no switching (+2 chatters' emotes) and +9 over 40 switches (+2 chatters): only chatters' emotes. The process's dedicated GPU memory (Windows counter) stayed in 557-715 MB throughout, the same band with or without switching (noise from the other jobs on the GPU); no growth |
| Saved choice at load | After the last switch (to 3): reload without `?px=` -> px 3. `?px=4` -> 4 (the address wins). The address showed `px=3` after the switch |

### Left / notes

- One DGG emote picture is refused by the server's emote proxy with 400 "Not an emote image":
  `https://cdn.destiny.gg/emotes/66fbbbad234ed.png`.
  - The address has no version folder. `club/server.mjs` `EMOTE_IMG` only allows `cdn.destiny.gg/<version>/emotes/` and
    `r2cdn`.
  - It shows on both 3D pages. It isn't part of this brief, and `club/server.mjs` is off limits here.
  - Allowing `cdn\.destiny\.gg(\/[0-9.]+)?\/emotes\/` would fix it.
- The picture diff between A and B is mostly framing (director, shows). The size itself is checked by the state match and
  the block check, and by eye on the crops.
- Backups: `logs/{3d-test.js,3d-test.html,3d-screen.js,3d-mirror.js}.bak-before-m48a`. LF line endings, and
  `node --check` passes on every `club/3d-*.js`.
- Cleanup:
  - 18778 left running. Its scene is `club` (rev 92). No setting was changed. The panel tests used were the fight event
    and the beach/club trips.
  - No Edge or node process of this job is left.
  - No commit, push or deploy. The changed files go out with the next ship (git + both hosted clubs).
