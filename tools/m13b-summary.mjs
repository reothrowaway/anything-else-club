import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir='logs/m13b', order=[...'ABCCBA','Boff'];
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const q=(xs,f)=>xs.toSorted((a,b)=>a-b)[Math.ceil(xs.length*f)-1];
const summary=[],held=[],coverage=[];
for(const leg of ['30','60','edge']){
  const blocks=order.map((arm,i)=>JSON.parse(fs.readFileSync(dir+'/'+leg+'-'+(i+1)+'-'+arm+'.json')));
  for(const [i,b] of blocks.entries()){
    assert.equal(b.arm,order[i]);
    assert(b.isolated && b.capture.active && b.capture.vlc && !b.errors.length);
    const url=new URL(b.url);
    assert.equal(url.pathname,b.arm==='A'?'/':'/club/index-qa.html');
    assert.equal(url.searchParams.get('camwc'),b.arm==='A'?null:b.arm==='C'?'always':'settle');
    assert.equal(url.searchParams.get('director'),'0');
    assert.equal(url.searchParams.get('hint'),'0');
    assert.equal(url.searchParams.get('look'),b.arm==='Boff'?'off':null);
    const moves=b.rows.find(r=>r.moment==='moves'),party=b.rows.find(r=>r.moment==='party');
    coverage.push({block:b.label,leg,arm:b.arm,walkers:b.rows.flatMap(r=>[r.startState.walkers,r.state.walkers]),
      kick:b.rows.map(r=>r.state.kick),confirmedSpots:moves.detail.filter(v=>v.close.spot===v.requested).map(v=>v.requested),
      partyCastConfirmed:party.detail.climax,partyFinished:party.detail.finished,memory:b.memory});
    for(const r of b.rows){
      assert(r.gaps.length===r.frames-1 && r.frames>5 && r.cpuMs>0 && r.total>0);
      assert(r.looks.every(([,k])=>b.arm==='Boff'?k==='off':k!=='off'));
      if(r.moment==='party')assert.equal(r.detail.finished,'party');
      if(r.moment==='moves'){
        assert.deepEqual(r.detail.map(v=>v.requested),['dance','bar','dj','jukebox','screen','talk']);
        assert(r.detail.every(v=>!v.close.event && !v.wide.event && !v.close.auto));
      }
      for(const e of r.pulses||[]){
        if(!e.pulse && !(b.arm==='C' && e.still))continue;
        const k=e.index;
        const ref=[...r.gaps.slice(Math.max(0,k-12),Math.max(0,k-2)),...r.gaps.slice(k+3,k+13)];
        held.push({block:b.label,leg,arm:b.arm,moment:r.moment,...e,before:r.gaps[k-1],after:r.gaps.slice(k,k+2),localMedian:ref.length?q(ref,.5):null,localP95:ref.length?q(ref,.95):null});
      }
    }
  }
  for(const arm of ['A','B','C','Boff']){
    const subset=blocks.filter(b=>b.arm===arm);
    for(const moment of ['settled','moves','party']){
      const rs=subset.map(b=>b.rows.find(r=>r.moment===moment)),gaps=rs.flatMap(r=>r.gaps);
      const total=k=>sum(rs.map(r=>r[k]));
      summary.push({leg,arm,moment,blocks:rs.length,fps:1000*gaps.length/sum(gaps),p95:q(gaps,.95),longest:Math.max(...gaps),
        cpu:total('cpuMs')/total('frames'),skips:total('skipped'),obsFrames:total('total'),encodeSkips:total('encodeSkipped'),
        callbacks:total('frames'),over50:gaps.filter(v=>v>50).length,walkerStart:rs.map(r=>r.startState.walkers),
        looks:rs.map(r=>r.looks.map(v=>v[1])),repeats:rs.map(r=>({fps:1000*r.gaps.length/sum(r.gaps),p95:q(r.gaps,.95),max:Math.max(...r.gaps)}))});
    }
  }
}
fs.writeFileSync(dir+'/summary.json',JSON.stringify({order,summary,held,coverage},null,2)+'\n');
console.table(summary.map(r=>({leg:r.leg,arm:r.arm,moment:r.moment,fps:r.fps.toFixed(1),p95:r.p95.toFixed(1),longest:r.longest.toFixed(1),cpu:r.cpu.toFixed(2),skips:r.skips+'/'+r.obsFrames})));
