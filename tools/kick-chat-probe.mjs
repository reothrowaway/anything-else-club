// Ask Kick's realtime endpoint for the current Pusher key, then listen to chatrooms for 20 s. Prints only shapes and counts.
const rooms = process.argv.slice(2);
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const r = await fetch('https://web.kick.com/api/v1/realtime/connection', { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': UA, accept: 'application/json' },
  body: JSON.stringify({ client: { id: crypto.randomUUID(), type: 'web' }, capabilities: { accepted_providers: [{ provider: 'pusher' }] } }) });
const txt = await r.text(); console.log('realtime', r.status, txt.slice(0, 300).replace(/"token":"[^"]+"/g, '"token":"…"'));
let key = '34bf7a0ff419a2a775b9', cluster = 'us2';
try { const c = JSON.parse(txt).data.connections.find(x => x.provider === 'pusher'); if (c) { key = c.credentials.app_key; cluster = c.credentials.cluster; } } catch {}
console.log('using', key, cluster);
const ws = new WebSocket(`wss://ws-${cluster}.pusher.com/app/${key}?protocol=7&client=js&version=8.4.0&flash=false`);
let n = 0, sample = null, emoteTag = 0;
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.event === 'pusher:connection_established') rooms.forEach(id => ws.send(JSON.stringify({ event: 'pusher:subscribe', data: { auth: '', channel: `chatrooms.${id}.v2` } })));
  else if (m.event === 'pusher_internal:subscription_succeeded') console.log('subscribed', m.channel);
  else if (m.event.includes('ChatMessage')) { n++; const d = JSON.parse(m.data); if (/\[emote:\d+:[^\]]+\]/.test(d.content || '')) emoteTag++;
    if (!sample) sample = { event: m.event, keys: Object.keys(d), sender: Object.keys(d.sender || {}), identity: Object.keys((d.sender || {}).identity || {}) }; }
  else if (m.event !== 'pusher:pong') console.log('event', m.event, JSON.stringify(m.data).slice(0, 160));
};
setTimeout(() => { console.log('chat messages in 20 s:', n, '| with [emote:ID:NAME] tags:', emoteTag); console.log('sample', JSON.stringify(sample)); ws.close(); process.exit(0); }, 20000);
