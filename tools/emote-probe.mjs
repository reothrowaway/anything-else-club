// Imported by emote-compare.mjs, never by the stream. Transform local browser responses only.
// Deliberately fail on source drift rather than measuring an uninstrumented page.
export function instrument(file, source) {
  function edit(anchor, replacement) {
    if (source.split(anchor).length !== 2) throw Error(file + ': expected one ' + anchor);
    source = source.replace(anchor, () => replacement);
  }
  const enabled = "new URLSearchParams(location.search).get('probe') === '1'";
  if (file === '3d-test.js') {
    // Timing only. Never intercept or rewrite the renderer or shaders.
    edit('timer.update(); const dt', 'window.__test?.frames?.push(tNow); timer.update(); const dt');
  } else {
    const three = file === '3d-crowd.js';
    edit('function stepCamera(dt) {', `function stepCamera(dt) {
    if (window.__test?.camera) {
      Object.assign(cam, window.__test.camera, {vx:0,vy:0,vz:0});
      ${three ? '' : 'camEl.style.transform = "translate("+(960-cam.x*cam.z)+"px,"+(540-cam.y*cam.z)+"px) scale("+cam.z+")";'}
      return;
    }`);
    edit('function makeWalker(key, src, nick, color) {', `
  if (${enabled}) window.__test = { makeWalker, setEmote, freeSeat, actors: [], solo: true };
  function makeWalker(key, src, nick, color) {`);
    const fn = three ? 'function pose(w, t, dt, camera) {' : 'function place(w, t) {';
    edit(fn, fn + '\n    if (w.testSpot) Object.assign(w, w.testSpot);');
    if (three) {
      edit('if (!w && !panelAdd && !EVERYONE', 'if (!w && window.__test?.lock) return;\n    if (!w && !panelAdd && !EVERYONE');
      edit('const show = !(w.hold > 0)', 'const show = (!window.__test?.solo || !!w.testSpot) && !(w.hold > 0)');
    }
  }
  return source;
}

