# L1 · Crowd reactions in the 3D club

12 Dec 2026 · `astra-l1` · base `a44a642` · for Claude's integration review

All four use the guests already in the scene. The page marks real incoming DGG and Kick speakers at
`club/3d-crowd.js:1733`. The selection excludes panel-only arrivals, bots identified by the feeds, performers,
moderators and people on their way out. Each reaction contributes a temporary pose after movement and before
drawing (`club/3d-crowd.js:2348,2120–2132`). The scene keeps the original walk, depth, cutout size, reflection
and animation clocks. Turn off individual reactions with `?toast=0`, `?djfollow=0`, `?balldodge=0` or
`?crosswave=0`. The existing `?life=0` switch disables all four and the room life it already controlled.

## Bar toast

- `club/3d-crowd-life.js:17–63` recognizes an explicit @name or the club's existing name-call match
  (`club/3d-shows2.js:69,963`). A duplicate name prefers the sender's chat. The feeds expose message text
  without a reply parent, so an unaddressed reply alone cannot trigger a toast.
- A mention can wait up to 30 seconds for the normal name-call walk. Both must settle with visible drinks,
  within 155 horizontal and 48 vertical stage pixels and with room for their glasses. They turn in, lift, hold
  for about a beat and lower over 1.5 seconds total. The attachment moves toward the gap with a capped reach
  and lift on its own depth line (`club/3d-crowd.js:2217–2221`). Leaving, walking or switching off drinks
  cancels the gesture. The pair cools down for 90 seconds in either direction.
- Standing holders only. Adjacent stools are roughly 23–27 pixels apart and the counter glasses are offset
  toward the next seat. That leaves too little clearance for two faces and a lift, so seated drinks stay put.

## Follow the DJ

- Live combos use both chat paths at `club/3d-crowd.js:1647–1667,1713`. A four-beat hype cycle starts on the
  next 16-beat boundary after the cheer clears (`club/3d-life.js:201–207`). It can start even when the sheep
  was already in hype.
- `club/3d-crowd-life.js:65–101` picks the closest four idle guests on the dance floor once. At least two are
  needed. The first pair leans one beat after the sheep and the next pair answers a beat later. Their usual
  moves keep running underneath. Shows, shared cheers and trips take priority. There is a 45-second cooldown.

## Watch out for the ball

- The usual activity list has no open-sand spectator by the far stripe. With court positions 1 and 3 reserved,
  arriving guests can take existing overflow spots 18 and 16 through the normal reservation system
  (`club/3d-beach.js:598–606`). These spots retain their keys for the ending.
- `club/3d-beach.js:1291` passes the live volleyball position and flight to `club/3d-crowd-life.js:103–133`.
  Only descending shots of at least 235 stage pixels at a height of 90 or less qualify. The nearest eligible
  spectator within 66 projected pixels leans away at contact, then turns back toward the return. One per shot,
  at least 9.5 seconds apart. Only settled open-sand guests beyond the far stripe and clear of the net qualify.
  Court players, other activities, shows, waders, towel guests, paddlers and jannies are excluded.

## Friends at the crossing

- `club/3d-crowd-life.js:135–163` watches the existing R3 return. A guest has to be seen on the road and then
  on the sidewalk beyond the curb turn. The first visible arrival looks back, hops and waves. A later arrival
  answers at least 1.25 seconds later. Each hand uses the show's existing float (`club/3d-crowd.js:650–659`)
  and is removed when its guest, the sidewalk or the camera leaves. No trip timing, camera or route writes.

## Real-chat checks

The local server on 18785 used isolated state under `qa-out/state`. The main checkout's Q1 driver ran
guarded headless Edge against `/?everyone=1` for 600.02 seconds, 17:54:55–18:04:55 local time.
All four were on. The only commands in this run were beach at 271 seconds and club at 511 seconds.
The 41 samples in `qa-out/soak/samples.jsonl` peaked at 87 DGG guests. Kick subscribed but no Kick guest
appeared in these samples. Live Kick reactions remain unverified. `qa-out/soak/errors.json` is empty (`[]`).

| Reaction | Natural starts in 10 minutes | Room video | Zoom video |
|---|---:|---|---|
| Toast | 0 | toast-room.mp4 | toast-zoom.mp4 |
| DJ | 0 | djfollow-room.mp4 | djfollow-zoom.mp4 |
| Volleyball | 14 | balldodge-room.mp4 | balldodge-zoom.mp4 |
| Crossing | 1 wave and 1 answer | crosswave-room.mp4 | crosswave-zoom.mp4 |

The eight clips are directly in `qa-out/`. The stills in `qa-out/l1-sheet.png` follow the same order,
left to right, then top to bottom. Evidence contains public chat and stays local.

- Separate captures used `rec.start` and `rec.stop` in real time. For the club examples the driver placed
  existing guests with the page's cast and release helpers. The `l1test=1` hooks at
  `club/3d-crowd-life.js:171–173` requested a toast between actual holders and armed the next DJ phrase.
  No chat was injected. Natural mention-to-toast and combo-to-cue frequency remain open. No club sample
  had two guests on the floor. The room clip shows two pairs answering in succession.
- The reverse-order toast request kept the count at two. A third pairing began and switching drinks off
  left zero held glasses and zero toast poses (`qa-out/take2/clips.jsonl`). For the beach clips the live
  rally and actual returns triggered both actions. The driver held the crossing close-up at 2.5× because
  the traveling camera normally owns the return. In the wide clip a bubble obscures the first hand.
  The second wave is visible. A retake ended before the gesture and is excluded.
- The master-off and four-switches-off page loads were smoke checks (`qa-out/dj/dj.jsonl`). Both had
  real arrivals, disabled dodge and zero starts. All four driver error logs were empty. Each of the five
  edited modules passed `node --check`. All selected MP4s decoded at 1920×1080 and ran 5.87–11.23 seconds.
  Capture cadence varied from 10.6 to 24.2 unique frames/s in the selected clips. Some motion looks choppy,
  especially in the DJ close-up. No consistent action-specific hitch stood out. No performance or OBS pass.
- The server and guarded browsers were stopped and checked. No deployment, push or merge from this worktree.
