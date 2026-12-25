// E1 live sunset. Keep Blender's Z-up space, including its camera's local -Z view.
// w is the width in meters of the OSL ray bundle at forward distance d.
// At mix=0 even points behind the sensor are visible from the shifted ray origins.
import { fireworksUniforms, skyShader, washShader } from './3d-fireworks.js';
import { wheelchairPool, seatHeight, seatOffset, seatPull } from './3d-wheelchair.js';
import { LIT, shoreLight, shoreUniforms } from './3d-light.js';
import { bankShadows, sunSky, sunCoast } from './3d-sunburst.js';

export function makeCamera(T, spec, samples) {
  const camera = new T.Camera(), next = new T.Quaternion();
  const { fps, move, loop, width, slope } = spec;
  if (samples.length !== (move + loop) * 8) throw Error('Incomplete ending path');
  function at(seconds) {
    const frame = Math.max(0, seconds * fps);
    const f = frame < move ? frame : move + (frame - move) % loop;
    const i = Math.floor(f), u = f - i, a = i * 8, b = (i + 1 === move + loop ? move : i + 1) * 8;
    const lerp = k => samples[a+k] + u * (samples[b+k] - samples[a+k]);
    camera.position.set(lerp(0), lerp(1), lerp(2));
    camera.quaternion.fromArray(samples, a+3).normalize().slerp(next.fromArray(samples, b+3).normalize(), u);
    const mix = lerp(7), base = width * (1-mix), k = slope * mix;
    // Map near/far to -w/+w without dividing by the perspective fraction.
    const near = .1 - 8 * (1-mix), far = 16000;
    const zn = base + k * near, zf = base + k * far, z = (zf + zn) / (far - near);
    camera.projectionMatrix.set(2,0,0,0, 0,32/9,0,0, 0,0,-z,-zn-z*near, 0,0,-k,base);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld(true);
    return camera;
  }
  return at;
}

const root = '/club/art/ending3d-b/';
async function load(file) {
  const response = await fetch(root + file);
  if (!response.ok) throw Error(file + ' ' + response.status);
  return file.endsWith('.json') ? response.json() : response.arrayBuffer();
}

// B1: index the last run-up key in the couple's cove once. Each cell stores
// the closest swash section and squared distance in meters, even on bends where
// different sections share an X coordinate. Ignore the rest of the coast.
function shoreMap(T, waves, cols, center, stride) {
  const width=192, height=96, cells=new Float32Array(width*height*2);
  const top=new Float32Array(waves,10*stride*4,cols*6);
  for(let i=1;i<cells.length;i+=2) cells[i]=9;
  for(let col=0;col<cols;col++){
    const x=(top[6*col+3]-center.x)*8+width/2-.5;
    const y=(top[6*col+4]-center.y)*8+height/2-.5;
    for(let v=Math.max(0,Math.ceil(y-24));v<=Math.min(height-1,y+24);v++){
      for(let u=Math.max(0,Math.ceil(x-24));u<=Math.min(width-1,x+24);u++){
        const i=2*(v*width+u), d=((x-u)**2+(y-v)**2)/64;
        if(d<cells[i+1]){ cells[i]=(col+.5)/cols; cells[i+1]=d; }
      }
    }
  }
  const map=new T.DataTexture(cells,width,height,T.RGFormat,T.FloatType);
  map.minFilter=map.magFilter=T.NearestFilter;
  map.needsUpdate=true;
  return map;
}

