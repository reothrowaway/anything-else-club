// E1 live sunset. Keep Blender's Z-up space, including its camera's local -Z view.
// w is the width in meters of the OSL ray bundle at forward distance d.
// At mix=0 even points behind the sensor are visible from the shifted ray origins.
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

const root = '/club/art/ending3d-a/';
async function load(file) {
  const response = await fetch(root + file);
  if (!response.ok) throw Error(file + ' ' + response.status);
  return file.endsWith('.json') ? response.json() : response.arrayBuffer();
}

export async function makeEnding(E) {
  const { THREE:T, renderer, endingSize, BW } = E;
  const [spec,path,data,pixels,waves] = await Promise.all(['manifest.json','camera.bin','coast.bin','panorama.bin','surf.bin'].map(load));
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

  // A tile of independent wave bands. Animate the coordinates on closed orbits.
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
  const target = new T.WebGLRenderTarget(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const time = { value:0 }, opening = { value:1 }, size = { value:new T.Vector2() };
  const {o0,ux,uy,dd,plate,seen} = BW.mat.uniforms;
  const skim = { value:0 };
  const uniforms = {o0,ux,uy,dd,plate,seen,time,opening,size,skim,noise:{value:noise},mirrorMap:{value:mirror.texture},
    lights:{value:spec.torch.slice(6).map(v=>new T.Vector4(...v))}};
  const rays = `
    varying vec3 ray;
    vec3 direction(vec2 ndc) {
      return (vec3(ndc * vec2(.5,.28125) * -projectionMatrix[2].w, -1.) * mat3(viewMatrix));
    }`;
  const screen = new T.PlaneGeometry(2,2);
  const skyMesh = new T.Mesh(screen,new T.ShaderMaterial({
    uniforms:{panorama:{value:panorama}}, depthWrite:false, depthTest:false,
    vertexShader:rays+`
      void main(){ ray=direction(position.xy); gl_Position=vec4(position.xy,1.,1.); }`,
    fragmentShader:`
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
      if(tag==7.) p.xy+=.036*sin(time*2.+p.xy*.7+p.z);
      if(tag==6.) p.z+=.044*sin(time*31.+p.y*3.);
      gl_Position=projectionMatrix * modelViewMatrix * vec4(p,1.);
      ray=direction(vec2(0.))*gl_Position.w + (vec3(gl_Position.xy*vec2(.5,.28125)*-projectionMatrix[2].w,0.) * mat3(viewMatrix));
    }`;
  scene.add(new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms,side:T.DoubleSide, vertexShader:coastVert,
    fragmentShader:`
      varying vec3 ray,p;
      varying vec4 pigment;
      uniform float time,opening,skim;
      uniform vec2 size;
      uniform vec3 o0,ux,uy,dd;
      uniform sampler2D plate,seen,noise,mirrorMap;
      uniform vec4 lights[6];
      void main(){
        float tag=floor(pigment.a*255.+.5);
        vec3 r=normalize(ray), n=normalize(cross(dFdx(p),dFdy(p)));
        vec2 uv=gl_FragCoord.xy/size;
        vec2 wind=vec2(sin(time),cos(time));
        vec2 st=p.xy*mat2(.97,.253,-.253,.97);
        vec4 swell=texture2D(noise,(st*vec2(2.4,.74)+1.2*wind)/256.);
        float shade=dot(n,vec3(-.72,-.38,.58));
        vec3 c=pigment.rgb*(.82+.27*shade);
        if(tag==6.) c=vec3(1.,.72+.12*sin(37.*time+p.y),.24);
        if(tag==9.) c*=1.35;
        if(tag==8.) c=vec3(1.,.94,.83);
        if(tag>=1. && tag<=5.){
          float incidence=clamp(-r.z,0.,1.);
          float horizon=1.-smoothstep(0.,.32,incidence);
          vec3 pink=vec3(.51,.29,.43);
          vec2 ripple=(swell.rg-.5)*vec2(.023,.007);
          vec4 chop=texture2D(noise,(st*vec2(7.,4.)+wind.yx*2.+swell.rb*3.)/256.);
          if(tag==1.){
            vec3 deep=mix(vec3(.03,.31,.34),vec3(.245,.264,.38),horizon);
            c=mix(deep,pink,exp(-incidence*26.));
            c+=vec3(.025,.055,.05)*smoothstep(.20,.64,incidence);
            // Perspective compression near the horizon needs an angular footprint
            // once more than one wave falls within a pixel.
            vec2 q=vec2(dot(r.xy,vec2(.253,-.967)),incidence);
            vec4 fleck=textureLod(noise,(q*vec2(210.,680.)+vec2(1.7*wind.y,wind.x))/256.,0.);
            float a=smoothstep(.04,.31,incidence);
            vec4 h=mix(fleck,chop,a);
            float slope=h.r*.53+h.g*.47-.5;
            float band=abs(q.x+.026*(swell.b-.5))/(.017+.31*incidence);
            float glaze=exp(-band*band)*step(.3,-r.x);
            vec4 cap=texture2D(noise,(st*vec2(23.,10.)+swell.ba*4.+2.*wind)/256.);
            float sparkle=mix(h.b*.52+h.a*.48,cap.r*.65+chop.a*.35,a);
            float sun=smoothstep(.47,.81,sparkle)*glaze;
            c+=vec3(.10,.09,.09)*(slope+.34*(swell.g-.5));
            c+=vec3(1.38,.94,.46)*sun+vec3(.43,.21,.08)*glaze*(.45+slope);
            c+=vec3(.14,.08,.08)*exp(-band*.52)*step(.3,-r.x);
          }else if(tag==4.){
            c=mix(vec3(.51,.31,.40),vec3(.78,.54,.52),smoothstep(.0,.32,p.z))+.045*(swell.r-.5);
          }else if(tag==5.){
            c=pigment.rgb*(.84+.25*shade+.06*(swell.g-.5));
          }else{
            c=pigment.rgb+.047*(swell.r-.5);
          }
          if(tag>=4.){
            vec4 image=texture2D(mirrorMap,uv+ripple*.17);
            c=mix(c,image.rgb,image.a*.42);
          }
          if(tag<=3. && skim>0.){
            vec4 image=texture2D(mirrorMap,uv+(tag==2.?vec2(0.):ripple));
            c=mix(c,image.rgb,image.a*(tag==2.?.15:.76));
            // M27's practical returns run offshore along -Y, even as the lens
            // pans across them. Break each ribbon into shifting wave facets.
            vec2 facetUV=p.xy*vec2(1.7,7.)+wind.yx*1.1;
            vec3 facets=texture2D(noise,(facetUV+swell.rg*1.3)/256.).rgb;
            float drift=(facets.x-.5)*.51+(chop.a-.5)*.21;
            float glint=smoothstep(.22,.80,facets.g*.74+chop.r*.26);
            float wet=tag==2.?.055:1.;
            float shelf=1.-smoothstep(124.,129.,-p.y);
            vec3 light=vec3(0.);
            for(int i=0;i<6;i++){
              vec2 delta=lights[i].xy-p.xy;
              float fire=lights[i].w;
              float width=mix(.29,.82,fire);
              float side=(delta.x+drift*(1.+fire))/width;
              float ridge=exp(-side*side);
              float brightness=.92+.10*sin(29.*time+lights[i].x);
              float energy=exp(-length(delta)*1.12)+wet*shelf*ridge*smoothstep(-.4,.4,delta.y)*(.46+1.25*glint);
              light+=vec3(1.13,.425+.19*fire,.149+.105*fire)*energy*brightness;
            }
            // Tower neon and the right parasol lamps. Their centers were
            // measured by tracing the film highlights to the wading shelf.
            float neon=(p.x-4.34+drift*.85)/.43;
            float festoon=(p.x-10.24+drift)/.36;
            light+=wet*shelf*(vec3(.99,.035,.49)*exp(-neon*neon)*(.59+.73*glint)
                            +vec3(1.,.85,.61)*exp(-festoon*festoon)*(.39+.91*glint));
            c+=light*skim;
            if(tag==1.) c+=skim*shelf*vec3(.042,.083,.101)*(.62+swell.g);
          }else if(tag<=3.){
            vec4 image=texture2D(mirrorMap,uv+ripple);
            c=mix(c,image.rgb,image.a*.67);
          }
        }
        if(opening>0.){
          vec3 d=vec3(p.x,p.z,-p.y)-o0;
          vec2 b=vec2(dot(d,ux),dot(d,uy));
          vec2 t=vec2(b.x/1920.,1.-(b.y-1080.)/1608.);
          vec2 dep=texture2D(seen,vec2(t.x,1.-b.y/2688.)).rg;
          if(all(greaterThanEqual(t,vec2(0.))) && all(lessThanEqual(t,vec2(1.))) && (opening>.98 || dep.y<.5 || dot(d,dd)<=dep.x+.35)){
            vec3 painted=texture2D(plate,t).rgb;
            float margin=min(min(t.x,t.y),min(1.-t.x,1.-t.y));
            vec4 image=texture2D(mirrorMap,uv+(swell.rg-.5)*vec2(.009,.003));
            painted=mix(painted,image.rgb,image.a*(tag==1.||tag==3.?.65:.08));
            c=mix(c,painted,opening*smoothstep(0.,.035,margin));
          }
        }
        gl_FragColor=vec4(c,1.);
      }`
  })));
  // Cast from the actual umbrella canopies, tower and fire pit onto the
  // sand. Reuse those indices for a low-resolution water reflection.
  const casters = [], xyz=geometry.attributes.position.array, tags=geometry.attributes.ink.array;
  const ix=geometry.index.array;
  for(let i=0;i<ix.length;i+=3){
    const j=ix[i], y=xyz[3*j+1], z=xyz[3*j+2], tag=tags[4*j+3];
    if(y < -77 && y > -116 && Math.abs(xyz[3*j])<29 && z>.10 && (tag===0||tag>=6&&tag!==8)) casters.push(ix[i],ix[i+1],ix[i+2]);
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
      void main(){ tint=ink.rgb; vec3 p=vec3(position.xy,.1-position.z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader:`varying vec3 tint;void main(){gl_FragColor=vec4(tint,.56);}`
  }));
  reflections.add(reflected);
  const surf = makeSurf(T,scene,waves,spec.foam,time,noise);
  const actors = makeActors(E,scene,reflections,spec,shadeGeo);
  const quad = new T.Mesh(screen,new T.ShaderMaterial({
    uniforms:{picture:{value:target.texture},fade:{value:1},size},depthWrite:false,depthTest:false,transparent:true,
    vertexShader:`varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform float fade; uniform sampler2D picture; varying vec2 v;
      uniform vec2 size;
      vec3 bright(vec2 d){return max(vec3(0.),texture2D(picture,v+d/size).rgb-.69);}
      void main(){
        vec3 c=texture2D(picture,v).rgb;
        vec3 glow=bright(vec2(4.,2.))+bright(vec2(-4.,-2.))+bright(vec2(-2.,4.))+bright(vec2(2.,-4.));
        gl_FragColor=vec4(c+.111*glow,fade);
      }`
  }));
  quad.frustumCulled = false;
  const duration=move/fps, period=loop/fps, bg=new T.Color();
  let start=0, offset=0, direction=0;
  const ending = {
    duration, period, seconds:0, active:false, opacity:0, labels:actors.labels,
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
      direction=0; this.seconds=this.opacity=0; this.active=false;
      actors.reset();
    },
    begin(ms){
      actors.reset();
      this.active=true; this.fade=ms/1000; this.seconds=-this.fade;
      this.play(1);
    },
    tick(now){
      if(!direction) return;
      this.seconds=offset+direction*Math.max(0,now-start)/1000;
      const f=T.MathUtils.clamp(1+this.seconds/this.fade,0,1);
      this.opacity=f*f*f*(10+f*(-15+6*f));
      return direction<0 && f===0;
    },
    draw(){
      const {x,y}=endingSize();
      size.value.set(x,y); target.setSize(x,y);
      const t=Math.max(0,this.seconds), camera=pose(t);
      time.value=(t%period)*Math.PI*2;
      opening.value=1-T.MathUtils.smoothstep(t,2.4,6.6);
      skim.value=T.MathUtils.smoothstep(t,3.5,6)*(1-T.MathUtils.smoothstep(t,17.2,19.5));
      shade.visible=reflected.visible=t<17;
      surf(t*fps+1);
      actors.update(camera,t,this.active);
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
        if(failed) throw Error('Sunset shader failed during warm-up');
      } catch(error) {
        const resources=new Set([target,mirror,panorama,noise]);
        for(const root of [scene,reflections,quad]) root.traverse(obj=>{
          if(obj.geometry) resources.add(obj.geometry);
          if(obj.material) resources.add(obj.material);
        });
        for(const item of resources) item.dispose();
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

function makeSurf(T,scene,bytes,foam,time,noise){
  let offset=0;
  const material=new T.ShaderMaterial({
    uniforms:{time,noise:{value:noise}}, transparent:true, depthWrite:false, side:T.DoubleSide,
    vertexShader:`
      attribute float across;
      varying float v;
      varying vec2 world;
      void main(){
        v=across; world=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float time;
      uniform sampler2D noise;
      varying float v;
      varying vec2 world;
      void main(){
        vec2 shift=vec2(cos(time),sin(time));
        vec3 n=texture2D(noise,(world*vec2(6.,16.)+shift*1.8)/256.).rgb;
        float edge=abs(v-.5+.13*(n.r-.5));
        float aa=min(.14,fwidth(v)*.52);
        float coverage=1.-smoothstep(.096-aa,.398+aa,edge+(n.b-.5)*.11);
        // Loop samples: lavender backwash (225,200,223) through pearl
        // run-up (255,245,250). Leave the underlying sunset visible.
        vec3 tint=mix(vec3(.882,.784,.875),vec3(1.,.961,.980),smoothstep(.02,.84,n.g));
        gl_FragColor=vec4(tint,coverage*(.72+.24*n.b));
      }`
  });
  const strips=foam.map(({vertices,triangles,phase})=>{
    const len=vertices*3, keys=new Float32Array(bytes,offset,len*11);
    offset+=keys.byteLength;
    const index=new Uint16Array(bytes,offset,triangles*3);
    offset+=index.byteLength;
    const pos=new T.BufferAttribute(new Float32Array(len),3);
    const geo=new T.BufferGeometry();
    geo.setIndex(new T.BufferAttribute(index,1)); geo.setAttribute('position',pos);
    // M17 stores alternating water-side and sand-side vertices.
    const across=new Float32Array(vertices);
    for(let i=1;i<vertices;i+=2) across[i]=1;
    geo.setAttribute('across',new T.BufferAttribute(across,1));
    const strip=new T.Mesh(geo,material);
    strip.frustumCulled=false; strip.renderOrder=-1; scene.add(strip);
    return frame=>{
      const clock=frame<=960?(frame-807)*.04027683:153*.04027683+4*Math.PI*(frame-960)/330;
      const v=5*T.MathUtils.smoothstep(frame,574,664)*(1+Math.cos(clock+phase));
      const k=Math.min(9,Math.floor(v)), f=v-k;
      for(let i=0;i<len;i++) pos.array[i]=keys[k*len+i]*(1-f)+keys[(k+1)*len+i]*f;
      pos.needsUpdate=true;
    };
  });
  if(offset!==bytes.byteLength) throw Error('Bad surf keys');
  return frame=>strips.forEach(step=>step(frame));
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

function makeActors(E,scene,reflections,spec,shadeGeo){
  const {THREE:T,C,SR}=E;
  const labels=new Map(), slots=[], covered=labelCover(T,shadeGeo);
  const plane=new T.PlaneGeometry(1,1).translate(0,.5,0);
  const mark=new T.PlaneGeometry(1,1);
  const v=new T.Vector3(), pt=new T.Vector3();
  const toBlender=p=>pt.set(p.x,-p.z,p.y);
  const at=(x,y,z)=>toBlender(E.posAt(x,y,z,v));
  const clock={value:0};
  const contact=new T.ShaderMaterial({
    transparent:true, depthWrite:false, side:T.DoubleSide,
    vertexShader:`varying vec2 p; void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float alpha;varying vec2 p;void main(){float a=1.-smoothstep(.15,1.,length(p)); gl_FragColor=vec4(.155,.033,.122,.56*a*alpha);}`
  });
  const ripple=contact.clone();
  ripple.fragmentShader=`varying vec2 p;uniform float clock,alpha;void main(){
    float r=length(p)+.04*sin(p.x*11.+clock*4.);
    float a=1.-smoothstep(.03,.094,abs(r-.76-.10*sin(clock*3.)));
    gl_FragColor=vec4(.94,1.,.98,.75*a*alpha);
  }`;
  const ring=contact.clone();
  ring.fragmentShader=`uniform float alpha;varying vec2 p;void main(){gl_FragColor=vec4(1.,.65,.17,.92*alpha*(1.-smoothstep(.05,.12,abs(length(p)-.78))));}`;
  function slot(){
    const u={art:{value:null},rect:{value:new T.Vector4()},gold:{value:0},wet:{value:0},alpha:{value:1}};
    const mesh=reverse=>new T.Mesh(plane,new T.ShaderMaterial({
      uniforms:u, side:T.DoubleSide,transparent:true,
      vertexShader:`uniform vec4 rect;uniform float wet;varying vec2 v; varying float height;
        void main(){
          height=uv.y;v=rect.xy+uv*rect.zw;
          vec3 a=(modelMatrix*vec4(position-vec3(0.,wet,0.),1.)).xyz;
          ${reverse?'a.z=2.*modelMatrix[3].z-a.z;':''}
          gl_Position=projectionMatrix*viewMatrix*vec4(a,1.);
        }`,
      fragmentShader:`uniform sampler2D art;uniform float gold,alpha,wet;varying vec2 v;varying float height;
        void main(){
          vec4 c=texture2D(art,v);
          if(c.a<.08 || height<wet)discard;
          c.rgb=sRGBTransferOETF(c).rgb;
          c.rgb=mix(c.rgb,vec3(1.,.74,.14)*(.4+dot(c.rgb,vec3(.34))),gold);
          gl_FragColor=vec4(c.rgb,c.a*alpha${reverse?'*(1.-.67*height)':''});
        }`
    }));
    const decals=[contact,ripple,ring].map(base=>{
      const mat=base.clone();
      mat.uniforms={clock,alpha:u.alpha};
      return mat;
    });
    const body=mesh(false), mirror=mesh(true), shadow=new T.Mesh(mark,decals[0]);
    scene.add(body,shadow); reflections.add(mirror);
    return {body,mirror,shadow,u,decals,label:{xy:[0,0],head:[0,0],alpha:1}};
  }
  // Existing routes are sampled without consuming their waypoints. The page
  // resumes from exactly the same x,y, script and reserved spot at time zero.
  function walk(w,t){
    let x=w.x,y=w.y;
    if(w.pause<=0 && !w.atMark && Number.isFinite(w.tx+w.ty)){
      let d=t*78*(w.slow||1);
      const n=w.path?.length||0;
      for(let i=0;i<=n;i++){
        const a=i<n?w.path[i][0]:w.tx, b=i<n?w.path[i][1]:w.ty;
        const len=Math.hypot(a-x,b-y), f=len?Math.min(1,d/len):1;
        x+=(a-x)*f; y+=(b-y)*f;
        d-=len;
        if(d<=0) break;
      }
    }
    const h=w.wade ? .058 : Math.max(.024,Math.min(.16,w.fy||0));
    return at(x,y,h);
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
  // Remember only the visible stretch of each actual rally, at 60 Hz. A
  // second pass over that time samples the original throws in either direction.
  const throws=[];
  function propsAt(t,ball,disc){
    const i=Math.round(t*60);
    if(!throws[i]){
      const current={ball:ball?.pos,disc:disc?.pos};
      for(let j=throws.length;j<=i;j++) throws[j]=current;
      throws[i]=current;
    }
    return throws[i];
  }
  let count=0;
  function reset(){
    labels.clear(); throws.length=0;
    for(const s of slots){s.u.art.value=null; s.body.visible=s.mirror.visible=s.shadow.visible=false;}
  }
  function update(cam,t,active){
    count=0; labels.clear();
    clock.value=t;
    // (owner, 13 Dec 2026: "the emotes fade way too early when they get too close to the camera ... give me a slider ...
    // from 0, so no fade at all, to whatever you have it right now") the panel's Close-up fade, 0-100%, scales all three
    // fades below: 100% = as before; lower = later and smaller; 0 = none (they stay until they leave the frame)
    const nearK=T.MathUtils.clamp((E.crowd?.ctl?.endFade??100)/100,0,1), late=(1-nearK)*3;
    const beachAlpha=nearK>0 ? 1-T.MathUtils.smoothstep(t,5.25+late,6.5+late) : 1; // review nit: a short fade so no half-transparent ghosts linger over the sand
    const leaving=T.MathUtils.smoothstep(t,.8,2.4);
    const projection=cam.projectionMatrix.elements;
    const reflect=E.q.get('refl')!=='0' && (E.q.has('chrefl')?E.q.get('chrefl')!=='0':E.crowd.ctl.reflections!==false);
    function place(sp,p,scale=1,w=null,lift=0){
      const tex=sp?.material?.map;
      if(!tex || !sp.visible) return;
      const h=sp.scale.y*scale, width=sp.scale.x*scale;
      // The hybrid lens has a nonzero parallel width at the start. Use
      // actual clip w for a resolution-independent 1080p stage footprint.
      let fade=1;
      if(!w?.couple){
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
      const {body,mirror,shadow,u,decals,label}=slots[count]??=slot(); count++;
      const bottom=p.z;
      const wet=w?.wade||0;
      const angle=sp.material.rotation||0;
      u.art.value=tex; u.rect.value.set(tex.offset.x,tex.offset.y,tex.repeat.x,tex.repeat.y);
      u.gold.value=w?.gold?1:0; u.wet.value=wet; u.alpha.value=sp.material.opacity*fade;
      body.visible=true; body.position.copy(p); body.position.z+=lift;
      body.quaternion.copy(cam.quaternion); body.rotateZ(angle); body.scale.set(width,h,1);
      mirror.visible=reflect && bottom<.4;
      mirror.position.copy(body.position); mirror.position.z-=2*lift;
      mirror.scale.copy(body.scale); mirror.quaternion.copy(body.quaternion);
      shadow.visible=bottom<.4;
      shadow.position.copy(p); shadow.position.z+=w?.couple ? .013 : .017;
      const d=Math.max(.24,Math.abs(width));
      shadow.material=decals[wet ? 1 : w?.banded && !w.couple ? 2 : 0];
      shadow.scale.set(d*1.14,d*(wet ? .7 : .55),1);
      if(!w) return;
      const foot=v.copy(p).project(cam);
      if(Math.abs(foot.x)>1.1 || Math.abs(foot.y)>1.24 || Math.abs(foot.z)>1) return;
      const {xy,head}=label;
      xy[0]=960+960*foot.x; xy[1]=540-540*foot.y;
      label.alpha=fade;
      label.covered=w.named && !w.couple && covered(cam,body,h*(1-2*wet));
      const top=v.set(0,h*(1-wet),0).applyQuaternion(cam.quaternion).add(body.position).project(cam);
      head[0]=960+960*top.x; head[1]=530-540*top.y;
      labels.set(w,label);
      if(w.couple){
        const a=w.couple.at??=[0,0,0];
        a[0]=xy[0]; a[1]=xy[1]; a[2]=(xy[1]-head[1]-10)/Math.max(1,w.hPx)/C.cam.z;
      }
    }
    for(const w of C.walkers.values()){
      if(!w.sprite || !(w.beach||w.couple)) continue;
      if(w.couple){
        const {i,f}=w.couple;
        const [x,y,z,k]=tracks[i](f);
        place(w.sprite,pt.set(x,y,z+.003),k,w,f<1?.017*Math.abs(Math.sin(t*6+i)):0);
      }else if(beachAlpha>0){
        const bob=w.feet?v.copy(w.sprite.position).sub(w.feet).dot(SR.up):0;
        // The beach pose already lowers waders. Remove its immersion
        // offset once here before the depth-tested waterline clips them.
        place(w.sprite,walk(w,t),1,w,bob+(w.wade||0)*w.sprite.scale.y);
      }
    }
    if(beachAlpha>0){
      const {ball,disc,boxArt,lifeguard}=E.props;
      const entries=E.endingEntries();
      const ballSprite=entries?.get(ball?.img)?.sp, frisbee=entries?.get(disc?.img)?.sp;
      const cached=active ? propsAt(t,ball,disc) : {};
      if(cached.ball && ballSprite){
        const {x,y,h}=cached.ball;
        place(ballSprite,at(x,y,.026),1,null,Math.max(0,h*SR.k-ballSprite.scale.y*.5));
      }
      if(cached.disc && frisbee){
        const {x,y,gy}=cached.disc;
        place(frisbee,at(x,gy,.026),1,null,Math.max(0,(gy-y)*SR.k-frisbee.scale.y*.5));
      }
      if(boxArt?.el.sp) place(boxArt.el.sp,toBlender(boxArt.el.sp.position));
      if(lifeguard && entries){
        for(let i=0;i<2;i++){
          const el=i?lifeguard.bi:lifeguard.em;
          const sp=entries.get(el)?.sp;
          if(sp) {
            // The camera-facing plane needs clearance under the cabin eaves.
            const lens=el===lifeguard.bi;
            place(sp,pt.set(4.42,-92.10-(lens ? .06 : 0),1.81+(lens ? .53*lifeguard.h*SR.k : 0)));
          }
        }
      }
    }
    // Warm both sprite passes even when the beach is initially empty.
    if(!active){
      const s=slots[count++]??=slot();
      s.body.visible=s.mirror.visible=s.shadow.visible=true;
      s.body.frustumCulled=s.mirror.frustumCulled=s.shadow.frustumCulled=false;
      for(let i=1;i<=2;i++){
        const temp=slots[count++]??=slot();
        temp.body.visible=temp.mirror.visible=false;
        temp.shadow.frustumCulled=false; temp.shadow.material=temp.decals[i];
      }
    }
    for(let i=count;i<slots.length;i++){
      const s=slots[i]; s.body.visible=s.mirror.visible=s.shadow.visible=false; s.u.art.value=null;
    }
  }
  return {update,reset,labels};
}
