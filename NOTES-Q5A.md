
# Q5A • 3D shows and chat interactions

12 Dec 2026 · Session `01a2696e-125c-7902-9f24-02f55c6a500f` · Branch `astra-q5a` from `e1cdb53018fd429f015cf9ca8b0e67abefa96b40`

## Git handoff

Committed by Claude (12 Dec 2026) after the sandbox refused it. The eight Q5A files passed `git diff --cached --check`. The sandbox refused `git commit` with permission denied creating `.git/worktrees/q5a/index.lock`. Per the brief's handoff instructions, the changes are uncommitted on `astra-q5a`. The recordings and logs remain outside the index.

## What changed

- `club/3d-shows2.js` ports the regular club's L3 and L5 code from `index.html`. It matches names by source first, dispatches free jannies, counts bursts and spikes across chats, and runs PepoTurtle's conga and the spill. The conga uses the small-show rotation and dance combos. The spill uses the regular spike threshold and cooldown. Its wet-floor sign temporarily blocks the walk mask and navigation grid.
- `club/3d-shows-beach.js` ports the corresponding routines from `beach.js`. It runs the walk-over and rake calls, the separate crowd ball, the yacht and the coconut cart. The yacht waits for the paddleboarder, boards real passengers and holds the show director through their return. The cart reserves spots at both stops and yields to beach shows. The sheets use the existing 3D mirror layer. Deck and vendor depths account for that layer placing a cutout at the bottom of its sheet.
- `club/3d-crowd.js` connects the chat, group, janny, movement, director, panel, overlay and interruption hooks. The existing event interrupt handles Restart without changing the camera reset code. `club/3d-beach.js` connects the beach pack, reservations, call holds, splash and frame step. `club/3d-screen.js` clears only the conga's own cue. `club/3d-test.html` styles the call plates.
- `club/control.html` distinguishes the 3D Quickdraw vote from the regular duel and explains the 30 seconds, PARDNER vs YEEHAW, repeats and tie coin flip. No changes to the regular page, art packs, Q5B camera, ending, shaders, mirror, aura or Quickdraw code.

## Evidence

Local headless Edge through `tools/edgeguard.mjs`, `/club/3d-test.html?everyone=1`, isolated state on ports 18780 and 18782. All panel requests went through the server. No synthetic chat. The clips below are 1920×1080 with timestamped captures encoded at 30 fps. Capture rates varied. All media and traces stay in ignored `qa-out/` because they show public chat.

| Video in `qa-out/` | What was checked |
| --- | --- |
| `conga.mp4` | Panel start, gathering, two laps, a bystander joining, seven followers at the kick, marquee and release. |
| `spill.mp4` | The spiller slipped, a janny brought the sign, mopped, picked it up and left. The event took 36 seconds. A stale still before the command was trimmed. |
| `yacht.mp4` | Three passengers from boarding through the pass, wake, reflection and return. The full paddleboarder wait is in `pass1/yacht.mp4`. |
| `cart.mp4` | Both stops, a live chatter queued after each call, two coconuts served, a bystander stepped aside, vendor and five layers cleared. |
| `walk-over.mp4` | The regular L3 test hook selected two real occupants. The speaker walked over and the pair talked side by side. |
| `janny-call.mp4` | The L3 call hook sent a free janny to a real occupant. The trace shows approach, mopping and release. |
| `crowd-ball.mp4` | The regular beach test hook started a round with real occupants. A separate live combo also started a 20-hit round that ended in the surf. |

- `pass1/` contains the first recordings, traces, acknowledgments and console results. Restart was checked during gathering, mopping, a cart stop and sailing. The event actor flags, beach show holds and mirrored life sheets cleared. All four wrong-room requests explained where they play.
- `pass2/` checked the seven existing panel shows through start and Restart, a spill queued during conga, and a trip during mopping. The walk grid and edge checksums changed under the sign and matched the original values after departure. The first wide ball retry missed its eligible crowd window.
- `pass3/` supplied the wide crowd-ball clip after waiting for more beach arrivals. It shows the separate volleyball and the full 20-hit round. Both beach call hooks reached their talking or mopping phase. Returning to the club cleared a rolling cart and a waiting yacht. The last two passes used the revised group switching, shared line counter and guards for delayed reactions and interrupted orders. The full four panel show videos are from the first pass.
- The three console captures have zero errors or warnings. The panel logs have no unknown-show or failed replies. Decoded all seven clips and inspected sampled frames. Both local Node servers and the guarded Edge sessions were stopped. No listeners remained on 18780–18784.
- `node --check` passed on each changed JS file and the inline JavaScript extracted from the HTML. The 3D page's inline import map is JSON. `git diff --check` passed.

## Coverage limits

DGG supplied live messages. Kick subscribed but no incoming Kick messages were observed. The automatic rotation, a natural dancing-emote conga and a natural spill spike were not forced. No OBS, hosted, or merged Q5B visual check. Beach cutouts in this checkout still show the darker colors identified in QA4. Review the combined result after Q5B's mirror changes. No push, merge, deployment or `PROGRESS.md` edit in this job.
