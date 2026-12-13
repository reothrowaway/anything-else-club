// U1. One silent cue for both rooms. Keep the 118 BPM clock running through a
// camera move or a show. Only the local lights pulse, never the exposure.
import * as THREE from 'three';

const cyan = [.01, 1.18, 1.42], blue = [.025, .09, 1.18], pink = [1.32, .012, .54];
const gold = [1.48, .47, .085], violet = [.5, .012, 1.21];
const palette = [cyan, blue, violet, pink, gold, pink, violet, blue];
const tau = 2 * Math.PI;
export const power = { value: 0 };
export const tiles = { value: new Float32Array(48 * 3) };
let beat = 0;

export function stepParty(t, dt, enabled, quickdraw) {
  // Fade the floor grade, returns, beams and crowd together before the duel.
  const rate = quickdraw ? -1 / .3 : enabled ? 1.6 : -1.6;
  power.value = Math.max(0, Math.min(1, power.value + dt * rate));
  beat = t * 118 / 60000;
  sandCue.value.set(window.Beach?.ending?.active ? 0 : power.value, beat);
  if (!power.value || window.Beach?.clubHidden) return;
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

// Uplight on the cutouts, applied before premultiplication. Leave the gold
// costume, rings, speech, name plates and the sunset sequence alone.
export function wash(out, x, y, skip) {
  if (!power.value || skip) return out.setScalar(0);
  const sand = y > 1080;
  const u = sand ? (x - 1053) / 305 : (x - 657) / 495;
  const v = sand ? (y - 2238) / 164 : (y - 655) / 236;
  const k = power.value * Math.max(0, 1 - u*u - v*v);
  const phase = beat*1.54 - u*7 + v*3;
  const mix = .5 + .5*Math.sin(phase);
  if (sand) return out.set(.105*mix, .084*(1-mix), .036).multiplyScalar(k);
  return out.set(.37*mix, .31*(1-mix), .24).multiplyScalar(k);
}

// The six shafts, lens flares, pools and mirror facets share one draw. Build
// the ribbons between the actual lamp positions and marks on the floor.
export function makeRig(scene, emitters, posAt, sr) {
  const lamps = emitters.filter(e => /^Truss\.\d\.\d\.Head$/.test(e.node))
    .sort((a, b) => a.node.localeCompare(b.node))
    .map(e => new THREE.Vector3().fromArray(e.parts[0].position));
  const geometry = new THREE.BufferGeometry();
  const capacity = 3 * lamps.length + 4 + 24 + 144;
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
  const material = new THREE.ShaderMaterial({
    uniforms: { gain: power }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    forceSinglePass: true, blending: THREE.AdditiveBlending, premultipliedAlpha: true,
    vertexShader: `attribute vec4 tint; varying vec4 colorKind; varying vec2 p;
      void main() {
        p = uv; colorKind = tint;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `uniform float gain; varying vec4 colorKind; varying vec2 p;
      void main() {
        float r2 = dot(p,p);
        float light = exp(-4.5*r2) * (1.-smoothstep(.72,1.,r2));
        if (colorKind.a > 1.5) {
          float v = p.y * .5 + .5;
          float x = abs(p.x) / (.095 + .905*v);
          float cone = (1.-smoothstep(.42,.88,x)) * (.67 + .33*exp(-4.*x*x));
          light = (.51*cone + .49*exp(-12.*x*x)) * (1.-.63*v) * smoothstep(0.,.23,1.-v);
        } else if (colorKind.a > .5) {
          light += exp(-62.*r2) * 2. + .56*exp(-52.*abs(p.x*p.y)-3.*r2);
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
  let count;
  function quad(a, b, x, halfWidth, y, halfHeight, color, strength, kind) {
    for (let i = 0; i < 4; i++) {
      const p = i < 2 ? a : b, w = i & 1 ? halfWidth : -halfWidth, h = i < 2 ? -halfHeight : halfHeight;
      position.setXYZ(count, p.x + w*x.x + h*y.x, p.y + w*x.y + h*y.y, p.z + w*x.z + h*y.z);
      tint.setXYZW(count++, color[0]*strength, color[1]*strength, color[2]*strength, kind);
    }
  }
  function star(p, size, color, k) {
    quad(p, p, sr.right, size * sr.k, sr.up, size * sr.k, color, k, 1);
  }
  return function rig(visible, dots) {
    // Warm the material on the first frame even when the setting is off.
    if (!power.value || !visible) { mesh.visible = count == null; count = 0; geometry.setDrawRange(0, 0); return; }
    mesh.visible = true;
    count = 0;
    for (let i = 0; i < lamps.length; i++) {
      const lamp = lamps[i], [mx, my, color] = marks[i % marks.length];
      const x = mx + (i < 3 ? 1 : -1)*53*Math.sin(beat*tau/8 + i*.28);
      const y = my + 20*Math.sin(beat*tau/12 + i*.48);
      posAt(x, y, .085, end);
      side.crossVectors(delta.subVectors(end, lamp), sr.d).normalize();
      const k = .68 + .16 * Math.cos(beat * Math.PI + i * 1.8);
      quad(lamp, end, side, 2.32, sr.up, 0, color, k, 2);
      quad(end, end, sr.rightFlat, 2.35, sr.toward, 2.6, color, .69*k, 0);
      star(lamp, 33, color, 1.5*k);
    }
    if (dots) {
      star(ball, 78, violet, .31 + .08*Math.cos(beat*Math.PI));
      for (let i = 0; i < 3; i++) {
        const a = beat*1.6 + tau*i/3;
        end.copy(ball).addScaledVector(sr.right, .42*Math.cos(a)).addScaledVector(sr.up, .35*Math.sin(a));
        star(end, 22, i === 1 ? pink : cyan, .74 + .32*Math.sin(a));
      }
      // The rear wall runs from the DJ stairs toward the bar. Let the top
      // facets run up the masonry in small clusters, separate from the floor.
      for (let i = 0; i < 24; i++) {
        const a = beat*.42 + (i % 8)*tau/8 + Math.floor(i/8)*.12;
        const x = 888 + (213 + i*3)*Math.cos(a), y = 321 + 120*Math.sin(a) - i%3*14;
        const base = 481 - .15*(x-840);
        posAt(x, y, (base-y)*sr.k / sr.up.y, end);
        star(end, 16, i % 2 ? pink : cyan, .81 + .31*Math.cos(beat*2 + i));
      }
      // Arcs of glints. Keep them within the main floor, behind people.
      for (let i = 0; i < 144; i++) {
        const row = i % 6, a = beat*.24 + (i-row)*tau/144 + row*.067;
        const radius = 108 + 47*row;
        const x = 882 + Math.cos(a)*radius*1.52, y = 605 + Math.sin(a)*radius*.56;
        const k = .5 + .5*Math.sin(beat*2.7 + i*7.7);
        posAt(x, y, .084, end);
        const size = .21 + .25*k;
        quad(end, end, sr.rightFlat, size, sr.toward, size*1.28, i % 4 < 2 ? cyan : pink, .22 + 1.07*k*k, 1);
      }
    }
    geometry.setDrawRange(0, count / 4 * 6);
    position.needsUpdate = tint.needsUpdate = true;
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