export async function makeEnding(E) {
  const { THREE:T, renderer, endingSize, BW } = E;
  const [spec,path,data,pixels,waves,face] = await Promise.all(
    ['manifest.json','camera.bin','coast.bin','panorama.bin','surf.bin','portrait.bin'].map(load));
  const club=E.q.get('s2')!=='0', s5=E.q.get('s5')!=='0';
  const foam=E.q.get('s6')==='0' ? spec.originalFoam : spec.foam;
  const portrait=new T.DataTexture(new Uint8Array(face),...spec.portrait);
  portrait.needsUpdate=true;
  const pose = makeCamera(T,spec,new Float32Array(path));
  const { vertices:n, triangles, sky, move, fps, loop } = spec;
  if (data.byteLength !== 16*n + 12*triangles || pixels.byteLength !== sky[0]*sky[1]*4) throw Error('Incomplete ending set');
  const scene = new T.Scene(), reflections = new T.Scene();
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(data,0,n*3),3));
  geometry.setAttribute('ink', new T.BufferAttribute(new Uint8Array(data,n*12,n*4),4,true));
  geometry.setIndex(new T.BufferAttribute(new Uint32Array(data,n*16),1));
  const panorama = new T.DataTexture(new Uint8Array(pixels), ...sky);
  panorama.wrapS = T.RepeatWrapping;
  panorama.minFilter = panorama.magFilter = T.LinearFilter;
  panorama.needsUpdate = true;

  // Repeat in space, never reset the current with the camera.
  const bits = new Uint8Array(256*256*4);
  let seed = 17;
  for (let i=0; i<bits.length; i++) {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    bits[i] = seed>>>24;
  }
  const noise = new T.DataTexture(bits,256,256);
  noise.magFilter = T.LinearFilter; noise.minFilter = T.LinearMipMapLinearFilter;
  noise.generateMipmaps = true;
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.needsUpdate = true;
  const mirror = new T.WebGLRenderTarget(960,540);
  const target = new T.WebGLRenderTarget(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,stencilBuffer:s5});
  const time = { value:0 }, opening = { value:1 }, size = { value:new T.Vector2() };
  const {o0,ux,uy,dd,plate,seen} = BW.mat.uniforms;
  const skim = { value:0 };
  // Keep the original B1 tide map. The added run-out must not move the
  // nearest-section lookup on the couple's side of the beach.
  const marks=spec.originalFoam[0].vertices/2;
  const damp = E.q.get('b1') === '0' ? null : new T.DataTexture(new Uint8Array(marks),marks,1,T.RedFormat);
  const cove=new T.Vector2().fromArray(spec.tracks[0].at(-1));
  const shore=damp && shoreMap(T,waves,damp.image.width,cove,spec.foam[0].vertices*3);
  if(damp) {
    damp.minFilter=damp.magFilter=T.NearestFilter;
    damp.needsUpdate=true;
  }
  const sunburst={value:0};
  const uniforms = {...fireworksUniforms,...shoreUniforms,sunburst,o0,ux,uy,dd,plate,seen,time,opening,size,skim,noise:{value:noise},mirrorMap:{value:mirror.texture},
    damp:{value:damp},shore:{value:shore},cove:{value:cove},portrait:{value:portrait},
    lights:{value:spec.torch.slice(6).map(v=>new T.Vector4(...v))}};
  const rays = `
    varying vec3 ray;
    vec3 direction(vec2 ndc) {
      return (vec3(ndc * vec2(.5,.28125) * -projectionMatrix[2].w, -1.) * mat3(viewMatrix));
    }`;
  const screen = new T.PlaneGeometry(2,2);
  const skyMesh = new T.Mesh(screen,new T.ShaderMaterial({
    uniforms:{...fireworksUniforms,sunburst,panorama:{value:panorama}}, depthWrite:false, depthTest:false,
    vertexShader:rays+`
      void main(){ ray=direction(position.xy); gl_Position=vec4(position.xy,1.,1.); }`,
    fragmentShader:`
      ${skyShader}
      ${LIT ? sunSky : ''}
      uniform sampler2D panorama;
      varying vec3 ray;
      void main(){
        vec3 r=normalize(ray);
        float u=.675+atan(r.x,-r.y)/6.2831853;
        float v=(4.+degrees(asin(r.z)))/60.;
        vec2 d=vec2((u-.4656)*6.,v-.106);
        float angle=atan(d.y,d.x);
        float shaft=pow(.5+.5*cos(angle*31.+.65*sin(13.*angle)),4.)*exp(-4.*length(d))*smoothstep(0.,.04,d.y);
        vec3 c=texture2D(panorama,vec2(u,v)).rgb;
        ${LIT ? `c=mix(c+vec3(.135,.076,.045)*shaft,honeySky(c,d,angle,v),sunburst);
        shaft=0.;` : ''}
        c+=burst(vec2((.425-u)*6.7+.60, (v-.132)*3.9));
        gl_FragColor=vec4(c+vec3(.135,.076,.045)*shaft,1.);
      }`
  }));
  skyMesh.renderOrder = -1;
  skyMesh.frustumCulled = false;
  scene.add(skyMesh);
  const coastVert = rays+`
    attribute vec4 ink;
    varying vec4 pigment;
    varying vec3 p;
    uniform float time;
    void main(){
      pigment=ink; p=position;
      float tag=floor(ink.a*255.+.5);
      // The palms' leaves. (25 Dec 2026, owner: "slower, like a gentle breeze, reaaally slow"; they shook twice a second.) A crown leans over
      // and back in about 16 s, every tree at its own moment, and its leaves lift and sink by a few centimeters in about 13 s.
      if(tag==7.){
        p.xy+=vec2(.10,.045)*sin(.38*time+p.x*.06+p.y*.045);
        p.z+=.05*sin(.49*time+p.x*.8+p.y*1.05);
      }
      if(tag==6. || tag==14.) p.z+=.044*sin(194.778744*fract(time)+p.y*3.);
      gl_Position=projectionMatrix * modelViewMatrix * vec4(p,1.);
      ray=direction(vec2(0.))*gl_Position.w + (vec3(gl_Position.xy*vec2(.5,.28125)*-projectionMatrix[2].w,0.) * mat3(viewMatrix));
    }`;
  const coastMaterial={
    defines:{ SUNBURST:LIT, DAMP_EDGE:!!damp, SEA_CRESTS:E.q.get('b5')!=='0', ROLLING_SEA:E.q.get('searoll')!=='0', CLUB_LIGHTS:club, HOT_CORE:s5 },
    uniforms,side:T.DoubleSide, vertexShader:coastVert,
    fragmentShader:`
      varying vec3 ray,p;
      varying vec4 pigment;
      uniform float time,opening,skim;
      ${washShader}
      uniform vec2 size;
      uniform vec3 o0,ux,uy,dd;
      uniform sampler2D plate,seen,noise,mirrorMap;
      uniform sampler2D damp,shore,portrait;
      uniform vec2 cove;
      uniform vec4 lights[6];
      ${LIT ? shoreLight+sunCoast : ''}
      // The camera crosses the shoreline looking out to sea. Let scattered
      // light reach crests beyond a foreground lamp as well as those between
      // it and the eye. Fade the column as the viewer passes the lamp.
      float column(vec2 delta,vec2 sight,float eye,float drift,float width){
        float along=dot(delta,sight), reach=abs(along);
        float side=dot(delta,vec2(-sight.y,sight.x));
        float d=(side+drift)/(width+.072*reach);
        return exp(-d*d)*smoothstep(.25,3.,eye+along)*(1.-smoothstep(1.,18.,reach));
      }
      void main(){
        float tag=floor(pigment.a*255.+.5);
        vec3 r=normalize(ray), n=normalize(cross(dFdx(p),dFdy(p)));
        vec2 uv=gl_FragCoord.xy/size;
        // Integer texels/s on a 256-texel repeat. Positive y is shoreward.
        float flow=mod(time,256.);
        // (23 Dec 2026: the open sea is two sheets, at -.13 and -.18 m. The pattern is read where the ray meets the upper one, or it jumps along the
        // edge of that sheet: a straight line slid through the sun's light at 21 to 22 s)
        vec2 flat1=p.xy;
        if(tag==1.) flat1=cameraPosition.xy+r.xy*(-.13-cameraPosition.z)/min(r.z,-.0015);
        vec2 st=flat1*mat2(.97,.253,-.253,.97);
        // facetUV.y's screen-space step (flow is uniform), taken here: derivatives are undefined inside the tag branches
        float facetStep=26.*fwidth(st.y);
        vec4 swell=texture2D(noise,(st*vec2(.82,3.8)-vec2(0.,2.)*flow)/256.);
        float shade=dot(n,vec3(-.72,-.38,.58));
        #ifdef SUNBURST
          // Match the right-hand key on the tower and torches (Y-up in
          // 3d-vehicles, Z-up here). The cove still faces the western sun.
          if((tag==0. || tag==7.) && p.y < -77.)
            shade=mix(shade,dot(n,normalize(vec3(1.,-.24,.36))),smoothstep(-36.,-26.,p.x));
        #endif
        vec3 c=pigment.rgb*(.82+.27*shade);
        if(tag==6. || tag==14.){
          float flicker=sin(232.477856*fract(time)+p.y);
          c=vec3(1.,.72+.12*flicker,.24);
          #ifdef HOT_CORE
            // Each flame section carries its own radial vector, including
            // the leaning tip. Measure across the flame as the lens turns.
            if(p.y < -77.){
              float side=dot(pigment.rg*2.-1.,normalize(vec2(-r.y,r.x)));
              float h=pigment.b;
              float heat=1.-.86*abs(side)-.79*h*h+.055*flicker+(tag==14.?.19:0.);
              float band=floor(clamp(heat,0.,1.)*7.)/7.;
              c=mix(vec3(1.,.31,.055),vec3(1.,.79,.23),smoothstep(.0,.54,band));
              c=mix(c,vec3(1.,.98,.78),smoothstep(.45,.86,band));
              c.g+=.043*flicker;
            }
          #endif
        }
        #ifdef CLUB_LIGHTS
          if(tag==10.) c=vec3(.21,.105,.15);
          if(tag==11.){
            vec4 face=texture2D(portrait,pigment.rg);
            c=mix(vec3(.21,.105,.15),face.rgb,face.a);
          }
          if(tag==12.){
            vec2 pane=pigment.rg;
            float light=1.-smoothstep(.01,.27,abs(pane.y-.58));
            float stripe=floor(pane.x*13.);
            c=mix(vec3(.29,.16,.43),vec3(.71,.45,.69),pane.y);
            c+=vec3(.52,.26,.025)*light+vec3(.09,.065,.09)*sin(stripe*4.+p.x*.1);
          }
          if(tag==13.){
            // Keep the movie's dark screen, catching the neon bezel.
            float rim=abs(p.z-3.77);
            c=vec3(.10,.065,.20)+vec3(.37,.055,.23)*smoothstep(.59,1.42,rim)
              +vec3(.16,.085,.20)*smoothstep(.68,.97,cos(p.x*1.35-p.z));
          }
        #else
          if(tag==11. || tag==12.) c=vec3(.82+.27*shade);
        #endif
        if(tag==9.) c*=1.35;
        // Static white surf cards float beyond the shallows at grazing angles.
        // The beach plate carries the opening surf, the cove has its own swash.
        if(tag==8.) discard;
        #ifdef SUNBURST
          if(tag==0. || tag==7.){
            float coast=1.-smoothstep(-36.,-26.,p.x);
            vec3 warm=c*vec3(1.05,.69,.49)+vec3(.105,.029,.006)*max(0.,shade);
            c=mix(c,mix(warm,honeyProps(c,n,r),coast),sunburst);
          }
        #endif
        if(tag>=1. && tag<=5.){
          float incidence=clamp(-r.z,0.,1.);
          float horizon=1.-smoothstep(0.,.32,incidence);
          vec3 pink=vec3(.51,.29,.43);
          vec2 ripple=(swell.rg-.5)*vec2(.023,.007);
          vec4 chop=texture2D(noise,(st*vec2(2.8,9.)-vec2(1.,4.)*flow+swell.rb*.82)/256.);
          if(tag==1.){
            vec3 deep=mix(vec3(.03,.31,.34),vec3(.245,.264,.38),horizon);
            c=mix(deep,pink,exp(-incidence*26.));
            c+=vec3(.025,.055,.05)*smoothstep(.20,.64,incidence);
            // Perspective compression near the horizon needs an angular footprint
            // once more than one wave falls within a pixel.
            vec2 q=vec2(dot(r.xy,vec2(.253,-.967)),incidence);
            vec4 fleck=texture2D(noise,(q*vec2(164.,620.)-vec2(0.,3.)*flow)/256.);
            float a=smoothstep(.04,.31,incidence);
            vec4 h=mix(fleck,chop,a);
            float band=abs(q.x+.026*(swell.b-.5))/(.017+.31*incidence), gleam=0.;
            #ifdef SUNBURST
              // Widen the light cone only. Keep the approved wave cells,
              // drift, beat and footprint on the two sheets below.
              band*=mix(1.,(.017+.31*incidence)/(.058+.292*incidence),sunburst);
            #endif
            #ifdef ROLLING_SEA
              // 23 Dec 2026 (owner: near the sun "the waves and imperfections on the water are static while the camera moves"). They were painted onto
              // the view out there. Now the waves and the light on them lie on the sea itself at every distance, roll toward the viewer (long ones
              // faster, as real ones do) and pass by as the camera flies. n: a wave size, 2^n m deep, doubling with the distance so that it stays a
              // few pixels high; two sizes are blended.
              float eyeH=max(.3,cameraPosition.z+.13), low=max(incidence,.0035);
              float want=log2((.0008+.0117*low)*eyeH/(low*low)), n0=floor(want), mixed=smoothstep(.15,.85,want-n0);
              vec4 roll=vec4(0.);
              for(int i=0;i<4;i++){
                float k=float(i/2), n=n0+float(i)-2.*k, deep=exp2(n), share=float(i)-2.*k<.5 ? 1.-mixed : mixed;
                float seen=(.0117+sqrt(.000137+.0016*deep))/deep, wide=min(.034,.0042+.115*seen)*2./seen;
                vec2 g=vec2(st.y/wide,(st.x-3.6*sqrt(deep)*time)/deep)+vec2(n*37.+k*19.4,k*7.5);
                if(i<2) roll+=share*textureLod(noise,g*vec2(1.3,1.)/256.,0.);
                if(band>=3.) continue;
                float crest=textureLod(noise,(g*vec2(.31,.19)+n*11.)/256.,0.).b;
                g.x+=textureLod(noise,vec2(floor(g.y)+n*13.,77.5)/256.,0.).r*7.;
                vec4 seed=textureLod(noise,(floor(g)+.5)/256.,0.);
                float beat=sin(6.2831853*(time*mix(.25,.8,seed.b)+seed.r));
                vec2 at=(fract(g)-.5)*2.; at.x/=.45+.53*seed.g; at.y+=.30*sin(at.x*(2.+3.*seed.a)+seed.r*6.28);
                float lit=smoothstep(.0,.6,.62*beat+1.05*exp(-band*band)-.74+2.1*(crest-.5));
                float body=(1.-at.x*at.x)*(.46+.36*seed.b);
                gleam=max(gleam,share*lit*smoothstep(.0,.20,body-abs(at.y)));
              }
              h=mix(roll,chop,a);
            #endif
            float slope=h.r*.53+h.g*.47-.5;
            float glaze=exp(-band*band)*step(.3,-r.x);
            vec4 cap=texture2D(noise,(st*vec2(6.,18.)-vec2(1.,7.)*flow+swell.ba*.75)/256.);
            float sparkle=mix(h.b*.52+h.a*.48,cap.r*.65+chop.a*.35,a);
            float sun=smoothstep(.47,.81,sparkle)*glaze;
            #ifdef ROLLING_SEA
              sun=gleam*(.34+.68*glaze)*smoothstep(3.,2.2,band)*step(.3,-r.x);
            #endif
            c+=vec3(.067,.064,.071)*(slope+.48*(swell.g-.5));
            c+=vec3(1.38,.94,.46)*sun+vec3(.43,.21,.08)*glaze*(.45+slope);
            c+=vec3(.14,.08,.08)*exp(-band*.52)*step(.3,-r.x);
            #ifdef SUNBURST
              c=mix(c,honeySea(incidence,slope,band,glaze,sun,h,swell),sunburst);
            #endif
            #ifdef SEA_CRESTS
              // B5: only the short tops of the chop riding a longer swell.
              float dash=smoothstep(.62,.84,swell.r)*smoothstep(.66,.88,chop.g);
              c+=vec3(.08,.31,.29)*dash*smoothstep(.055,.20,incidence)*(1.-smoothstep(.0,.32,glaze))*(1.-.85*skim);
            #endif
          }else if(tag==4.){
            c=mix(vec3(.51,.31,.40),vec3(.78,.54,.52),smoothstep(.0,.32,p.z))+.045*(swell.r-.5);
          }else if(tag==5.){
            c=pigment.rgb*(.84+.25*shade+.06*(swell.g-.5));
          }else{
            c=pigment.rgb+.047*(swell.r-.5);
          }
          if(tag>=4.){
            float reflection=.42;
            float dampness=0.;
            #ifdef DAMP_EDGE
              vec2 local=(p.xy-cove)/vec2(24.,12.);
              float edge=max(abs(local.x),abs(local.y));
              if(edge<.5 && p.z>.13 && p.z<.60){
                vec2 bank=texture2D(shore,local+.5).rg;
                float mask=(1.-smoothstep(3.24,7.84,bank.y))*(1.-smoothstep(.22,.50,edge));
                float wet=texture2D(damp,vec2(bank.x,.5)).r;
                // World-locked grains at mip zero and a 2x2 ordered pattern
                // at native art resolution. Only the edge gets stippled.
                vec2 coord=vec2(p.x*16.,(p.y+.34*p.x)*38.);
                vec2 grain=textureLod(noise,(floor(coord)+.5)/256.,0.).rg-.5;
                vec2 cell=mod(floor(${LIT ? 'coord' : 'uv*vec2(960.,540.)'}),2.);
                float rank=2.*abs(cell.x-cell.y)+cell.y-1.5;
                float level=p.z+.025*grain.x+.012*grain.y+.005*rank-.068*wet+.028*smoothstep(.15,.43,edge);
                float dry=.5*(step(.337,level)+step(.365,level));
                vec3 sand=mix(vec3(.736,.466,.458),vec3(.985,.714,.54),dry);
                mask*=smoothstep(.13,.22,p.z)*(1.-smoothstep(.49,.60,p.z));
                c=mix(c,sand+.019*grain.y,mask);
                dampness=mask*(1.-dry);
                reflection+=.30*mask*(1.-dry);
              }
            #endif
            #ifdef SUNBURST
              c=mix(c,honeySand(c,r,n,swell,chop,dampness),sunburst);
            #endif
            vec4 image=texture2D(mirrorMap,uv+ripple*.17);
            c=mix(c,image.rgb,image.a*reflection);
          }
          #ifdef SUNBURST
            if(tag==2. || tag==3.) c=mix(c,c*vec3(1.13,.69,.47),sunburst);
          #endif
          if(tag<=3. && skim>0.){
            vec4 image=texture2D(mirrorMap,uv+(tag==2.?vec2(0.):ripple));
            c=mix(c,image.rgb,image.a*(tag==2.?.15:.76));
            // Thin, broken crests in the same moving water as the swell.
            // Keep the 256 s wrap integral, including on the way back.
            vec2 facetUV=st*vec2(5.2,26.)-vec2(2.,12.)*flow;
            vec3 facets=texture2D(noise,facetUV/256.).rgb;
            vec2 sight=normalize(r.xy);
            if(tag==1.){
              // Wider swells take over as individual ripples get too fine.
              float nearTip=smoothstep(.71,.88,facets.b)*smoothstep(.58,.83,chop.g);
              float farTip=smoothstep(.68,.92,chop.b)*smoothstep(.56,.82,swell.g);
              float resolved=1.-smoothstep(.35,1.,facetStep);
              float tip=mix(farTip,nearTip,resolved*smoothstep(.095,.21,incidence));
              float west=dot(sight,vec2(-.967,-.253));
              float gold=smoothstep(.46,.72,west+.26*(swell.a-.5)-.55*incidence);
              float distant=1.-smoothstep(.035,.09,incidence);
              tip+=gold*distant*smoothstep(.60,.82,swell.b)*smoothstep(.54,.75,swell.r);
              vec3 tint=mix(vec3(.13,.74,.72),vec3(1.53,.55,.09),gold);
              float shelf=1.-smoothstep(124.,129.,-p.y);
              c+=skim*(shelf*vec3(.042,.083,.101)*(.62+swell.g)+tint*tip);
            }
            // The outermost torch is at y = -115.2 m. Skip all lights
            // beyond the 18 m falloff plus room for the column width.
            if(p.y > -135.){
              float eye=dot(p.xy-cameraPosition.xy,sight);
              float drift=(facets.x-.5)*.43+(chop.a-.5)*.24;
              float glint=smoothstep(.49,.79,facets.g*.67+chop.r*.33);
              float wet=tag==2.?.055:1.;
              vec3 light=vec3(0.);
              float flash=wet*(.045+2.05*glint);
              for(int i=0;i<6;i++){
                vec2 delta=lights[i].xy-p.xy;
                float fire=lights[i].w;
                float ridge=column(delta,sight,eye,drift,mix(.21,.56,fire));
                float brightness=.92+.10*sin(182.212374*fract(time)+lights[i].x);
                float energy=exp(-length(delta)*1.12)+flash*ridge;
                light+=vec3(1.13,.425+.19*fire,.149+.105*fire)*energy*brightness;
              }
              // Tower neon and parasol lamps at the wading shelf.
              float neon=column(vec2(4.34,-109.)-p.xy,sight,eye,drift,.39);
              float festoon=column(vec2(10.24,-108.)-p.xy,sight,eye,drift,.32);
              light+=flash*(vec3(.99,.035,.49)*neon+vec3(1.,.85,.61)*festoon);
              c+=light*skim;
            }
          }else if(tag<=3.){
            vec4 image=texture2D(mirrorMap,uv+ripple);
            c=mix(c,image.rgb,image.a*.67);
          }
        }
        #ifdef SUNBURST
          // Use the very same ground mask as litShore, on the set side
          // of the dissolve only. The plate side already carries it.
          if((tag==0. || tag==2. || tag==3.) && p.z<.10 && p.y < -77. && abs(p.x)<29.){
            vec3 base=vec3(p.x,p.z,-p.y)-o0;
            vec2 cell=floor(.5*vec2(dot(base,ux),dot(base,uy)))+vec2(.5,-539.5);
            if(all(greaterThan(cell,vec2(0.))) && all(lessThan(cell,vec2(960.,804.)))){
              float cover=texture2D(shoreField,cell/vec2(960.,852.)).r;
              c=mix(c,c*vec3(.46,.34,.47)+vec3(.048,.019,.052),.72*cover*shoreSun);
            }
          }
        #endif
        if(opening>0.){
          vec3 d=vec3(p.x,p.z,-p.y)-o0;
          vec2 b=vec2(dot(d,ux),dot(d,uy));
          vec2 t=vec2(b.x/1920.,1.-(b.y-1080.)/1608.);
          vec2 dep=texture2D(seen,vec2(t.x,1.-b.y/2688.)).rg;
          if(all(greaterThanEqual(t,vec2(0.))) && all(lessThanEqual(t,vec2(1.))) && (opening>.98 || dep.y<.5 || dot(d,dd)<=dep.x+.35)){
            vec3 painted=texture2D(plate,t).rgb;
            #ifdef SUNBURST
              painted=litShore(painted,b);
            #endif
            float margin=min(min(t.x,t.y),min(1.-t.x,1.-t.y));
            vec4 image=texture2D(mirrorMap,uv+(swell.rg-.5)*vec2(.009,.003));
            painted=mix(painted,image.rgb,image.a*(tag==1.||tag==3.?.65:.08));
            c=mix(c,painted,opening*smoothstep(0.,.035,margin));
          }
        }
        if(tag==1. && fwLight.w>0.) c+=.34*sweep(uv.x,smoothstep(.35,.8,swell.r));
        gl_FragColor=vec4(c,1.);
        #ifdef SUNBURST
          // Carry the backlit silhouette in the spare alpha channel to
          // the existing bloom taps. It follows the moving leaves too.
          if(tag==0. || tag==7.) gl_FragColor.a=1.-sunburst*(1.-smoothstep(-36.,-32.,p.x));
        #endif
      }`
  };
  // Cast from the actual umbrella canopies, tower and fire pit onto the
  // sand. Reuse those indices for a low-resolution water reflection.
  const casters = [], xyz=geometry.attributes.position.array, tags=geometry.attributes.ink.array;
  const ix=geometry.index.array;
  // Draw the same coast once, with raised beach props in a second batch.
  // A stencil bit distinguishes visible blockers from ring-bearing surfaces
  // (water, sand and towels, including their trim up to .094 m).
  const blockers=s5 ? [] : null;
  // ST1 (23 Dec 2026): the redesigned tower, net posts, torches, fire bowl and barrels stand in this set too (adopt(), below). Leave the old ones out;
  // only the old-lighting fallback still draws their projected shadows.
  const round=[[-12.36,86.47,.3],[-9.32,94.83,.3],[-18.58,115.14,.42],[-12.89,114.06,.42],[-2.11,111.78,.42],[8.32,110.10,.42],[16.32,109.02,.42],[2.48,102.53,1.2],
    [4.90,102.64,.52],[4.12,104.32,.52],[2.37,104.96,.52],[.68,104.18,.52],[.05,102.43,.52],[.83,100.74,.52],[2.58,100.10,.52],[4.26,100.89,.52]];
  const gone=E.redesign ? (x,y,z,tag)=>{
    if(z<.07 || tag===6 || tag===14) return false;
    const dx=x-2.53, dz=-y-90.69, u=dx*.9397-dz*.3420, o=dx*.3420+dz*.9397;
    if(Math.abs(u)<2.8 && o>-2.1 && o<4.7) return true;
    for(const [cx,cz,r] of round) if((x-cx)**2+(-y-cz)**2<r*r) return true;
    return false;
  } : null;
  let baseCount=0;
  for(let i=0;i<ix.length;i+=3){
    const j=ix[i], y=xyz[3*j+1], z=xyz[3*j+2], tag=tags[4*j+3];
    const prop=y < -77 && y > -116 && (tag===0||tag>=6&&tag!==8);
    if(prop && Math.abs(xyz[3*j])<29 && z>.10) casters.push(j,ix[i+1],ix[i+2]);
    if(blockers){
      const b=ix[i+1], c=ix[i+2];
      if(gone?.(xyz[3*j],y,z,tag) && gone(xyz[3*b],xyz[3*b+1],xyz[3*b+2],tag) && gone(xyz[3*c],xyz[3*c+1],xyz[3*c+2],tag)) continue;
      if(prop && Math.max(z,xyz[3*b+2],xyz[3*c+2])>.10)
        blockers.push(j,b,c);
      else { ix[baseCount++]=j; ix[baseCount++]=b; ix[baseCount++]=c; }
    }
  }
  const shadows=LIT && bankShadows(T);
  if(shadows) uniforms.silhouettes={value:shadows};
  scene.add(new T.Mesh(geometry,new T.ShaderMaterial(coastMaterial)));
  if(blockers){
    ix.set(blockers,baseCount);
    geometry.setDrawRange(0,baseCount);
    const props=new T.BufferGeometry();
    props.setAttribute('position',geometry.attributes.position);
    props.setAttribute('ink',geometry.attributes.ink);
    props.setIndex(geometry.index);
    props.setDrawRange(baseCount,blockers.length);
    scene.add(new T.Mesh(props,new T.ShaderMaterial({...coastMaterial,
      stencilWrite:true,stencilRef:1,stencilZPass:T.ReplaceStencilOp})));
  }
  const shadeGeo = new T.BufferGeometry();
  shadeGeo.setAttribute('position',geometry.attributes.position);
  shadeGeo.setAttribute('ink',geometry.attributes.ink);
  shadeGeo.setIndex(casters);
  const shade = new T.Mesh(shadeGeo,new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthFunc:T.LessDepth,
    vertexShader:`void main(){
      vec3 p=vec3(position.xy+position.z*vec2(.82,.43),.029);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`void main(){gl_FragColor=vec4(.19,.035,.16,.22);}`
  }));
  shade.renderOrder=-2;
  scene.add(shade);
  const reflected = new T.Mesh(shadeGeo,new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`attribute vec4 ink; varying vec3 tint;
      void main(){ tint=ink.rgb;
        float tag=floor(ink.a*255.+.5);
        if(tag==6.) tint=vec3(255.,169.,61.)/255.;
        if(tag==14.) tint=vec3(255.,207.,80.)/255.;
        vec3 p=vec3(position.xy,.1-position.z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader:`varying vec3 tint;void main(){gl_FragColor=vec4(tint,.56);}`
  }));
  reflections.add(reflected);
  const glow=s5 && flameGlow(T,scene,uniforms);
  const surf = makeSurf(T,scene,waves,spec.foam,foam,time,noise,damp);
  const actors = makeActors(E,scene,reflections,spec,shadeGeo,s5);
  const quad = new T.Mesh(screen,new T.ShaderMaterial({
    uniforms:{picture:{value:target.texture},fade:{value:1},size},depthWrite:false,depthTest:false,transparent:true,
    vertexShader:`varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform float fade; uniform sampler2D picture; varying vec2 v;
      uniform vec2 size;
      vec3 bright(vec2 d){return max(vec3(0.),texture2D(picture,v+d/size).rgb-.69);}
      void main(){
        ${LIT ? `
        vec4 center=texture2D(picture,v);
        vec4 left=texture2D(picture,v+vec2(-4.,-2.)/size);
        vec4 top=texture2D(picture,v+vec2(-2.,4.)/size);
        vec3 glow=bright(vec2(4.,2.))+bright(vec2(2.,-4.))
          +max(vec3(0.),left.rgb-.69)+max(vec3(0.),top.rgb-.69);
        float edge=max(0.,.39*left.a+.44*top.a-center.a);
        vec3 c=center.rgb+vec3(1.17,.73,.147)*edge;
        ` : `
        vec3 c=texture2D(picture,v).rgb;
        vec3 glow=bright(vec2(4.,2.))+bright(vec2(-4.,-2.))+bright(vec2(-2.,4.))+bright(vec2(2.,-4.));
        `}
        gl_FragColor=vec4(c+.111*glow,fade);
      }`
  }));
  quad.frustumCulled = false;
  const duration=move/fps, period=loop/fps, bg=new T.Color();
  let start=0, offset=0, direction=0, origin=0;
  const moments=[0,3,4.5,5.5,6.2,7,8.5,11,14,19,24,29];
  let rings=null;
  const ending = {
    duration, period, seconds:0, ambient:0, active:false, opacity:0, labels:actors.labels,
    world:scene,   // (for the redesigned pieces and the small animations, z up)
    get reversing(){ return this.active && direction < 0; },
    get loopTime(){ return this.seconds<duration ? null : (this.seconds-duration)%period; },
    play(dir){
      if(dir!==1 && dir!==-1) throw Error('Bad ending direction');
      start=performance.now(); offset=this.seconds; direction=dir;
      // U2: after a long hold, skip whole repeats of the stationary shot.
      // Keep its phase and one complete loop so the couple is already in place.
      if (dir < 0 && offset >= duration + 2*period) offset = duration + period + this.loopTime;
    },
    stop(){
      direction=0; this.seconds=this.opacity=this.ambient=0; this.active=false;
      E.stage.classList.remove('sunset');
      actors.reset();
    },
    begin(ms){
      actors.reset();
      this.active=true; this.fade=ms/1000; this.seconds=-this.fade;
      this.play(1);
      origin=start;
      E.stage.classList.add('sunset');
    },
    tick(now){
      if(!direction) return;
      // Do not rebase ambient life when U2 skips stationary camera loops.
      this.ambient=Math.max(0,now-origin)/1000;
      this.seconds=offset+direction*Math.max(0,now-start)/1000;
      const f=T.MathUtils.clamp(1+this.seconds/this.fade,0,1);
      this.opacity=f*f*f*(10+f*(-15+6*f));
      return direction<0 && f===0;
    },
    draw(){
      const {x,y}=endingSize();
      size.value.set(x,y); target.setSize(x,y);
      const t=Math.max(0,this.seconds), camera=pose(t);
      // time = seconds (the U5 water moves whole texels per second). Fire and torch flicker keep the approved
      // E1 rate (2*pi rad per second, was (t%period)*2*pi) through 2*pi*k*fract(time): integer k, so no jump at the wrap.
      time.value=this.ambient;
      opening.value=1-T.MathUtils.smoothstep(t,2.4,6.6);
      sunburst.value=T.MathUtils.smoothstep(t,2.4,14.4);
      skim.value=T.MathUtils.smoothstep(t,3.5,6)*(1-T.MathUtils.smoothstep(t,17.2,19.5));
      shade.visible=!LIT && t<17;
      reflected.visible=t<17;
      if(glow) glow.visible=skim.value>0;
      surf(this.ambient,t);
      actors.update(camera,t,this.active,this.ambient,this.roles);
      const previous=renderer.getRenderTarget(), alpha=renderer.getClearAlpha();
      renderer.getClearColor(bg);
      renderer.setRenderTarget(mirror);
      renderer.setClearColor(0,0);
      renderer.render(reflections,camera);
      renderer.setClearColor(bg,alpha);
      renderer.setRenderTarget(target);
      renderer.render(scene,camera);
      renderer.setRenderTarget(previous);
      return target.texture;
    },
    present(){
      this.draw();
      const auto=renderer.autoClear;
      renderer.autoClear=this.opacity>=1;
      quad.material.uniforms.fade.value=this.opacity;
      renderer.render(quad,pose(Math.max(0,this.seconds)));
      renderer.autoClear=auto;
    },
    // 25 Dec 2026: nothing is drawn for the first time during the flight. The guests' rings and the redesigned props come after warm()
    // (3d-test.js calls this once they stand here), and their first draw stopped the picture: 0.07 s as Sunset began, 0.05-0.2 s in the turn.
    // One moment a call, only while Sunset isn't playing. Returns true while something is left.
    prime(){
      if(this.active || !moments.length) return false;
      const previous=renderer.getRenderTarget(), camera=pose(0);
      if(moments[0]===0){
        if(!rings){
          rings='making';
          const list=actors.prime(true);
          for(const o of list) o.visible=false;
          renderer.setRenderTarget(target);
          Promise.all(list.map(o=>renderer.compileAsync(o,camera,scene))).catch(()=>{}).then(()=>{ rings='made'; });
          renderer.setRenderTarget(previous);
        }
        if(rings==='making') return true;
        this.draw();
        actors.prime(true);
        renderer.setRenderTarget(target);
        renderer.render(scene,camera);
        actors.prime(false);
        // and the picture itself onto the page, half see-through as it fades in: the room is drawn over it right after this
        renderer.setRenderTarget(null);
        quad.material.uniforms.fade.value=.5;
        renderer.render(quad,camera);
        renderer.setRenderTarget(previous);
        moments.shift();
        return true;
      }
      this.seconds=moments.shift();
      this.draw();
      this.seconds=0;
      return moments.length>0;
    },
    // 25 Dec 2026: the programs are made in the background first. warm() alone waited for each of them, and the club stood still
    // for 0.85 s a few seconds after it appeared.
    async compile(){
      const camera=pose(0), previous=renderer.getRenderTarget();
      actors.update(camera,0,false);
      const jobs=[[scene,target],[reflections,mirror],[quad,previous]].map(([root,to])=>{
        renderer.setRenderTarget(to);
        return renderer.compileAsync(root,camera);
      });
      renderer.setRenderTarget(previous);
      await Promise.all(jobs);
    },
    warm(){
      // A failed link normally only logs a diagnostic. Check the actual
      // programs (including the lazily linked canvas variant) before publishing.
      const {debug}=renderer, {checkShaderErrors,onShaderError}=debug;
      const before=new Set(renderer.info.programs);
      const previous=renderer.getRenderTarget(), color=renderer.getClearColor(new T.Color());
      const alpha=renderer.getClearAlpha(), gl=renderer.getContext();
      let failed=false;
      try {
        debug.checkShaderErrors=true;
        debug.onShaderError=()=>{ failed=true; };
        // Compile in each destination's color space before any draw. Check
        // LINK_STATUS explicitly because compile() alone can defer diagnostics.
        const camera=pose(0);
        actors.update(camera,0,false);
        renderer.setRenderTarget(target);
        renderer.compile(scene,camera);
        renderer.setRenderTarget(mirror);
        renderer.compile(reflections,camera);
        renderer.setRenderTarget(previous);
        renderer.compile(quad,camera);
        for(const program of renderer.info.programs){
          if(!before.has(program) && (program.diagnostics?.runnable===false ||
             !gl.getProgramParameter(program.program,gl.LINK_STATUS))) failed=true;
        }
        if(failed) throw Error('Sunset shader failed to link');
        this.draw();
        // P4: and once at the moments where something else comes into the picture (the lamps' glow, the couple's cove, the
        // last shot). The graphics driver finishes a program at its first draw, which can stop the picture for a moment
        for(const s of [4.5,8,14,19,29]){ this.seconds=s; this.draw(); }
        this.seconds=0;
        if(failed) throw Error('Sunset shader failed during warm-up');
      } catch(error) {
        const resources=new Set([target,mirror,panorama,portrait,noise,damp,shore,shadows || null]);
        for(const root of [scene,reflections,quad]) root.traverse(obj=>{
          if(obj.geometry) resources.add(obj.geometry);
          if(obj.material) resources.add(obj.material);
        });
        for(const item of resources) item?.dispose();
        throw error;
      } finally {
        renderer.setRenderTarget(previous);
        renderer.setClearColor(color,alpha);
        debug.checkShaderErrors=checkShaderErrors;
        debug.onShaderError=onShaderError;
      }
    }
  };
  return ending;
}

