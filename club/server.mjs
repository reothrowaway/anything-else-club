// Anything Else? club: prototype server (6 Dec 2026). Binds 127.0.0.1 only.
//   node club/server.mjs [port]           default 18772 (Claude's test range 18771-18779)
// One process does everything the page needs, no relay or packages:
//   /                      -> club/3d-test.html, the 3D club: the default club page (owner, 12 Dec 2026: "from now on,
//                             the 3D club will be the default one")
//   /classic.html          -> club/index.html, the regular (2D) club, kept for reference
//   /club/...              -> club/ (page files, scene data)
//   /mm/...                -> the project folder (the chosen draft picture)
//   /shared/...            -> shared/ (the club's own copy of DinkDonk's core.js: DGG chat, emotes, tokens; base.css;
//                             emote-facing.json, emote-sleep.json); separate from DinkDonk since 8 Dec 2026
//   /dgg/emotes.json|css, /dgg/flairs.json, /dgg/emote-img?u=   -> DGG's CDN (cached), as standby-server.js does
//   /__dgg_chat_ws         -> DGG chat frames (one upstream connection to chat.destiny.gg shared by all pages)
//   /kick/events           -> Kick chat of the channel as server-sent events (Pusher, no login)
//   /kick/status           -> { live, title, viewers } of the channel (polled every 60 s)
//   /kick/emote/<id>       -> a Kick emote image (files.kick.com), same-origin
//   /7tv/set.json          -> the channel's 7TV emote set { name: id }
//   /7tv/img/<id>          -> a 7TV emote image, same-origin
//   /control.html          -> the club's control panel (club/control.html); with CLUB_ADMIN_HASH_FILE set (the hosted
//                             clubs, owner 10 Dec 2026: "put the password back") it asks for the panel password
//   /ctl/auth              -> 204 when the X-Club-Key header holds the panel password, else 401
//   /ctl/settings          -> GET room settings; POST changes them
//   /ctl/cmd               -> POST a one-off command to every open page (shower, dry, reload)
// Settings and commands reach open pages as `event: ctl` on /kick/events (no extra connection per page).
import http from 'node:http';
import crypto from 'node:crypto';
import { readFile, stat, writeFile, mkdir, rename, unlink } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(HERE, '..');
// SHARED_DIR: the hosted copy keeps core.js, base.css, emote-facing.json and emote-sleep.json next to the server (club/deploy/deploy.sh)
const SHARED = process.env.SHARED_DIR ? path.resolve(process.env.SHARED_DIR) : path.resolve(PROJECT, 'shared');
const PORT = Number(process.argv[2] || process.env.PORT || 18772);
const CHANNEL = process.env.KICK_CHANNEL || 'anythingelse';
const DGG_CDN = 'https://r2cdn.destiny.gg';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.mp4': 'video/mp4',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.wasm': 'application/wasm' };   // (3D test page, 10 Dec 2026)
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
// the deploy's version: open pages poll /version and reload themselves when a new deploy lands
let VERSION = String(Date.now());
try { VERSION = crypto.createHash('sha256').update(await readFile(path.join(PROJECT, 'SHA256SUMS'))).digest('hex').slice(0, 12); } catch { /* local run: start time */ }

// ---------- small caches ----------
const cache = new Map();   // key -> { at, type, body }
async function cached(key, ttl, load) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit;
  const entry = { at: Date.now(), ...(await load()) };
  cache.set(key, entry);
  if (cache.size > 1500) cache.delete(cache.keys().next().value);
  return entry;
}
async function fetchBody(url, opts = {}) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000), ...opts, headers: { 'user-agent': UA, ...(opts.headers || {}) } });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return { type: res.headers.get('content-type') || 'application/octet-stream', body: Buffer.from(await res.arrayBuffer()) };
}

// ---------- DGG assets ----------
const DGG_FILES = { 'emotes.json': '/emotes/emotes.json', 'emotes.css': '/emotes/emotes.css', 'flairs.json': '/flairs/flairs.json' };
const EMOTE_IMG = /^https:\/\/(?:r2cdn\.destiny\.gg|cdn\.destiny\.gg(?:\/[0-9.]+)?)\/emotes\/[A-Za-z0-9_-]+\.(png|gif|webp|avif)$/;   // (11 Dec 2026: some DGG emotes come without the version folder)
async function dggAsset(name) {
  return cached(`dgg:${name}`, 600_000, async () => {
    const r = await fetchBody(DGG_CDN + DGG_FILES[name]);
    let body = r.body.toString('utf8');
    if (name === 'emotes.css') body = body.replace(/url\(\s*["']?(?!https?:|data:)([^"')]+)["']?\s*\)/g, (_, f) => `url("${DGG_CDN}/emotes/${f}")`);
    return { type: TYPES[path.extname(name)], body };
  });
}

// where a supporter label's picture comes from: a KICKs gift, the channel's Kick sub badge for so many months, DGG chat's
// event icons (chat-gui, at a fixed version) and DGG's sub flairs
const DGG_ART = 'https://raw.githubusercontent.com/destinygg/chat-gui/7e5feb7172768a2c381b00717107ce0c49473287/assets/chat/img/';
async function supportArt(kind, name) {
  if (kind === 'kicks') return `https://files.kick.com/kicks/gifts/${name === 'boooom' ? 'boom' : name.replace(/_/g, '-')}.webp`;
  if (kind === 'kicksub') { const b = subBadges.filter(([m]) => m <= Number(name)).sort((a, c) => c[0] - a[0])[0]; return b && `https://files.kick.com/channel_subscriber_badges/${b[1]}/conversion/original-fullsize.png`; }
  if (kind === 'dgg') return /^(sub-gift|sub-mass-gift|donation-amount-(5|10|25|50|100))$/.test(name) ? `${DGG_ART}${name}.png` : name === 'sub-regular' ? `${DGG_ART}${name}.svg` : null;
  const f = JSON.parse(String((await dggAsset('flairs.json')).body)).find((x) => x.name === name)?.image?.[0]?.url || '';
  return /^https:\/\/(r2)?cdn\.destiny\.gg\//.test(f) ? f : null;
}

// ---------- DGG chat: one upstream, fanned out to the pages' WebSockets ----------
const dggClients = new Set();
let dggUp = null, dggRetry = 0;
function dggConnect() {
  let ws;
  try { ws = new WebSocket('wss://chat.destiny.gg/ws', { headers: { Origin: 'https://www.destiny.gg', 'User-Agent': UA } }); } catch (e) {
    log('dgg connect failed', e.message); setTimeout(dggConnect, 5000); return;
  }
  dggUp = ws;
  ws.onopen = () => { dggRetry = 0; log('dgg chat connected'); };
  ws.onmessage = (ev) => { const s = String(ev.data); noteDggMods(s); notePoll(s); for (const c of dggClients) wsSend(c, s); };
  ws.onclose = () => { dggUp = null; const wait = Math.min(30_000, 1000 * 2 ** dggRetry++); log(`dgg chat closed, retry in ${wait / 1000}s`); setTimeout(dggConnect, wait); };
  ws.onerror = () => {};
}

// mods online in DGG chat (NAMES on connect, then JOIN/QUIT/MSG) and Kick mods seen in chat, for the club's jannies
const dggMods = new Map(), kickMods = new Map();   // lower case -> nick
const isDggMod = (u) => Array.isArray(u?.features) && u.features.includes('moderator') && !u.features.includes('admin') && !u.features.includes('bot');
function noteDggMods(frame) {
  const sp = frame.indexOf(' ');
  const type = frame.slice(0, sp);
  if (!['NAMES', 'JOIN', 'QUIT', 'MSG'].includes(type)) return;
  let d; try { d = JSON.parse(frame.slice(sp + 1)); } catch { return; }
  if (type === 'NAMES') { dggMods.clear(); for (const u of d?.users || []) if (isDggMod(u)) dggMods.set(String(u.nick).toLowerCase(), String(u.nick)); }
  else if (type === 'QUIT') dggMods.delete(String(d?.nick || '').toLowerCase());
  else if (isDggMod(d) && d.nick) dggMods.set(String(d.nick).toLowerCase(), String(d.nick));
}

// minimal WebSocket server side: handshake + unmasked text frames out; the page never needs to send anything
function wsAccept(req, socket) {
  const key = req.headers['sec-websocket-key'];
  if (!key) { socket.destroy(); return null; }
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  socket.setNoDelay(true);
  socket.on('data', (buf) => {   // the only client frames we act on: close (opcode 8) and ping (9)
    const op = buf[0] & 0x0f;
    if (op === 8) socket.end(Buffer.from([0x88, 0]));
    else if (op === 9) socket.write(Buffer.from([0x8a, 0]));
  });
  return socket;
}
// a reader that can't keep up (a frozen tab, a dying connection) is dropped instead of piling its backlog up in this
// process (Sol QA1 14, 9 Dec 2026); its page reconnects and gets the settings and the scene again
const MAX_BACKLOG = 2 * 1024 * 1024;
function sseWrite(res, text) {
  if (res.destroyed) return;
  if (res.writableLength > MAX_BACKLOG) { log('a page fell too far behind, dropped its link'); kickClients.delete(res); res.destroy(); return; }
  res.write(text);
}
function wsSend(socket, text) {
  if (socket.destroyed) return;
  if (socket.writableLength > MAX_BACKLOG) { log('a chat reader fell too far behind, dropped it'); dggClients.delete(socket); socket.destroy(); return; }
  const data = Buffer.from(text, 'utf8');
  const n = data.length;
  const head = n < 126 ? Buffer.from([0x81, n]) : n < 65536 ? Buffer.from([0x81, 126, n >> 8, n & 255])
    : (() => { const h = Buffer.alloc(10); h[0] = 0x81; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); return h; })();
  socket.write(Buffer.concat([head, data]));
}

