// LT3A. House levels, six heads and the floor all read the same cue.
// The two colors are linear light, before the room's bloom and contrast.
import * as THREE from 'three';

const pin = Number(new URLSearchParams(location.search).get('downlook'));
const hold = [1, 2, 3].includes(pin) ? pin - 1 : -1;
const down = { value: 0 }, left = { value: new THREE.Vector3() }, right = { value: new THREE.Vector3() };
const levels = { value: new THREE.Vector4() };
const ball = { value: new THREE.Vector3() }, splitWeight = { value: 0 };
export const house = { ltSplit: splitWeight, ltBall: ball, ltDown: down, ltLeft: left, ltRight: right, ltLevels: levels };
export const declarations = `
  uniform float ltSplit;
  uniform vec3 ltBall;
  uniform float ltDown;
  uniform vec3 ltLeft, ltRight;
  uniform vec4 ltLevels; // neon, strings, windows, violet fill
  vec3 bounceHue(float x) { return mix(ltLeft, ltRight, smoothstep(-9., 3., x)); }
`;
const ice = [.035, .96, 1.65], surf = [.005, .125, 1.07], deep = [.003, .023, .34];
const honey = [1.65, .71, .065], orange = [1.54, .225, .008], red = [.94, .035, .006];
const pink = [1.62, .006, .68], lime = [.45, 1.52, .026], grape = [.195, .008, .38];
const white = [.55, .81, 1.24];
const looks = [
  { a: ice, b: [.02,.64,1.58], colors: [deep, surf, ice, [.03,1.6,1.35], surf, deep],
    marks: [722,776, 792,721, 866,651, 401,672, 476,750, 595,815], lamps: .90, dots: .80 },
  { a: orange, b: honey, colors: [honey, honey, orange, red, orange, honey],
    marks: [485,743, 580,736, 720,686, 540,629, 672,695, 829,715], lamps: .72, dots: 1 },
  { a: pink, b: lime, colors: [pink, [1.01,.003,.48], grape, lime, grape, pink],
    marks: [688,747, 765,692, 838,642, 727,691, 828,735, 905,741], lamps: .82, dots: .85 }
];
const calm = [pink, white, [.53,.28,.84], ice, white, pink];
const weights = new Float32Array(3);
export const cue = { dots: 0, time: 0, spread: 1, a: [0,0,0], b: [0,0,0] };
const ease = t => t*t*(3-2*t);
const mix = (a,b,t) => a+(b-a)*t;
let fade = 0, rig = 1;
export function crossfade(dt, enabled, duel, tiles, shafts) {
  fade = Math.max(0, Math.min(1, fade + dt * (duel ? -1/.3 : enabled ? 1 : -1)));
  const d = down.value = ease(fade);
  rig = Math.max(0, Math.min(1, rig + dt * (duel ? -1/.3 : 1)));
  // performance.now() starts at a different instant on each page. Use the
  // UTC epoch for both the 135 s cycle and the slow movement within it.
  const sec = Date.now() / 1000;
  const phase = sec % 135 / 45, index = hold < 0 ? Math.floor(phase) : hold;
  const go = hold < 0 ? Math.max(0, (phase-index)*9-8) : 0, f = ease(go);
  // The lamps dip softly and come back up in the next colors: blue, amber, pink and lime mixed at full light turn gray.
  const c = ease(Math.max(0, Math.min(1, go*5-2))), dip = 1-.72*ease(1-Math.abs(2*go-1));
  const a = looks[index], b = looks[(index+1)%3];
  weights.fill(0);
  weights[index] = 1-c;
  weights[(index+1)%3] = c;
  const blue = weights[0], amber = weights[1], split = weights[2];
  splitWeight.value = d*split;
  levels.value.set(.02*(1-blue), .02*amber+.01*split, .03+.01*blue, .07+.01*(blue-amber));
  cue.time = sec % 3600;
  cue.dots = d*mix(a.dots,b.dots,f);
  cue.spread = 1-.46*d*blue;
  const angle = cue.time*Math.PI/90;
  ball.value.set(Math.sin(angle),Math.cos(angle),cue.dots);
  for (let j=0; j<3; j++) {
    cue.a[j] = mix(a.a[j],b.a[j],c);
    cue.b[j] = mix(a.b[j],b.b[j],c);
  }
  for (let i=0; i<shafts.length; i++) {
    const s = shafts[i], side = i < 3 ? cue.a : cue.b;
    const sway = Math.sin(sec*.38 + i*.43), tilt = Math.cos(sec*.29+i*.37);
    s.x = mix(looks[0].marks[i*2], mix(a.marks[i*2], b.marks[i*2], f), d) + (18+14*d)*sway;
    s.y = mix(looks[0].marks[i*2+1], mix(a.marks[i*2+1], b.marks[i*2+1], f), d) + 10*tilt;
    s.k = mix(.36*ease(rig), mix(a.lamps,b.lamps,f)*dip, d);
    for (let j=0; j<3; j++) {
      const cold = i%3 === 1 ? ice[j] : i%3 === 0 ? .7*ice[j]+.3*surf[j] : surf[j];
      s.color[j] = mix(calm[i][j], side[j]*(1-blue) + cold*blue, d);
    }
  }
  for (let j=0; j<3; j++) { cue.a[j] *= dip; cue.b[j] *= dip; }
  left.value.fromArray(cue.a);
  right.value.fromArray(cue.b);
  if (!d) return d;
  for (let i=0; i<48; i++) {
    const row = i>>3, col = i&7;
    for (let k=0; k<3; k++) {
      if (!weights[k]) continue;
      const palette = looks[k].colors;
      const p = k === 0 ? col*.79+row*.88-sec*.55 :
        k === 1 ? Math.max(Math.abs(col-3.5)*.8,Math.abs(row-2.5))*1.28-.54*Math.sin(sec*.73) :
        col-sec*.32;
      const u = Math.floor(p), n = (u%6+6)%6;
      const t = ease(k === 2 ? Math.max(0, Math.min(1, (p-u)*2-.5)) : p-u);
      const gain = weights[k]*dip*(k ? .95 : 1);
      for (let j=0; j<3; j++) tiles[i*3+j] += gain*mix(palette[n][j],palette[(n+1)%6][j],t);
    }
  }
  return d;
}

