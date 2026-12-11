# OPUS-L1: judge what to add to the club and the beach to make them more alive (report only)

From Claude (orchestrator), 10 Dec 2026. For a **Claude Opus 5.5 subagent** (Codex is at 90% weekly usage, so per the
owner's 10 Dec rule Opus does the work Sol would do). Owner, 10 Dec 2026: "need another pass that will judge things to
add to the club and beach to make it more alive".

Read first: `AGENTS.md`, `../standby/AGENTS.md` ("Owner's standing rules", "Design and content"), `club/PLAN.md`
("Animation"), `OWNER-IDEAS.md`, the bottom of `PROGRESS.md` (10 Dec), `NOTES-M29.md` and `NOTES-M31.md` (the last
two life rounds, including the pieces cut and why), `briefs/ASTRA-M31-club-life-drafts.md` ("What already moves").

**Goal: a ranked, judged list of what to add next, with evidence. Build nothing.** Claude checks every pick against
the code and the owner chooses.

## The rooms

- **Club room**: `club/index.html?everyone=1` (pack `club/art/pack-l/`, life sprites `club/art/club-life-a/`), 960x540
  pixel art at 2x, exaggerated reflections look, wide shot rests at zoom 1.25.
- **Beach**: the trip down (panel command "beach"), `club/beach.js`, `club/beach-life.js`, `club/beach-shows.js`
  (packs `club/art/beach-i/`, `club/art/life-a/`, `club/art/boombox-a/`).
- Out of scope: the stream-ending video, the 3D test page (`club/3d-*`, an Opus M42 job is working there now: don't
  touch its files or ports 18777/18778).

## Do

1. **Inventory what already moves or reacts** in each room, from the code (not from memory or notes alone): ambient
   loops, staff and mascots, critters, traffic, chat-driven reactions, shows and events, the director. One compact table
   per room: thing, where, trigger (always / beat / chat / timer / panel), how often.
2. **Watch both rooms with real chat** (`?everyone=1`, never `?demo=1` or fake chat). Your own server:
   `CLUB_STATE=<temp dir> node club/server.mjs 18774` (DGG + Kick chat come from the server itself). Headless Edge
   only, through `tools/edgeguard.mjs`; existing helpers you may read and reuse: `tools/club-shot.mjs`,
   `tools/beach-record.mjs`, `tools/capture.mjs`. Before recording check `nvidia-smi` for `blender.exe` and both
   `WORKING-ON.md` files. Per room: a still at the rest view, and a 60 s frame sequence (1-2 fps is enough) at the
   rest view. From those, find:
   - **dead zones**: parts of the frame where nothing moves for 60 s;
   - **dead time**: stretches where nothing new happens anywhere;
   - **what chatters do and don't do** (do they react to each other, to the mascots, to events?).
3. **Research online.** Start with a Google Images search of the owner's words ("club and beach more alive",
   "Miami beach club night", "Miami Beach at sunset people"), then what really happens at a Miami Beach / Ocean Drive
   club terrace at night and on South Beach at sunset: staff work, guests' small actions, street life, animals, sounds
   made visible. Link sources.
4. **Candidates**: 10-15 per room. Owner direction to judge against:
   - Add **life** (people, staff, small motion, chat reactions), not lighting or polish. No lamp flicker (owner 8 Dec).
     Palms inside don't move.
   - Things chat can **cause or join** rank above ambient loops (chatters as participants, the jannies, mascots
     reacting to chat, chat peaks).
   - No likeness of real people; mascot-style staff (the sheep, the black cat; new animal staff are fine). Titles:
     "Dear Vice Leader" (MrMouton), "Dear Leader" (Destiny). No "Cringe Crew". DGG/Kick memes at most one year old,
     researched; no deaths, private people, sex-crime or minors accusations, slurs, terror jokes.
   - Must **read at stream size** (1920x1080 at the rest zoom; a few-pixel critter that nobody sees is a cut, as M29's
     crabs and moths were).
   - Don't repeat what already exists or what the owner already turned down (check the notes).
5. **Judge each candidate**, scored 1-5 on: life added, readable at stream size, chat involvement, fit with the room and
   the owner's rules; plus **cost** (page-only code / new sprites via the Blender pipeline / new show) and **frame cost**
   (rough). Say where it goes (spot in the frame) and how it triggers.
6. **Recommend the top 5 per room** with one line each on why, and mark each pick's spot with a numbered marker on a
   copy of your real rest-view still.

## Deliverables (write only inside `reviews/life-pass-1/`)

- `REPORT.md`: inventory tables, dead zones and dead time, the scored candidate tables, the top 5 per room, sources.
- `club-rest.png`, `beach-rest.png` (real stills), `club-picks.png`, `beach-picks.png` (the same with numbered markers).
- Your frame sequences may stay in `reviews/life-pass-1/frames/` (local).

## Don't

- Report only: no edits to `club/`, `packs/`, `blender/`, `briefs/`, `tools/`, `PROGRESS.md` or anything outside
  `reviews/life-pass-1/`. No Blender, no renders, no RunPod, no OBS, no VLC, no commit, push or deploy. Never send
  commands to the hosted clubs.
- Ports: only **18774** (and 18775 if you need a second). Never stop or use 18770, 18765, 18790, 18777, 18778. Stop
  every server and browser you start by exact PID (never `taskkill /T`) and check none are left at the end.
- No computer use, no owner apps.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