// One soft, depth-tested pool of light per lamp, including the bonfire.
function flameGlow(T,scene,uniforms){
  const geo=new T.BufferGeometry(), positions=[], corners=[], indices=[];
  for(const light of uniforms.lights.value){
    const i=positions.length/3, radius=light.w ? 1.65 : .69;
    for(let j=0;j<4;j++) positions.push(light.x,light.y,light.z+.13*light.w);
    corners.push(-radius,-radius, radius,-radius, radius,radius, -radius,radius);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(corners,2));
  geo.setIndex(indices);
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 offset;
      varying float strength;
      uniform float time,opening;
      void main(){
        vec4 v=viewMatrix*vec4(position,1.);
        v.xy+=uv;
        offset=sign(uv);
        strength=(1.-opening)*(.94+.09*sin(232.477856*fract(time)+position.y));
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec2 offset;
      varying float strength;
      void main(){
        float d=dot(offset,offset);
        gl_FragColor=vec4(1.,.38,.085,strength*.52*exp(-4.3*d)*(1.-smoothstep(.64,1.,d)));
      }`
  }));
  mesh.frustumCulled=false;
  mesh.renderOrder=-1;
  scene.add(mesh);
  return mesh;
}

function makeSurf(T,scene,bytes,packed,foam,time,noise,damp){
  let offset=0;
  const amount={value:0};
  const material=new T.ShaderMaterial({
    uniforms:{time,amount,noise:{value:noise}}, transparent:true, depthWrite:false, side:T.DoubleSide,
    vertexShader:`
      attribute float across,crest;
      varying float v,breaking;
      varying vec2 world;
      void main(){
        v=across; breaking=crest; world=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float time,amount;
      uniform sampler2D noise;
      varying float v,breaking;
      varying vec2 world;
      void main(){
        vec2 drift=vec2(0.,mod(time,256.));
        vec3 n=texture2D(noise,(world*vec2(4.,12.)-drift*4.)/256.).rgb;
        vec2 lace=texture2D(noise,(world*vec2(16.,32.)-drift*8.)/256.).rg;
        // A curling edge and the thinner, perforated wash behind it.
        float d=v-.78+.23*(n.r-.5)+.086*(lace.g-.5);
        float aa=clamp(fwidth(v)*.52,.012,.16);
        float rim=1.-smoothstep(.028,.092+aa,abs(d));
        float sheet=smoothstep(.02,.48,v)*(1.-smoothstep(.01,.12+aa,d));
        float bubbles=smoothstep(.46,.79,n.g*.57+lace.r*.43);
        float pearl=clamp(rim+sheet*(.16+.76*bubbles),0.,1.);
        vec3 tint=mix(vec3(.58,.51,.69),vec3(1.,.923,.85),pearl);
        ${LIT ? 'tint=mix(vec3(1.,.48,.10),vec3(1.,.94,.69),pearl)*1.4;' : ''}
        float holes=mix(smoothstep(.26,.65,n.b),1.,breaking);
        float alpha=(.24*sheet+.82*pearl)*holes*(.38+.62*breaking);
        gl_FragColor=vec4(tint,amount*alpha);
      }`
  });
  const strips=foam.map(({vertices,triangles,phase},layer)=>{
    // The original strips are prefixes of each extended key and index list.
    const len=packed[layer].vertices*3, keys=new Float32Array(bytes,offset,len*11);
    offset+=keys.byteLength;
    const index=new Uint16Array(bytes,offset,triangles*3);
    offset+=packed[layer].triangles*6;
    const pos=new T.BufferAttribute(new Float32Array(vertices*3),3);
    const crest=new T.BufferAttribute(new Float32Array(vertices),1);
    const geo=new T.BufferGeometry();
    geo.setIndex(new T.BufferAttribute(index,1)); geo.setAttribute('position',pos);
    geo.setAttribute('crest',crest);
    const across=new Float32Array(vertices);
    for(let i=1;i<vertices;i+=2) across[i]=1;
    geo.setAttribute('across',new T.BufferAttribute(across,1));
    const strip=new T.Mesh(geo,material);
    strip.frustumCulled=false; strip.renderOrder=-1; scene.add(strip);
    // Connect the broken foam segments with a continuous film of water.
    // Follow the shallow bank in short spans so it cannot cut through a crest.
    const film=layer===0 ? swash(T,scene,vertices,amount,time,noise,damp) : null;
    return t=>{
      strip.visible=amount.value>0;
      if(film) film.mesh.visible=strip.visible;
      if(!strip.visible) return;
      if(film) film.begin(t);
      // Each pair of vertices follows the beach profile in all eleven keys.
      // Let a crest break along the cove, rush up, then drain more slowly.
      const smooth=T.MathUtils.smoothstep;
      for(let j=0;j<vertices;j+=2){
        const i=j*3, x=keys[i];
        const u=(t/5.65+phase*.21-x*.029+.047*Math.sin(x*1.72)+.023*Math.sin(x*4.3))%1;
        const run=smooth(u,0,.39)*(1-smooth(u,.39,1));
        const reach=run*(9.05+.85*Math.sin(.63*x+t*.41));
        crest.array[j]=crest.array[j+1]=smooth(u,0,.19)*(1-smooth(u,.37,.87));
        for(let side=0;side<2;side++){
          // Spread a translucent skirt down the slope as the sheet advances.
          const f=side?reach:Math.max(0,reach-(layer?1.1:3.1));
          const k=Math.min(9,Math.floor(f)), a=i+side*3, b=k*len+a;
          for(let d=0;d<3;d++) pos.array[a+d]=keys[b+d]+(keys[b+len+d]-keys[b+d])*(f-k);
          pos.array[a+2]+=.004;
        }
        if(film) film.section(j/2,keys,len,i,reach);
      }
      if(film) film.finish(t);
      pos.needsUpdate=crest.needsUpdate=true;
    };
  });
  if(offset!==bytes.byteLength) throw Error('Bad surf keys');
  return (t,cameraSeconds)=>{
    amount.value=T.MathUtils.smoothstep(cameraSeconds,17,20);
    for(const step of strips) step(t);
  };
}

function swash(T,scene,vertices,amount,time,noise,damp){
  const rows=6, cols=vertices/2, count=rows*cols;
  const position=new T.BufferAttribute(new Float32Array(count*3),3);
  const uv=new Float32Array(count*2), indices=[];
  for(let col=0;col<cols;col++) for(let row=0;row<rows;row++){
    const i=col*rows+row;
    uv[2*i+1]=row/(rows-1);
    if(col && row) indices.push(i-rows-1,i-1,i,i-rows-1,i,i-rows);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',position); geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  geo.setIndex(indices);
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:{amount,time,noise:{value:noise}}, transparent:true, depthWrite:false, side:T.DoubleSide,
    vertexShader:`
      varying vec3 shore;
      void main(){
        shore=vec3(position.xy,uv.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float time,amount;
      uniform sampler2D noise;
      varying vec3 shore;
      void main(){
        float u=shore.z;
        vec3 n=texture2D(noise,(shore.xy*vec2(4.,15.)-vec2(0.,5.)*mod(time,256.))/256.).rgb;
        float flecks=smoothstep(.57,.85,n.g*.64+n.r*.36);
        vec3 wet=mix(vec3(.10,.31,.40),vec3(.87,.64,.68),u);
        ${LIT ? 'wet=mix(vec3(.32,.20,.12),vec3(1.,.53,.125),u)+vec3(.88,.48,.06)*flecks;' : ''}
        float veil=smoothstep(.03,.46,u)*(1.-smoothstep(.80,1.,u+.06*(n.b-.5)));
        gl_FragColor=vec4(wet+vec3(.27,.20,.14)*flecks,amount*veil*(.68+.21*n.b));
      }`
  }));
  mesh.frustumCulled=false; mesh.renderOrder=-2; scene.add(mesh);
  // Retain the high-water mark while the foam retreats. Use the same
  // forward-running clock as the waves, even on the return to the beach.
  const marks=damp && new Float32Array(damp.image.width);
  let last=-1, drain=0;
  function section(col,keys,len,i,reach){
    if(marks && col<marks.length){
      marks[col]=Math.max(reach*.1,marks[col]-drain);
      damp.image.data[col]=Math.round(255*marks[col]);
    }
    for(let row=0;row<rows;row++){
      const u=row/(rows-1), f=(reach+1)*u;
      const k=Math.min(9,Math.floor(f)), a=i+k*len, p=(col*rows+row)*3;
      const toe=Math.max(0,1-2*u);
      position.array[p]=keys[i];
      position.array[p+1]=keys[a+1]+(keys[a+len+1]-keys[a+1])*(f-k)-.88*toe;
      position.array[p+2]=Math.max(-.07,keys[a+2]+(keys[a+len+2]-keys[a+2])*(f-k)-.12*toe);
    }
  }
  function finish(t){
    position.needsUpdate=true;
    if(damp){ damp.needsUpdate=true; last=t; }
  }
  function begin(t){ drain=t<last || last<0 ? 1 : (t-last)*.215; }
  return {mesh,begin,finish,section};
}

// Independent cutouts share the page's animated textures. Only the captions
// use screen coordinates. Both the upright and reflected figures have depth.
// The normal page's name mask uses the fixed landing camera. Also trace the
// moving camera's ray to a named cutout's center against the broad faces of
// the tower and canopies. Reuse the shadow mesh and ignore wires and poles.
function labelCover(T,geometry){
  const tri=[], pos=geometry.attributes.position, ix=geometry.index.array;
  const a=new T.Vector3(), b=a.clone(), c=a.clone(), ab=a.clone(), ac=a.clone();
  for(let i=0;i<ix.length;i+=3){
    a.fromBufferAttribute(pos,ix[i]);
    b.fromBufferAttribute(pos,ix[i+1]);
    c.fromBufferAttribute(pos,ix[i+2]);
    if(Math.max(a.z,b.z,c.z)<1.15 || ab.subVectors(b,a).cross(ac.subVectors(c,a)).lengthSq()<.0064) continue;
    tri.push(a.clone(),b.clone(),c.clone());
  }
  const ray=new T.Ray(), hit=a, center=b;
  return (cam,body,h)=>{
    center.set(0,h*.5,0).applyQuaternion(body.quaternion).add(body.position);
    ray.origin.copy(center).project(cam).setZ(-1).unproject(cam);
    ray.direction.subVectors(center,ray.origin).normalize();
    const depth=ray.origin.distanceToSquared(center);
    for(let i=0;i<tri.length;i+=3){
      if(ray.intersectTriangle(tri[i],tri[i+1],tri[i+2],false,hit) && ray.origin.distanceToSquared(hit)<depth) return true;
    }
    return false;
  };
}

// Share the actual floor batches with the page. A fourth component on each
// per-quad translation carries its owner's fade. No second atlas or palette.
function floorBatches(E,scene,feet,s5){
  const {THREE:T}=E;
  const turn={value:0};
  const batches=['shadow','fire','wearD','wearK','ring'].map(key=>{
    const ring=s5 && (key==='ring' || key==='wearD' || key==='wearK');
    const geo=new T.BufferGeometry();
    const options={
      defines:{ FACE_RING:ring },
      stencilWrite:ring,stencilFunc:T.EqualStencilFunc,stencilRef:0,
      uniforms:{sheet:{value:null},cut:{value:key==='ring'?.5:.001},
        turn,stageRight:{value:E.SR.right},stageUp:{value:E.SR.up}},
      transparent:true, depthWrite:false, side:T.DoubleSide,
      vertexShader:`
        attribute vec4 shift;
        #ifdef FACE_RING
          attribute vec3 anchor;
          uniform vec3 stageRight,stageUp;
          uniform float turn;
        #endif
        #ifdef AT_FEET
          varying float nearestDepth;
        #endif
        varying vec2 cell;
        varying float alpha;
        void main(){
          cell=uv; alpha=shift.w;
          vec3 point=vec3(position.x,-position.z,position.y)+shift.xyz;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
          #ifdef FACE_RING
            // Recover the two atlas halves in page pixels, then face them
            // toward the moving camera. Keep the lower arc above the water
            // by sliding it up the viewing ray, preserving its projection.
            vec3 delta=position-anchor;
            vec2 off=vec2(dot(delta,stageRight),dot(delta,stageUp));
            vec4 view=viewMatrix*vec4(point-vec3(delta.x,-delta.z,delta.y),1.);
            view.xy+=off;
            vec4 clip=projectionMatrix*view;
            #ifdef AT_FEET
              // Limit only the forward pull. The back arc must still go
              // behind a reclining guest, whose head is beyond the feet.
              vec4 front=projectionMatrix*(view+vec4(0.,0.,.02,0.));
              vec4 limit=mix(gl_Position,front,turn);
              nearestDepth=.5+.5*limit.z/max(.01,limit.w);
            #endif
            vec3 vertical=viewMatrix[2].xyz;
            float rise=vertical.z+projectionMatrix[2].w*dot(vertical.xy,view.xy)/max(.01,clip.w);
            float pull=-dot(vertical.xy,off)/max(.025,rise);
            view.z+=min(pull+.012,max(0.,-view.z-.12));
            vec4 depth=projectionMatrix*view;
            if(depth.w>0.) clip.z=depth.z/depth.w*clip.w;
            gl_Position=mix(gl_Position,clip,turn);
          #endif
        }`,
      fragmentShader:`
        uniform sampler2D sheet;
        uniform float cut;
        #ifdef AT_FEET
          varying float nearestDepth;
        #endif
        varying vec2 cell;
        varying float alpha;
        void main(){
          vec4 c=texture2D(sheet,cell);
          if(c.a<cut || alpha<=0.) discard;
          #ifdef AT_FEET
            gl_FragDepth=max(gl_FragCoord.z,nearestDepth);
          #endif
          gl_FragColor=vec4(sRGBTransferOETF(c).rgb,c.a*alpha);
        }`
    };
    const mesh=new T.Mesh(geo,new T.ShaderMaterial(options));
    mesh.frustumCulled=false; mesh.visible=false;
    mesh.renderOrder=key==='ring'?5:key==='fire'?-2:-1;
    scene.add(mesh);
    // Disjoint stencil tests share the same quad buffer and atlas. Both
    // passes still test depth, including through the turn and in reverse.
    const atFeet=ring && new T.Mesh(geo,new T.ShaderMaterial({
      ...options,defines:{FACE_RING:true,AT_FEET:true},stencilRef:1
    }));
    if(atFeet){
      atFeet.frustumCulled=atFeet.visible=false;
      atFeet.renderOrder=mesh.renderOrder;
      scene.add(atFeet);
    }
    const share=batch=>{
        const src=batch.mesh.geometry;
        geo.setIndex(src.index);
        geo.setAttribute('position',src.attributes.position);
        geo.setAttribute('uv',src.attributes.uv);
        geo.setAttribute('shift',new T.BufferAttribute(new Float32Array(src.attributes.position.count*4),4));
        if(ring) geo.setAttribute('anchor',new T.BufferAttribute(new Float32Array(src.attributes.position.count*3),3));
        options.uniforms.sheet.value=batch.mesh.material.map;
    };
    const update=right=>{
      const batch=E.decals[key];
      mesh.visible=!!(batch?.mesh.visible && feet.size);
      if(atFeet) atFeet.visible=mesh.visible;
      if(!mesh.visible) return;
      const src=batch.mesh.geometry;
      if(!geo.attributes.shift) share(batch);
      const attr=geo.attributes.shift;
      for(let i=0;i<batch.owners.length;i++){
        const w=batch.owners[i], mark=feet.get(w);
        const j=i*16;
        if(!mark){ attr.array.fill(0,j,j+16); continue; }
        if(ring) for(let k=i*4;k<i*4+4;k++) geo.attributes.anchor.setXYZ(k,w.feet.x,w.feet.y,w.feet.z);
        // The beach inset follows the prone torso. Recenter it with the
        // body on the towel once the page view gives way to the turn.
        const dx=ring ? right.x : E.SR.rightFlat.x, dy=ring ? right.y : -E.SR.rightFlat.z;
        for(let k=j;k<j+16;k+=4){
          attr.array[k]=mark.x-w.feet.x+mark.center*dx; attr.array[k+1]=mark.y+w.feet.z+mark.center*dy;
          attr.array[k+2]=mark.z-(w.fy??.008); attr.array[k+3]=mark.alpha;
        }
      }
      attr.needsUpdate=true;
      if(ring) geo.attributes.anchor.needsUpdate=true;
      geo.setDrawRange(0,src.drawRange.count);
    };
    // One clear quad (alpha 0), so that prime() can have these programs made and drawn before any guest stands here.
    update.prime=on=>{
      const batch=E.decals[key];
      if(!batch) return [];
      if(!geo.attributes.shift) share(batch);
      geo.attributes.shift.array.fill(0,0,16);
      geo.setDrawRange(0,6);
      mesh.visible=on;
      if(atFeet) atFeet.visible=on;
      return atFeet ? [mesh,atFeet] : [mesh];
    };
    return update;
  });
  const floor=(right,leaving)=>{ turn.value=leaving; for(const update of batches) update(right); };
  floor.prime=on=>batches.flatMap(b=>b.prime(on));
  return floor;
}

function makeActors(E,scene,reflections,spec,shadeGeo,s5){
  const {THREE:T,C,SR}=E;
  const towels=E.q.get('s4')!=='0';
  const prone=w=>towels && w.beach?.there && w.beach.spot?.kind==='towel' && Math.abs(w.sprite.material.rotation)>1;
  const chairs=E.q.get('wheelchair')==='0' ? null : wheelchairPool(scene,null,reflections);
  let prevTime=0;
  const feet=new Map(), floor=floorBatches(E,scene,feet,s5);
  const labels=new Map(), slots=[], covered=labelCover(T,shadeGeo);
  const plane=new T.PlaneGeometry(1,1).translate(0,.5,0);
  const mark=new T.PlaneGeometry(1,1);
  const v=new T.Vector3(), pt=new T.Vector3();
  const toBlender=p=>pt.set(p.x,-p.z,p.y);
  const at=(x,y,z)=>toBlender(E.posAt(x,y,z,v));
  const contact=new T.ShaderMaterial({
    transparent:true, depthWrite:false, side:T.DoubleSide,
    vertexShader:`varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float alpha;varying vec2 p;void main(){float a=1.-smoothstep(.15,1.,length(p)); gl_FragColor=vec4(.155,.033,.122,.56*a*alpha);}`
  });
  const shoreAngle=Math.atan2(-SR.rightFlat.z,SR.rightFlat.x);
  const delta=new T.Vector3(), right=new T.Vector3(), up=new T.Vector3(), toward=new T.Vector3();
  function slot(){
    const u={pull:{value:0},art:{value:null},rect:{value:new T.Vector4()},gold:{value:0},wet:{value:0},pivot:{value:.0},alpha:{value:1},tint:{value:new T.Color()}};
    const mesh=reverse=>new T.Mesh(plane,new T.ShaderMaterial({
      uniforms:u, side:T.DoubleSide,transparent:true,
      vertexShader:`uniform vec4 rect;uniform float pivot,pull;varying vec2 v; varying float height;
        void main(){
          height=uv.y;v=rect.xy+uv*rect.zw;
          vec3 a=(modelMatrix*vec4(position-vec3(0.,pivot,0.),1.)).xyz;
          ${reverse?'a.z=2.*modelMatrix[3].z-a.z;':''}
          vec4 view=viewMatrix*vec4(a,1.);
          gl_Position=projectionMatrix*view;
          ${reverse?'':`if(pull>0.){
            view.z+=pull;
            vec4 nearSeat=projectionMatrix*view;
            if(nearSeat.w>0.) gl_Position.z=nearSeat.z/nearSeat.w*gl_Position.w;
          }`}
        }`,
      fragmentShader:`uniform sampler2D art;uniform float gold,alpha,wet;uniform vec3 tint;varying vec2 v;varying float height;
        void main(){
          vec4 c=texture2D(art,v);
          if(c.a<.06 || height<wet)discard;
          c.rgb=sRGBTransferOETF(c).rgb;
          if(gold>.5) c.rgb=clamp(vec3(1.25,.93,.38)*(dot(c.rgb,vec3(.299,.587,.114))*1.35+.06),0.,1.);
          if(gold<-.5) c.rgb=sRGBTransferOETF(vec4(tint,1.)).rgb;
          gl_FragColor=vec4(c.rgb,c.a*alpha${reverse?'*(1.-(wet>0.?.30:.67)*height)':''});
        }`
    }));
    const decals=[contact.clone(),new T.ShaderMaterial(E.ripSpec({...E.ripU(),t:E.rippleClock,alpha:u.alpha},true))];
    decals[0].uniforms={alpha:u.alpha};
    const body=mesh(false), mirror=mesh(true), shadow=new T.Mesh(mark,decals[0]);
    body.material.stencilRef=1;
    body.material.stencilZPass=T.ReplaceStencilOp;
    scene.add(body,shadow); reflections.add(mirror);
    return {body,mirror,shadow,u,decals,mark:{},label:{xy:[0,0],head:[0,0],alpha:1}};
  }
  // (owner, 21 Dec 2026: Sunset should start "seamless ... the emotes should move around like they do normally") the
  // page keeps walking the beach chatters through the live ending, so each is drawn where the page has them right now.
  // (It used to freeze them and sample their routes ahead, which showed the moment the button was pressed.)
  function walk(w){
    // The highest woven stripe is at .094 m. Lift the shared foot and
    // decals along the page ray, leaving their opening projection intact.
    const h=w.wade ? .058 : prone(w) ? .10 : Math.max(.024,Math.min(.16,w.fy||0));
    return at(w.x,w.y,h);
  }
  const tracks=spec.tracks.slice().reverse().map(points=>{
    let length=0;
    const dist=points.map(([x,y,z],i)=>{
      if(i) length+=Math.hypot(x-points[i-1][0],y-points[i-1][1],z-points[i-1][2]);
      return length;
    });
    const sample=new Float64Array(4);
    return f=>{
      const d=f*length;
      let j=1; while(j<points.length-1 && dist[j]<d) j++;
      const k=(d-dist[j-1])/(dist[j]-dist[j-1]||1);
      for(let i=0;i<4;i++) sample[i]=T.MathUtils.lerp(points[j-1][i],points[j][i],k);
      return sample;
    };
  });
  let count=0;
  function reset(){
    for (const w of C.walkers.values()) w.sunChair=null;
    chairs?.begin(); chairs?.end();
    labels.clear(); feet.clear();
    for(const s of slots){s.u.art.value=null; s.body.visible=s.mirror.visible=s.shadow.visible=false;}
  }
  function update(cam,t,active,ambient=0,roles=null){
    const dt=Math.min(.1,Math.abs(t-prevTime));
    prevTime=t;
    chairs?.begin();
    count=0; labels.clear(); feet.clear();
    right.setFromMatrixColumn(cam.matrixWorld,0);
    up.setFromMatrixColumn(cam.matrixWorld,1);
    toward.setFromMatrixColumn(cam.matrixWorld,2);
    // (owner, 13 Dec 2026: "the emotes fade way too early when they get too close to the camera") the Close-up fade scales
    // all three fades below: 1 = the E1 fade, lower = later and smaller, 0 = none. The owner tried it on a panel slider
    // and picked 2% ("by default, the close-up fade should be at 2% ... remove that option from the control panel")
    const nearK=.02;
    // (owner, 21 Dec 2026: the emotes vanished as the camera began its right turn at 8-9 s; "the emotes should fade later
    // ... when you can see the beach to the right, and the sunset") the beach chatters stay through the turn and fade at
    // 18.5-20 s, as the sun and the cove come into view and long after the camera has left them. A short fade keeps no
    // half-transparent ghosts on the sand. The ending's couple (roles) never fades.
    const beachAlpha=1-T.MathUtils.smoothstep(t,18.5,20);
    const leaving=T.MathUtils.smoothstep(t,.8,2.4);
    const projection=cam.projectionMatrix.elements;
    const reflect=E.q.get('refl')!=='0' && (E.q.has('chrefl')?E.q.get('chrefl')!=='0':E.crowd.ctl.reflections!==false);
    function place(sp,p,scale=1,w=null,lift=0,role=null,extra=false){
      const tex=sp?.material?.map;
      if(!tex || !sp.visible) return;
      const h=sp.scale.y*scale, width=sp.scale.x*scale;
      // The hybrid lens has a nonzero parallel width at the start. Use
      // actual clip w for a resolution-independent 1080p stage footprint.
      let fade=1;
      if(!role){
        const z=v.copy(p).applyMatrix4(cam.matrixWorldInverse).z;
        const span=projection[15]+projection[11]*z;
        if(span<=0) return;
        const pixels=1920*Math.max(h,Math.abs(width)*.58)/span;
        const edge=540-540*v.applyMatrix4(cam.projectionMatrix).y;
        // the Close-up fade: 100% fades from 150-235 px tall as before, lower values let them come closer first
        fade=beachAlpha*(nearK>0?1-T.MathUtils.smoothstep(pixels,150/nearK,235/nearK):1)*
          (1-nearK*leaving*T.MathUtils.smoothstep(edge,925,1060));
        if(fade<.003) return;
      }
      const {body,mirror,shadow,u,decals,label,mark}=slots[count]??=slot(); count++;
      const bottom=p.z;
      const wet=role?0:sp.material.userData?.cut?.value||0;
      const angle=sp.material.rotation||0;
      u.art.value=tex; u.rect.value.set(tex.offset.x,tex.offset.y,tex.repeat.x,tex.repeat.y);
      u.gold.value=extra && sp===w.glow ? -1 : !extra && w?.gold ? 1 : 0;
      if(u.gold.value<0) u.tint.value.copy(sp.material.color);
      u.wet.value=wet; u.pivot.value=extra ? sp.center.y : (!w && !role ? sp.center?.y||0 : 0);
      u.alpha.value=sp.material.opacity*fade;
      const riding=role ? C.rides(role.name) : w?.riding;
      const unit=role ? C.scaleAt(role)*SR.k*scale : (w?.s || 1)*SR.k;
      u.pull.value=riding ? seatPull(extra ? w.hPx*SR.k : h,unit) : 0;
      if (riding && !extra) {
        // The last stretch faces away from the camera. Turn toward the
        // partner at the stop so the backrest clears the rider's face.
        const parkYaw=role?.f===1 ? .25 : null;
        chairs.draw(role || w,p,unit,dt,null,fade,reflect && bottom<.4,parkYaw);
        if (role) lift=seatHeight*unit;
      } else if (role) role.sunChair=null;
      body.visible=true; body.position.copy(p); body.position.z+=lift;
      if (role) body.position.addScaledVector(right,seatOffset(role.name,width));
      body.renderOrder=0; body.material.depthWrite=body.material.depthTest=true;
      body.material.stencilWrite=s5 && !extra;
      body.material.blending=T.NormalBlending;
      let recline=0;
      mark.center=0;
      if(w && !role && w.feet){
        // Carry the actual page pose, including horizontal dance offsets and
        // the submerged part of the cutout. Do not lower it a second time.
        delta.copy(sp.position).sub(w.feet);
        if (riding) {
          delta.y-=seatHeight*unit;
          body.position.z+=seatHeight*unit;
        }
        body.position.addScaledVector(right,delta.dot(SR.right)).addScaledVector(up,delta.dot(SR.up));
        if(prone(w)){
          // A rotated cutout pivots about the middle of its bottom edge.
          // Clear the lower corner in world Z, including signed sprite widths.
          const sine=Math.sin(w.sprite.material.rotation);
          const half=Math.abs(w.sprite.scale.x*sine)*.5;
          // Tip the top away from the lens, pivoting on the lower corner.
          // Leave enough pitch above the ground for the face to stay legible.
          recline=leaving*Math.max(0,Math.atan2(up.z,toward.z)-.42);
          mark.center=leaving*sine*(w.emH||60)*(w.s||1)*SR.k*.36;
          body.position.addScaledVector(right,mark.center).addScaledVector(toward,-half*Math.sin(recline));
          const clearance=(half*Math.cos(recline)+.022)*up.z;
          // At handoff only depth changes. Ease toward a vertical lift as
          // the lens turns, keeping the breathing and accessory offsets.
          body.position.addScaledVector(toward,clearance*(1-leaving)/Math.max(.1,toward.z));
          body.position.z+=clearance*leaving;
        }
        if(extra){
          const kit=w.beach?.boardParts;
          if(kit && (sp===kit.glint || sp===kit.wake || sp===kit.board || sp===kit.stroke)){
            // These four painted waterline layers straddle sea level. Draw
            // the entire deck under its rider, including its near edge.
            body.material.depthTest=false;
            body.renderOrder=sp===kit.glint?-5:sp===kit.wake?-4:sp===kit.board?-3:-2;
          }else body.renderOrder=sp===w.glow || sp===w.aura ? -1 : 1;
          body.material.depthWrite=false;
          if(sp===w.glow) body.material.blending=T.AdditiveBlending;
        }
      }
      body.quaternion.copy(cam.quaternion);
      if(recline) body.rotateX(-recline);
      body.rotateZ(angle); body.scale.set(width,h,1);
      mirror.visible=reflect && bottom<.4 && (!extra || sp===w.hat || sp===w.drink);
      mirror.position.copy(body.position); mirror.position.z-=2*(riding ? seatHeight*unit : lift);
      // (23 Dec 2026: a wader's cutout is lowered into the water by its cut part, so its mirror image comes up by as much: they meet at the waterline)
      // It is drawn as long as the one on the beach (3d-crowd.js SEA_LEN), stretched from the waterline down.
      const tall=!extra && w && !role && w.feet && w.wade>0 && !riding && E.q.get('searefl')!=='0' ? 1.45 : 1;
      if(tall>1){
        const c=w.wade*Math.abs(w.sprite.scale.y)*scale, z=mirror.position.z;
        mirror.position.addScaledVector(up,(1-tall)*c); mirror.position.z=z+(1+tall)*up.z*c;
      }
      mirror.scale.copy(body.scale); mirror.scale.y*=tall; mirror.quaternion.copy(body.quaternion);
      shadow.visible=!extra && bottom<.4 && (!w || !!role || wet>.12);
      shadow.position.copy(p); shadow.position.z+=w?.couple ? .013 : .017;
      const d=Math.max(.24,Math.abs(width));
      shadow.material=decals[wet>.12 ? 1 : 0];
      if(wet>.12 && shadow.visible){
        const rw=Math.round((w.emH||60)*(w.figA||w.tex?.aspect||1)*C.SIZE*.95/2)*2;
        const box=decals[1].uniforms.box.value.set(rw*1.9+8,24);
        decals[1].uniforms.rw.value=rw;
        shadow.rotation.z=shoreAngle;
        shadow.scale.set(box.x*SR.k,box.y*SR.k/SR.sinElev,1);
      }else{
        shadow.rotation.z=0;
        shadow.scale.set(d*1.14,d*.55,1);
      }
      if(extra || (!w && !role)) return;
      if(!role){
        mark.x=p.x; mark.y=p.y; mark.z=p.z; mark.alpha=fade;
        feet.set(w,mark);
      }
      const foot=v.copy(p).project(cam);
      if(Math.abs(foot.x)>1.1 || Math.abs(foot.y)>1.24 || Math.abs(foot.z)>1) return;
      const {xy,head}=label;
      xy[0]=960+960*foot.x; xy[1]=540-540*foot.y;
      label.alpha=fade;
      label.covered=t>0 && !role && w.named && covered(cam,body,h*(1-2*wet));
      const top=v.set(0,h,0).applyQuaternion(cam.quaternion).add(body.position).project(cam);
      head[0]=960+960*top.x; head[1]=530-540*top.y;
      if(w) labels.set(w,label);
      if(role){
        const a=role.at??=[0,0,0,0];
        a[0]=xy[0]; a[1]=xy[1]; a[3]=xy[1]-head[1]-10;
        a[2]=a[3]/(C.H0*C.SIZE*C.cam.z);
      }
    }
    if(roles && t>=27.5) for(const role of roles){
      const {i,f}=role;
      const [x,y,z,k]=tracks[i](f);
      place(role.sprite,pt.set(x,y,z+.003),k,role.owner,f<1?.017*Math.abs(Math.sin(ambient*6+i)):0,role);
    }
    if(beachAlpha>0) for(const w of C.walkers.values()){
      if(!w.sprite?.visible || !w.beach || !w.feet) continue;
      const p=walk(w);
      const kit=w.beach.boardParts;
      if(kit){
        // Same stroke cell, grip point and heading as the page in both directions.
        place(kit.glint,p,1,w,0,null,true);
        place(kit.wake,p,1,w,0,null,true);
        place(kit.board,p,1,w,0,null,true);
        place(kit.stroke,p,1,w,0,null,true);
      }
      place(w.sprite,p,1,w);
      if(w.glow?.visible) place(w.glow,p,1,w,0,null,true);
      if(w.aura?.visible) place(w.aura,p,1,w,0,null,true);
      if(w.hat?.visible) place(w.hat,p,1,w,0,null,true);
      if(w.drink?.visible) place(w.drink,p,1,w,0,null,true);
    }
    chairs?.end();
    floor(right,leaving);
    if(beachAlpha>0){
      const {ball,disc,boxArt,lifeguard}=E.props;
      const entries=E.endingEntries();
      const ballSprite=entries?.get(ball?.img)?.sp, frisbee=entries?.get(disc?.img)?.sp;
      if(ball?.pos && ballSprite){
        const {x,y,h}=ball.pos;
        place(ballSprite,at(x,y,.026),1,null,Math.max(0,h*SR.k-ballSprite.scale.y*.5));
      }
      if(disc?.pos && frisbee){
        const {x,y,gy}=disc.pos;
        place(frisbee,at(x,gy,.026),1,null,Math.max(0,(gy-y)*SR.k-frisbee.scale.y*.5));
      }
      if(boxArt?.el.sp) place(boxArt.el.sp,toBlender(boxArt.el.sp.position));
      if(lifeguard && entries){
        for(let i=0;i<2;i++){
          // SB.emoteEl wraps the painted span. The mirror indexes the inner
          // element, while the binoculars are their own image.
          const el=i?lifeguard.bi:lifeguard.em.firstElementChild;
          const sp=entries.get(el)?.sp;
          if(sp) {
            // The camera-facing plane needs clearance under the cabin eaves.
            const lens=el===lifeguard.bi;
            // Start at the guard's current projected feet, rather than the
            // center of the deck. Preserve the scan and binocular offsets.
            const pos=toBlender(sp.position);
            const height=1.88+(lens ? .53*lifeguard.h*SR.k : 0);
            const d=(height-pos.z)/SR.d.y;
            pos.x+=d*SR.d.x; pos.y-=d*SR.d.z; pos.z=height;
            const k=T.MathUtils.smoothstep(t,.8,4.);
            pos.x+=(4.42-pos.x)*k; pos.y+=(-92.10-(lens ? .06 : 0)-pos.y)*k;
            place(sp,pos);
          }
        }
      }
    }
    // Warm both sprite passes even when the beach is initially empty.
    if(!active){
      const s=slots[count++]??=slot();
      s.body.visible=s.mirror.visible=s.shadow.visible=true;
      s.body.frustumCulled=s.mirror.frustumCulled=s.shadow.frustumCulled=false;
      const temp=slots[count++]??=slot();
      temp.body.visible=temp.mirror.visible=false;
      temp.shadow.frustumCulled=false; temp.shadow.material=temp.decals[1];
    }
    for(let i=count;i<slots.length;i++){
      const s=slots[i]; s.body.visible=s.mirror.visible=s.shadow.visible=false; s.u.art.value=null;
    }
  }
  return {update,reset,labels,prime:floor.prime};
}
