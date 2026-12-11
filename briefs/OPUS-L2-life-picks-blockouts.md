# OPUS-L2: labeled blockouts for the owner's four life picks

From Claude (orchestrator), 10 Dec 2026. For a **Claude Opus 5.5 subagent** (Codex at 90% weekly usage: per the
owner's 10 Dec rule Opus does the work Sol would do). Read first: `AGENTS.md`, `../standby/AGENTS.md` (art workflow,
"Design and content"), `club/PLAN.md`, the bottom of `PROGRESS.md`, `reviews/life-pass-1/GEMINI-REPLY.md` (where the
ideas came from, with Claude's code check).

## Why

Owner, 10 Dec 2026, after a life-judging pass, picked four additions:

- **Club**: (C1) "a conga line across the open medallion floor"; (C2) "a janny spill, slip and mop gag on chat spikes".
- **Beach**: (B1) "a party yacht passing" on the **beach's ocean** (owner: "Beach ocean", not the club's bay);
  (B2) "a coconut cart vendor".

New things in a room start as a quick labeled **blockout** (plain boxes, lines, arrows, text labels) that the owner
approves before any styled draft. This job is that blockout. No styled art.

## Do

1. **Research online first.** Start with a Google Images search of the owner's exact words ("conga line", "janny
   spill slip mop" / "wet floor sign mop slip cartoon", "party yacht passing", "coconut cart vendor"), then the real
   setting: party boats and yachts seen from South Beach at sunset (size, distance offshore, music deck, lights),
   South Beach coconut ("coco frío") vendors and their carts, how a real conga line moves (hands on shoulders, step
   and kick on the beat), a slip on a wet floor and how staff deal with it (cone / wet-floor sign, mop). Link the
   sources in `NOTES-L2.md`.
2. **Learn the rooms from the code and art data** (read only): stage sizes of chatters and mascots, the club's walk
   grid and spots (`club/index.html`, `club/art/pack-m/manifest.json`), the beach's spots, sand and water areas, the
   paddleboarder and pelican sprites for scale (`club/beach.js`, `club/beach-life.js`, `club/art/beach-i/`,
   `club/art/life-a/`), the jannies, the dance floor and the director's dance zoom, the beach shows (bonfire party,
   limbo, boombox dancers) and the stream ending, so nothing you place collides with them.
3. **Two blockout images** (1920x1080), drawn over copies of the real rest-view stills
   `reviews/life-pass-1/gemini-club.png` and `reviews/life-pass-1/gemini-beach.png` (real chat; don't edit the
   originals): `drafts/l2/club-blockout.png` and `drafts/l2/beach-blockout.png`. Plain flat boxes at true stage size,
   lines and arrows for paths, short text labels (C1, C2, B1, B2 plus a word or two). Show:
   - C1: the conga route over the medallion floor (start, loop, end), the leader and 4-6 follower boxes at chatter size.
   - C2: where a spill can appear on the main walkway, a slipping walker, the janny's path in with a cone or wet-floor
     sign and the mop spot.
   - B1: the yacht's lane across the ocean (enter and exit points, direction), its box at true size against the
     paddleboarder and wading chatters, and its wake.
   - B2: the cart's route on the sand, its stop spot(s), the vendor and a short queue of chatters.
4. **`NOTES-L2.md`**, per piece: what it is, size in stage px (and at 960x540 native), path and spots (stage
   coordinates), how it triggers (**the club takes no chat commands**: use emotes, chat peaks, room state, timers or
   the panel; say which and with what numbers, e.g. what counts as a chat spike), how chatters take part, how it yields
   to what already runs (shows, follow, beach trip, dance zoom, the beach party and boombox, the ending), the sprite
   frames a later Blender build would need, and at most two open questions for the owner, each with options and the
   recommended one first. The conga leader and the vendor are new characters: propose 2-3 mascot-style options each
   (an animal; no likeness of real people; the sheep DJ and the cat bartender stay at their posts).

## Don't

- Write only `drafts/l2/` and `NOTES-L2.md`. No styled drafts, no Blender, no renders, no page or server changes,
  no edits to `club/`, `packs/`, `briefs/`, `tools/`, `reviews/`, `PROGRESS.md`, `WORKING-ON.md`.
- No servers, browsers or GPU needed: work from the stills, the code and the manifests. Another Opus job (the life
  pass, `reviews/life-pass-1/`, port 18774) and the M42 3D job (18777/18778) are running: don't touch their files or
  ports.
- No commit, push or deploy. No RunPod.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