// ---------- polls for the club's screen (6 Dec 2026): DGG chat polls (POLLSTART / VOTECAST / POLLSTOP, as chat-gui
// reads them) and Kick polls (PollUpdateEvent); the page reads /polls every few seconds ----------
const polls = { dgg: null, kick: null };
function notePoll(frame) {
  const sp = frame.indexOf(' ');
  const type = frame.slice(0, sp);
  if (!['POLLSTART', 'POLLSTOP', 'VOTECAST'].includes(type)) return;
  let d; try { d = JSON.parse(frame.slice(sp + 1)); } catch { return; }
  if (type === 'POLLSTART' && Array.isArray(d?.options)) {
    const totals = Array.isArray(d.totals) ? d.totals.map(Number) : d.options.map(() => 0);
    polls.dgg = { src: 'dgg', question: String(d.question || '').slice(0, 140), options: d.options.slice(0, 8).map((o) => String(o).slice(0, 60)),
      totals, hidden: !!d.hidden, open: true, started: Date.now(), ends: Date.now() + (Number(d.time) || 30_000), by: String(d.nick || '') };
    log('dgg poll:', polls.dgg.question);
  } else if (type === 'VOTECAST' && polls.dgg?.open) {
    const i = Number(d?.vote) - 1;
    if (i >= 0 && i < polls.dgg.totals.length) polls.dgg.totals[i] += Number(d.quantity) || 1;
  } else if (type === 'POLLSTOP' && polls.dgg) {
    if (Array.isArray(d?.totals)) polls.dgg.totals = d.totals.map(Number);
    polls.dgg.open = false; polls.dgg.ends = Date.now();
  }
}
// a test poll from the panel: a question, three options and votes ticking in for 40 s, then the result. Kept apart
// from the real polls (Sol QA1 17, 9 Dec 2026: a test replaced a real poll): /polls shows a platform's test poll only
// while that platform has no real poll open, and each platform has its own timer.
const testPolls = { dgg: null, kick: null }, testPollTimers = {};
function testPoll(src) {
  const key = src === 'k' ? 'kick' : 'dgg';
  testPolls[key] = { src: key, question: 'TEST POLL: best club snack?', options: ['Wings', 'Cubano', 'Grass (sheep)'],
    totals: [0, 0, 0], hidden: false, open: true, started: Date.now(), ends: Date.now() + 40_000, by: 'test', test: true };
  clearInterval(testPollTimers[key]);
  testPollTimers[key] = setInterval(() => {
    const pl = testPolls[key];
    if (!pl?.open || Date.now() > pl.ends) { if (pl) { pl.open = false; pl.ends = Math.min(pl.ends, Date.now()); } clearInterval(testPollTimers[key]); return; }
    pl.totals[Math.floor(Math.random() * 3)] += 1 + Math.floor(Math.random() * 4);
  }, 1000);
}
// what the page shows: a poll counts as open only before its deadline, whatever event closed it or didn't
function pollsNow() {
  const now = Date.now(), out = {};
  for (const k of ['dgg', 'kick']) {
    const real = polls[k] && { ...polls[k], open: polls[k].open && now < polls[k].ends };
    const test = testPolls[k] && { ...testPolls[k], open: testPolls[k].open && now < testPolls[k].ends };
    out[k] = real?.open ? real : test && (!real || test.started > real.started) ? test : real || null;
  }
  return out;
}
function noteKickPoll(d) {
  const p = d?.poll || d;
  if (!p || !Array.isArray(p.options)) return;
  const remaining = Number(p.remaining ?? p.duration ?? 30);
  polls.kick = { src: 'kick', question: String(p.title || '').slice(0, 140), options: p.options.slice(0, 8).map((o) => String(o.label ?? o.title ?? o).slice(0, 60)),
    totals: p.options.slice(0, 8).map((o) => Number(o.votes) || 0), hidden: false, open: remaining > 0, started: polls.kick?.question === String(p.title || '') ? polls.kick.started : Date.now(),
    ends: Date.now() + remaining * 1000 };
}

// ---------- Kick: channel info, chat (Pusher), emotes ----------
const kick = { chatroom: 49301716, channelId: 49590063, userId: 50706807, live: false, title: '', viewers: 0, checked: 0,
  // (Sol QA1 3, 9 Dec 2026) is 'live' still known? Kick's API answers 403 to the hosted server, so there 'live' comes
  // only from the live/offline events of the channel subscription, and Kick doesn't replay a missed one. unsureSince =
  // when the state stopped being certain (start, or the link to Kick dropped); 0 once the API or an event confirms it.
  unsureSince: Date.now(), linkUp: false };
