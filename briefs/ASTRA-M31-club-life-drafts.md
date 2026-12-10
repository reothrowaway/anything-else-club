# ASTRA-M31: more life in the club room (stage 1: research and one draft)

For **GPT-6.2 Astra, high effort**. Write only inside `mrmouton/` (new files under `drafts/m31/` and a `NOTES-M31.md`).
Read `../standby/AGENTS.md`, `AGENTS.md`, the latest `PROGRESS.md` entries and `club/PLAN.md` ("Animation") first.
Other Astra work runs in this folder at the same time (M29b: `blender/m29/`, `drafts/m29/`, `club/art/life-a/`; M30 palms:
`blender/m30/`, `drafts/m30/`, `NOTES-M30.md`; M28:
`drafts/m28/`, the palms). Don't touch their files. Palms are M28's.

## Why

Owner, 10 Dec 2026: "adding more animations, more life to the club beach and ending ... you decide", then about the
club room: "Yes, club too". The beach and the ending are covered by M29. This job covers the club room itself
(`club/index.html?everyone=1`, pack `club/art/pack-l/`, 960x540 native pixel art at 2x, the exaggerated reflections
look; the wide shot rests at zoom 1.25: `drafts/m31/club-today-1.25x.png` is a real screenshot with chat).

## What already moves (don't repeat it)

Lights: the "Anything else?" sign's power-on and rare letter dip, neon on the beat, the dance floor's tile patterns,
truss spots sweeping, mixer LEDs, jukebox bubble tubes and crown, bar shelf and glass glints, table flames, hotel and
bay window banks switching on and off, stars, aircraft beacons, boat lights, a searchlight. Motion: outdoor palms
sway (owner, 8 Dec: palms inside don't move), doors open for walkers, cars, taxi, police car, scooter, pedicab,
wet-road reflections, rain showers and ripples, drain steam, a loose leaf, clouds, the bay shimmer, a hotel flag and
awning, deck speakers, the mirror ball and its dots, floor haze, a VIP sparkler, moths at one lamp, the limbo set,
dominoes in the booth, the lime press. Mascots: the sheep DJ (groove, hype, scratch), the black cat bartender (idle,
wipe, shake, pour, cheer), the bouncer (idle, wave), the cafecito vendor (idle, serve). Chatters dance, sit, lean, queue;
mods are mopping cpMOP penguins. **Lamps burn steady** (owner, 8 Dec: a lamp that dipped "flickers like black" and read
as a glitch). Don't add lamp flicker.

## Do

1. **Research first.** Start with a Google Images search of the owner's words ("club animations", "more life in a
   club"), then the real setting: a Miami Beach / Ocean Drive beach club and its terrace at night. What else moves
   there? Look at the wildlife people see around Miami at night (green iguanas on walls and railings, anoles and
   geckos at the lamps, pelicans and gulls on pier posts, fish or a manatee in the bay), staff work (servers carrying
   trays to tables and booths, a barback restocking, a photographer's flash, a bubble or fog machine, confetti or
   streamers at a peak), and small objects (straws, napkins, balloons). Link the sources in `NOTES-M31.md`.
2. Propose **8-10 pieces** that would add the most life and read at stream size. Pick each one's spot from the room
   (a lizard on the front rail, a pelican on the pier posts, a server between the bar and the lounges, and so on).
   No likeness of real people. New staff are mascot-style like the existing ones (the show's sheep and cat are fine; a
   new animal staff member is fine).
3. **One ImageGen draft**, `drafts/m31/club-life.png`, 1920x1080, framed exactly like `club-today-1.25x.png`, with
   every proposed piece painted in place at its true size and in the club's pixel-art style, numbered with small labels
   (C1, C2 ...). Small things stay small: a lizard on the rail is a few pixels; a server is chatter-sized.
4. In `NOTES-M31.md`, per piece: what it is, where, its size in stage px, frames and loop length, how the page should
   move or trigger it (always on, on the beat, when chatters do something, at a chat peak), and how you'd build it in
   Blender in stage 2.

## Don't

- Draft and notes only: no Blender, no sheets, no pack, no page changes. Don't touch `club/`. Claude picks with an
  independent review first; stage 2 (Blender) is a follow-up in this same Codex session.
- No commit, push or deploy. No RunPod. No local GPU work.
- Pause at a clean point at 95% Codex weekly usage.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
