// V3FX. A single strip of additive pixel art for the bay, the four glazed
// vistas and the distant Sunset sky. No particles or lights in the scene graph.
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
export const fireworksUniforms = { fwLight: flare, fwSky: sky, fwWash: washes };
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

export function makeFireworks(q, scene) {
  if (q.get('fireworks') === '0') return null;
  let time = 0, until = 0, dense = false, previous = 0, paused = false;
  let pixels, paths, skyline;
  function allocate() {
    paths = [0,1,2,3].map(pattern);
    pixels = new Uint8ClampedArray(W*H*4);
    const map = sky.value = new T.DataTexture(new Uint8Array(pixels.buffer), W, H);
    map.magFilter = map.minFilter = T.NearestFilter;
    skyline = new T.Mesh(new T.PlaneGeometry(13, 3.25), new T.ShaderMaterial({
      uniforms: fireworksUniforms, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `varying vec2 st; void main(){st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: skyShader + `varying vec2 st; void main(){gl_FragColor=vec4(burst(st),1.);}`
    }));
    skyline.position.set(18.6, -2.35, -34);
    skyline.layers.set(2); // never baked into the cached mirrors
    scene.add(skyline);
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
    if (!until) return;
    if (!waiting && !paused) time += Math.max(0,now-previous)*.001;
    previous = now;
    paused = waiting;
    const v = flare.value;
    v.set(0,0,0,0);
    if (waiting || time >= until) {
      if (skyline) skyline.visible = false;
      if (!waiting) until = 0;
      return;
    }
    if (!pixels) allocate();
    skyline.visible = !hidden;
    pixels.fill(0);
    const gap = dense ? .48 : .99, last = Math.floor(time/gap);
    for (let i=0; i<4; i++) washes.value[i].setScalar(0);
    for (let n = Math.max(0,last-5); n <= last && n*gap < until-1.42; n++) {
      shell(n,time-n*gap-.48,ease((until-time)/.7));
    }
    v.w = 1;
    sky.value.needsUpdate = true;
  }
  return { start, step };
}