const kickClients = new Set();
const kickSupport = new Map();   // the last subs and gifts, to count one sent on two channels once
const kickGifts = new Map();   // gifted subs by Kick's correlation_id
const kickSeen = new Set();   // other Kick event names, logged once each (to learn what else the channel sends)
// (9 Dec 2026: a deploy restarted the hosted club mid-show and it showed the stream as offline until the next one; the
// hosted copy only learns 'live' from Kick's live/offline events, so the last one is kept in CLUB_STATE/kick-live.json
// and read back at start when it is under 12 h old)
const kickFile = () => path.join(STATE_DIR, 'kick-live.json');
function saveKick() {
  mkdir(STATE_DIR, { recursive: true }).then(() => writeFile(kickFile(), JSON.stringify({ live: kick.live, title: kick.title, at: Date.now() })))
    .catch((e) => log('kick state save:', e.message));
}
async function loadKick() {
  try {
    const k = JSON.parse(await readFile(kickFile(), 'utf8'));
    if (k.live && Date.now() - k.at < 12 * 3600_000) { kick.live = true; kick.title = String(k.title || ''); kick.checked = k.at; log('kick: live (kept from before the restart)', kick.title); }
  } catch { /* none yet */ }
}
// the channel's own sub badges on Kick, [months, id]; read again from Kick where it answers (it refuses the hosted server)
let subBadges = [[1, 794044], [2, 794047], [6, 794050], [9, 794052], [12, 794053], [24, 794054]];
async function kickChannel() {
  try {
    const r = await fetch(`https://kick.com/api/v2/channels/${CHANNEL}`, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(15_000) });
    if (!r.ok) throw new Error(`kick answered ${r.status}`);
    const j = await r.json();
    kick.chatroom = j.chatroom?.id || kick.chatroom;
    kick.channelId = j.id || kick.channelId;
    kick.userId = j.user_id || kick.userId;
    const was = kick.live;
    kick.live = !!j.livestream;
    kick.title = j.livestream?.session_title || '';
    kick.viewers = j.livestream?.viewer_count || 0;
    kick.checked = Date.now(); kick.unsureSince = 0; kickChannel.quiet = false;
    const b = (j.subscriber_badges || []).filter((x) => x?.months > 0 && x.id > 0).map((x) => [x.months, x.id]);
    if (b.length) subBadges = b;
    if (kick.live !== was) saveKick();
  } catch (e) { if (!kickChannel.quiet) log('kick channel:', e.message); kickChannel.quiet = true; }
}
// (owner, 28 Dec 2026: "retroactively add those recent gifters") the Kick supporters of the last 4 hours, kept in
// CLUB_STATE/supporters.json and sent to each page as it connects: a reload, a restart or another browser keeps them
const SUP_KEEP = 4 * 3600_000, supFile = () => path.join(STATE_DIR, 'supporters.json');
let recentSup = [];
const supList = () => (recentSup = recentSup.filter((s) => Date.now() - s.at < SUP_KEEP).slice(-300));
function noteSupport(s) {
  recentSup.push({ ...s, at: Date.now() });
  mkdir(STATE_DIR, { recursive: true }).then(() => writeFile(supFile(), JSON.stringify(supList()))).catch((e) => log('supporters save:', e.message));
}
async function loadSupport() {
  try {
    const a = JSON.parse(await readFile(supFile(), 'utf8'));
    recentSup = a.filter((s) => s && typeof s.nick === 'string' && typeof s.kind === 'string' && Number.isFinite(s.at));
    log(`supporters: ${supList().length} from the last 4 hours`);
  } catch { /* none yet */ }
}
let kickRetry = 0;
async function kickConnect() {
  let key = '34bf7a0ff419a2a775b9', cluster = 'us2';
  try {   // Kick hands out the current Pusher key here (the old public key was retired in Oct 2026)
    const r = await fetch('https://web.kick.com/api/v1/realtime/connection', { method: 'POST', signal: AbortSignal.timeout(15_000),
      headers: { 'content-type': 'application/json', 'user-agent': UA, accept: 'application/json' },
      body: JSON.stringify({ client: { id: crypto.randomUUID(), type: 'web' }, capabilities: { accepted_providers: [{ provider: 'pusher' }] } }) });
    const c = (await r.json())?.data?.connections?.find((x) => x.provider === 'pusher');
    if (c?.credentials?.app_key) { key = c.credentials.app_key; cluster = c.credentials.cluster || cluster; }
  } catch (e) { log('kick realtime key:', e.message, '(using the last known key)'); }
  // KICK_WS_URL: tests only (a local mock of Kick's Pusher socket); never set on the hosted server
  const ws = new WebSocket(process.env.KICK_WS_URL || `wss://ws-${cluster}.pusher.com/app/${key}?protocol=7&client=js&version=8.4.0&flash=false`);
  let pingTimer = null;
  ws.onmessage = (ev) => {
    let m; try { m = JSON.parse(ev.data); } catch { return; }
    if (m.event === 'pusher:connection_established') {
      kickRetry = 0;
      ws.send(JSON.stringify({ event: 'pusher:subscribe', data: { auth: '', channel: `chatrooms.${kick.chatroom}.v2` } }));
      // live/offline events too: Kick's channel API answers 403 to datacenter servers, so the hosted copy learns it here
      ws.send(JSON.stringify({ event: 'pusher:subscribe', data: { auth: '', channel: `channel.${kick.channelId}` } }));
      // (28 Dec 2026, MrMouton: "I don't think the gifting is doing anything") Kick sends gifted KICKs only on
      // channel_ID and gifted subs only on chatroom_ID (both with an underscore), which the club never listened to
      ws.send(JSON.stringify({ event: 'pusher:subscribe', data: { auth: '', channel: `chatroom_${kick.chatroom}` } }));
      ws.send(JSON.stringify({ event: 'pusher:subscribe', data: { auth: '', channel: `channel_${kick.channelId}` } }));
      pingTimer = setInterval(() => ws.readyState === 1 && ws.send(JSON.stringify({ event: 'pusher:ping', data: {} })), 60_000);
    } else if (m.event === 'pusher_internal:subscription_succeeded') {
      log(`kick subscribed: ${m.channel || 'chatroom ' + kick.chatroom}`);
      if (String(m.channel || '').startsWith('channel.')) { kick.linkUp = true; kickChannel(); }   // the API may confirm what was missed
    } else if (m.event === 'pusher:ping') {
      ws.send(JSON.stringify({ event: 'pusher:pong', data: {} }));
    } else if (m.event === 'App\\Events\\ChatMessageEvent') {
      let d; try { d = JSON.parse(m.data); } catch { return; }
      const out = {
        nick: String(d.sender?.username || ''), text: String(d.content || ''), color: String(d.sender?.identity?.color || ''),
        badges: (d.sender?.identity?.badges || []).map((b) => b.type).filter(Boolean), type: d.type || 'message',
      };
      if (!out.nick || !out.text) return;
      if (out.badges.includes('moderator')) { kickMods.delete(out.nick.toLowerCase()); kickMods.set(out.nick.toLowerCase(), out.nick); if (kickMods.size > 60) kickMods.delete(kickMods.keys().next().value); }
      const line = `data: ${JSON.stringify(out)}\n\n`;
      for (const c of kickClients) sseWrite(c, line);
    } else if (m.event === 'App\\Events\\StreamerIsLive') {
      let d = {}; try { d = JSON.parse(m.data); } catch { /* keep */ }
      kick.live = true; kick.title = String(d.livestream?.session_title || kick.title || ''); kick.checked = Date.now(); kick.unsureSince = 0;
      log('kick: live', kick.title); saveKick();
    } else if (m.event === 'App\\Events\\StopStreamBroadcast') {
      kick.live = false; kick.checked = Date.now(); kick.unsureSince = 0; log('kick: offline'); saveKick();
    } else if (m.event === 'pusher:error') {
      log('kick pusher error', JSON.stringify(m.data));
    } else if (/PollUpdate/i.test(m.event)) {
      let d = {}; try { d = JSON.parse(m.data); } catch { /* keep */ }
      noteKickPoll(d);
    } else if (/PollDelete/i.test(m.event)) {
      if (polls.kick) { polls.kick.open = false; polls.kick.ends = Date.now(); }
    } else if (/Subscription|Gift|Kicks/i.test(m.event) && !/Leaderboard|Update|ChannelSubscription/i.test(m.event)) {   // (GiftsLeaderboardUpdated is a tally, not a gift; ChannelSubscriptionEvent repeats a sub the chatroom already sent)
      // subs and gifts: the club celebrates (confetti, the mascots cheer); the field names vary by event, so read the usual ones
      let d = {}; try { d = JSON.parse(m.data); } catch { /* keep */ }
      const nick = String(d.gifter_username || d.username || d.sender?.username || d.user?.username || d.gifter?.username || 'someone').slice(0, 40);
      let n = Array.isArray(d.gifted_usernames) ? Math.max(1, d.gifted_usernames.length) : Number(d.quantity || d.gift_count || 1) || 1;
      if (d.correlation_id) {   // a big gift can come in several messages (chunk_details): the total counts once
        const g = kickGifts.get(d.correlation_id) || { got: 0, counted: 0 };
        g.got += n; n = Math.max(g.got, Number(d.gifted_total) || 0) - g.counted; g.counted += Math.max(0, n);
        kickGifts.set(d.correlation_id, g); if (kickGifts.size > 60) kickGifts.delete(kickGifts.keys().next().value);
        if (n <= 0) return;
      }
      const kind = /Kicks/i.test(m.event) ? 'KICKS' : /Gift/i.test(m.event) ? 'GIFTSUB' : 'SUBSCRIPTION';   // (KICKs come as "KicksGifted")
      // (10 Dec 2026, owner: supporters grow by how much they gave) KICKs sent: how many
      const kicks = kind === 'KICKS' ? Math.max(0, Math.floor(Number(d.gift?.amount ?? d.amount ?? d.kicks ?? d.gift_amount ?? 0)) || 0) : 0;
      // which KICKs gift it was and how many months subscribed: the label shows Kick's own picture for it
      const gift = /^[a-z0-9_]{1,40}$/.test(d.gift?.gift_id || '') ? d.gift.gift_id : undefined, months = kind === 'SUBSCRIPTION' ? Math.max(1, Math.floor(Number(d.months)) || 1) : undefined;
      // the same gift on both channel spellings counts once
      const same = `${kind}|${nick}|${n}|${kicks}`, prev = kickSupport.get(same);
      if (prev && prev.channel !== m.channel && Date.now() - prev.at < 15_000) return;
      kickSupport.set(same, { channel: m.channel, at: Date.now() }); if (kickSupport.size > 60) kickSupport.delete(kickSupport.keys().next().value);
      log('kick support:', m.event, nick, n, kicks || '');
      if (nick !== 'someone') noteSupport({ src: 'k', nick, kind, n, kicks, gift, months });
      const line = `event: support
data: ${JSON.stringify({ kind, nick, n, kicks, gift, months, src: 'k' })}

`;
      for (const c of kickClients) sseWrite(c, line);
    } else if (m.event && !kickSeen.has(m.event) && kickSeen.size < 60) {
      kickSeen.add(m.event); log('kick event (not used):', m.event);
    }
  };
  ws.onclose = () => {
    clearInterval(pingTimer);
    if (kick.linkUp && !kick.unsureSince) kick.unsureSince = Date.now();   // a live/offline event may be missed while it's down
    kick.linkUp = false;
    const wait = Math.min(60_000, 2000 * 2 ** kickRetry++);
    log(`kick chat closed, retry in ${wait / 1000}s`);
    setTimeout(kickConnect, wait);
  };
  ws.onerror = () => {};
}
async function sevenTvSet() {
  return cached('7tv:set', 1_800_000, async () => {
    const r = await fetchBody(`https://7tv.io/v3/users/kick/${kick.userId}`);
    const j = JSON.parse(r.body.toString('utf8'));
    const map = {};
    for (const e of j.emote_set?.emotes || []) if (e?.name && /^[0-9A-Za-z]+$/.test(e.id || '')) map[e.name] = e.id;
    return { type: TYPES['.json'], body: JSON.stringify(map) };
  });
}

