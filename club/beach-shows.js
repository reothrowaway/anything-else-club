// Beach props and the party instrumental. The page director owns timing and casting.
window.BeachShowArt = (() => {
  function limbo(art, center, people) {
    const [dx, dy] = center.map((v, i) => v - art.limbo.under[i]);
    const pieces = [];
    for (const asset of art.motion.filter(a => a.group === 'event.limbo')) {
      const piece = document.createElement('canvas');
      piece.className = 'beach-limbo';
      piece.width = asset.w / 2;
      piece.height = asset.h / 2;
      const ctx = piece.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(asset.img, 0, 0, asset.img.width / (asset.cols || 1), asset.img.height / (asset.rows || 1), 0, 0, piece.width, piece.height);
      const depth = asset.id.endsWith('near-stand') ? center[1] + 30 : asset.id.endsWith('crossbar') ? center[1] + 6 : center[1] - 25;
      Object.assign(piece.style, { position: 'absolute', pointerEvents: 'none', left: (asset.x + dx) + 'px', top: (asset.y + dy) + 'px',
        width: asset.w + 'px', height: asset.h + 'px', imageRendering: 'pixelated', zIndex: String(Math.round(depth * 8)) });
      people.append(piece);
      pieces.push(piece);
    }
    return pieces;
  }

  // Keep the context that the user unlocked, including when that gesture preceded the party.
  let partyAudio = null, playing = false;
  const context = () => partyAudio || (partyAudio = new AudioContext());
  function unlock(e) {
    if (!e.isTrusted || document.hidden || !window.AudioContext) return;
    const audio = context();
    audio.resume().then(() => {
      if (audio.state !== 'running') return;
      removeEventListener('pointerdown', unlock);
      removeEventListener('keydown', unlock);
      if (!playing) audio.suspend().catch(() => {});
    }).catch(() => {});
  }
  addEventListener('pointerdown', unlock);
  addEventListener('keydown', unlock);

  // Schedule short phrases against the same performance clock as the page's dance moves.
  function partyMusic(bpm) {
    if (!window.AudioContext || !Number.isFinite(bpm) || bpm <= 0) return null;
    const audio = context();
    playing = true;
    const master = audio.createGain();
    master.gain.value = 0.19;
    master.connect(audio.destination);
    const eighth = 30 / bpm;
    const roots = [130.81, 103.83, 155.56, 116.54];
    let next = -1;
    const sounding = new Set();
    function tone(at, pitch, duration, volume, wave, endPitch = pitch) {
      const osc = audio.createOscillator(), envelope = audio.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(pitch, at);
      osc.frequency.exponentialRampToValueAtTime(endPitch, at + duration);
      envelope.gain.setValueAtTime(0.0001, at);
      envelope.gain.exponentialRampToValueAtTime(volume, at + 0.007);
      envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      osc.connect(envelope).connect(master);
      sounding.add(osc);
      osc.onended = () => { sounding.delete(osc); osc.disconnect(); envelope.disconnect(); };
      osc.start(at); osc.stop(at + duration + 0.01);
    }
    function resume() {
      if (!document.hidden && audio.state === 'suspended') audio.resume().catch(() => {});
    }
    function visibility() {
      next = -1;
      if (document.hidden) {
        for (const osc of sounding) osc.stop();
        audio.suspend().catch(() => {});
      }
      else resume();
    }
    addEventListener('pointerdown', resume);
    addEventListener('keydown', resume);
    document.addEventListener('visibilitychange', visibility);
    resume();
    return {
      step(t) {
        if (document.hidden || audio.state !== 'running') return;
        const now = t / 1000;
        next = Math.max(next, Math.ceil(now / eighth));
        while (next * eighth <= now + 0.16) {
          const at = audio.currentTime + Math.max(0.005, next * eighth - now);
          const root = roots[Math.floor(next / 8) % roots.length], sub = next % 8;
          if (sub % 2 === 0) tone(at, 128, 0.15, 0.9, 'sine', 44);
          if (sub === 0 || sub === 3 || sub === 6) tone(at, root / 2, eighth * 1.1, 0.46, 'triangle');
          if (sub % 2) {
            const pitch = root * [2, 2.3784, 3, 3.5636][(next >> 1) % 4];
            tone(at, pitch, eighth * 0.64, 0.29, 'sine');
            tone(at, pitch * 2.01, 0.045, 0.14, 'triangle');
          }
          next++;
        }
      },
      stop() {
        removeEventListener('pointerdown', resume);
        removeEventListener('keydown', resume);
        document.removeEventListener('visibilitychange', visibility);
        master.disconnect();
        for (const osc of sounding) osc.stop();
        playing = false;
        audio.suspend().catch(() => {});
      }
    };
  }
  return { limbo, partyMusic };
})();
