import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const comparison = process.argv[2]==='m13b';
const out = comparison?'logs/m13b':'logs/m13', runtime = process.env.M13_RUNTIME;
const obsRoot = path.join(process.env.APPDATA, 'obs-studio');
const config = JSON.parse(fs.readFileSync(path.join(obsRoot, 'plugin_config/obs-websocket/config.json')));
const base = 'http://127.0.0.1:18780/?hint=0&director=0';
const sockets = new Set(), guardEvents = [];
const digest = value => createHash('sha256').update(value).digest('base64');
const read = file => fs.readFileSync(file, 'utf8');
const save = (name, data) => fs.writeFileSync(out+'/'+name+'.json', JSON.stringify(data));
let recording = false, obs, edge, guardProcess, edgeProcess;

function journal(file) {
  if (!file) return;
  assert.equal(path.dirname(path.resolve(file)).toLowerCase(), process.env.M13_VIDEOS.toLowerCase());
  fs.appendFileSync(runtime+'/recordings.jsonl', JSON.stringify({path:file})+'\n');
}
async function connect(url, isObs=false) {
  const ws = new WebSocket(url), pending = new Map();
  sockets.add(ws);
  let serial = 0;
  await new Promise((resolve,reject) => {
    const timer=setTimeout(()=>{ws.close();reject(Error('WebSocket connection timeout'));},5000);
    const ready=()=>{clearTimeout(timer);resolve();};
    ws.onopen=()=>{if(!isObs)ready();};
    ws.onerror=()=>{clearTimeout(timer);reject(Error('WebSocket unavailable'));};
    ws.onmessage=({data})=>{
      const m=JSON.parse(data);
      if(isObs && m.op===0){
        const d={rpcVersion:1,eventSubscriptions:64}, a=m.d.authentication;
        if(a)d.authentication=digest(digest(config.server_password+a.salt)+a.challenge);
        ws.send(JSON.stringify({op:1,d}));return;
      }
      if(isObs && m.op===2){ready();return;}
      if(isObs && recording && m.op===5 && m.d.eventType==='RecordStateChanged')journal(m.d.eventData.outputPath);
      if(m.method==='Runtime.exceptionThrown')guardEvents.push(m.params.exceptionDetails.text);
      const id=isObs?m.d?.requestId:m.id, p=pending.get(id);
      if(!p)return;
      pending.delete(id);clearTimeout(p.timer);
      if(isObs ? !m.d.requestStatus.result : m.error)p.reject(Error(p.method+' '+(m.d?.requestStatus?.comment || m.error?.message)));
      else p.resolve((isObs?m.d.responseData:m.result)??{});
    };
  });
  const call=(method,params={})=>new Promise((resolve,reject)=>{
    const id=isObs?String(++serial):++serial;
    const timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timeout'));},12000);
    pending.set(id,{resolve,reject,timer,method});
    ws.send(JSON.stringify(isObs?{op:6,d:{requestType:method,requestData:params,requestId:id}}:{id,method,params}));
  });
  call.close=()=>{ws.close();sockets.delete(ws);};
  return call;
}
async function until(fn,label,ms=45000) {
  const end=Date.now()+ms;
  let last;
  do {
    try {const v=await fn();if(v)return v;} catch(e){last=e;}
    await sleep(350);
  } while(Date.now()<end);
  throw Error('Timed out waiting for '+label+(last?' ('+last.message+')':''));
}
const endpoint=(port,suffix)=>fetch('http://127.0.0.1:'+port+suffix,{signal:AbortSignal.timeout(2500)}).then(r=>r.json());
async function attach(port,url) {
  const t=await until(async()=>(await endpoint(port,'/json/list')).find(t=>t.url===url),'club target');
  const call=await connect(t.webSocketDebuggerUrl);
  await call('Runtime.enable');
  await call('Performance.enable',{timeDomain:'timeTicks'});
  const js=async expression=>{
    const r=await call('Runtime.evaluate',{expression,returnByValue:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  return {call,js};
}
function checkLoad() {
  const lines=read(process.env.WORKING_ON || '../standby/WORKING-ON.md').split(/\r?\n/);
  const claim=comparison?/^Astra M13b \(via Claude.*\| TIMING/:/^Astra M13 \| TIMING/;
  assert(lines.some(l=>claim.test(l)));
  assert(!lines.some(l=>!claim.test(l) && /TIMING|headless|local GPU/i.test(l) && !/RunPod only/i.test(l)),'Contending GPU reservation');
  const used=Number(read('logs/m13/usage-watch.log').match(/weekly used:\s*([\d.]+)%/g)?.at(-1)?.match(/[\d.]+/)[0]);
  assert(Number.isFinite(used) && used<95,'Weekly usage stop');
  const apps=execFileSync('tasklist',['/FI','IMAGENAME eq blender.exe','/NH'],{encoding:'utf8',windowsHide:true});
  assert(!/blender\.exe/i.test(apps),'Blender running');
  return used;
}
function hook() {
  const logs=path.join(obsRoot,'logs');
  const file=fs.readdirSync(logs).filter(n=>/^\d{4}-\d\d-\d\d .*\.txt$/i.test(n)).sort().at(-1);
  const lines=read(path.join(logs,file)).split(/\r?\n/);
  const capture=lines.filter(l=>l.includes("[game-capture: 'Game Capture']"));
  const state=capture.findLast(l=>/texture capture successful|capture stopped/.test(l));
  return {active:!!state?.includes('texture capture successful'),vlc:capture.some(l=>/attempting to hook process: vlc.exe/i.test(l)),nvenc:lines.some(l=>/NVENC|jim-nvenc/i.test(l))};
}
const memory=()=>JSON.parse(execFileSync('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File','tools/m13-memory.ps1'],{encoding:'utf8',windowsHide:true}));
const stateExpr=`(()=>{const s=stats();return {walkers:s.walkers,dgg:s.dgg,kick:s.kick,jannies:s.jannies.length,art:s.art,zoom:clubDebug.cam.z,spot:clubDebug.director.spot?.name,auto:clubDebug.director.on,look:ClubLook.current(),event:clubDebug.events.running?.kind||null,w:innerWidth,h:innerHeight}})()`;
const clocks=async p=>Object.fromEntries((await p.call('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
async function verifyIdle() {
  assert.equal((await obs('GetSceneCollectionList')).currentSceneCollectionName,'QA club load');
  assert.equal((await obs('GetProfileList')).currentProfileName,'Angelthump h264 1440p');
  assert.equal((await obs('GetStreamStatus')).outputActive,false);
  assert.equal((await obs('GetRecordStatus')).outputActive,false);
}
async function stopRecord(){
  if(recording && (await obs('GetRecordStatus')).outputActive){
    journal((await obs('StopRecord')).outputPath);
    await until(async()=>!(await obs('GetRecordStatus')).outputActive,'NVENC output fully stopped',20000);
  }
  recording=false;
}
async function measure(p,moment,action) {
  const startState=await p.js(stateExpr);
  const before=await obs('GetStats'), c=await clocks(p);
  await p.js('window.__times=[]; window.__looks=[]; window.__pulses=[]; window.__lastLook=null; window.__active=true; true');
  const detail=await action();
  const sample=await p.js('(__active=false,{times:__times,looks:__looks,pulses:__pulses})');
  const d=await clocks(p), after=await obs('GetStats');
  const state=await p.js(stateExpr);
  assert(sample.times.length>5 && Number.isFinite(c.ThreadTime) && Number.isFinite(d.ThreadTime));
  return {moment,startState,state,detail,looks:sample.looks,pulses:sample.pulses,frames:sample.times.length,
    gaps:sample.times.slice(1).map((v,i)=>v-sample.times[i]),
    cpuMs:(d.ThreadTime-c.ThreadTime)*1000,layoutMs:(d.LayoutDuration-c.LayoutDuration)*1000,
    styleMs:(d.RecalcStyleDuration-c.RecalcStyleDuration)*1000,scriptMs:(d.ScriptDuration-c.ScriptDuration)*1000,
    skipped:after.renderSkippedFrames-before.renderSkippedFrames,total:after.renderTotalFrames-before.renderTotalFrames,
    encodeSkipped:after.outputSkippedFrames-before.outputSkippedFrames};
}
async function block(leg,i,arm) {
  const label=leg+'-'+(i+1)+'-'+arm, usage=checkLoad();
  await verifyIdle();
  const off=comparison?arm==='Boff':arm==='B';
  const url=comparison && arm!=='A' ? base.replace('/?','/club/index-qa.html?')+'&camwc='+(arm==='C'?'always':'settle')+(off?'&look=off':'') : base+(off?'&look=off':'');
  const inputName='Browser';
  await obs('SetInputSettings',{inputName,inputSettings:{url:'about:blank'}});
  await sleep(450);
  await obs('SetInputSettings',{inputName,inputSettings:{url,fps_custom:leg==='30',fps:leg==='30'?30:60}});
  const actual=(await obs('GetInputSettings',{inputName})).inputSettings;
  assert(actual.width===2560 && actual.height===1440 && actual.url===url && !!actual.fps_custom===(leg==='30'));
  const onAir=await attach(9333,url);
  const pages=[onAir];
  let target;
  try {
    if(leg==='edge'){
      const t=await edge('Target.createTarget',{url});target=t.targetId;
      const p=await attach(18785,url);pages.push(p);
      await p.call('Emulation.setDeviceMetricsOverride',{width:2560,height:1440,deviceScaleFactor:1,mobile:false});
      await p.call('Page.bringToFront');
    }
    const p=pages.at(-1), drive=expression=>Promise.all(pages.map(page=>page.js(expression)));
    await until(async()=>(await drive('!!window.READY')).every(Boolean),'club pack loaded',90000);
    await drive(read('tools/m13-isolate.js'));
    await sleep(60000);
    await until(async()=>(await drive(stateExpr)).every(s=>s.walkers>2&&s.dgg+s.kick>0&&!s.auto&&s.w===2560&&s.h===1440&&s.art!=='none'&&(off?s.look==='off':s.look!=='off')),'real crowd + correct look',120000);
    await drive('clubDebug.events.enabled=false;clubDebug.wide();true');
    if(comparison)await p.js(read('tools/m13b-clock.js'));
    else await p.js(`window.__active=false;requestAnimationFrame(function tick(){if(__active){__times.push(performance.now());const look=ClubLook.current();if(look!==__lastLook){__looks.push([__times.length,look]);__lastLook=look}}requestAnimationFrame(tick)});true`);
    const capture=hook();
    assert(capture.active&&capture.vlc,'Missing VLC texture capture');
    assert(guardProcess.exitCode===null && read(runtime+'/guard.log').includes('connected to OBS') && !read(runtime+'/guard.log').includes('STOPPED RECORDING'));
    checkLoad();
    recording=true;await obs('StartRecord');
    await until(async()=>(await obs('GetRecordStatus')).outputActive,'active NVENC recording');
    const isolated=(await drive('!!window.__m13Isolated')).every(Boolean);
    const initial=await drive(stateExpr), mem=memory(), rows=[];
    await sleep(1000);
    const errorIndex=guardEvents.length;
    const add=async(moment,action)=>{rows.push(await measure(p,moment,action));};
    await add('settled',()=>sleep(16000));
    await add('moves',async()=>{
      const start=Date.now(), visits=[];
      for(const [j,spot] of ['dance','bar','dj','jukebox','screen','talk'].entries()){
        await drive("clubDebug.peek("+JSON.stringify(spot)+")");
        await sleep(Math.max(0,start+j*4000+2000-Date.now()));
        visits.push({requested:spot,close:await p.js(stateExpr)});
        await drive('clubDebug.wide();true');
        await sleep(Math.max(0,start+(j+1)*4000-Date.now()));
        visits.at(-1).wide=await p.js(stateExpr);
      }
      return visits;
    });
    if(comparison || arm==='A')for(const kind of comparison?['party']:['party','fight']){
      await add(kind,async()=>{
        await drive("clubDebug.run("+JSON.stringify(kind)+");true");
        await until(async()=>(await drive('clubDebug.events.running?.kind')).every(k=>k===kind),kind+' cast',30000);
        let climax=false;
        await until(async()=>{
          climax ||= await p.js(kind==='fight'?'!!clubDebug.events.running?.s.cloud':'!!clubDebug.events.running?.s.c.dancers.length');
          return (await drive('clubDebug.events.running?.kind')).every(k=>!k);
        },kind+' completed',85000);
        return {climax,finished:await p.js('clubDebug.events.last')};
      });
      await drive('clubDebug.wide();true');await sleep(1500);
    }
    if(comparison && arm!=='A'){
      // The four-second route can reverse before the damped camera becomes still.
      // Hold two shots outside the main moments to observe the real settle trigger.
      await add('held shots',async()=>{
        for(const targetName of ['bar','wide']){
          if(targetName==='wide')await drive('clubDebug.wide();true');
          else await drive("clubDebug.peek('bar');clubDebug.director.spot.until=performance.now()+45000;true");
          await until(async()=>(await drive("!clubDebug.cam.moving && clubDebug.cam.still>0.95 && "+(targetName==='wide'?'clubDebug.cam.z<1.01':'clubDebug.cam.z>1.5'))).every(Boolean),'held '+targetName,45000);
          await sleep(1800);
        }
      });
    }
    assert((await obs('GetRecordStatus')).outputActive && !(await obs('GetStreamStatus')).outputActive && hook().active);
    const endMem=memory();
    await stopRecord();
    const errors=guardEvents.slice(errorIndex);
    save(label,{label,leg,arm,url,usage,isolated,initial,rows,memory:[mem,endMem],capture,errors});
    console.log('Saved',label,rows.map(r=>r.moment+':'+r.frames).join(' '));
    if(comparison && arm==='B' && !fs.existsSync(out+'/occlusion-complete.json')){
      const {collect}=await import('./m13b-occlusion.mjs');
      await collect(p,out).catch(e=>console.log('Occlusion inspection:',e.message));
    }
  } finally {
    await stopRecord();
    if(target)await edge('Target.closeTarget',{targetId:target});
    for(const page of pages)page.call.close();
  }
}
// A diagnostic replay is separate from the primary timing windows. Keep the
// crowd, viewport and page instance across all four manually selected looks.
async function diagnose(){
  const usage=checkLoad();
  await verifyIdle();
  await obs('SetInputSettings',{inputName:'Browser',inputSettings:{url:base,fps_custom:true,fps:30}});
  const p=await attach(9333,base);
  try{
    await until(()=>p.js('!!window.READY'),'diagnostic club pack ready',90000);
    await p.js(read('tools/m13-isolate.js'));
    await sleep(60000);
    await until(async()=>(await p.js(stateExpr)).walkers>2,'diagnostic real crowd');
    await p.js(`clubDebug.events.enabled=false; clubDebug.wide();
      const m13LookUpdate=ClubLook.update;
      ClubLook.update=(settings,time)=>m13LookUpdate({...settings,filterDirector:false,cinemaFilter:window.m13Preset},time);
      true`);
    await p.js(`window.__active=false;requestAnimationFrame(function tick(){if(__active){__times.push(performance.now());const look=ClubLook.current();if(look!==__lastLook){__looks.push([__times.length,look]);__lastLook=look}}requestAnimationFrame(tick)});true`);
    await p.call('Profiler.enable');
    const rows=[];
    for(const [i,preset] of ['6','off','off','6'].entries()){
      checkLoad();
      assert(hook().active && guardProcess.exitCode===null && read(runtime+'/guard.log').includes('connected to OBS'));
      await verifyIdle();
      await p.js('window.m13Preset='+JSON.stringify(preset)+';ClubLook.update();true');
      await sleep(1200);
      assert.equal(await p.js('ClubLook.current()'),preset);
      recording=true;await obs('StartRecord');
      await until(async()=>(await obs('GetRecordStatus')).outputActive,'active diagnostic recording');
      await p.call('Profiler.start');
      const row=await measure(p,'diagnostic moves',async()=>{
        for(const target of ['dance','bar','dj','jukebox','screen','talk']){
          await p.js('clubDebug.peek('+JSON.stringify(target)+')');await sleep(2000);
          await p.js('clubDebug.wide();true');await sleep(2000);
        }
      });
      const {profile}=await p.call('Profiler.stop');
      assert(row.looks.length===1 && row.looks[0][1]===preset,'Diagnostic preset changed');
      const indices=new Map(profile.nodes.map(n=>[n.id,n]));
      const parents=new Map(profile.nodes.flatMap(n=>(n.children||[]).map(id=>[id,n.id])));
      const self=new Map(), stacks=new Map();
      for(const [k,id] of (profile.samples||[]).entries()){
        const weight=profile.timeDeltas[k]/1000;
        const stack=[];
        for(let cursor=id;cursor!==undefined;cursor=parents.get(cursor)){
          const frame=indices.get(cursor).callFrame;
          if(!frame.url.startsWith('http://127.0.0.1:18780/') && !frame.functionName.startsWith('('))continue;
          const file=frame.url?new URL(frame.url).pathname:'';
          stack.push((frame.functionName||'(anonymous)')+' '+file+':'+(frame.lineNumber+1));
        }
        const own=stack[0]||'(other)';
        self.set(own,(self.get(own)||0)+weight);
        for(const key of new Set(stack))stacks.set(key,(stacks.get(key)||0)+weight);
      }
      const top=m=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,30);
      assert.equal(await p.js('ClubLook.current()'),preset);
      assert(hook().active && (await obs('GetRecordStatus')).outputActive);
      await stopRecord();
      rows.push({i,preset,row,samples:profile.samples.length,selfMs:top(self),inclusiveMs:top(stacks)});
      save('diagnostic',{usage,rows});
      console.log('Saved diagnostic',i+1,preset);
    }
  }finally{await stopRecord();p.call.close();}
}
try {
  checkLoad();
  obs=await until(()=>connect('ws://127.0.0.1:'+config.server_port,true),'QA OBS websocket',60000);
  await until(()=>obs('GetSceneCollectionList'),'OBS frontend ready');
  await verifyIdle();
  const video=await obs('GetVideoSettings');
  assert(video.baseWidth===2560 && video.baseHeight===1440 && video.outputWidth===1920 && video.outputHeight===1080 && video.fpsNumerator/video.fpsDenominator===60);
  const game=(await obs('GetInputSettings',{inputName:'Game Capture'})).inputSettings;
  assert(game.capture_mode==='window' && /vlc.exe/i.test(game.window));
  await obs('SetCurrentProgramScene',{sceneName:'DinkDonk Lobby'});
  if(!(await obs('GetStudioModeEnabled')).studioModeEnabled)await obs('SetStudioModeEnabled',{studioModeEnabled:true});
  await obs('SetCurrentPreviewScene',{sceneName:'Film fullscreen'});
  await until(()=>hook().active && hook().vlc,'VLC game capture in studio preview',45000);
  const handle=fs.openSync(runtime+'/guard.log','w');
  guardProcess=spawn(process.execPath,['tools/recguard.mjs',runtime+'/shots'],{stdio:['ignore',handle,handle],windowsHide:true});
  fs.closeSync(handle);
  const exe=path.join(process.env['ProgramFiles(x86)'],'Microsoft/Edge/Application/msedge.exe');
  edgeProcess=spawn(exe,['--headless=new','--enable-gpu-rasterization','--ignore-gpu-blocklist','--disable-gpu-vsync','--disable-frame-rate-limit','--disable-renderer-backgrounding','--no-first-run','--disable-background-networking','--remote-debugging-port=18785','--user-data-dir='+path.resolve(runtime,'edge'),'https://www.destiny.gg/embed/chat'],{stdio:'ignore',windowsHide:true});
  process.env.M13_EDGE_PID=String(edgeProcess.pid);
  const version=await until(()=>endpoint(18785,'/json/version'),'Edge CDP');
  edge=await connect(version.webSocketDebuggerUrl);
  const gpu=(await edge('SystemInfo.getInfo')).gpu.auxAttributes.glRenderer;
  assert(gpu&&!/swiftshader|basic render/i.test(gpu),'Edge software rendering');
  const status=await endpoint(18780,'/kick/status');
  const diagnostic=process.argv[2]==='diagnostic';
  save(diagnostic?'rig-diagnostic':'rig',{video,gpu,program:(await obs('GetCurrentProgramScene')).currentProgramSceneName,preview:(await obs('GetCurrentPreviewScene')).currentPreviewSceneName,hook:hook(),dggUp:status.dgg,kickLive:status.live,chatSubscribed:read(runtime+'/server.out').includes('kick chat subscribed'),pageSHA256:createHash('sha256').update(fs.readFileSync('club/index.html')).digest('hex')});
  if(diagnostic)await diagnose();
  async function servedPages(){
    const hashes={};
    for(const [file,route] of [['club/index.html','/'],['club/index-qa.html','/club/index-qa.html']]){
      const response=await fetch(new URL(route,base));
      assert(response.ok,'Page not served: '+route);
      const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
      hashes[file]=hash(Buffer.from(await response.arrayBuffer()));
      assert.equal(hashes[file],hash(fs.readFileSync(file)),'Served page revision changed');
    }
    return hashes;
  }
  if(comparison){
    const hashes=await servedPages();
    if(fs.existsSync(out+'/pages.json'))assert.deepEqual(JSON.parse(read(out+'/pages.json')).hashes,hashes);
    else save('pages',{hashes});
  }
  const legs=diagnostic?[]:(process.argv[2]==='all'||comparison)?['30','60','edge']:[process.argv[2]];
  const order=comparison?[...'ABCCBA','Boff']:[...'ABBA'];
  for(const leg of legs)for(const [i,arm] of order.entries()){
    if(!fs.existsSync(out+'/'+leg+'-'+(i+1)+'-'+arm+'.json'))await block(leg,i,arm);
  }
  if(comparison)assert.deepEqual(await servedPages(),JSON.parse(read(out+'/pages.json')).hashes);
  if(process.argv[2]==='all' && (!fs.existsSync(out+'/diagnostic.json') || JSON.parse(read(out+'/diagnostic.json')).rows.length!==4))await diagnose();
} finally {
  if(recording)await stopRecord();
  if(edge){await edge('Browser.close').catch(()=>{});await sleep(1200);}
  if(edgeProcess && edgeProcess.exitCode===null)edgeProcess.kill();
  if(guardProcess && guardProcess.exitCode===null)guardProcess.kill();
  for(const s of sockets)s.close();
}