// ---------- control panel: room settings and commands (6 Dec 2026) ----------
// Settings live in CLUB_STATE/settings.json (hosted: /var/lib/mrmouton-club; local: club/data/state).
// Owner, 7 Dec 2026: "remove the whole password thing": no admin key, no private address; the panel is /control.html
// for anyone, hosted too (Alt+C on the club page opens it).
const STATE_DIR = process.env.CLUB_STATE ? path.resolve(process.env.CLUB_STATE) : path.join(HERE, 'data', 'state');
const SETTINGS_FILE = path.join(STATE_DIR, 'settings.json');
// the screen's texts (owner, 8 Dec 2026: "add them on the control panel so they can be changed"): the club's fixed
// LED-screen lines; the panel edits them, empty = back to these
const TEXT_DEFAULTS = {
  offline1: 'SOMETHING ELSE?', offline2: 'LIVE EVERY DAY 9AM ET · EXCEPT ON SUNDAY', liveTitle: 'ANYTHING ELSE?', countLabel: 'IN THE CLUB',
  rotate: [['DEAR VICE LEADER', 'WELCOMES YOU TO THE CLUB'], ['BY ORDER OF THE', 'DEAR VICE LEADER: DANCE'], ['DEAR LEADER APPROVED', 'ANYTHING ELSE?']],   // owner's Test Club setup, made the default 8 Dec 2026
  fight1: 'PEPE VS YEE', fight2: "DAN'S CORNER · THE DEAR VICE LEADER'S CORNER", pepeWins1: 'PEPE WINS!', pepeWins2: 'DAN TAKES IT',
  yeeWins1: 'YEE WINS!', yeeWins2: 'THE DEAR VICE LEADER APPROVES', party1: 'DANCE PARTY', party2: 'THE SHEEP DROPS THE BEAT',
  limbo1: 'LIMBO!', limbo2: 'HOW LOW CAN YOU GO?', limboChamp2: 'LIMBO CHAMPION OF THE CLUB',
  leaderArrive2: 'HAS ARRIVED · ALL RISE', viceArrive2: 'HAS ARRIVED · ALL HAIL',
  sheepWelcome: 'WELCOME TO THE CLUB!',   // the DJ sheep's line when MrMouton chats (owner, 10 Dec 2026)
  // the beach versions of the shows (Astra M34, 10 Dec 2026)
  beachWelcome: 'WELCOME TO THE BEACH!', beachParty2: 'THE BONFIRE BEAT', beachLimboChamp2: 'LIMBO CHAMPION OF THE BEACH',
};
const textOk = (v) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  for (const [k, x] of Object.entries(v)) {
    if (!(k in TEXT_DEFAULTS)) return false;
    if (k === 'rotate') { if (!Array.isArray(x) || x.length > 16 || !x.every((r) => Array.isArray(r) && r.length === 2 && r.every((t) => typeof t === 'string' && t.length <= 40))) return false; }
    else if (typeof x !== 'string' || x.length > 80) return false;
  }
  return true;
};
const CTL_DEFS = {
  texts: { def: TEXT_DEFAULTS, check: textOk, norm: (v) => ({ ...TEXT_DEFAULTS, ...v, rotate: v.rotate?.length ? v.rotate : TEXT_DEFAULTS.rotate }) },
  // owner, 7 Dec 2026: filters off by default, the director doesn't switch them on its own
  filterDirector: { def: false, check: (v) => typeof v === 'boolean' },
  cinemaFilter: { def: 'off', check: (v) => /^(?:off|neon|comic|heat|pocket|rave|cctv|code|starry|glass|flood|money|silent)$/.test(String(v)), norm: String },   // (22 Dec 2026: 3d-looks.js)
  filterSeconds: { def: 30, check: (v) => Number.isInteger(v) && v >= 5 && v <= 600 },
  jannies: { def: 2, check: (v) => Number.isInteger(v) && v >= 0 && v <= 6 },
  showers: { def: true, check: (v) => typeof v === 'boolean' },   // light rain now and then (was "rain showers"; owner, 10 Dec 2026)
  // director camera and timed events (ported from DinkDonk, 6 Dec 2026)
  director: { def: true, check: (v) => typeof v === 'boolean' },
  // defaults = the owner's Test Club setup (owner, 8 Dec 2026: "get the config from [the Test Club] and apply it as a
  // default to everything", timed shows left on): director every 60 s at zoom 2.5, bubble look 5, names automatic,
  // 40 chatters, the first three rotating screen messages
  directorEvery: { def: 60, check: (v) => Number.isInteger(v) && v >= 30 && v <= 1800 },
  directorZoom: { def: 2.5, check: (v) => typeof v === 'number' && v >= 1.2 && v <= 6 },   // (owner, 29 Dec 2026: closer, was 3)
  // (owner, 13 Dec 2026: Test Club's settings are the defaults again) timed shows off, the Sunset title says "soon",
  // emotes 140%, the hosts' VIP emotes as set there
  timedEvents: { def: false, check: (v) => typeof v === 'boolean' },
  // the beach dance party's own instrumental from the page (Astra M34); off by default: in OBS it would play into the
  // stream over the hosts' music (10 Dec 2026)
  partyMusic: { def: false, check: (v) => typeof v === 'boolean' },   // (12 Dec 2026: no longer used; the owner removed the music)
  partyLights: { def: false, check: (v) => typeof v === 'boolean' }, // U1: silent, independent of timed shows
  // what the stream ending's neon title says (owner, 12 Dec 2026): "Stream ending", "Stream starting soon" or nothing
  endTitle: { def: 'soon', check: (v) => ['ending', 'soon', 'none'].includes(v) },
  // DinkDonk's general scene settings (owner, 7 Dec 2026: "anything that is not specific to dinkdonk should be also
  // here"; standby/shared/settings.js): bubble look and placement, bubbles on screen, wide shot zoom, janny clock-off,
  // most chatters, who walks in, and the screen text (the club's version of the lobby marquee's letterboard)
  bubstyle: { def: 5, check: (v) => Number.isInteger(v) && v >= 0 && v <= 5 },
  bubmode: { def: 'static', check: (v) => ['static', 'leash', 'stack'].includes(v) },
  bubbles: { def: 8, check: (v) => Number.isInteger(v) && v >= 2 && v <= 14 },
  widezoom: { def: 1.25, check: (v) => typeof v === 'number' && v >= 1 && v <= 4 },   // (owner, 29 Dec 2026: closer, was 1.6)
  // (owner, 29 Dec 2026) the club as a little window on stream (under the host's camera): big names and bubbles, fewer bubbles, a closer resting view
  smallView: { def: false, check: (v) => typeof v === 'boolean' },
  smallText: { def: 180, check: (v) => Number.isInteger(v) && v >= 100 && v <= 400 },   // % of the usual text size
  emoteSize: { def: 140, check: (v) => Number.isInteger(v) && v >= 50 && v <= 200 },   // % (owner, 7 Dec 2026: 25% larger by default)
  janidle: { def: 600, check: (v) => Number.isInteger(v) && v >= 20 && v <= 3600 },
  fps: { def: 30, check: (v) => [0, 30, 60].includes(v) },   // owner, 8 Dec 2026: the page's own frame rate cap: 30 (default), 60, 0 = uncapped
  // (owner, 22 Dec 2026: "can the resolution be set via the control panel?") the 3D page's render height; Shift+P still changes one page
  resolution: { def: '1080', check: (v) => ['540', '1080', '1440', '2160'].includes(String(v)), norm: String },
  names: { def: 'auto', check: (v) => ['always', 'auto', 'never'].includes(v) },   // owner, 7 Dec 2026: names always (default), automatic as in DinkDonk, or never
  maxChatters: { def: 80, check: (v) => Number.isInteger(v) && v >= 20 && v <= 250 },   // owner, 10 Dec 2026: 80 (was 40)
  // (owner, 10 Dec 2026) who outranks whom when the club is full: VIPs (the hosts, set here) and supporters (subs, gifts,
  // donations, KICKs) stay while ordinary chatters make room. A VIP: their chat name, which chat, and optionally the emote
  // they wear when their message has none (a DGG, Kick or 7TV emote name; a Kick emote carries its id for the picture).
  // (owner, 10 Dec 2026: "one row that says user ... another column ... DGG or Kick ... another column ... the emote")
  vips: { def: [{ name: 'dancantstream', chat: 'kick', emote: 'LifeIsGreat' }, { name: 'MrMouton', chat: 'dgg', emote: 'GAENGSTALKED-IN-YOUR-ATTIC-OHIO-STATE-ST' }, { name: 'Destiny', chat: 'dgg', emote: 'WEOW' }],
    check: (v) => Array.isArray(v) && v.length <= 30 && v.every((r) => r && typeof r === 'object' && !Array.isArray(r)
      && typeof r.name === 'string' && /^[\w-]{1,30}$/.test(r.name) && ['kick', 'dgg'].includes(r.chat)
      && (r.emote === undefined || (typeof r.emote === 'string' && /^[\w~-]{0,40}$/.test(r.emote)))
      && (r.emoteId === undefined || (Number.isInteger(r.emoteId) && r.emoteId > 0 && r.emoteId < 1e12))),
    norm: (v) => v.map((r) => ({ name: r.name, chat: r.chat, emote: r.emote || '', ...(r.emoteId ? { emoteId: r.emoteId } : {}) })) },
  vipMinutes: { def: 90, check: (v) => Number.isInteger(v) && v >= 5 && v <= 600 },   // a VIP stays this long after their last message
  // supporters grow (supSize, supMax), glow in their chat's colour and stay this many seconds per sub's
  // worth (a $5 donation or 500 KICKs = one sub), up to 4 h; someone not in the club walks in
  supporters: { def: true, check: (v) => typeof v === 'boolean' },
  yeeTrueForm: { def: true, check: (v) => typeof v === 'boolean' },
  guestLight: { def: true, check: (v) => typeof v === 'boolean' },
  armbands: { def: true, check: (v) => typeof v === 'boolean' },   // the chat rings at the feet (club/armband.js; owner's design 3, 10 Dec 2026)
  // (owner, 28 Dec 2026) how big a supporter is from the first sub's worth, and at most (10% more for each further one)
  supSize: { def: 2, check: (v) => typeof v === 'number' && v >= 1 && v <= 4, norm: (v) => Math.round(v * 10) / 10 },
  supMax: { def: 4, check: (v) => typeof v === 'number' && v >= 1 && v <= 5, norm: (v) => Math.round(v * 10) / 10 },
  // (MrMouton, 28 Dec 2026) a gifter gets the camera for this many seconds
  giftZoom: { def: true, check: (v) => typeof v === 'boolean' },
  // (owner, 30 Dec 2026: "1 kick gets them spotlighted, which is just 1 penny") the KICKs it takes to grow and be thanked
  supKicks: { def: 500, check: (v) => Number.isInteger(v) && v >= 1 && v <= 100000 },
  giftZoomKicks: { def: 500, check: (v) => Number.isInteger(v) && v >= 1 && v <= 100000 },   // the smallest KICKs gift that gets it
  giftZoomSecs: { def: 20, check: (v) => Number.isInteger(v) && v >= 5 && v <= 60 },
  supSecs: { def: 600, check: (v) => Number.isInteger(v) && v >= 5 && v <= 7200 },   // (owner, 29 Dec 2026) seconds per sub's worth
  whoWalks: { def: 'everyone', check: (v) => ['everyone', 'tag'].includes(v) },
  whoTag: { def: '', check: (v) => typeof v === 'string' && /^[\w-]{0,25}$/.test(v) },
  screen1: { def: '', check: (v) => typeof v === 'string' && v.length <= 40 },
  screen2: { def: '', check: (v) => typeof v === 'string' && v.length <= 60 },
  // look-01 (owner, 7 Dec 2026: "implement them all"): one switch per new piece, all on by default
  reflections: { def: true, check: (v) => typeof v === 'boolean' },   // F1 chatters reflect in the floor
  ledScreen: { def: true, check: (v) => typeof v === 'boolean' },     // F4 the screen as an LED dot matrix
  mirrorBall: { def: true, check: (v) => typeof v === 'boolean' },    // F6 the mirror ball's light dots
  drinks: { def: true, check: (v) => typeof v === 'boolean' },        // F2 a drink in front of every seated chatter
  vipBottle: { def: true, check: (v) => typeof v === 'boolean' },     // F5 a sparkler bottle at a booth for a gifted sub
  doorQueue: { def: true, check: (v) => typeof v === 'boolean' },     // F3 arrivals queue at the rope, the bouncer waves them in
  vendor: { def: true, check: (v) => typeof v === 'boolean' },        // A1 the cafecito vendor serves passers-by
};
const ctlDefaults = () => Object.fromEntries(Object.entries(CTL_DEFS).map(([k, d]) => [k, d.def]));
const CTL_CMDS = new Set(['shower', 'dry', 'reload', 'next', 'random', 'wide', 'follow', 'reeducate', 'peek', 'runEvent', 'test', 'say', 'reset', 'settingsReset',
  'beach', 'club', 'ending', 'sunsetBack',   // U2: Sunset in either direction
  'restart']);   // "Restart the scene" (owner, 11 Dec 2026, M48b): back to the club at once, from a show, the beach or the ending
