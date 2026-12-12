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

## Round 2 · Natural toast and DJ cues

12 Dec 2026 · `astra-l1` · Round 1 above describes `874b9e0`. These changes keep the same poses and switches.

- **Bar toast** (`club/3d-crowd-life.js:17–65`). The 30-second mention window still covers the name-call walk.
  Any real line from either settled holder can also start a toast with the closest eligible neighbor. Both
  have to be standing with visible drinks, off the dance floor, within 155 × 48 stage pixels and with a clear
  gap between them. The next frame rechecks the pair. A casual request expires after half a second and
  cannot shorten a pending mention. Both paths share a 90-second limit per unordered pair and a 25-second
  limit across the room. The chat hook excludes panel additions and flagged bots (`club/3d-crowd.js:1733`).
- **Follow the DJ** (`club/3d-crowd-life.js:79–119,186`). A combo can still cue the DJ after the shared cheer.
  At startup and after each successful cue, the DJ draws a new wait of 60–120 seconds. Once due, the DJ tries
  the next 16-beat boundary and retries each phrase until at least two idle real guests are on the floor. A show,
  a cheer, a beach trip or an empty floor can extend the wait. The DJ leads up to four guests.

### Why the floor can stay empty

The owner reserved the floor for dancing emotes on 6 Dec (`PROGRESS.md:127–128`). I found no clear
routing bug and left the rule alone. The following references are in `club/3d-crowd.js`.

- `1717–1733` lets everyone enter with `?everyone=1`. The round 1 peak of 87 counted guests including
  departures. That run only checked positions every 15 seconds and did not log emote choices.
- `450–452` selects the first eligible emote or image, then falls back to the current, remembered, VIP or
  pool emote. `358–359` tests the selected name for dance, Pls, JAM and related patterns. None of the 25
  preferred pool names match (`48–50,2471–2472`). A normal text line rarely creates a new dancer.
- `366–369,382–386` send dancers to the floor and explicitly reject floor targets for others. A change
  in dancer status normally retargets a guest unless a group or script has control (`471–478`). Guests
  have to arrive and pause (`2343–2344`) before they can answer the DJ.

### Ten-minute real-chat soak

The fresh run lasted 600.01 seconds on port 18785 with `?everyone=1&director=0` and all four reactions on.
The driver requested the beach at 375 seconds and the club at 520 seconds. No forced cues, injected messages,
guest placement or test hooks. The interrupted run and separate recordings contribute nothing to these totals.

| Reaction | Natural starts | Timing in seconds from start |
|---|---:|---|
| Bar toast | 6 | 258.3, 298.5, 324.1, 357.2, 563.5, 597.2 |
| Follow the DJ | 4 | 138.3, 211.5, 292.9, 561.3 |
| Volleyball dodge | 9 | 419.8–515.2 |
| Crossing wave | 1 + 1 answer | 539.6 and 541.4 |

- These are starts. The first toast ended early when a guest moved. The shortest gap between toasts was
  25.56 seconds. The first DJ cue came 25.39 seconds after the last combo, well beyond its cheer and
  next-phrase window. The other starts are counted together regardless of trigger.
- Across the club portions, 37 of 199 distinct active guests wore a matching emote at some point and 31
  of those were observed settled on the floor. The floor peaked at 17 guests, with a peak of 13 apparently
  idle. The observer checked positions, pauses and visible activity. The reaction also checks real speaker
  status, texture readiness and other restrictions (`club/3d-crowd-life.js:9–12`).
- The 120 five-second samples peaked at 80 active DGG guests, excluding departures. Kick subscribed but
  no Kick guest appeared in the samples. Live Kick reactions remain unverified.
- `qa-out/round2/full/evidence.json` holds the event times and census. `samples.jsonl` in the same folder
  includes recording details. The guarded driver reported zero page errors or warnings (`errors.json` is `[]`).

### Real-time room videos

Both selections come from the uninterrupted run in `qa-out/round2/full/`. The driver used `rec.start()`
and `rec.stop(name)` on natural starts. Both MP4s decoded at 1920×1080 with real frame timing.

- **Toast** · `toast-room-2.mp4` · 6.03 seconds, 11 captured frames/s. Look just below the bar between
  the two stair lights in the first second. Passing guests partly obscure the pair. The later wide take
  `../clear/toast-room-1.mp4` shows another lift there amid confetti, cut short at 1.04 seconds. In that
  separate run with `bubbles=2`, a holder sent a line without an @ just 1 ms before the start
  (`../clear/captures.jsonl`). A longer gesture in the next take was near the bottom edge at 1.6× zoom.
- **DJ** · `djfollow-room-1.mp4` · 6.23 seconds, 17 captured frames/s. Watch the sheep and the two
  successive leans on the left in the opening two seconds. This was the first, timer-driven cue.

The toast footage looks choppier. No consistent reaction-specific hitch stood out. No performance or OBS
pass. `node --check club/3d-crowd-life.js` and `git diff --check` passed. The server and guarded Edge
processes were stopped by PID and checked. All footage and logs stay local.

## Review fixes (Claude, 12 Dec 2026)

Independent Opus review: PASS WITH NITS. Claude fixed five nits: no toasts while a show runs (`request`, `glasses` check `busy()`);
the facing flip only applies while a pose is more than 15% in, and a walking waver keeps facing where it walks; a guest who reaches the
sidewalk within 1.25 s of the first wave stays in line and can still answer; a one-frame gap in the rally no longer drops a running
flinch; bot lines no longer count toward combos. Left as is: the dodge's overflow spots 18/16 are preferred while `balldodge` is on and
the far-stripe test is tied to beach-j (no dodge on the beach-i rollback).
