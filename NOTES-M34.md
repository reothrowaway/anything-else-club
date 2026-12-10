# M34 · Club shows, rain and camera at the beach

10 Dec 2026 · Codex session `01a260ac-32de-7430-8f3f-0575e8e27327`

The review page is [/club/index-m34.html?everyone=1](http://127.0.0.1:18785/club/index-m34.html?everyone=1) when the local QA server is running. It needs [beach-m34.js](club/beach-m34.js) and [shows-m34.js](club/shows-m34.js). The initial copies came from `531e749`. The QA page also includes the two subsequent `a8e65aa` changes for VIP object rows and Kick emotes supplied by the panel.

## What plays on the beach

| Panel event | Beach action | Owner recording |
| --- | --- | --- |
| PEPE vs YEE | The two costumed leads meet on the open east sand above the frisbee cones. Spectators form a horseshoe. The dust cloud, winner and stunned loser use the club choreography. | [Fight](drafts/m34/fight.mp4) |
| Quickdraw | PARDNER and YEEHAW face each other across that clearing. The crowd gathers for HIGH NOON, the tumbleweed, DRAW and BANG. | [Quickdraw](drafts/m34/quickdraw.mp4) |
| Reeducate | The camera goes to a beach YEE wearer. The burst reveals PEPE at that person's feet. A manual run can borrow a costume for a missing role. | [Reeducate](drafts/m34/reeducate.mp4) |
| Dance party | Up to twelve people dance around the bonfire to an original kick, bass and mallet instrumental on the page's BPM clock. The line is **THE BONFIRE BEAT**. | [Bonfire party with audio](drafts/m34/party.mp4) |
| Limbo | The posts and crossbar stand on the sand between the court, towels and fire. The dancer leans, passes under the pole, stands and receives the beach champion caption. | [Limbo](drafts/m34/limbo.mp4) |
| DJ sheep welcome | The duty lifeguard calls **WELCOME TO THE BEACH!** from the tower. The nearby crowd turns and cheers. This is the beach version of MrMouton's welcome. | [Lifeguard welcome](drafts/m34/vice.mp4) |
| Dear Leader arrives | The spotlight follows the park path down to the sand. The arrival turns west at the ladder to meet the crowd above the court. The manual preview uses the existing sheep performer. Destiny's arrival uses his walker. | [Dear Leader](drafts/m34/leader.mp4) |

[Landing view in light rain](drafts/m34/beach-rain.png)

## Implementation

| File and functions | Change |
| --- | --- |
| `index-m34.html` · `beachShows`, `showName`, `showCandidates`, `fillRole` | Select the venue and eligible actors in the existing show director. The beach uses people present on its sand. Automatic duels still require the appropriate emote wearers. A panel request can fill missing roles with temporary costumes. |
| `showCast`, `showRelease`, `gatherBeach`, `crowdReady`, `beachCaption`, `floatAt` | Route performers and spectators to marks, arrange a horseshoe with the foreground open, face the audience inward, display beach captions and make reactions readable in the show shot. The two duelists get their own role labels. |
| `SHOWS` · `cast`, `start`, `step`, `end` for the seven entries | Apply the venue-specific directions above while sharing the original timing, costume changes, outcomes and event queue. A winner, greeting or champion caption belongs to its show. Deferred cheers check that the same show is still running. |
| `startShow`, `stepEvents`, `endShow`, `runCmd` | Run queued and scheduled shows at either settled venue. Keep the existing small-show and party clocks. A show owns its camera while playing. Ending a show also hands back its audience. The panel acknowledges the venue's event name. |
| `stepWeather`, `tick`, `stepMotion` | Advance the weather and its time-based fade on the page tick. The hidden club art can continue its less frequent warm paints. A single rain level drives the original club sheets and the native beach drawing. |
| `beach-m34.js` · `prepareRain`, `drawRain`, `draw` | Generate a deterministic field once. Draw visible sunset-colored drops and sea/wet-sand rings on the beach canvas before foreground depth masks. Drops are 2–4 native pixels with motion sampled at 12 Hz and speeds of 18–32 native pixels/s. The top strip fades in where the park meets the club art. |
| `buildShowPaths`, `showDetour`, `stageWalk`, `showPoint`, `showCenter` | Derive walkable show marks and paths from the installed pack's activity spots, shore and obstacle polygons. Stage travel avoids the stairs, umbrellas, volleyball equipment, tower and fire. |
| `holdForShow`, `releaseFromShow`, `B.show`, beach walker step | Release the prior reservation when a show takes an actor. Ordinary beach activities yield until that actor is released. Reclaim the former spot if free or reserve a new one and walk there. A temporary arrival performer leaves when the scene ends. |
| `beginLimbo`, `clearLimboLane`, `limboReady`, `endLimbo` | Reserve the bar and its approach during the beach event. Crossers detour, people whose destinations occupy the lane yield, and the contestant waits for it to clear before bending. On completion or interruption, release displaced residents and restore ordinary routing. |
| `beachCameraCommand`, `busyGroup`, `peekBeach`, `stepBeachCamera`, `B.camAt` | Reuse the director's follow, spot, zoom and show targets. Next waits for a new beach arrival. Dance maps to the fire, DJ to the tower, and bar to the visible cafecito cart or the fire. Jukebox, screen and talk target the densest nearby group. Wide eases back to the landing view. |
| `stepDirector`, `directorArrival`, `B.autoCamera`, keyboard handler | Share the panel's Auto director and interval with the landed beach. Keep the 35% scenic-peek choice, seven-second shot, next-arrival wait and 45-second fallback in a quiet room. Manual Next takes priority. F, R, W and Escape use the same local targets as the panel. |
| `go`, `beginTrip`, `playEnding` | Release the show before either trip or the ending takes control. A close shot eases to the ending's first-frame landing. Travel and movie playback keep their dedicated cameras. |
| `shows-m34.js` · `limbo`, `partyMusic`, audio unlock and visibility handlers | Reuse the existing limbo pieces with beach depth ordering. Synthesize the party mix from the dance clock, suspend it when the page is hidden, and stop scheduled notes on release. Ordinary browsers that restrict autoplay need a trusted interaction with the club page or an autoplay permission. |

## Panel handoff

The existing edited `sheepWelcome` line works at both venues. For distinct editable defaults, add the following entries to `TEXT_DEFAULTS` in `club/server.mjs` and to the named `TEXT_GROUPS` rows in `club/control.html`. The server validates keys against those defaults. The candidate already reads each key.

| Group | Key | Default | Suggested panel label |
| --- | --- | --- | --- |
| Arrivals | `beachWelcome` | `WELCOME TO THE BEACH!` | Lifeguard's beach welcome |
| Dance party and limbo | `beachParty2` | `THE BONFIRE BEAT` | Beach party subtitle |
| Dance party and limbo | `beachLimboChamp2` | `LIMBO CHAMPION OF THE BEACH` | Beach limbo champion subtitle |

For venue-neutral panel copy, use “DJ / lifeguard welcome” for `EVENTS.vice` and “Limbo” for `EVENTS.limbo`. In `EVHELP`, explain that the lifeguard greets the beach and the limbo pole follows the venue. The panel can keep sending the existing identifiers.

## Verification

The local server ran on 18785 and headless Edge on 18786 with `tools/edgeguard.mjs`, an isolated profile, isolated server state, a 1920×1080 viewport, device scale factor 1, the default 30 fps page cap and `?everyone=1`. The QA page loaded pack-m and beach-j. The seven manual shows were started by clicking the event selector's button in the actual local control document. Other commands went through the panel's HTTP endpoint and were matched to the page's acknowledgement sequence.

- **Shows and release.** All seven reached their normal end on the beach. The revised full run received 198 DGG messages. The fight and Quickdraw each released ten resident actors and spectators to ten distinct spots. Reeducate released one, the party twelve and the manual Dear Leader arrival eight resident spectators. The lifeguard speaks from the tower and requires no resident reservation. The named-arrival path was also checked separately using an existing real walker, who reached the salute and recovered a beach spot. The shared welcome text was changed through settings and appeared in the tower bubble. [Show phases](drafts/m34/checks/1796919584677/show-samples.jsonl) · [Spot recovery](drafts/m34/checks/1796919584677/release.jsonl)
- **Timers, rain and interruption.** Advanced the ordinary small-show, party and shower deadlines in the isolated page without changing elapsed time or casting rules. The two full passes selected a fight and limbo respectively, then a party. Observed the automatic shower fade in and out, used Start and Stop during both directions of travel, and captured the fully wet landing. The ending interrupted a running party, released its cast, and played the real video. Going up interrupted the tower welcome. Going down interrupted a club party. [Revised run](drafts/m34/checks/1796919584677/checks.jsonl) · [First pass](drafts/m34/checks/1796919082568/checks.jsonl)
- **Camera.** Random, named follow, missing-name feedback, all six peeks, next real beach arrival and wide passed. Bar selected the bonfire from these views because the cafecito cart was outside the frame. The settled landing center was (960, 2232) at 1.25×. For the Auto director, isolated the existing random turn decision and advanced its deadlines. Verified a scenic peek and expiration, follow after the quiet interval, director-off behavior, show priority, manual interruption and a club shot after returning. [Panel acknowledgements](drafts/m34/checks/1796919584677/acks.jsonl) · [Mapped spots](drafts/m34/checks/1796919584677/camera.jsonl) · [Automatic director](drafts/m34/checks/1796919984465/director.jsonl)
- **Club regressions.** Ran all seven shows to completion inside the club and repeated the suite on the final files. Checked the fight result, Quickdraw payoff, Reeducate burst, six limbo phases, camera commands and acknowledgements. The final club run received 41 DGG messages and reported zero console errors, warnings or JavaScript exceptions. [Final club checks](drafts/m34/checks/1796920394413/checks.jsonl) · [Final club commands](drafts/m34/checks/1796920394413/acks.jsonl)
- **Recording format and sound.** FFmpeg verified 1920×1080 H.264 at constant 30 fps for all seven MP4s. The recorder uses browser frame timestamps, so a frame is held when Edge supplies fewer than 30 source frames per second. The party clip includes the page's actual 48 kHz stereo mix. Its decoded low-frequency pulse recurred every 510 ms, about 117.6 BPM against the configured 118 BPM. Other shows use the club's silent choreography. [Media measurements](drafts/m34/checks/media.json)

**Coverage limits.** Kick subscribed and supplied zero messages during the 198-message run. The two chat inputs share the resident, staging and camera code. Neither host sent an observed VIP message in that run. Their chat triggers were traced in the regular/mod handlers and the venue-specific performances were exercised separately. These recordings use headless Edge; they do not measure OBS stream-load performance. The beach's landing, trip and ending retain their own framing. Idle beach music is outside the party.

## Independent screening and revisions

GPT-6.1 Terra decoded every complete recording with FFmpeg, sampled throughout at one frame per second and inspected stream-size action frames. The first fight and Quickdraw were too close to the tower stairs. The first leader celebration also left the performer partly behind the tower. The revised duels moved to open sand above the east frisbee cones and gained role labels. The leader now turns west off the park ladder. The reviewer confirmed the leads, crowd and results were visible, and that the longer tails showed the camera return to the landing. The relative size of a chatter's own emote still varies, particularly in Quickdraw. [Revised fight](drafts/m34/review/fight-final-03.png) · [Revised Quickdraw](drafts/m34/review/quickdraw-final-03.png)

A later limbo clip exposed an ambient chatter crossing directly in front of the bent contestant. The final run reserved the lane, observed **zero intrusions across 251 page frames** of windup, bend, hold and exit, and verified nine distinct reservations after normal release. A second run of the event was interrupted with a camera command and recovered the participants and props. Terra inspected the final crossing at eight frames per second as well as full-resolution key frames. The performer stayed visible, including when a small gull passed near the set. [Final crossing](drafts/m34/review/limbo-reserved-04.png) · [Clearance probe](drafts/m34/checks/1796920234763/clearance.jsonl) · [Interruption check](drafts/m34/checks/1796920234763/checks.jsonl)

**Review tools.** `tools/m34-browser.mjs` owns the server, Edge, diagnostics and cleanup. `node tools/m34-check.mjs all` runs the beach matrix and records the events. `node tools/m34-check.mjs club` runs the club regression pass. `node tools/m34-director.mjs` exercises the director decisions. `tools/m34-record.mjs` captures the page and its instrumental. `node tools/m34-media-check.mjs` checks the resulting files and measures their audio. All commands are run from the project root.

## Handoff to Claude

The local candidate passed JavaScript parsing. The revised beach matrix, automatic-director run, final limbo pass and final club regression produced zero JavaScript exceptions, console warnings or errors. The first prototype run logged a missing favicon. The reviewed QA page includes an empty favicon, and the final runs produced no browser error log entries. All eight local sessions removed their profiles. The final process check found zero M34 Edge processes and zero listeners on 18785 and 18786. [Beach cleanup](drafts/m34/checks/1796919584677/cleanup.jsonl) · [Final cleanup](drafts/m34/checks/1796920394413/cleanup.jsonl)

The candidate is local to `mrmouton` on `main`. Its live-file base is compatible with `a8e65aa`; `06aabc5` changed the progress log only. Claude owns promotion, script-name updates and shipping. M34 made no commits, pushes or deployments.

| Candidate | SHA-256 |
| --- | --- |
| `club/index-m34.html` | `4f700dacc8995600a4d287d614e147137aeb1767a4002c7e2cfa285f0694b0f4` |
| `club/beach-m34.js` | `4fd96059b015b49d38dd483eb05e52a3d8a928972a235a0e44eedf38a6355415` |
| `club/shows-m34.js` | `742d3bec48c5dd98a84fb417cb9dcc6eaa88cdafbd38c4ac3e6a8f291bc5fd38` |
