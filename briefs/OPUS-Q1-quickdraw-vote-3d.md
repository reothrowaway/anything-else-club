# OPUS-Q1: Quickdraw becomes a chat vote, in the live 3D club (11 Dec 2026)

Builder: Claude Opus 5.5. Codex weekly usage is at 90%, so per AGENTS.md Opus does this work. Claude (main session)
orchestrates, and a separate read-only Opus agent reviews the result. Read `AGENTS.md`, `../standby/AGENTS.md` (owner
rules) and the newest entries of `PROGRESS.md` first.

## What the owner asked (11 Dec 2026)

- "both pardner and yeehaw emotes are of each other gunslinging or in the christmas version throwing snowballs ... when
  the event triggers, whatever gets typed most in chat, either yeehaw or pardner, wins ... a short time ... a bar at the
  top telling you who is currently winning, and after that, we play an animation depending on who won"
- Counting: "once per emote typed, so if a person types it 10 times, it counts 10 times, if another once, it counts only
  once." This is decided; do not add a cap.
- "more dramatic: all other emotes should move out of the way so only the two emotes are visible, the lights should dim,
  spotlights should come up ... the scoreboard needs to carry the neon purple style of the rest of the club, and WHEN an
  emote wins, we should have like a crazy 3D camera animation akin to the ending one"
- Then: build it in the **live 3D club** (three.js, `club/3d-test.html`), with the winner's camera move played live in
  the 3D scene instead of a rendered video. Stay on three.js. "you can start working on it."
