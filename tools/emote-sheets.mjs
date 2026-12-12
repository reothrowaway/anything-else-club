// Build exact RGB contact sheets and compare only opaque interiors of the matching emotes.
// Rebuild independently with node tools/emote-sheets.mjs qa-out/<run>
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

export function sheets(dir) {
  const local = resolve('../../logs/m07/tools/ffmpeg.exe');
  const exe = process.env.FFMPEG || (existsSync(local)?local:'ffmpeg');
  const ff = (args,input) => execFileSync(exe,['-loglevel','error','-y',...args],{input,windowsHide:true,maxBuffer:32*1024*1024});
  const read = f=>JSON.parse(readFileSync(join(dir,f+'.json'),'utf8'));
  const {sites,modes,shots}=read('meta'), frames=read('frames');
  const raw = (file,input,format='rgb24')=>ff(['-i',file,'-f','rawvideo','-pix_fmt',format,'-'],input);
  const rgba=frames.map(f=>raw('-',Buffer.from(f.png.split(',')[1],'base64'),'rgba'));
  const before=!!shots['before-dance-wide-960'];
  const names={regular:'Regular',960:'960x540',1080:'1080p',1440:'1440p','4k':'4K'};
  const resolutions=['960', ...modes.map(m=>m[0]).filter(m=>m!=='960')];
  for(const res of resolutions) {
    names['before-'+res]='Before '+names[res];
    names[res]=(before?'After ':'3D ')+names[res];
  }
  const variants=res=>before?['before-'+res,res]:[res];
  const main=before?['regular',...variants('960'),...variants('1080')]:['regular',...resolutions];
  const font = process.platform==='win32' ? "fontfile='C\\:/Windows/Fonts/arial.ttf'" : "font=Arial";
  const label=(x,y,text,size=20)=>"drawtext="+font+":fontsize="+size+":fontcolor=white:x="+x+":y="+y+":text='"+text+"'";
  const contactW=1176, contactH=40+Object.keys(sites).length*156;
  const contact=Buffer.alloc(contactW*contactH*3,23);
  const headings=main.map((mode,i)=>label(144+i*208,12,names[mode],16));
  const scores=[];
  const rgb=(b,x,y)=>{const k=(y*1920+x)*3;return [...b.subarray(k,k+3)]};
  function compare(a,b,pts){
    const sum=[0,0,0];
    for(const [x,y] of pts){
      const o=(y*1920+x)*3;
      for(let j=0;j<3;j++)sum[j]+=Math.abs(a[o+j]-b[o+j]);
    }
    return +(sum.reduce((s,n)=>s+n,0)/(pts.length*3)).toFixed(3);
  }
  function mask(w,i) {
    const {width:W,height:H}=frames[i],h=w.h,scale=h/H;
    const alpha=(x,y)=> x>=0 && x<W && y>=0 && y<H && rgba[i][(y*W+x)*4+3]>=250;
    const points=[];
    for(let y=Math.floor(w.py-h);y<w.py;y++)for(let x=Math.floor(w.px-scale*W/2);x<w.px+scale*W/2;x++){
      const u=Math.floor((x+.5-w.px)/scale+W/2), v=Math.floor((y+.5-w.py)/scale+H);
      if(alpha(u,v)&&alpha(u+1,v)&&alpha(u-1,v)&&alpha(u,v-1)&&alpha(u,v+1))points.push([x,y]);
    }
    if(!points.length)throw Error('Empty mask '+i);
    // Fractional targets on the tested artwork, snapped to the closest interior pixel.
    const probes=[[[.42,.10],[.15,.55]],[[.65,.55],[.34,.73]],[[.44,.14],[.46,.75]],[[.56,.08],[.52,.40]]][i];
    const sample=probes.map(([u,v])=>{
      const distance=([x,y])=>Math.hypot(x+.5-w.px-(u-.5)*scale*W,y+.5-w.py-(v-1)*h);
      return points.reduce((p,q)=>distance(q)<distance(p)?q:p);
    });
    return {points,sample};
  }
  for(const site of Object.keys(sites))for(const zoom of ['wide','close']){
    const key=site+'-'+zoom, regular=shots[key+'-regular'];
    if(!regular)throw Error('Missing '+key);
    const {x,y,z,cx,cy}=regular.view,fx=960+(x-cx)*z,fy=540+(y-cy)*z;
    const W=Math.round(432*z),H=Math.round(208*z),left=Math.round(fx-W/2),top=Math.round(fy-150*z);
    if(left<0||left+W>1920||top<0||top+H>1080)throw Error('Crop outside viewport: '+key);
    const data={}, masks=shots[key+'-960'].walkers.map(mask);
    const imagePoints=[],namePoints=[];
    // Inside the four name pills. Compare to the same 3D page at px=2, avoiding
    // the translucent outer shadow. The background can still show through.
    for (const w of shots[key+'-960'].walkers)
      for (let y=Math.ceil(w.py+10*z);y<=w.py+23*z;y++)
        for(let x=Math.ceil(w.px-21*z);x<w.px+21*z;x++) namePoints.push([x,y]);
    for(let y=top;y<top+H;y++)for(let x=left;x<left+W;x++)imagePoints.push([x,y]);
    for(const mode of ['regular',...resolutions,...(before?resolutions.map(r=>'before-'+r):[])]){
      const id=mode.startsWith('before-')?'before-'+key+'-'+mode.slice(7):key+'-'+mode;
      const shot=shots[id];
      if(!shot)throw Error('Missing '+mode);
      const b=data[mode]=raw(join(dir,id+'.png'));
      if(b.length!==1920*1080*3)throw Error('Wrong stage size');
      if(mode==='regular')continue;
      // The top strip is above the walkers. Count exact 2x2 repeats aligned to
      // the stage grid to measure scene pixel size independently of lighting.
      let total=0, flat=0;
      for(let y=top+(top%2);y<fy-80*z;y+=2)for(let x=left+(left%2);x<left+W-1;x+=2){
        const k=(y*1920+x)*3;
        total++;
        if([3,5760,5763].every(d=>b[k]===b[k+d] && b[k+1]===b[k+d+1] && b[k+2]===b[k+d+2]))flat++;
      }
      scores.push({site,zoom,mode,crop:[left,top,W,H],cropMAE:compare(data.regular,b,imagePoints),
        nameMAEvs960:compare(data['960'],b,namePoints),sceneFlatFraction:flat/total,
        emotes:masks.map(({points,sample},i)=>({name:frames[i].name,n:points.length,
          mae:compare(data.regular,b,points),pixels:sample.map(([x,y])=>({x,y,regular:rgb(data.regular,x,y),candidate:rgb(b,x,y)}))}))});
    }
    function write(file,columns) {
      const pad=8,title=40,w=(W+pad)*columns.length-pad,h=H+title;
      const buf=Buffer.alloc(w*h*3,23);
      const labels=columns.map((mode,i)=>{
        const offset=i*(W+pad);
        for(let j=0;j<H;j++){
          const start=((top+j)*1920+left)*3;
          data[mode].copy(buf,((title+j)*w+offset)*3,start,start+W*3);
        }
        return label(offset+10,10,names[mode]);
      });
      ff(['-f','rawvideo','-pix_fmt','rgb24','-s',w+'x'+h,'-i','-','-vf',labels.join(','),'-pix_fmt','rgb24','-frames:v','1',join(dir,file+'.png')],buf);
      const out=raw(join(dir,file+'.png'));
      if(!out.subarray(title*w*3).equals(buf.subarray(title*w*3)))throw Error('Sheet changed pixels');
    }
    if(zoom==='wide'){
      const row=Object.keys(sites).indexOf(site), y0=40+156*row;
      headings.push(label(12,y0+64,['Dance floor','Bar','Tiki torches','Boombox','Tower'][row],17));
      for(const [col,mode] of main.entries())for(const [slot,i] of [0,3].entries()){
        const w=shots[key+'-960'].walkers[i],x=Math.round(w.px)-50,y=Math.round(w.py)-94;
        for(let j=0;j<148;j++){
          const from=((y+j)*1920+x)*3;
          data[mode].copy(contact,((y0+j)*contactW+140+208*col+100*slot)*3,from,from+300);
        }
      }
    }
    write(key+'-sheet',main);
    for(const res of resolutions)write(key+'-'+res+'-sheet',['regular',...variants(res)]);
  }
  ff(['-f','rawvideo','-pix_fmt','rgb24','-s',contactW+'x'+contactH,'-i','-','-vf',headings.join(','),'-frames:v','1',join(dir,'overview.png')],contact);
  writeFileSync(join(dir,'scores.json'),JSON.stringify(scores,null,2));
  const table=['site,zoom,mode,cropMAE,emote,interiorPixels,interiorMAE,x,y,regularR,regularG,regularB,candidateR,candidateG,candidateB'];
  for(const s of scores)for(const e of s.emotes)for(const p of e.pixels)
    table.push([s.site,s.zoom,s.mode,s.cropMAE,e.name,e.n,e.mae,p.x,p.y,...p.regular,...p.candidate].join(','));
  writeFileSync(join(dir,'scores.csv'),table.join('\n')+'\n');
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) sheets(resolve(process.argv[2]));
