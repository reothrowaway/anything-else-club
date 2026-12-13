# ASTRA-U4: dancers react to the party lights (follow-up to U1)

Owner, 13 Dec 2026, after trying U1 on the hosted club: "I really like the dance floor lights effect ... especially when
they go into the dance floor, they should like react to the lights. I don't know if they do already. If they do, they
should more aggressively, and if they don't, then they should."

## What is there now (U1)
- `club/3d-party.js` `wash()`: a soft uplight on every chatter cutout near the floor (max about +0.37 additive, one slow
  sine across the floor). It does not follow the LED tiles under the chatter, so it reads as a faint, even tint.
- `club/3d-crowd.js` ~2178: chatters on the floor already dance on a 118 BPM clock (sway, spin, jump, shuffle), the same
  tempo as the lights, but nothing ties their moves or their color to the light show.

## What to change (both rooms: club dance floor and the beach bonfire ring)
1. **Lit by the floor under them.** A chatter standing on the LED floor takes the color of the tiles under and around
   their feet (the same `partyTiles` colors the floor shows at that moment), strongest at the feet and fading up the body,
   clearly visible at stream size (1080p wide shot). As a tile color sweeps under them, their color changes with it.
2. **Hit by the shafts and the mirror ball.** When one of the six moving shafts or a mirror-ball glint crosses a chatter,
   they light up in that color (a rim/flash on the cutout), then fall back. Strong enough to read in the wide shot.
3. **Moves on the beat with the lights.** With party lights on, floor chatters bounce harder and in sync with the light
   chase (the downbeat where the floor pulses), not each on their own phase; keep some variety (not a marching row).
   A small pop/hop when a strong flash or shaft hits them is welcome.
4. **The beach** does the same at the bonfire ring with its coral/turquoise colors.

## What must stay
- The emote stays readable: no washing a chatter out to a flat color block (cap it), no blown-out whites.
- Untouched: the gold Dear Leader costume, rings, name tags, speech bubbles, the Sunset sequence, Quickdraw's 0.3 s
  fade, cast/costume walkers' own moves (as in U1 and Claude's fix 66ca993).
- Party lights off: everything looks and moves exactly as now.
- Safety as in U1: no large fast full-body strobing (nothing flashing big areas more than ~3 times a second).
- 30 fps in both rooms at 1080p (OBS-style cap); no per-chatter canvas work per frame; keep it in the sprite shader /
  uniforms.

## Deliverable
- Code in `wt/u1` (branch `astra-u1`, already up to date with main), commit it if the sandbox allows; else leave it
  staged and say so.
- One real-time video (not a stepped clock) of the club with party lights on and chatters on the floor, ~20 s, 1080p,
  from your own port (18780-18782) with real chat (`?everyone=1`, never `?demo=1`), plus 20 s of the beach. If real chat
  doesn't put enough dancers on the floor, use the panel's test tools (Emote combo, the party event) to bring them.
- `NOTES-U4.md` (what changed, how to switch it off, measured fps).
- Write only inside `mrmouton/`. Stop at 90% Codex weekly usage. End with a STATUS line.
