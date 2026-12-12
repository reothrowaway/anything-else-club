// From repo root: node tools/emote-compare.mjs [run-name] [--pictures-only] [--baseline | --before=baseline-run]
// Requires Windows Edge, Node 22+ and the local 3D art. No live page changes.
// The only intercepted responses are three local files in this private CDP tab.
import {spawn,execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
import {guard} from './edgeguard.mjs';
import {instrument,setup} from './emote-probe.mjs';
import {sheets} from './emote-sheets.mjs';

const run = process.argv[2] || 'compare-'+Date.now();
if (!/^[\w-]+$/.test(run)) throw Error('Use a new simple run name');
const baseline=process.argv.includes('--baseline');
const prior=process.argv.find(a=>a.startsWith('--before='))?.split('=')[1];
if (prior && !/^[\w-]+$/.test(prior)) throw Error('Use a simple input run name');
const priorDir=prior && resolve('qa-out',prior);
const previous=prior && JSON.parse(readFileSync(join(priorDir,'meta.json'),'utf8'));
const out = resolve('qa-out',run), base = 'http://127.0.0.1:18785';
const profile = join(out,'edge-compare-'+process.pid+'-18786');
mkdirSync(resolve('qa-out'),{recursive:true});
mkdirSync(out);
const save = (file,v) => writeFileSync(join(out,file),JSON.stringify(v,null,2));
const gpu = execFileSync('nvidia-smi',{encoding:'utf8'});
writeFileSync(join(out,'gpu.txt'),gpu);
if (/blender\.exe|ffmpeg\.exe|\sC\s{2,}/i.test(gpu)) throw Error('Check competing GPU workload in gpu.txt');
const server = spawn(process.execPath,['club/server.mjs','18785'],{stdio:'ignore',windowsHide:true,env:{...process.env,CLUB_STATE:join(out,'state')}});
process.on('exit',()=>server.kill());
console.log(run,'server PID',server.pid);
const until = async (fn,msg,n=200) => {
  for (let i=0;i<n;i++) { const v=await fn(); if(v)return v; await wait(250); }
  throw Error('Timeout: '+msg);
};
const json = async (path,body) => {
  const r = await fetch(base+path,body ? {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)} : {});
  if (!r.ok) throw Error(path+' '+r.status);
  return r.json();
};
await until(()=>{if(server.exitCode!==null)throw Error('server exited');return json('/ctl/settings').catch(()=>false)},'server');
const set = v=>json('/ctl/settings',v);
await set({director:false,timedEvents:false,widezoom:1.25,showers:false,names:'always',partyMusic:false,armbands:false,filterDirector:false,cinemaFilter:'off'});
mkdirSync(profile);
guard(profile,25);
const edge = spawn(process.env.EDGE_EXE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',[
  '--headless=new','--hide-scrollbars','--mute-audio','--no-first-run','--window-size=1920,1080',
  '--remote-debugging-port=18786','--user-data-dir='+profile,'--enable-gpu-rasterization','--ignore-gpu-blocklist','about:blank'
],{stdio:'ignore',windowsHide:true});
console.log('Edge PID',edge.pid);
const tab = await until(async()=>{try{return (await (await fetch('http://127.0.0.1:18786/json')).json()).find(x=>x.type==='page' && x.url==='about:blank')}catch{}},'CDP');
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(r=>ws.addEventListener('open',r));
let seq=0;
const pending=new Map(), errors=[],warnings=[];
const send=(method,params={})=>new Promise((resolve,reject)=>{
  const id=++seq;
  pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));
});
const files=['index.html','3d-crowd.js','3d-test.js'];
const bodies=new Map(files.map(f=>[f,Buffer.from(instrument(f,readFileSync('club/'+f,'utf8'))).toString('base64')]));
ws.addEventListener('message',async event=>{
  const {id,method,params:p,result,error}=JSON.parse(event.data);
  if(id){const f=pending.get(id);pending.delete(id);if(error)f.reject(Error(error.message));else f.resolve(result);return}
  if(method==='Fetch.requestPaused'){
    const url=new URL(p.request.url), f=url.pathname.split('/').pop();
    if (!bodies.has(f) || (f==='index.html' && url.searchParams.get('probe')!=='1'))
      return send('Fetch.continueRequest',{requestId:p.requestId});
    await send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:200,body:bodies.get(f),
      responseHeaders:[{name:'Content-Type',value:(f.endsWith('.html')?'text/html':'text/javascript')+';charset=utf-8'},{name:'Cache-Control',value:'no-store'}]});
  }
  if(method==='Runtime.exceptionThrown'){
    const msg=p.exceptionDetails.exception?.description || p.exceptionDetails.text;
    errors.push(msg);console.error(msg);save('errors.json',errors);
  }
  if(method==='Runtime.consoleAPICalled' && ['warning','error'].includes(p.type)){
    const msg=p.args.map(a=>a.value||a.description).join(' ').slice(0,240);
    warnings.push(msg);save('console.json',warnings);
  }
});
const js=async expression=>{
  const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
await send('Runtime.enable');
await send('Page.enable');
await send('Network.setCacheDisabled',{cacheDisabled:true});
await send('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
await send('Fetch.enable',{patterns:files.map(f=>({urlPattern:base+'/club/'+f+'*'}))});

async function animatedImage(){
  const seven=await json('/7tv/set.json').catch(()=>({}));
  const kick=await json('/kick/emotes.json').catch(()=>[]);
  const list=[...Object.entries(seven).sort(([a],[b])=>a.localeCompare(b)).slice(0,24).map(([name,id])=>({name,url:'/7tv/img/'+id})),
    ...kick.filter(e=>/dinkdonk|ayayay|fishies|pepe|dance|party|hype/i.test(e.name)).map(e=>({name:e.name,url:'/kick/emote/'+e.id}))];
  for(const entry of list){
    const r=await fetch(base+entry.url);
    if(!r.ok)continue;
    const b=Buffer.from(await r.arrayBuffer());
    if(b.includes('ANMF') || (b.toString('ascii',0,3)==='GIF' && b.includes('NETSCAPE'))) return entry;
  }
  throw Error('No animated Kick/7TV image in local channel lists');
}
const animated=previous?.animated || await animatedImage();
console.log('Animated',animated.name);
const sites={dance:[640,670],bar:[1180,560],torches:[676,2366],boombox:[1328,2272],tower:[1072,2140]};
const modes=[['1080',1],['960',2],['1440',.75],['4k',.5]];
let stills;
const meta={animated,sites,modes,baseline,samples:[],shots:{},errors,warnings};
// Use the original reference frames and check the new capture against the same source cells.
if (previous) {
  if (!previous.baseline || previous.errors.length || JSON.stringify(previous.sites)!==JSON.stringify(sites) ||
      JSON.stringify(previous.modes)!==JSON.stringify(modes)) throw Error('Incompatible 3D capture');
  stills=JSON.parse(readFileSync(join(priorDir,'frames.json'),'utf8'));
  save('frames.json',stills);
  meta.before=prior;
  for(const site of Object.keys(sites))for(const zoom of ['wide','close'])for(const [mode] of modes){
    const key=site+'-'+zoom+'-'+mode;
    const s=previous.shots[key];
    if (!s || s.walkers.length!==4 || s.walkers.some(w=>!w.visible || !w.label || w.mirrored)) throw Error('Incomplete 3D capture '+key);
    copyFileSync(join(priorDir,key+'.png'),join(out,'before-'+key+'.png'));
    meta.shots['before-'+key]=s;
  }
}
const stats=async()=>js(`(()=>{
  const s=stats(), c=clubDebug.cam, e=window.club3d;
  return {camera:[c.x,c.y,c.z],scene:Beach.mode,px:e?.px,hd:e?.hd,cap:s.fpsCap,
    room:[e?.haloTarget.width,e?.haloTarget.height],output:[e?.renderer.domElement.width,e?.renderer.domElement.height],
    chat:[s.dgg,s.kick],real:[...__club.walkers.values()].filter(w=>!w.testSpot&&!w.jan&&!w.script).length,
    look:ClubLook.current(),walkers:__test.actors.map(w=>{
      let p=w.sprite?.position.clone().project(e.cam), el=w.em?.querySelector('img,.emote')||w.em,b=el?.getBoundingClientRect();
      const label=w.nm||w.tag,transform=w.em && getComputedStyle(w.em).transform;
      return {x:w.x,y:w.y,h:w.emH*__club.scaleAt(w)*c.z,px:p?(p.x+1)*960:b.x+b.width/2,py:p?(1-p.y)*540:b.bottom,
        visible:w.sprite?.visible??!!b.width,mirrored:p?w.sprite.scale.x<0:transform.startsWith('matrix(-'),
        label:label.getBoundingClientRect().width>0 && getComputedStyle(label).visibility==='visible'};
    })};
})()`);
async function change([mode,px]){
  if(await js(`club3d.setPx(${px})`)!==px)throw Error('Resolution unavailable: '+mode);
}
async function bench(){
  await js("document.documentElement.classList.remove('solo'); __test.solo=false");
  // Keep the same real cohort during the sweep. Existing users keep speaking and moving.
  await until(async()=>(await stats()).real>=20,'20 real chatters',1200);
  await js('__test.lock=true');
  await wait(4000);
  const order=modes.slice(0,2);
  for(const cap of [0,30]){
    await set({fps:cap});
    await until(async()=> (await stats()).cap===cap,'fps cap');
    for(const mode of cap?order.reverse():order){
      await change(mode);
      await wait(1600);
      const before=await stats();
      await js('__test.frames=[];true');
      await wait(6000);
      const frames=await js('(()=>{let a=__test.frames;__test.frames=null;return a})()');
      const dt=frames.slice(1).map((t,i)=>t-frames[i]),sorted=dt.slice().sort((a,b)=>a-b);
      if(!dt.length)throw Error('No frames');
      const mean=(frames.at(-1)-frames[0])/dt.length;
      const row={mode:mode[0],cap,mean,fps:1000/mean,p95:sorted[Math.ceil(dt.length*.95)-1],before,after:await stats(),dt};
      meta.samples.push(row);save('meta.json',meta);
      console.log(mode[0],cap,mean.toFixed(2),row.p95.toFixed(2),before.real,row.after.real);
    }
  }
  await js("document.documentElement.classList.add('solo'); __test.solo=true; __test.lock=false");
}
for(const three of baseline?[true]:[true,false]){
  if(!three){
    await js('__test.clear()');
    await send('Page.navigate',{url:'about:blank'});await wait(700);
    await json('/ctl/cmd',{cmd:'restart'});
  }
  const url=base+'/club/'+(three?'3d-test':'index')+'.html?probe=1&everyone=1&hint=0&label=0&director=0&beachsecs=8&beachpace=3&look=off';
  await send('Page.navigate',{url});
  await until(async()=>js('!!(window.READY && window.__test && window.__club && window.Beach)').catch(()=>false),'page');
  console.log(three?'3D':'regular','ready');
  if(three)meta.gpu=await js('(()=>{let g=club3d.renderer.getContext(),e=g.getExtension("WEBGL_debug_renderer_info");return e&&g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()');
  for(const beach of [false,true]){
    if(beach){
      await js('__test.clear()');
      await json('/ctl/cmd',{cmd:'beach'});
      await until(()=>js("Beach.mode==='beach'"),'beach',300);await wait(1500);
    }
    const result=await js('('+setup.toString()+')('+JSON.stringify({animated,stills})+')');
    if(three){
      if(stills && JSON.stringify(result)!==JSON.stringify(stills))throw Error('frame drift');
      stills=result;save('frames.json',result);
      console.log(stills.map(({name,width,height,sheet,frames})=>[name,width,height,sheet,frames]));
    }
    for(const [site,[x,y]] of Object.entries(sites)){
      if(beach !== (y>1080))continue;
      for(const z of [1.25,2.5]){
        const cx=z===1.25?960:x,cy=z===1.25?(beach?2232:540):y-26;
        const view={x,y,z,cx,cy};
        await js('__test.place('+JSON.stringify(view)+')');await wait(850);
        for(const mode of three?modes:[['regular']]){
          if(three){await change(mode);await wait(500)}
          const key=site+'-'+(z===1.25?'wide':'close')+'-'+mode[0],s=await stats();
          if(s.camera.some((v,i)=>Math.abs(v-[cx,cy,z][i])>.002)||s.walkers.length!==4 ||
             s.walkers.some((w,i)=>!w.visible || !w.label || w.mirrored || Math.abs(w.px-(960+(x+(i-1.5)*88-cx)*z))>1 ||
                                     Math.abs(w.py-(540+(y-cy)*z))>1))throw Error(key+' '+JSON.stringify(s));
          const img=await send('Page.captureScreenshot',{format:'png'});
          writeFileSync(join(out,key+'.png'),Buffer.from(img.data,'base64'));
          meta.shots[key]={view,...s};save('meta.json',meta);
        }
        console.log(site,z);
        if(three && site==='dance' && z===1.25 && !process.argv.includes('--pictures-only'))await bench();
      }
    }
  }
}
save('meta.json',meta);
await send('Page.navigate',{url:'about:blank'});
if(!baseline)sheets(out);
console.log('done',errors.length,'errors',warnings.length,'console entries');
process.exit(errors.length?1:0);
