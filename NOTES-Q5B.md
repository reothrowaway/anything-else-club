# ASTRA-Q5B · 12 Dec 2026

Branch `astra-q5b` in `wt/q5b`, based on `e1cdb53018fd429f015cf9ca8b0e67abefa96b40`.
**Committed by Claude** (12 Dec 2026): the sandbox denied creation of `.git/worktrees/q5b/index.lock` during
`git add` (`Permission denied`). Staging failed before commit. The five scripts and this
note remain in the worktree for the orchestrator.
All source paths below start in `club/`. All evidence paths start in the ignored
`qa-out/`. Keep the captures local because they include public chat.

## QA4 fixes

1. **First ending** — `3d-beach.js:1627,1651–1652,1672–1675,2102–2150`.
   Wait for a decoded frame after seeking, force a texture update and check the upload callback before
   showing either video. Keep the last movie frame until the loop is ready. Fade RGB with a constant
   blend weight and keep the beach alpha marker at 0.97. The ending starts from the landing camera
   and ignores page wheel input while the movie owns the framing.
   In `01-fade.mp4` the first fade and replay are aligned by fade onset. The QA4 first run fell to
   4 and its replay peaked at 196. Both new sequences stayed at 130–132 mean RGB on a 0–255 scale.
   The first visible paused samples had uploaded versions 1 and 962 respectively. See `fade.csv`
   and `paired/fade.jsonl`. Both 32-second runs reached a playing loop with the movie hidden
   (`paired/loop.jsonl`, `paired/freshloop-0-3d.jpg`, `paired/warmloop-0-3d.jpg`). A second fresh
   load went straight to the beach and ending in `solorejoin/fade-0-3d.jpg` through frame 20.

3. **Wheel zoom** — `3d-test.js:1653–1665,1708–1714,1872–1878,1944–1949,2107–2133`
   and `3d-crowd.js:968`. The wheel crops the current shot from 1× to 6×. The original framing is
   the zoom-out limit. Projection, coverage, decals and overlays share that crop or its zoom.
   Panel Wide, W and Escape clear the multiplier. In `03-zoom.mp4` compare the club limit, beach,
   one step, six steps and Wide. At six steps the center error went from about 1,632 stage pixels
   vertically to less than 0.001. The largest sampled horizontal name-to-feet error in page mode
   was under 0.05 pixel. See `paired/camera.jsonl` for the lens, cover rectangle and event transform.
   The samples do not cover every mask, bubble or event pose.

4. **Restart** — `3d-test.js:1656–1665` and `3d-crowd.js:1801`. After restoring the crowd's wide
   shot, reset fly, orbit, held keys, drag, angles, lens, near plane and view offset before replying.
   `04-restart.mp4` shows recovery from 6×, orbit and beach fly. The fly case included wheel input
   and a held right button. The catch-up check dropped one restart notification while flying at
   the beach and forwarded the server's actual scene record from a fresh connection. Catch-up
   and direct restart both produced the configured 1.25× club crop [192, 108, 1536, 864] and fly
   zoom 1. See `solorejoin/camera.jsonl`, `solorejoin/acks.jsonl` and `solorejoin/caught-3d.jpg`.
   The existing scene reconciliation guard only calls restart for catch-up from outside the club.

5. **Beach colors** — `3d-mirror.js:14–16,30,108,120`, `3d-test.js:2113,2132` and
   `3d-crowd.js:2147–2166`. Use display RGB for sprites over the display-color plate, including
   resized textures. The beach aura blends in that space and leaves destination alpha intact.
   `05-props.png` shows QA4, fixed and regular from top to bottom. In the simultaneous
   `paired/props-3d.png` and `paired/props-2d.png` crops, matching samples include disc #D82B8C,
   ball #3664A0, flag #FFCE51 and paddler #422D49. See `colors.json` for coordinates. The paddlers
   took different paths and the tower actors were drawn independently. The 3D tower crop contained
   117 distinct opaque colors from its own source (`solorejoin/sample.json`). In `arrival.png`
   compare QA4, fixed and regular from left to right. The hard disk is gone. The 3D face is still
   a paler gold than the regular CSS filter. Full pairs are in `paired/leader-{2,6}-{2d,3d}.png`.

6. **Beach Quickdraw** — `3d-quickdraw.js:549–564,1135`. Crop both portraits before showing
   the board and retry missing sides every 250 ms. `06-board.png` shows the old and new board
   at 960×540 viewport width, old above new. Both slots held 80×80 canvases in `paired/icons.jsonl`.
   See `paired/icons-3d.png` and `paired/icons2-3d.png` for the full frames. An isolated retry
   check used the board functions with a pending, then blank, then ready right cutout. The left
   side was captured once (`retry.json`). A real late texture was not observed in the browser.

7. **Palm edges** — `3d-test.js:1420–1435,1949`. Use the projected plate throughout the fixed
   view. Keep the depth lookup for other viewpoints. `07-palms.png` shows the two monument
   samples, QA4 left and fixed right. The light dots along the fronds are gone.

8. **Quickdraw keys** — `3d-crowd.js:963–971`, `3d-test.js:2113` and `3d-quickdraw.js:1172`.
   One director handler now interrupts the move and applies the same command once. In
   `08-keys.mp4` each key was pressed once in its own winner move. Compare
   `solokeyspre/key.jsonl` and `solokeysafter/key.jsonl`. D turned the director off, F set
   the next-arrival flag and R started a follow. All three returned to page mode.

## Verification and scope

Headless Edge through `tools/edgeguard.mjs`, local server on 18785 with isolated state, real
chat and `?everyone=1`. Only the club shortcut runs used `qdtest=1`. DGG traffic was observed.
No live Kick lines were observed in the sampled runs. No page errors or warnings were recorded.
All five scripts passed `node --check` and `git diff --check` passed. The assigned ports were
clear and no Q5B Edge processes remained after shutdown.

Videos compare before on the left with after on the right. The camera videos hold each paired
command frame for inspection. Fade and key sequences use sampled frames at a fixed playback rate.
The before frames came from QA4 except for the three shortcut runs captured on the starting revision.
No OBS, hosted, performance or deployment checks. No push, merge, model edits or changes to regular
club files. QA4 finding 2 and the progress entry belong to the separate jobs.

## Follow-up · 12 Dec 2026

On merged `astra-q5b` at `ec46131`, left uncommitted for Claude.

- `3d-shows2.js:925–942` and `3d-shows-beach.js:422–426,764–768` limit forced cleanup to Restart, Reset,
  trips and the ending. The ending reason puts riders directly on their spots before the mode changes.
  Both activities survived D, W, Next, Follow and Wide, then cleared on both Restart and End.
  All three passengers landed at their exact spot coordinates with empty paths. Neither cart stop had
  queued customers. See `qa-out/soloFollow/{beach.png,results.csv,checks.jsonl}`.
- `3d-mirror.js:99–103,126–131` chooses texture space by ground position, including low-index floor
  sheets. `3d-shows2.js:702–716` puts the sheen under the puddle in the 3D pass. Compare the regular
  page on the left with 3D on the right in `qa-out/spillFinal/compare.png`. The two pages picked
  different positions. The 3D glow is stronger. `qa-out/spillFinal/commands.jsonl` shows the spill
  surviving camera keys, panel controls and a Conga request, then clearing on the beach trip.

All three scripts passed `node --check`. Real-chat headless Edge recorded no page errors or warnings.
The test browsers and servers stopped and ports 18785–18789 were clear.
