// U1. One silent cue for both rooms. Keep the crowd clock running through a
// camera move or a show. Only the local lights pulse, never the exposure.
import * as THREE from 'three';

import { LIT } from './3d-light.js';
import { crossfade, cue, house } from './3d-crossfade.js';

const cyan = [.01, 1.18, 1.42], blue = [.025, .09, 1.18], pink = [1.32, .012, .54];
const gold = [1.48, .47, .085], violet = [.5, .012, 1.21];
const palette = [cyan, blue, violet, pink, gold, pink, violet, blue];
const tau = 2 * Math.PI;
export const power = { value: 0 };
export const tiles = { value: new Float32Array(48 * 3) };
// Horizontal direction of the wall sweep and its gain on the mirror ball.
export const mirrorSweep = { value: new THREE.Vector3() };
const wallSpeed = .42;
let beat = 0;
// U4. Compute the moving marks once, before the crowd poses. The rig draws
// these same samples later in the frame. Both paths honor the mirror switch.
const shafts = [];
const facets = Array.from({ length: 168 }, () => ({}));
const shaftWidth = 2.32;
function sweep() {
  if (LIT) {
    // Smooth drifting arcs. The facets sample the same two hues as the ball.
    const angle = cue.time*tau/72;
    for (let i=0; i<168; i++) {
      const f = facets[i], row = i%6, a = angle + (i-row)*tau/144 + row*.067;
      const r = 95+row*68, wall = i>=144;
      const k = .5+.5*Math.sin(angle*5+i*7.7);
      f.x = wall ? 950+520*Math.cos(angle+i*2.4) : 850+Math.cos(a)*r*1.52;
      f.y = wall ? 352+105*Math.sin(angle+i*2.4) : 615+Math.sin(a)*r*.52;
      f.color = i%2 ? cue.a : cue.b;
      f.k = (.31+.97*k*k)*cue.dots;
      f.size = .12+.13*k;
    }
    return;
  }
  for (let i = 0; i < shafts.length; i++) {
    const s = shafts[i];
    s.x = s.mx + (i < 3 ? 1 : -1)*53*Math.sin(beat*tau/8 + i*.28);
    s.y = s.my + 20*Math.sin(beat*tau/12 + i*.48);
    s.k = .68 + .16*Math.cos(beat*Math.PI + i*1.8);
  }
  for (let i = 0; i < 24; i++) {
    const f = facets[144+i], a = beat*wallSpeed + (i % 8)*tau/8 + Math.floor(i/8)*.12;
    f.x = 888 + (213 + i*3)*Math.cos(a);
    f.y = 321 + 120*Math.sin(a) - i%3*14;
    f.color = i % 2 ? pink : cyan;
    f.k = .81 + .31*Math.cos(beat*2 + i);
  }
  for (let i = 0; i < 144; i++) {
    const f = facets[i], row = i % 6, a = beat*.24 + (i-row)*tau/144 + row*.067;
    const radius = 108 + 47*row;
    f.x = 882 + Math.cos(a)*radius*1.52;
    f.y = 605 + Math.sin(a)*radius*.56;
    f.color = i % 4 < 2 ? cyan : pink;
    const k = .5 + .5*Math.sin(beat*2.7 + i*7.7);
    f.k = .22 + 1.07*k*k;
    f.size = .21 + .25*k;
  }
}

