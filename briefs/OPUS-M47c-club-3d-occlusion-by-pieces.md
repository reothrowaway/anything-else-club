# OPUS-M47c: 3D club, chatters covered by the page's own walk-behind pieces

For a **Claude Opus 5.5 subagent** (Codex at 90%: Opus does the work). After M47b (`NOTES-M47.md`, sections M47 and
M47b) names follow the page's walk-behind pieces (`club/3d-pieces.js`), but the chatters' cutouts, shadows, rings and
floor copies are still covered by the 3D room's depth. That differs from the page in places: the lifeguard tower stairs
(3D hides more), an east facade pier + palm-09 hiding a janny completely at stage (1597, 478) (page covers ~75%), and
shadows/rings of chatters moved in front of the west return and the vendor cart (M47b `wallfront`).

**Make the page camera use the page's rules:** while the page camera (director shots included) is in use, cover
chatters and their shadow, ring, drink and floor copy exactly as the page does — with `club/3d-pieces.js`' pieces and
rules (a piece covers only while someone stands behind it, moving pieces by their current frame, the never-over pieces,
the beach pack's pieces at the beach) — instead of the room's depth. In free fly (Tab) keep the real 3D depth (there the
page has no equivalent). Then M47b's `wallfront` workaround is no longer needed at the page camera; keep it only if free
fly needs it. Check against the normal page by running the module inside the normal page as M47 did and comparing
coverage per chatter, and with captures at the same moments (club, tower stairs, east facade, west return/cart,
monument, landing, way back).

Write only inside `mrmouton/`: `club/3d-test.js`, `club/3d-*.js`, `club/3d-test.html`, `drafts/3d-test/occl/` and a section
"M47c" appended to `NOTES-M47.md`. Back up changed files to `logs/*.bak-before-m47c`. Add a switch to go back
(`occl=depth`).

Rules as in `briefs/OPUS-M45-club-3d-parity-fixes.md` "Must stay the same / rules" (real chat only, trips through the 18778
panel's `beach`/`club`, scene back to `club`, don't touch the normal page or art, no commit/push/deploy, 18778 stays up,
headless Edge only through `tools/club-shot.mjs` or `tools/edgeguard.mjs`, leave nothing running, LF). Don't break M47's
name hiding and HD rings, M47b's emote fix, the layer order or confetti. Say the frame-rate cost with real chat.

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
