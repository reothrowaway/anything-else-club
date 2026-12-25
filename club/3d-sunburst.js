// LT5. Fixed projection down the bank from its seaward end. Height matters
// here: stretching a top-down shadow across the hollows folded the trunks
// back on themselves. These coordinates depend only on the sand position.
const projection = `
  vec2 onBank(vec3 p){
    vec2 bank=vec2(p.y+120.,1.7-p.z)*1536./max(-27.-p.x,.1);
    return (bank+vec2(-160.,48.))/vec2(1024.,512.);
  }`;

// Bake a union of tapered trunks and split, arching leaves once. The roots
// below are the trunk bases from coast.bin in meters. Crown centers and
// sizes are in bank texels, spaced to leave sunlit sand between the fans.
export function bankShadows(T){
  const canvas=document.createElement('canvas');
  canvas.width=1024; canvas.height=512;
  const g=canvas.getContext('2d');
  g.translate(-160,48);
  function palm(x,y,z,u,v,radius,tilt,foot=0){
    const scale=1536/(-27-x);
    let a=(y+120)*scale, b=(1.7-z)*scale;
    // foot: how far the shadow starts behind the root, so no sliver of lit sand parts it from the trunk
    { const l=foot*radius/Math.hypot(u-a,v-b), p=(u-a)*l, q=(v-b)*l; a-=p; b-=q; }
    const dx=u-a, dy=v-b, inv=1/Math.hypot(dx,dy);
    // Round the foot into the sand where it meets the trunk.
    g.beginPath(); g.arc(a,b,radius*.09,0,Math.PI*2); g.fill();
    g.beginPath();
    for(const side of [1,-1]){
      for(let i=0;i<=12;i++){
        const t=side>0 ? i/12 : 1-i/12;
        const across=radius*(.32*t*(1-t)+side*(.086-.036*t));
        g.lineTo(a+t*dx-dy*inv*across,b+t*dy+dx*inv*across);
      }
    }
    g.closePath(); g.fill();
    g.save();
    g.translate(u,v); g.rotate(tilt); g.scale(radius,radius*.72);
    // A fan of drooping fronds on each side of the crown. Each rib
    // bows out to its tip, with fine splits on the trailing edge.
    function leaf(cx,cy,tx,ty,w){
      g.beginPath();
      g.moveTo(0,0);
      for(const side of [1,-1]){
        for(let j=0;j<=25;j++){
          const t=side>0 ? j/25 : 1-j/25;
          const cut=side<0 && j>4 && j%4===0 ? .27 : 1;
          const width=w*Math.sin(Math.PI*t)*side*cut;
          g.lineTo(2*t*(1-t)*cx+t*t*tx-ty*width,2*t*(1-t)*cy+t*t*ty+tx*width);
        }
      }
      g.closePath(); g.fill();
    }
    for(const side of [1,-1]){
      g.save();
      g.scale(side,side>0 ? 1 : .86);
      leaf(.51,.21,1.04,-.40,.096);
      leaf(.56,.64,.98,.17,.11);
      leaf(.36,.79,.69,.66,.127);
      leaf(.18,.61,.24,.93,.103);
      leaf(.37,-.08,.54,-.74,.092);
      g.restore();
    }
    g.restore();
  }
  palm(-107,-107,2.65,465,61,44,-.67);
  palm(-89,-104,2.16,642,121,65,-.50);
  palm(-77,-105,2.34,814,272,112,-.37);
  palm(-59.72,-105.32,1.69,856,161,80,-.48,.3);
  palm(-53.02,-106.51,1.41,880,81,53,-.42,.3);
  const rgba=g.getImageData(0,0,1024,512).data, mask=new Uint8Array(1024*512);
  for(let i=0;i<mask.length;i++) mask[i]=rgba[4*i+3];
  const texture=new T.DataTexture(mask,1024,512,T.RedFormat);
  texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipMapLinearFilter;
  texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}

// Read the original clouds and disk from the panorama. Angular coordinates
// keep even the hairline cores of the shafts pinned to the same sun.
export const sunSky=`
  uniform float sunburst;
  vec3 honeySky(vec3 art,vec2 d,float angle,float v){
    float h=max(0.,v-.06667), rad=length(d);
    // The old Sunset's fan in the new colors (owner, 25 Dec 2026: "i like the rays of the original, just a lil more subtle", draft LT7 3):
    // wide, soft and uneven, no bright cores. Close to the disk they melt into one glow, so nothing touches its edge.
    float phase=31.*angle+.65*sin(13.*angle);
    float lobe=pow(.5+.5*cos(phase),1.12+.16*sin(5.*angle+1.));
    float rays=mix(.47,lobe,smoothstep(.028,.092,rad))*smoothstep(-.004,.03,d.y)
      *exp(-4.2*rad)*(1.-smoothstep(.12,.45,rad))*(.80+.20*cos(9.*angle));
    float glow=exp(-6.3*rad), low=exp(-16.*h);
    vec3 sky=mix(vec3(.19,.012,.104),vec3(.91,.34,.060),exp(-15.*h));
    sky+=vec3(.28,.018,-.028)*exp(-48.*h*h);
    sky+=vec3(.68,.275,-.022)*glow+vec3(.35,.093,.005)*low*exp(-2.*abs(d.x));
    sky+=vec3(.61,.232,.004)*rays+vec3(.13,.215,.10)*exp(-230.*rad*rad);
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
    vec2 uv=onBank(p);
    float shade=texture2D(silhouettes,uv).r;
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
    sand*=mix(vec3(1.),vec3(.46,.24,.5),shade*.92*(1.-.52*smoothstep(.22,.96,film)));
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

