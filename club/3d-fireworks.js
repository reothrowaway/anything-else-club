// V3FX. A pooled display for the club and shore. Sunset retains its own
// approved shell paths and palette, independent of the window framing.
import * as T from 'three';

const W = 384, H = 96, TAU = Math.PI * 2;
const palette = [[255,154,32], [255,37,126], [32,208,255], [165,83,255], [255,94,58]];
const sites = [.68, .12, .48, .89, .68, .11, .46, .71, .14, .9, .45];
const colors = [0,2,1,3,2,0,4,1,3,0,2];
const shapes = [0,1,2,0,3,2,1,0,1,2,0]; // peony, willow, ring, cat
const cat = [-.91,.24, -.82,.84, -.36,.55, 0,.61, .36,.55, .82,.84, .91,.24,
  .96,-.14, .82,-.46, .44,-.68, 0,-.75, -.44,-.68, -.82,-.46, -.96,-.14, -.91,.24];
const clamp = x => Math.min(1, Math.max(0, x));
function ease(x) { x = clamp(x); return x*x*(3-2*x); }

function pattern(shape) {
  const count = [96, 46, 52, 72][shape], p = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = i * TAU / count;
    const r = shape === 0 ? Math.sqrt((i * .618034) % 1) : shape === 1 ? .68 + .3*Math.sin(i*3.86) : .93;
    let x = Math.cos(a)*r, y = Math.sin(a)*r;
    if (shape === 3) {
      if (i < 56) {
        const j = (i >> 2)*2, t = (i % 4)*.25;
        x = cat[j]*(1-t) + cat[j+2]*t;
        y = cat[j+1]*(1-t) + cat[j+3]*t;
      } else if (i < 64) {
        x = (i < 60 ? -.39 : .39) + .075*Math.cos(a*18);
        y = .06 + .11*Math.sin(a*18);
      } else {
        x = (i-67.5)*.081;
        y = -.18 - .09*Math.sin((i-64)*Math.PI/3.5)**2;
      }
    }
    p[i*3] = x; p[i*3+1] = y; p[i*3+2] = shape === 3 ? 1 : .79 + .21*Math.cos(4*i);
  }
  return p;
}

// Miami midnight. Compute the zone offset at the turn of the year, even
// when the browser lives in another time zone. Re-arm long timers in chunks.
export function midnight(year) {
  const at = Date.UTC(year, 0, 1, 12);
  const hour = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', hour: '2-digit' });
  return at - Number(hour.format(at)) * 3600000;
}

export const flare = { value: new T.Vector4(0,0,0,0) }; // RGB and active flag
const sky = { value: null };
const washes = { value: Array.from({length: 4}, () => new T.Vector4()) };

// The upper 96 rows are four 96 px shells. The lower 160 hold the stage
// jets and their floor image. Reuse the same pixels on every active frame.
const panel = { value: null };
const display = { value: new T.Vector4(0,0,0,0) };
const fountainLight = { value: new T.Vector3() };
const amber = [255,137,19], rose = [255,10,89], ice = [8,168,255], green = [18,255,68];
const fiesta = [amber, ice, rose, amber, rose, ice];
const pepe = [green, ice], yee = [amber, rose];
const jets = [[382,575,143], [427,602,119], [512,589,108], [607,574,104], [702,560,115], [786,531,142]];
const curtain = `
  uniform sampler2D fwPanel;
  uniform vec4 fwDisplay;
  vec3 shellAt(vec2 uv) {
    if (uv.y <= 0. || uv.y >= 1.) return vec3(0.);
    return texture2D(fwPanel, vec2(fract(uv.x), uv.y*.375)).rgb;
  }`;
export const clubSky = curtain + `
  vec3 windowSky(vec3 p) {
    // Separate centers follow the four arches behind the bar, from left to right.
    float cell = p.x < 5. ? 0. : p.x < 11.8 ? 1. : p.x < 16.7 ? 2. : 3.;
    vec2 center = cell == 0. ? vec2(.65,5.55) : cell == 1. ? vec2(9.7,5.94)
                : cell == 2. ? vec2(14.45,5.04) : vec2(18.9,4.4);
    vec2 uv = (p.xy-center)/vec2(6.6,7.)+.5;
    return shellAt(vec2((cell+uv.x)*.25,uv.y));
  }`;
