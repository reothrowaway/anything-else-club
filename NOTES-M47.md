# M47 · 3D club, the two "by design" differences closed

11 Dec 2026, Claude Opus 5.5 subagent (Codex at 90% weekly usage). Brief: [briefs/OPUS-M47-club-3d-strict-parity.md](briefs/OPUS-M47-club-3d-strict-parity.md).

Captures: `drafts/3d-test/strict/3d/` (3D page) next to `drafts/3d-test/strict/normal/` (normal page `/` on 18778). The same
file name means the same moment. Both pages were open at once with real DGG and Kick chat and driven by the same
panel commands (`POST /ctl/cmd`: `beach`, `runEvent` fight, `club`). Camera framing came from `clubDebug.director.spot`
on both pages. Club and beach-name shots use `?names=always` on both pages; the ring shots use the default names.
Work runs: `drafts/3d-test/strict/work/`.

| # | Item | State | Captures (3d/ next to normal/) |
|---|---|---|---|
| 1a | Ripple rings at full resolution | **Done** | `09-wader` + 6 frames, `09b-wader-zoom` (before: `parity-last/3d/09b-wader-zoom`) |
| 1b | Duel ring at full resolution | **Done** | `13-beach-duel` + 8 frames, `13b-duel-ring-zoom` (before: `parity-last/3d/13b-duel-ring-zoom`) |
| 2 | Names hidden by the page's own walk-behind pieces and rules | **Done** (default); `namehide=depth` keeps M46 | `01-club-names`, `03-truss` / `03c-truss-zoom`, `03b-truss2`, `04-bar-stairs` / `04b-bar-stairs-zoom`, `05-door` / `05b-door-zoom`; beach: `06-monument-names`, `07-landing-names`, `08-park-names`, `08b-court-names` |

## What changed

Backups: `logs/{3d-test.js,3d-test.html,3d-crowd.js,3d-beach.js,3d-life.js}.bak-before-m47`. All files use LF line endings. `node --check` passes on all of them.