export function stepParty(t, dt, enabled, quickdraw) {
  // Fade the floor grade, returns, beams and crowd together before the duel.
  const rate = quickdraw ? -1 / .3 : enabled ? 1.6 : -1.6;
  if (LIT && (enabled || power.value)) tiles.value.fill(0);
  power.value = LIT ? crossfade(dt, enabled, quickdraw, tiles.value, shafts) : Math.max(0, Math.min(1, power.value + dt * rate));
  beat = window.__club?.beatAt(t) ?? t * 118 / 60000;
  sandCue.value.set(window.Beach?.ending?.active ? 0 : power.value, beat);
  if (LIT) { if (power.value && !window.Beach?.clubHidden) sweep(); return; }
  if (!power.value || window.Beach?.clubHidden) return;
  sweep();
  // Diagonal ribbons bend into concentric waves over an eight-bar phrase.
  const curl = .5 - .5 * Math.cos(beat * tau / 32);
  for (let i = 0; i < 48; i++) {
    const r = (i >> 3) - 2.5, c = (i & 7) - 3.5;
    const d = (c * .66 + r * .26) * (1 - curl) + Math.hypot(c, r) * .93 * curl;
    const phase = (d - beat * .48 + 8) % 8 + 8;
    const lo = Math.floor(phase), f = phase - lo;
    const a = palette[lo % 8], b = palette[(lo + 1) % 8];
    const k = .74 + .26 * Math.cos(beat * tau - d * 2.5);
    for (let j = 0; j < 3; j++) tiles.value[i * 3 + j] = k * (a[j] + (b[j] - a[j]) * f);
  }
}

// U4. The grid is skewed and widens toward the front. Cache each cell's
// local axes so that interpolation follows the actual seams in stage space.
export function floorSampler(grid) {
  const cells = [];
  if (grid) for (let i = 0; i < 48; i++) {
    const r = i >> 3, c = i & 7;
    const [x,y] = grid[r][c], right = grid[r][c+1], down = grid[r+1][c];
    const u = right[0]-x, v = right[1]-y, a = down[0]-x, b = down[1]-y;
    const det = u*b-v*a;
    cells.push({ x: x+(u+a)/2, y: y+(v+b)/2, ux: b/det, uy: -a/det, vx: -v/det, vy: u/det });
  }
  return function sample(out, x, y, colors = tiles.value) {
    let total = 0;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i], dx = x-c.x, dy = y-c.y;
      if (Math.abs(dx) > 100 || Math.abs(dy) > 50) continue;
      const u = Math.abs(dx*c.ux+dy*c.uy), v = Math.abs(dx*c.vx+dy*c.vy);
      if (u >= 1.15 || v >= 1.15) continue;
      const weight = (1.15-u)*(1.15-v);
      total += weight;
      out.x += colors[i*3]*weight;
      out.y += colors[i*3+1]*weight;
      out.z += colors[i*3+2]*weight;
    }
    out.multiplyScalar(1 / Math.max(.54, total));
    return Math.min(1, total / .54);
  };
}

// Keep the strongest crossing, so overlapping glints don't add up to white.
const crossing = new THREE.Vector3();
function clubHit(x, y, height, dots) {
  let best = 0;
  for (const s of shafts) {
    const dx = s.x-s.lx, dy = s.y-s.ly, u = x-s.lx, v = y-height*.4-s.ly;
    const t = (u*dx+v*dy)/(dx*dx+dy*dy);
    if (t < 0 || t > 1.08) continue;
    const d = Math.hypot(u-t*dx, v-t*dy) / (13 + s.width*cue.spread*(.095+.905*t));
    const k = s.k * Math.max(0, 1-d*d*1.75) * Math.min(1, (1.08-t)*5);
    if (k > best) { best = k; crossing.fromArray(s.color).multiplyScalar(k); }
  }
  if (!dots) return;
  for (const f of facets) {
    const dx = x-f.x;
    if (Math.abs(dx) > 32) continue;
    const dy = Math.max(0, Math.abs(y-height*.43-f.y)-height*.34);
    const k = f.k * Math.max(0, 1 - dx*dx/1024 - dy*dy/484);
    if (k > best) { best = k; crossing.fromArray(f.color).multiplyScalar(k); }
  }
}

