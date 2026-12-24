// Shift+F: the club's filter controls on the page itself, ported from DinkDonk (standby/shared/scene-filter-menu.js,
// 6 Dec 2026). Opens in a normal browser or in OBS (right-click the source -> Interact). No key needed (owner, 7 Dec
// 2026). ?filtercontrols=1 opens it.
(() => {
  'use strict';
  const D = window.ClubLookDirector;
  let dialog, form, preset, automatic, seconds, notice, timer;
  let busy = false, version = 0;

  function build() {
    const host = document.createElement('div');
    host.id = 'cinema-filter-menu';
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      dialog{color-scheme:dark;position:fixed;inset:16px 16px auto auto;margin:0;border:1px solid #806981;border-radius:8px;background:#201b28;color:#fff;box-shadow:0 8px 32px #100b1c88;padding:16px;font:15px/1.4 system-ui;max-width:calc(100vw - 68px)}
      dialog::backdrop{background:transparent} header,label{display:flex;align-items:center;justify-content:space-between;gap:16px}
      header{margin-bottom:12px}strong{font-size:17px}fieldset{border:0;padding:0;margin:0;display:grid;gap:10px}
      button,select,input{font:inherit;accent-color:#e795c7}button{cursor:pointer}input[type=number]{width:5em}
      output:not(:empty){display:block;max-width:24em;margin-top:10px;color:#ffd79e}
    </style><dialog aria-labelledby="title"><header><strong id="title">Club filters</strong><button type="button" aria-label="Close filter controls">Close</button></header>
      <fieldset disabled><label>Filter <select></select></label><label>Director chooses filters <input type="checkbox"></label>
      <label>Seconds per filter <input type="number" min="5" max="600" step="1" required></label></fieldset><output role="status"></output></dialog>`;
    document.body.appendChild(host);
    dialog = root.querySelector('dialog');
    form = root.querySelector('fieldset');
    preset = root.querySelector('select');
    automatic = root.querySelector('[type=checkbox]');
    seconds = root.querySelector('[type=number]');
    notice = root.querySelector('output');
    const placeholder = new Option('Choose a look…', '');
    placeholder.disabled = true;
    preset.add(placeholder);
    preset.add(new Option('Off', 'off'));
    for (const [k, name] of Object.entries(D.looks)) preset.add(new Option(name, k));
    root.querySelector('button').onclick = () => dialog.close();
    preset.onchange = () => save({ cinemaFilter: preset.value, filterDirector: false });
    automatic.onchange = () => save({ filterDirector: automatic.checked });
    seconds.onchange = () => { if (seconds.reportValidity()) save({ filterSeconds: seconds.valueAsNumber }); };
    dialog.addEventListener('close', () => { clearInterval(timer); version++; });
  }
  async function refresh() {
    if (busy || !dialog?.open) return;
    const id = ++version;
    try {
      const response = await fetch('/ctl/settings', { cache: 'no-store', signal: AbortSignal.timeout(4000) });
      if (!response.ok) throw Error('Club settings are unavailable.');
      const { values } = await response.json();
      if (id !== version || !dialog.open) return;
      automatic.checked = values.filterDirector === true;
      preset.value = automatic.checked ? '' : String(values.cinemaFilter ?? 'off');
      if (seconds.getRootNode().activeElement !== seconds) seconds.value = values.filterSeconds ?? 30;
      seconds.disabled = !automatic.checked;
      form.disabled = false;
      notice.textContent = '';
    } catch (error) { if (id === version) { form.disabled = true; notice.textContent = error.message; } }
  }
  async function save(change) {
    if (busy) return;
    busy = true; version++;
    form.disabled = true;
    notice.textContent = '';
    try {
      // the panel password (owner, 10 Dec 2026) on the hosted clubs: the one this browser's panel remembered
      let key = ''; try { key = localStorage.getItem('clubPanelKey') || ''; } catch { /* storage off */ }
      const r = await fetch('/ctl/settings', { method: 'POST', signal: AbortSignal.timeout(5000),
        headers: { 'Content-Type': 'application/json', ...(key ? { 'x-club-key': key } : {}) }, body: JSON.stringify(change) });
      if (r.status === 401 || r.status === 429) throw Error('Open the panel (Alt+C) and enter its password first.');
      if (!r.ok) throw Error('Could not save the club’s filter setting.');
    } catch (error) { notice.textContent = error.message; }
    finally { busy = false; }
    if (!notice.textContent) await refresh();
  }
  function toggle() {
    if (!dialog) build();
    if (dialog.open) { dialog.close(); return; }
    dialog.showModal();
    refresh();
    timer = setInterval(refresh, 2000);
  }
  window.addEventListener('keydown', e => {
    if (!dialog?.open && window.club3d?.addons?.busy) return;   // a private add-on has the keyboard (its text fields too)
    if (e.shiftKey && e.code === 'KeyF' && !e.altKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) toggle();
    } else if (dialog?.open) {
      // leave native typing, select navigation and Escape to the dialog
      if (e.key === 'Escape') { dialog.close(); e.preventDefault(); }
      e.stopImmediatePropagation();
    }
  }, true);
  const open = () => { if (new URLSearchParams(location.search).get('filtercontrols') === '1') toggle(); };
  if (document.body) open(); else addEventListener('DOMContentLoaded', open);
})();