| File | Bytes | Was | What |
|---|---:|---:|---|
| club/3d-pieces.js | 11,934 | new | The page's walk-behind pieces for the names (see 2) |
| club/3d-test.js | 132,873 | 129,033 | Full-resolution layer (`hdScene`, its depth test, drawn after the final pass and the screen); `namehide` switch (pieces / depth / 0); `pieceMask`; `palmLean` (wind items carry their key); OCC depth map built only for `namehide=depth`; `club3d.pieces` (debug) |
| club/3d-test.html | 21,146 | 20,382 | M47 switches documented: `namehide=depth`, `hdrings=0` |
| club/3d-crowd.js | 143,900 | 140,915 | Duel ring as a full-resolution shader (the page's CSS box); overlay computes the page's markHoldouts boxes each frame (`E.namePrep`) |
| club/3d-beach.js | 126,927 | 125,016 | Ripple drawn in the full-resolution layer; `Beach.namePieces()` (beach.js's walk-behind pieces, their night/sunset state and current frame) |
| club/3d-life.js | 42,181 | 41,332 | `mover(id)` (a pack loop's card: shown, frame) and `trafficBoxes()` (vehicle boxes, as the page's markHoldouts counts them) |

No other file was touched. No Blender run, no art changed.

### 1. Ripple and duel-ring lines at full resolution

- M42 already made the final pass write the full 1920x1080 canvas, with every native pixel as a 2x2 block, so the screen
  could be drawn over it. M47 adds a second scene to that layer, `hdScene` in 3d-test.js. It is rendered after the
  final pass and the screen with the same camera, so the waders' ripple rings and the beach duel's ring are drawn at
  1920 and come out smooth like the page's CSS rings. Before M47 they were one native pixel.
- **Depth behaviour kept.** Each fragment reads the room's depth and the picture's alpha marker at its native pixel, as
  the screen does. A fragment is dropped in two cases:
  - a cutout (chatter or art, marker 0.99) is nearer by any amount (0.4 cm tolerance), so the cutout still covers
    the duel ring's back half and the ripple's back;
  - anything else is nearer by more than 10 cm (the floor or water under the ring is not), so a nearer prop still
    covers the ring.
  The rings stay where they were: flat on the sand or water at the feet, the ripple at the wader's waterline. Over
  the ending's video the ripple keeps its M45 placement.
- **The page's own colours.** The rings write the CSS values as they are: `rgba(255,236,214,.75)` and the other ripple
  values, `#ffd58a` / `#8df5db` with the shadow `#321732`. They are not graded or colour-managed and blend like CSS.
  Before, they went through the sRGB target and showed a little lighter than on the page.
- The duel ring is the page's `::before` drawn analytically: an ellipse 22 x 6 px with a 2 px border, and the shadow
  `0 1px 2px` (box moved 1 px down, blurred, outside the box only). The ripple is the M46 `.bw-rip` shader at full
  resolution. Both are anti-aliased with `fwidth`, so they stay smooth at any director zoom.
- `?hdrings=0` draws both in the 960x540 room picture again (M46). Without the full-resolution canvas (`screen=0`,
  `screenhd=0`, `px=1`) they fall back to that path on their own.

### 2. Names hidden by the page's walk-behind pieces

The default is now `club/3d-pieces.js`, a port of the page's own rules:

- **Pieces.** The 200 pack-m walker-holdout pictures, which are the `scene.json` occluders, with their alpha. Long
  diagonal pieces are cut into 8 px strips with their own floor line (`stripHoldout`, `NO_STRIPS`), giving 271
  pieces. The vendor cart's floor line is at 1010.
- **Never over a name.** The bar stairs (`WALK_ON`), the west wall return (`WALL_NEVER_OVER`) and the vendor's cart.
- **Drawn only while someone is behind.** This is `markHoldouts`: a chatter's box (emote, name pill and bubble room,
  `88*sc/2+40`) or a vehicle box is behind the piece and overlaps it. The vehicle boxes come from 3d-life.js.
- **Movers.** A piece whose mover is off at rest (the cat's and the bouncer's states, the limbo set, the lime press,
  the VIP sparkler, the dominoes hand) counts only while that mover shows in the 3D room's life. A mover's current
  frame is drawn into its piece, as the page does:
  - the cat's pose and the other states come from 3d-life.js;
  - a palm's fronds come from its lean in the 3D wind, using the page's spring and frame formula; the potted palms
    stay upright (`INDOOR_WIND`);
  - the mirror ball runs on the music clock.
- **Order.** A name is hidden where such a piece's pixel (alpha ≥ 128) lies over it and the chatter's depth line
  (1/8 px) is above the piece's floor line.
- **Doors.** Door leaves are not walk-behind pieces on the page; they are drawn in its room picture. Open or closed,
  they never hide a name. Only the jambs and fins beside them do. The 3D doors' live state therefore needs nothing:
  with the page's pieces, a door hides nothing either way. M46 took every door as closed at load.
- **Below the club.** beach.js's own walk-behind pieces (beach-j, 96 pieces) hide names while the beach shows: the
  night or sunset set by `B.sun`, each at its current frame (palms leaning, umbrellas, flames), always drawn (beach.js
  has no "someone behind" rule).
- **Clip.** The hidden 2x2 cells become M46's even-odd clip-path. A name touched only in its 8 px glow margin stays
  whole.

`?namehide=depth` keeps M46's room-depth method, and `namerise=` still applies to it. `?namehide=0` turns hiding off.

**Checked against the page itself** (`work/verify.js`, run inside the normal page three times over 30 s with real
chat, `work/v1`):

- The port builds the same list of pieces as the page's `art.holdouts`: 271 = 271, with the same ids, x, widths and
  floor lines.
- Given the page's own walker boxes at the same tick, all 271 "drawn now" flags matched (64, 105 and 139 pieces shown).
- 276,531 pixels of every shown piece's canvas (alpha ≥ 128), with the page's current mover frames, matched with 0
  differences.

The page's vehicle boxes are not exposed to the test, but the drawn flags still matched in all three runs.

## Captures, what they show

- `03-truss` / `03c-truss-zoom`: truss 1's legs cut "MDCharged" in 3D; on the page they cut the name under the
  emote. `03b-truss2`: truss 2 cuts "Jaq404" in 3D, and "Yasshat" and "bonsaisuperstar" on the page.
- `04-bar-stairs`: on both pages, names on the bar steps are never cut by the steps ("PursuitofKnowledge" in 3D, "Fro…"
  on the page). Names behind the east and west terrace posts and rails are cut on both ("loadedgunner" / "gui…").
- `05-door`: a chatter at the middle door's threshold. Neither page cuts the name over the door leaf; the 3D door
  stands open (3D doors `[0.98,0.98,1,1,0,0]`, `work/d3`).
- `06`–`08b`: beach pieces cut names in 3D as on the page, for example "lebanon_gang" behind the volleyball net post.
- `09b-wader-zoom`: smooth 2 px rings at full resolution on both pages, at the waterline, with the wader cut there.
- `13b-duel-ring-zoom`: the YEE / PEPE rings with their shadow match the page's. The cutout covers the back half.

## Cost

- **Name hiding.** In-page timing (`work/cost.js`, `work/pc`), 89 chatters, `names=always`: all names cost 0.73 ms per
  frame (the page's markHoldouts plus the masks, 55 names partly hidden, 123 pieces drawn).
- **Uncapped frame rate.** `fps=0`, headless Edge with no vsync, `names=always`, GPU idle before each run, real chat
  (`work/perf.log`):

  | Run | Chatters | Frames/s |
  |---|---:|---:|
  | Default (pieces) | 130 | 68–89 |
  | `namehide=depth` | 77–92 | 101–122 |
  | `namehide=0` | 101–130 | 80–104 |

  The rooms filled differently from run to run, so the three are not strictly comparable. At equal crowd the pieces
  method is within the noise of no hiding.
- **Full-resolution rings.** One extra render of a few quads after the final pass. The screen's overlay costs the same.
- **Memory.**
  - The default no longer builds M46's 960x1344 float depth map: 10 MB of RAM saved, plus one render at load.
  - Club piece alpha: 0.25 MB.
  - Mover and beach sheet alpha are read the first time a name meets that piece: at most 4.9 MB (club movers) and
    10.2 MB (every beach sheet). In practice it is much less.
  - Each pack picture also loads once more as an image (small).

## What still differs, and why

- **Which chatters stand where.** Each page places its own chatters at random, so no two captures show the same
  names. The rules themselves are checked one-to-one against the page (above).
- **Mover frames come from the 3D page's own clocks.** The cat and bouncer states, the palms' lean in the 3D wind and
  the mirror ball's music clock are each page's own, so at a given moment a palm's fronds or the cat's pose can differ
  by the same few pixels its picture does.
- **Emote-on-emote covering.** On the page a chatter in front also covers the name of a chatter behind, because the
  names sit in the walkers' z-order. In 3D the names are one layer over the picture. Overlapping names are intended
  (owner, 6 Dec 2026), so this is unchanged.
- **The rings' look.** They now sit over the finished room. The final pass's glow and bloom no longer add to them, as
  on the page, which has neither.
- **Seen on the way, not M47.** At the monument stop a few chatters on the park path and steps showed their name but
  no visible cutout. This happened in every 3D variant, including `namehide=depth&hdrings=0` (`work/b3/dep`,
  `work/t1/dep`). Their sprites were visible with a loaded texture (`work/t1.log`: `noSprite 0`), so it is most likely
  blank animation frames or the park's depth. Worth a look in the next pass.

## Cleanup

- Claude's test server on 18778 was used throughout and left running.
- Headless Edge ran only through `work/drive2.mjs` (M46's driver), each instance closed through `tools/edgeguard.mjs`.
  Afterwards there was no msedge.exe and no node process of mine; the remaining ones are the 18778 server, the MCP
  helpers and Codex.
- Every trip ended with the panel's `club`; the server's scene is `club` (rev 41, `club/data/state/scene.json`). No
  setting was changed.
- Real DGG and Kick chat only: no demo, synthetic chat or panel "say".
- No commit, push or deploy. The new file `club/3d-pieces.js` must be added to git and the deploy along with the
  changed files.
- The `WORKING-ON.md` line was written by the orchestrator and is left for it.

## M47b · chatters with a name but no cutout (park path, monument stop, and everywhere else)

11 Dec 2026, Claude Opus 5.5 subagent (Codex at 90%). Brief: [briefs/OPUS-M47b-club-3d-park-emotes.md](briefs/OPUS-M47b-club-3d-park-emotes.md).

### How it was measured

A probe inside the 3D page (`drafts/3d-test/park/work/probe.js`) draws the room once with every chatter's cutout off, then
once per chatter in the frame with only that cutout on. The pixels that change are the cutout's own visible pixels (a
chatter standing in front of another doesn't count, as on the page). A chatter with none is drawn again with its depth
test off, drawn last, and alone in an empty scene, which separates "covered by the room" from "blank picture". It also
records the page's own cover of the chatter's box (the page's walk-behind pieces in front of them now, `3d-pieces.js`
rules) and, at the same moment, what the code before M47b would have drawn.

Trips: the 18778 panel's `beach`, then `club` (`POST /ctl/cmd`), real DGG and Kick chat. The 3D page (default), a second
3D page with `names=always`, and the normal page `/` ran side by side (`work/drive3.mjs`, M45's driver with a pre-script
hook). The probe ran every 2 s through the whole trip.

### Causes

1. **Blank DGG emote frames (the park observation).** DGG emotes whose keyframes move the sheet from a percentage to a
   length (`0%` to `-480px`) have a computed `background-position` like `calc(0% - 384px) 40%` while they play.
   `SB.emoteBackgroundRect` (shared/core.js) splits that at the spaces and reads `calc(0%` as NaN. The cutout's frame
   was drawn at x NaN, so the canvas stayed empty. The chatter showed their name, shadow and ring but no emote, in the
   club, on the trip and at the beach alike. 25 of the 75 animated DGG emotes do this (of 347). Most of them are blank in
   19-24 of 24 samples: Aware, MiyanoHype, MMMM, NAILS, NOTHINGBURGER, OOOO, RaveDoge, SCHEMING, TRIAD, WICKED and others
   (`work/a6.log`). The page draws the element itself, so it shows them. Chevenitsu, one of the three name-only chatters
   in M47's `work/t1/dep`, wore MiyanoHype in these runs. In the `names=always` page, at the same moments, the old code
   would have blanked 3 named chatters at the monument stop, 4 at the landing and 2 on the way back.
2. **The west wall return and the vendor's cart in front of chatters (the way back's end and the club).** The page never
   draws these over anyone: `WALL_NEVER_OVER`, and `/mascot-vendor/` (owner, 8 Dec: "the wall with the windows should always
   be behind the emotes"; 10 Dec, the vendor: "just make it so its always behind emotes"). The vendor's holdout pictures
   are even empty. In 3D their walls, the cart model and the vendor's cutout (3d-life.js) stood in front of chatters on
   the sidewalk below them, up to 6 m nearer. Those chatters were hidden whole (page cover 0). This is a busy spot: up
   to 25 chatters stood there at once in the runs.

Ruled out: the park's depth, the M45 seam clip, the near-plane move and the height map. No chatter on the park path or
steps was hidden by depth in any run. Every park case was a blank picture: depth test off still drew nothing, and the
cutout alone drew nothing.

### Fix

| File | Bytes | Was | What |
|---|---:|---:|---|
| club/3d-emotes.js | 11,261 | 9,501 | `bgPosition` reads the computed position whole (`a% + b px` terms inside calc, the percentage of the free space, as CSS). It is used when the value has calc() or the shared reader returns NaN. Exported for 3d-mirror.js |
| club/3d-mirror.js | 9,521 | 9,468 | The beach pictures' background cells (the lifeguard's DGG emote among them) are read with `bgPosition`. The same NaN would have blanked the lifeguard |
| club/3d-test.js | 139,898 | 132,873 | `buildWallMap` builds a 960x540 float map, once at load, of the depth of the west return's parts, the cart's parts (model pieces inside the page's vendor rectangle) and the vendor cutout's plane over its loops' pixels (every frame of idle and serve). `wallPull(pos, box)` says how far a cutout must come forward to stand 5 cm in front of them. `?wallfront=0` turns it off. `club3d.WR` and `club3d.wallPull` are exposed for debugging |
| club/3d-crowd.js | 144,521 | 143,900 | pose(): in the club and with the page camera, a cutout the map would cover moves along the view to just in front. The camera is orthographic, so it stays at the same place in the picture. Glow, hat and drink follow it. The name stays at the feet |
| club/3d-test.html | +4 lines | | `wallfront=0` documented |

Backups: `logs/{3d-emotes.js,3d-mirror.js,3d-test.js,3d-crowd.js,3d-test.html,NOTES-M47.md}.bak-before-m47b`. LF line
endings, `node --check` clean on every `club/3d-*.js`.

Checked directly (`work/e7.log`): the 25 calc() emotes drawn by 3d-emotes.js itself had 0 blank frames in 20 samples
each. The offsets land on frame boundaries (MiyanoHype -432 = 9 x 48; OOOO -280 = 10 x 28).

### Before and after (invisible = cutout on and in the frame, 0 visible pixels)

Feet in the frame (|ndc| < 0.95), summed over the probes of each phase:

| Run | Club | Trip down | Monument stop | Landing | Way back | Back in the club |
|---|---|---|---|---|---|---|
| M47 `work/t1/dep` (before) | | | **3 named** (COLORFULFLOWER, bruhm, Chevenitsu) | | | |
| r2, before (`work/r2.log`) | 3 (1 named) | 1 | 0 (1 probe) | **6 (2 named**: Brogoblin, SCHEMING) | **8** (Aware, MiyanoHype, OOOO, MMMM) | 1 |
| r3, before (`work/r3.log`) | 1 (1 named) | 1 | 0 (3 probes) | 1 | **5** (Aware, MiyanoHype) | 1 |
| after the emote fix only (from that run's console; its log was overwritten by the next run) | 0 | 0 | 0 | 0 | 1 (west wall) | 2 at the west wall, 1 of them named in `names=always`; the next run (`work/final.log`, wall fix in, cart not yet): 1 named at the cart |
| **after, default** (`work/final3.log`) | 0 | 0 of 6 probes | **0** of 3 | **0** of 5 | **0** of 7 | 0 of 9 |
| **after, `names=always`** (same run; names shown) | 0 / 14 | 0 / 91 | **0 / 15** | **0 / 55** | **0 / 129** | 0 / 262 |

With `wallfront=0` (`work/var.log`) the club shows the old wall/cart cases again. No page errors in any run. The only
warnings are the Kick emotes ImageDecoder can't read (shown as their first frame, as before).

### Captures (same moment, both pages open at once)

`drafts/3d-test/park/3d/` next to `drafts/3d-test/park/normal/`, and `drafts/3d-test/park/always/` (3D with
`names=always`): `01-club`, `02-monument`, `03-landing`, `04-way-back`, `05-way-back-seam`, `06-back-in-club`,
`07-west-wall-and-cart`. The 07 shot points the director at the west sidewalk and the cart on every page. In 3D the crowd
at the cart now stands over the cart and the vendor, as on the page. Before, the cart hid most of them (`work/z-cart.png`,
from the second after-run).

### Still differs (not changed here)

- **Behind the lifeguard tower's stairs.** In `final3`, 3 chatters (none named) on the landing and the way back were
  mostly hidden in 3D (2-15% of their cutout seen) at stage (962-986, 2066-2075). The page covers 0-21% of their box
  there. The tower's model (deck and stairs) covers more than the page's tower piece, which has a single floor line. M45 put
  chatters behind tall beach props on purpose ("hidden by it, as on the page"). Matching the page's coarser rule there
  would change that M45 layering, so it needs a decision.
- **East facade, palm-09.** Once (variant run, club), a janny at (1597, 478) at road height was hidden whole by the facade
  pier and palm-09. The page covers 75% of the box there.
- A pulled chatter's floor shadow, admission ring and wet-floor copy stay at the real floor point, so the wall or cart can
  still cover them. On the page they are part of the chatter's element and show over the wall.

### Cost

- Wall/cart map: one small render, one 960x540 float read at load and two vendor sheets: 2 MB RAM.
- Per frame: one box scan for chatters whose box touches the map's bounds (x 0-504, y 340-1024 of the club), about 400
  cells each.
- The emote fix only runs on calc() frames.

### Cleanup

18778 was used throughout and left running. Every trip ended with the panel's `club`; the server's scene is `club` (rev 57).
No setting was changed. Headless Edge ran only through `work/drive3.mjs`, each instance closed through
`tools/edgeguard.mjs`. Afterwards there was no msedge.exe and no node process of mine. Real chat only. No commit, push or
deploy. The changed files above must go to git and both hosted clubs with the next ship. The `WORKING-ON.md` line was
written by the orchestrator and is left for it.

## M47c · chatters covered by the page's own walk-behind pieces at the page camera

11 Dec 2026, Claude Opus 5.5 subagent (Codex at 90%). Brief: [briefs/OPUS-M47c-club-3d-occlusion-by-pieces.md](briefs/OPUS-M47c-club-3d-occlusion-by-pieces.md).

### What changed

At the page camera (director shots included) the room's depth no longer hides chatters. Everything in the page's people
layer is drawn over the room and is covered only by the page's walk-behind pieces, with the rules of
`club/3d-pieces.js`. Free fly and orbit keep the real 3D depth. `?occl=depth` goes back to M47b, including its west-wall pull.

- **Cover map** (`club/3d-occl.js`, new). Every frame `pieces.prep` runs (markHoldouts: the chatters' boxes and the
  vehicles' boxes). The pieces drawn now then go into a float map, one value per 2x2 stage cell of the tall stage
  (960x1344, club and beach). The value is the highest depth line (the page's z-index, 1/8 px) of the drawn pieces whose
  pixel (alpha >= 128) lies there. The pieces come from:
  - the club pieces' own alpha (271 strips), with each mover's current frame clipped to its piece: palms in the 3D
    wind, the cat and bouncer states, the limbo set, the press, the sparkler, the dominoes hand, the mirror ball;
  - while the beach shows, beach.js's pieces (night or sunset set, current frame).

  The map is drawn on the GPU from two R8 atlases (club 4096x1612, beach 4096x3072), with the depth test keeping the
  highest line. It is drawn again only when a quad or a frame changed. The beach atlas is built a few sheets a frame after
  load.
- **The people layer** (`occl.patch`). At the page camera each such fragment's depth is squeezed into the nearest 1/128
  of the depth range, so the order among these things stays the same and all of them stand in front of the room. A
  fragment is dropped where the map's line is above the thing's own line, and the room behind shows, as the page's piece
  would. The patched things, each with its line as the page sets it:
  - the chatter's cutout, glow, aura, hat and held drink: `round(depthY x 8) + the emote's priority`, the page's own
    z-index (`prioOf`, index.html's EMOTE_RANK rule);
  - the shadow, wear ring and admission ring: per-quad attribute, the chatter's line;
  - the floor copy: line -inf. The page draws it in a canvas under the whole people layer, so any drawn piece covers it;
  - the bar drink: chatter + 1. Booth and table drinks are painted into the page's room, so they keep the room's depth;
  - vehicles: `round(y) x 8`; the club-life sprites (frog, balloons, pelican, ibis, skater, raccoon): beach-life.js's
    zAt rules; the beach's page sprites (3d-mirror.js): their z-index; the boombox: its z-index;
  - over the ending's video: never covered.

  Mascots, loops, lights, the steam and haze stay in the room's depth, as the page draws them into its room picture.
- **Waders.** The sea's depth no longer cuts them at the page camera. The page's clip at the waterline (M45's `clubCut`,
  so far used only over the video) now applies in the room too.
- **Depth read back.** The final pass's outlines and the full-resolution rings (`hdHidden`) decode the squeezed depth
  (`dec`), so outlines and the ripple and duel rings' half behind the cutout are as before.
- **M47b `wallfront`** is not needed at the page camera any more, and free fly never used it. Its map is built only with
  `occl=depth` (2 MB less).

| File | Bytes | Was | |
|---|---:|---:|---|
| club/3d-occl.js | 13,279 | new | cover map, atlases, material patch |
| club/3d-test.js | 142,558 | 139,898 | `occl` switch, `OCU` uniforms, decals' per-quad line, frame update, depth decode in final pass and `HD_GLSL`, wall map only for `occl=depth`, pieces also loaded for occl, `club3d.occl/occlNow/OCU` (debug) |
| club/3d-crowd.js | 146,968 | 144,521 | patches (cutout, glow, aura, hat, drinks per sprite now, floor copy), `prioOf`, `w.wz8`, wader cut, `holdBoxes()` |
| club/3d-life.js | 43,017 | 42,181 | vehicles and club-life cards patched with their lines |
| club/3d-mirror.js | 9,854 | 9,521 | beach page sprites patched (line = z-index) |
| club/3d-beach.js | 127,265 | 126,927 | boombox patched |
| club/3d-test.html | 22,073 | 21,441 | `occl=depth` documented |

Backups: `logs/{3d-test.js,3d-test.html,3d-crowd.js,3d-life.js,3d-mirror.js,3d-beach.js,NOTES-M47.md}.bak-before-m47c`.
`club/3d-pieces.js` is unchanged. LF line endings throughout, and `node --check` passes on every `club/3d-*.js`.

### Checked against the normal page

Scripts are in `drafts/3d-test/occl/work/`. The driver is `drive.mjs` (M47b's driver); `trip.json` is the run below.
Three pages ran side by side: 3D default, 3D `occl=depth` and normal `/`, with real DGG and Kick chat. The trip went
through the 18778 panel's `beach` and back with `club`; framing at the club came from `clubDebug.director.spot`.

1. **The rule inside the normal page** (`verifyN.js`, the module run in `/` as M47 did). For every chatter, each 2x2
   cell of its emote box was checked two ways:
   - the page's truth: one of its visible walk-behind canvases (club holdouts, beach pieces) with a higher z-index than
     the chatter's element covers the cell with alpha >= 128;
   - the rule: 3d-pieces.js pieces with the page's need flags and mover frames, cover line above the chatter's z-index.

   Result: **0 differing cells for every chatter at every probe** (11 probes, 15-58 chatters each, club, east facade,
   west cart, trip, monument, landing, tower stairs, way back, back in club; 8.9k-44k cells a probe; priorities 0-23
   seen).
2. **3D GPU map = the rule on the CPU** (`probe3.js`). Cell for cell over the whole 960x1344 map: **0 differences** at
   all 11 probes (16k-66k covered cells).
3. **3D drawn cutouts = the rule.** Each chatter in the frame was drawn alone against the room, and its own pixels seen
   were compared with the map and its line. 173 chatter-probes and 158k pixels in all: every chatter within 0-0.5% of the
   rule. The only stray pixels are native pixels whose centre falls exactly on a cell edge at zoom 1.25 (8-52 px a probe;
   0 at every other zoom and at the beach).

Per-chatter coverage, page rule vs 3D now vs 3D with the room's depth (examples from `work/r1.log`; all others agree the
same way):

| Where | Chatter | Page | 3D now | 3D room depth |
|---|---|---:|---:|---:|
| club | Psyikboy (1434, 703) | 27.5% | 27.6% | 12.4% |
| east facade, potted palm | MrMouton (janny, 1577, 480) | 34.7% | 34.7% | 20.9% |
| east side | GodlessRevenant | 95.0% | 95.0% | 89.2% |
| trip start (sidewalk) | Axium | 45.6% | 45.6% | 21.0% |
| trip start | FriendLee | 0% | 0% | 8.2% |
| landing, east | eisenhead (1599, 2220) | 0% | 0% | 37.0% |
| way back, west sidewalk | GodlessRevenant (357, 967) | 0% | 0% | 36.4% |
| way back, west sidewalk | senk (430, 969) | 0% | 0% | 51.4% |
| back in club, booth | Clanker | 43.4% | 43.4% | 20.9% |
| back in club, truss | drawardsho | 22.3% | 22.3% | 2.7% |

The brief's three cases:
- **Tower stairs** and the **east facade janny**: the page's coarser rule applies by construction. In the 3D page the
  janny behind the pier and potted palm is now covered as on the page (35%, not hidden whole).
- **West return and vendor cart**: chatters, their shadows, rings and floor copies stand over them, as the page draws
  them (the 0% rows above).

### Captures

Same moment on every page. The 3D page is in `drafts/3d-test/occl/3d/`, the normal page in `normal/`, the 3D room-depth
variant in `depth/`:
- `01-club`, `02-east-facade`, `03-west-cart`, `04-monument`, `05-landing`, `06-tower-stairs`, `07-way-back`,
  `08-back-in-club`;
- `09-bar-zoom`, `10-sidewalk-zoom`, `11-confetti` (the panel's 10 gifted subs test), `12-dear-leader`,
  `13-beach-duel` (`runEvent` fight; a dust-cloud fight, no duel rings this time);
- 3D only: `14-free-fly` (Tab: real depth, `occlNow` false; back to the page camera, true again) and `15-waders` (cut at
  the waterline, ripple rings at full resolution with the back half behind the head).

Side-by-sides are in `compare/`. Each director picks its own shots and each page has its own chatters, so the pictures
show the same places and rules, not the same people. The per-chatter numbers above are the exact comparison.

### Frame-rate cost (real chat, uncapped)

`fps=0`, headless Edge with no frame limit or vsync, GPU idle before the run (no blender.exe, no other Edge). One page
switched between the two methods every 6 s, so both had the same crowd (`work/perf2.log`):

| | Chatters | Frames/s mean (min-max) |
|---|---:|---:|
| club, pieces (M47c) | 38-66 | 243 (175-310) |
| club, room depth | 41-66 | 254 (222-361) |
| beach, pieces | 76-83 | 252 (191-290) |
| beach, room depth | 77-83 | 265 (237-295) |

That is about 0.2 ms a frame, about 4-5% of the uncapped rate. At the default 30 fps cap the page stays at 30.
`occl.update` itself (prep, quads, compare) measures 0-0.2 ms in-page. The cover map is drawn about 25 times a second,
because the palms and the mirror ball change frame.

Separate-page runs (`work/perf.log`) also stayed at 240-360 fps with both methods, but their crowds differed (16-39 vs
33-63), so they are not used for the comparison.

Memory:
- the atlases: 6.6 + 12.6 MB GPU, plus the same as image data in RAM;
- the cover map: 5.2 MB float plus a 5.2 MB depth buffer;
- the movers' and beach sheets' alpha is now read at load instead of on first use: 4.6 + 10.2 MB RAM;
- minus the M47b wall map: 2 MB.

### Still different, and why

- **Which chatters stand where.** Each page places its own chatters, as before.
- **Tie-breaks.** Where a chatter's line equals a piece's, the chatter is in front. On the page that is DOM order, which
  is almost always the same.
- **Things drawn without patching.** The duel ring and the ripple at full resolution keep the room's depth (`hdHidden`).
  A supporter's glow under water and the cutout's lower edge use the page's wader clip, but the glow isn't clipped (it
  was hidden by the sea's depth before).
- **Light beams no longer add over a chatter in front of them.** They stay in the room's depth and the people layer is
  in front of the room. That is how the page does it (its sweeps are in the room picture under the people layer), but it
  is a visible change from M47b.
- **The emote ranks** (priority 0-23) start from each page's own order of first sight, as on the page itself.

### Cleanup

- 18778 was used throughout and left running. Every trip ended with the panel's `club`; the server's scene is `club`
  (rev 67). No setting was changed.
- Headless Edge ran only through `work/drive.mjs` with `tools/edgeguard.mjs`. Afterwards there was no msedge.exe and no
  node process of mine.
- Real chat only. The panel tests used were 10 gifted subs, Dear Leader and the fight event.
- No commit, push or deploy. New file `club/3d-occl.js` must go to git and both hosted clubs with the next ship, along
  with the changed files.
- The `WORKING-ON.md` line was written by the orchestrator and is left for it.

## M47d · the last two differences, and checks of the two name fixes

11 Dec 2026, Claude Opus 5.5 subagent (Codex at 90%). Brief: [briefs/OPUS-M47d-club-3d-last-two.md](briefs/OPUS-M47d-club-3d-last-two.md).

Everything is in `drafts/3d-test/last/`:
- `runA`-`runF/3d/` next to `runA`-`runF/normal/`: the same file name is the same moment. `runB/depth/` and `runD/glow/` are
  3D variants that ran alongside.
- `compare/`: side-by-side crops.
- `work/`: the driver (`drive.mjs`, M47c's driver), steps (`mk.cjs`), probes (`p3.js`, `n.js`, `fc.js`, `gl.js`, `pre3.js`) and logs (`a.log`-`f.log`).

Every run used real DGG and Kick chat. The trips went through the 18778 panel's `beach` and back with `club`. Each page's
camera was framed with `clubDebug.director.spot`, on that page's own chatters. Runs A, C, D and E used `names=always` on
both pages. Run B used `wear=glow`, the page's own option that gives every chatter the glow (both pages).

### 1. Claude's two name fixes: checked, no change needed

The fixes are in `3d-pieces.js` `mask()`: names use `w.wz8` (the cutout's line), and boombox names are never cut (beach.js
`liftNames`).

**By numbers.** `p3.js` hooks the mask. For every shown name it compares, cell by cell over the name without its 8 px
glow margin:
- the cells the mask hides (its clip);
- the cells the M47c cover map hides at the chatter's line `w.wz8`, which is what covers the cutout.

| Where | Names compared | Result |
|---|---|---|
| 52 probes (club, trip, beach, way back, back in club) | 1,525 names, 681k cells | Mask = cover rule everywhere, with two exceptions below |
| Exception: names in the boombox box | 19 names | Whole by design (liftNames), while the rule would hide 31-149 cells. Includes GrimmAru over torch-4 (53 cells) |
| Exception: edge cells | 3 names, 26 cells (2, 2 and 22) | The mask samples on the name box's own 2 px grid, the map on the stage's even grid; a sunset flame can step a frame between the two |
| Old line (`round(y x 8)`) | 3 names, 320 cells | The old line would have hidden these differently. The emote-priority part of `wz8` and `zy` at the beach made the difference |

**Band chatters** (a drawn piece overlapping the name or emote box, its floor line 0-40 px behind the chatter's line):
- 438 band names in 3D. A band name was hidden only where the same rule hides the cells.
- Names hidden while the emote stays whole also happen on the normal page, at about the same rate (`n.js`: 429 band
  names over 41 probes). A low piece in front of the name and not of the emote does this.

Captures:
- `compare/band-pair-1.png`: 3D bruhm stands just in front of lantern-06 (floor line 902, his line 7382 / 8 = 922). The
  page's AyaYahweh stands in front of lantern-07. Name and emote are whole on both pages.
- `compare/band-3d-purpderp.png`: 3D PurpDerp just in front of the DJ stage step (dj-stage-05, line 538). Its floor copy
  shows again (see "Also fixed").
- Full frames: `runA/{3d,normal}/02-band-a`, `11-band-d` and `runE/*/51-band-*`.

**Boombox and torch-4:**
- `compare/boombox-grimmaru-3d.png` (`runA/3d/08-wader.png`): GrimmAru's name lies over the torch-4 flame and post (stage
  1314, 2291). It stays whole. The cover rule would have hidden 53 of its cells.
- `compare/boombox-d.png` (`runD/{3d,normal}/42-boombox-e`): the same boombox mark (1197, 2259) on both pages.
  SupposedlyFun in 3D and TheOrange56 on the page, both whole beside torch-4. The page raises the name (z 970000).
- No normal-page capture caught a name actually over torch-4's pixels. The page's own rule (beach.js `liftNames`, same box)
  makes that case whole by construction.

### 2. Supporter's glow under water: done

`3d-crowd.js` `glowMaterial` gets a `clubCut` like the cutout's. Each frame it is set to the cutout's waterline in the
glow's own picture:
- the value is `0.06 + cut / 1.12`;
- the glow turns about the same point as the cutout (centre 0.06, 1.12 x tall), so the line is exact;
- it applies only when the cutout is cut: at the page camera, or over the ending's video;
- free fly keeps the sea's depth.

The held drink sits inside the clipped emote on the page (`.held` in `.bsc`), so it gets the same cut:
`(cut - 0.14) x emH / 38`. Since M47c its lower part showed under water too.

Checks:
- `gl.js` drew each wader's glow alone, with the cut and without (run D, `wear=glow` variant). For 11 of 12 waders the cut
  removed 7.7k-13.6k px each (85k in all) of glow under the water. The twelfth (Infinity) drew no pixels either way.
- `p3.js`: on 13 of 13 probes every wader's glow cut equals the formula.
- Captures: `compare/m-21.png`, `m-22.png`, `m-23.png` show `runB` 3D | 3D `occl=depth` (the sea's depth, as before M47c) |
  normal page. Nothing glows under the waterline, and the line matches the sea-depth variant and the page.

### 3. Duel and ripple rings covered by the page's pieces: done

The full-resolution rings now follow the cover map at the page camera, like the cutouts.

`3d-test.js` `HD_GLSL` `hdHidden()`, when M47c's switch is on (`hdDec > 0`):
- a ring fragment is dropped where the cover map has a drawn piece whose line is above the ring's own (`hdWz`);
- only the people layer's depth still hides it. That keeps the wader's or duelist's cutout over the ring's back half, and
  a chatter in front;
- the room's own depth no longer hides it: props and the sea surface are behind the people layer, as on the page.

With `occl=depth` and in free fly the code path is M47's.

Each ring brings its line:
- the ripple: the wader's `wz8`; over the ending's video, never covered;
- the duel ring: the duelist's `wz8`. Each duelist now has its own ring material (`duelMatOf`), disposed with the ring.

`HDU` gets `hdCover` (the cover map) and `hdVR`.

The first version of `hdHidden` returned from inside a branch, which made Edge's shader compiler warn ("potentially
uninitialized variable"). It was rewritten with one result variable. Runs C-F had no warnings.

Checks (`p3.js`): each visible ring was drawn alone four ways:
- A: now;
- B: line +inf;
- C: M47c's room depth;
- D: line 0, so every drawn piece covers.

The rule says A = B minus the pixels whose cover cell is above the line.

| Check | Rings | Result |
|---|---|---|
| Rings in natural play | 267 ring draws, 1.43 M px | **0 mismatches**. No piece lay under a ring in real play (waders in the sea, duel on open sand) |
| One ring moved under 114 drawn pieces in view (tower cabin, rail, stairs, volleyball net, torches), at 1 px behind each piece's line | | **0 mismatches**, 340k px covered exactly where the rule says |
| The same, at 1 px in front of each piece's line | | 0 covered, except where a higher piece overlaps (tower rail under the stairs, as expected) |
| Change from M47c at the page camera | 149k px | Ripple pixels that the sea surface's own depth hid (5-10% of each ripple), now drawn whole as on the page; 7 px on one duel ring |
| Free fly | 16 ripples | Now = M47c's room depth, 0 px changed |

Captures:
- `runA/{3d,normal}/07-beach-duel` (+4 frames): the YEE / PEPE rings with the cutout over the back half.
- `runA/*/08-wader`, `runC/*/32-wader`: ripples at the waterline.
- `runA/3d/09-free-fly`.

### Also fixed: chatters' floor copies were gone at the page camera since M47c

M47c gave the floor copy (F1, the chatter's image on the wet floor) the line -1e9. It meant "any drawn piece covers it".
But the cover map is cleared to 0 where no piece is drawn, and -1e9 < 0 - 0.5, so every floor copy was dropped
everywhere at the page camera. `fc.js` (run C, before the fix) drew 0 px from 7-40 copies, against 10-12k px with the
switch off.

The line is now 0: below every chatter's and piece's line, so exactly the drawn pieces cover it. Run D after the fix:
- 29.5k px drawn now, the same as line 0;
- 33.7k px with no cover;
- the difference is where pieces are drawn, as on the page.

`compare/floor-copy.png` shows run A 3D (before) | run D 3D (after) | normal page.

### Not broken

- Confetti: `runF/{3d,normal}/61-confetti`, `compare/confetti.png` (the panel's 10 gifted subs test).
- The layer order is unchanged. M47b's emote fix and M47c's cover map are untouched (`3d-occl.js`, `3d-pieces.js`
  unchanged).
- No page errors in any run. The only warnings were the shader warning in run A, fixed as described in 3.

### Files

| File | Bytes | Was | What |
|---|---:|---:|---|
| club/3d-test.js | 143,795 | 142,558 | `HD_GLSL` cover-map test (`hdCover`, `hdVR`, per-ring `hdWz`), `HDU.hdCover` set from `occl.rt`; `club3d.hdScene/HDU` (debug) |
| club/3d-crowd.js | 149,399 | 146,968 | glow and drink waterline cut; duel ring material per duelist with `hdWz`; floor copy line 0 |
| club/3d-beach.js | 127,452 | 127,265 | ripple's `hdWz` (the wader's line) |
| club/3d-test.html | 22,412 | 22,073 | M47d documented |

Backups: `logs/{3d-test.js,3d-crowd.js,3d-beach.js,3d-occl.js,3d-pieces.js,3d-test.html,NOTES-M47.md}.bak-before-m47d`.
LF line endings, and `node --check` passes on every `club/3d-*.js`.

### Still different, and why

- **The glow's soft edge at the waterline.** The page's glow is a drop-shadow of the clipped emote, so its blur reaches a
  few px under the line. The 3D glow is a bigger copy of the emote, cut hard at the line, as the sea's depth did before
  M47c.
- **The gold WEOW's aura and the `wear=hat` hat.** On the page they are in the clipped `.bsc` too. After M47d Claude cut
  the aura at a wader's waterline as well (3d-crowd.js aura `clubCut`, measured from the feet; exact when the pose has no
  bob, which waders don't). The hat sits at the head top and a wade cuts at most ~45%, so it never reaches the line.
- **Which chatters stand where.** Each page places its own chatters, so the captures show the same rules and places, not
  the same people.

### Cleanup

- Claude's 18778 server was used throughout and left running. Every trip ended with the panel's `club`; the server's
  scene is `club` (rev 77). No setting was changed.
- Headless Edge ran only through `work/drive.mjs` with `tools/edgeguard.mjs`. Afterwards there was no msedge.exe and no
  node process of mine.
- Real chat only. The panel's tests used were the fight event and 10 gifted subs.
- No commit, push or deploy. The changed files above go to git and both hosted clubs with the next ship.
- The `WORKING-ON.md` line was written by the orchestrator and is left for it.
