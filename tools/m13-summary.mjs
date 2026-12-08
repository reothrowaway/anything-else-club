import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const dir='logs/m13';
const blocks=fs.readdirSync(dir).filter(n=>/^(30|60|edge)-[1-4]-[AB]\.json$/.test(n)).map(n=>JSON.parse(fs.readFileSync(path.join(dir,n))));
const sum=values=>values.reduce((a,b)=>a+b,0);
const q=(xs,f)=>xs[Math.ceil(xs.length*f)-1];
const summary=[];
for(const leg of ['30','60','edge']){
  for(const arm of ['A','B']){
    const group=blocks.filter(b=>b.leg===leg&&b.arm===arm);
    for(const moment of ['settled','moves','party','fight']){
      const rows=group.flatMap(b=>b.rows.filter(r=>r.moment===moment));
      if(!rows.length)continue;
      const gaps=rows.flatMap(r=>r.gaps).sort((a,b)=>a-b);
      const total=key=>sum(rows.map(r=>r[key]));
      summary.push({leg,arm,moment,blocks:rows.length,frames:total('frames'),fps:1000*gaps.length/sum(gaps),
        p95:q(gaps,.95),p99:q(gaps,.99),max:gaps.at(-1),over50:gaps.filter(v=>v>50).length,
        cpu:total('cpuMs')/total('frames'),layout:total('layoutMs')/total('frames'),
        script:total('scriptMs')/total('frames'),style:total('styleMs')/total('frames'),
        skipped:total('skipped'),obsFrames:total('total'),encodeSkipped:total('encodeSkipped'),
        repeats:rows.map(r=>({fps:1000*r.gaps.length/sum(r.gaps),worst:Math.max(...r.gaps),walkers:r.startState.walkers,
          looks:r.looks.map(v=>v[1]),skipped:r.skipped,detail:moment==='moves'?r.detail.map(v=>[v.requested,v.close.spot,v.close.zoom,v.wide.zoom]):r.detail}))});
    }
  }
}
const mem=blocks.flatMap(b=>b.memory.map(m=>({leg:b.leg,...m})));
if(process.argv.includes('--save')){
  assert.equal(blocks.length,12);
  for(const block of blocks){
    assert(block.capture.active && block.capture.vlc && !block.errors.length);
    assert.equal(block.rows.length,block.arm==='A'?4:2);
    for(const state of block.initial)assert(!state.auto && !state.event && state.art.includes('141 loops') && state.walkers>2);
    for(const row of block.rows){
      assert.equal(row.gaps.length,row.frames-1);
      assert(row.cpuMs>0 && row.total>0 && row.gaps.every(v=>Number.isFinite(v) && v>=0));
      assert(row.looks.every(([,look])=>block.arm==='B'?look==='off':look!=='off'));
      if(row.moment==='settled')assert(!row.startState.event && !row.state.event && row.startState.zoom<1.05);
      if(row.moment==='moves'){
        assert.deepEqual(row.detail.map(v=>v.requested),['dance','bar','dj','jukebox','screen','talk']);
        assert(row.detail.every(v=>!v.close.event && !v.wide.event && v.close.zoom>1.1));
      }
      if(['party','fight'].includes(row.moment)){
        assert.equal(row.detail.finished,row.moment);
        assert.equal(row.detail.climax,true,'Show climax unconfirmed in '+block.label+' '+row.moment);
      }
    }
  }
  const presets=new Map();
  for(const block of blocks)for(const row of block.rows){
    for(let i=0;i<row.looks.length;i++){
      const [first,look]=row.looks[i];
      const next=row.looks[i+1]?.[0]??row.frames+1;
      const key=[block.leg,row.moment,look].join('/');
      const gaps=presets.get(key)??[];
      gaps.push(...row.gaps.slice(first-1,next-2));
      presets.set(key,gaps);
    }
  }
  const byPreset=[...presets].filter(([,xs])=>xs.length).map(([key,xs])=>{
    xs.sort((a,b)=>a-b);
    return {key,intervals:xs.length,seconds:sum(xs)/1000,fps:1000*xs.length/sum(xs),p95:q(xs,.95),longest:xs.at(-1)};
  });
  fs.writeFileSync(dir+'/summary.json',JSON.stringify({summary,memory:mem,byPreset},null,2)+'\n');
}
console.table(summary.map(r=>({leg:r.leg,arm:r.arm,moment:r.moment,n:r.blocks,fps:+r.fps.toFixed(1),p95:+r.p95.toFixed(1),max:+r.max.toFixed(1),over50:r.over50,cpu:+r.cpu.toFixed(2),OBS:r.skipped+'/'+r.obsFrames,encode:r.encodeSkipped})));
