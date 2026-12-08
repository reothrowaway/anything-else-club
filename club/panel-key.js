// Control panel shortcut on the club page, as in DinkDonk (standby/web/shim.js, owner 6 Dec 2026: "just like in dinkdonk").
// Alt+C (Option+C on a Mac) opens the club's control panel, any time. When the page is opened in a normal browser, a
// hint saying so shows for the first 10 seconds. Never inside OBS (window.obsstudio), so it can't end up on stream.
// ?hint=0 hides the hint.
(() => {
  'use strict';
  // (owner, 7 Dec 2026: "remove the whole password thing") no password and no private address: the panel is
  // /control.html for everyone, as in DinkDonk.
  const CTL_URL = '/control.html';
  try { localStorage.removeItem('clubPanel'); } catch { /* storage off */ }
  // its own small window beside the club, not a tab over it: a tab hides the club page, and a hidden page plays nothing
  // (owner, 7 Dec 2026: panel commands "don't really happen on the scene")
  const openPanel = () => window.open(CTL_URL, 'club-control', `popup,width=640,height=${Math.min(980, screen.availHeight - 40)},left=${Math.max(0, screen.availWidth - 660)},top=20`);
  addEventListener('keydown', (e) => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyC') { e.preventDefault(); openPanel(); }
  });
  if (window.obsstudio || new URLSearchParams(location.search).get('hint') === '0') return;
  const show = () => {
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const tip = document.createElement('div');
    tip.setAttribute('role', 'status');
    tip.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483647;max-width:calc(100vw - 40px);box-sizing:border-box;' +
      'display:flex;align-items:center;gap:14px;padding:12px 14px 12px 18px;border-radius:10px;background:rgba(11,10,18,.92);' +
      'color:#e9ebf0;border:1px solid rgba(255,255,255,.14);box-shadow:0 8px 30px rgba(0,0,0,.5);font:15px/1.4 system-ui,"Segoe UI",sans-serif;' +
      'opacity:0;transform:translateY(8px);transition:opacity .35s,transform .35s';
    const kbd = 'display:inline-block;padding:1px 7px;border-radius:5px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);font:600 13px/1.5 system-ui,sans-serif';
    tip.innerHTML = `<span><a href="${CTL_URL}" target="club-control" style="color:#ffd27a;font-weight:600;text-decoration:underline">Click here to open the control panel</a>` +
      ` <span style="color:#a3a8b8">or press</span> <span style="${kbd}">${mac ? 'Option' : 'Alt'}</span> + <span style="${kbd}">C</span></span>` +
      '<button aria-label="Close" style="all:unset;cursor:pointer;color:#a3a8b8;font-size:20px;line-height:1;padding:0 4px">×</button>';
    document.body.appendChild(tip);
    const hide = () => { tip.style.opacity = '0'; tip.style.transform = 'translateY(8px)'; setTimeout(() => tip.remove(), 400); };
    tip.querySelector('button').onclick = hide;
    tip.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); hide(); openPanel(); });
    requestAnimationFrame(() => requestAnimationFrame(() => { tip.style.opacity = '1'; tip.style.transform = 'none'; }));
    setTimeout(hide, 10000);
  };
  if (document.body) show(); else addEventListener('DOMContentLoaded', show);
})();
