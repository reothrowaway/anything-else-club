# ASTRA-M28: five palm drafts for variety

For **GPT-6.2 Astra, high effort**. Write only inside `mrmouton/` (new files under `drafts/m28/` and a `NOTES-M28.md`).
Read `../standby/AGENTS.md`, `AGENTS.md` and the latest `PROGRESS.md` entries first. Another Astra job (M27, the ending
re-render) is running in this folder at the same time: don't touch `blender/m27/`, `drafts/m27/` or `packs/ending-d/`.

Owner, 10 Dec 2026: "all the palm trees look the same, astra should use image gen to make 5 drafts and we will chose a
few so there's variety and they look better". The club (`club/index.html`, pack `club/art/pack-l/`) has ~40 palms
(`rest.palm-01` ... in `club/art/pack-l/manifest.json`): potted palms inside the club (the white planter box by the
gate rail, see `rest.palm-13`) and palms along Ocean Drive, the bay and the sidewalk. They are all the same palm.

## Do

1. **Research first.** Start with a Google Images search of the owner's words ("palm trees" variety) and then the real
   setting: the palms of Miami Beach / Ocean Drive at night under neon (which species line the street, the bay and
   the park), and palms people keep in pots inside clubs and lounges. Find photos of every part: trunks (smooth, ringed,
   crosshatched boots, curved/leaning), crowns (feather vs fan fronds, dead brown fronds, coconuts and seed stalks),
   and planters. Link the sources in `NOTES-M28.md`.
2. **Five ImageGen drafts**, each a clearly different palm design that would fit the club's art (the same isometric
   pixel-art style, palette, night neon lighting and rim light as the current palms; framed and sized like the
   current palms seen from the club's fixed camera). Each draft shows its palm in both uses where it makes sense:
   in a planter inside the club and planted outside on the sidewalk or by the bay. Good candidates (pick from what the
   research supports): Washingtonia (tall, skinny, fan crown), royal palm (smooth grey column trunk), coconut palm
   (leaning, curved, coconuts), Canary date palm / date palm (thick crosshatched trunk, big round crown), Bismarckia or
   sabal (fan fronds), areca / pygmy date for pots.
3. Deliver `drafts/m28/palm-1.png` ... `palm-5.png` (1920x1080 each, labeled with the species and a number) and one
   overview `drafts/m28/palms-sheet.png` with all five next to today's palm (crop from the club as it looks now),
   labeled 0 (today) to 5. Short notes per draft in `NOTES-M28.md`: species, what makes it read different at the size a
   palm has in the room, and which places in the club it suits.

## Don't

- Drafts only: no Blender, no pack, no page changes. Don't touch `club/`. The owner picks a few first; Blender comes after.
- No commit, push or deploy. No RunPod. No local GPU work.
- Pause at a clean point at 95% Codex weekly usage.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
