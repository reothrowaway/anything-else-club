# OPUS-L3: three chat reactions, page only, in QA copies

From Claude (orchestrator), 10 Dec 2026. For a **Claude Opus 5.5 subagent** (Codex at 90% weekly usage: per the
owner's 10 Dec rule Opus does the work Sol would do). Read first: `AGENTS.md`, `../standby/AGENTS.md` (hard rules,
"Working together", performance rules), the bottom of `PROGRESS.md`, `reviews/life-pass-1/REPORT.md` (why these three,
what already moves, what the watch found).

## Why

Owner, 10 Dec 2026, after the L1 life pass: "Yes, add them" to its three no-art picks. The pass found chatters never
react to one another (about 8% of DGG lines name another chatter present), nobody can call a janny, and the beach has
no crowd moment after the landing. All three are page code only: no new art.

## Build (in copies only)

Make `club/index-l3.html` (a copy of `club/index.html`, loading `/club/beach-l3.js` instead of `/club/beach.js`) and
`club/beach-l3.js` (a copy of `club/beach.js`); the `index-m37.html` / `beach-m37.js` pair shows the pattern. Each
feature has its own off switch in the URL.

1. **Named in chat walks over** (club and beach, `?namecall=0` off). When a message names a chatter who is in the room
   (their name as a whole word, with or without `@`, case-insensitive, DGG and Kick alike; not oneself; skip names
   under 3 letters and names that are common words), the speaker walks over to the named chatter and the two talk.
   - Club: a 2-person talk group anchored on the named chatter, reusing the group code (`joinGroup`, `stepGroups`,
     the way a lone talker goes to a janny); both face each other; it ends after 20-40 s or when one leaves.
   - Beach (no talk groups there): the speaker walks to a free point next to the named chatter on the sand or in the
     water, both face each other for 15-30 s, then the speaker goes back into the normal spot rotation.
   - Limits: a cooldown per pair (about 2 min) and a cap on how many run at once (say 4); skip chatters in a show, a
     follow, the ending's couple, the door queue, leaving, seated in a show seat; a named janny is fine (the speaker
     goes to the janny). Don't break seats, spots or the dance floor's claims.
2. **Janny on call** (club and beach, `?jancall=0` off). A message with "janny", "jannies", "mods" or the cpMOP emote
   (whole word) brings the nearest janny over to mop around the caller for 10-15 s; chatters near the caller salute
   (o7, as on duty arrival, `index.html` ~1087). Cooldown about 2 min per caller and about 20 s overall; a mod's own
   message doesn't call; jannies busy in a show stay there. On the beach the janny rakes instead of mopping if that's
   what it does there.
3. **Beach ball over the crowd** (beach, `?beachball=0` off). On a combo (the existing 4-same-emote-in-10-s detector,
   `index.html` ~2160) or a message burst while the room is at the beach, a second ball (the volleyball's sprite and
   shadow; the court's own ball keeps working) is batted head to head over the bonfire and boombox crowd (stage area
   about x 900-1450, y 330-550 at the rest view) for 15-25 s: each hit goes to a chatter in that crowd, who hops, as
   at the court. It ends with a long hit into the surf and is gone. Cooldown 2-4 min; not during a beach show, the
   trip down or up, or the ending.

Code style as in the file around it: comments say what and why, with the date and "owner" where it is the owner's
wish. Keep frame cost near zero: no per-frame scans of all messages, no new canvases per frame.

## Check

- Your own server: `CLUB_STATE=<temp dir under drafts/l3/> node club/server.mjs 18775`, page
  `/club/index-l3.html?everyone=1`. **Real chat only** (no `?demo=1`, no fake chatters or floods). Headless Edge only
  through `tools/edgeguard.mjs`. Check `nvidia-smi` for `blender.exe` and both `WORKING-ON.md` files before timing.
- Each feature must be seen working on real chatters. Mentions happen naturally in a busy chat. If a janny call or a
  combo doesn't come up in a reasonable time, you may trigger that one feature once through a page debug hook you add
  for it (on real chatters, e.g. `L3.callJanny(<a present chatter>)`), and say so in the notes.
- Save 2-3 stills per feature (or a short frame sequence) in `drafts/l3/`, the beach ones after a real trip down.
- No page errors or warnings with defaults and with each switch off.
- Frame cost: A/B `index-l3.html` vs `index.html`, headless, 30 fps, 60 fps and uncapped, settled club and settled
  beach; report p50/p95/p99 and frames over 50 ms. Mark any timing taken while another GPU job ran as not counting.
- Stop every server and browser you start by exact PID (never `taskkill /T`) and check none are left.

## Deliverables

`club/index-l3.html`, `club/beach-l3.js`, `NOTES-L3.md` (what changed where, each switch, what was seen, any trigger
you forced, the A/B numbers, what's open), `drafts/l3/` stills. Return a summary with the diff size per file.

## Don't

- Don't edit `club/index.html`, `club/beach.js`, `club/index-qa.html`, `club/server.mjs`, `club/deploy/`, `club/3d-*`,
  `club/control.html` or anything else in `club/` besides the two new copies. No promotion, commit, push or deploy:
  Claude checks and asks the owner.
- Ports: only 18775 (18774 if you need a second). Never use or stop 18770, 18765, 18790, 18777, 18778.
- Another Opus job is drawing blockouts in `drafts/l2/` and `NOTES-L2.md`; the M42 job works on `club/3d-*`. Don't
  touch their files.
- No Blender, RunPod, OBS, VLC or computer use.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