export const shoreSky = curtain + `
  vec3 oceanBurst(vec2 p, float grain) {
    // Mirror about the sloped strand. A crest moves a whole row of each
    // burst together. Keep the spokes legible across the darker troughs.
    float y = (p.y-2536.+.066*(p.x-960.))/231.+.5;
    float row = floor(p.y*.38);
    float chop = sin(row*1.89+fwDisplay.w*2.) + .65*sin(row*.57-fwDisplay.w);
    vec2 uv = vec2((p.x-192.+5.5*chop)/1536.,y+.006*chop);
    return shellAt(uv) * (.44+.56*step(.24,grain)) * (.86+.14*chop);
  }`;

function makeDisplay(scene, sr, posAt, face) {
  const data = new Uint8ClampedArray(W*256*4);
  const texture = panel.value = new T.DataTexture(new Uint8Array(data.buffer), W, 256);
  texture.magFilter = texture.minFilter = T.NearestFilter;

  // Stage-aligned geometry. The upper strip is behind the Deco roof and in
  // front of the distant buildings. Both draw before people and the title.
  function strip(name, x, y, w, h, height, sky) {
    const mesh = new T.Mesh(new T.PlaneGeometry(w*sr.k,h*sr.k), new T.ShaderMaterial({
      uniforms: { fwPanel: panel }, transparent: true, depthWrite: false, premultipliedAlpha: true,
      blending: T.AdditiveBlending, forceSinglePass: true,
      vertexShader: `varying vec2 st; void main(){st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st; uniform sampler2D fwPanel;
        void main(){
          vec3 c = texture2D(fwPanel, vec2(st.x, ${sky ? 'st.y*.375' : '.375+st.y*.625'})).rgb;
          gl_FragColor=vec4(c*c*1.65+c*.26,0.);
        }`
    }));
    mesh.name = name;
    mesh.rotation.x = -Math.asin(sr.sinElev);
    posAt(x,y,height,mesh.position);
    mesh.layers.set(2);
    mesh.renderOrder = 3;
    scene.add(mesh);
    return mesh;
  }
  const roof = strip('Fireworks above Ocean Drive',960,144,1560,325,5.5,true);
  const stage = strip('Stage fountains',576,544,768,320,4.4,false);
  const count = 320;
  const seeds = new Float32Array(jets.length*count*4);
  for (let i=0; i<seeds.length; i++) seeds[i] = (i*.61803399 + .37*Math.sin(i*53.67)) % 1;
  function paint(x,y,c,f,white=0) {
    const k = (y*W+x)*4;
    data[k] += c[0]*f + white;
    data[k+1] += c[1]*f + white;
    data[k+2] += c[2]*f + white;
  }

  function bloom(cell, age, c, level, kind) {
    if (age <= 0 || age > 2.35) return;
    const cx = cell*96+48, cy = 51 + 4*Math.sin(cell*4.9);
    const f = level*ease(age/.15)*ease((2.35-age)/.86);
    // Air drag bends the trails into a cascading crown. Shorter inner
    // spokes break up the outer shell and leave the heart open.
    const ring = kind === 2, catFace = kind === 3;
    const n = catFace ? face.length/3 : ring ? 48 : 38;
    const radius = 1-Math.exp(-3.35*age);
    const tail = catFace ? 1 : ring ? 7 : 34;
    for (let i=0; i<n; i++) {
      const a = i*TAU/n;
      const speed = ring ? 38 : i%3 ? 39+4*Math.sin(i*5.7) : 21+8*Math.cos(i*4);
      const dx = catFace ? face[3*i]*37 : Math.cos(a)*speed;
      const dy = catFace ? face[3*i+1]*37 : Math.sin(a)*speed;
      const k = f*(.82+.18*Math.cos(4*i));
      for (let j=0; j<tail; j++) {
        const t = age*(1-j*.026);
        const r = radius*(1-j*.027);
        const x = Math.round(cx+dx*r+1.6*t*t), y = Math.round(cy+dy*r-(kind===1 ? 10 : 4)*t*t);
        if (y<2 || y>93 || x<cx-46 || x>cx+46) continue;
        if (!j) {
          paint(x,y,c,k*1.6,130*k);
          paint(x-1,y,c,k*.59); paint(x+1,y,c,k*.59);
          paint(x,y-1,c,k*.59); paint(x,y+1,c,k*.59);
        } else if (j%5 || i%2) {
          const power = k*(.96-.015*j);
          paint(x,y,c,power);
          if (j%3 === 0) paint(x+1,y,c,power*.46);
        }
      }
    }
  }

  function fountain(i,t,color,strength) {
    const jet = jets[i], cx = (jet[0]-192)*.5, cy = 96+(704-jet[1])*.5;
    const height = jet[2]*.5*(.93+.07*Math.sin(t*4.2+i*.9));
    for (let j=0; j<count; j++) {
      const k = (i*count+j)*4;
      const v = seeds[k+1], u = (seeds[k]+t/(.64+.65*v))%1;
      const drift = (seeds[k+2]-.5)*(j%3 ? 48 : 16);
      const h = height*(.28+.72*v);
      // The final fifth of flight is a short rebound at the nozzle's foot.
      const a = u<.8 ? u*1.25 : (u-.8)*5;
      const dy = 4*h*a*(1-a)*(u<.8 ? 1 : .095);
      const x = Math.round(cx+drift*u), y = Math.round(cy+dy);
      const f = strength*(u<.45 ? 1.18 : .86*(1-u)+.25)*(.6+.4*seeds[k+3]);
      const tail = Math.round((1-2*a)*h*.064);
      paint(x,y,color,f,65*f);
      if (u<.8) {
        paint(x,y-Math.sign(tail),color,.74*f);
        paint(x,y-tail,color,.58*f);
      }
      const row = Math.round(cy-.63*dy);
      const broken = .46+.29*Math.sin(row*4.3);
      paint(x+Math.round(1.8*Math.sin(row*1.7)),row,color,f*broken,14*f);
    }
    for (let y=-4;y<=4;y++) for (let x=-13;x<=13;x++) {
      const glow = Math.max(0,1-x*x/180-y*y/18)*strength;
      paint(Math.round(cx+x),Math.round(cy+y),color,glow*glow*.92);
    }
  }
  function draw(t, length, side, dense, hidden) {
    roof.visible = stage.visible = !hidden;
    data.fill(0);
    const colors = side === 'P' ? pepe : side === 'Y' ? yee : fiesta;
    const fade = ease(t/.32)*ease((length-t)/.65);
    const gap = side ? length/3 : dense ? 1.44 : 1.98;
    const phase = Math.floor(t/gap);
    const light = display.value;
    light.set(0,0,0,t);
    for (let i=0; i<4; i++) washes.value[i].setScalar(0);
    for (let n=Math.max(0,phase-1); n<=phase; n++) {
      for (let i=0;i<4;i++) {
        const age = t-gap*n-.13-((i+n)%4)*.16;
        const c = colors[(i+n)%colors.length];
        const kind = !side && n%5===2 && i===2 ? 3 : (i+n)%5===1 ? 1 : (i+n)%6===4 ? 2 : 0;
        bloom(i,age,c,fade,kind);
        // Keep each colored pool under its own window, then let it drift
        // across the wet surface as the sparks fall.
        const energy = fade*ease(age/.34)*ease((2.12-age)/1.31)/255;
        if (energy > 0) {
          // New Year volleys overlap. Blend the positions by brightness
          // so an opening shell never cuts off the previous one's tail.
          const wash = washes.value[i], prior = wash.x + wash.y + wash.z;
          const r = c[0]*energy, g = c[1]*energy, b = c[2]*energy;
          const center = (i+.5)*.25 + .10*(age-.83);
          wash.w += (center-wash.w)*(r+g+b)/(prior+r+g+b);
          wash.x += r; wash.y += g; wash.z += b;
          light.x += .25*r; light.y += .25*g; light.z += .25*b;
        }
      }
    }
    const glow = fountainLight.value.setScalar(0);
    if (!hidden) for (let i=0;i<jets.length;i++) {
      const color = side ? colors[i%2] : amber;
      const power = fade*(.81+.19*Math.sin(4*t+i*.74));
      fountain(i,t,color,power);
      const weight = power/(255*jets.length);
      glow.x += color[0]*weight; glow.y += color[1]*weight; glow.z += color[2]*weight;
    }
    flare.value.set(light.x,light.y,light.z,1);
    texture.needsUpdate = true;
  }
  function hide() { roof.visible = stage.visible = false; display.value.setScalar(0); fountainLight.value.setScalar(0); }
  return { draw, hide };
}

