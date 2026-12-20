# ASTRA-V1A1: guests take the room's light outside party mode

Owner, 20 Dec 2026, picked **A1** from the V1 look report ("A1 lit guests"). Report: `qa/look-1/REPORT.md` in the
main checkout (`../../qa/look-1/`), labeled pictures `../../qa/look-1/labeled/a1.png` (the club today) and `dd-a1.png`
(DinkDonk's 3D world: one emote cooler on the sidewalk, brighter in the lobby). You wrote that report (same idea,
fresh session): read it and both pictures first.

GPT-6.3 Astra, high effort. Work in this worktree (`wt/v1a1`, branch `astra-v1a1`), write only inside it. Read
`AGENTS.md` here and `../../../standby/AGENTS.md` first. Commit on `astra-v1a1` when done; no push, no merge, no deploy.

## What to change

Today a guest's sprite in `club/3d-crowd.js` (`spriteMat`) only takes colour when party mode is on (`partyPower > 0`:
`partyWash`, `partyHit`). The rest of the time every guest looks pasted on, the same in the pink-lit dance floor
corner, by the cyan truss, at the warm bar and in the dark doorway.

Give every guest (DGG and Kick walkers, seated guests, dancers, the Yee wheelchair riders) a soft tint from the room's
own light where they stand, and fade it as they walk, the way DinkDonk's 3D world does
(`../../../standby/cinema-3d.html` `stepLight`, `../../../standby/shared/three-crowd.js` `actor`):
- The light comes from what the room already shows: the floor pools (`3d-test.js` `setupFloorPools`, `floorPools` /
  `floorPoolColors`), the dance floor tiles, the bar's warm lamps, the doorways' shade. A small lookup by floor position
  (a few zones or a tiny colour map, sampled a few times a second per guest, eased over ~0.5 s) is enough; no per-pixel
  lights, no new render passes.
- Subtle: a tint and a little lift or shade, strongest near the feet and fading up the body like the party uplight.
  Faces and emotes must stay readable and keep their own colours; dark pixels keep their detail.
- The guest's reflection gets the same tint (`reflMaterial` or wherever the mirrored copy is drawn).
- Party mode keeps priority: when `partyPower` rises the party wash takes over smoothly, no jump either way.
- Leave unchanged: Dear Leader's gold tint, jannies (cpMOP penguins) and the mascots (cat, sheep, bouncer, vendor),
  name boxes, speech bubbles, the beach and the Sunset ending (only the club room for now), the transition trip.
- A switch: `?guestlight=0` turns it off (old look exactly), and a People checkbox in the panel ("Guests take the
  room's light", default on), the same way `yeeTrueForm` was added (server setting, panel, page reads it live).

## Must stay the same

960x540-art pixel look and nearest-neighbor scaling, the exaggerated reflections, 30 fps cap, 1080p default, camera
framing, every other show and event. No per-frame allocations. No new draw calls per guest.

## Check (real chat only, never demo)

Run your own club server in the worktree: `CLUB_STATE=<a copy of club/data/state inside your qa folder>
node club/server.mjs 18780`, page `/?everyone=1`. Wait for real chat to fill the room (2 minutes).
- `node -c`/`node --check` every changed JS file. No page errors.
- Deliver in `qa/v1a1/` (inside this worktree; it is git-ignored): **before.png** (`?guestlight=0`) and
  **after.png** at the same moment and camera (director wide shot), plus **after-zoom.png** at a dance zoom, and
  **party.png** with party mode on (the switch to party wash must look smooth). Save numbered progress pictures as you go.
- Note the fps from `stats()` before and after (it should stay 30 capped); no long perf runs.
- Stop your server and Edge by exact PID; check nothing is left on 18780-18789.

Log what changed in `NOTES-V1A1.md` and a `PROGRESS.md` entry (newest at the bottom, date, Codex session id).
End with one line: `STATUS: done` (or `STATUS: blocked: <why>`).
