<div align="center">

# 🌴 Anything Else? club

**Your stream's chat, partying in a neon Miami night club.**

Everyone who types in chat walks in as a little figure wearing their emote. They dance, grab a drink, hang out at
the bar, follow the stream down to the beach, and ride off into the sunset with it.

![3D, in the browser](https://img.shields.io/badge/3D-WebGL%20%C2%B7%20three.js-000000?logo=threedotjs&logoColor=white)
![Runs in OBS](https://img.shields.io/badge/runs%20in-OBS%20browser%20source-302E31?logo=obsstudio&logoColor=white)
![Chat: DGG + Kick](https://img.shields.io/badge/chat-Destiny.gg%20%2B%20Kick-53FC18?logo=kick&logoColor=black)
![Node 22+](https://img.shields.io/badge/node-22%2B-5FA04E?logo=nodedotjs&logoColor=white)
![No install](https://img.shields.io/badge/npm%20install-not%20needed-brightgreen)

<img src="docs/images/club.jpg" alt="The Anything Else? club at night in 3D: a neon Miami club with wet, mirror-like floors, a dance floor, a bar and palm trees. Small figures with emote heads fill the room." width="100%">

<sub>The club with live chat. Every little figure is a real chatter (names hidden and chat bubbles blurred for this picture).</sub>

[In short](#-in-short) ·
[What it looks like](#-what-it-looks-like) ·
[A stream night](#-a-stream-night) ·
[Try it](#-try-it-in-3-steps) ·
[Control panel](#%EF%B8%8F-the-control-panel) ·
[FAQ](#-faq)

</div>

---

## 👋 In short

| | |
|---|---|
| **What** | A web page that shows a live 3D night club full of your chatters. You add it to OBS, and it runs by itself. |
| **For** | The [**Anything Else?**](https://kick.com/anythingelse) stream on Kick, hosted by Dan and MrMouton. Anyone can run their own copy. |
| **Whose chat** | [Destiny.gg](https://www.destiny.gg) chat and the stream's own Kick chat, both at once. |
| **What you need** | A Windows, Mac or Linux PC with [Node.js 22+](https://nodejs.org). No accounts, logins, API keys or `npm install`. |
| **Cost** | Free. It is an unofficial fan project. |

Nothing in the club is fake: there are no bots or filler crowds. When chat is busy, the club is packed. When chat is
quiet, so is the club.

<details>
<summary><b>New to streaming or to Destiny.gg? A tiny glossary</b></summary>

| Word | Meaning |
|---|---|
| **OBS** | [OBS Studio](https://obsproject.com), the free app most streamers use to build what viewers see |
| **Browser source** | An OBS layer that shows a web page. The club is a web page shown this way |
| **Emote** | A small picture used in chat, like a custom emoji. Each chatter's figure wears the emote they last used |
| **DGG** | [Destiny.gg](https://www.destiny.gg), the streamer Destiny's website and its chat community |
| **Kick** | The streaming site Anything Else? is on ([kick.com/anythingelse](https://kick.com/anythingelse)) |
| **Jannies** | Chat moderators ("janitors"). In the club they mop the floor instead of partying |

</details>

---

## 📸 What it looks like

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/images/club-closeup.jpg" alt="A close-up of chatters in the club: emote figures by the bar and the dance floor, with glossy reflections in the floor.">
<p><b>Chat becomes people.</b> Type in chat and you walk in wearing your emote. Dancing emotes hit the dance floor;
everyone else sits at the bar, leans on the rail or joins a group. The camera drifts in to see what's going on.</p>
</td>
<td width="50%" valign="top">
<img src="docs/images/club-party.jpg" alt="The club with the lights down: the dance floor glows orange and lights the room, with chatters all around it.">
<p><b>Shows.</b> Every so often something happens: the DJ sheep drops the beat, a limbo contest starts, PEPE and
YEE square off, or a conga line snakes round the floor.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/images/beach.jpg" alt="The beach below the club at sunset: chatters on the sand, round a bonfire, on towels and wading in the sea, with a lifeguard tower.">
<p><b>The beach.</b> One click and the camera travels down to the beach at sunset. The crowd walks down after it and
hangs out round the bonfire, on the towels, at the volleyball net and in the water.</p>
</td>
<td width="50%" valign="top">
<img src="docs/images/sunset.jpg" alt="The Sunset ending: the camera glides out over the ocean at sunset, with palm-lined coves and the neon words Stream starting soon.">
<p><b>Sunset.</b> To end the stream, the camera glides from the beach out over the ocean into the sunset, live in
3D, with the chatters still in the shot. It can also play in reverse, back to the beach.</p>
</td>
</tr>
</table>

---

## 🌙 A stream night

```mermaid
flowchart LR
    A["🍸 The club<br/>chat walks in,<br/>dances, hangs out"] -->|"To the beach"| B["🏖️ The beach<br/>bonfire, towels,<br/>the sea"]
    B -->|"Sunset"| C["🌅 Sunset<br/>the camera flies<br/>out over the ocean"]
    C -->|"Reverse Sunset"| B
    B -->|"Back to the club"| A
```

1. **Before and during the show**, the club runs on its own. A camera director follows new arrivals and busy corners,
   and a show starts now and then.
2. **To the beach.** When the stream heads outside, one button scrolls the camera down to the beach. The chatters
   walk down after it, and anyone new arrives straight on the sand.
3. **Sunset.** At the end, the camera flies out over the ocean while the title reads "Stream ending" (or "Starting
   soon", or nothing).
4. **Back again.** "Reverse Sunset" retraces the flight to the beach, and "Back to the club" brings everyone upstairs.

---

## ✨ What's in it

| | |
|---|---|
| 💬 **Two chats in one room** | Destiny.gg and Kick chatters walk in side by side. Name tags have a blue outline for DGG and a green one for Kick. |
| 🪞 **The look** | A 3D club in the style of chunky pixel art, with over-the-top wet reflections on every surface. It renders at 1080p by default, and can go up to 1440p or 4K. |
| 🧹 **Jannies** | Moderators never party: a mod's message brings in a mopping penguin with their name. A few are always on duty. |
| 🕺 **Dance floor** | Party lights on the beat: dance emotes pile onto the floor (or round the beach bonfire) and land their moves on the music. |
| 🎉 **Shows** | Dance party, limbo, conga line, PEPE Dan vs YEE Mouton, a chat-voted quickdraw, re-education, a janny spill, a party yacht and a coconut cart (full list below). |
| 👑 **Big arrivals** | The "Dear Vice Leader" (MrMouton) and the "Dear Leader" (Destiny) get a spotlight and a crowd that turns to salute. Supporters and VIPs glow and grow. |
| ♿ **Yee in their true form** | Yee emotes roll around in wheelchairs, with wheels that turn as they go (one checkbox turns it off). |
| 🌴 **A living room** | The black cat runs the bar with the sheep, the DJ spins, doors open as people pass, palms sway in gusts of wind, rain comes and goes, and seventeen 3D vehicles roll down Ocean Drive, from a bouncing lowrider to the Dear Vice Leader's limo. Spark fountains by the DJ, moving spotlights, lamps on the tables, fizz at the bar, moths at the street lamps, butterflies and sprinklers in the park, kites and flags on the beach. |
| 🎞️ **12 scene filters** | Neon lines, comic book, heat camera, starry night, a flooded club and more: each redraws the whole 3D scene, with an optional timer that changes them. |
| 🎛️ **Control panel** | Run everything from a second browser window or a phone: the beach, Sunset, shows, the camera, who walks in and how they look. |

<details>
<summary><b>All the shows</b></summary>

| Show | What happens |
|---|---|
| **Dance party** | The sheep drops the beat: the floor flashes and people pile onto the dance floor. At the beach, up to twelve dance round the bonfire. Also plays by itself every 12-20 minutes. |
| **Limbo** | A limbo bar on the dance floor (or on the sand); a chatter bends under it and is named champion. |
| **Conga line** | A PepoTurtle leads a conga line twice round the dance floor on the 1-2-3-kick (club only). |
| **PEPE Dan vs YEE Mouton** | A PEPE wearer and a YEE wearer argue, then a dust-cloud fight; the screen names the winner. |
| **Quickdraw** | Chat has 30 seconds to vote PARDNER or YEEHAW with emotes; every vote throws a snowball (or fires a shot, outside the holidays). Then the camera goes down to the two and rides along with the one that decides it. In the club and at the beach. |
| **Reeducate** | A YEE wearer rots, bursts and comes back as the matching Pepe: "PEPE WINS". The panel can pick who. |
| **/die** | Someone types /die in DGG chat and dies the way chat says: stomped by a dino, under a piano, by lightning or in a shark that comes through the floor. A ghost, an F from the people around, a gravestone. They are gone until they chat again. Not on the panel: chat starts it. |
| **Kiss Cam** | Two pink spotlights sweep the crowd and stop on two chatters. If both type a kiss, the camera goes down to them for it; if not, the trombone plays. |
| **Glorp** | A UFO takes somebody from wherever they are and brings back Glorp. |
| **Fireworks** | Over the skyline, behind the windows and mirrored in the sea: for big gifts, New Year in Miami, a Quickdraw win, or from the panel. |
| **Welcome** | The DJ sheep hypes from the decks ("WELCOME TO THE CLUB!"), or the lifeguard calls from the tower at the beach. |
| **Dear Leader arrives** | A spotlight at the door, a golden glowing arrival, and the crowd salutes. |
| **Janny spill** | Someone drops a drink, someone slips, and a janny comes to mop it up. |
| **Party yacht** | A yacht sails past the beach with chatters on deck; waders wave in its wake (beach only). |
| **Coconut cart** | A vendor pushes a cart onto the sand calling "COCO FRÍO!", and chatters queue for coconuts (beach only). |

</details>

---

## 🚀 Try it in 3 steps

**1. Get it** (you need [Node.js 22 or newer](https://nodejs.org); nothing else to install)

```bash
git clone https://github.com/reothrowaway/anything-else-club.git
cd anything-else-club
```

**2. Start the server**

```bash
node club/server.mjs 18772
```

**3. Open the club** at <http://127.0.0.1:18772/?everyone=1>

That's it. The server reads Destiny.gg chat and the Kick channel's public chat by itself, so people start walking in
as soon as they type. Open the control panel at <http://127.0.0.1:18772/control.html>, or press **Alt+C** on the club
page.

> **On stream:** in OBS, add a **Browser** source with the club's address at **1920×1080**. The page keeps itself at a
> steady 30 fps (you can pick 60 or uncapped in the panel).

`?everyone=1` lets everyone who chats walk in. The server only listens on your own PC (127.0.0.1).

---

## 🎛️ The control panel

<p align="center">
<img src="docs/images/control-panel.jpg" alt="The club's control panel: the Now card with an Activate dance floor button, then cards for Club, beach and Sunset, Shows and Camera, each button with a line of help." width="90%">
</p>

The panel changes the club live, for every open copy of the page. Every card says what it does and where it shows
(club, beach or both), and every control has a line of help:

- **Now**: which club pages are open and what each is showing, plus **Activate dance floor** (the house
  lights go down and the dance floor lights the club, in three looks that take turns; dance emotes bring chatters onto
  the floor or round the beach bonfire)
- **Club, beach and Sunset**: go to the beach, back to the club, Sunset and Reverse Sunset, the Sunset title
- **Shows**: automatic shows on or off, or play one now
- **Camera**: the director, how close it zooms, follow a chatter
- **People**: who walks in, how many at once, emote size, name tags, Yee wheelchairs
- **VIPs and supporters**: a table of VIPs (name, DGG or Kick, their default emote)
- **Jannies, Light rain, Look, The big screen, Graphics (resolution, frame rate, reflections), Cinema filters**
- **Test**: fake a sub, gifted subs, a donation or a poll to see how the club reacts
- **Bring someone in or make them talk**, **Pages** (reload, empty the club, reset) and an **Activity log**

On the hosted clubs the panel asks for a password once per browser. On your own PC it is open.

---

## ⌨️ Keys and options

<details>
<summary><b>Keyboard shortcuts on the club page</b></summary>

| Key | Does |
|---|---|
| **Alt+C** | Open the control panel in its own window |
| **Shift+F** | Cinema filters menu |
| **Shift+P** | Next render resolution: 1080p → 1440p → 4K → 960×540 (live, no reload) |
| **F** / **R** / **W** or **Esc** | Camera: next arrival / someone random / wide shot |
| **D** / **T** | Director on or off / stop the current show |
| **Tab** | Free-fly camera (hold the right mouse button to look, WASD to move) |

</details>

<details>
<summary><b>Page options</b> (add them to the address, for example <code>?everyone=1&amp;names=never</code>)</summary>

A value on the address wins over the panel.

| Option | What it does |
|---|---|
| `everyone=1` | everyone who chats walks in |
| `names=always\|auto\|never` | name tags |
| `px=1\|0.75\|0.5\|2` | render resolution: 1080p (default), 1440p, 4K, 960×540 |
| `fps=30\|60\|0` | frame rate cap (0 = uncapped) |
| `director=0` | no automatic camera |
| `size=125` | emote size in % |
| `max=120` | most chatters in the room (default 40, up to 150) |
| `jan=2` | jannies always on duty |
| `wheelchair=0` | Yee emotes walk |
| `beach=0`, `beachsecs=15` | no beach / length of the trip down |
| `ending=video` | the old pre-rendered Sunset movie instead of the live one |
| `label=0`, `hint=0` | hide the page label / the "Alt+C opens the control panel" hint |
| `dgg=0`, `kick=0` | leave out one of the chats |

</details>

---

## ❓ FAQ

<details>
<summary><b>Do I need to log in to Kick or Destiny.gg?</b></summary>

No. The server reads both chats the way a logged-out viewer would. No keys, tokens or accounts.
</details>

<details>
<summary><b>Can I see it without a stream or chat going?</b></summary>

The club only shows real chatters, so it fills up as people type. Destiny.gg chat is busy most of the day, which is
usually enough to see it come alive within a minute or two.
</details>

<details>
<summary><b>Does it need a strong PC?</b></summary>

It is a WebGL page drawn by your graphics card. It is tested at the default 1080p and 30 fps next to OBS on an entry
level gaming GPU (an RTX 3050). For a lighter load, pick 960×540 with Shift+P or `?px=2`.
</details>

<details>
<summary><b>Where is the old 2D pixel-art club?</b></summary>

Since 12 Dec 2026 the 3D club is the default. The original pixel-art club is kept for reference at `/classic.html`.

<img src="docs/images/classic-club.jpg" alt="The original 2D pixel-art club: the same neon Miami club drawn as flat pixel art." width="70%">
</details>

<details>
<summary><b>Is this official?</b></summary>

No. It is a fan project for the Anything Else? stream. The show, its hosts and its mascots (the sheep and the black
cat) belong to their owners.
</details>

---

## 🛠️ For developers

<details>
<summary><b>How it's built</b></summary>

```text
club/
  3d-test.html      the club page (served at /): the 3D club, three.js
  3d-*.js           its parts: crowd and director, beach, Sunset ending, shows, party lights, reflections, wheelchairs …
  server.mjs        the one server: page files, DGG + Kick chat, emotes, panel settings and commands
  control.html      the control panel
  index.html        the original pixel-art club, kept at /classic.html
  art/              3D models (club3d-*, beach3d-a, ending3d-b) and the art packs they use
  vendor/three/     the three.js files the page loads (MIT)
  deploy/deploy.sh  hosting
shared/             chat and emote code shared with DinkDonk Cinema (core.js, base.css, emote data)
tools/              test and measuring scripts (headless Edge, real chat)
briefs/, NOTES-*.md design and art job briefs and notes
AGENTS.md           the rules every agent working on this follows
PROGRESS.md         the project log, newest at the bottom
```

- **No build step, no dependencies.** Plain HTML and JavaScript modules, and a Node server that uses only built-in
  modules.
- **The art** is made in **Blender** and exported as 3D models plus texture packs. Every pack has a `checksums.json`
  with the SHA-256 of each file, and `.gitattributes` turns off line-ending conversion, so files stay byte-exact.
  The Blender scenes and drafts are too big for the repo and stay on the build PC.
- **One shared room.** The server keeps settings and commands, so every open copy of the page (OBS, a browser, a
  phone) shows the same club.

</details>

<details>
<summary><b>Hosting it on a server</b></summary>

`club/deploy/deploy.sh` builds `dist/club-web` (only the files the page loads, with a SHA-256 list) and puts it on a
Linux server as a systemd service behind Caddy, on its own HTTPS name:

```bash
bash club/deploy/deploy.sh [host] [ssh key]               # the club
INSTANCE=testclub bash club/deploy/deploy.sh [host] [key]  # a second, separate copy (own room, settings and panel)
BUILD_ONLY=1 bash club/deploy/deploy.sh                    # just build the bundle
```

The server checks every uploaded file against the SHA-256 list and keeps the previous build next to the new one. The
panel password is never stored in the repo: `deploy.sh` reads it from a private file next to the project and sends
only its SHA-256. The live-chat stream (`/kick/events`) answers with `Content-Encoding: identity`, because Caddy would
otherwise compress it and hold every message back.

</details>

<details>
<summary><b>Testing</b></summary>

There is no unit test suite. Changes are checked on a local server with **real chat** (`?everyone=1`), never with
fake chatters, in headless Microsoft Edge driven over the DevTools protocol: screenshots and recordings, clipping
audits, and frame-time measurements during camera moves, the beach trip and Sunset. The scripts are in `tools/`;
`tools/edgeguard.mjs` makes sure no test browser is left running.

</details>

---

## 🤖 How it's made

The club is designed and built by AI agents working together for the project owner. **Claude** (Anthropic) plans the
work, writes the page and server code, runs the tests and reviews. **GPT-6.3 Astra** (OpenAI, through the Codex CLI)
does design and art: it researches real references, drafts concepts with ImageGen, then builds and renders them in
Blender. Every art job is checked by an independent reviewer before it goes live. [`AGENTS.md`](AGENTS.md),
`briefs/` and [`PROGRESS.md`](PROGRESS.md) hold the rules, the job briefs and the full history.

## 🙏 Credits

- The **Anything Else?** show, its hosts and its mascots belong to their owners. This is an unofficial fan project.
- Emotes load live from Destiny.gg, Kick and 7TV and belong to their creators; none are stored in this repo.
- Chat and emote code adapted from [**DinkDonk Cinema**](https://github.com/reothrowaway/dinkdonk-cinema), the
  project this club grew out of.
- 3D rendering by [three.js](https://threejs.org) (MIT).

<div align="center">
<br>
<img src="docs/images/sunset-wide.jpg" alt="The Sunset ending over the ocean." width="70%">
<br>
<sub>Anything else? 🌅</sub>
</div>
