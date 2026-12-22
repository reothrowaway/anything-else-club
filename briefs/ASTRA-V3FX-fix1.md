# ASTRA-V3FX fix 1 (after Claude looked at cmp-B, cmp-C, cmp-14, 22 Dec 2026)

Kept as they are: the Sunset fireworks, the pixel-art fight, the car reflections. Same limits, ports, checks and switches as the brief.

1. **Club fireworks can't be seen.** The stream shows the club at Resting view **1.25x**, where the sky is almost out of the picture; in
   `cmp-B.png` even the 1x view shows only a few dots at top right. Judge everything at 1.25x. Done when someone glancing at the stream
   sees fireworks at once:
   - bursts 3-4 times larger and brighter behind all four big windows, over the rooftops at top left, and above the roof line;
   - **indoor pyro**: rows of gold cold-spark fountains beside the DJ stage and along the back edge of the dance floor, about as tall as the DJ
     booth, with sparks that bounce on the floor and mirror in it;
   - each burst's color washes clearly over floor, street and bay (soft rise and fall, no strobe).
2. **Beach fireworks can't be seen.** The water must show the bursts themselves as broken, burst-shaped reflections in pink, cyan and gold, large in
   the lower third, with a soft color on the wet sand and on guests near the shore.
3. **New (owner, 22 Dec 2026, on Quickdraw's end): "some fireworks or light effects would be cool and the pepe or yee wins final thing with
   that title".** The Quickdraw job sends `window` event `club-moment` with `detail {kind:'duelwin', side:'P'|'Y', ms:8000}` when the camera has landed back on the
   wide view and the title "Pepe wins!" or "Yee wins!" appears at mid screen. Play about 8 s: green and cyan for Pepe (P), gold and pink for Yee (Y):
   spark fountains, two or three volleys, the truss lights sweeping in the winner's color. It is allowed at that moment (the "wait during Quickdraw" rule
   ends at this event) and must keep the title readable. In your worktree, fire the event by hand to test it.
4. **The floor mirror (C) is too faint in the wide view.** The owner loves exaggerated reflections. Make the furniture's reflection about twice as strong at
   1.25x, so the DJ stage, jukebox, trusses, planters and tables are clearly mirrored at a glance, still in broken pixel rows, below the neon streaks in
   brightness, checkerboard readable.

Deliver new `cmp-B.png` (club at 1.25x, beach, Quickdraw win for P and Y with a stand-in title) and `cmp-C.png` at 1.25x. Update `NOTES-V3FX.md`, commit on your branch.
End with `STATUS: done` or `STATUS: blocked: <why>`.