// Runs within the CDP target. TEST keys never enter chat or the panel command stream.
export async function setup({ animated, stills }) {
  const C = window.__club, T = window.__test, E = window.club3d;
  if (!T) throw Error('missing local probe');
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const until = async fn => {
    for (let i=0; i<300; i++) { if (fn()) return; await sleep(100); }
    throw Error('timeout: ' + fn);
  };
  const names = ['FeelsGoodMan','MiyanoHype',animated.name,'MOPPING'];
  await until(() => C.SB.emotes.css && names.every((n,i) => i===2 || C.SB.emotes.imageUrls.has(n)));
  const css = document.createElement('style');
  css.textContent = [
    'html.solo .w:not(.qa-test),html.solo .bub,html.solo .tag:not(.qa-test){visibility:hidden!important}',
    // SB.faceEmote writes to the outer element independently of the walker's pose.
    // Leave the inner CSS sheet's own scale alone. The boombox can reparent .nm.
    'html.solo .qa-test .em:not(.img){transform:none!important}',
    'html.solo .qa-test .em.img{transform:translateX(-50%)!important}',
    'html.solo .nm.qa-name{visibility:visible!important}'
  ].join('\n');
  document.head.append(css);
  document.documentElement.classList.add('solo');
  const frames = [];
  for (const [i,name] of names.entries()) {
    const key = 'qa:test:' + i, janny = i===3;
    const w = T.makeWalker(key, i===2?'k':'d', 'TEST '+(i+1), '#ffdf65');
    T.freeSeat(w);
    Object.assign(w, { script:true, qChecked:true, pause:1e6, hold:0, pose:()=>({}), holds:-1, path:[], held:true });
    if (E && janny) w.jan = true;
    T.setEmote(w, i===2 ? { t:'img', name, src:animated.url } : { t:'emote', name });
    if (janny) {
      w.jan = true;
      (w.tag || w.el).classList.add('jan');
      if (!E) {
        w.em.remove();
        w.em = C.SB.emoteEl(name,64);
        w.em.classList.add('em');
        w.em.style.left = -Number(w.em.dataset.w)/2 + 'px';
        w.bsc.prepend(w.em);
        w.emH = 64;
      }
    }
    const root = w.tag || w.el;
    root.classList.add('qa-test');
    root.style.opacity = '1';
    if (E) {
      await until(() => w.tex?.img && w.tex.drawn !== '');
      const e = w.tex;
      const anims = e.inner?.getAnimations() || [];
      for (const a of anims) { a.pause(); a.currentTime = 0; }
      // Sample the real sheet through the page's own frame selector at time zero.
      if (i===1 && !anims.length) throw Error('DGG sheet animation missing');
      if (i===2 && !e.anim) throw Error('Expected animated 7TV/Kick image');
      if (i===0 && (e.anim || anims.length)) throw Error('Expected a still DGG emote');
      await until(() => e.cv.width > 2);
      const frozen = document.createElement('canvas');
      frozen.width = e.cv.width; frozen.height = e.cv.height;
      const g = frozen.getContext('2d');
      g.imageSmoothingEnabled = false;
      if (e.inner) {
        const cs = getComputedStyle(e.inner);
        const [x,y,dw,dh] = C.SB.emoteBackgroundRect(cs,e.lw,e.lh,e.img.naturalWidth,e.img.naturalHeight);
        if (i===1 && dw<=e.lw && dh<=e.lh) throw Error('Expected a multi-cell DGG sheet');
        g.drawImage(e.anim?.frames[0].bmp || e.img, (x||0)*e.S, (y||0)*e.S, dw*e.S, dh*e.S);
      } else g.drawImage(e.anim.frames[0].bmp,0,0);
      // A private copy keeps real wearers of this emote animating during timing.
      for (const a of anims) a.play();
      const tex = new E.THREE.CanvasTexture(frozen);
      tex.colorSpace = e.tex.colorSpace;
      tex.minFilter = tex.magFilter = e.tex.magFilter;
      tex.generateMipmaps = false;
      w.tex = {cv:frozen,tex,aspect:e.aspect};
      w.sprite.material.map = tex;
      frames.push({name, png:frozen.toDataURL(), width:frozen.width, height:frozen.height,
        frames:e.anim?.frames.length, sheet:e.inner?[e.img.naturalWidth,e.img.naturalHeight]:null});
    } else {
      w.nm.classList.add('qa-name');
      const inner = w.em.querySelector('.emote'), img = w.em.querySelector('img');
      if (img) { img.src = stills[i].png; await img.decode(); }
      else {
        for (const a of inner.getAnimations()) { a.pause(); a.currentTime=0; }
        // GIFs have their own clock. Freeze the same cell in the regular CSS image box.
        if (stills[i].frames || i===1) {
          inner.style.setProperty('background-image','url('+stills[i].png+')','important');
          inner.style.setProperty('background-size','100% 100%','important');
          inner.style.setProperty('background-position','0 0','important');
        }
      }
    }
    T.actors.push(w);
    C.walkers.set(key,w);
  }
  T.place = ({x,y,z,cx,cy}) => {
    T.camera = {x:cx,y:cy,z};
    T.actors.forEach((w,i) => {
      const fx = x + (i-1.5)*88;
      w.testSpot = {x:fx,y,tx:fx,ty:y,zy:y,flip:false,hidden:false,hold:0,wade:0,pause:1e6,pose:()=>({})};
      Object.assign(w,w.testSpot,{fy:null});
    });
  };
  T.clear = () => {
    for (const w of T.actors) {
      C.walkers.delete(w.key);
      for (const o of [w.sprite,w.reflMesh,w.glow,w.drink]) o?.removeFromParent();
      (w.tag || w.el).remove();
    }
    T.actors.length = 0;
    T.camera = null;
  };
  return frames;
}
