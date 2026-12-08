// Apply the camera isolation during warmup to the already-running rig.
// Only touch the dedicated loopback club document, before its timer exists.
import fs from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
const out='logs/m13';
const src=fs.readFileSync('tools/m13-isolate.js','utf8');
const seen=new Set();
async function probe(port,t){
  const ws=new WebSocket(t.webSocketDebuggerUrl);
  try{
    const result=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('CDP timeout')),1500);
      ws.onerror=()=>{clearTimeout(timer);reject(Error('target closed'));};
      ws.onopen=()=>ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{
        expression:`(()=>{if(!window.READY)return 'loading';if(window.__m13Isolated)return 'isolated';if(typeof window.__active!=='undefined')return 'already started';return (${src.trim()})?'installed':'retry'})()`,returnByValue:true}}));
      ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===1){clearTimeout(timer);resolve(m.result?.result?.value);}};
    });
    if(['isolated','already started','installed'].includes(result)){
      seen.add(port+'/'+t.id);
      fs.appendFileSync(out+'/warmup.jsonl',JSON.stringify({time:new Date().toISOString(),port,id:t.id,url:t.url,result})+'\n');
    }
  }finally{ws.close();}
}
let missing=0;
while(missing<3){
  let live=false;
  for(const port of [9333,18785]){
    try{
      const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(1500)})).json();
      live=true;
      for(const t of targets){
        if(t.type==='page' && /^http:\/\/127\.0\.0\.1:18780\/\?hint=0&director=0(?:&look=off)?$/.test(t.url) && !seen.has(port+'/'+t.id))await probe(port,t);
      }
    }catch{}
  }
  missing=live?0:missing+1;
  await sleep(3500);
}
