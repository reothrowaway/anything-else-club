# M46 · 3D club, the last parity gaps

11 Dec 2026, Claude Opus 5.5 subagent (Codex at 90% weekly usage). Brief: [briefs/OPUS-M46-club-3d-parity-last.md](briefs/OPUS-M46-club-3d-parity-last.md).
Review it answers: [drafts/3d-test/parity-fix/review-final.md](drafts/3d-test/parity-fix/review-final.md) (NOT YET after M45).

Captures (`drafts/3d-test/parity-last/`): the 3D page in `3d/`, the normal page (`/` on 18778) in `normal/`, the same file
name = the same moment, both pages open at once with real DGG + Kick chat and driven by the same panel commands
(`POST /ctl/cmd`: `beach`, `club`, `runEvent` leader / fight, `peek` dj). Camera framing for a few shots by
`clubDebug.director.spot` on both pages (a camera spot, no chat). Two shots (`02-*`, `03c-*`, `10b-*`) use `?names=always`
on both pages so the names show; all others use the default names (auto).

| # | Item | State | Captures (3d/ next to normal/) |
|---|---|---|---|
| 1a | Names in the chatter's chat/flair colour, the page's font (500 14px Roboto), black glow, rounded box with the blue/green outline and its glow | **Done** | `01-club-names`, `07-landing-names` (beach), `03b-truss-name-zoom` (box and font close up) |
| 1b | The gold Dear Leader name with its glow | **Done** | `02-dear-leader-gold-name`, `02b-gold-name-zoom` |
| 1c | Names hidden behind walk-behind pieces (truss, rails, posts, stools), by the room's depth | **Done** | `03-truss-names` + `03b` (3D: "Primetime21" behind the truss; page: "telescopebui…" behind the truss), `03c`/`03d` (3D: names cut by the bar-stair post; page: names cut by the truss legs) |
| 2 | Waders wear their admission ring at the waterline; ripple rings as strong as the page's | **Done** | `09-wader` + frames, `09b-wader-zoom` |
| 3 | "Stair banding" at the monument stop | **Not a rendering fault** (see below); chatters on the stairs whole | `06-monument` + 6 frames; `3d/06b-m45-stair-emote-crop` vs `normal/06b-same-emote-on-page-crop` |
| 4 | Boombox dancers | **Captured**, nothing stopped them | `10-boombox-dancers` (2-4 dancing on 3D, 3-5 on the page), `10b-boombox-dancers-names` + 8 frames at 4 fps |
| 5 | Panel: `onCtl` records the command's scene revision; "Now" report's running poll | **Done** (code) | none (no poll was open in either run: both report `poll: ''`) |
| 6a | Duel ring's back half over the cutout | **Done** | `13-beach-duel` + 12 frames, `13b-duel-ring-zoom` |
| 6b | Lifeguard low behind the tower rail | **Matches in this capture** | `12-tower-lifeguard` |
| 6c | Drain steam over the lamp post's base | **Done** (the page's rule) | `3d/14-steam-lamp` (someone behind the post: post over the steam) and `3d/14b-steam-lamp-nobody-behind` (nobody behind: steam over it, as the page) |

## What changed

Backups: `logs/{3d-test.html,3d-test.js,3d-crowd.js,3d-beach.js,3d-life.js,3d-beach-life.js,3d-emotes.js,3d-screen.js,3d-mirror.js}.bak-before-m46`.

| File | Bytes | Was | What |
|---|---:|---:|---|
| club/3d-test.html | 20,272 | 19,038 | `.tag` = the page's `.w .nm` (font, colour, glow, box, `--wc` #3d8bff / #3dff5a, gold), an 8 px see-through margin so the clip keeps the glow; the DOM duel ring removed; M46 switches documented |
| club/3d-crowd.js | 140,845 | 136,772 | name span in the chatter's colour; box at 7 px under the feet, 15 px with the ring on (armband.js `.has-admission-band .nm`); gold class; name clip from `nameMask`; the duel ring as a 3D floor decal; `onCtl` records `sceneRev`; "Now" report sends the live poll's question |
| club/3d-test.js | 129,033 | 123,235 | occluder map + `nameMask`; waders keep their ring (no contact shadow); `w.banded` |
| club/3d-beach.js | 125,016 | 123,985 | the ripple redrawn in the page's pixels |
| club/3d-life.js | 41,332 | 38,089 | steam and haze masks from the page's shown walk-behind pieces |
| club/3d-screen.js | 21,977 | 21,917 | `livePoll` exported |