// panel 'Test' card (owner, 7 Dec 2026: test what chat or the stream would trigger, without waiting for it)
const CTL_TESTS = new Set(['sub', 'gift', 'massgift', 'kicks', 'donation', 'poll', 'pollend', 'combo', 'janny', 'vice', 'leader']);
const CTL_EVENTS = new Set(['fight', 'quickdraw', 'reeducate', 'party', 'vice', 'leader', 'limbo', 'conga', 'spill', 'yacht', 'cart', 'fireworks',
  'glorp', 'kisscam', 'dancebattle', 'bouncer']);   // (L5, 11 Dec 2026: the owner's four life picks)
const CTL_PEEKS = new Set(['dance', 'dj', 'bar', 'jukebox', 'talk', 'screen']);
const ctlScreens = new Map();
let cmdSeq = 0;
const closedPages = new Set();
let ctlValues = Object.fromEntries(Object.entries(CTL_DEFS).map(([k, d]) => [k, d.def]));
try {
  const saved = JSON.parse(await readFile(SETTINGS_FILE, 'utf8'));
  for (const [k, d] of Object.entries(CTL_DEFS)) if (k in saved && d.check(saved[k])) ctlValues[k] = d.norm ? d.norm(saved[k]) : saved[k];
  if (!('names' in saved) && saved.showNames === false) ctlValues.names = 'auto';   // the old "always show names" box, unticked
  if (!('supSecs' in saved) && CTL_DEFS.supSecs.check(saved.supMinutes * 60)) ctlValues.supSecs = saved.supMinutes * 60;   // the old minutes setting
  // (owner, 10 Dec 2026: "increase ... to 80") a club still on the old default of 40 moves to 80 once
  if (saved.maxChatters === 40 && !saved.cap80) ctlValues.maxChatters = 80;
} catch { /* first run: defaults */ }
const CLUB_NAME = String(process.env.CLUB_NAME || '').slice(0, 30);   // "Test Club" on the second hosted copy (owner, 7 Dec 2026)
function readJson(req, limit = 4000) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > limit) { reject(new Error('too large')); req.destroy(); } });
    req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { reject(new Error('bad json')); } });
    req.on('error', reject);
  });
}
// writes go one after another; a failed write is reported to the panel (Sol QA1 15, 9 Dec 2026: it said "Saved" and the
// values were gone after a restart). Each change gets a revision (its time), so a page ignores an older copy of the
// settings arriving after a newer one (the push and the page's own poll can cross).
// Every change of the settings or the scene runs alone, start to finish: read, write to disk, apply, send (Terra QA3
// 1/3/4, 10 Dec 2026: two at once shared one temp file and corrupted scene.json, a scene write that failed was still
// answered OK, and a settings answer could carry another request's change before it was saved).
let stateQueue = Promise.resolve(), tmpSeq = 0, settingsRev = Date.now();
function serial(job) { const run = stateQueue.then(job); stateQueue = run.catch(() => {}); return run; }
async function writeState(file, data) {
  await mkdir(STATE_DIR, { recursive: true });
  const tmp = `${file}.${process.pid}.${++tmpSeq}.tmp`;
  try { await writeFile(tmp, data); await rename(tmp, file); } catch (e) { unlink(tmp).catch(() => {}); throw e; }
}
// change the settings: make(current values) -> new values; written first, then applied and sent to the pages; a failed
// write changes nothing
function commitSettings(make) {
  return serial(async () => {
    const next = make(ctlValues);
    try { await writeState(SETTINGS_FILE, JSON.stringify({ ...next, cap80: true }, null, 1)); } catch (e) { log('settings save:', e.message); throw new Error(`could not save the settings on the server (${e.message}); nothing changed`); }
    ctlValues = next; settingsRev = Math.max(Date.now(), settingsRev + 1);
    ctlBroadcast(settingsFrame());
    return { values: next, rev: settingsRev };
  });
}
const ctlFrame = (o) => `event: ctl\ndata: ${JSON.stringify(o)}\n\n`;
const settingsFrame = () => ctlFrame({ type: 'settings', values: ctlValues, rev: settingsRev, serverTime: Date.now() });
// where the stream should be (Sol QA1 2, 9 Dec 2026): the club, the beach or the stream ending, as the panel last said.
// Commands are sent once; a page that reloads or reconnects gets this on connecting and catches up. Kept on disk.
const SCENE_FILE = path.join(STATE_DIR, 'scene.json');
let sceneWant = { want: 'club', rev: 0, at: 0 };
try { const s = JSON.parse(await readFile(SCENE_FILE, 'utf8')); if (['club', 'beach', 'ending'].includes(s.want)) sceneWant = { want: s.want, rev: Number(s.rev) || 0, at: Number(s.at) || 0, ...(s.want === 'club' && s.how === 'restart' ? { how: 'restart' } : {}) }; } catch { /* first run: the club */ }
// the panel moves the stream: saved first, then the command goes out (sent(next) runs in the same turn); a failed write
// sends nothing. "Restart the scene" (M48b) is the club with how: 'restart', so a page that missed it jumps back at once
// as the others did (no scroll up from the beach)
function setScene(cmd, sent) {
  return serial(async () => {
    // U2: reverse is meaningful only during Sunset. A reconnect needs
    // the destination beach, not another playback command.
    if (cmd === 'sunsetBack' && sceneWant.want !== 'ending') { sent(sceneWant); return; }
    const how = cmd === 'restart' ? 'restart' : undefined;
    const want = how ? 'club' : cmd === 'sunsetBack' ? 'beach' : cmd;
    const next = { want, rev: sceneWant.rev + 1, at: Date.now(), ...(how ? { how } : {}) };
    try { await writeState(SCENE_FILE, JSON.stringify(next)); } catch (e) { log('scene save:', e.message); throw new Error(`could not save where the stream is on the server (${e.message}); nothing was sent`); }
    sceneWant = next; sent(next);
    return next;
  });
}
const sceneFrame = () => ctlFrame({ type: 'scene', ...sceneWant, serverTime: Date.now() });
// a page's report for "Now": only known fields, typed and short (Sol QA1 1, 9 Dec 2026: anyone can post here and the
// panel showed some of it as markup)
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const count = (v, hi = 100_000) => (Number.isFinite(Number(v)) ? Math.max(0, Math.min(hi, Math.round(Number(v)))) : 0);
const cleanScreen = (b) => ({ path: str(b.path, 80), obs: !!b.obs, hidden: !!b.hidden, chatters: { dgg: count(b.chatters?.dgg), kick: count(b.chatters?.kick) },
  jannies: count(b.jannies, 1000), camera: str(b.camera, 80), event: str(b.event, 80), evstatus: str(b.evstatus, 200), scene: str(b.scene, 60),
  look: str(String(b.look ?? ''), 12), rain: !!b.rain, poll: str(b.poll, 140), mascots: str(b.mascots, 200), fps: count(b.fps, 1000), res: str(b.res, 32), sceneRev: count(b.sceneRev, 1e9) });
