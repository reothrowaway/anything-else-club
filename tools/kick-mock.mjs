// Test only (6 Dec 2026): a local stand-in for Kick's Pusher socket that sends one subscription, one gift and a poll
// shaped exactly as Kick's events (field names from kick-js src/types/events.ts and SubLink's KickClient). The club
// server connects to it when started with KICK_WS_URL=ws://127.0.0.1:<port>. Real chat stays real: DGG is untouched.
import http from 'node:http';
import crypto from 'node:crypto';
const PORT = Number(process.argv[2] || 18779);
const frame = (o) => { const d = Buffer.from(JSON.stringify(o)); const h = d.length < 126 ? Buffer.from([0x81, d.length]) : Buffer.from([0x81, 126, d.length >> 8, d.length & 255]); return Buffer.concat([h, d]); };
const ev = (event, data) => frame({ event, channel: 'chatrooms.49301716.v2', data: JSON.stringify(data) });
const srv = http.createServer((q, r) => { r.writeHead(404); r.end(); });
srv.on('upgrade', (req, sock) => {
  const acc = crypto.createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  sock.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${acc}\r\n\r\n`);
  sock.on('data', () => {});
  sock.write(frame({ event: 'pusher:connection_established', data: JSON.stringify({ socket_id: '1.1', activity_timeout: 120 }) }));
  const at = (ms, f) => setTimeout(() => { if (!sock.destroyed) sock.write(f); }, ms);
  const T = Number(process.env.MOCK_DELAY || 30000);
  at(T, ev('App\Events\SubscriptionEvent', { chatroom_id: 49301716, username: 'MockSubber', months: 3 }));
  at(T + 15000, ev('App\Events\GiftedSubscriptionsEvent', { chatroom_id: 49301716, gifted_usernames: ['a1', 'b2', 'c3', 'd4', 'e5'], gifter_username: 'MockGifter' }));
  at(T + 30000, ev('App\Events\PollUpdateEvent', { poll: { title: 'Mock poll: is the club good?', options: [{ id: 1, label: 'Yes', votes: 7 }, { id: 2, label: 'Very', votes: 12 }], duration: 60, remaining: 45, result_display_duration: 15, has_voted: false, voted_option_id: null } }));
  at(T + 33000, ev('App\Events\GiftsLeaderboardUpdated', { chatroom_id: 49301716 }));   // must NOT celebrate
  at(T + 50000, ev('App\Events\PollDeleteEvent', { poll_id: 'x' }));
  console.log('client connected');
});
srv.listen(PORT, '127.0.0.1', () => console.log('kick mock on', PORT));
