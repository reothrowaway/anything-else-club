// LT3C. Light in the ending's Z-up space. The cove slopes down to the
// water. Stretch the silhouettes down that bank so they read at grazing
// angles. Project from the ridge onto a common datum so a hollow in
// the dunes can't fold a trunk shadow back on itself.
const projection = `
  vec2 onBank(vec2 p){
    return (p+vec2(99.,125.))/vec2(80.,32.);
  }`;

// One static mask, made before the first frame from the coast's own triangles.
export function bankShadows(T,renderer,camera,geometry,indices){
  const target=new T.WebGLRenderTarget(2560,1024,{
    format:T.RedFormat,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',geometry.attributes.position);
  geo.setIndex(indices);
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,depthTest:false,depthWrite:false,
    vertexShader:projection+`
      void main(){
        float ridge=clamp(1.35+.036*(-position.x-53.),1.35,2.25);
        float height=max(0.,position.z-ridge);
        // The bank turns at the headland. Foreshorten the projection
        // across the ridge as the beach opens out under the nearer trees.
        float bank=mix(.82,1.66,smoothstep(-74.,-60.,position.x));
        vec2 foot=position.xy+height*vec2(5.56,-bank);
        gl_Position=vec4(onBank(foot)*2.-1.,0.,1.);
      }`,
    fragmentShader:'void main(){ gl_FragColor=vec4(1.); }'
  });
  const mesh=new T.Mesh(geo,material);
  mesh.frustumCulled=false;
  const prev=renderer.getRenderTarget(), color=renderer.getClearColor(new T.Color()), alpha=renderer.getClearAlpha();
  try {
    renderer.setRenderTarget(target);
    renderer.setClearColor(0,0);
    renderer.clear();
    renderer.render(mesh,camera);
  } finally {
    renderer.setRenderTarget(prev);
    renderer.setClearColor(color,alpha);
    geo.dispose();
    material.dispose();
  }
  return target;
}

// Read the original clouds and disk from the panorama. Angular coordinates
// keep even the hairline cores of the shafts pinned to the same sun.
export const sunSky=`
  uniform float sunburst;
  vec3 honeySky(vec3 art,vec2 d,float angle,float v){
    float h=max(0.,v-.06667), rad=length(d);
    float phase=31.*angle+.65*sin(13.*angle)+.53*cos(7.*angle)+.34;
    float lobe=.5+.5*cos(phase);
    float rays=(.59*pow(lobe,1.5)+.41*pow(lobe,16.))*smoothstep(-.004,.012,d.y)
      *exp(-5.*rad)*(1.-smoothstep(.145,.434,rad))*(.79+.21*cos(9.*angle));
    float glow=exp(-6.3*rad), low=exp(-16.*h);
    vec3 sky=mix(vec3(.19,.012,.104),vec3(.91,.34,.060),exp(-15.*h));
    sky+=vec3(.28,.018,-.028)*exp(-48.*h*h);
    sky+=vec3(.86,.38,.012)*glow+vec3(.35,.093,.005)*low*exp(-2.*abs(d.x));
    sky+=vec3(1.06,.62,.058)*rays+vec3(.13,.229,.34)*exp(-230.*rad*rad);
    float clouds=smoothstep(.453,.466,art.b)*(1.-smoothstep(.69,.75,art.g))*(1.-smoothstep(.135,.19,v));
    vec3 cloud=mix(vec3(.31,.10,.215),vec3(.87,.30,.109),smoothstep(.62,.95,art.r));
    sky=mix(sky,cloud+vec3(.4,.26,.055)*glow,clouds);
    sky=mix(sky,vec3(1.,.94,.69),smoothstep(.58,.74,art.b));
    return sky+vec3(.65,.50,.31)*exp(-550.*abs(v-.06667));
  }`;

export const sunCoast=projection+`
  uniform sampler2D silhouettes;
  uniform float sunburst;
  const vec2 westSun=vec2(-.967,-.253);
  vec3 honeySea(float incidence,float slope,float band,float glaze,float sun,vec4 h,vec4 swell){
    float haze=exp(-incidence*23.);
    vec3 sea=mix(vec3(.008,.155,.184),vec3(.095,.064,.126),exp(-incidence*8.));
    sea+=vec3(.23,.067,.037)*haze+vec3(.38,.185,.054)*exp(-350.*incidence);
    sea+=vec3(.064,.112,.123)*(slope+.40*(swell.g-.5));
    float light=exp(-.84*band)*smoothstep(.15,.55,-normalize(ray).x);
    float gold=smoothstep(.37,.79,h.a*.54+h.b*.46);
    sea+=vec3(.51,.198,.015)*light*(.46+gold+.8*slope);
    sea+=vec3(.73,.38,.034)*glaze*(.44+1.*slope+.55*gold);
    sea+=vec3(2.16,1.06,.43)*sun+vec3(.51,.32,.11)*haze*light;
    return sea;
  }
  vec3 honeySand(vec3 c,vec3 r,vec3 n,vec4 swell,vec4 chop,float wet){
    vec2 uv=onBank(p.xy);
    float shade=texture2D(silhouettes,uv,.32).r*smoothstep(0.,.08,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
    float toward=max(dot(normalize(r.xy),westSun),0.);
    vec2 bank=vec2(dot(p.xy,westSun),dot(p.xy,vec2(-.253,.967)));
    vec3 grain=texture2D(noise,bank*vec2(88.,25.)/256.).rgb;
    float grit=.28*swell.r+.28*chop.b+.44*grain.r;
    vec3 sand=vec3(.99,.46,.142)*(.71+.36*c.r+.09*dot(n.xy,westSun));
    sand+=vec3(.13,.135,.046)*(grit-.5);
    float film=1.-smoothstep(.095,.49,p.z+.05*(grit-.5));
    film=max(film,wet*.21);
    float path=pow(toward,6.);
    float ridge=texture2D(noise,vec2(bank.y*7.+.7*chop.b,19.5+2.35*bank.x)/256.).r;
    float shine=film*film*path*smoothstep(.35,.89,ridge+.68*(grain.b-.5))*(.44+grit);
    sand=mix(sand,vec3(.44,.114,.072)+vec3(.19,.14,.08)*grit,film);
    sand+=vec3(1.18,.825,.146)*shine;
    sand+=vec3(.31,.17,.046)*exp(-12.*abs(p.z-.12))*path;
    sand*=mix(vec3(1.),vec3(.46,.24,.5),shade*.92*(1.-smoothstep(.02,.6,film)));
    return sand;
  }
  vec3 honeyProps(vec3 c,vec3 n,vec3 r){
    float key=dot(n,normalize(vec3(westSun,.24)));
    float rim=(1.-smoothstep(0.,.48,abs(dot(n,r))))*smoothstep(.05,.46,key);
    float bounce=smoothstep(.0,.54,key);
    vec3 dark=c*vec3(.65,.56,.34);
    dark+=vec3(.32,.147,.009)*bounce;
    dark+=vec3(.45,.22,.036)*rim;
    return dark;
  }`;