// the server's start, so the panel's log notices a restart (its line numbers start again)
const BOOT = Date.now().toString(36);
// pages = club pages that reported in the last 15 s (/ctl/state) and are in front, not open connections: background
// tabs and dropped connections kept the old count too high (owner, 7 Dec 2026: "6 pages open" with one page)
function livePages() { const now = Date.now(); let n = 0; for (const v of ctlScreens.values()) if (now - v.at < 15_000 && !v.hidden) n++; return n; }
function ctlBroadcast(text) { for (const c of kickClients) sseWrite(c, text); }
// The panel's log (owner, 8 Dec 2026: "add some logs or status text so I can see what's happening"): what the panel
// sent, how many pages were connected, each page's answer (/ctl/ack), pages opening, closing, going to the background
// and their shows starting and ending. Kept in memory, the last 300 lines.
const ctlLog = []; let ctlSeq = 0;
function clog(text, kind = 'info') { ctlLog.push({ n: ++ctlSeq, t: Date.now(), kind, text: String(text).slice(0, 300) }); if (ctlLog.length > 300) ctlLog.shift(); }
// a background tab's timers may run only once a minute (Chrome), so a hidden page still counts as open for 90 s
const screenFresh = (v, now = Date.now()) => now - v.at < (v.hidden ? 90_000 : 15_000);
function pageLabel(v) {
  const ua = String(v.ua || '');
  const br = v.obs || /OBS\//.test(ua) ? 'OBS' : /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'browser';
  const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : '';
  return `${br}${os && br !== 'OBS' ? ' on ' + os : ''}${v.path === '/club/index-qa.html' ? ' (QA page)' : ''} #${String(v.id).slice(-4)}`;
}
function pruneScreens() {
  const now = Date.now();
  for (const [k, v] of ctlScreens) if (!screenFresh(v, now)) { ctlScreens.delete(k); clog(`${pageLabel(v)} closed or stopped answering`, 'page'); }
}
setInterval(pruneScreens, 5000).unref();
const EVENT_LABELS = { fight: 'PEPE Dan vs YEE Mouton', quickdraw: 'Quickdraw', reeducate: 'Reeducate', party: 'Dance party', vice: 'DJ sheep welcome', leader: 'Dear Leader arrives', limbo: 'Limbo', conga: 'Conga line', spill: 'Janny spill', yacht: 'Party yacht', cart: 'Coconut cart', fireworks: 'Fireworks',
  glorp: 'Glorp abduction', kisscam: 'Kiss Cam', dancebattle: 'Dance battle', bouncer: 'The bouncer' };
const CMD_NAMES = { shower: 'Light rain', dry: 'Stop the rain', reload: 'Reload the pages', next: 'Camera: next', random: 'Camera: random chatter', wide: 'Camera: wide', follow: 'Camera: follow', reeducate: 'Reeducate',
  peek: 'Camera: look at', runEvent: 'Run event', test: 'Test', say: 'Make someone talk', reset: 'Empty the club', settingsReset: 'Settings back to defaults', beach: 'Go to the beach', club: 'Back to the club', ending: 'Sunset', sunsetBack: 'Reverse Sunset', restart: 'Restart the scene' };

// ---------- files ----------
function send(res, status, type, body, extra = {}) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', ...extra });
  res.end(body);
}
// a file from disk, streamed (Sol QA1 13, 9 Dec 2026: each request read the whole file, 51 MB for the ending video,
// even for HEAD). Byte ranges for the videos, HEAD without the body. Pages, scripts and data stay uncached (a deploy
// must reach open pages at once); pictures and video are revalidated by their ETag instead of downloaded again.
async function sendFile(req, res, file, type) {
  const st = await stat(file);
  const media = /^(image|video|audio|font|model)\//.test(type);
  const etag = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`;
  const head = { 'Content-Type': type, 'Cache-Control': media ? 'no-cache' : 'no-store', 'Accept-Ranges': 'bytes', ETag: etag, 'Last-Modified': new Date(st.mtimeMs).toUTCString() };
  if (media && req.headers['if-none-match'] === etag) { res.writeHead(304, head); res.end(); return; }
  let start = 0, end = st.size - 1, status = 200;
  const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (r && (r[1] || r[2])) {
    if (r[1]) { start = Number(r[1]); if (r[2]) end = Math.min(end, Number(r[2])); } else start = Math.max(0, st.size - Number(r[2]));
    if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}`, 'Cache-Control': 'no-store' }); res.end(); return; }
    status = 206; head['Content-Range'] = `bytes ${start}-${end}/${st.size}`;
  }
  head['Content-Length'] = st.size ? end - start + 1 : 0;
  res.writeHead(status, head);
  if (req.method === 'HEAD' || !st.size) { res.end(); return; }
  const s = createReadStream(file, { start, end });
  s.on('error', () => res.destroy());
  res.on('close', () => s.destroy());
  s.pipe(res);
}
async function fileFrom(root, rel) {
  const file = path.resolve(root, rel);
  if (!file.startsWith(root + path.sep)) return null;
  try { if ((await stat(file)).isFile()) return file; } catch { /* missing */ }
  return null;
}