- Testing: real chat fills the room as always. A **test-only switch adds votes**, labeled on screen as TEST VOTES and off
  by default and on stream (owner's choice, 11 Dec 2026). Never `?demo=1` and never fake chatters.

The approved storyboard is `drafts/qd/storyboard-v4.png` (source `drafts/qd/storyboard-v4.html`, whose `.board` CSS is
the scoreboard design). The two reviews that shaped it are summarised in `PROGRESS.md` (11 Dec, 18:10 and 18:40).
Draft stills of the camera beats, from the club's Blender scene, are in `drafts/qd/3d/m1-crash.png` to
`m5-disco.png`; `drafts/qd/3d/keys2.py` holds their camera positions in Blender coordinates
(glTF = Blender (x, z, -y)). In Blender coordinates the duel marks are about P (3.03, -6.08, 0.04) and
Y (8.82, -6.08, 0.04), and the mirror ball is at (-2.26, -2.13, 3.92).

## Where the code is

- `club/3d-test.html` loads `club/3d-test.js`, the renderer, page camera, free-fly camera, lights, look and occlusion.
- `club/3d-crowd.js` holds the crowd, chat (`onChat`, `onModMessage`), director and shows. Today's 3D Quickdraw is at
  `quickdraw: {` (about line 1230): two walkers in PARDNER and YEEHAW costumes, HIGH NOON, a tumbleweed, DRAW!, a coin
  flip, BANG and the loser spins down.
- The 2D club (`club/index.html`, `beach.js`) is **not** part of this job; leave its Quickdraw as it is.
- The panel already sends `runEvent quickdraw`; no server change is needed.

## Work on copies (other sessions edit the 3D page too)

- Add a line to `WORKING-ON.md` before you start and remove it when you finish.
- Make QA copies: `club/3d-test-q1.html` loads `club/3d-test-q1.js`, which imports `./3d-crowd-q1.js`. Put the new
  event in a new module, `club/3d-quickdraw.js`, so the hooks in the copies stay small.
- Promotion into the real 3D files happens later, by Claude, with a 3-way merge. Note the base commit you copied from.
- Never edit `club/index.html`, `club/beach.js`, `club/server.mjs`, `club/control.html`, `shared/*` or anything outside
  `mrmouton/`.
- No commits, no deploys.

## The event (storyboard v4), 3D club room

1. **Start.** Same as today: it runs automatically when a PARDNER wearer and a YEEHAW wearer are both in the room, or
   from the panel's Run, which fills missing roles with distinct active chatters in a temporary costume. The camera takes
   the show; a director camera key stops it, as for the other shows.
2. **Clear the floor (0-3 s).**
   - Every other chatter hurries off the floor to the dark edges of the room, on spread-out paths so nobody jams.
   - Jannies keep mopping at the edges.
   - Newcomers wait outside or at the door until the event ends.
   - During the event, messages that only vote (PARDNER/YEEHAW and nothing else) show no speech bubble; other messages
     still do.
3. **Lights down, spotlights up (3-5 s).**
   - Fade the room's lights, emission, neon and bloom down to a dark room (the page's light and glow levels, and the
     look's grade). Restore them exactly at the end.
   - Two hard spotlights slam on from above the two marks. Use real three.js SpotLights, plus visible beam cones
     (additive cone meshes) and bright pools on the floor.
   - The cowboys walk to **fixed marks** on either side of the medallion and stand at 1.5x their normal size, with name
     plates (PARDNER and YEEHAW, in the board's colours) under them.
4. **The neon scoreboard.**
   - Screen-fixed at the top, the same size whatever the camera does. It doubles the storyboard's `.board` design
     (which is drawn at half stream size).
   - Pink neon tube frame, cyan side fins, a script title ("Showdown!", "Last chance!", "Counting the last votes…",
     "Chat picked YEEHAW" or "Coin flip").
   - PARDNER is the cyan tube and YEEHAW the pink one, with a white-hot spark where they meet.
   - Counts and percentages are outlined so they read on the bright fill. Show a voters line and a gold neon timer chip.
   - It buzzes and flickers on like a real sign.
5. **The vote.**
   - The window is 30 s from when the board comes on. Every PARDNER/YEEHAW occurrence counts: DGG emote tokens or names;
     on Kick, the plain word in any case and Kick emote tokens with that name.
   - Each message counts once, deduplicated by a key built from source, nick, text and timestamp, so a relay reconnect
     or backfill never counts it twice.
   - The panel's "make someone talk" text (`panelAdd`) does not count. Leave out bots if the page already knows them.
   - Votes float up from the bottom of the screen into the board, at most about one icon per voter per second.
   - The leader's spotlight burns brighter. The leader twirls his gun (a pose) and the one behind sweats; they swap if
     the lead flips.
6. **HIGH NOON (last 5 s of the window).** The camera pushes in close, the spots tighten, a tumbleweed rolls between
   them, and the board shakes through a big 5-4-3-2-1.
7. **Locked (5 s grace).** The board says LOCKED and "Counting the last votes…" but keeps counting, because of the
   stream delay. A tie or zero votes is a COIN FLIP, and the board says so.
8. **The winner move, live in 3D** (this replaces the storyboard's video).
   - **Hand-off:** a perspective camera takes over from the orthographic page camera without a visible jump. For
     example, start far away with a narrow field of view that matches the page framing, then dolly-zoom; a short white
     flash covers what is left of the mismatch.
   - **Beats, relative to the duel centre and the winner's side** (so one move serves both winners, mirrored):
     - Crash-zoom dive toward the medallion (shared opening; it plays during the grace).
     - Floor level over the loser's shoulder at the winner: "DRAW!".
     - BANG: a low hero angle on the winner, a Dutch tilt and a hard shake, with a muzzle flash and smoke at the gun.
     - A speed-ramped orbit of about 270 degrees around the winner (fast, bullet-time, fast) while the loser spins down
       and lies flat on the floor in perspective. The loser becomes a floor-aligned plane, not a camera-facing sprite.
     - A rise past the mirror ball, back to **exactly** the page camera, while the lights come back up. Then a neon
       "<WINNER> wins!" flash, and the crowd floods back onto the floor and cheers.
   - **Build the move fresh** as keyframes (position, target, fov, roll) with smooth interpolation. Check it **per
     frame** for speed and turn-rate jumps (owner rule: "camera moves are rebuilt, not patched", check every move per
     frame). Write a small check that reports the largest frame-to-frame jumps and include the numbers in the notes.
   - Make it "crazy", like the ending's flight: big sweeping moves, not four even beats.
9. **Holiday version (1 Dec - 6 Jan, by date; `?qdholiday=1` / `0` to force).** A slow-motion snowball volley instead of
   the bullet; the loser ends up buried in a snow pile with only the hat sticking out.
10. **Beach.** At the beach keep it simple: the vote and the board, then today's finish (BANG and the fall). No floor
    clearing, no dimming, no 3D move.
11. **Test votes (`?qdtest=1` only).** It adds a believable stream of votes to both sides during the window, and the board
    shows a clear "TEST VOTES" tag. Off by default, never on stream, and it never creates chatters or chat messages.

Keep: the pixel look and the resolution steps (Shift+P, `?px=`), the occlusion rules, jannies always present, the
director, other shows, the beach trip and the ending. After the event the room must be exactly as before: lights, looks,
crowd and camera.

## Checks (your own ports 18771-18777; never 18770, 18765, 18790 or 18778)

- Start a test server copy on a free port in that range (`CLUB_STATE=<dir> node club/server.mjs <port>`); stop it by its
  exact PID when you're done.
- Use headless Edge only through `tools/edgeguard.mjs`. `drafts/l5/drive.mjs` is a working driver (real chat,
  screenshots, recording) you can copy.
- Run the page with real chat (`?everyone=1`). Trigger the event from the panel path
  (`POST /ctl/cmd {cmd:'runEvent', event:'quickdraw'}`).
- Record **two full events at 1920x1080**:
  - one with `?qdtest=1` (a YEEHAW win, plus one PARDNER win if you can force it with the test votes);
  - one with real chat only, which will most likely end on a coin flip.
  - Plus one holiday run.
- Make 960x540 phone copies of the videos and a contact sheet of each.
- Every run must show no page errors. Check that the room after the event matches the room before it: lights, look,
  crowd back on the floor, page camera.
- **Performance:** frame times during the move at px 2 and px 1 with real chat. Do one leg with a 30 fps cap and one
  uncapped. Report all of them. Check `WORKING-ON.md` and `nvidia-smi` for other GPU jobs first.

## Deliverables

- The working QA copies plus `club/3d-quickdraw.js`.
- `NOTES-Q1.md`: what was built, the hooks, the base commit, check results, camera check numbers, perf, and what is still
  open.
- Videos and sheets in `drafts/q1/`.
- A `PROGRESS.md` entry: your lines only, newest at the bottom, dated.

Write only inside `mrmouton/`. End with one line: `STATUS: DONE`, or `STATUS: BLOCKED <why>`.
