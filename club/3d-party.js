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
  power.value = quickdraw ? 0 : Math.max(0, Math.min(1, power.value + (enabled ? 1 : -1) * dt * 1.6));
  if (!power.value) return;
  beat = t * 118 / 60000;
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
  return out.set(.37*mix, .31*(1-mix), sand ? .11 : .24).multiplyScalar(k);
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
          float x = p.x / (.16 + .84*v);
          light = (.34*exp(-5.*x*x) + .66*exp(-36.*x*x)) * (1.-.84*v) * smoothstep(0.,.16,1.-v);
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
  const colors = [cyan, pink, violet, cyan, pink, gold];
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
      const lamp = lamps[i], j = i % 3, dir = i < 3 ? 1 : -1;
      const s = Math.sin(beat * tau / 8 + i * .38);
      const x = 660 + dir * (54 + 85*s - j*62);
      const y = (i < 3 ? 699 : 661) + (j-1)*81 + 22*Math.sin(beat*tau/12 + i*.65);
      posAt(x, y, .085, end);
      side.crossVectors(delta.subVectors(end, lamp), sr.d).normalize();
      const k = .76 + .22 * Math.cos(beat * Math.PI + i * 1.8);
      quad(lamp, end, side, 1.55, sr.up, 0, colors[i], 1.25*k, 2);
      quad(end, end, sr.rightFlat, 2.1, sr.toward, 2.1, colors[i], .62*k, 0);
      star(lamp, 30, colors[i], 1.15*k);
    }
    if (dots) {
      star(ball, 44, violet, .31);
      for (let i = 0; i < 3; i++) {
        const a = beat*1.6 + tau*i/3;
        end.copy(ball).addScaledVector(sr.right, .36*Math.cos(a)).addScaledVector(sr.up, .28*Math.sin(a));
        star(end, 15, i === 1 ? pink : cyan, .6 + .5*Math.sin(a));
      }
      // The rear wall runs from the DJ stairs toward the bar. Let the top
      // facets run up the masonry in small clusters, separate from the floor.
      for (let i = 0; i < 24; i++) {
        const a = beat*.31 + (i % 8)*tau/8 + Math.floor(i/8)*.1;
        const x = 910 + (162 + i*2)*Math.cos(a), y = 334 + 121*Math.sin(a) - i%3*13;
        const base = 481 - .15*(x-840);
        posAt(x, y, (base-y)*sr.k / sr.up.y, end);
        star(end, 8, i % 2 ? pink : cyan, .34 + .24*Math.cos(beat*2 + i));
      }
      // Arcs of tiny glints. Keep them within the main floor, behind people.
      for (let i = 0; i < 144; i++) {
        const row = i % 6, a = beat*.19 + (i-row)*tau/144 + row*.067;
        const radius = 108 + 47*row;
        const x = 882 + Math.cos(a)*radius*1.52, y = 605 + Math.sin(a)*radius*.56;
        const k = .5 + .5*Math.sin(beat*2.7 + i*7.7);
        posAt(x, y, .084, end);
        const size = .14 + .17*k;
        quad(end, end, sr.rightFlat, size*1.35, sr.toward, size, i % 4 < 2 ? cyan : pink, .14 + .75*k*k, 1);
      }
    }
    geometry.setDrawRange(0, count / 4 * 6);
    position.needsUpdate = tint.needsUpdate = true;
  };
}

// U1: the beach plate is painted at half stage resolution. Broken arcs of
// lantern light circle the fire, with a second, fainter pass on the wet sand.
function glow(g, x, y, w, h, color) {
  g.save();
  g.translate(x, y); g.scale(w, h);
  const fill = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  fill.addColorStop(0, color); fill.addColorStop(1, color + '00');
  g.fillStyle = fill; g.fillRect(-1, -1, 2, 2);
  g.restore();
}
export function lightSand(g, x, y) {
  if (!power.value) return;
  const kick = .5 + .5*Math.cos(tau*beat);
  g.save();
  g.translate(x, y);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = power.value * (.48 + .25*kick);
  glow(g, 0, -10, 87, 47, '#ff5310');
  glow(g, 0, -23, 22, 23 + kick*11, '#ff9615');
  glow(g, 102, -3, 43, 21, '#ff316c');
  for (let i = 0; i < 32; i++) {
    const a = i*tau/32 + beat*.35;
    const color = i % 8 < 3 ? '#25f6ff' : i % 8 < 6 ? '#ff2685' : '#ff9221';
    const px = Math.round(88*Math.cos(a)), py = Math.round(49*Math.sin(a));
    const k = .65 + .35*Math.sin(beat*Math.PI - i*.83);
    g.globalAlpha = power.value * .62*k;
    glow(g, px, py, 18, 9, color);
    g.fillStyle = color;
    g.fillRect(px-3, py-1, 6, 2);
    if (py > 0) for (let j = 1; j <= 9; j++) {
      g.globalAlpha = power.value * .32*k*(1-j/10);
      g.fillRect(px-3 + Math.round(3*Math.sin(i+j*3)), py+j*2, 7, 1);
    }
  }
  for (let i = 0; i < 18; i++) {
    const f = (beat*.39 + i*.618) % 1;
    g.globalAlpha = power.value * Math.sin(Math.PI*f);
    g.fillStyle = i % 2 ? '#ffba32' : '#ff611d';
    g.fillRect(Math.round(12*Math.cos(i*13) + 10*f*Math.sin(i + 6*f)), -18-Math.round(52*f), 1, 2);
  }
  g.restore();
}
export function lightBox(g) {
  if (!power.value) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 2; i++) {
    g.globalAlpha = power.value * (.68 + .27*Math.cos(beat*tau + i*Math.PI));
    const color = i ? '#ff207b' : '#16caff';
    glow(g, 38 + i*19, 46 + i*3, 10, 9, color);
    g.fillStyle = color;
    g.fillRect(37 + i*19, 45 + i*3, 3, 3);
  }
  g.restore();
}
