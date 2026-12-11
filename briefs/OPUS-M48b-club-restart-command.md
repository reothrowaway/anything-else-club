# OPUS-M48b: a "Restart the scene" panel command for the club (normal page and 3D page)

For a **Claude Opus 5.5 subagent** (Codex at 90%: Opus does the work). Owner, 11 Dec 2026, on the panel's Pages card
(Reload open pages / Empty the club / Reset all settings): "this should have a restart option so if the scene was on the
beach it goes back to the club etc, this should also be in the normal vers".

Add a **Restart the scene** button to the Pages card in `club/control.html` (between Reload and Empty; one line of help
text like the others, e.g. "Back to the club at once: stops a show, the beach trip or the ending; everyone stays."), a
`restart` command in `club/server.mjs` (in `CTL_CMDS`; it also puts the server's own scene record back to `club` with a
new revision, so pages that load later start in the club), and the handling on **both** pages:
- normal page: `club/index.html` (+ `club/beach.js`, `club/beach-shows.js` as needed): stop any running show/event, stop a
  beach trip or the ending wherever it is, jump the scene to the club **at once** (no scroll), walkers at the beach come back
  into the club (placed in the club, not a long walk), camera to the wide shot, the director carries on; nobody is removed
  (that's "Empty the club");
- 3D page: the same in `club/3d-crowd.js`, `club/3d-beach.js` (and `club/3d-beach-life.js` as needed).
Port the behaviour once and keep both pages alike. Look at how the pages already handle `ending` end, `club`, scene
catch-up on load and the T key (stop the show) and reuse those paths.

Write only inside `mrmouton/`: `club/control.html`, `club/server.mjs`, `club/index.html`, `club/beach.js`,
`club/beach-shows.js`, `club/3d-crowd.js`, `club/3d-beach.js`, `club/3d-beach-life.js`, `drafts/restart/` and a section
"M48b" in `NOTES-M48.md`. **Don't edit `club/3d-test.js`** (another job owns it now). These are live files: back each up to
`logs/*.bak-before-m48b`, edit a copy, `node --check` it (for HTML, check the inline script parses), then swap it in; LF
line endings. Another session is working on QA copies `club/index-l3.html`, `club/beach-l3.js`, `club/control-l3.html`:
don't touch them; list your exact changes in the notes so they can be carried into those copies.

Check on Claude's test server 18778 (it runs `club/server.mjs`; ask in your report if it must be restarted for the
server change: **don't restart it yourself** — start your own test server on **18777** with the new server.mjs instead
and stop it by exact PID afterwards). With real chat, on both pages side by side (normal `/`, 3D `/club/3d-test.html`):
restart while (a) a show runs in the club, (b) mid beach trip, (c) at the beach landing with a beach show, (d) during the
ending video; each time both pages are in the club at once with everyone, no show running, no page errors, and a page
loaded afterwards starts in the club. Captures before/after in `drafts/restart/`. Rules as in
`briefs/OPUS-M45-club-3d-parity-fixes.md` "Must stay the same / rules" (real chat only, no commit/push/deploy, headless Edge
only through `tools/club-shot.mjs` or `tools/edgeguard.mjs`, leave nothing running).

End your report with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
