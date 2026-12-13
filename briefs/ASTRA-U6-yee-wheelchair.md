# ASTRA-U6: Yee emotes ride a wheelchair (Easter egg)

Owner, 13 Dec 2026: "We will implement a small Easter egg, a specific set of emotes will go around the club and the
beach and everywhere on a wheelchair. Um, so you need to like design the wheelchair. Ideally, it would be 3D, right?
Because you need to point to every direction. So Astra needs to design this, and only ye emotes will go on the
wheelchair."

Read `AGENTS.md` (this folder), `../standby/AGENTS.md` (the design workflow under "Model assignments for art") and the
newest entries of `PROGRESS.md` first. You work in `wt/u6` on branch `astra-u6` (from main fe3e41f+). Page: the 3D club
(`club/3d-test.html`, `club/3d-*.js`, three.js r187). Don't touch the classic club (`club/index.html`, `club/beach*.js`).

## What to build

1. **Who rides.** Every chatter currently wearing a Yee emote rides the wheelchair instead of walking: any emote name
   matching `/yee/i` (DGG today: ComfYEE, nathanYee, TeddYEE, YEE, YEEHAW, YeeLaugh, YeeMODS, YeeSmug; Kick/7TV names
   with "yee" count too). When a rider's next message switches them to a non-Yee emote they get out and walk; a walker
   who switches to a Yee emote gets a chair. Jannies (cpMOP penguins) never ride. It's an Easter egg: no text, sign,
   announcement or panel setting needed (a `?wheelchair=0` URL switch to turn it off is fine).
2. **A real 3D wheelchair**, a model in the scene, not a sprite, so it faces every direction: it turns to the rider's
   travel heading, the rear wheels roll with the distance travelled (no skating), the front casters trail/swivel into
   the direction of travel, and it stops still when the rider stands. Parts: frame, sling seat and backrest, two big
   rear wheels with spokes and push rims, two small front casters on forks, armrests, footrests, push handles. Small and
   cheap: low poly, one shared geometry/material set, instanced or pooled, no per-frame allocations, GLB (or code-built
   geometry) under `club/art/wheelchair-a/` with a SHA-256 manifest like the other packs, a few hundred KB at most.
3. **The rider**: the emote cutout sits in the seat at the same size as a standing chatter's emote (owner's emote
   size setting still applies), lower by the seat height; costumes, Santa hats, supporter glow, name box, speech
   bubbles and the chat ring keep working and stay attached (ring under the chair). It must read at 1080p at the
   club's default zoom and in director close-ups.
4. **Everywhere**: the club (walking routes, door queue, tables and booths: a rider parks the chair at the table instead
   of taking a stool, the dance floor: a spin or small wheelie on the beat with the U4 party lights), the beach (the
   sand, the bonfire ring, the shows) and Sunset (`club/3d-ending.js` carries the walkers; the couple's Yee slot rides
   too). Where a route needs steps (bar steps, any stairs between the club and the beach, the lifeguard tower ladder),
   don't let the chair float up steps: pick reachable spots for riders, or give a short believable move, and list what
   you excluded. Riders don't wade, swim, paddleboard or take lifeguard duty. Shows (PEPE vs YEE, limbo, conga, etc.)
   must still read; a rider in a show rides through it, or the show uses another performer: your call, report it.
5. **Taste**: affectionate and fun (smooth rolling, a little wheelie or spin now and then), never mocking: no crashes,
   no tipping over, no hospital or injury gags.

## Design workflow (owner's standing rule)

1. **Research online first**: start with a Google Images search of the owner's word "wheelchair", then photos of each
   part (rear wheel with push rim and spokes, front caster and fork, sling seat/backrest, footrests, armrests, frame
   from the side and top), plus beach wheelchairs (balloon tires) for reference. Link the sources in `NOTES-U6.md`.
2. **ImageGen drafts** from those references, framed like the club's fixed camera at chatter size, a Yee emote seated,
   in the club's pixel look (960x540 native, nearest-neighbor, exaggerated reflections).
3. **Blender**: build the chosen draft as an editable model (`.blend` kept local, not committed) and render it from the
   club camera. Show three labeled images in order: **1. today** (a Yee walker in the club now), **2. the ImageGen
   draft**, **3. the Blender/in-page render**.
4. Claude gets an independent Opus review of 3 vs 2 at the size the chair has in the room; you fix until it passes.

## Must stay the same

Every other walker, the jannies, the U4 party lights and lights-off look, the Sunset camera and its 2% close-up fade,
the beach and club occlusion (riders pass behind the tower rail, palms, bar etc. like walkers), 30 fps at 1080p with
40+ chatters, 1440p/4K still working. No page errors.

## Testing and rules

- Real chat only (`?everyone=1`, never `?demo=1`). Your ports 18780-18782, and your own `CLUB_STATE` folder (don't use
  `club/data/state`, it is the local live server's). If no Yee chatter is in chat, use the panel's "Make someone talk"
  with a Yee emote message on your own test server to put one on a real chatter (owner-approved behaviour).
- Headless Edge only through `tools/edgeguard.mjs`; stop your servers and browsers by exact PID when done.
- No computer use, no secrets in files, write only inside `mrmouton/wt/u6`. Check Codex weekly usage
  (`bash ../../../standby/roxy3d/tools/codex-usage.sh`) and stop at a clean point at 90% used.
- Deliverables: the three labeled images, a ~20 s real-time 1080p clip in the club and one at the beach with riders
  moving, turning and stopping, fps with chatter count, `NOTES-U6.md`. Commit on `astra-u6` (code + the chair pack, not
  QA files). Don't push, merge or deploy.
- End with a STATUS line.

## Addendum (owner, 13 Dec 2026, sent as a follow-up)

1. **Who rides = the owner's Yee side**, from his own Yee -> Pepe emote map: any emote name matching `/yee/i` plus
   `diNoThanks`, `diNOWAY`, `FeelsPeekMan`, `KYEK`, `YAM`. Main already has this set for the Sunset couple in
   `club/3d-beach.js` (`isYee`, 4b… "Sunset couple: Yee and Pepe sides"); use one shared definition for both.
2. **A panel setting** (owner: "an option on the control panel that says ye emotes in the true form. It will be ticked by
   default ... if a user ever unticks it, instantly the wheelchairs get removed and the emotes go back to normal"): a
   tickbox **"Yee emotes in their true form"**, on by default, a server setting like the others in `club/server.mjs`
   `CTL_DEFS` (boolean, default true) and `club/control.html`. Unticking it removes every chair at once (no fade-out
   wait) and the riders stand and walk as normal emotes; ticking it again seats every Yee rider again. The page applies
   it live through the settings stream, like the other switches. `?wheelchair=0` may stay as a URL override.
