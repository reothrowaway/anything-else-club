# ASTRA-M33: armbands that show which chat a chatter is from (ImageGen drafts)

For **GPT-6.2 Astra, high effort, normal speed**. New Codex session. Write only inside `mrmouton/` (new files under
`drafts/m33/` and a `NOTES-M33.md`). Read `../standby/AGENTS.md`, `AGENTS.md`, the latest `PROGRESS.md` entries and
`club/index.html` (how a chatter is drawn: `makeWalker`, `.w .bod`, `.w .nm`, `--wc`) first. Other jobs work in this
folder too (your M32 palms pack in `blender/m32/`, `packs/pack-m/`; Claude in `club/`): don't touch their files.

## What the owner wants (10 Dec 2026)

After MrMouton showed the club on stream, Kick chatters asked "Am I green?" and "I should have a green outline then,
right?": the only mark today is the outline of the name box, and with names on "Automatic" a name shows for 6 s only. The
owner: "For the Kick and DGG chat differentiation, we could have it so they use armbands. The Kick chatters will always use
this green armband with the Kick logo ... And the DGG ones will use a blue one with the DGG logo. This should be anyways
made as a draft by Astra in ImageGen, so we can choose another design."

A chatter in the club is their emote (a DGG, Kick or 7TV emote picture, about 60-90 px tall on the 1920x1080 stage, any
shape: a face, a whole frog, a cat, text), with a shadow and a reflection under it. So the "armband" has to work on any
emote, not on a body with arms. Part of the job is finding a mark that reads as an armband and stays readable at stream
size on every kind of emote.

## Do

1. **Research online first** (owner's rule: start with a Google Images search of his exact words, then every part). Look
   up: "green armband with the Kick logo", "blue armband with the DGG logo", real armbands (captain's armbands,
   event/festival wristbands and armbands, security and staff armbands, club wristbands at a Miami club), the current
   **Kick logo** (the green "K" mark and its green) and the **Destiny.gg logo** (the DGG mark and its blue), and how pixel
   games put a team mark on a character at small size. Link the sources in the notes.
2. **ImageGen drafts, three different designs**, each one final-quality still of the club from the fixed camera at
   1920x1080 (the night look, as `club/art/pack-m` / the live page; start from a real screenshot of the club with real
   chatters, never invented chat), with a handful of chatters wearing it: some Kick (green, Kick logo), some DGG (blue, DGG
   logo), on different emote shapes (a face emote, a full-body emote, a wide emote). Keep the club's pixel-art look (960x540
   art scaled 2x, nearest-neighbour, the exaggerated neon reflections). Ideas to try (pick the three best, or better ones):
   a band wrapped round the emote's lower part; a small armband badge hanging at the emote's side like a sleeve patch; a
   band on the shadow ring at the feet; a band on the name box. Files: `drafts/m33/armband-1.png`, `-2.png`, `-3.png`.
3. One labelled sheet with the three side by side and, for each, how it reads at the size chatters have in the room:
   `drafts/m33/armbands-compare.png`.
4. `NOTES-M33.md`: the sources, what each design is, how it would be built in the page (CSS/canvas over the emote, a
   sprite sheet, sizes in stage px, how it follows the emote's size, bounce, facing and the supporter glow and growth that
   now exist, `.w.sup` and `w.big`), and your pick with reasons.

## Don't

- **Drafts only.** No change to `club/`, no art pack, no Blender, no RunPod, no commit, push or deploy. The owner chooses,
  then Claude or a later brief builds it.
- No likeness of real people. Real chat names in the stills are fine at stream size; nothing private.
- Pause at a clean point at 95% Codex weekly usage.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
