# ASTRA-M36: a boombox on the beach where the dancers dance (blockout + drafts)

For **GPT-6.2 Astra, high effort, normal speed**. New Codex session. Write only inside `mrmouton/` (`drafts/m36/` and
`NOTES-M36.md`). Read `../standby/AGENTS.md`, `AGENTS.md`, the latest `PROGRESS.md` entries, `NOTES-M34.md` (your beach
shows: the spots, `showCenter`, paths) and `club/beach.js` (beach spots, `P.s` areas, walk lanes) first. Your M35 armband
job may still run in `club/armband.js`, `club/art/armband-a/`, `club/index-m35.html`: don't touch it, nor any live file
(`club/index.html`, `club/beach.js`, `club/beach-shows.js`, `club/server.mjs`, `club/control.html`, `shared/`).

## What the owner wants (10 Dec 2026)

"something that you can have is like on the beach, somewhere, just a small boombox, maybe something else that would go
to the size of the boomboxes. So when people type dancing emotes, they all go dancing to that song where the boombox is."

In the club, chatters wearing a dancing emote (`isDancer`, `DANCE_RE` in `club/index.html`) head for the dance floor and
dance on the beat. At the beach they have no place of their own: they take ordinary beach spots. The boombox gives them
one. **No real sound** (the owner keeps the page silent: "Keep it off"); the music is shown, not played.

## Do (this stage: drafts only)

1. **Research online first.** Start with a Google Images search of the owner's words ("small boombox on the beach"), then
   every part: 80s/90s boomboxes (cassette deck, two round speakers, handle, antenna, chrome and colours), people dancing
   round a boombox on a beach at sunset, Miami beach parties, and **two or three other objects of the same size** that
   could play the music instead (a portable speaker, a beach radio, a cooler with a speaker on it, ...), because the owner
   said "maybe something else". Link the sources in the notes.
2. **Blockout first** (owner's rule for layout changes): one labelled blockout still of the beach landing view, 1920x1080,
   from the live page with real chat (`?everyone=1`, your own ports 18780-18789), plain boxes only: where the boombox would
   sit and the dance area round it (sized for 10-20 dancers at their real size), clear of the volleyball court, the
   bonfire ring, the lifeguard tower and its stair, umbrellas and towels, the shoreline and the walk lanes and show marks
   from M34. Show **two placements, A and B**, on the one still, each labelled, and say what each would displace:
   `drafts/m36/blockout.png`.
3. **ImageGen drafts of the prop**: three designs (two boomboxes and one of the other objects), each composited at
   placement A on a real still of the beach landing view in the beach's look (the sunset pixel art at 960x540 shown 2x
   nearest-neighbour, its light and reflections), with a few dancers round it, at the size the prop really has in the
   scene (small: about the height of a chatter). Show the music visually: for example pixel music notes floating up, the
   speaker cones pulsing, a little light on the sand. `drafts/m36/prop-1.png`, `-2.png`, `-3.png`, plus one labelled
   sheet with the three side by side and a crop at 100%: `drafts/m36/props-compare.png`.
4. `NOTES-M36.md`: the sources, the two placements (with what they displace), the three designs, how stage 2 would build
   it (a sprite with a few animation frames, where in `beach.js` the dancers would be sent, how they dance on the club's
   BPM clock, how it fits with the M34 bonfire party, limbo and duels, the ending and the trip), and your pick.

## Don't

- **Drafts only.** No code changes, no art pack, no Blender, no RunPod, no commit, push or deploy. The owner picks the
  placement and the design; Claude writes stage 2.
- Real chat only for the stills (never `?demo=1`); stop your test servers and browsers by exact PID.
- Pause at a clean point at 95% Codex weekly usage.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