export const fireworksUniforms = { fwLight: flare, fwSky: sky, fwWash: washes, fwDisplay: display, fwPanel: panel, fwFountains: fountainLight };
export const skyShader = `
  uniform sampler2D fwSky;
  uniform vec4 fwLight;
  vec3 burst(vec2 p) {
    if (fwLight.w <= 0. || p.y < 0. || p.y >= 1. || p.x < 0. || p.x >= 1.) return vec3(0.);
    return texture2D(fwSky,p).rgb;
  }`;
export const washShader = `
  uniform vec4 fwLight;
  uniform vec4 fwWash[4];
  vec3 sweep(float x, float grain) {
    vec3 glow = .15 * fwLight.rgb;
    for (int i=0; i<4; i++) {
      float d = x - fwWash[i].w;
      glow += fwWash[i].rgb * (.85 / (1. + 160.*d*d));
    }
    return glow * (.36 + .64*grain);
  }`;

export function makeFireworks(q, scene, sr, posAt) {
  if (q.get('fireworks') === '0') return null;
  let time = 0, until = 0, dense = false, previous = 0, paused = false;
  let pixels, paths, show;
  const win = { side: '', duration: 0, at: 0, time: 0, gain: 0 };
  window.addEventListener('club-moment', ({ detail }) => {
    // the duel was cut short (a camera button, Restart): fade the winner's lights with its title
    if (detail?.kind === 'duelend' && win.side) { win.duration = Math.min(win.duration, (performance.now()-win.at)*.001 + .65); return; }
    if (detail?.kind !== 'duelwin' || (detail.side !== 'P' && detail.side !== 'Y')) return;
    win.side = detail.side;
    win.at = performance.now();
    win.duration = Number.isFinite(detail.ms) && detail.ms > 0 ? detail.ms*.001 : 8;
  });
  function allocate() {
    paths = [0,1,2,3].map(pattern);
    pixels = new Uint8ClampedArray(W*H*4);
    const map = sky.value = new T.DataTexture(new Uint8Array(pixels.buffer), W, H);
    map.magFilter = map.minFilter = T.NearestFilter;
    show = makeDisplay(scene, sr, posAt, paths[3]);
  }
  function dot(x, y, color, gain, white = 0) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const k = (y*W+x)*4;
    pixels[k] += color[0]*gain + white;
    pixels[k+1] += color[1]*gain + white;
    pixels[k+2] += color[2]*gain + white;
  }
  function star(x,y,c,f) {
    dot(x,y,c,1.4*f,62*f);
    dot(x-1,y,c,.49*f); dot(x+1,y,c,.49*f);
    dot(x,y-1,c,.49*f); dot(x,y+1,c,.49*f);
  }
  function shell(index, age, end) {
    const i = index % sites.length, x = W*sites[i], y = 52 + 6*Math.sin(index*2.7);
    const c = palette[colors[i]], shape = shapes[i], path = paths[shape];
    if (age < 0) {
      for (let j = 0; j < 11; j++) {
        const a = 1 + (age-j*.012)/.48;
        if (a > 0) dot(x-7*(1-a), y*(1-(1-a)**2), palette[0], 1-j*.09, 120*(1-j*.09));
      }
      return;
    }
    const willow = shape === 1, face = shape === 3;
    const fade = end * ease((2.12-age)/.76);
    const light = fade * ease(age/.29) * ease((1.59-age)/1.22);
    const weight = light * (dense ? .58 : .94);
    const v = flare.value;
    v.x += c[0]*weight/255; v.y += c[1]*weight/255; v.z += c[2]*weight/255;
    // At 480 ms apart and 1.59 s of light, at most four washes overlap.
    // Each returns under its own burst even while the next one opens.
    if (weight > 0) washes.value[index % 4].set(c[0]*weight/255, c[1]*weight/255, c[2]*weight/255,
      .08 + .82*sites[i] + .14*(age-.55));
    const steps = willow ? 12 : face ? 1 : 6;
    for (let j = 0; j < steps; j++) {
      const t = age-j*(willow ? .036 : .038);
      if (t < 0) break;
      const r = (face ? 32 : 39)*(1-Math.exp(-3.1*t));
      const fall = (willow ? 16 : face ? 3 : 7)*t*t;
      for (let k = 0; k < path.length; k += 3) {
        const f = fade * ease((2.28*path[k+2]-age)/.52);
        if (!f) continue;
        const px = x+r*path[k]+3*t*t, py = y+r*path[k+1]-fall;
        if (!j) star(px,py,c,f*ease(age/.085));
        else dot(px,py,c,f*(1-j/steps)*.7);
      }
    }
  }
  function start(long = false, elapsed = 0) {
    if (!until || (long && !dense)) {
      dense = long; time = elapsed; previous = performance.now();
    }
    until = Math.max(until, long ? 70 : time+12);
    return paused ? 'Fireworks waiting for Quickdraw' : 'Fireworks';
  }
  function schedule() {
    const now = Date.now(), year = new Date(now).getUTCFullYear();
    let target = midnight(year);
    if (now >= target+60000) target = midnight(year+1);
    if (now >= target-10000) {
      start(true, (now-target+10000)/1000);
      target = midnight(year+1);
    }
    setTimeout(schedule, Math.min(86400000, target-now-10000));
  }
  schedule();
  if (q.get('fwtest') === '1') start(true);

  function step(now, waiting, hidden) {
    if (!until && !win.side) return;
    const v = flare.value;
    v.set(0,0,0,0);
    // The title can arrive while Quickdraw still owns the camera flag.
    // Suspend any regular run, including New Year, for the winner's cue.
    if (win.side) {
      win.time = Math.max(0,now-win.at)*.001;
      previous = now;
      if (win.time < win.duration) {
        if (!pixels) allocate();
        win.gain = ease(win.time/.32)*ease((win.duration-win.time)/.65);
        show.draw(win.time,win.duration,win.side,false,hidden);
        return;
      }
      win.side = ''; win.gain = 0;
      show?.hide();
      if (!until) return;
    }
    if (!waiting && !paused) time += Math.max(0,now-previous)*.001;
    previous = now;
    paused = waiting;
    if (waiting || time >= until) {
      show?.hide();
      if (!waiting) until = 0;
      return;
    }
    if (!pixels) allocate();
    const ending = window.Beach?.ending;
    if (ending?.active && ending.opacity >= 1) show.hide();
    else show.draw(time,until,'',dense,hidden);
    if (!ending?.active) return;

    // During the Sunset dissolve both skies run. Give the original
    // panorama and ocean their own timing and wash through the fade.
    v.set(0,0,0,0);
    pixels.fill(0);
    const gap = dense ? .48 : .99, last = Math.floor(time/gap);
    for (let i=0; i<4; i++) washes.value[i].setScalar(0);
    for (let n = Math.max(0,last-5); n <= last && n*gap < until-1.42; n++) {
      shell(n,time-n*gap-.48,ease((until-time)/.7));
    }
    v.w = 1;
    sky.value.needsUpdate = true;
  }
  // everything made and drawn once, dark, soon after the page opens, so the first real burst doesn't hitch (V3 review)
  const warm = () => { if (!until && !win.side) { time = 0; dense = false; previous = performance.now(); until = .04; } };
  return { start, step, win, warm };
}