// Tag the baked surfaces before batching. One byte per vertex keeps fixtures
// sharing the same atlas in a single draw. The window and wet shaders add
// their fireworks after this lighting, never through the house dimmer.
function group(name) {
  if (/^(Ocean Drive (hotel|infill|palm)|Hotel|Side street|Paint\.|Bay\.|Sky|Pavement|Street lamp|Lantern[ .]0[1-5]\b)/.test(name)) return 1;
  if (/^Sign\./.test(name)) return 2;
  if (/^(Ocean window|Window\.\d)/.test(name)) return 3;
  if (/^(Lantern\.|Deco beacon|Palm pier)/.test(name)) return 4;
  if (/^(Bar\.|Canopy|Bar canopy|Bar stool|Entrance\.\d+\.Shell)/.test(name)) return 5;
  if (/^(Parapet|Entrance\.|Door|Facade|West |Ocean Drive shell|Steel arch|Screen|Window |Jukebox|Deck\.)/.test(name)) return 6;
  if (/^(Bandstand|DJ |Island|Corner settee|East lounge|Bar entrance|Lounge|HighTable)/.test(name)) return 7;
  if (name === 'Brass outer divider') return 8;
  if (/^(Radial brass divider|Deco ray|Cut brass whisker|Inset cat gold eye)/.test(name)) return 9;
  if (/^(Black cat profile|Cat eyelid|Cat pupil|Inside cat ear|Inside pointed ear|Fleece silhouette|Fold under fleece|Folded ear|Sheep )/.test(name)) return 10;
  return 0;
}
export const surface = declarations + `
  vec3 roomLight(vec3 c, vec3 w, float part) {
    if (part == 1.) return c * vec3(.71,.61,.69) * (1.-.35*ltDown);
    if (part == 2.) return c * (1.-.84*ltDown);
    float peak = max(c.r,max(c.g,c.b));
    float l = min(1.,dot(c,vec3(.32,.44,.24)));
    float hot = smoothstep(.18,.72,peak);
    vec3 up = c * mix(vec3(.42,.27,.54),vec3(1.05,.82,1.),hot);
    if (part == 7.) up *= vec3(1.41,.84,1.14);
    if (part == 7. || part == 5.) {
      float apron = 1.-smoothstep(.1,1.5,abs(w.y-.72));
      up += vec3(.24,.003,.095)*apron*smoothstep(.04,.44,peak);
    }
    if (part == 6.) up += vec3(.10,.001,.038) * hot;
    // The inlay shares the room atlas. Catch the house lights on the lip,
    // leaving the rays subdued and the cat darker than the fleece.
    vec3 plain = up;
    float brass = part == 8. ? 1. : part == 9. ? .14 : 0.;
    if (brass > 0.) up += brass * vec3(1.42,.61,.15);
    else if (part == 10.) up += c * vec3(1.45,.94,.75) + vec3(.015,.004,.012);
    // With the house lights up (nearly always) nothing below shows.
    if (ltDown <= 0.) return up;
    vec3 hue = bounceHue(w.x);
    vec2 dist = (w.xz-vec2(-7.9,6.9))*vec2(.065,.092);
    float reach = 1./(1.+dot(dist,dist)+.045*w.y*w.y);
    float lamp = part == 3. ? ltLevels.z : part == 4. ? ltLevels.y :
                 part == 5. ? 0. : part == 6. ? ltLevels.x : ltLevels.w;
    // Keep unlit glass and furniture visible by light from below. Limit
    // baked highlights so an extinguished globe cannot feed bloom.
    vec3 body = min(c,vec3(.48));
    vec3 dark = body*(vec3(.052,.031,.067)+hue*(.049+.16*reach)) + min(plain,vec3(1.))*lamp;
    dark += hue * (.001+.018*reach) * (.18+1.4*l);
    if (part == 5.) dark *= .62;
    if (part == 6.) dark *= vec3(.90,.86,.78);
    if (brass > 0.) dark += brass * (.035 + .19*hue);
    else if (part == 10.) dark += c * (.22+.38*hue) + .008*hue;
    // Small flecks across the arches, palms and booths. Rotate the pattern
    // around the ball in meters so the islands stay put through a camera move.
    if (ltBall.z > 0.) {
      vec3 p = w-vec3(-2.26,3.92,2.2);
      vec2 uv = vec2(dot(p.xz,ltBall.xy),p.y+.36*dot(p.xz,vec2(-ltBall.y,ltBall.x)));
      vec2 cell = floor(uv*.78);
      float seed = fract(52.982 * fract(dot(cell,vec2(.06711,.00584))));
      vec2 loc = fract(uv*.78)-.22-.56*vec2(seed,fract(7.7*seed));
      float spark = 1.-smoothstep(.028,.089,abs(loc.x)+abs(loc.y));
      dark += (seed < .5 ? ltLeft : ltRight)*spark*ltBall.z*(.14+.7*reach);
    }
    return mix(up,dark,ltDown);
  }
`;