function sandLight(out, x, y) {
  // Match partySand's quantized stage position, chase and rotating hue.
  const u = (Math.floor(x*.5)-526)/90, v = (Math.floor(y*.5)-1119)/49;
  const d = Math.abs(Math.hypot(u,v)-1);
  if (d >= .62) return;
  const a = Math.atan2(v,u)-beat*.38;
  const k = THREE.MathUtils.smoothstep(Math.sin(a*4), -.42, .42);
  const chase = .72 + .28*Math.cos(a*8+beat*1.5);
  const spread = 1-THREE.MathUtils.smoothstep(d,.24,.62);
  out.set(1-.98*k, .105+.845*k, .255+.635*k);
  // Use the broad moving pools, not the fast individual LED dashes.
  crossing.copy(out).multiplyScalar(spread*chase*chase);
  out.multiplyScalar(spread*(.56+.56*chase));
}

export function wash(data, sample, x, y, height, dt, dots, skip) {
  const out = data.partyWash.value, hit = data.partyHit.value;
  out.setScalar(0);
  // The interpolation footprint extends just beyond the last row of LEDs.
  // Outside it the room's glints still travel, but don't light the guests.
  const sand = y > 1080;
  const reach = power.value && !skip && !sand && !window.Beach?.clubHidden
    ? sample(out, x, y) : 0;
  if (LIT) data.partyDim = sand || skip ? 0 : (1-reach)*power.value*(1-(window.Beach?.sun || 0));
  if (LIT && data.partyDim > 0) {
    const t = THREE.MathUtils.smoothstep(x, 615, 1074);
    const k = (1-reach)*.32*(1-(window.Beach?.sun || 0));
    out.x += k*(cue.a[0]*(1-t)+cue.b[0]*t);
    out.y += k*(cue.a[1]*(1-t)+cue.b[1]*t);
    out.z += k*(cue.a[2]*(1-t)+cue.b[2]*t);
  }
  if (!power.value || skip || (!sand && !reach)) {
    hit.setScalar(0);
    data.partyPop = 0;
    return;
  }
  crossing.setScalar(0);
  if (sand) sandLight(out, x, y);
  else {
    clubHit(x, y, height, dots);
    crossing.multiplyScalar(reach);
  }
  // Smooth short crossings separately from the master gain so Quickdraw
  // and switch-off can still fade everything to zero together.
  const before = hit.length();
  hit.lerp(crossing, 1-Math.exp(-dt * (crossing.lengthSq() > before*before ? 18 : 8)));
  // Follow the leading edge. A steady beam contributes no extra height.
  const rise = (hit.length()-before) / Math.max(dt, .001);
  data.partyPop = Math.max(THREE.MathUtils.smoothstep(rise, 1.5, 9),
    (data.partyPop || 0) * Math.exp(-dt*10));
}

export function partyBounce(w, data, bob, scale, b) {
  // Land on the integer beat, plant briefly, then take a parabolic hop.
  const flight = Math.max(0, (b - Math.floor(b) - .12) / .88);
  const pulse = 4 * flight * (1-flight);
  const high = w.move === 'jump' ? 19 : w.move === 'sway' ? 9 : 13;
  const lift = high + 2*Math.sin(w.phase + Math.floor(b)*Math.PI);
  const hop = lift*pulse + 5*data.partyPop*Math.sqrt(pulse);
  return bob + power.value * (scale * hop - bob);
}

