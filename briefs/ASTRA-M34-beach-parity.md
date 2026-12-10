# ASTRA-M34: everything that works in the club works at the beach too

For **GPT-6.2 Astra, high effort, normal speed**. New Codex session. Write only inside `mrmouton/`: QA copies
`club/index-m34.html` and `club/beach-m34.js` (copy them from the live `club/index.html` and `club/beach.js` at commit
531e749 or newer, and point the copy's `<script src>` at `beach-m34.js`), any new helper files under `club/` named `*-m34.*`,
tools under `tools/m34-*`, recordings under `drafts/m34/` and `NOTES-M34.md`. Read `../standby/AGENTS.md`, `AGENTS.md`, the
latest `PROGRESS.md` entries (Claude's 16:55 10 Dec entry most of all) and `NOTES-M26.md` first. Other jobs work in this
folder: your M32/M33 work, Claude in the live `club/` files, a stale `club/index-qa.html` + `club/beach-qa.js` that belong to
an older candidate. **Don't edit the live `club/index.html`, `club/beach.js`, `club/server.mjs`, `club/control.html` or
`shared/`, or the `-qa` copies.** Claude reviews your copies and promotes them.

## What the owner wants (10 Dec 2026)

MrMouton tried the club on stream: at the beach "start a shower" did nothing ("I'm not seeing any rain") and chat said
"no music, no rain, 0/10", "Beach is closed". The owner: "there's a lot of options that are only for the club, so there
should be parity ... The Pepe versus Yee and stuff like that. I don't know if that's also done on the beach. The
re-educate thing, does that even work? The dance party, does that even work? ... there's a lot of things that work only
on the club, and they should also work on the beach, basically."

Today, at the beach (`B.active` in `beach.js`): `CLUB_ONLY` swallows the panel's camera commands (`next`, `random`, `wide`,
`follow`, `peek`) and `runEvent`; `stepEvents` in `index.html` returns at once, so no show plays (panel or timer, and no
VIP show: the DJ sheep's welcome when MrMouton chats, the Dear Leader's arrival when Destiny does); "Light rain"
(`weather`, panel command `shower`, timer `showers`) only drives the club art's `rain`/`ripples` layers, so nothing shows
over the beach. Gifts at the beach are already fixed (Claude, 531e749: confetti over the camera view, a thank-you over the
sand).

## Do

1. **Every show plays at the beach** (panel "Run event", the timer's automatic shows and dance party, the VIP shows), set
   on the beach with its places instead of the club's (open sand, the volleyball court, the bonfire ring, the towels, the
   lifeguard tower, the water's edge; `beach.js` spots and `P.s` areas), the camera taking the show as in the club:
   - PEPE vs YEE and Quickdraw: on open sand, the crowd gathering round.
   - Reeducate: a YEE wearer at the beach bursts into PEPE.
   - Dance party: a beach party (round the bonfire or on open sand, music on the beat as in the club); the club's
     "THE SHEEP DROPS THE BEAT" line needs a beach version (say what it is in the notes).
   - Limbo: a limbo bar at the beach (two posts and a bar, or a towel pole) instead of the dance floor.
   - DJ sheep welcome: the sheep is in the club, so at the beach something that makes sense (for example the lifeguard
     on the tower calling down "WELCOME TO THE BEACH!" with the same bubble), editable text like `sheepWelcome`.
   - Dear Leader arrives: the arrival comes down the beach path from the park instead of the club door.
   Chatters held by a show must leave their beach spots cleanly and get them back (or new ones) afterwards; the ending
   (`B.mode === 'ending'`) still interrupts any show; the trip down or up must not start mid-show without ending it.
2. **Light rain at the beach**: when the weather says rain (`weather.rain`, the same fade in and out), rain falls over
   the beach and the park in the club's look (pixel streaks at 2x, the neon/sunset light catching them), with rings on
   the sea and on wet sand and maybe a darker, glossier shore. It is drawn by the page (no new pre-rendered pack, no
   RunPod), and the trip down and up crosses smoothly from the club's rain to the beach's. Match the club's rain density
   and speed; one draft still of the beach in rain from the landing view for the owner, `drafts/m34/beach-rain.png`.
3. **Camera commands at the beach**: `random`, `follow <nick>` and `next` work on the beach crowd; `wide` goes back to the
   landing view; `peek` maps the club's spots to beach ones (dance -> the party spot, dj -> the lifeguard tower, bar ->
   the cafecito cart if it is on screen, else the bonfire, jukebox/screen/talk -> the busiest group). Tell the panel what
   happened, as the club does (`ack`).
4. Nothing breaks in the club: every show and command still plays there as before.
5. **Check with real chat** (`?everyone=1`, never `?demo=1`), on your own ports (18780-18789), headless Edge through
   `tools/edgeguard.mjs`: every show at the beach run from the panel at least once, the timer's shows, rain on and off at
   the beach and during the trip both ways, the ending interrupting a show, camera commands, no console errors. Record each
   show at the beach at stream size (`tools/beach-record.mjs` or your own, 1920x1080, 30 fps) into `drafts/m34/` for the
   owner and the independent review (owner's rule: timed events are shown as a video of the full event; a second reviewer
   watches where the chatters stand and whether their reactions read).
6. `NOTES-M34.md`: what you changed (function by function), what you checked and how, the recordings, what is still
   different between club and beach and why.

## Don't

- No edits to the live club files, `shared/`, the panel or the server (if the panel needs a new text field or label,
  write the exact change in the notes for Claude). No art pack changes, no Blender, no RunPod.
- No commit, push or deploy. Claude reviews, promotes and ships.
- Keep the full render resolution and the page's own frame cap (30 default); don't lower anything for speed.
- Stop your test servers and browsers by exact PID; leave no process behind.
- Pause at a clean point at 95% Codex weekly usage.

End with `STATUS: DONE`, `PAUSED - <where>` or `BLOCKED - <reason>`.
