# ASTRA-M17k: the park sign becomes a "Dear Leader Park" Soviet-style monument

From Claude (orchestrator), 7 Dec 2026. **This job runs on GPT-6.2 Sol** (high effort, default service tier) as the
owner's test, in a fresh Codex session; the M17-M17j work before it was GPT-6.2 Astra's (see `NOTES-M17.md` and
`PROGRESS.md`). Astra started this sign and was stopped; its leftovers are set aside as `*-astra.*` files
(`drafts/m17/park-sign-draft-01-astra.png`, `blender/m17/park_sign-astra.py`). Don't use or copy them: make your own.

The owner approved the park strip (M17j `drafts/m17/park-render-03.png`, scene `blender/m17/club-m17-sunset-03.blend`)
with **one change: the Lummus Park sign**, which becomes a Soviet-style "Dear Leader Park" monument (details below).
Change nothing else in the scene.

**Write only inside `mrmouton/blender/m17/`, `mrmouton/drafts/m17/` and `mrmouton/NOTES-M17.md`** ("M17k" section).
No RunPod, no page/server/pack, no look-01 files. Another Astra job (M18, `blender/m18/`) may run at the same time:
don't touch its files.

## Workflow (the house art workflow, kept small: one prop)

1. **Research online first.** Start with a Google Images search of the owner's exact words ("Dear Vice Leader Glorious
   Happiness and Friendship Park"), then real references for each part: North Korean park and monument signs and
   propaganda boards (Pyongyang), Soviet park entrance signs, the iconography (red star, golden sunburst rays, laurel
   or wheat wreath, red banners or flags, gold lettering on red or cream). Link the sources in the notes.
2. **ImageGen draft**: one picture of the new sign in place, in the mid-pan view (the M17j park-render-03 framing,
   sunset state), hard pixels on the 768x432 art grid at 1920x1080.
3. **Blender**: build it in a copy of `blender/m17/club-m17-sunset-03.blend` saved as `blender/m17/club-m17-sunset-04.blend`, both states (sunset and night; at night the
   sign can be lit, e.g. a small floodlight or glowing star, and any new light obeys the reflection rule).
4. Render `drafts/m17/park-render-04.png` (same view and settings as park-render-03, sunset, no chatters) and
   `drafts/m17/park-sign-compare-01.jpg`: **1. Today (park-render-03)**, **2. ImageGen sign draft**, **3. Blender
   park-render-04**.

## The sign (owner's second correction, 7 Dec 2026, replaces both earlier versions of this section)

Owner, first: "The name should be Dear Vice Leader Park ... glorious happiness and ... friendship. Park for the
harmonious something ... Soviet style ... a small statue ... and a red star." Then: **"The park should be Dear Leader
Park. So not Mr. Mouton, but Destiny ... if you're gonna have any iconography about anyone, it should be about
Destiny. Ideally using the WEOW emote in that whole thing."**

- **Name, big and readable at stream size: "DEAR LEADER PARK".** Spell it exactly. (Not "Vice".)
- **A smaller subtitle line** in the propaganda tone, e.g. "PARK OF GLORIOUS HAPPINESS AND HARMONIOUS FRIENDSHIP"
  (that wording, or a close one with "glorious happiness", "harmonious" and "friendship").
- **Soviet style, not a flat sign**: a small Soviet-style park monument on the lawn at or near today's sign spot:
  a stone or concrete plinth or stele with the name in bold Soviet-style lettering, a **red star**, and a **small
  statue or portrait** of the Dear Leader.
- **All iconography is about Destiny (Dear Leader), built from the DGG emote WEOW**: `research/emotes/WEOW.png`
  (sprite sheet from https://cdn.destiny.gg/emotes/emotes.json, 278x28; enlarged view of its frames: a stylized face
  with glasses and short beard, in white, golden with halo and angel wings, and color variants). Use the **default WEOW: the first frame on the left** of the sheet (the plain white/greyscale face; owner, 7 Dec
  2026: "the default version, the first one you see on the left"), **not** the golden, haloed, winged or colored
  variants. Make it the Dear Leader icon: e.g. a statue or bust of the default WEOW head on the plinth (it may be cast
  in stone or bronze, but the design is the default frame's), a WEOW medallion inside a wreath with the red star,
  golden rays behind it. Base it on the emote's drawing, not on photos. **Don't use the frame with the bullet and blood.** No sheep or cat on this monument, no MrMouton.
  This WEOW use is the owner's explicit exception to the "no likeness of real people" rule, for this monument only.
- Golden rays, a wreath or red banners are welcome as extras. No real national flags. It may be up to about 2-3x
  today's sign.
- Research for this: Soviet park monuments, steles and park entrance signs, Soviet monumental lettering, heroic
  busts on plinths (alongside the North Korean park signs). Also look at the emote itself.
- Same club pixel style and outlines as the rest of the strip; shadows up-screen like everything else.
- **Must stay the same**: the crossing corridor from the crosswalk to the timber ladder stays clear (the sign must not
  stand in it or hide name boxes walking it), Beach Walk width, every other prop, the night state of everything else.

## Notes

"M17k" section (say it was made by GPT-6.2 Sol): sources, the ImageGen prompt (collapsed), what was built, render time, Codex usage. Check Codex weekly
usage (86% at hand-off) at start, before each render and at the end; at 90% used finish the current step and stop;
at 95% stop at once. Before any render read `../standby/WORKING-ON.md` and check for another `blender.exe`: if a
timing/perf run is listed, wait; if another Blender render is running (M18), you may render on CPU alongside it.
End with one line: `STATUS: DONE` or `STATUS: BLOCKED - <reason>`.