Unchanged: `3d-beach-life.js`, `3d-emotes.js`, `3d-mirror.js`, every file outside the brief's list. No Blender run.

1. **Names.** The page draws the name inside the chatter's element (`index.html:48-54`, `:190`, `:749`), so the 3D tag now copies
   that CSS one to one: `500 14px/1 Roboto…`, the chatter's colour (`SB.nickColor` / flair, as passed to `makeWalker`), the
   black text glow, the `rgba(8,6,18,.72)` pill with the 2 px outline in `--wc` and its 5 px glow, and `.gold` (#ffd75a with
   the gold glow) while `w.gold`. Kick's outline is the page's #3dff5a (the 3D page had #53fc18). The box sits where the page
   puts it: 7 px under the feet, 15 px while the admission ring shows (armband.js moves `.nm` then).
   **Hiding:** at load the room (club + park + beach models, opaque meshes only) is rendered once from the stage camera into a
   960x1344 float map: the nearest surface's depth along the page camera and its height, per 2x2 stage px (10 MB in RAM).
   For each shown name, every 2x2 cell of its box is hidden where that surface is nearer than the chatter's feet and stands
   more than 0.2 m above their floor (the floor in front of the feet is nearer too, but it is floor). The hidden cells become
   an even-odd `clip-path` polygon (cached per pattern); a name only touched in its glow margin stays whole. A first version
   with mask pictures (PNG per change) fell to ~20 fps with `names=always`; the clip-path costs ~10-20% with every name
   shown (uncapped, 95-120 chatters, `names=always`: 80-115 fps with, 92-128 without; `work/perf.log`) and next to nothing
   with the default names (auto). `?namehide=0` off, `?namerise=` the 0.2 m.
