# M17p: WEOW glasses on the monument look like sunglasses (GPT-6.2 Sol)

From Claude (orchestrator), 7 Dec 2026. Same Sol session as M17k-M17n. **Owner, 7 Dec 2026: "The WEOW emote on there
looks like it has some sunglasses or something when the original doesn't."** He's right: the M17m/M17n "solid dark
band" (a reviewer's request) is wrong. In the default WEOW frame (`research/emotes/WEOW.png`, first 28x28 frame) the
glasses are **thin dark frames with the eyes visible through clear lenses**: a thin dark rim around each lens and a
bridge, light lens fill, a small dark eye inside each lens.

Change only the WEOW face on the monument: clear glasses as in the emote (rims ~1 native px, lens fill the skin/light
tone, a dark eye dot per lens), keeping the hair, goatee and everything else exactly as in M17n. Make it read as
glasses, not sunglasses, at stream size. Nothing else in the scene changes.

Write only inside `mrmouton/blender/m17/`, `mrmouton/drafts/m17/`, `mrmouton/NOTES-M17.md` ("M17p" section). Save
`blender/m17/club-m17-sunset-08.blend` (copy of -07). Before rendering read `../standby/WORKING-ON.md` and check for
another `blender.exe`; render on CPU. Don't run reviews yourself.

Deliver `drafts/m17/park-render-08.png` (sunset), `drafts/m17/park-render-08-night.png`, and
`drafts/m17/weow-glasses-check.png`: the monument face crop at 4x next to the WEOW first frame at the same scale.
Codex usage 88%: at 95% stop. End with `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