export function lightRoom(meshes) {
  const seen = new Set();
  for (const mesh of meshes) {
    const mat = mesh.material, key = mat.customProgramCacheKey();
    if (key.includes('wet3-') || key.includes('club-dance-tile-')) continue;
    const tag = group(mesh.userData.name || '') || group(mesh.parent?.userData.name || '');
    let geo = mesh.geometry;
    if (geo.attributes.ltGroup && geo.attributes.ltGroup.getX(0) !== tag) geo = mesh.geometry = geo.clone();
    if (!geo.attributes.ltGroup || geo.attributes.ltGroup.getX(0) !== tag)
      geo.setAttribute('ltGroup', new THREE.BufferAttribute(new Uint8Array(geo.attributes.position.count).fill(tag), 1));
    if (seen.has(mat)) continue;
    seen.add(mat);
    const previous = mat.onBeforeCompile;
    mat.customProgramCacheKey = () => 'crossfade-' + key;
    mat.onBeforeCompile = function(shader, renderer) {
      previous.call(this, shader, renderer);
      Object.assign(shader.uniforms, house);
      shader.vertexShader = 'attribute float ltGroup; varying vec4 ltPlace;\n' + shader.vertexShader.replace(
        '#include <project_vertex>', '#include <project_vertex>\n ltPlace = vec4((modelMatrix * vec4(transformed,1.)).xyz, ltGroup);');
      const marker = key.includes('ocean-glazing-') ? 'if (fwLight.w > 0. && fwCapture < -10.)' : '#include <opaque_fragment>';
      shader.fragmentShader = 'varying vec4 ltPlace;\n' + surface + shader.fragmentShader.replace(marker,
        'outgoingLight = roomLight(outgoingLight, ltPlace.xyz, floor(ltPlace.w+.5));\n' + marker);
    };
  }
}

