// 23 Dec 2026: private add-ons. They are not in this repo: Alt + a letter asks the server (/x/<key>), which knows them only from the owner's private
// folder and, on the hosted clubs, hands them out only after the panel password. While one holds the room, the crowd rests (nobody is lost: chat goes
// on filling the club) and the add-on moves the camera and draws its own things. Other viewers keep the normal club.
export function makeAddons(club) {
  const KEY = 'clubPanelKey', A = { club, active: null, get holds() { return !!A.active; }, get busy() { return busy || !!A.active; }, get fps() { return A.active ? A.active.fps ?? 60 : null; } };   // (fps: the frame rate cap while one runs; 0 = none; busy: from the key press until it is over)
  const saved = () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } };
  async function open(code) {
    let r = await fetch(`/x/${code}`, { cache: 'no-store' }).catch(() => null);
    if (r?.status === 401) {
      const go = async (k) => (await fetch('/x/open', { method: 'POST', headers: { 'x-club-key': k } }).catch(() => null))?.ok;
      let ok = saved() && await go(saved());
      if (!ok) { const k = await ask(); if (!k) return null; ok = await go(k); if (!ok) { note('Wrong password'); return null; } }
      r = await fetch(`/x/${code}`, { cache: 'no-store' }).catch(() => null);
    }
    return r?.ok ? r.json() : null;
  }
  function note(t) { const d = document.createElement('div'); d.textContent = t; d.style.cssText = 'position:fixed;left:50%;bottom:40px;transform:translateX(-50%);z-index:2147483647;padding:10px 18px;border-radius:8px;background:rgba(11,10,18,.94);color:#e9ebf0;font:15px system-ui,sans-serif'; document.body.append(d); setTimeout(() => d.remove(), 2500); }
  function ask() {
    return new Promise((done) => {
      const f = document.createElement('form'); f.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483647;display:flex;gap:8px;padding:16px;border-radius:10px;background:rgba(11,10,18,.96);border:1px solid rgba(255,255,255,.16);font:15px system-ui,sans-serif;color:#e9ebf0;align-items:center';
      f.innerHTML = '<label>Panel password <input type="password" autocomplete="current-password" style="margin-left:8px;padding:6px 8px;border-radius:6px;border:1px solid #555;background:#17151f;color:#fff"></label><button style="padding:6px 14px;border-radius:6px">OK</button>';
      const i = f.querySelector('input'), end = (v) => { f.remove(); done(v); };
      f.onsubmit = (e) => { e.preventDefault(); end(i.value); };
      f.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') end(null); });
      document.body.append(f); i.focus();
    });
  }
  let busy = false;
  addEventListener('keydown', async (e) => {
    if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat || A.active || busy || !/^Key[A-Z]$/.test(e.code) || e.code === 'KeyC' || window.obsstudio) return;
    e.preventDefault(); busy = true;
    try {
      const x = await open(e.code);
      if (x?.entry) { const m = await import(x.entry); await m.start(club, { hold, release }); }   // (busy until it is over)
    } catch (err) { console.warn('add-on', err); } finally { busy = false; release(); }   // (release: one that failed must not keep the room)
  });
  const hidden = () => { for (const w of club.crowd().walkers.values()) { w.shown = false; for (const o of [w.sprite, w.glow, w.hat, w.drink, w.seatDrink, w.reflMesh, w.seaMesh, w.aura, w.duelRing]) if (o) o.visible = false; if (w.tagOn) { w.tagOn = false; w.tag.style.display = 'none'; } } };
  const layers = (v) => { for (const l of [club.bubbles, club.evLayer]) l.style.visibility = v; };
  // a running or waiting show ends first: nothing steps it while the crowd rests (its lights and props would stand still)
  function hold(run) { const ev = club.api().events; if (ev) { ev.queue = null; ev.interrupt('add-on'); } A.active = run; layers('hidden'); hidden(); club.api().rest?.(); }
  // a show asked for while the crowd rests: the usual 90 s wait counts from when it was first seen here (its own time starts again whenever the tab is shown)
  const waiting = () => { const q = club.api().events?.queue; if (q) q.seen ??= performance.now(); };
  function dropOld() { const ev = club.api().events, q = ev?.queue; if (q && performance.now() - (q.seen ?? q.at) > 90_000) { ev.queue = null; ev.status = 'idle'; } }
  // the beach is put back here too, in case the add-on stopped before it could; rest() drops the confetti and chat lines that piled up meanwhile
  function release() { if (!A.active) return; A.active = null; layers(''); dropOld(); const b = window.Beach; if (b?.held) { b.crossing = null; b.still?.(null); } club.api().rest?.(); club.reset(); }
  // (step hides the two layers again: 'restart the scene' on the panel shows them)
  // from the page's frame: instead of the crowd's step, for the walk-behind pieces, and after the picture
  A.step = (now, dt) => { hidden(); if (club.bubbles.style.visibility !== 'hidden' || club.evLayer.style.visibility !== 'hidden') layers('hidden'); waiting(); try { A.active.step?.(now, dt); } catch (e) { console.warn('add-on step', e); } };
  A.boxes = () => A.active?.boxes?.() || [];
  A.after = (now, dt) => { try { A.active.after?.(now, dt); } catch (e) { console.warn('add-on draw', e); } };
  A.open = (code) => open(code);
  return A;
}
