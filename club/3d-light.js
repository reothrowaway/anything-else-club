// The new lighting (owner's picks of 25 Dec 2026): what its three parts share. `?lighting=old` gives the earlier look.
export const LIT = new URLSearchParams(location.search).get('lighting') !== 'old';

// The park and the beach are one picture on the models (3d-test.js, loadBeachWorld), and Sunset opens on that same picture
// (3d-ending.js). Both light it with this one function, so there is no jump between them.
//   litShore(color, stage pixel) : color as displayed (not linear), x 0-1920, y 1080-2687
export const shoreUniforms = LIT ? {
  shoreField: { value: null }, shoreSun: { value: 0 }, shoreFrame: { value: 0 },
} : {};
export const shoreLight = !LIT ? 'vec3 litShore(vec3 c, vec2 st) { return c; }' : `
  uniform sampler2D shoreField;
  uniform float shoreSun, shoreFrame;
  vec3 litShore(vec3 c, vec2 st) {
    if (shoreSun <= 0.) return c;
    vec2 p = floor(st*.5) + .5;
    vec4 m = texture2D(shoreField, (p-vec2(0.,540.))/vec2(960.,852.));
    float code = floor(m.g*255.+.5);
    float surface = code >= 7. ? 0. : code;
    float x = p.x, y = p.y, sun = shoreSun * smoothstep(540.,579.,y);
    float coast = smoothstep(750.,900.,y + x*.052);
    float glint = max(c.r,max(c.g,c.b));
    vec3 outC = c, restore = vec3(0.);
    if (surface == 5.) return c;
    if (surface == 1.) {
      // Preserve the bright cores and broken reflections in the sunset road.
      float gold = smoothstep(.42,.93,c.r) * smoothstep(-.06,.22,c.r-c.g+.06);
      outC = c*vec3(.60,.54,.56) + gold*vec3(.91,.34,-.34);
      outC += smoothstep(.78,.97,c.g)*vec3(.27,.29,.035) + m.a*vec3(.42,.14,.0);
      outC = mix(outC,c*vec3(1.,.88,.75),smoothstep(.77,.96,c.b));
      // Keep the white paint distinct from the warm, broken streak between stripes.
      vec3 warm = c*vec3(.76,.67,.68) + m.a*vec3(.12,.065,.028);
      vec3 paint = c*vec3(1.,.99,.955);
      outC = mix(outC, mix(warm,paint,smoothstep(.57,.90,c.b)), m.b);
    } else if (surface >= 4.) {
      if (y < 900.) {
        outC = c*vec3(1.,.79,.70) + m.b*vec3(.52,.25,.018)*smoothstep(.06,.32,glint);
      } else {
        outC = c*vec3(1.09,.86,1.04) + vec3(.045,.0,.035);
        if (surface == 6.) outC += vec3(-.14,.42,.42)*m.b;
      }
    } else if (y < 900.) {
      float ray = .5+.5*sin(.122*y-.041*x+.75*sin(.046*y+.027*x));
      float low = .60*ray + .40*(1.-smoothstep(86.,815.,x));
      if (surface == 2.) {
        float stripe = step(.5,m.b);
        float plateRed = m.b - stripe*(128./255.);
        restore = max(0.,mix(.414,.466,stripe)-plateRed)*vec3(1.,.71,.32);
        outC = vec3(.245,.213,.165) + vec3(.097,.066,.013)*stripe +
          vec3(.58,.30,.015)*low*low + max(c.g-.48,0.)*.6;
      } else {
        restore = m.b*vec3(.17,.115,.07);
        vec3 paving = c + restore;
        outC = paving*vec3(.91,.69,.78) + vec3(.34,.21,.0)*low;
      }
      outC += vec3(.28,.115,.0)*m.a;
      outC = mix(outC,outC*vec3(.27,.30,.47)+vec3(.078,.049,.10),m.r);
    }
    if (coast > 0. && surface < 4.) {
      float side = smoothstep(25.,995.,x+.77*(y-1000.));
      float ray = .5+.5*sin(.091*y-.027*x+.8*sin(.043*y+.031*x));
      float light = .12+.72*side+.16*ray;
      vec3 dry = c;
      if (code > 7.) {
        restore = (m.g-m.b)*vec3(1.,.7,.2);
        dry = vec3(m.g,.49+.70*(m.g-.755),.436+.50*(m.g-.755)) + max(c.r-m.b,0.)*vec3(.9,.68,.39);
      }
      vec3 sand = dry*vec3(1.19,1.02,1.10) + vec3(-.263,-.247,-.057) + vec3(.40,.28,.20)*light;
      sand += vec3(.22,.087,.07)*smoothstep(.83,.99,dry.r);
      if (y + x*.094 > 1185.) {
        vec2 line = texture2D(shoreField, vec2(x/960.,(804.5+shoreFrame)/852.)).rg*255.+1100.;
        float d = y-line.x;
        float wet = y-line.y;
        float edge = 1.-smoothstep(0.,19.,abs(wet));
        float wash = 1.-smoothstep(0.,22.,abs(d));
        float foam = 1.-smoothstep(.6,3.,abs(d-.8));
        float streak = smoothstep(.40,.91,glint);
        vec3 water = c;
        if (code == 7.) water += max(0.,.61-m.b)*vec3(1.,.34,.16);
        vec3 sea = water*vec3(.77,.74,.96);
        sea += vec3(.43,.025,.17)*smoothstep(.30,.66,water.r)*smoothstep(.08,.27,water.b-water.g);
        sea += streak*vec3(.39,.28,.14);
        sea += vec3(-.05,.20,.16)*smoothstep(.03,.24,water.g-water.r)*wash;
        float reflection = smoothstep(.02,.24,water.g-water.r);
        sea += vec3(.0,.11,.08)*reflection*smoothstep(.15,.43,water.g);
        sea += vec3(.18,.0,.09)*smoothstep(.09,.24,water.r)*smoothstep(.04,.18,water.b-water.g);
        sand = mix(sand,sea,smoothstep(-3.,4.,wet));
        sand += vec3(-.19,.25,.19)*edge + vec3(-.12,.38,.24)*wash;
        sand = mix(sand,vec3(.13,.96,.89) + c*vec3(.71,.34,.32),foam);
      }
      sand = mix(sand,sand*vec3(.38,.34,.61)+vec3(.05,.024,.105),m.r);
      sand += vec3(.32,.23,.008)*m.a;
      outC = mix(outC,sand,coast);
    }
    // The plate itself already crossfades. Remove its old directional shade from
    // the sunset fraction of the incoming color too, or it shows through halfway.
    return mix(c+restore*sun,clamp(outC,0.,1.),sun);
  }
`;