2. **Waders.** `3d-test.js` stepDecals no longer skips a wader's ring (only the contact shadow, as the page hides `.sh` over
   0.12); the ring lies flat on the water at the feet, so the cutout covers its back half as the page's emote covers its
   `.back` sprite. The **ripple** is now drawn in the page's pixels (`beach.js` `.bw-rip`): the still ring 2 px, rw x 10 px
   (rw = emote box width x size x 0.95, the page's `--rw`; M45 also multiplied by the depth scale), 0.75 white-gold with a
   0.35 top edge and a 0.18 pale-blue inside; two 2 px rings growing from 0.85x to 1.9 x 1.6 and fading from 0.8 x 0.55,
   1.2 s apart. M45's rings were about 1 px tall at the sides and faded faster.
3. **Monument stairs.** No geometry or depth fault: the height map over the stairs (stage x 780-980, y 1540-1840) is flat
   (0.02-0.08 m), the depth buffer is 32-bit, and in four new trips the chatters on the stairs are whole (`06-monument` and
   its frames, `work/t1/*/mon-*`, `work/b1/3d/07-landing.png`). The "strips and white speckle" in
   `parity-fix/3d/06-trip-monument.png` are one Kick/DGG emote worn by several chatters walking in single file: a santa
   man with Sora beside him, on a transparent background with falling snow pixels. The bubbles in that same shot show it as
   their icon, and the normal page shows the same emote with the same snow and cut-out shape in `parity-fix/normal/02`
   (`normal/06b-same-emote-on-page-crop.png`). Stacked copies of it read as bands.
4. **Boombox dancers.** Nothing to fix: in a 4.5 min beach visit (run b2) dancing emotes (Dancer, ratJAM, catJAM,
   PoroPls, collectibleswideratJAM) took boombox marks on both pages at about the same time (250 s: 1 and 1; 270 s: 2 and 3;
   290 s: 4 and 5) and danced with the page's moves (bounce, sway, shuffle, jump; `work/b2.log`, `work/b3.log`). The
   counts differ by one or two because each page picks its own spots at random.
5. **Panel.** `3d-crowd.js` onCtl: `if (Number.isFinite(m.sceneRev)) sceneRev = Math.max(sceneRev, m.sceneRev)`, as
   `index.html:2325` (a later catch-up with the same revision does nothing). The "Now" report's `poll` is the 3D screen's
   `livePoll()?.question` (the page's `livePoll()` from the same `/polls` data), no longer always `''`.
6. **Small ones.**
   - *Duel ring:* the page's `::before` box (44 x 12 px, 2 px border in the role's colour, shadow `0 1px 2px #321732`) is now
     a canvas texture on a flat quad at the feet in the room's depth (renderOrder 5, like the admission ring): the cutout
     covers its back half, the front half shows under it, as on the page. The role label stays in the names' layer.
   - *Lifeguard:* in `12-tower-lifeguard` the lifeguard's visible part ends at the rail's top on both pages (different random
     emotes). 3d-mirror.js already puts the sprite at the page element's screen place; only the rail decides how much shows,
     and here it matches. No change.
   - *Steam (and haze):* the page draws a walk-behind piece over its room picture (so over the steam and the haze) only
     while someone stands behind it (`index.html` markHoldouts). `3d-life.js` now gives the steam and the haze cards a mask:
     the pixels of the pack's walk-behind pieces over the card that the page's rule shows right now (a chatter's box behind
     and overlapping the piece), checked twice a second, redrawn on change. `14-steam-lamp`: chatter "senk" behind the lamp
     post, `lantern-04` in the mask, the post's base is clear; `14b-steam-lamp-nobody-behind` (M46 run b1, before the mask had
     anyone to show): steam over the base, as the page then. `?holdmask=0` off.

## What still differs, and why

- **Name hiding is by depth, not by the page's pieces.** The page hides a name only under its walk-behind pieces while
  someone stands behind them; the 3D page hides it under any room surface in front of the chatter that rises 0.2 m above
  their floor. The set is nearly the same (truss, rails, posts, stools, tables, planters, the tower), but a piece the page
  treats as floor (its bar stairs, `WALL_NEVER_OVER`) could hide a name in 3D if it stands in front of someone, and moving
  doors are taken as closed (the map is made once at load). With `names=always` about half the names in a crowded club
  are partly cut, on both pages.
- **The steam/haze mask uses whole pieces**; the page cuts long diagonal pieces into 8 px strips with their own floor line,
  so along a rail the page may show a strip the 3D mask counts as the whole piece (or the reverse).
- **The ripple and the duel ring are drawn at 960x540 native**, so their 2 px lines are one native pixel; the page draws
  them at 1920 smooth.
- **Boombox dancer counts** differ by one or two between pages (random spot choice on each page).
- **Gold leader:** both pages show the gold name; the page's golden WEOW at that moment was half behind another chatter.

## Cleanup

Claude's test server on 18778 used throughout and left running. Headless Edge only through
`drafts/3d-test/parity-last/work/drive2.mjs` (M45's driver plus `V3=` side-by-side 3D variants), each Edge closed through
`tools/edgeguard.mjs`; afterwards no msedge.exe and no node process of mine (the remaining node processes are the 18778
server, MCP helpers and Codex). Every trip ended with the panel's `club`: the server's scene is `club` (rev 29, checked).
No setting changed. Real DGG and Kick chat only (no demo, synthetic chat or panel "say"). No commit, push or deploy. The
`WORKING-ON.md` line was written by the orchestrator and is left for it. Work runs and logs: `drafts/3d-test/parity-last/work/`
(`t1` monument variants, `b1`-`b3` beach runs, `c1`/`c2` club names, `g1`, `e1`, `dbg`, `pf`, `smoke`; `*.json` steps, `*.log`,
`perf.log`). Files keep their CRLF line endings.
