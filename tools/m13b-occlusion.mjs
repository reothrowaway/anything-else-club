import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';

// Runs after StopRecord on a disposable B page. Use its own stage and emote.
// Prefer a natural overlap. If none is visible, stage a real chatter at the
// prop for this visual check and let the normal place/mark/compose loop run.
async function choose(p,kind,fixture,attempt){
  return p.js(`((kind,fixture,attempt)=>{
    const category=kind==='bar'?/^Island$/:/palm|street rail/i;
    const layers=[...document.querySelectorAll('#people canvas.occ')].filter(c=>category.test(c.title));
    if(!layers.length)return null;
    if(fixture){
      let actor=window.__ocActor;
      if(!actor){
        const nodes=[...document.querySelectorAll('.w')].filter(w=>w.querySelector('.em.img img')?.naturalWidth && !w.classList.contains('jan'));
        for(const node of nodes){
          const nick=node.querySelector('.nm')?.textContent;
          if(!nick||!clubDebug.followSomeone(nick))continue;
          const w=clubDebug.director.follow?.w;
          if(w && !w.jan && !w.seat && !w.group && !w.leaving && !w.script){actor=w;break;}
        }
        clubDebug.wide();window.__ocActor=actor;
      }
      if(!actor)return null;
      const sorted=layers.filter(c=>kind==='bar'||/Palm at middle window|Palm beside jukebox|Palm at bar left|Palm between east doors/i.test(c.title)).sort((a,b)=>b.width-a.width);
      const c=sorted[attempt%sorted.length]||layers[0];
      const pos=new DOMMatrix(c.style.transform);
      actor.x=pos.e+c.width*(.7+(.25*(attempt%4)));
      actor.y=Math.min(+c.style.zIndex-2,pos.f+c.height*(1.55+.10*(attempt%4)));
      actor.zy=undefined;actor.pause=60;actor.path=[];actor.hold=0;
      return true;
    }
    let best=null,score=0;
    const rect=x=>x.getBoundingClientRect();
    const actors=[...document.querySelectorAll('.w')].filter(w=>w.querySelector('.em') && w.style.opacity!=='0');
    for(const c of layers){
      if(c.style.visibility==='hidden')continue;
      const b=rect(c);
      const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      for(const w of actors){
        if(+w.style.zIndex>=+c.style.zIndex)continue;
        const em=w.querySelector('.em'),a=rect(em);
        const x0=Math.max(a.left,b.left),y0=Math.max(a.top,b.top),x1=Math.min(a.right,b.right),y1=Math.min(a.bottom,b.bottom);
        if(x1-x0<4||y1-y0<4)continue;
        let overlap=0;
        for(let y=y0+1;y<y1;y+=3)for(let x=x0+1;x<x1;x+=3){
          const ix=Math.floor((x-b.left)*c.width/b.width),iy=Math.floor((y-b.top)*c.height/b.height);
          if(pixels[(iy*c.width+ix)*4+3]>180)overlap+=9;
        }
        const fraction=overlap/(a.width*a.height);
        if(fraction<.07||fraction>.85)continue;
        const value=Math.min(overlap,a.width*a.height-overlap);
        if(value<=score)continue;
        const x=Math.max(0,Math.floor(Math.min(a.left,b.left)-22)),y=Math.max(0,Math.floor(Math.min(a.top,b.top)-24));
        const right=Math.min(innerWidth,Math.ceil(Math.max(a.right,b.right)+32)), bottom=Math.min(innerHeight,Math.ceil(Math.max(a.bottom+24,b.bottom)+20));
        if(right<=x||bottom<=y)continue;
        best={w,c,title:c.title,actorZ:+w.style.zIndex,propZ:+c.style.zIndex,clip:{x,y,width:right-x,height:bottom-y,scale:1},emote:{x:a.left-x,y:a.top-y,w:a.width,h:a.height},fraction,fixture:w===window.__ocActor?.el};
        score=value;
      }
    }
    if(!best)return null;
    const {w,c,...data}=best;
    window.__ocPair={w,c,wVisibility:w.style.visibility,cVisibility:c.style.visibility};
    window.__ocFreeze=true;
    return data;
  })(${JSON.stringify(kind)},${fixture},${attempt})`);
}
export async function collect(p,out){
  const dir=path.join(out,'occlusion');
  fs.mkdirSync(dir,{recursive:true});
  await p.js(`if(!window.__ocRAF){
    window.__ocRAF=requestAnimationFrame.bind(window);window.__ocPending=[];
    window.requestAnimationFrame=fn=>__ocRAF(t=>{if(window.__ocFreeze)__ocPending.push(fn);else fn(t)});
  } clubDebug.wide();true`);
  const thaw=()=>p.js(`if(window.__ocPair){const e=__ocPair;e.w.style.visibility=e.wVisibility;e.c.style.visibility=e.cVisibility}
    window.__ocFreeze=false;for(const fn of __ocPending.splice(0))requestAnimationFrame(fn);true`);
  for(const kind of ['palm-rail','bar']){
    if(fs.existsSync(path.join(dir,kind+'.json')))continue;
    for(let i=0;i<18;i++){
      if(i>=6){await choose(p,kind,true,i-6);await sleep(450);}
      const info=await choose(p,kind,false,i);
      if(!info){await sleep(300);continue;}
      try{
        const prefix=path.join(process.env.M13_RUNTIME,'oc-'+kind);
        for(const [name,actor,prop] of [['normal',true,true],['without',true,false],['empty',false,false],['prop',false,true]]){
          await p.js(`__ocPair.w.style.visibility=${actor?'__ocPair.wVisibility':"'hidden'"};__ocPair.c.style.visibility=${prop?'__ocPair.cVisibility':"'hidden'"};true`);
          const {data}=await p.call('Page.captureScreenshot',{format:'png',clip:info.clip,fromSurface:true});
          fs.writeFileSync(prefix+'-'+name+'.png',Buffer.from(data,'base64'));
        }
        const python=path.join(process.env.USERPROFILE,'.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe');
        const proof=JSON.parse(execFileSync(python,['tools/m13b-crop.py',prefix,dir,kind,JSON.stringify(info)],{encoding:'utf8',windowsHide:true}));
        if(proof.pass){fs.writeFileSync(path.join(dir,kind+'.json'),JSON.stringify({...info,...proof}));break;}
      }finally{await thaw();}
    }
  }
  if(['palm-rail','bar'].every(k=>fs.existsSync(path.join(dir,k+'.json'))))fs.writeFileSync(path.join(out,'occlusion-complete.json'),JSON.stringify({arm:'B',checks:['palm-rail','bar']}));
}
