# ASTRA-V3FX fix 2 (22 Dec 2026)

Fix 1 is a clear yes: fireworks, beach reflections and the win effects stay as they are. Your branch now also has the finished Quickdraw, Reeducate and
Sunset work merged in (claude-v3c), so test on that. Only two points, both about the colored light on the club floor:

1. **The medallion** (sheep and cat) stays dark violet while the whole floor around it takes the burst color, so it looks cut out. It must take the
   same light, with its drawing readable.
2. **The tint reads as grain** at stream size (many thin vertical dashes of equal strength across the whole floor). Make it calmer: broader, softer
   pools of color under the windows and the fountains, falling off across the room, with the broken pixel rows only in the brighter reflections. Same
   overall strength. Same for the win effects.

Check at 1.25x with real chat, a panel "Fireworks" run and a full Quickdraw win from the panel for one side (`?qdvote=6&qdtest=1` shortens the vote). Deliver
`qa/v3fx/cmp-B2.png` (before = fix 1 | after, club burst and one win, 1.25x, plus a 2x crop of the medallion). Update `NOTES-V3FX.md`, commit on your branch. Ports 18783-18784.
End with `STATUS: done` or `STATUS: blocked: <why>`.