// The panel password (owner, 10 Dec 2026: "can you put the password back into the club and testclub"). Hosted only:
// CLUB_ADMIN_HASH_FILE names a root-owned file outside the repo with the SHA-256 (hex) of the password, written by
// deploy.sh from the owner's private file; the password itself is never stored on the server, in the repo or in logs.
// Without the variable (this PC, OBS) the panel stays open as before. Guarded: changing settings, panel commands and
// the panel's log. Open: the club page's own reads, its reports (/ctl/state, /ctl/ack, /client-log) and /kick/events.
let ADMIN_HASH = null;
if (process.env.CLUB_ADMIN_HASH_FILE) {
  try { const h = (await readFile(process.env.CLUB_ADMIN_HASH_FILE, 'utf8')).trim().toLowerCase(); if (/^[0-9a-f]{64}$/.test(h)) ADMIN_HASH = Buffer.from(h, 'hex'); } catch { /* below */ }
  if (!ADMIN_HASH) { console.error('CLUB_ADMIN_HASH_FILE is set but holds no SHA-256 hash: refusing to start with an open panel'); process.exit(1); }
}
const authFails = new Map();   // ip -> { t, n }: at most 10 wrong passwords a minute per address
function authed(req) {
  if (!ADMIN_HASH) return true;
  const k = String(req.headers['x-club-key'] || '');
  if (!k || k.length > 200) return false;
  return crypto.timingSafeEqual(crypto.createHash('sha256').update(k, 'utf8').digest(), ADMIN_HASH);
}
function guard(req, res) {   // true when the request may go on; else it answered 401 or 429
  if (authed(req)) return true;
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(), now = Date.now();
  const f = authFails.get(ip) || { t: now, n: 0 };
  if (now - f.t > 60_000) { f.t = now; f.n = 0; }
  f.n++; authFails.set(ip, f);
  if (authFails.size > 500) authFails.clear();
  if (f.n > 10) { send(res, 429, 'text/plain', 'Too many wrong passwords: wait a minute'); return false; }
  send(res, 401, 'text/plain', 'Panel password needed'); return false;
}
// 23 Dec 2026: private add-ons for the owner, kept outside this repo: a folder with addons.json { "Key<letter>": { "dir": "...", "entry": "index.js" } }
// (CLUB_X_DIR, else ../local). On the hosted clubs only a browser that gave the panel password gets the list or a file (a cookie, /x only).
const X_DIR = path.resolve(process.env.CLUB_X_DIR || path.join(PROJECT, 'local'));
const X_TYPES = { ...TYPES, '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.otf': 'font/otf', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const X_COOKIE = ADMIN_HASH ? crypto.createHash('sha256').update(ADMIN_HASH).update(':x').digest('hex') : '';
const xOpen = (req) => (!ADMIN_HASH ? !process.env.CLUB_ADMIN_HASH_FILE && process.env.NODE_ENV !== 'production' : String(req.headers.cookie || '').split(/;\s*/).includes(`x=${X_COOKIE}`));   // (no password set: open on this PC only, closed on a hosted club)
async function serveX(req, res, p) {
  if (p === '/x/open' && req.method === 'POST') {
    if (!guard(req, res)) return;
    res.writeHead(204, { 'Cache-Control': 'no-store', ...(ADMIN_HASH ? { 'Set-Cookie': `x=${X_COOKIE}; Path=/x; HttpOnly; SameSite=Strict; Max-Age=2592000${/https/.test(req.headers['x-forwarded-proto'] || '') ? '; Secure' : ''}` } : {}) });
    res.end(); return;
  }
  let list = {}; try { list = JSON.parse(await readFile(path.join(X_DIR, 'addons.json'), 'utf8')); } catch { /* none here */ }
  const key = /^\/x\/(Key[A-Z])$/.exec(p)?.[1];
  if (key && !list[key]) { send(res, 404, 'text/plain', 'Not found'); return; }
  if (!xOpen(req)) { send(res, 401, 'text/plain', 'Password needed'); return; }
  if (key) { send(res, 200, TYPES['.json'], JSON.stringify({ entry: `/x/f/${key}/${list[key].entry}` }), { 'Cache-Control': 'no-store' }); return; }
  const m = /^\/x\/f\/(Key[A-Z])\/(.+)$/.exec(p), a = m && list[m[1]], file = a && await fileFrom(path.resolve(X_DIR, a.dir), m[2]), type = file && X_TYPES[path.extname(file).toLowerCase()];
  if (!type) { send(res, 404, 'text/plain', 'Not found'); return; }
  await sendFile(req, res, file, type);
}
const clientLog = { t: 0, n: 0 };
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    const p = decodeURIComponent(url.pathname);
    let m;
    // page errors from viewers' browsers (6 Dec 2026: a black screen we couldn't reproduce); short, rate-limited, logged
    if (p === '/client-log' && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => { if (body.length < 3000) body += c; });
      req.on('end', () => {
        const now = Date.now();
        if (now - clientLog.t > 60_000) { clientLog.t = now; clientLog.n = 0; }
        if (++clientLog.n <= 60) log('client:', body.slice(0, 1500).replace(/[\r\n]+/g, ' '));
      });
      res.writeHead(204); res.end(); return;
    }
    if (p === '/kick/events') {
      // Content-Encoding identity: Caddy's encode compressed this stream for browsers and held every frame in its buffer,
      // so panel commands and Kick chat never reached hosted pages (8 Dec 2026; curl asks for no compression and got
      // them). Caddy 2.6 leaves a response alone that already names its encoding (it ignores no-transform).
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store, no-transform', 'Content-Encoding': 'identity', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write(': hi\n\n');
      res.write(settingsFrame());
      res.write(sceneFrame());
      kickClients.add(res);
      if (supList().length) sseWrite(res, `event: supporters\ndata: ${JSON.stringify({ now: Date.now(), list: recentSup })}\n\n`);
      const beat = setInterval(() => sseWrite(res, ': beat\n\n'), 25_000);
      req.on('close', () => { clearInterval(beat); kickClients.delete(res); });
      return;
    }
    if (p === '/ctl/settings' && req.method === 'GET') {
      send(res, 200, TYPES['.json'], JSON.stringify({ values: ctlValues, rev: settingsRev, scene: sceneWant, serverTime: Date.now(), pages: livePages(), connections: kickClients.size, name: CLUB_NAME, textDefaults: TEXT_DEFAULTS })); return;
    }
    // "Now" on the panel (as DinkDonk's /ctl/state): club pages inside OBS or on this PC post what they show every
    // 2 s; the panel reads the fresh ones. Small and capped (at most 20 screens, 15 s old at most, 3 kB each).
    if (p === '/ctl/state' && req.method === 'POST') {
      let b; try { b = await readJson(req, 3000); } catch { send(res, 400, 'text/plain', 'bad'); return; }
      const id = String(b.id || '').slice(0, 40);
      if (!/^[\w-]{4,40}$/.test(id)) { send(res, 400, 'text/plain', 'bad id'); return; }
      if (closedPages.has(id)) { res.writeHead(204, { 'Cache-Control': 'no-store' }); res.end(); return; }   // a late report after closing
      if (b.closed) { closedPages.add(id); setTimeout(() => closedPages.delete(id), 120_000).unref(); const v = ctlScreens.get(id); if (v) { ctlScreens.delete(id); clog(`${pageLabel(v)} was closed`, 'page'); } res.writeHead(204, { 'Cache-Control': 'no-store' }); res.end(); return; }
      const prev = ctlScreens.get(id), cur = { ...cleanScreen(b), id, at: Date.now(), ua: str(req.headers['user-agent'], 300) }, lab = pageLabel(cur);
      ctlScreens.set(id, cur);
      if (!prev) clog(`${lab} is open${cur.hidden ? ' (in the background)' : ''}: ${cur.chatters?.dgg ?? 0} DGG + ${cur.chatters?.kick ?? 0} Kick chatters`, 'page');
      else {
        if (!!prev.hidden !== !!cur.hidden) clog(cur.hidden ? `${lab} went to the background (minimized, covered or another tab in front): it draws nothing, shows wait until it is in front` : `${lab} is in front again`, cur.hidden ? 'bad' : 'page');
        if (prev.evstatus !== cur.evstatus && cur.evstatus && cur.evstatus !== 'idle') clog(`${lab}: ${cur.evstatus}`, 'show');
        if (prev.scene !== cur.scene && cur.scene) clog(`${lab}: ${cur.scene}`, 'show');
      }
      if (ctlScreens.size > 20) for (const k of ctlScreens.keys()) { if (k !== id) { ctlScreens.delete(k); break; } }
      res.writeHead(204, { 'Cache-Control': 'no-store' }); res.end(); return;
    }
    if (p === '/ctl/state') {
      const now = Date.now();
      send(res, 200, TYPES['.json'], JSON.stringify({ screens: [...ctlScreens.values()].filter((v) => screenFresh(v, now)).map((v) => ({ ...v, label: pageLabel(v), ua: undefined, age: now - v.at })), connections: kickClients.size, serverTime: now })); return;
    }
    // a page's answer to a panel command or setting: what it did with it (owner, 8 Dec 2026)
    if (p === '/ctl/ack' && req.method === 'POST') {
      let b; try { b = await readJson(req, 1500); } catch { send(res, 400, 'text/plain', 'bad'); return; }
      const id = String(b.id || '').slice(0, 40);
      if (!/^[\w-]{4,40}$/.test(id)) { send(res, 400, 'text/plain', 'bad id'); return; }
      const v = ctlScreens.get(id) || { id, obs: /^obs-/.test(id), ua: req.headers['user-agent'], path: String(b.path || '') };
      clog(`${pageLabel(v)}: ${String(b.text || '').slice(0, 200)}`, b.bad ? 'bad' : 'ack');
      res.writeHead(204, { 'Cache-Control': 'no-store' }); res.end(); return;
    }
    if (p.startsWith('/x/')) { await serveX(req, res, p); return; }
    if (p === '/ctl/auth') {
      if (!guard(req, res)) return;
      res.writeHead(204, { 'Cache-Control': 'no-store' }); res.end(); return;
    }
    if (p === '/ctl/log') {
      if (!guard(req, res)) return;
      const since = Number(new URL(req.url, 'http://x').searchParams.get('since')) || 0;
      send(res, 200, TYPES['.json'], JSON.stringify({ gen: BOOT, seq: ctlSeq, entries: ctlLog.filter((e) => e.n > since), serverTime: Date.now() })); return;
    }
    if ((p === '/ctl/settings' || p === '/ctl/cmd') && req.method === 'POST') {
      if (!guard(req, res)) return;
      let body;
      try { body = await readJson(req); } catch (e) { send(res, 400, 'text/plain', e.message); return; }
      if (p === '/ctl/cmd') {
        if (!CTL_CMDS.has(body.cmd)) { send(res, 400, 'text/plain', 'Unknown command'); return; }
        log('ctl cmd:', body.cmd);
        const extra = {};
        if (body.cmd === 'reeducate' && !(typeof body.nick === 'string' && /^[\w.-]{1,40}$/.test(body.nick))) { send(res, 400, 'text/plain', 'Bad nick'); return; }
        if ((body.cmd === 'follow' || body.cmd === 'reeducate') && typeof body.nick === 'string' && /^[\w.-]{1,40}$/.test(body.nick)) extra.nick = body.nick;
        if (body.cmd === 'peek' && CTL_PEEKS.has(body.spot)) extra.spot = body.spot;
        if (body.cmd === 'settingsReset') {   // every setting back to its default (as DinkDonk's panel)
          let r; try { r = await commitSettings(() => ctlDefaults()); } catch (e) { clog(e.message, 'bad'); send(res, 500, 'text/plain', e.message); return; }
          log('ctl settings reset'); clog('panel put every setting back to its default', 'cmd');
          send(res, 200, TYPES['.json'], JSON.stringify({ ok: true, values: r.values, rev: r.rev, serverTime: Date.now(), pages: livePages() })); return;
        }
        if (body.cmd === 'say') {   // DinkDonk's "Add a chatter / make someone talk"
          if (typeof body.nick !== 'string' || !/^[\w-]{1,25}$/.test(body.nick)) { send(res, 400, 'text/plain', 'Bad nick'); return; }
          extra.nick = body.nick; extra.text = String(body.text || '').slice(0, 200); extra.emote = String(body.emote || '').slice(0, 64);   // (a Kick emote comes as [emote:id:name])
          extra.src = body.src === 'k' ? 'k' : 'd';
        }
        if (body.cmd === 'test') {
          if (!CTL_TESTS.has(body.what)) { send(res, 400, 'text/plain', 'Unknown test'); return; }
          extra.what = body.what; extra.src = body.src === 'k' ? 'k' : 'd';
          if (body.what === 'poll') testPoll(extra.src);
          if (body.what === 'pollend') { const pl = testPolls[extra.src === 'k' ? 'kick' : 'dgg']; if (pl?.open) { pl.open = false; pl.ends = Date.now(); } }
        }
        if (body.cmd === 'runEvent') { if (!CTL_EVENTS.has(body.event)) { send(res, 400, 'text/plain', 'Unknown event'); return; } extra.event = body.event; }
        let seq = 0;
        const out = () => { seq = ++cmdSeq; ctlBroadcast(ctlFrame({ type: 'cmd', cmd: body.cmd, at: Date.now(), seq, ...extra })); };
        if (['beach', 'club', 'ending', 'sunsetBack', 'restart'].includes(body.cmd)) {
          try { await setScene(body.cmd, (s) => { extra.sceneRev = s.rev; out(); }); } catch (e) { clog(e.message, 'bad'); send(res, 500, 'text/plain', e.message); return; }
        } else out();
        const what = `${CMD_NAMES[body.cmd] || body.cmd}${extra.event ? ': ' + (EVENT_LABELS[extra.event] || extra.event) : extra.what ? ': ' + extra.what : extra.nick ? ': ' + extra.nick : extra.spot ? ': ' + extra.spot : ''}`;
        pruneScreens();
        const n = kickClients.size, back = [...ctlScreens.values()].filter((v) => v.hidden).length;
        clog(`panel sent "${what}" (#${seq}) to ${n} connected page${n === 1 ? '' : 's'}${n ? '' : ': NO club page is connected to this club, nothing will happen'}${back ? ` (${back} in the background)` : ''}`, n ? 'cmd' : 'bad');
        send(res, 200, TYPES['.json'], JSON.stringify({ ok: true, pages: livePages(), connections: n, background: back, seq })); return;
      }
      const changes = {};
      for (const [k, v] of Object.entries(body || {})) {
        const d = CTL_DEFS[k];
        if (!d || !d.check(v)) { send(res, 400, 'text/plain', `Bad value for ${k}`); return; }
        changes[k] = d.norm ? d.norm(v) : v;
      }
      let r; try { r = await commitSettings((cur) => ({ ...cur, ...changes })); } catch (e) { clog(e.message, 'bad'); send(res, 500, 'text/plain', e.message); return; }
      log('ctl settings:', JSON.stringify(body));
      clog(`panel changed ${Object.entries(body || {}).map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join(', ').slice(0, 200)} (sent to ${kickClients.size} connected page${kickClients.size === 1 ? '' : 's'})`, 'cmd');
      send(res, 200, TYPES['.json'], JSON.stringify({ values: r.values, rev: r.rev, serverTime: Date.now(), pages: livePages(), connections: kickClients.size })); return;
    }
    if (p === '/version') { send(res, 200, TYPES['.json'], JSON.stringify({ version: VERSION })); return; }
    if (p === '/polls') { send(res, 200, TYPES['.json'], JSON.stringify({ ...pollsNow(), now: Date.now() })); return; }
    if (p === '/mods') { send(res, 200, TYPES['.json'], JSON.stringify({ dgg: [...dggMods.values()], kick: [...kickMods.values()] })); return; }
    if (p === '/kick/status') { send(res, 200, TYPES['.json'], JSON.stringify({ live: kick.live, title: kick.title, viewers: kick.viewers, checked: kick.checked, unsureSince: kick.unsureSince, kickLink: kick.linkUp, dgg: !!dggUp && dggUp.readyState === 1 })); return; }
    if ((m = /^\/kick\/emote\/(\d{1,12})$/.exec(p))) {
      const e = await cached(`kick:${m[1]}`, 86_400_000, () => fetchBody(`https://files.kick.com/emotes/${m[1]}/fullsize`));
      send(res, 200, e.type, e.body, { 'Cache-Control': 'max-age=86400' }); return;
    }
    // (owner, 28 Dec 2026: "for kick chatters, just take whatever art kick uses for gifts, kicks, etc, for dgg the same") the
    // pictures on a supporter's label, from Kick's and DGG's own servers
    if ((m = /^\/support\/(kicks|kicksub|dgg|flair)\/([a-z0-9_-]{1,40})$/.exec(p))) {
      const u = await supportArt(m[1], m[2]);
      if (!u) { send(res, 404, 'text/plain', 'No such picture'); return; }
      const e = await cached(`support:${u}`, 86_400_000, () => fetchBody(u));
      send(res, 200, /\.svg$/.test(u) ? TYPES['.svg'] || 'image/svg+xml' : e.type, e.body, { 'Cache-Control': 'max-age=86400' }); return;
    }
    if (p === '/7tv/set.json') { const s = await sevenTvSet(); send(res, 200, s.type, s.body); return; }
    // the channel's Kick emotes (names and ids) for the panel's emote boxes; Kick refuses the hosted server, so a saved
    // copy (club/data/kick-emotes.json, 10 Dec 2026) answers when the live list can't be had
    if (p === '/kick/emotes.json') {
      let list = null;
      try {
        const e = await cached('kick:emotes', 6 * 3600_000, () => fetchBody(`https://kick.com/emotes/${CHANNEL}`, { headers: { accept: 'application/json' } }));
        const d = JSON.parse(String(e.body));
        const sets = Array.isArray(d) ? d : [];
        list = sets.flatMap((x) => (x && Array.isArray(x.emotes) && (x.slug === CHANNEL || x.name === 'Global') ? x.emotes : [])).map((x) => ({ id: x.id, name: x.name }));
        if (!list.length) list = null;
      } catch { /* the saved copy */ }
      if (!list) { try { list = JSON.parse(await readFile(path.join(HERE, 'data', 'kick-emotes.json'), 'utf8')).emotes; } catch { list = []; } }
      send(res, 200, TYPES['.json'], JSON.stringify(list), { 'Cache-Control': 'max-age=3600' }); return;
    }
    if ((m = /^\/7tv\/img\/([0-9A-Za-z]{10,40})$/.exec(p))) {
      const e = await cached(`7tv:${m[1]}`, 86_400_000, () => fetchBody(`https://cdn.7tv.app/emote/${m[1]}/2x.webp`));
      send(res, 200, e.type, e.body, { 'Cache-Control': 'max-age=86400' }); return;
    }
    if (p === '/dgg/emote-img') {
      const u = url.searchParams.get('u') || '';
      if (!EMOTE_IMG.test(u)) { send(res, 400, 'text/plain', 'Not an emote image'); return; }
      const e = await cached(`dggimg:${u}`, 86_400_000, () => fetchBody(u));
      send(res, 200, e.type, e.body, { 'Cache-Control': 'max-age=86400' }); return;
    }
    if ((m = /^\/dgg\/(emotes\.json|emotes\.css|flairs\.json)$/.exec(p))) { const a = await dggAsset(m[1]); send(res, 200, a.type, a.body); return; }
    let file = null;
    if (p === '/' || p === '/index.html') file = path.join(HERE, '3d-test.html');   // the 3D club is the default (owner, 12 Dec 2026)
    else if (p === '/classic.html') file = path.join(HERE, 'index.html');   // the regular club, kept for reference
    else if (p === '/control.html' || p === '/club/control.html') file = path.join(HERE, 'control.html');
    else if (p.startsWith('/club/shared/')) file = await fileFrom(SHARED, p.slice(13));   // core.js fetches shared/... relative to the page (QA copy lives in /club/)
    else if (p.startsWith('/club/')) file = await fileFrom(HERE, p.slice(6));
    else if (p.startsWith('/mm/')) file = await fileFrom(PROJECT, p.slice(4));
    else if (p.startsWith('/shared/')) file = await fileFrom(SHARED, p.slice(8));
    const type = file && TYPES[path.extname(file).toLowerCase()];
    if (!file || !type) { send(res, 404, 'text/plain', 'Not found'); return; }
    await sendFile(req, res, file, type);
  } catch (error) {
    if (!res.headersSent) send(res, 502, 'text/plain', String(error.message || error));
  }
});
server.on('upgrade', (req, socket) => {
  if (new URL(req.url, 'http://x').pathname !== '/__dgg_chat_ws') { socket.destroy(); return; }
  const s = wsAccept(req, socket);
  if (!s) return;
  dggClients.add(s);
  s.on('close', () => dggClients.delete(s));
  s.on('error', () => dggClients.delete(s));
});
server.listen(PORT, '127.0.0.1', async () => {
  log(`club prototype on http://127.0.0.1:${PORT}/  (Kick channel ${CHANNEL})`);
  dggConnect();
  await loadKick(); await loadSupport();
  await kickChannel();
  setInterval(kickChannel, 60_000);
  kickConnect();
});