// The new canopy, shell lights and heads are in the single batched club
// prop model. Scope the change to that model, leaving traffic and sand alone.
export function lightStatics(group) {
  for (const mesh of group.children) {
    const m = mesh.material;
    Object.assign(m.uniforms, house);
    if (m.uniforms.dim && m.fragmentShader.includes('uniform float dim;')) {
      m.fragmentShader = 'uniform float ltDown;\n' + m.fragmentShader.replace('* dim,', '* dim * (1.-ltDown),');
    } else if (m.fragmentShader.includes('vec3 shade(')) {
      m.fragmentShader = surface + m.fragmentShader.replace('#include <colorspace_fragment>', `
        vec3 unlit = gl_FragColor.rgb;
        gl_FragColor.rgb = roomLight(unlit,vP,vK.x>4.5 ? 5. : 7.);
        gl_FragColor.rgb *= 1.-.49*ltDown*smoothstep(2.5,4.2,vP.y);
        if (vK.x == 5. && vK.y == 3.)
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vP.x < -5. ? ltLeft : ltRight, ltDown);
        gl_FragColor.rgb = mix(gl_FragColor.rgb,unlit,sun);
        #include <colorspace_fragment>`);
    }
  }
}

// Negative IDs separate exterior lamps (-2), trusses (-3/-4) and spill
// from the grid (-5/-6) within the existing fixture field.
export function addSpill(aperture) {
  // Distant hotel neon remains on across the street behind the dim rail.
  for (const [x,y] of [[639,947],[846,901],[963,859],[1133,846],[1348,815],[1493,776],[1638,756]])
    aperture(x,y,28,292,0xff38d4,.92,-.36,.1,-2);
  for (const [x,y] of [[332,670],[423,591],[560,540],[714,520],[970,500],[1020,469],[1120,501],[1242,488],[1320,451],[1410,514],[1490,546],[1610,573],[1660,573],[1730,571]])
    aperture(x,y,24,189,0xff40fb,1.9,.008);
  for (const [x,y] of [[355,663],[468,670],[564,641],[692,606],[825,596],[920,539],[995,524],[1078,503],[1186,514],[1295,502],[1372,533],[1510,557],[1650,576],[1740,585]])
    aperture(x,y,30,265,0xffffff,1,.008,.12,x<700 || x===1078 || x===1372 ? -5 : -6);
}
export const spillVertex = `
  if (tileId >= 0.) {
    vShape.xy *= vec2(.93,1.82-.6*ltSplit);
    vTint *= mix(.38,.84,partyPower);
  } else if (tileId < -6.5) {
    vTint *= 1.-partyPower;
  } else if (tileId < -4.5) {
    vTint = (tileId < -5.5 ? ltRight : ltLeft) * partyPower * .95;
    vShape.x *= .75;
    vShape.y *= 1.-.32*ltSplit;
  } else if (tileId < -2.5) {
    vTint = mix(tint, tileId < -3.5 ? ltRight : ltLeft, partyPower);
  } else if (tileId > -1.5) {
    vTint *= vec3(1.02,.52,1.24)*(1.-partyPower);
    vShape.x *= .75;
    vShape.y *= 1.53;
  }`;

export function wetLight(f) {
  if (f.water) return '';
  if (f.floor) return `
    vec2 offsetFloor = (clubWorld.xz-vec2(-7.9,6.9))*vec2(.090,.14);
    float bounce = 1./(1.+dot(offsetFloor,offsetFloor));
    outgoingLight = mix(min(outgoingLight,vec3(.35))*vec3(.16,.11,.29),
      vec3(.007,.002,.014) + bounceHue(clubWorld.x)*(.002+.037*bounce),ltDown);
    echo *= vec3(.41,.15,.54)*(1.-ltDown);
    colGain = mix(colGain,.38+.77*clubHash(row*3.1+floor(acrossW*.88)),.65);
    spill *= .29+1.07*smoothstep(.42,1.,colGain);
    spill += spill*spill*vec3(.66,.54,.73);
    outgoingLight += vec3(.014,.002,.033) * colGain * (1.-.79*ltDown);`;
  return `
    outgoingLight *= ${f.sidewalk ? 'vec3(.47,.30,.57)' : 'vec3(.36,.29,.46)'};
    echo *= vec3(1.3,.48,1.15)*(1.-ltDown);
    spill = vec3(spill.r*1.1,spill.g*.16,max(spill.b,.62*spill.r));
    spill *= (.23+.94*rough)*(.59+grain)*(.89-.29*ltDown);
    spill += vec3(.73,.43,.66)*spill*spill;`;
}
