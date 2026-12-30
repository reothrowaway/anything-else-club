// Q5A. The regular page's L3 and L5 routines (index.html), using the 3D crowd's
// routing, cutouts, speech, camera and event director. See 3d-shows-beach.js for the sand.
export function makeClubShows(C, H) {
  const { walkers, director, events, SB, scene, face, beatAt, isDancer, cast, release, go, nearestClear, removeWalker, endFollow, people } = C;
  const { q, rnd, clamp, frac, tx, screenNote, life, freeSeat, makeWalker, setEmote, entryPoint, isFree: free,
    slotOf, groupCenter, joinGroup, leaveGroup, groups, onDance, inClubFloor, personH, reachable, activeJannies,
    JAN_EMOTE, KICK_EMOTE, MOD_LIST, addJanny, janLeave, janTarget, floatAt, clearPx, cellAt, CELL, DIRS, mask, nav,
    SHOWS, EVENT_NAMES, DANCE_RE, cheer, emoteHits, startShow, newTarget } = H;
  const Z8 = 8;
  // (L5b) a life pick's call at bubble-text size on a dark plate, close above the speaker; '{coco}' in the text is the
  // page-drawn pixel coconut (no art pack)
  let l5CocoUrl = null;
  function l5Coco() {
    if (l5CocoUrl) return l5CocoUrl;
    const rows = ['.......P..', '......P...', '...kkPkk..', '..kwwWwwk.', '.kwWWWWwgk', '.kGgwwwggk', '.kGggggggk', '.kgggggddk', '..kgggddk.', '...kkkkk..'];
    const col = { k: '#14240c', w: '#fff3cf', W: '#ffffff', g: '#4fb53a', G: '#a6ee70', d: '#2b7424', P: '#ff4fd8' };
    const c = document.createElement('canvas'); c.width = 10; c.height = rows.length;
    const g = c.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (col[ch]) { g.fillStyle = col[ch]; g.fillRect(x, y, 1, 1); } }));
    return (l5CocoUrl = c.toDataURL());
  }
  function l5Float(w, text, color = '#ffe27a', o = {}) {
    if (!w || walkers.get(w.key) !== w) return;
    const f = document.createElement('div');
    f.className = `l5f${o.emoji ? ' emo' : ''}`; f.style.color = color; f.style.transition = 'none';
    const parts = String(text).split('{coco}');
    parts.forEach((p, i) => { if (p) f.append(p); if (i < parts.length - 1) { const im = document.createElement('img'); im.src = l5Coco(); im.alt = ''; f.append(im); } });
    H.labels.append(f);
    w.floats = (w.floats || []).concat({ el: f, at: performance.now(), life: true, rise: o.rise ?? 22 });
    setTimeout(() => f.remove(), 2800);
  }
  // ---------- chat reactions (L3; owner, 10 Dec 2026: "Yes, add them", the L1 life pass's three page-only picks) ----------
  // The L1 watch found chatters never react to one another (about 8% of DGG lines name another chatter in the room) and
  // nobody can call a janny. Two of the picks live here (the third, the beach ball, is beach.js):
  //   namecall  a message that names a chatter in the room (whole word, with or without @, any case, DGG and Kick alike)
  //             sends the speaker over to talk to them: in the club a two-person talk group round the named chatter
  //             (as a lone talker goes to a janny), at the beach a spot next to them on the sand or in the water.
  //             ?namecall=0 off.
  //   jancall   "janny", "jannies", "mods", MOPPING or cpMOP (whole words; MOPPING is the janny emote in both chats, 11 Dec 2026) brings the nearest janny over to mop (club) or rake
  //             (beach) round the caller for 10-15 s; the chatters near the caller salute it (o7). ?jancall=0 off.
  // Everything runs on a chat line (a few map lookups per message) or on the few calls in progress: nothing scans the
  // room every frame.
  const l3 = { namecall: q.get('namecall') !== '0', jancall: q.get('jancall') !== '0', calls: [], jans: [], anchors: new Set(),
    pairAt: new Map(), callerAt: new Map(), janLast: 0, lines: [], log: [] };
  const l3note = (s) => { l3.log.push(`${new Date().toTimeString().slice(0, 8)} ${s}`); if (l3.log.length > 40) l3.log.shift(); };
  const L3_FAR = 900;   // stage px: about 25 s of walking
  const L3_PAIR_MS = 120_000, L3_MAX = 4, L3_CALLER_MS = 120_000, L3_JAN_GAP = 20_000;
  // names that are also everyday chat words: a chatter called "chat" or "based" isn't named every time someone says it
  const L3_COMMON = new Set(`the and you for are but not was all any can had her his him its one our out day get has how man new now old see two way who
    boy did let put say she too use yes yeah yep nah nope lol lmao lmfao rofl kek kekw omg wtf idk imo tbh btw brb gtg ngl fr ong
    what when where which while with this that than then them they there their these those here have from been were will would
    could should about after again also back because before being best both come does doing done down each even ever every
    first give going good great into just know last like little long look make many more most much must need never next only
    other over people really right said same some still such sure take tell thing think time very want well what work year
    your yours okay chat stream streamer mods mod janny jannies dgg kick based cringe real true fake nice cool gg wp ez rip
    hello hey bye cya gn gm thanks thank thx pls please sorry man dude bro guys guy girl lmaoo haha hahaha xd poggers pog
    copium hopium cope seethe mald ratio lul lulw omegalul monka sadge pepe yee destiny dan mouton club beach movie music
    song game games play playing played live today tonight tomorrow yesterday morning night week weekend love hate fun funny
    true false wait stop start watch watching see seen look looking listen sound vote poll question answer agree disagree
    big small huge tiny hot cold new old high low left right top bottom red blue green black white king queen god lord
    yes no maybe never always someone anyone everyone nobody something anything everything nothing why how who`.split(/\s+/).filter(Boolean));
  // a chatter who can walk over or be walked to: in the room, not in a show, the camera's follow, the door queue, the
  // ending's couple, leaving or held for an arrival; at the beach the beach's own rules (Beach.l3) decide
  // (at the beach every walker is the beach's to move, w.script included: Beach.l3 checks show, spot and arrival there)
  const l3Free = (w) => !!w && walkers.get(w.key) === w && !w.leaving && !w.performer && !w.couple && !(w.hold > 0) && director.follow?.w !== w &&
    (window.Beach?.active ? true : !w.script && !w.queued);
  const l3Pair = (a, b) => (a.key < b.key ? `${a.key}|${b.key}` : `${b.key}|${a.key}`);
  // the chatter a message names: its words, 3-25 letters, not the speaker, not an everyday word, not an emote's name
  function l3Named(w, text) {
    const own = w.nick.toLowerCase(), seen = new Set(), other = w.src === 'd' ? 'k' : 'd';
    for (const word of String(text).replace(KICK_EMOTE, ' ').split(/[^A-Za-z0-9_]+/)) {
      if (word.length < 3 || word.length > 25) continue;
      const lw = word.toLowerCase();
      if (seen.has(lw) || lw === own || L3_COMMON.has(lw) || SB.emotes.names.has(word) || H.seven[word]) continue;
      seen.add(lw);
      if (seen.size > 40) break;
      const o = walkers.get(`${w.src}:${lw}`) || walkers.get(`${other}:${lw}`);
      if (o && o !== w) return o;
    }
    return null;
  }
  function l3Busy(w) { return l3.calls.some((c) => (c.s === w || c.o === w) && l3Live(c)); }
  function l3Live(c) {
    if (c.beach) return !!window.Beach?.l3?.live(c.beach);
    return walkers.get(c.s.key) === c.s && c.s.group === c.g && (!c.g.anchor || l3.anchors.has(c.g.anchor) || performance.now() - c.at < 2000);
  }
  // does the named chatter still hold the pair talk? (stepGroups)
  function l3Stays(g) {
    const a = g.anchor;
    return l3Free(a) && !a.beach && !a.group && !isDancer(a) && Math.hypot(a.x - g.c[0], a.y - g.c[1]) < 40;
  }
  // the two face each other (the members already face the group's centre)
  function l3Face(g, here) {
    const a = g.anchor || g.jan, m = here[0];
    if (!a || !m || !a.emote?.name || Math.abs(m.x - a.x) < 2) return;
    const k = Math.round(m.x);
    if (a.faceT !== k) { a.faceT = k; face(a, m.x - a.x); }
  }
  // a pair talks side by side, facing each other: the slot on the speaker's side first, then the other side, and a side
  // where nobody else is headed (go() nudges a goal that lands on someone else's spot, which put the speaker right in
  // front of the named one in a crowd); back and front only when both sides are taken
  function l3Slots(g, s) {
    const sides = s.x < groupCenter(g)[0] ? [0, 1] : [1, 0];
    const clear = (i) => { const [x, y] = slotOf(g, i); for (const o of walkers.values()) if (o !== s && o !== g.anchor && o !== g.jan && Math.hypot(o.tx - x, (o.ty - y) * 1.6) < 20) return false; return true; };
    return [...sides.filter(clear), ...sides.filter((i) => !clear(i)), 2, 3];
  }
  function nameCall(s, o, why = 'chat') {
    if (!l3.namecall || !scene || !l3Free(s) || !l3Free(o) || s === o || s.jan || isDancer(s)) return false;
    const now = performance.now();
    if (l3.calls.filter(l3Live).length >= L3_MAX || l3Busy(s) || l3Busy(o)) return false;
    const pk = l3Pair(s, o);
    if (Date.now() - (l3.pairAt.get(pk) || 0) < L3_PAIR_MS) return false;
    let call = null;
    if (window.Beach?.active) {   // at the beach: only once landed, never on the way down or up or in the ending
      if (window.Beach.mode !== 'beach' || !window.Beach.l3) return false;
      const b = window.Beach.l3.nameCall(s, o);
      if (!b) return false;
      call = { s, o, beach: b, at: now };
    } else {
      if (s.beach || o.beach || s.l3Held || s.group?.anchor === o || (s.group && s.group === o.group)) return false;
      if (Math.hypot(o.x - s.x, o.y - s.y) > L3_FAR) return false;   // across the whole club: they'd still be walking when the talk is over
      if (!o.jan && (isDancer(o) || onDance(o.x, o.y))) return false;   // dancing: the floor is theirs, nobody walks on it
      const stay = rnd(20, 40);
      let g = null;
      if (o.group) {   // already talking somewhere: join them there (a talk group holds four)
        g = o.group;
        if (g.anchor || g.members.length >= 4 || !joinGroup(s, g)) return false;
      } else if (o.jan) {   // a janny: as a lone talker goes to one (it stops and listens)
        if (o.held || o.l3Call || groups.some((x) => x.jan === o)) return false;
        g = { spot: null, c: [o.x, o.y], r: personH(o.y) * 0.95, members: [], next: 1.2, last: null, jan: o, l3: true };
        if (!joinGroup(s, g, l3Slots(g, s))) return false;
        o.pause = Math.max(o.pause, 1); o.path = []; o.tx = o.x; o.ty = o.y; o.mopping = false;
        groups.push(g);
      } else {   // the named chatter stops where they are (seated: stays seated) and the speaker comes to them
        if (o.held || o.l3Held || groups.some((x) => x.anchor === o)) return false;
        const was = { path: o.path, tx: o.tx, ty: o.ty, pause: o.pause };
        if (!o.seat) { o.path = []; o.tx = o.x; o.ty = o.y; o.pause = Math.max(o.pause, 1); }
        g = { spot: null, c: [o.x, o.y], r: personH(o.y) * 0.95, members: [], next: 1.2, last: null, jan: null, anchor: o, l3: true };
        if (!joinGroup(s, g, l3Slots(g, s))) { Object.assign(o, was); return false; }
        if (o.goSeat) { if (o.goSeat.taken === o) o.goSeat.taken = null; o.goSeat = null; }   // (a stool on the way: given back)
        o.l3Held = true; l3.anchors.add(o);
        groups.push(g);
      }
      s.stayT = stay; s.l3Stay = stay; s.l3Group = g;
      call = { s, o, g, at: now };
    }
    l3.calls.push(call);
    l3.pairAt.set(pk, Date.now());
    if (l3.pairAt.size > 400) for (const [k, at] of l3.pairAt) if (Date.now() - at > L3_PAIR_MS) l3.pairAt.delete(k);
    l3note(`namecall ${s.src}:${s.nick} -> ${o.src}:${o.nick}${o.jan ? ' (janny)' : ''}${call.beach ? ' (beach)' : o.group && call.g === o.group ? ' (joins their group)' : ''} [${why}]`);
    return true;
  }
  // ----- janny on call -----
  const L3_JAN_RE = /(^|[^A-Za-z0-9_])(jann(?:y|ies)|mods|MOPPING|cpMOP)(?![A-Za-z0-9_])/i;
  // the janny coming over gets a broom over its head (the regular club's chatters also pop "o7" here; no o7 pop-ups in
  // 3D: owner, 12 Dec 2026)
  function l3Salute(c, j) {
    floatAt(j, '🧹', '#7ff7f0');   // (no words over the shows in 3D: owner, 12 Dec 2026)
  }
  // a patch of club floor by the caller (not the dance floor, not right on top of them)
  // (a route is searched for at most three of them: a chat line mustn't cost a frame)
  function l3PatchBy(j, c) {
    const R = personH(c.y), a0 = rnd(0, Math.PI * 2);
    let tries = 0;
    for (let i = 0; i < 24 && tries < 3; i++) {
      const a = a0 + (i / 24) * Math.PI * 2, r = R * rnd(0.7, 1.25);
      const p = [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * 0.5];
      if (!inClubFloor(p[0], p[1]) || onDance(p[0], p[1])) continue;
      tries++;
      if (reachable(j, p)) return p;
    }
    return null;
  }
  function callJanny(c, why = 'chat') {
    if (!l3.jancall || !scene || !l3Free(c) || c.jan) return false;
    const now = Date.now();
    if (now - l3.janLast < L3_JAN_GAP || now - (l3.callerAt.get(c.key) || 0) < L3_CALLER_MS) return false;
    let ok = false, who = '';
    if (window.Beach?.active) {
      if (window.Beach.mode !== 'beach' || !window.Beach.l3) return false;
      const j = window.Beach.l3.callJanny(c);
      if (j) { ok = true; who = j.nick; }
    } else {
      if (c.beach) return false;
      // the nearest janny who is free: not in a show, not listening to someone, not already on a call
      const js = activeJannies().filter((j) => walkers.get(j.key) === j && !j.script && !j.held && !j.l3Call && !j.beach && !groups.some((g) => g.jan === j));
      js.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
      for (const j of js.slice(0, 2)) {
        const p = l3PatchBy(j, c);
        if (!p) continue;
        j.l3Call = { c, until: 0, deadline: performance.now() + 30_000 };
        j.pause = 0; go(j, p);
        l3.jans.push(j);
        ok = true; who = j.nick;
        break;
      }
    }
    if (!ok) return false;
    l3.janLast = now; l3.callerAt.set(c.key, now);
    if (l3.callerAt.size > 400) for (const [k, at] of l3.callerAt) if (now - at > L3_CALLER_MS) l3.callerAt.delete(k);
    l3note(`jancall ${c.src}:${c.nick} -> janny ${who}${window.Beach?.active ? ' (beach)' : ''} [${why}]`);
    return true;
  }
  // the janny's next mop patch while on call (janTarget asks): by the caller until the time is up
  function l3JanPatch(j) {
    const k = j.l3Call;
    if (!k) return null;
    const t = performance.now();
    if (walkers.get(k.c.key) !== k.c || k.c.leaving || k.c.beach || (k.until && t > k.until) || (!k.until && t > k.deadline)) { j.l3Call = null; return null; }
    return l3PatchBy(j, k.c);
  }
  // per frame: only the jannies on call (usually none): the 10-15 s start when the janny reaches the caller
  function stepL3() {
    const t = performance.now();
    // once a second: note how each walk-over went (for the check's log; at most four calls)
    if (l3.calls.length && t > (stepL3.next || 0)) {
      stepL3.next = t + 1000;
      for (let i = l3.calls.length - 1; i >= 0; i--) {
        const c = l3.calls[i];
        if (c.beach) { if (c.beach.end && !c.talkAt) c.talkAt = t; }
        else if (c.s.arrived && c.s.group === c.g && !c.talkAt) c.talkAt = t;
        if (l3Live(c)) continue;
        l3.calls.splice(i, 1);
        const sw = c.s, why = c.beach ? c.beach.why || 'over' : c.g?.l3End || (walkers.get(sw.key) !== sw ? 'speaker gone' : sw.leaving ? 'speaker leaving' : sw.script ? 'speaker in a show' : sw.beach ? 'beach trip' : sw.group ? 'speaker in another group' : 'speaker left the talk');
        l3note(`namecall over ${c.s.nick} -> ${c.o.nick}: ${c.talkAt ? `walked ${((c.talkAt - c.at) / 1000).toFixed(0)} s, talked ${((t - c.talkAt) / 1000).toFixed(0)} s` : `never got there (${((t - c.at) / 1000).toFixed(0)} s)`}, ${why}`);
      }
    }
    if (!l3.jans.length) return;
    for (let i = l3.jans.length - 1; i >= 0; i--) {
      const j = l3.jans[i], k = j.l3Call;
      if (!k || walkers.get(j.key) !== j || j.leaving) { if (k) j.l3Call = null; l3.jans.splice(i, 1); continue; }
      if (!k.until && Math.hypot(j.x - k.c.x, j.y - k.c.y) < personH(k.c.y) * 2.2) { k.until = t + rnd(10, 15) * 1000; l3Salute(k.c, j); }
      if ((k.until && t > k.until) || (!k.until && t > k.deadline) || walkers.get(k.c.key) !== k.c) { j.l3Call = null; l3.jans.splice(i, 1); }
    }
  }
  // Both message paths call this once. Only normal walkers can initiate calls.
  function line(key) {
    l5Line(key);
    const now = Date.now();
    l3.lines.push(now);
    while (l3.lines.length && now - l3.lines[0] > 5000) l3.lines.shift();
    if (l3.lines.length >= 16) window.Beach?.l3?.moment('burst');   // (a message burst: 16+ lines in 5 s; the beach decides)
  }
  function l3OnChat(w, text, tokens) {
    if (l3.jancall && (L3_JAN_RE.test(text) || (tokens || []).some((t) => (t.name === 'cpMOP' || t.name === JAN_EMOTE))) && callJanny(w)) return;
    if (l3.namecall) { const o = l3Named(w, text); if (o) nameCall(w, o); }
  }
  // test hooks (L3 check: trigger a feature once on real chatters, e.g. L3.callJanny('somenick'))
  const l3Find = (nick) => [...walkers.values()].find((w) => w.nick.toLowerCase() === String(nick).toLowerCase());
  window.L3 = { log: l3.log, state: () => ({ namecall: l3.namecall, jancall: l3.jancall, calls: l3.calls.filter(l3Live).map((c) => `${c.s.nick}->${c.o.nick}${c.beach ? ' (beach)' : ''} ${Math.round(Math.hypot(c.s.x - c.o.x, c.s.y - c.o.y))}px${c.s.arrived || c.beach?.end ? ' talking' : ' walking'}`), jannies: l3.jans.map((j) => `${j.nick}->${j.l3Call?.c.nick}${j.l3Call?.until ? ' mopping' : ' coming'}`), anchors: [...l3.anchors].map((a) => a.nick), beach: window.Beach?.l3?.state?.() }),
    callJanny: (nick) => callJanny(l3Find(nick), 'test hook'), nameCall: (a, b) => nameCall(l3Find(a), l3Find(b), 'test hook'), named: (nick, text) => l3Named(l3Find(nick), text)?.nick || null };

  // ---------- life picks in the club (L5; owner, 10-11 Dec 2026: the conga line and the janny spill) ----------
  // (the party yacht and the coconut cart are the beach's: beach.js, "life picks at the beach (L5)")
  //   conga  ?conga=0 off. Always led by a stand-in walker wearing PepoTurtle (owner). It walks in at the east door to
  //          the bar-stair foot; the followers line up behind it on the NOTES-L2 loop over the medallion floor, then the
  //          line goes two laps (clockwise on screen), cuts across and breaks up with one big kick: steps on beats 1-3,
  //          the kick on 4 (alternating sides), 80 px a bar at the room's BPM (~40 px/s), ~55-60 s in all. It is a show
  //          (EVENT_NAMES.conga), so it never overlaps another show and a camera key ends it. Starts on a dance combo
  //          (4+ chatters, the same dancing emote, 10 s: the club's own combo detector; the combo's chatters follow, up
  //          to 10), in the event director's small-show rotation (needs 4 free chatters), or from the panel (fills
  //          from the nearest free chatters); automatically at most once per 8 min, never during another show, a
  //          camera follow or the beach trip. While it runs, chatters who post a dancing emote (or the combo's) join at
  //          the tail, and free chatters standing by the tail latch on now and then, up to 10 followers.
  //   spill  ?spill=0 off. On a chat spike (15+ lines from 8+ chatters in 10 s, DGG and Kick together, and 2.5x the
  //          5-min average), at most once per 6 min, or from the panel: a chatter near the walkway (one who chatted in
  //          the spike or carries a drink first) walks to P1/P2/P3 (NOTES-L2) and drops their drink; the next passer-by
  //          slips (else the spiller): feet out, sits, gets up; the nearest janny brings the wet-floor sign (a stand-in
  //          janny if none is on duty), sets it, mops until the puddle has shrunk away, picks the sign up (~25-35 s).
  //          While the sign stands, a 90x40 ellipse round puddle and sign is out of the walk mask, so routes go round
  //          it. Never during a show (the conga included) or the beach trip; the director watches until the puddle is dry.
  // Per frame: nothing unless one runs (the spill's passer-by check looks at the room only until the sign is up).
  const LIFE_B = '/club/art/life-b/';
  const CONGA_COOL = 8 * 60_000, SPILL_COOL = 6 * 60_000;
  const l5 = { conga: q.get('conga') !== '0', spill: q.get('spill') !== '0', art: null, seq: 0, congaLast: -1e9, spillLast: -1e9,
    msgs: [], since: performance.now(), spikeNote: 0, sp: null, spillWant: null, log: [] };
  const l5note = (s) => { l5.log.push(`${new Date().toTimeString().slice(0, 8)} ${s}`); if (l5.log.length > 60) l5.log.shift(); };
  // the panel's Now list and log name the life events like the shows (events.status / events.log)
  function lifeStatus(name, what, since) {
    events.status = `${name}: ${what}`;
    if (what !== 'playing') { (events.log ||= []).push(`${new Date().toTimeString().slice(0, 8)} ${events.status}${since ? ` (${((performance.now() - since) / 1000).toFixed(0)} s)` : ''}`); if (events.log.length > 12) events.log.shift(); }
  }
  const lifeNow = () => [l5.sp ? 'Janny spill' : window.Beach?.sand?.phase ? 'Beach spill' : '', ...(window.Beach?.l5?.now?.() || [])].filter(Boolean); // L2
  (async () => {   // the puddle and the wet-floor sign (club/art/life-b, read only)
    try {
      const m = await (await fetch(LIFE_B + 'manifest.json', { cache: 'no-store' })).json();
      l5.art = Object.fromEntries(m.assets.filter((a) => a.room === 'club').map((a) => [a.id, a]));
    } catch { l5.art = null; }
  })();
  // a sheet sprite at the stage's 2x pixels (nearest neighbour), drawn at a pin minus its anchor
  function l5Sprite(a, z, root = LIFE_B) { // L2
    const W = a.cell_stage_px[0], H = a.cell_stage_px[1], el = document.createElement('div');
    el.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;background:url("${root}${a.file}") 0 0/${a.cols * W}px ${a.rows * H}px no-repeat;image-rendering:pixelated;pointer-events:none;z-index:${z}`;
    people.append(el);
    // Q5C: solid cutouts hide rings drawn later. Reflections, wake and
    // ground shadows are translucent and must leave the depth underneath.
    if (['yacht', 'coconut-cart', 'wet-floor-sign'].includes(a.id)) el.dataset.m3dSolid = '1';
    const S = { el, bp: '', tr: '', z,
      frame(col, row) { const bp = `${-col * W}px ${-row * H}px`; if (bp !== S.bp) { S.bp = bp; el.style.backgroundPosition = bp; } },
      at(x, y, z2, anc = a.anchor_stage_px) {
        const tr = `translate(${Math.round(x - anc[0])}px, ${Math.round(y - anc[1])}px)`;
        if (tr !== S.tr) { S.tr = tr; el.style.transform = tr; }
        if (z2 != null && z2 !== S.z) { S.z = z2; el.style.zIndex = String(z2); }
      }, remove() { el.remove(); } };
    return S;
  }
  // a stand-in walker (not a chatter): the conga's PepoTurtle (and the beach's FLIPMYBURGER vendor, via __club)
  function standIn(base, nick, emote, color, at) {
    const w = makeWalker(`p:${base}:${++l5.seq}`, 'd', nick, color);
    walkers.set(w.key, w); freeSeat(w);   // (makeWalker may have picked a stool for it)
    w.performer = true; w.script = true; w.standIn = true; w.last = Date.now() - 600_000; w.holds = -1;
    if (at) { [w.x, w.y] = at; w.tx = w.x; w.ty = w.y; w.path = []; w.hold = 0.45; }
    setEmote(w, { t: 'emote', name: SB.emotes.names.has(emote) ? emote : 'PEPE' });
    return w;
  }
  // ----- the conga line -----
  const CONGA_LOOP = [[1190, 572], [1290, 590], [1345, 628], [1322, 664], [1236, 674], [1150, 712], [1060, 708], [1000, 672], [1000, 626], [1080, 588]];
  const CONGA_CUT = [[1190, 572], [1290, 590], [1345, 628], [1322, 664], [1170, 650]];   // the third time round: up to the east bend, then across to END
  const CONGA_GAP = 44, CONGA_BAR = 80, CONGA_MAX = 10, CONGA_MID = [1172, 645];
  // (L5b) the kick fans the line out on the medallion around CONGA_KICK (sorted by x: nobody crosses)
  const CONGA_KICK = [1185, 645];   // (L5c: rows a little higher and further west, clear of high table 3's stools)
  // The camera (owner, 30 Dec 2026: "The conga line event should also make the director zoom in to it"; until then one fixed
  // 1.6x shot with the marquee in it, no closer than the club's resting view): moves in on the line's start while they
  // gather, follows the line, and has the whole row in frame for the kick. It aims at the box round the line, a little
  // toward the leader, as close as the line's length lets it fit into the middle 1000x700 px (all that the streamer's
  // small window shows). The line is taken from the route at its average speed, not from the walkers: they stop on every
  // 4th beat. stepCamera trails a moving target by its smoothing time, so it aims where the line will be CONGA_LAG later.
  const CONGA_LAG = 1400, CONGA_HEAD = 72;   // ms; an emote's height on the loop with its name (stage px)
  function congaCam(s, t) {
    const R = s.R, dt = clamp((t - (s.camT || t)) / 1000, 0, 0.1), slow = (sec) => 1 - Math.exp(-dt / sec); s.camT = t;
    // the closest and the widest of the follow, from "How close shots get", and always closer than the resting view
    const lo = Math.min(Math.max(3, director.zoom), Math.max(clamp(director.zoom * 0.6, 2.2, 2.8) * 0.8, C.WIDE_Z * 1.3)), hi = Math.max(lo, clamp(director.zoom * 0.6, 2.2, 2.8));
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, hx = null, hy = 0;
    const add = (p) => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); };
    if (s.spread) for (const m of s.spread) add(m.to);
    else {
      // someone who joins or leaves makes the line grow or shrink over a second, not at once
      let n = s.line.length; if (s.phase === 'dance') { n = 0; for (const f of s.line) if (f.in) n++; }
      s.camN = s.camN == null ? n : s.camN + (n - s.camN) * slow(1.2);
      const b = s.phase === 'dance' ? beatAt(t + CONGA_LAG) - s.b0 : 0, sl = Math.min(R.end, R.s0 + (b > 0 ? CONGA_BAR / 4 * b + 10 * Math.min(1, b / 4) : 0));
      const head = R.at(sl); add(head); hx = head[0]; hy = head[1];
      for (let i = 1; i < s.camN; i++) add(R.at(sl - CONGA_GAP * i));
      add(R.at(sl - CONGA_GAP * s.camN));
      // the last seconds of the route: already on the way to the kick's row
      const k = clamp(1 - (R.end - sl) / 130, 0, 1);
      if (k > 0) { const e = k * k * (3 - 2 * k), to = (a, v) => a + (v - a) * e; x0 = to(x0, CONGA_KICK[0] - 160); x1 = to(x1, CONGA_KICK[0] + 185); y0 = to(y0, 614); y1 = to(y1, 664); hx = to(hx, CONGA_KICK[0]); hy = to(hy, 640); }
    }
    let x = (x0 + x1) / 2, y = (y0 + y1) / 2;
    if (hx != null) { x += (hx - x) * 0.2; y += (hy - y) * 0.2; }
    y -= CONGA_HEAD / 2;
    let z = clamp(Math.min(480 / (Math.max(x - x0, x1 - x) + 38), 335 / Math.max(y - y0 + CONGA_HEAD, y1 - y + 12)), lo, hi);
    if (s.phase === 'gather') { const k = clamp((t - s.start) / 6000, 0, 1); z = lo * 0.85 + (z - lo * 0.85) * k * k * (3 - 2 * k); }
    const c = s.cam || (s.cam = { x, y, z });
    c.x += (x - c.x) * slow(0.35); c.y += (y - c.y) * slow(0.35); c.z += (z - c.z) * slow(0.8);
    return c;
  }
  function congaSpread(n) {
    const rows = n <= 4 ? [[n, 650, 0]] : [[Math.ceil(n / 2), 614, 0], [Math.floor(n / 2), 664, 39]], out = [];
    for (const [cnt, y, dx] of rows) { const step = cnt > 1 ? Math.min(78, 330 / (cnt - 1)) : 0; for (let i = 0; i < cnt; i++) out.push(nearestClear([CONGA_KICK[0] + Math.min(dx, step / 2) + (i - (cnt - 1) / 2) * step, y])); }
    return out.sort((a, b) => a[0] - b[0]);
  }
  function congaRoute() {   // three copies of the loop (the followers line up behind the start on the first), then the cut
    const pts = [...CONGA_LOOP, ...CONGA_LOOP, ...CONGA_LOOP, ...CONGA_CUT], cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const loop = cum[CONGA_LOOP.length];
    const at = (s) => {
      s = clamp(s, 0, cum.at(-1));
      let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
      const k = (s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1), a = pts[i - 1], b = pts[i];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    };
    return { at, s0: loop, end: cum.at(-1) };
  }
  // distance along the route after b beats: three steps a bar (eased), still on the kick
  function congaDist(b) {
    if (b <= 0) return 0;
    const bar = Math.floor(b / 4), wb = b - bar * 4, step = CONGA_BAR / 3;
    const k = wb >= 3 ? 3 : Math.floor(wb) + (1 - Math.cos(Math.PI * frac(wb))) / 2;
    return CONGA_BAR * bar + step * k;
  }
  function congaPose(s, alt = 0) {
    return (t) => {
      if (s.phase === 'spread') return { tilt: 0, bob: Math.abs(Math.sin(Math.PI * frac(beatAt(t)))) * 5 };
      if (s.phase === 'kick') {   // two kicks, the line's alternate members to opposite sides, and a jump
        const e = clamp((t - s.kickAt) / 2200, 0, 1), k = Math.sin(Math.PI * frac(e * 2)), side = s.kickSide * (alt ? -1 : 1) * (e < 0.5 ? 1 : -1);
        return { tilt: side * 32 * k, bob: 14 * k };
      }
      const b = beatAt(t) - (s.b0 ?? Infinity);
      if (!(b >= 0)) return { tilt: 0, bob: Math.abs(Math.sin(Math.PI * frac(beatAt(t)))) * 2.5 };   // waiting: bouncing on the beat
      const bar = Math.floor(b / 4), wb = b - bar * 4;
      if (wb >= 3) { const k = Math.sin(Math.PI * (wb - 3)); return { tilt: (bar % 2 ? 1 : -1) * 18 * k, bob: 4 * k }; }   // the kick, the other leg each bar
      return { tilt: Math.sin(Math.PI * 2 * frac(wb)) * 3, bob: Math.abs(Math.sin(Math.PI * frac(wb))) * 6 };   // a little hop each step
    };
  }
  // free chatters in the club proper (not the sidewalks), not mid-talk with someone who named them
  const congaFree = () => [...walkers.values()].filter((w) => free(w) && !w.performer && !w.queued && !w.beach && w.placed && !w.l3Held &&
    !(w.l3Group && w.group === w.l3Group) && inClubFloor(w.x, w.y));
  function congaWhy() {   // why an automatic conga can't start now ('' = it can)
    if (!l5.conga) return 'off';
    if (!scene || window.Beach?.active) return 'not in the club';
    if (events.running || events.queue || l5.sp) return 'a show is on';
    if (director.follow) return 'the camera is following someone';
    if (performance.now() - l5.congaLast < CONGA_COOL) return 'less than 8 min since the last one';
    return '';
  }
  SHOWS.conga = {
    automatic: true, small: true,
    cast(manual, who) {
      if (!l5.conga || !scene || window.Beach?.active) return null;
      if (!manual && congaWhy()) return null;
      const all = congaFree();
      if (!manual && all.length < 4) return null;
      let floorLeft = all.filter((w) => onDance(w.x, w.y)).length;   // dancers stay on the floor if fewer than 5 would be left
      const take = [];
      const add = (w) => {
        if (take.includes(w) || !all.includes(w)) return;
        if (onDance(w.x, w.y)) { if (floorLeft - 1 < 5) return; floorLeft--; }
        take.push(w);
      };
      const byStart = (l) => l.sort((a, b) => Math.hypot(a.x - CONGA_LOOP[0][0], a.y - CONGA_LOOP[0][1]) - Math.hypot(b.x - CONGA_LOOP[0][0], b.y - CONGA_LOOP[0][1]));
      // the combo's own chatters first (up to 10), then up to 6 with the nearest dancing-emote wearers, then the nearest
      for (const w of byStart([...(who?.posters || [])])) if (take.length < CONGA_MAX) add(w);
      for (const w of byStart(all.filter(isDancer))) if (take.length < 6) add(w);
      for (const w of byStart(all.slice())) if (take.length < 6) add(w);
      // the panel, a nearly empty club: chatters active in DGG chat walk in to make up three (as fillRole's stand-ins)
      for (let k = 0; manual && take.length < 3 && k < 3; k++) {
        const act = (SB.activeChatters?.() || []).map((c) => c.nick || c).find((n) => n && !H.isMod(n) && !walkers.has(`d:${String(n).toLowerCase()}`));
        if (!act) break;
        const w = makeWalker(`d:${String(act).toLowerCase()}`, 'd', String(act), SB.nickColor(String(act)));
        walkers.set(w.key, w); w.last = Date.now() - 600_000; setEmote(w, H.poolEmote(w.nick)); take.push(w);
      }
      if (take.length < (manual ? 1 : 3)) return null;
      return { followers: take, combo: who?.combo || null, why: who?.why || (manual ? 'panel' : 'event director') };
    },
    start(c) {
      const t = performance.now();
      l5.congaLast = t;
      const R = l5.route || (l5.route = congaRoute());
      const door = (scene.doors || [])[2] || (scene.doors || [])[1];
      const lead = standIn('pepoturtle', 'PepoTurtle', 'PepoTurtle', '#9dff7a', door?.cross);
      cast(lead, R.at(R.s0));
      const s = { c, lead, R, phase: 'gather', line: [], kickSide: 1, nextLatch: t + 6000, nextCheer: t + 2000, why: c.why };
      for (const w of c.followers) congaJoin(s, w);
      lead.pose = congaPose(s);
      // (L5b) the cue stays on the marquee until after the kick (end() takes it down); the close-up may leave it out of frame
      screenNote({ big: tx('conga1', 'CONGA!'), small: tx('conga2', 'GRAB A SHOULDER · 1 2 3 KICK'), ms: 180_000, cls: 'live', l5conga: true });
      l5note(`conga: ${c.why}${c.combo ? ` (${c.combo})` : ''}, ${s.line.length} in line: ${s.line.map((f) => f.w.nick).join(', ')}`);
      return s;
    },
    step(s, t) {
      const R = s.R, lead = s.lead;
      if (walkers.get(lead.key) !== lead) return 'end';
      s.line = s.line.filter((f) => walkers.get(f.w.key) === f.w && f.w.l5conga && f.w.script && !f.w.leaving);
      events.camera = congaCam(s, t);
      if (s.phase === 'gather') {
        const here = s.line.filter((f) => f.w.atMark).length, e = t - s.start;
        if (!((lead.atMark && (here >= Math.ceil(s.line.length * 0.6) || e > 12_000)) || e > 20_000)) return 'play';
        s.phase = 'dance'; s.b0 = Math.ceil(beatAt(t) / 4 + 0.2) * 4;   // set off on the next bar
        floatAt(lead, '🎶', '#9dff7a');
      }
      if (s.phase === 'dance') {
        const sl = R.s0 + congaDist(beatAt(t) - s.b0);
        if (sl >= R.end - 0.5) {
          // (L5b) the line breaks up on open floor: everyone fans out into a row (two if long) on the medallion, then
          // one big kick together, alternate sides, instead of kicking where they stood bunched on the route
          s.phase = 'spread'; s.spreadAt = t; s.kickSide = Math.random() < 0.5 ? -1 : 1;
          const all = [lead, ...s.line.filter((f) => f.in).map((f) => f.w)], marks = congaSpread(all.length);
          const byX = all.slice().sort((a, b) => a.x - b.x);
          s.spread = byX.map((w, i) => ({ w, from: [w.x, w.y], to: marks[i] }));
          s.spread.forEach((m, i) => { m.w.pose = congaPose(s, i % 2); });
          for (const f of s.line) if (!f.in) { const w = f.w; w.atMark = false; w.pause = 0; go(w, nearestClear([w.x, w.y])); }
        }
        if (s.phase === 'dance') {
          congaPut(lead, R.at(Math.min(sl, R.end)));
          s.line.forEach((f, i) => congaFollow(s, f, R.at(sl - CONGA_GAP * (i + 1)), t));
        }
        // the line pulls in those standing by its tail now and then
        if (s.phase === 'dance' && t > s.nextLatch && s.line.length < CONGA_MAX) {
          s.nextLatch = t + rnd(3000, 5000);
          const tail = R.at(sl - CONGA_GAP * (s.line.length + 1));
          const w = congaFree().filter((o) => o.pause > 0 && !o.seat && !o.group && Math.hypot(o.x - tail[0], (o.y - tail[1]) * 1.4) < 150)[0];
          if (w && Math.random() < 0.6 && !(onDance(w.x, w.y) && congaFree().filter((o) => onDance(o.x, o.y)).length < 6)) { congaJoin(s, w); floatAt(w, '🙌', '#9dff7a'); l5note(`conga: ${w.nick} latched on (standing by the tail)`); }
        }
      }
      if (s.phase === 'spread') {   // 0.9 s to fan out, still bouncing on the beat
        const k0 = clamp((t - s.spreadAt) / 900, 0, 1), k = k0 * k0 * (3 - 2 * k0);
        for (const m of s.spread) if (walkers.get(m.w.key) === m.w) congaPut(m.w, [m.from[0] + (m.to[0] - m.from[0]) * k, m.from[1] + (m.to[1] - m.from[1]) * k]);
        if (k >= 1) {
          s.phase = 'kick'; s.kickAt = t;
          for (const m of s.spread) if (m.w.emote?.name) face(m.w, m.to[0] < CONGA_KICK[0] ? -1 : 1);
          l5Float(lead, '🎉', '#ffe27a', { emoji: true });
          s.spread.forEach((m, i) => { if (i % 3 === 2) setTimeout(() => events.running?.s === s && l5Float(m.w, '🎉', '#ffe9a8', { emoji: true }), 200 + i * 110); });
          cheer('__conga');
        }
      } else if (s.phase === 'kick') {
        if (t - s.kickAt > 2600) return 'end';
      }
      if (t > s.nextCheer) {   // the room cheers the line on, and the DJ sheep hypes it
        s.nextCheer = t + 3000;
        for (const w of walkers.values()) if (!w.jan && !w.l5conga && w !== lead && !w.script && Math.hypot(w.x - CONGA_MID[0], (w.y - CONGA_MID[1]) * 1.4) < 330 && Math.random() < 0.5) { w.cheerUntil = t + rnd(1400, 2200); if (w.emote?.name) face(w, CONGA_MID[0] - w.x); }
        life()?.want('sheep', 'hype', 3500);
      }
      return 'play';
    },
    end(s, why) {
      H.clearCue(why === 'finished' ? 2500 : 0);   // (L5b) the cue goes 2.5 s after the kick
      for (const f of s.line) {
        const w = f.w; w.l5conga = false; w.pose = null;
        if (walkers.get(w.key) === w && w.script && !w.beach) { release(w); w.cheerUntil = performance.now() + 1500; }
      }
      const L = s.lead; L.pose = null;
      if (walkers.get(L.key) === L) {   // the stand-in dances off out of the club
        if (window.Beach?.active || why !== 'finished') removeWalker(L);
        else { L.leaving = true; L.script = false; L.pause = 0; go(L, entryPoint()); }
      }
      l5note(`conga over (${s.phase}${s.phase === 'kick' ? ', finished' : ''}): ${s.line.length} in line at the end`);
    },
  };
  EVENT_NAMES.conga = 'Conga line';
  function congaJoin(s, w) {
    const f = { w, in: false, reroute: 0 };
    s.line.push(f);
    w.l5conga = true;
    const p = s.R.at(s.R.s0 - CONGA_GAP * s.line.length);
    cast(w, p);
    w.pose = congaPose(s);
  }
  function congaPut(w, p) {
    const dx = p[0] - w.x;
    w.x = p[0]; w.y = p[1]; w.tx = p[0]; w.ty = p[1]; w.path = []; w.atMark = true; w.pause = 9999;
    if (Math.abs(dx) > 0.15) { const f = Math.sign(dx); if (f !== w.l5face && w.emote?.name) { w.l5face = f; face(w, f); } }
  }
  // a follower: in line, at their place; else walk there (routed while far, then straight on), joining when close
  function congaFollow(s, f, p, t) {
    const w = f.w;
    if (f.in) { congaPut(w, p); return; }
    const d = Math.hypot(p[0] - w.x, p[1] - w.y);
    if (d < 3) { f.in = true; congaPut(w, p); return; }
    if (w.atMark || d < 55) {
      const v = Math.min(d, 110 * clamp((t - (f.last || t - 33)) / 1000, 0, 0.1));   // up to 110 px/s: catches the line up
      f.last = t;
      congaPut(w, [w.x + ((p[0] - w.x) / d) * v, w.y + ((p[1] - w.y) / d) * v]);
      return;
    }
    if (t - f.reroute > 1500) { f.reroute = t; w.atMark = false; w.pause = 0; go(w, p); }
  }
  // the club's combo detector (cheer) found 4+ chatters posting the same emote in 10 s: a dancing one may start a conga
  function congaCombo(name) {
    if (!l5.conga || !name || name.startsWith('__') || !DANCE_RE.test(name)) return;
    const why = congaWhy();
    if (why) { l5note(`dance combo ${name}: no conga (${why})`); return; }
    const m = emoteHits.get(name), now = Date.now();
    const posters = m ? [...m].filter(([, at]) => now - at <= 10_000).map(([k]) => walkers.get(k)).filter(Boolean) : [];
    if (!startShow('conga', false, { combo: name, posters, why: `dance combo ${name}` })) l5note(`dance combo ${name}: no conga (fewer than 4 free chatters)`);
  }
  // a chat line while the conga runs: a dancing emote (or the combo's) joins the tail
  function congaChat(w, tokens) {
    const r = events.running;
    if (!r || r.kind !== 'conga' || !w || r.s.phase !== 'dance' || r.s.line.length >= CONGA_MAX || w.l5conga) return;
    const names = (tokens || []).filter((x) => x.t === 'emote' || x.t === 'img').map((x) => x.name);
    if (!names.some((n) => DANCE_RE.test(n) || n === r.s.c.combo)) return;
    if (!congaFree().includes(w) || Math.hypot(w.x - CONGA_MID[0], w.y - CONGA_MID[1]) > 900) return;
    if (onDance(w.x, w.y) && congaFree().filter((o) => onDance(o.x, o.y)).length < 6) return;
    congaJoin(r.s, w); floatAt(w, '🙌', '#9dff7a');
    l5note(`conga: ${w.nick} joined from chat (${names.find((n) => DANCE_RE.test(n) || n === r.s.c.combo)})`);
  }
  // ----- the janny spill -----
  const SPILL_SPOTS = [[955, 560], [1060, 640], [1385, 612]];   // P1 the door crossing, P2 the medallion's west edge, P3 the walk to the east booths
  // (L5b, review of the L5 videos: the janny stood on the puddle in front of the slip, the mop never touched it) The
  // janny now waits beside and a little behind the puddle (WAIT_OFF, on the side away from where the spiller came from,
  // so nothing stands between the camera and the slip), steps in only after the slip, sets the sign on that side a
  // little in front (SIGN_OFF) and mops from beside the puddle at its own depth (MOP_OFF, coming closer as it shrinks),
  // the name box hidden while mopping. x offsets are for side +1 (the side is mirrored).
  const WAIT_OFF = [80, -42], SIGN_OFF = [64, 16], MOP_OFF = [38, 1];
  // a chat line (both chats, mods' lines too): counted for the spike
  function l5Line(key) {
    const t = performance.now(), M = l5.msgs;
    M.push({ t, key });
    while (M.length && M[0].t < t - 300_000) M.shift();
    let n = 0; const who = new Set();
    for (let i = M.length - 1; i >= 0 && M[i].t > t - 10_000; i--) { n++; who.add(M[i].key); }
    if (n < 15 || who.size < 8) return;
    const span = Math.min(300_000, t - l5.since);
    if (span < 60_000) return;
    const avg = (M.length * 10_000) / span;
    if (n < 2.5 * avg) return;
    const first = t - l5.spikeNote > 20_000;   // (one note per spike, not one per line)
    if (first) { l5.spikeNote = t; l5note(`chat spike: ${n} lines from ${who.size} chatters in 10 s (5-min average ${avg.toFixed(1)})`); }
    if (t - l5.spillLast < SPILL_COOL || l5.sp) { if (first) l5note(`chat spike: no spill (${l5.sp ? 'one is on' : 'less than 6 min since the last'})`); return; }
    const r = startSpill(`chat spike (${n} lines, ${who.size} chatters, ${(n / avg).toFixed(1)}x)`, false, [...who]);
    if (r !== 'started' && first) l5note(`chat spike: no spill (${r})`);
  }
  function startSpill(why, manual, spikeKeys = []) {
    if (!l5.spill) return 'off (?spill=0)';
    if (!scene || !l5.art?.puddle) return 'not ready yet';
    if (l5.sp) return 'one is on already';
    if (events.running || events.queue) return 'a show is on';
    const t = performance.now(), recent = new Set(spikeKeys);
    if (window.Beach?.active) { // L2: one spike detector and one cooldown across trips
      if (q.get('life') === '0') return 'off (?life=0)';
      if (Beach.mode !== 'beach') return 'in transit or ending';
      const result = Beach.l5.spill(recent);
      if (result === 'started') l5.spillLast = t;
      l5note(`beach spill: ${why}: ${result}`);
      return result;
    }
    let best = null;
    for (const w of walkers.values()) {
      if (!free(w) || w.performer || w.queued || w.seat || w.beach || !w.placed || w.l3Held || (w.group && w.arrived) || onDance(w.x, w.y) || !inClubFloor(w.x, w.y)) continue;
      let p = null, d = Infinity;
      for (const q0 of SPILL_SPOTS) { const dd = Math.hypot(w.x - q0[0], (w.y - q0[1]) * 1.4); if (dd < d) { d = dd; p = q0; } }
      if (d > (manual ? 520 : 320)) continue;
      const score = d - (recent.has(w.key) ? 400 : 0) - (w.drink?.visible ? 160 : 0);
      if (!best || score < best.score) best = { w, p, score };
    }
    if (!best) return 'nobody near the walkway';
    const w = best.w, p = best.p, dir = Math.sign(p[0] - w.x) || 1;
    cast(w, p);
    // the janny's side: away from where the spiller came from (they step back that way), unless that side is a wall
    let side = dir;
    const okSide = (sd) => clearPx(p[0] + sd * WAIT_OFF[0], p[1] + WAIT_OFF[1]) && clearPx(p[0] + sd * SIGN_OFF[0], p[1] + SIGN_OFF[1]) && clearPx(p[0] + sd * MOP_OFF[0], p[1] + MOP_OFF[1]);
    if (!okSide(side) && okSide(-side)) side = -side;
    const off = (o) => nearestClear([p[0] + side * o[0], p[1] + o[1]]);
    const sign = off(SIGN_OFF);
    l5.sp = { phase: 'walk', w, wHeld: true, p, dir, side, sign, wait: off(WAIT_OFF), signSide: nearestClear([sign[0] + side * 18, sign[1] - 10]), mop: off(MOP_OFF), t0: t, why, slips: [], slipper: null };
    l5.spillLast = t;
    lifeStatus('Janny spill', 'playing');
    l5note(`spill: ${why}: ${w.nick}${w.drink?.visible ? ' (with a drink)' : ''} walks to (${p.join(', ')})`);
    return 'started';
  }
  function spillEnd(why) {
    const S = l5.sp;
    if (!S) return;
    l5.sp = null;
    S.puddle?.remove(); S.signEl?.remove(); S.sheen?.remove();
    if (S.block) l5Unblock(S.block);
    if (director.spot && director.spot === S.peek) { director.spot = null; director.next = Math.max(director.next, performance.now() + director.every * 1000 * rnd(0.4, 0.7)); }
    const mine = (w) => w && walkers.get(w.key) === w && !w.beach;
    for (const sl of S.slips) if (mine(sl.w) && sl.w.script && !sl.done) { sl.done = true; sl.w.pose = null; if (sl.w === S.w) S.wHeld = false; release(sl.w); }
    if (S.wHeld && mine(S.w) && S.w.script) release(S.w);
    const j = S.jan;
    if (j) { j.l5spill = false; j.slow = 0; j.mopping = false; j.pose = null; j.hideForMop = false; if (mine(j) && j.script) { j.script = false; j.atMark = false; j.pause = 0.05; } if (j.l5standIn && mine(j) && j.auto) { if (why !== 'finished') removeWalker(j); else if (!j.leaving) janLeave(j); } }
    lifeStatus('Janny spill', why, S.t0);
    l5note(`spill over: ${why} (${((performance.now() - S.t0) / 1000).toFixed(0)} s)${S.slipper ? `, ${S.slipper.nick} slipped` : ''}${j ? `, janny ${j.nick}${j.l5standIn ? ' (stand-in)' : ''}` : ''}`);
  }
  // ellipse cut out of the walk mask and the route grid (restored by l5Unblock)
  function l5Block(cx, cy, rx, ry) {
    if (!mask || !nav) return null;
    const saved = { px: [], cells: new Map() };
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      if (x < 0 || y < 0 || x >= mask.W || y >= mask.H || ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1) continue;
      const i = y * mask.W + x; if (mask.m[i]) { saved.px.push(i); mask.m[i] = 0; }
    }
    const keep = (i) => { if (!saved.cells.has(i)) saved.cells.set(i, [nav.walk[i], nav.edge[i]]); };
    const [c0, r0] = cellAt(cx - rx - CELL, cy - ry - CELL), [c1, r1] = cellAt(cx + rx + CELL, cy + ry + CELL);
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const [x, y] = [nav.x0 + c * CELL, nav.y0 + r * CELL];
      if (((x - cx) / (rx + 4)) ** 2 + ((y - cy) / (ry + 4)) ** 2 > 1) continue;
      const i = r * nav.cols + c;
      keep(i); nav.walk[i] = 0; nav.edge[i] = 0;
      for (let k = 0; k < 8; k++) {
        const nc = c + DIRS[k][0], nr = r + DIRS[k][1];
        if (nc < 0 || nr < 0 || nc >= nav.cols || nr >= nav.rows) continue;
        const j = nr * nav.cols + nc; keep(j); nav.edge[j] &= ~(1 << ((k + 4) % 8));
      }
    }
    // walkers whose way goes through it walk it again
    const inside = (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    for (const w of walkers.values()) {
      if (w.script || w.leaving || w.pause > 0 || w.beach) continue;
      const pts = [[w.x, w.y], ...(w.path || []), [w.tx, w.ty]];
      let hit = false;
      for (let i = 1; i < pts.length && !hit; i++) for (let k = 0; k <= 8 && !hit; k++) hit = inside(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k / 8, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k / 8);
      if (hit) go(w, inside(w.tx, w.ty) ? newTarget(w) : [w.tx, w.ty]);
    }
    return saved;
  }
  function l5Unblock(saved) { for (const i of saved.px) mask.m[i] = 1; for (const [i, [wk, ed]] of saved.cells) { nav.walk[i] = wk; nav.edge[i] = ed; } }
  // slip: a 0.35 s slide forward with the feet going out (tipping back 70 degrees), sitting 1.2 s ("OOF"), up in 0.5 s
  function spillSlip(S, w, t) {
    freeSeat(w); if (w.group) leaveGroup(w);
    const ahead = w.path?.[0] || [w.tx, w.ty];
    const dir = Math.sign(ahead[0] - w.x) || S.dir || 1;
    w.script = true; w.atMark = true; w.pause = 9999; w.path = []; w.tx = w.x; w.ty = w.y;
    const sl = { w, t0: t, dir, x0: w.x, y0: w.y, oof: false, done: false };
    w.pose = (tt) => {
      const e = (tt - sl.t0) / 1000;
      if (e < 0.35) { const k = e / 0.35; return { tilt: -dir * 70 * k, bob: -4 * k }; }
      if (e < 1.55) return { tilt: -dir * (70 - 42 * clamp((e - 0.35) / 0.25, 0, 1)), bob: -7 };
      const k = clamp((e - 1.55) / 0.5, 0, 1); return { tilt: -dir * 28 * (1 - k), bob: -7 * (1 - k) + Math.sin(Math.PI * k) * 5 };
    };
    S.slips.push(sl);
    if (!S.slipper) S.slipper = w;
    let n = 0;   // the chatters close by turn and cheer
    for (const o of walkers.values()) {
      if (o === w || o.jan || o.script || Math.hypot(o.x - w.x, o.y - w.y) > 150) continue;
      o.cheerUntil = t + rnd(1600, 2600);
      if (o.emote?.name) face(o, w.x - o.x);
      if (n < 3) {
        const i = ++n;
        setTimeout(() => l5.sp === S && walkers.get(o.key) === o && floatAt(o, ['😂', '🤣', '😮'][i % 3], '#ffe9a8'), 500 + i * 220);
      }
    }
    l5note(`spill: ${w.nick} slipped${w === S.w ? ' (the spiller)' : ''}`);
  }
  function spillJanny(S) {
    const js = activeJannies().filter((j) => walkers.get(j.key) === j && !j.script && !j.held && !j.l3Call && !j.beach && !groups.some((g) => g.jan === j));
    js.sort((a, b) => Math.hypot(a.x - S.sign[0], a.y - S.sign[1]) - Math.hypot(b.x - S.sign[0], b.y - S.sign[1]));
    let j = js[0];
    if (!j) {   // nobody on duty (panel's jannies 0): a stand-in mod walks in at the nearest door, and leaves after
      const here = new Set(walkers.keys());
      const nick = [...(H.serverMods.dgg || []), ...MOD_LIST].find((n) => n && !here.has(`d:${String(n).toLowerCase()}`));
      if (!nick) return null;
      j = addJanny('d', String(nick), '#DB4C1C', true);
      const door = [...(scene.doors || [])].sort((a, b) => Math.hypot(a.cross[0] - S.p[0], a.cross[1] - S.p[1]) - Math.hypot(b.cross[0] - S.p[0], b.cross[1] - S.p[1]))[0];
      if (door) { [j.x, j.y] = door.cross; j.tx = j.x; j.ty = j.y; j.path = []; j.hold = 0.45; }
      j.l5standIn = true;
    }
    j.l5spill = true; j.script = true; j.mopping = false; j.slow = 1.3 / 1.8; j.atMark = false; j.pause = 0;
    if (j.l3Call) j.l3Call = null;
    go(j, S.wait);   // (L5b) waits beside the puddle, clear of the slip lane; steps in after the slip
    S.jphase = 'toWait';
    if (spillCrosses(S, j)) { go(j, nearestClear([S.p[0] + S.side * 100, S.p[1] - 86])); S.jphase = 'toVia'; }   // (not across the puddle on the way)
    const a = l5.art['wet-floor-sign'];
    S.signEl = l5Sprite(a, (j.wz8 || 0) + 1); S.signEl.frame(0, 0);
    S.jan = j; S.tj = performance.now();
    l5note(`spill: janny ${j.nick}${j.l5standIn ? ' (stand-in)' : ''} brings the wet-floor sign`);
    return j;
  }
  // does the janny's way to their waiting spot pass over the puddle?
  function spillCrosses(S, j) {
    const pts = [[j.x, j.y], ...(j.path || []), [j.tx, j.ty]], near = (x, y) => ((x - S.p[0]) / 56) ** 2 + ((y - S.p[1]) / 30) ** 2 <= 1;
    for (let i = 1; i < pts.length; i++) for (let k = 0; k <= 10; k++) if (near(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k / 10, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k / 10)) return true;
    return false;
  }
  // (L5b) the puddle reads at wide view without touching the approved art: a soft additive sheen under it (screen blend)
  // and a light rim and glow on the sprite (CSS drop-shadows); the sheen shrinks with the mopped frames
  function spillSheen(S) {
    // Q5B: mirror the sheen too. A CSS gradient left in #ev washes out the puddle underneath it.
    const el = document.createElement('canvas');
    el.width = 104; el.height = 40;
    el.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:1;mix-blend-mode:screen';
    const g = el.getContext('2d');
    g.scale(52, 20);
    const glow = g.createRadialGradient(1, 1, 0, 1, 1, Math.SQRT2);
    glow.addColorStop(0, 'rgba(150,236,255,.55)');
    glow.addColorStop(.45, 'rgba(185,140,255,.32)');
    glow.addColorStop(.72, 'rgba(185,140,255,0)');
    g.fillStyle = glow; g.fillRect(0, 0, 2, 2);
    people.append(el);
    S.sheen = el; S.sheenK = -1;
    S.puddle.el.style.filter = 'brightness(1.22) drop-shadow(0 0 1px rgba(225,250,255,.95)) drop-shadow(0 0 4px rgba(120,236,242,.8))';
  }
  function sheenAt(S, k, t) {   // k: 1 wet .. 0 gone; a slow shimmer on top
    if (!S.sheen) return;
    const kk = Math.round(k * 20) / 20, pulse = 0.85 + 0.15 * Math.sin(t / 380);
    const tr = `translate(${Math.round(S.p[0] - 52)}px, ${Math.round(S.p[1] - 20)}px) scale(${kk.toFixed(2)})`;
    if (tr !== S.sheenT) { S.sheenT = tr; S.sheen.style.transform = tr; }
    const o = (pulse * Math.min(1, kk * 1.3)).toFixed(2);
    if (o !== S.sheenO) { S.sheenO = o; S.sheen.style.opacity = o; }
  }
  // (L5b) the camera stays on the spill from the drop until the puddle has been mopped away (~25 s)
  function spillPeek(S, t) {
    if (!director.on || events.running || S.peek || S.tm) return;
    if (director.follow) endFollow();
    S.peek = director.spot = { name: 'spill', l5: true, x: S.p[0] + S.side * 26, y: S.p[1] - 46, z: clamp(director.zoom * 0.85, 1.8, 2.4), until: t + 45_000 };
    director.turnAt = 0;
  }
  function stepSpill(t) {
    const S = l5.sp;
    if (!S) return;
    if (window.Beach?.active) { spillEnd('the beach trip'); return; }
    const W = S.w, here = (w) => w && walkers.get(w.key) === w && !w.beach;
    if (S.phase === 'walk') {
      if (!here(W) || !W.script || W.leaving) { spillEnd('the spiller left'); return; }
      if (!W.atMark) { if (t - S.t0 > 15_000) spillEnd('the spiller never got there'); return; }
      // the drink goes: the puddle splashes in at their feet
      S.phase = 'wet'; S.tw = t; W.holds = -1;
      S.puddle = l5Sprite(l5.art.puddle, 2); S.puddle.at(S.p[0], S.p[1]); S.puddle.frame(0, 0);
      spillSheen(S);
      l5Float(W, '😱', '#ffb3c8', { emoji: true });
      const back = nearestClear([S.p[0] - S.dir * 66, S.p[1] - 30]);   // a step back and away (L5b: out of the slip lane, behind it from the camera)
      W.atMark = false; W.pause = 0; go(W, back);
    }
    if (S.phase === 'wet' && !S.peek && !S.tm) spillPeek(S, t);
    if (S.peek && director.spot === S.peek && S.tm && t > S.tm + 10_800) { director.spot = null; S.peek = null; director.next = Math.max(director.next, t + director.every * 1000 * rnd(0.4, 0.7)); }
    if (S.puddle && !S.gone) {   // splash in (3 frames at 10 fps), then the neon shimmer (4 at 5 fps); mopped: one step per 2.5 s
      const e = t - S.tw;
      let k = 1;
      if (S.tm) { const st = Math.min(3, Math.floor((t - S.tm) / 2500)); S.puddle.frame(st, 2); k = [0.86, 0.66, 0.46, 0.28][st]; }
      else if (e < 300) { S.puddle.frame(Math.floor(e / 100), 0); k = 0.4 + e / 500; }
      else S.puddle.frame(Math.floor(e / 200) % 4, 1);
      sheenAt(S, k, t);
    }
    director.next = Math.max(director.next, t + 4000);   // no new automatic camera turn until it's over
    // the next passer-by slips (until the sign is up); after 6 s with nobody, the spiller steps back into it
    if (!S.signed && !S.slipper && S.phase === 'wet') {
      for (const w of walkers.values()) {
        if (w === W || w.jan || w.script || w.seat || w.leaving || w.hold > 0 || w.pause > 0 || w.beach || w.performer) continue;
        if (Math.abs(w.x - S.p[0]) > 30 || Math.abs(w.y - S.p[1]) > 20) continue;
        if (Math.hypot(w.x - S.p[0], (w.y - S.p[1]) * 1.6) < 26) { spillSlip(S, w, t); break; }
      }
      if (!S.slipper && t - S.tw > 6000 && S.wHeld && here(W) && W.script) {
        if (!S.spillerBack) { S.spillerBack = true; W.atMark = false; W.pause = 0; go(W, S.p); }
        else if (W.atMark) spillSlip(S, W, t);
      }
    }
    for (const sl of S.slips) {
      if (sl.done) continue;
      const w = sl.w, e = (t - sl.t0) / 1000;
      if (!here(w) || !w.script) { sl.done = true; continue; }
      if (e < 0.35) { w.x = sl.x0 + sl.dir * 18 * Math.sin((Math.PI / 2) * (e / 0.35)); w.tx = w.x; }
      else if (!sl.oof) { sl.oof = true; w.x = w.tx = sl.x0 + sl.dir * 18; l5Float(w, '💫', '#ffe27a', { emoji: true }); }
      if (e >= 2.05) { sl.done = true; w.pose = null; release(w); if (w === W) S.wHeld = false; w.cheerUntil = t + 600; }
    }
    // the spiller walks on 2.5 s after someone else slipped
    if (S.slipper && S.slipper !== W && S.wHeld && here(W) && W.script && t - S.slips[0].t0 > 2500) { S.wHeld = false; release(W); }
    if (!S.jan && t - (S.tw || Infinity) > 1200) { if (!spillJanny(S)) { spillEnd('no janny'); return; } }
    const j = S.jan;
    if (!j) return;
    if (!here(j) || j.leaving) { spillEnd('the janny left'); return; }
    const faceP = () => { const f = Math.sign(S.p[0] - j.x) || -S.side; if (j.l5face !== f) { j.l5face = f; face(j, f); } };
    if (S.signEl && !S.signUp) {   // carried beside the janny, folded (on the side away from the puddle)
      const sd = S.jphase === 'toWait' || S.jphase === 'toVia' ? (j.l5face || 1) : S.side;
      S.signEl.at(j.x + 15 * sd, j.y + 1, (j.wz8 || Math.round(j.y * Z8)) + 1);
    }
    if ((S.jphase === 'toVia' || S.jphase === 'toWait') && (t - S.tj > 16_000 || (S.slips.length && t - S.slips[0].t0 > 6000))) {
      S.jphase = 'toSign'; j.atMark = false; j.pause = 0; go(j, S.signSide);   // a long way round: straight to the sign
      l5note(`spill: janny ${j.nick} is late, goes straight to the sign`);
    } else if (S.jphase === 'toVia') {
      if (j.atMark) { S.jphase = 'toWait'; j.atMark = false; j.pause = 0; go(j, S.wait); }
    } else if (S.jphase === 'toWait') {
      if (j.atMark) { S.jphase = 'wait'; S.twt = t; }
    } else if (S.jphase === 'wait') {
      // waits beside it until someone has slipped and is getting up (or 10 s after the spill), then steps in
      faceP();
      if (S.slips.length ? t - S.slips[0].t0 > 2200 : t - S.tw > 10_000) { S.jphase = 'toSign'; j.atMark = false; j.pause = 0; go(j, S.signSide); }
    } else if (S.jphase === 'toSign' && j.atMark) {
      S.jphase = 'set'; S.ts = t; faceP();
    } else if (S.jphase === 'set') {   // set down: folded, half open, standing (6 fps)
      const k = Math.floor((t - S.ts) / 170);
      if (!S.signUp) { S.signUp = true; S.signed = true; S.signEl.at(S.sign[0], S.sign[1], Math.round(S.sign[1] * Z8) + 12); S.block = l5Block(S.p[0] + S.side * 26, S.p[1] + 6, 66, 24); }
      S.signEl.frame(k < 1 ? 0 : k < 2 ? 1 : 0, k < 2 ? 0 : 1);
      if (k >= 3) { S.jphase = 'toMop'; j.atMark = false; j.pause = 0; go(j, S.mop); }
    } else if (S.jphase === 'toMop' && j.atMark) {
      // mops from beside the puddle at its own depth: the mop sweeps over it in slow strokes, stepping closer as it
      // shrinks; the name box is hidden meanwhile (it would sit on the puddle)
      S.jphase = 'mop'; S.tm = t;
      j.hideForMop = true; faceP();
      j.pose = (tt) => ({ tilt: Math.sin(tt / 210) * 10, bob: Math.abs(Math.sin(tt / 210)) * 1.4 });
      l5Float(j, '🧹', '#7ff7f0', { emoji: true });
    } else if (S.jphase === 'mop') {
      const e = t - S.tm;
      if (e >= 10_000) {   // dry: the puddle is gone; the sign stays 3 s more
        S.jphase = 'dry'; S.td = t; S.gone = true; S.puddle?.remove(); S.puddle = null; S.sheen?.remove(); S.sheen = null;
        j.pose = null; j.hideForMop = false; j.mopping = false; j.path = []; j.tx = j.x; j.ty = j.y; j.atMark = true; j.pause = 9999; j.slow = 1.3 / 1.8;   // stands by it a moment
      } else {
        const st = Math.min(3, Math.floor(e / 2500)), reach = [0, 6, 12, 16][st];
        const sweep = (0.5 - 0.5 * Math.cos(e / 420)) * 12;   // toward the puddle and back, ~2.6 s a stroke
        j.x = j.tx = S.mop[0] - S.side * (reach + sweep); j.y = j.ty = S.mop[1] + Math.sin(e / 840) * 1.5; j.path = []; j.atMark = true; j.pause = 9999;
        faceP();
      }
    } else if (S.jphase === 'dry' && t - S.td > 3000) {
      S.jphase = 'pickup'; j.atMark = false; j.pause = 0; go(j, S.signSide);
      if (S.block) { l5Unblock(S.block); S.block = null; }
    } else if (S.jphase === 'pickup' && j.atMark) {
      S.signUp = false; S.signEl.frame(0, 0); S.jphase = 'carry'; S.tc = t;
      j.l5spill = false; j.slow = 0; j.script = false; j.atMark = false; j.pause = 0.05;
      if (j.l5standIn && j.auto) janLeave(j);
    } else if (S.jphase === 'carry' && t - S.tc > 2500) {
      spillEnd('finished');
    }
    if (j.script && S.jphase !== 'mop' && S.jphase !== 'wait' && Math.abs(j.tx - j.x) > 0.5) j.l5face = Math.sign(j.tx - j.x);
  }
  // (L5b) jannies keep off the conga's floor while it runs and away from a spill they aren't mopping (they had walked
  // through the conga's kick and stood in front of the slip): their next patch is never inside, and any janny inside or
  // heading through is sent elsewhere (checked twice a second)
  function l5Zones() {
    const z = [];
    if (events.running?.kind === 'conga') z.push({ x: CONGA_MID[0], y: CONGA_MID[1] - 2, rx: 240, ry: 105, all: true });   // (L5c: idle chatters too)
    const S = l5.sp;
    if (S && S.phase === 'wet' && !S.gone) z.push({ x: S.p[0] + S.side * 30, y: S.p[1] - 6, rx: 175, ry: 82, jan: S.jan });
    return z;
  }
  function l5InZone(p, w, Z = l5Zones()) { return Z.some((z) => z.jan !== w && (w?.jan || z.all) && ((p[0] - z.x) / z.rx) ** 2 + ((p[1] - z.y) / z.ry) ** 2 <= 1); }
  function l5KeepJannies(t) {
    if (t < (l5.keepAt || 0)) return;
    l5.keepAt = t + 500;
    const Z = l5Zones();
    if (!Z.length) return;
    for (const j of activeJannies()) {
      if (j.script || j.held || j.l3Call || j.l5spill || j.group || j.beach || walkers.get(j.key) !== j) continue;
      if (l5InZone([j.x, j.y], j, Z) && !l5InZone([j.tx, j.ty], j, Z) && j.pause <= 0) continue;   // already on the way out
      const pts = [[j.x, j.y], ...(j.path || []), [j.tx, j.ty]];
      let hit = false;
      for (let i = 0; i < pts.length && !hit; i++) {
        hit = l5InZone(pts[i], j, Z);
        if (!hit && i) for (let k = 1; k < 6 && !hit; k++) hit = l5InZone([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k / 6, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k / 6], j, Z);
      }
      if (!hit) continue;
      j.mopping = false; j.pause = 0;
      go(j, janTarget(j));
      if (!j.l5kept || t - j.l5kept > 20_000) { j.l5kept = t; l5note(`janny ${j.nick} keeps clear (${events.running?.kind === 'conga' ? 'conga' : 'spill'})`); }
    }
    // (L5c, re-review: in a full club idle bystanders stood on and inside the conga's loop and blurred the line) while
    // the conga runs, chatters standing or heading there (not in the line, not seated, not in a show) move off it;
    // their next goal is never inside (newTarget); someone only walking through goes on
    if (!Z.some((z) => z.all)) return;
    let moved = 0;
    for (const w of walkers.values()) {
      if (w.jan || w.l5conga || w.script || w.performer || w.seat || w.goSeat || w.leaving || w.hold > 0 || w.beach || !w.placed || walkers.get(w.key) !== w) continue;
      const inNow = l5InZone([w.x, w.y], w, Z), tgtIn = l5InZone([w.tx, w.ty], w, Z);
      if (!tgtIn && (!inNow || w.pause <= 0)) continue;
      if (w.group) leaveGroup(w);
      w.pause = 0; go(w, newTarget(w)); moved++;
    }
    if (moved && t - (l5.clearNote || 0) > 10_000) { l5.clearNote = t; l5note(`conga: ${moved} bystander${moved > 1 ? 's' : ''} step off the loop`); }
  }
  function stepL5(t) {
    l5KeepJannies(t);
    if (l5.sp) stepSpill(t);
    const W = l5.spillWant;   // the panel asked while a show was on: up to 90 s
    if (W && t > (W.next || 0)) {
      W.next = t + 500;
      const r = startSpill('panel', true);
      if (r === 'started' || t - W.at > 90_000 || !['a show is on', 'one is on already'].includes(r)) { l5.spillWant = null; if (r !== 'started') { lifeStatus('Janny spill', `unavailable (${r})`); l5note(`spill (panel): ${r}`); } }
    }
  }
  function runSpill() {   // the panel's "Run event: Janny spill"
    const r = startSpill('panel', true);
    if (r === 'started') return 'started';
    if (r === 'a show is on' || r === 'one is on already') { l5.spillWant = { at: performance.now() }; lifeStatus('Janny spill', 'waiting'); return `waiting: ${r} (up to 90 s)`; }
    return `unavailable: ${r}`;
  }
  window.L5 = { log: l5.log, spill: runSpill,
    combo: (name) => congaCombo(name), spike: () => { const r = l5.msgs.filter((m) => m.t > performance.now() - 10_000); return { n: r.length, who: new Set(r.map((m) => m.key)).size, total: l5.msgs.length }; },
    state: () => ({ conga: events.running?.kind === 'conga' ? { phase: events.running.s.phase, line: events.running.s.line.length, lead: [Math.round(events.running.s.lead.x), Math.round(events.running.s.lead.y)] } : null, congaInS: Math.max(0, Math.round((l5.congaLast + CONGA_COOL - performance.now()) / 1000)),
      spill: l5.sp ? { phase: l5.sp.phase, jan: l5.sp.jphase || null, p: l5.sp.p, spiller: l5.sp.w?.nick, slipper: l5.sp.slipper?.nick || null, janny: l5.sp.jan?.nick || null, jpos: l5.sp.jan ? [Math.round(l5.sp.jan.x), Math.round(l5.sp.jan.y), Math.round(l5.sp.jan.tx), Math.round(l5.sp.jan.ty), l5.sp.jan.path?.length || 0] : null, wait: l5.sp.wait?.map(Math.round) } : null, spillInS: Math.max(0, Math.round((l5.spillLast + SPILL_COOL - performance.now()) / 1000)), now: lifeNow(), beach: window.Beach?.l5?.state?.() || null, log: l5.log.slice(-12) }) };

  function groupLives(g, here) {
    if (g.anchor && !l3Stays(g)) {
      g.l3End = 'the named chatter moved on';
      g.anchor.l3Held = false;
      l3.anchors.delete(g.anchor);
      for (const m of [...g.members]) leaveGroup(m);
      return false;
    }
    if (g.l3) l3Face(g, here);
    return true;
  }
  function step(t) {
    for (const a of l3.anchors) {
      if (groups.some((g) => g.anchor === a && g.members.length)) continue;
      a.l3Held = false;
      l3.anchors.delete(a);
    }
    stepL3();
    stepL5(t);
  }
  function interrupt(why) {
    // Q5B: camera commands and show interruptions leave the independent life picks running.
    const reset = ['beach', 'club', 'ending', 'panel restart', 'panel reset'].includes(why);
    if (reset) {
      l5.spillWant = null;
      if (events.queue?.kind === 'conga') events.queue = null;
      for (const j of l3.jans) j.l3Call = null;
      l3.jans.length = 0;
      for (const a of l3.anchors) a.l3Held = false;
      l3.anchors.clear();
      for (const c of l3.calls) if (c.g && c.s.group === c.g) leaveGroup(c.s);
      l3.calls.length = 0;
      for (const w of walkers.values()) {
        if ((w.standIn && !w.beach) || (w.l5standIn && w.auto && w.leaving)) removeWalker(w);
        for (const f of w.floats || []) if (f.life) f.el.remove();
      }
      if (l5.sp) spillEnd(why);
      window.Beach?.l5?.interrupt(why, reset);
    }
  }
  function request(kind) {
    const beach = window.Beach;
    if (kind === 'cart' || kind === 'yacht') {
      const title = kind === 'cart' ? 'Coconut cart' : 'Party yacht';
      return beach?.l5 ? beach.l5.request(kind) : title + ': only at the beach';
    }
    if (kind === 'spill') return 'Janny spill: ' + runSpill();
    if (kind === 'conga') {
      if (beach?.active) return 'Conga line: only in the club';
      if (!l5.conga) return 'Conga line: off (?conga=0)';
    }
    return null;
  }
  function busy() {
    return l5.sp || window.Beach?.sand?.phase ? 'janny spill' : window.Beach?.l5?.busy() || ''; // L2
  }
  function chat(w, text, tokens) {
    l3OnChat(w, text, tokens);
    congaChat(w, tokens);
    window.Beach?.l5?.chat(w);
  }
  Object.assign(C, { floatAt, standIn, lifeStatus, l5Float, l5Sprite });
  return { step, interrupt, request, busy, lifeNow, groupLives, chat, line, named: l3Named, // L1: same cross-chat name rules
    combo: congaCombo, patch: l3JanPatch, inZone: l5InZone };
}
