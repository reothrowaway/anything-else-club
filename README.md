# Anything Else? club

A live, pixel-art Miami night club for the **Anything Else?** stream on Kick
([kick.com/anythingelse](https://kick.com/anythingelse), hosted by Dan and MrMouton). People chatting in
**Destiny.gg (DGG) chat** and the stream's own **Kick chat** walk into the club as their emote: they dance, sit at the
bar and the tables, hang out in groups, talk in speech bubbles, and follow the stream down to the beach. It runs as a
web page, made for an OBS browser source at 1920x1080.

![The club at night, filled from live chat](docs/images/club.jpg)

| The beach below the club | The control panel |
|---|---|
| ![The beach at sunset](docs/images/beach.jpg) | ![The control panel](docs/images/control-panel.jpg) |

It is a fan project. It grew out of the **DinkDonk Cinema** scenes
([reothrowaway/dinkdonk-cinema](https://github.com/reothrowaway/dinkdonk-cinema)) and borrows their chat and emote
code, but it is a separate project and runs on its own.

## What's in it

- **The club**: an isometric pixel-art room (960x540 native art, shown with nearest-neighbour 2x pixels) with
  exaggerated wet reflections. It has a dance floor with lit tiles on the beat, a DJ booth, a jukebox, a bar run by the
  show's black cat with the sheep mascot, booths, high tables along the front railing, lounges, palms, street traffic,
  light rain and a neon sign.
- **Chatters**: every chatter (DGG and Kick, with a coloured name tag per chat) walks in wearing the emote they last
  used. People who use a dancing emote dance; everyone else sits, leans, queues at the door, holds a drink and joins
  groups. Names can show always, automatically (while new, followed or a janny) or never.
- **Jannies**: moderators never walk in as ordinary chatters. A mod's message brings in a mopping penguin wearing their
  name. A few stand-in jannies are always on duty.
- **Director**: an automatic camera that follows new arrivals and looks at busy spots, plus timed shows: a dance party,
  limbo on the dance floor, PEPE Dan vs YEE Mouton, a quickdraw, a re-education, and the "Dear Vice Leader" arrival when
  MrMouton chats.
- **The beach**: one command scrolls the camera down from the club to the beach at sunset. Chatters walk down, and new
  ones arrive straight on the sand. They sit round the bonfire, play volleyball, lie on the towels and wade waist-deep
  in the water. A lifeguard emote with binoculars scans the sea. A pre-rendered **stream ending** plays from there,
  with the chatters drawn into it.
- **Wind**: indoor palms stand still; every outdoor palm sways on its own spring in one shared wind, with gusts that
  sweep across the scene.
- **Cinema filters**: thirteen page-side looks with an optional filter director that changes them on a timer.
- **Control panel** (`/control.html`): settings, camera, shows, the beach, test events (subs, gifts, polls, combos),
  "make someone talk", frame rate, and a live **Log** of what each open page did with every command.

## Run it locally

You need **Node.js 22 or newer**. There is nothing to install: the server uses only Node's built-in modules.

```bash
git clone https://github.com/reothrowaway/anything-else-club.git
cd anything-else-club
node club/server.mjs 18772
```

Then open:

- the club: <http://127.0.0.1:18772/?everyone=1>
- the control panel: <http://127.0.0.1:18772/control.html> (or press **Alt+C** on the club page)

`?everyone=1` lets everyone who chats walk in. The server connects to DGG chat and to the Kick channel's public chat
itself, so no relay, login or API key is needed. It binds to 127.0.0.1 only.

### In OBS

Add a **Browser** source with the club's address, 1920x1080. The page caps itself at 30 fps by default (panel:
**Frame rate**, 30 / 60 / uncapped), which matches a 30 fps browser source.

## Useful page options

Options go on the page's address, for example `?everyone=1&names=never`. A value on the address wins over the panel.

| Option | What it does |
|---|---|
| `everyone=1` | everyone who chats walks in |
| `names=always\|auto\|never` | name tags |
| `fps=30\|60\|0` | frame rate cap (0 = uncapped) |
| `director=0` | no automatic camera |
| `widezoom=1` | wide shot zoom (1 = the whole room) |
| `size=125` | emote size in % |
| `max=120` | most chatters in the room |
| `jan=2` | jannies always on duty |
| `rain=1` | keep it raining |
| `pack=/club/art/pack-k/` | another art pack (rollback) |
| `beach=0`, `beachpack=`, `beachsecs=15` | no beach / another beach pack / length of the scroll |
| `label=0`, `hint=0` | hide the page label / the "Alt+C opens the control panel" hint |
| `state=0` | don't report to the panel |
| `dgg=0`, `kick=0` | leave out one of the chats |

## Control panel

The panel at `/control.html` changes the room live for every open page. On the hosted clubs it asks for a password
once per browser (the server keeps only its SHA-256, from a private file next to the project that `deploy.sh` reads);
run locally it is open. It has:

- **Now**: every club page that is open, what it shows (camera, chatters, show, beach, frame rate) and whether it is in
  a background tab. Browsers pause background tabs, so commands wait until the page is in front again.
- Every card says what it does and where it shows (club, beach, both, or the panel only), and every control has a line
  of help. In order: **Stream** (to the beach, back, end the stream), **Shows** (automatic shows on/off, play one now,
  with a description of each), **Camera** (the director, how close it gets, follow someone), **People** (who walks in,
  the most chatters at once, emote size, name tags), **VIPs and supporters** (a table of VIPs: chat name, DGG or Kick,
  and the emote they wear when they type none; supporters grow, glow and stay), **Jannies**, **Light rain**, **Look**
  (bubbles, the resting view, the club's living details), **The big screen** (your own text, the rotating messages as
  a table, every fixed line by topic), **Cinema filters** (with the frame rate), **Test** (a sub, gifted subs, a
  donation, a poll, as if from DGG or Kick), **Bring someone in or make them talk**, **Pages** (reload them, empty the
  club, reset every setting) and the **Activity log** (what the panel sent, how many pages got it and what each did).

## Hosting

`club/deploy/deploy.sh` builds `dist/club-web` (only the files the page loads, with a SHA-256 list) and puts it on a
Linux server as a systemd service behind Caddy, on its own HTTPS name:

```bash
bash club/deploy/deploy.sh [host] [ssh key]               # the club
INSTANCE=testclub bash club/deploy/deploy.sh [host] [key]  # a second, separate copy (own room, settings and panel)
BUILD_ONLY=1 bash club/deploy/deploy.sh                    # just build the bundle
```

The server checks every uploaded file against the SHA-256 list, keeps the previous build next to the new one, and
adds its own block to the Caddyfile. The live-chat stream (`/kick/events`, server-sent events) answers with
`Content-Encoding: identity`, because Caddy's `encode` would otherwise compress it for browsers and hold every frame
back.

## How it's built

```text
club/
  3d-test.html      the club page: the 3D club (three.js, 3d-*.js), served at / since 12 Dec 2026
  index.html        the regular club, kept for reference at /classic.html (index-qa.html: its test copy)
  beach.js          the beach and the stream ending
  server.mjs        the one server: page files, DGG + Kick chat, emotes, panel settings and commands
  control.html      the control panel
  look.js, look-director.js, filter-menu.js, loading.js, panel-key.js
  art/              art packs: pack-l (club, live), pack-k (rollback), beach-g (beach, live), beach-f, ending
  deploy/deploy.sh  hosting
shared/             the club's copy of DinkDonk's chat and emote code (core.js, base.css, emote data)
tools/              test and measuring scripts (headless Edge, real chat)
briefs/, NOTES-*.md design and art job briefs and notes
AGENTS.md           the rules every agent working on this follows
PROGRESS.md         the project log, newest at the bottom
```

### Art packs

The art is rendered in **Blender** (Cycles) from one fixed camera and cut into layers: a base picture, lit and rest
states, light circuits the page drives on the beat, animated loops (palms, flags, doors, the DJ, the mascots),
reflections and **walk-behind pieces** (anything a chatter can stand behind, with the height where it meets the floor).
Each pack has a `manifest.json`, a `scene.json` (walkable floor, things to walk round, seats, spots, routes) and a
`checksums.json` with the SHA-256 of every file. Files are byte-exact: `.gitattributes` turns off line-ending
conversion, and nothing is re-saved by hand. The Blender scenes and the working drafts are not in this repo, because
they are too big; they stay on the build PC.

### Testing

There is no build step and no unit test suite. Changes are checked on a local server with **real chat**
(`?everyone=1`), never with fake chatters, in headless Microsoft Edge driven over the DevTools protocol. The scripts
are in `tools/` (screenshots and recordings of what the browser draws, depth and clipping audits, frame-time
measurements during camera moves and the beach trip). `tools/edgeguard.mjs` makes sure no test browser is left
running.

## How it's made

The club is designed and built by AI agents working together for the project owner. **Claude** (Anthropic) plans the
work, writes the page and server code, runs the tests and reviews. **GPT-6.2 Astra** and **GPT-6.2 Sol** (OpenAI,
through the Codex CLI) do the design and art: research, ImageGen concepts, Blender scenes and renders. Every art job
is checked by an independent reviewer before it goes live. `AGENTS.md`, `briefs/` and `PROGRESS.md` hold the rules,
the job briefs and the full history.

## Credits

- The **Anything Else?** show, its hosts and its mascots (the sheep and the black cat) belong to their owners. This
  is an unofficial fan project.
- Emotes come live from Destiny.gg, Kick and 7TV and belong to their creators; they are not stored in this repo.
- Chat and emote code adapted from **DinkDonk Cinema**.