// The six shafts, lens flares, pools and mirror facets share one draw. Build
// the ribbons between the actual lamp positions and marks on the floor.
export function makeRig(scene, emitters, posAt, sr, tileGlints = false) {
  const lamps = emitters.filter(e => /^Truss\.\d\.\d\.Head$/.test(e.node))
    .sort((a, b) => a.node.localeCompare(b.node))
    .map(e => new THREE.Vector3().fromArray(e.parts[0].position));
  const geometry = new THREE.BufferGeometry();
  const capacity = 6 * lamps.length + 4 + 24 + 144;
  const position = new THREE.BufferAttribute(new Float32Array(capacity * 12), 3).setUsage(THREE.DynamicDrawUsage);
  const tint = new THREE.BufferAttribute(new Float32Array(capacity * 16), 4).setUsage(THREE.DynamicDrawUsage);
  const indices = [], uv = [];
  for (let i = 0; i < capacity * 4; i += 4) {
    indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
    uv.push(-1, -1, 1, -1, -1, 1, 1, 1);
  }
  geometry.setIndex(indices);
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('position', position);
  geometry.setAttribute('tint', tint);
  const gain = { value: 0 };
  const material = new THREE.ShaderMaterial({
    uniforms: { gain, ltDown: house.ltDown }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    forceSinglePass: true, blending: THREE.AdditiveBlending, premultipliedAlpha: true,
    vertexShader: `attribute vec4 tint; varying vec4 colorKind; varying vec2 p;
      void main() {
        p = uv; colorKind = tint;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `uniform float gain, ltDown; varying vec4 colorKind; varying vec2 p;
      void main() {
        float r2 = dot(p,p);
        float light = exp(-4.5*r2) * (1.-smoothstep(.72,1.,r2));
        if (colorKind.a > 1.5) {
          float v = p.y * .5 + .5;
          float x = abs(p.x) / (.095 + .905*v);
          float cone = (1.-smoothstep(.42,.88,x)) * (.67 + .33*exp(-4.*x*x));
          ${LIT ? `
          // Only the house fans sharpen as the lights rise. Victory keeps its own profile.
          float focus = colorKind.a > 2.5 ? 1.-ltDown : 0.;
          float core = (.64 + 2.1*focus) * exp(-(14.+54.*focus)*x*x);
          light = (.32*cone + core) * (1.-.54*v) * smoothstep(0.,.26,1.-v);
          ` : `light = (.51*cone + .49*exp(-12.*x*x)) * (1.-.63*v) * smoothstep(0.,.23,1.-v);`}
        } else if (colorKind.a > .5) {
          ${LIT ? `light = exp(-8.*r2) + 1.8*exp(-70.*r2) + .61*exp(-68.*abs(p.x*p.y)-5.*r2);` :
          `light += exp(-62.*r2) * 2. + .56*exp(-52.*abs(p.x*p.y)-3.*r2);`}
        }
        gl_FragColor = vec4(colorKind.rgb * gain * light, 0.);
      }`
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'U1 party lights';
  mesh.layers.set(2); // keep moving shafts out of the cached static mirrors
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  scene.add(mesh);
  const end = new THREE.Vector3(), side = new THREE.Vector3(), delta = new THREE.Vector3();
  const ball = posAt(874, 442, 3.92).addScaledVector(sr.d, -.56);
  // Separate landing marks leave each fan legible even at the ends of its sweep.
  const marks = [[354, 749, gold], [487, 764, pink], [615, 719, cyan],
    [592, 625, cyan], [729, 688, pink], [871, 712, gold]];
  shafts.length = 0;
  lamps.forEach((lamp, i) => {
    // The exported point is inside the PAR can. Start at its forward lens.
    if (LIT) { lamp.y -= .15; lamp.z += .18; }
    const [mx, my, color] = marks[i % marks.length];
    const r = lamp.clone().sub(sr.o0);
    shafts.push({ mx, my, color: LIT ? color.slice() : color, lx: r.dot(sr.rx)/sr.rx.lengthSq(),
      ly: r.dot(sr.ry)/sr.ry.lengthSq(), width: (LIT ? 1.30 : shaftWidth)/sr.k });
  });
  let count, intensity;
  function quad(a, b, x, halfWidth, y, halfHeight, color, strength, kind) {
    strength *= intensity;
    for (let i = 0; i < 4; i++) {
      const p = i < 2 ? a : b, w = i & 1 ? halfWidth : -halfWidth, h = i < 2 ? -halfHeight : halfHeight;
      position.setXYZ(count, p.x + w*x.x + h*y.x, p.y + w*x.y + h*y.y, p.z + w*x.z + h*y.z);
      tint.setXYZW(count++, color[0]*strength, color[1]*strength, color[2]*strength, kind);
    }
  }
  function star(p, size, color, k) {
    quad(p, p, sr.right, size * sr.k, sr.up, size * sr.k, color, k, 1);
  }
  const emerald = [.022,1.56,.16];
  return function rig(visible, dots, win) {
    mirrorSweep.value.z = 0;
    if (LIT && !dots) house.ltBall.value.z = 0;
    // Warm the material on the first frame even when the setting is off.
    const victory = win?.gain || 0;
    gain.value = victory || LIT ? 1 : power.value;
    if (!gain.value || !visible) { mesh.visible = count == null; count = 0; geometry.setDrawRange(0, 0); return; }
    mesh.visible = true;
    count = 0;
    intensity = 1;
    if (victory) {
      // Trace a fan across the tiles from each real head. Keep the title
      // center clear. These ribbons share the existing party draw.
      for (let i=0; i<lamps.length; i++) {
        const lamp = lamps[i], s = shafts[i];
        const shade = win.side === 'P' ? (i%2 ? cyan : emerald) : (i%2 ? pink : gold);
        const t = win.time*2.35 + i*.47;
        posAt(s.mx+Math.sin(t)*105, s.my+Math.cos(t)*42, .085, end);
        side.crossVectors(delta.subVectors(end,lamp),sr.d).normalize();
        quad(lamp,end,side,shaftWidth*.8,sr.up,0,shade,.58*victory,2);
        quad(end,end,sr.rightFlat,2.1,sr.toward,2.4,shade,.36*victory,0);
        star(lamp,36,shade,1.52*victory);
      }
    }
    // When the winner owns the gain uniform, fade the ordinary party
    // lights by the same amount as usual as we write their vertices.
    if (victory && !LIT) intensity = power.value;
    if (LIT || power.value) for (let i = 0; i < lamps.length; i++) {
      const lamp = lamps[i], { x, y, color, k } = shafts[i];
      posAt(x, y, .085, end);
      side.crossVectors(delta.subVectors(end, lamp), sr.d).normalize();
      quad(lamp, end, side, LIT ? 1.30*cue.spread : shaftWidth, sr.up, 0, color, k, LIT ? 3 : 2);
      quad(end, end, sr.rightFlat, 2.35, sr.toward, 2.6, color, (LIT ? .26 : .69)*k, 0);
      star(lamp, LIT ? 26 : 33, color, (LIT ? 2.2 : 1.5)*k);
    }
    if (power.value && dots) {
      // The tiles catch the sweep underneath the original four flares.
      const angle = LIT ? cue.time*tau/72 : beat*wallSpeed;
      if (tileGlints) mirrorSweep.value.set(Math.sin(angle), Math.cos(angle), LIT ? cue.dots : power.value);
      star(ball, LIT ? 49 : 78, LIT ? cue.a : violet, LIT ? .38*cue.dots : .31 + .08*Math.cos(beat*Math.PI));
      for (let i = 0; i < 3; i++) {
        const a = (LIT ? angle*3 : beat*1.6) + tau*i/3;
        end.copy(ball).addScaledVector(sr.right, .42*Math.cos(a)).addScaledVector(sr.up, .35*Math.sin(a));
        star(end, 22, LIT ? (i === 1 ? cue.a : cue.b) : (i === 1 ? pink : cyan), LIT ? cue.dots : .74 + .32*Math.sin(a));
      }
      // The rear wall runs from the DJ stairs toward the bar. Let the top
      // facets run up the masonry in small clusters, separate from the floor.
      for (let i = 0; i < 24; i++) {
        const { x, y, color, k } = facets[144+i];
        const base = 481 - .15*(x-840);
        posAt(x, y, (base-y)*sr.k / sr.up.y, end);
        star(end, LIT ? 10 : 16, color, k);
      }
      // Arcs of glints. Keep them within the main floor, behind people.
      for (let i = 0; i < 144; i++) {
        const { x, y, color, k, size } = facets[i];
        posAt(x, y, .084, end);
        quad(end, end, sr.rightFlat, size, sr.toward, size*1.28, color, k, 1);
      }
    }
    geometry.setDrawRange(0, count / 4 * 6);
    // Send only what is drawn. The beams alone are a tenth of the buffer.
    for (const [a, n] of [[position, 3], [tint, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, count*n); a.needsUpdate = true; }
  };
}

// U1: color the sand at the existing plate lookup. No extra pass, canvas
// gradients or plate uploads. Quantize the marks to the beach art's pixels.
export const sandCue = { value: new THREE.Vector2() };
export const sandShader = `
  uniform vec2 sandCue;
  vec3 partySand(vec3 base, vec2 st) {
    vec2 p = floor(st*.5) - floor(vec2(1053.,2238.)*.5); // FIRE in stage space
    if (sandCue.x <= 0. || abs(p.x) > 156. || abs(p.y) > 91.) return base;
    float b = sandCue.y;
    vec2 q = p / vec2(90.,49.);
    float r = length(q);
    vec3 c = base;
    if (r > .56 && r < 1.53) {
      float a = atan(q.y,q.x) - b*.38;
      float band = smoothstep(-.42,.42,sin(a*4.));
      vec3 hue = mix(vec3(1.,.105,.255),vec3(.02,.95,.89),band);
      float d = abs(r-1.);
      float chase = .72 + .28*cos(a*8.+b*1.5);
      float pool = 1.-smoothstep(.0,.37,d);
      float lens = (1.-smoothstep(.02,.066,d))*smoothstep(-.28,.19,cos(32.*a));
      float ripple = step(0.,q.y)*smoothstep(1.,1.05,r)*(1.-smoothstep(1.05,1.4,r));
      ripple *= max(0.,cos(p.y*2.7 + sin(p.x*.22 + b))) * max(0.,cos(a*32.));
      c = mix(base, hue*.76, pool*chase*.76);
      c += hue * (lens*.65 + ripple*.37) * chase;
    }
    // Keep the firelight inside the stump circle. Small sparks climb
    // independently of the mirrored color chase.
    float kick = .5 + .5*cos(b*6.283185);
    vec2 flame = (p+vec2(0.,20.)) / vec2(31.,31.+kick*12.);
    c += vec3(.38,.095,.006) * max(0.,1.-dot(flame,flame)) * (.44+.56*kick);
    if (abs(p.x)<22. && p.y < -18.) {
      float i = floor((p.x+22.)*.25);
      float u = fract(b*.36 + i*.618);
      vec2 ember = vec2(4.*i-20.+sin(i+5.*u),-18.-u*57.);
      c += vec3(1.,.45,.055) * (1.-smoothstep(.5,1.4,length(p-ember))) * sin(3.14159*u);
    }
    vec2 box = (p-vec2(103.,1.))/vec2(48.,19.);
    c = mix(c, vec3(.98,.08,.42), max(0.,1.-dot(box,box)) * (.38+.24*kick));
    return mix(base,c,sandCue.x);
  }`;

// Two cached speaker halos and bright segmented rims in the box cutout.
export function makeBoxLights() {
  return ['#00ffe1', '#ff205a'].map(color => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 32;
    const g = cv.getContext('2d');
    const fill = g.createRadialGradient(16, 16, 2, 16, 16, 16);
    fill.addColorStop(0, color+'be'); fill.addColorStop(1, color+'00');
    g.fillStyle = fill; g.fillRect(0, 0, 32, 32);
    g.fillStyle = color;
    for (let i = 0; i < 10; i++) {
      g.fillRect(15 + Math.round(5*Math.cos(tau*i/10)), 15 + Math.round(5*Math.sin(tau*i/10)), 2, 2);
    }
    return cv;
  });
}
export function lightBox(g, lights) {
  if (!power.value) return;
  g.save();
  for (let i = 0; i < 2; i++) {
    g.globalAlpha = power.value * (.79 + .21*Math.cos(beat*tau + i*Math.PI));
    g.drawImage(lights[i], 22 + i*19, 30 + i*3);
  }
  g.restore();
}
