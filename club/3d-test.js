// 3D test of the club (owner, 10 Dec 2026): the room drawn live with three.js from a glTF of the club scene; chatters
// from real DGG and Kick chat walk the club's own walk area (scene.json) as emote cutouts standing in the 3D room.
// Proof of concept: no shows, jannies, panel or director. See 3d-test.html for the address options and keys.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { emoteTexture as animatedEmote, release as releaseEmote, tickEmotes, emoteStats } from './3d-emotes.js';
import { makeScreen } from './3d-screen.js';
import { makeLife } from './3d-life.js';

const q = new URLSearchParams(location.search);
const W = 1920, H = 1080;
const PX = Math.max(1, Math.min(4, Number(q.get('px')) || 2));
const MAX = Math.max(1, Math.min(150, Number(q.get('max')) || 40));
const MODEL = q.get('model') || '/club/art/club3d-b/club.glb';
const DIR = MODEL.slice(0, MODEL.lastIndexOf('/') + 1);
const SCENE_JSON = q.get('scene') || '/club/art/pack-m/scene.json';
// the M36 export's lights and emission come out far too bright in three.js (Blender watts as candela, emission x8):
// scaled to what looked like the club at night on 10 Dec 2026
const LIGHT_K = Number(q.get('light')) || 0.003, GLOW_K = Number(q.get('glow')) || 0.04;

const stage = document.getElementById('stage');
const canvas = document.getElementById('gl');
const labels = document.getElementById('labels');
const msg = document.getElementById('msg');
const help = document.getElementById('help');
const fit = () => { const k = Math.min(innerWidth / W, innerHeight / H); stage.style.transform = `translate(${(innerWidth - W * k) / 2}px, ${(innerHeight - H * k) / 2}px) scale(${k})`; };
addEventListener('resize', fit); fit();

// ---------- renderer: drawn at 960x540 (px=2) and scaled up with hard pixels, like the club's art ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: PX === 1, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W / PX, H / PX, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = Number(q.get('exposure')) || 1;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070512);

let pageCam = new THREE.PerspectiveCamera(30, W / H, 0.05, 2000);   // the club page's fixed camera (orthographic for the club: applyCamera)
const flyCam = new THREE.PerspectiveCamera(60, W / H, 0.05, 2000);
let cam = pageCam, mode = 'page';

// ---------- model ----------
const loader = new GLTFLoader();
const draco = new DRACOLoader(); draco.setDecoderPath('/club/vendor/three/addons/libs/draco/');
loader.setDRACOLoader(draco);
loader.setMeshoptDecoder(MeshoptDecoder);
const getJson = async (u) => { try { const r = await fetch(u, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; } };

let room = null, meshes = [], center = new THREE.Vector3(), pmrem = null, envRT = null;
let useBakedLight = false;

function applyCamera(c, gltfCam) {
  // camera.json (Astra M36): position + rotation in glTF axes, vertical fov or ortho size, Blender lens shift
  if (c && c.type === 'ortho' && c.ortho_width && c.ortho_height) {
    // the club's camera is orthographic (M36: ortho_width x ortho_height world units at 16:9)
    const ow = c.ortho_width / 2, oh = c.ortho_height / 2;
    pageCam = new THREE.OrthographicCamera(-ow, ow, oh, -oh, c.near || 0.1, c.far || 400);
    if (cam !== flyCam) cam = pageCam;
  }
  if (c) {
    const p = c.position || c.location;
    if (p) pageCam.position.fromArray(p);
    const r = c.quaternion || c.rotation_quaternion || c.rotation;
    if (Array.isArray(r) && r.length === 4) pageCam.quaternion.fromArray(r);   // x, y, z, w
    else if (Array.isArray(r) && r.length === 3) pageCam.rotation.set(r[0], r[1], r[2], 'XYZ');
    const fov = c.yfov_deg ?? c.fov_y_deg ?? c.vertical_fov_deg ?? (c.yfov != null ? THREE.MathUtils.radToDeg(c.yfov) : null);
    if (fov && pageCam.isPerspectiveCamera) pageCam.fov = fov;
    if (c.near) pageCam.near = c.near;
    if (c.far) pageCam.far = c.far;
    const sx = Number(c.shift_x) || 0, sy = Number(c.shift_y) || 0;   // Blender: fractions of the larger side
    if ((sx || sy) && pageCam.isPerspectiveCamera) pageCam.setViewOffset(W, H, sx * W, -sy * W, W, H);
    if (Array.isArray(c.world_background_linear)) scene.background = new THREE.Color().setRGB(...c.world_background_linear, THREE.LinearSRGBColorSpace);
    if (c.view_transform === 'Standard' && !q.get('tone')) renderer.toneMapping = THREE.NoToneMapping;   // as the source renders
  } else if (gltfCam) {
    gltfCam.updateWorldMatrix(true, false);
    gltfCam.getWorldPosition(pageCam.position);
    gltfCam.getWorldQuaternion(pageCam.quaternion);
    if (gltfCam.isPerspectiveCamera) pageCam.fov = gltfCam.fov;
  } else {
    // no camera came with the model: look at it from the front and above
    const box = new THREE.Box3().setFromObject(room), size = box.getSize(new THREE.Vector3());
    box.getCenter(center);
    pageCam.position.copy(center).add(new THREE.Vector3(0, size.y * 0.8 + size.x * 0.25, size.z * 0.5 + size.x * 0.7));
    pageCam.lookAt(center);
  }
  if (pageCam.isPerspectiveCamera) pageCam.aspect = W / H;
  pageCam.updateProjectionMatrix();
  pageCam.updateMatrixWorld(true);
}

function addLights(list) {
  // lights glTF can't carry (area lights, emitters), as points: { position, color, power/intensity, radius }
  for (const l of Array.isArray(list) ? list : list?.lights || []) {
    const p = l.position || l.location; if (!Array.isArray(p)) continue;
    const col = Array.isArray(l.color) ? new THREE.Color().setRGB(l.color[0], l.color[1], l.color[2]) : new THREE.Color(l.color || '#ffffff');
    const watts = Number(l.power_w ?? l.power ?? l.watts) || 0;
    const light = new THREE.PointLight(col, Number(l.intensity_cd ?? l.intensity) || watts / 4 / Math.PI * 683 / 100 || 5, Number(l.range) || 0, 2);
    light.position.fromArray(p);
    scene.add(light);
  }
}

// the room's own reflections: one cube capture from the middle of the club, used as every material's environment,
// so the shiny floor, bar and glass mirror the neon (the club's "exaggerated reflections" look, approximated)
function captureReflections() {
  if (q.get('refl') === '0' || !room) return;
  if (useBakedLight) {
    for (const plane of mirrors.values()) updateMirror(plane, cam);
    return;
  }
  const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
  const cube = new THREE.CubeCamera(0.05, 2000, rt);
  cube.position.copy(center).add(new THREE.Vector3(0, 1.4, 0));
  scene.add(cube);
  const vis = []; for (const w of walkers.values()) { vis.push(w.sprite.visible); w.sprite.visible = false; }
  scene.environment = null;
  cube.update(renderer, scene);
  let i = 0; for (const w of walkers.values()) w.sprite.visible = vis[i++];
  pmrem ||= new THREE.PMREMGenerator(renderer);
  envRT?.dispose();
  envRT = pmrem.fromCubemap(rt.texture);
  scene.environment = envRT.texture;
  scene.remove(cube); rt.dispose();
  room.traverse((o) => {
    for (const m of [].concat(o.material || [])) {
      if (!m.isMeshStandardMaterial) continue;
      m.envMapIntensity = m.roughness < 0.35 ? 2.2 : 0.6;   // over the top on the glossy surfaces, on purpose
      m.needsUpdate = true;
    }
  });
}

// Each target contains an actual oblique-clipped view of the static room.
// Keep it while the camera is parked. Moving cameras refresh one plane at
// a time; the last capture still projects at its original world coordinates.
const mirrors = new Map(), mirrorInputs = [];
const emptyMirror = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
emptyMirror.needsUpdate = true;
let nextMirror = 0, lastMirrorTime = 0;
const mirrorClock = { value: 0 };
const captureHeight = { value: -100 };
const spillTarget = new THREE.WebGLRenderTarget(1024, 1280, { depthBuffer: false });
let spillScene, spillShader;
const spillCamera = new THREE.Camera();
const spillEye = new THREE.Vector3(), spillDir = new THREE.Vector3();

// Draw a small quad per fixture into one top-down light texture. The long
// lobe points from the source toward the viewer, like the return on rough
// wet pavement. Nearby tiles share the softer pool at the foot of the lamp.
function makeFixtureField(emitters) {
  const pos = [], color = [], shape = [], coords = [];
  function lobe(part, tint, width, length, power, pool) {
    for (const [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]) {
      coords.push(u,v);
      pos.push(...part.position);
      color.push(...tint.map(c => c * power));
      shape.push(width*.80,length,pool);
    }
  }
  // The Cycles source places its glossy-ray-only apertures in layout units
  // (m10_reflections.py). Register their feet on the receiving planes once.
  // Widths and lengths thereafter live in the room and turn with the view.
  const ray = new THREE.Raycaster(), foot = new THREE.Vector3();
  const axis = pageCam.getWorldDirection(new THREE.Vector3());
  const perPixel = (pageCam.right - pageCam.left) / W;
  function aperture(x,y,w,h,hex,power,height,pool=.12) {
    ray.setFromCamera(new THREE.Vector2(2*x/W-1,1-2*y/H),pageCam);
    ray.ray.at((height-ray.ray.origin.y)/ray.ray.direction.y,foot);
    lobe({position:foot.toArray()},new THREE.Color(hex).toArray(),w*perPixel,
      h*perPixel/Math.abs(axis.y),power,pool);
  }
  const roadLamps = [[73,705],[269,955],[549,1008],[1282,868],[1815,759],[741,895],
    [893,869],[1041,838],[1218,810],[1437,768],[1573,742],[1707,714]];
  roadLamps.forEach(([x,y],i) => {
    const warm = i < 5 || (i >= 6 && i <= 8);
    aperture(x,y,i<5?36:29,i<5?294:275,warm?0xffcc9a:0xff72ce,warm?2.45:1.75,-.36,.23);
    if (i<5 || i===6 || i===7) aperture(x-13,y+10,21,220,0xf45bbb,.68,-.36);
  });
  for (const [x,y] of [[824,899],[1660,763]]) aperture(x,y,39,203,0x68d4ff,1.9,-.36);
  // M41: the left street (0-280, 650-1000) has several orange and pink returns from the west wall's lit windows and
  // its lamps in the target; pass 3 had one
  for (const [x,y,w,h,col,k] of [[132,792,22,170,0xffa25a,1.55],[164,852,20,150,0xfc5ccf,1.25],[104,748,18,120,0xff7ad0,.95],
    [226,905,20,120,0xffb070,1.1],[268,968,26,110,0xffc890,1.6]]) aperture(x,y,w,h,col,k,-.36);
  for (const [x,y] of [[577,941],[1385,792]]) aperture(x,y,21,153,0xfc60d9,1.15,-.36);
  for (const [x,y] of [[287,566],[813,466]]) {
    aperture(x-4,y,22,105,0xffac6e,1.7,.008);
    aperture(x+18,y,20,110,0x49dfff,1.55,.008);
    aperture(x-20,y,22,113,0xfc39ba,.75,.008);   // M39: less pink at the doors (the target's door returns are cyan and amber)
  }
  // M40: under the booths the target's returns are hot pink, candle amber and cyan; the violet one is weaker
  // (M42: the candle amber stronger, the target's 141,105,166 under the booth)
  for (const [x,y,w,h,col,k] of [[1360,533,29,116,0x9175fa,.65],[1511,530,23,106,0x56e3fc,1.0],
    [1474,541,25,104,0xffb65f,2.0],[1490,548,18,80,0xffc070,1.0],[1458,535,28,110,0xfa47cf,1.20],[1658,587,22,87,0x67c9fd,.95]]) {
    aperture(x,y,w,h,col,k,.008);
  }
  // M42: the bar platform's globe lamps: amber and pink columns on the floor left of the stairs (the target's 123,76,153
  // at 1000-1070, 500-580) and weaker ones under the stairs' globes
  for (const [x,y,w,h,col,k] of [[1017,478,30,112,0xffb060,1.7],[1001,482,22,100,0xff5ccf,1.15],[1036,486,16,86,0xff8ac0,.8],
    [1118,515,22,60,0xffb468,.55],[1280,512,22,60,0xffb468,.5]]) aperture(x,y,w,h,col,k,.008);
  for (const {node, parts} of emitters) {
    const lamp = /^Lantern\.(\d+)\.Glass$/.exec(node);
    if (lamp) {
      const id = Number(lamp[1]);
      const globe = parts.reduce((a,b) => a.position[1] > b.position[1] ? a : b);
      // M40: the balustrade globes return amber (the target's), weaker than M39's pale lavender columns
      if (id > 12) lobe(globe, [1.0, .52, .16], .47, 4.7, .32, .10);
    } else if (/^Truss\.\d\.\d\.Head$/.test(node)) {
      lobe(parts[0], parts[0].color_linear, .58, 4.7, .90, .43);
    } else if (/^Bay\.Shimmer\./.test(node)) {
      const part = parts.reduce((a,b) => a.strength > b.strength ? a : b);
      lobe(part, part.color_linear, .60, 9.5, 1.15, .16);
    } else if (/^Dance tile .*row 6 col/.test(node)) {
      // M40: vivid pink and cyan returns under the dance floor's front edge (weaker than pass 1's mirror image)
      const c = parts[0].color_linear, m = Math.max(...c, 1e-4);
      // (M42: stronger, the target's front-edge reflection 86,60,143 at 520-940, 730-800)
      lobe(parts[0], c.map((v) => (v / m) ** 1.6 * m), .48, 3.9, 2.7, .07);
    }
  }
  const geo = new THREE.BufferGeometry();
  for (const [name,data,size] of [['position',pos,3],['tint',color,3],['shape',shape,3],['uv',coords,2]])
    geo.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  spillShader = new THREE.ShaderMaterial({
    uniforms: { eye: {value:new THREE.Vector3()}, direction: {value:new THREE.Vector3()}, perspective: {value:false} },
    side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 tint, shape;
      uniform vec3 eye, direction; uniform bool perspective;
      varying vec3 vTint, vShape; varying vec2 offset;
      void main() {
        vec2 delta = perspective ? eye.xz - position.xz : direction.xz;
        vec2 axis = delta / max(.0001,length(delta));
        offset = vec2((uv.x-.5)*8.*shape.x, mix(-2.,shape.y,uv.y));
        vec2 world = position.xz + offset.x*vec2(axis.y,-axis.x) + offset.y*axis;
        gl_Position = vec4(world.x/32., (world.y-2.)/40., 0., 1.);
        vShape = shape; vTint = tint;
      }`,
    fragmentShader: `varying vec3 vTint,vShape; varying vec2 offset;
      void main() {
        float y = clamp(offset.y/vShape.y,0.,1.);
        // M39: narrower, flat-topped columns with a hard edge (the receivers cut them into pixel columns)
        float w = vShape.x * (.34 + .30 * sqrt(y));
        float cross = offset.x/w;
        float stripe = (1. - smoothstep(.55, 1., abs(cross))) * smoothstep(-.4,.65,offset.y) * pow(1.-y,1.05) * 1.25;
        float pool = vShape.z * exp(-dot(offset,offset)*1.6);
        // Store with headroom so the red channel of a gold lamp does not
        // clip first and turn the blended return white.
        gl_FragColor = vec4(.32*vTint*(stripe + pool),1.);
      }`
  });
  const quads = new THREE.Mesh(geo, spillShader);
  quads.frustumCulled = false;
  spillScene = new THREE.Scene();
  spillScene.background = new THREE.Color(0);
  spillScene.add(quads);
}

function updateFixtureField(camera) {
  if (!spillScene) return;
  camera.getWorldDirection(spillDir).negate();
  camera.getWorldPosition(spillEye);
  if (Math.hypot(spillDir.x, spillDir.z) > 1e-4) streakAxis.value.set(spillDir.x, spillDir.z).normalize();
  const u = spillShader.uniforms, perspective = camera.isPerspectiveCamera;
  if (u.perspective.value === perspective && spillDir.distanceToSquared(u.direction.value) < .0001 &&
      (!perspective || spillEye.distanceToSquared(u.eye.value) < .01)) return;
  u.perspective.value = perspective;
  u.eye.value.copy(spillEye);
  u.direction.value.copy(spillDir);
  renderer.setRenderTarget(spillTarget);
  renderer.render(spillScene, spillCamera);
  renderer.setRenderTarget(null);
}

// M39: coloured light pools on the club floor, placed by page pixel like the target (truss heads, the frog's spot,
// the dance floor's own spill). x, y = page pixel of the pool's middle, r = radius in page pixels across, linear colour.
function setupFloorPools() {
  const list = [
    [898, 592, 60, [.10, .08, .40], .70],   // right truss: blue-violet spot on the floor
    [893, 590, 32, [.42, .05, .38], .60],   //   its magenta middle
    // (M42: the left truss and the frog's pool stronger: pass 4's darker grade had all but erased the frog's purple
    // pool, 94,70,143 against the target's 127,79,169)
    [322, 688, 56, [.10, .10, .34], .55],   // left truss: blue-violet
    [366, 702, 66, [.50, .05, .42], 1.15],  // the frog's spotlight (the target's pool is about 130 px across)
    [366, 702, 36, [.30, .10, .30], 1.20],  //   its hot middle
    // M40: the dance floor's front-right spill disc (738,736) is gone: it read as a stain; the tiles' own
    // returns under that edge (row 6 lobes in the fixture field) carry the colour instead
    [600, 560, 130, [.07, .02, .07], 1.0]   //   back edge (magenta)
  ];
  const perPixel = (pageCam.right - pageCam.left) / W, ray = new THREE.Raycaster(), hit = new THREE.Vector3();
  const pos = [], cols = [];
  for (const [x, y, r, c, k] of list) {
    ray.setFromCamera(new THREE.Vector2(2 * x / W - 1, 1 - 2 * y / H), pageCam);
    ray.ray.at((.008 - ray.ray.origin.y) / ray.ray.direction.y, hit);
    pos.push(new THREE.Vector4(hit.x, hit.y, hit.z, r * perPixel));
    cols.push(new THREE.Vector3(c[0] * k, c[1] * k, c[2] * k));
  }
  while (pos.length < POOLS) { pos.push(new THREE.Vector4(0, 0, 0, 0)); cols.push(new THREE.Vector3()); }
  floorPools.value = pos; floorPoolColors.value = cols;
}

function mirrorAt(height) {
  if (mirrors.has(height)) return mirrors.get(height);
  const reflector = new Reflector(new THREE.BufferGeometry(), {
    textureWidth: 768, textureHeight: 432, multisample: 0
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = height + .014;
  reflector.updateMatrixWorld();
  const plane = { reflector, project: new THREE.Matrix4(), view: new THREE.Matrix4(), lens: new THREE.Matrix4() };
  reflector.getRenderTarget().texture.magFilter = THREE.NearestFilter;
  mirrors.set(height, plane);
  return plane;
}

function updateMirror(plane, camera) {
  const r = plane.reflector;
  if (camera.position.y <= r.position.y) return;
  // The target being written must never be sampled by another copy of a
  // shared material. Capture the underlying baked color on those surfaces.
  for (const input of mirrorInputs) input.map.value = emptyMirror;
  const mirrorCamera = r.getReflectionCamera(camera);
  mirrorCamera.layers.disable(2); // walkers stay live above the static reflection
  captureHeight.value = r.position.y;
  r.onBeforeRender(renderer, scene, camera);
  captureHeight.value = -100;
  plane.project.copy(r.material.uniforms.textureMatrix.value).multiply(r.matrixWorld.clone().invert());
  plane.view.copy(camera.matrixWorld);
  plane.lens.copy(camera.projectionMatrix);
  for (const input of mirrorInputs) input.map.value = input.plane.reflector.getRenderTarget().texture;
}

function updateMovingMirrors(now) {
  if (!mirrors.size || now - lastMirrorTime < 55) return;
  cam.updateMatrixWorld();
  const planes = [...mirrors.values()];
  for (let i = 0; i < planes.length; i++) {
    const plane = planes[nextMirror++ % planes.length];
    if (plane.view.equals(cam.matrixWorld) && plane.lens.equals(cam.projectionMatrix)) continue;
    updateMirror(plane, cam);
    lastMirrorTime = now;
    break;
  }
}

// M39 (pass 2): only bright sources streak. The mirror is read through a bright-pass and smeared down the screen in
// a few nearest-texel taps, and both it and the fixture field are cut into world-anchored columns (across the view
// direction) with their own breaks, so the returns read as narrow, separate, pixel-stepped columns with dark floor or
// street between them and no horizontal banding. The club floor gets its violet tone and the coloured light pools
// (dance floor spill, trusses, frog spot) from `floorPools`.
const streakAxis = { value: new THREE.Vector2(0, 1) };
const POOLS = 12;
const floorPools = { value: Array.from({ length: POOLS }, () => new THREE.Vector4()) };
const floorPoolColors = { value: Array.from({ length: POOLS }, () => new THREE.Vector3()) };
// (M42 tuning helper while matching: a number from the address, else the default; written into the shaders)
const TUNE = (k, d) => { const v = Number(q.get('t_' + k)); return (Number.isFinite(v) && q.has('t_' + k) ? v : d).toFixed(4); };
const HASH = `float clubHash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }`;
function prepareWetSurfaces() {
  const families = [
    { match: /^Violet floor/, height: .008, gain: .95, ripple: 0, floor: true, taps: 9, step: .0105, column: 1. },
    { match: /^Wet asphalt/, height: -.36, gain: .80, ripple: 0, street: true, taps: 9, step: .0125, column: 1. },
    { match: /^(Ocean Drive .*sidewalk|Side street .*tiled return)/, height: -.36, gain: .30, ripple: 0, sidewalk: true, taps: 6, step: .009, column: 1. },
    { match: /^Biscayne .*skyline$/, height: -1.5, gain: 1.05, ripple: 1.8, water: true, taps: 3, step: -TUNE('ws', .009), column: 0. },
    // M40: the shimmer strips cover most of the visible bay: they get the water's own treatment (navy base, the
    // skyline's mirror image on the ripple crests, yellow glints) and keep a little of their own colour
    { match: /^Bay\.Shimmer\./, height: -1.5, gain: 1.05, ripple: 1.8, water: true, shimmer: true, taps: 3, step: -TUNE('ws', .009), column: 0. }
  ];
  for (const mesh of meshes) {
    const names = [mesh.userData.name, mesh.parent?.userData.name].filter(Boolean);
    const f = families.find(group => names.some(name => group.match.test(name)));
    if (!f) continue;
    const plane = mirrorAt(f.height);
    // M40: one wet material per family and source material, so the twenty shimmer strips stay one merged draw
    f.made ||= new Map();
    if (f.made.has(mesh.material)) { mesh.material = f.made.get(mesh.material); continue; }
    const base = mesh.material;
    const mat = base.clone();
    f.made.set(base, mat);
    const map = { value: emptyMirror };
    mirrorInputs.push({ map, plane });
    mat.customProgramCacheKey = () => 'wet3-' + f.gain + (f.floor ? '-floor' : '') + (f.water ? '-water' : '') + (f.sidewalk ? '-walk' : '') + (f.street ? '-street' : '') + (f.shimmer ? '-shim' : '');
    mat.onBeforeCompile = shader => {
      shader.uniforms.clubMirror = map;
      shader.uniforms.clubSpill = { value: spillTarget.texture };
      shader.uniforms.clubProject = { value: plane.project };
      shader.uniforms.clubTime = mirrorClock;
      shader.uniforms.clubAxis = streakAxis;
      shader.uniforms.clubPools = floorPools;
      shader.uniforms.clubPoolColors = floorPoolColors;
      shader.vertexShader = 'varying vec3 clubWorld;\n' + shader.vertexShader.replace(
        '#include <project_vertex>', '#include <project_vertex>\n clubWorld = (modelMatrix * vec4(transformed, 1.)).xyz;');
      shader.fragmentShader = `varying vec3 clubWorld;
        uniform sampler2D clubMirror, clubSpill;
        uniform mat4 clubProject;
        uniform float clubTime;
        uniform vec2 clubAxis;
        ${f.water ? BAY_BANDS : ''}
        ${f.floor ? `uniform vec4 clubPools[${POOLS}]; uniform vec3 clubPoolColors[${POOLS}];` : ''}
        ${HASH}
        ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
          vec4 mirrorCoord = clubProject * vec4(clubWorld, 1.);
          vec2 uv = mirrorCoord.xy / mirrorCoord.w;
          // columns across the view direction (about two native pixels wide at the page camera), each with its
          // own strength and its own breaks along the streak: world-anchored, so they hold still when the camera moves
          vec2 across = vec2(clubAxis.y, -clubAxis.x);
          float acrossW = dot(clubWorld.xz, across);
          float along = dot(clubWorld.xz, clubAxis);
          ${f.street ? `
          // M40: the street's returns are broad bands with a horizontal wobble (the target's), not thin barcode
          // columns: rows one native pixel deep, each shifted sideways by a slow two-sine wobble plus its own random
          // step (per streak band), cut into wide columns with only a gentle strength change; the per-row strength
          // change is random, so no horizontal bands
          float row = floor(along * 9.);
          float band = floor(acrossW * .9);
          float jit = (.55 * sin(row * .61 + band * 2.3) + .45 * sin(row * 1.37 + band * 5.1)) * .20
                    + (clubHash(row * 3.31 + band * 7.7) - .5) * .24;
          float col = floor((acrossW + jit) * 3.);
          float colRand = clubHash(col * 1.37 + 3.1);
          float colGain = (.80 + .32 * colRand) * mix(.84, 1., clubHash(row * 5.7 + band * 1.3));` : `
          float col = floor(acrossW * 9.5);
          float colRand = clubHash(col * 1.37 + 3.1);
          // rows about two native pixels deep, each shifted sideways by its own random amount: the jagged,
          // pixel-stepped edge of a return on wet ground (random per row and streak, so no coherent waves)
          float row = floor(along * ${f.floor ? '8.' : '4.5'});
          float jit = (clubHash(row * 3.31 + floor(acrossW * 1.1) * 7.7) - .5) * .55 * ${f.column.toFixed(2)};
          // M41: the club floor's returns are broken into crisp horizontal dashes (dark gaps), like the street's
          float dash = ${f.floor ? 'mix(.10, 1.15, step(.34, clubHash(floor(col * .5) * 7.13 + row * 1.91)))' : 'mix(.80, 1., step(.30, clubHash(col * 7.13 + row * 1.91)))'};
          float colGain = mix(1., (.45 + .75 * colRand) * dash, ${f.column.toFixed(2)});`}
          float phase = ${f.water ? 'clubTime * 2.4' : '0.'};
          ${f.water ? `vec2 cell = floor(clubWorld.xz * vec2(16., 21.));
          // M41: the target's bay is the skyline's mirror image pulled straight down the water in colour columns, made of
          // short horizontal dashes one native pixel tall: each row of water slides sideways by its own wobble (the
          // ragged column edges) and is cut into dashes with dark navy gaps (M40's zig-zag lattice read as smudges)
          float bayRow = floor(clubWorld.z / .11);
          float rowH = clubHash(bayRow * 1.91 + 7.);
          // M42: the target's columns are wavy, not dashed: every row slides on a smooth sine (about a dozen rows a
          // wave, slowly travelling) plus a little jitter, so each column of colour zig-zags down the bay; M41's
          // short dashes read as horizontal streaks
          float wave = sin(bayRow * .55 + clubTime * 1.1) * .80 + sin(bayRow * 1.45 - clubTime * .7) * .28 + (rowH - .5) * .30;
          // the skyline's mirror image is stretched down the bay: read it near the far shore (z about -32.5)
          vec4 shore = clubProject * vec4(clubWorld.x, clubWorld.y, ${TUNE('wz', -32.5)}, 1.);
          uv.y = mix(shore.y / shore.w, uv.y, ${TUNE('wm', .45)});
          uv.x += wave * .0058;
          float dashSeg = floor((clubWorld.x + wave * .30 + rowH * 4.) / (.45 + .85 * rowH));
          float broken = step(${TUNE('wb', .10)}, clubHash(dashSeg * 3.7 + bayRow * 1.3 + floor(clubTime * .7 + rowH * 5.)));
          // M42: the lower bay (nearer the club, z -29 .. -24) darker navy with the colour columns kept
          float nearBay = smoothstep(-29.5, -24.5, clubWorld.z);` : 'float wave = 0.;'}
          float inside = float(mirrorCoord.w > 0. && all(greaterThan(uv,vec2(0.))) && all(lessThan(uv,vec2(1.))));
          // bright-pass reflection, smeared down the screen: a lamp, a neon tube or a lit tile leaves a column under
          // its mirror image; railings, pillars and walls leave nothing
          vec3 echo = vec3(0.); float echoScore = -1.;
          // (M42, water: four taps from the far shore down into the towers' mirror image, the lit middle of the towers and
          // not only their dark feet, brightest wins, no falloff: each column keeps its tower's colour)
          for (int k = 0; k < ${f.taps}; k++) {
            vec3 e = texture2D(clubMirror, uv + vec2(jit * .02, float(k) * ${f.step.toFixed(4)})).rgb;
            float m = max(e.r, max(e.g, e.b)), sat = (m - min(e.r, min(e.g, e.b))) / max(m, 1e-4);
            // pale lit stone (pillars, steps) is not a source: it needs colour or real brightness to pass
            ${f.water ? `
            // (a whole tap wins, the most coloured and bright one: a per-channel max mixed pink and cyan into white)
            float score = m * (.25 + sat);
            if (score > echoScore) { echoScore = score; echo = e; }` : `
            echo = max(echo, e * smoothstep(.55, 1.0, m) * mix(.12, 1., smoothstep(.40, .75, sat)) * (1. - float(k) / ${(f.taps + 1).toFixed(1)}));`}
          }
          float echoMax = max(echo.r, max(echo.g, echo.b));
          ${f.water ? `
          // M40: dim sky and wall reflections drop to the navy water; the lit towers keep saturated pink and cyan
          // (the shore's warm window and street lights would stretch into a pale orange band across the bay: they
          // count much less; the yellow in the target's water is single glints, added below)
          float echoSat = (echoMax - min(echo.r, min(echo.g, echo.b))) / max(echoMax, 1e-4);
          float echoWarm = 1. - smoothstep(.25, .55, echo.b / max(echoMax, 1e-4));   // red, orange, yellow
          echo = pow(echo, vec3(${TUNE('wp', 2.3)})) * ${TUNE('wk', 2.6)} * smoothstep(.06, .24, echoMax) * mix(.06, 1., smoothstep(${TUNE('wg0', .45)}, ${TUNE('wg1', .75)}, echoSat)) * (1. - .90 * echoWarm);
          echo = max(vec3(0.), mix(vec3(dot(echo, vec3(.2126, .7152, .0722))), echo, ${TUNE('wsat', 2.4)}));
          // the blue towers' reflections read cyan on the water, as in the target
          echo.g = mix(echo.g, echo.b * .85, .8 * smoothstep(.0, .25, echo.b - echo.r));
          // and the pinks stay magenta: the contrast curve would turn salmon-pink reflections red
          echo.b = max(echo.b, echo.r * .82);` : `
          // M40: the return takes its source's hue (amber lamp, pink tube, cyan glass), not a pale lavender mirror
          // image: the colour is pushed away from white at the same brightness, and kept below clipping
          echo = pow(echo / max(echoMax, 1e-4), vec3(2.6)) * min(echoMax, 1.05);`}
          float wet = ${f.water ? '1. - smoothstep(.012,.024,abs(clubWorld.y + 1.5))' : '1.'};
          ${f.water ? `
          // M40: a dark navy bay under the reflections (target about 27,23,87 in its darkest third)
          outgoingLight = mix(outgoingLight, BAY_NAVY + outgoingLight * ${f.shimmer ? '(.04 + .16 * broken)' : '.08'} * ${TUNE('wsh', .5)} * (1. - .6 * nearBay), wet);` : ''}
          ${f.street ? `
          // M40: the back street behind the club (right edge, x > 20, z < 0) is in the club's shadow: no returns
          wet *= 1. - smoothstep(-2., 1., -clubWorld.z) * smoothstep(18., 20., clubWorld.x);` : ''}
          float ink = 1. - smoothstep(.18, .46, max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)));
          vec2 lightUV = vec2(clubWorld.x/64.+.5,(clubWorld.z-2.)/80.+.5);
          lightUV.x += wave * ${f.water ? '.0034' : '0.'};
          lightUV += jit * across / vec2(64., 80.);
          vec3 spill = texture2D(clubSpill, lightUV).rgb / .32;
          spill /= 1. + .55 * max(spill.r,max(spill.g,spill.b));
          ${f.sidewalk ? 'outgoingLight = outgoingLight * 1.10 + vec3(.035,.013,.047);' : ''}
          ${f.floor ? `
          // the club floor: lighter, warmer violet (target about 77,44,141 in the open floor)
          // (M42: a little warmer, the target's 77,48,133)
          outgoingLight = outgoingLight * vec3(1.62, 1.26, 1.55) + vec3(.022, .006, .052);
          vec3 pools = vec3(0.);
          for (int i = 0; i < ${POOLS}; i++) {
            vec4 p = clubPools[i];
            if (p.w <= 0.) continue;
            vec2 d = (clubWorld.xz - p.xz) / p.w;
            float fall = max(0., 1. - dot(d, d));
            pools += clubPoolColors[i] * fall * fall;
          }
          // stepped like the club's pixel art: hard-edged rings, twenty levels
          pools = floor(pools * 20. + .5) / 20.;
          outgoingLight += max(vec3(0.), pools);` : ''}
          ${f.water ? `
          // (M42: the shimmer strips' broad lobes washed the lower bay lavender: much less of them there)
          outgoingLight += spill * broken * wet * ${TUNE('wsp', .08)} * (1. - .75 * nearBay);
          outgoingLight += echo * (${f.gain.toFixed(2)} * (.25 + 1.40 * broken) * inside * ink * wet) * (1. - .30 * nearBay);
          // yellow glints: lit windows caught on single ripple crests, twinkling
          float glint = step(.988, clubHash(floor(clubWorld.x * 5.) * 3.17 + floor(clubWorld.z / .11) * 11.3 + floor(clubTime * .7 + clubHash(cell.x + cell.y * 7.) * 5.)));
          outgoingLight += vec3(.95, .52, .10) * glint * .75 * wet;` : `
          outgoingLight += spill * colGain * wet * ${f.sidewalk ? '.22' : '1.'};
          outgoingLight += echo * (${f.gain.toFixed(2)} * inside * ink * wet * (.35 + .65 * colGain));`}
          #include <opaque_fragment>
          ${f.floor ? `// M42: the club floor carries alpha 0.96 in the picture: the final pass grades it gentler and leaves it out
          // of the stepped shading (it banded the smooth floor and the medallion)
          gl_FragColor.a = .96;` : ''}`);
    };
    mesh.material = mat;
  }
}

function prepareRoomMaterials() {
  const materials = new Set(meshes.map(m => m.material));
  for (const mat of materials) {
    const compile = mat.onBeforeCompile;
    const key = mat.customProgramCacheKey();
    mat.customProgramCacheKey = () => 'club-radiance-' + key;
    mat.onBeforeCompile = function(shader, renderer) {
      compile.call(this, shader, renderer);
      shader.uniforms.clubCaptureHeight = captureHeight;
      shader.vertexShader = 'varying float sourceHeight;\n' + shader.vertexShader.replace(
        '#include <project_vertex>', '#include <project_vertex>\n sourceHeight = (modelMatrix * vec4(transformed,1.)).y;');
      shader.fragmentShader = 'varying float sourceHeight; uniform float clubCaptureHeight;\n' +
        shader.fragmentShader.replace('#include <opaque_fragment>', `
          if (clubCaptureHeight > -10.) {
            // Rough surfaces retain nearby shapes. High parts of the facade
            // contribute much less than the railing immediately above them.
            outgoingLight *= exp(-.72 * max(0.,sourceHeight - clubCaptureHeight));
          }
          #include <opaque_fragment>`);
    };
  }
}

// M39: per-part colour. The sign wall, left wall and parapet masonry lean violet; the dance tiles are darker, more
// saturated teal and magenta with their own per-tile brightness (a `clubTone` attribute, so the merged draw keeps it).
const nameOf = (mesh) => [mesh.userData.name, mesh.parent?.userData.name].filter(Boolean);
// M40: the bay's wavy crests, shared by the water surface and its shimmer strips so their bands line up
const BAY_BANDS = `const vec3 BAY_NAVY = vec3(.013, .011, .115);
float bayZig(vec3 w, float t) {
  float zz = w.z / .70 + .30 * sin(w.x * .7) + .18 * sin(w.x * 2.3 + w.z * .8) + t * .45;
  return abs(fract(zz) - .5) * 4. - 1.;
}
float bayBands(vec3 w, float t) { return smoothstep(-.45, .45, bayZig(w + vec3(0., 0., .31), t)); }
`;
const HOT_TILES =new Set(['1,3', '4,6', '5,1']);
// M41: the light director's clock (the club page's 118 BPM), the sign's power-on (s since load) and its letter dip
// (letter, until); `beat=0` keeps the tiles, neon and sign still
const BEAT = q.get('beat') !== '0';
const tileBoostU = { value: new Float32Array(48) };
const beatU = { value: 0 }, signT = { value: 0 }, signDip = { value: new THREE.Vector2(-1, 0) };
function prepareLook() {
  // [name pattern, name pattern to leave out, saturation, linear multiplier, key]
  const grades = [
    // masonry toward violet: less green, a little less red, more saturated (target brick about 74,35,123)
    [/^(Ocean Drive shell|West return|West wing • upper roof|Door surrounds|Facade pier)/, /luminous glass/, 1.45, [.68, .48, .88], 'wall'],   // M40: brick 15% darker
    // the roof cornice under the neon: a thick magenta band, as the target's roof neon reads
    [/^Parapet • stepped/, null, 1.45, [.90, .48, 1.0], 'cornice', .40],   // M40: a lit surface, not a light: blooms less
    // the backbar drum and canopy: darker violet so the bar's rings read (target drum about 120,70,170)
    // (M41: darker purple, the pass 3 review: 116,85,166 against the target's 101,73,150)
    [/^(Backbar|Bar canopy)/, /luminous glass/, 1.40, [.60, .42, .82], 'bar'],
    // M41: the crescent counter: a hot pink top (the target's pink band) over a dark purple front (was orange wood)
    [/^Island • crescent bar counter/, /luminous glass/, 1.0, [1, 1, 1], 'counter'],
    // M41: the bar's neon rings: the cyan ones brighter (the target's cyan ring)
    [/^Canopy\.Neon/, null, 1.15, [1, 1, 1], 'canopyneon'],
    // M41: the counter's lit top strip: pale hot pink (was amber wood light)
    [/^Bar\.Shelf\.1$/, null, .35, [1.35, .74, .62], 'countertop'],   // (M42: warm peach-pink, was pale hot pink)
    // the city behind: bluer, darker blocks; their lit windows stay warm
    [/^(Ocean Drive hotel|Ocean Drive infill|Hotel • illuminated)/, /(luminous glass|Windows)/, 1.40, [.58, .50, .92], 'city'],
    // M42: the medallion's floor (not a wet surface): alpha 0.96 like the wet club floor (gentler grade, no stepped
    // shading: it banded around the medallion), a little lighter (target 80,55,113 at 1050-1300, 600-700)
    [/^Violet aggregate field/, null, 1.0, [1.12, 1.14, 1.14], 'aggregate', .96],
    // the bar's organ-pipe fins: cream-pink (M40; M39's warm tan read orange), not blown-out white
    [/^Bar canopy .*luminous glass/, null, .70, [.70, .56, .50], 'fins'],   // (M42: warmer tan, the target's 204,171,128)   // (M41: brighter, the contrast curve darkened them)
    // the bay's shimmer strips (most of the visible bay): their own pink and cyan on a navy bay, in wavy bands
    [/^Bay\.Shimmer/, null, 1.0, null, 'shimmer'],
    // the sign: hot pink tubes with a white core, not pale pink
    // M40: the sign's halo on the wall about 30% weaker: its pixels carry a bloom weight of 0.45 in alpha (halo and bloom)
    [/^Sign\./, null, 1.20, [.88, .64, .86], 'sign', .45],
    // M40: the roof neon's run along the top of the sign wall (most of the wall's haze), same colour, less bloom
    [/^Parapet\.Neon\.3$/, null, 1.0, [1, 1, 1], 'neon3', .50],
    // M42: the window banks (13 hotel, 5 infill, 20 bay towers: the club page's 38 `windows.*` lights) switch off and on
    // at irregular times, each on its own clock (on 20-90 s, off 8-30 s, a 0.3 s fade); `winbank=0` keeps them lit
    ...(q.get('winbank') !== '0' ? [[/\.Windows$/, null, 1.0, [1, 1, 1], 'winbank']] : []),
    // M41: the rest of the roof neon, for the light director's beat (club page: parapet and canopy neon on the beat)
    [/^Parapet\.Neon\.(?!3$)\d+$/, null, 1.0, [1, 1, 1], 'parapetneon']
  ];
  for (const [match, skip, sat, mul, key, bloomWeight] of grades) {
    const made = new Map();
    for (const mesh of meshes) {
      const names = nameOf(mesh);
      if (!names.some((n) => match.test(n)) || (skip && names.some((n) => skip.test(n)))) continue;
      const base = mesh.material;
      if (!made.has(base)) {
        const mat = base.clone();
        mat.customProgramCacheKey = () => 'club-grade-' + key;
        mat.onBeforeCompile = (shader) => {
          if (key === 'counter') {
            shader.vertexShader = 'varying vec3 counterN;\n' + shader.vertexShader.replace(
              '#include <project_vertex>', '#include <project_vertex>\n counterN = normalize(mat3(modelMatrix) * normal);');
            shader.fragmentShader = 'varying vec3 counterN;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
              float cLum = dot(outgoingLight, vec3(.2126, .7152, .0722));
              float top = smoothstep(.55, .85, counterN.y);
              // (M42: the top a warm peach-pink, the target's 255,177,145 with pale pink highlights; it was lavender-white)
              outgoingLight = mix(cLum * vec3(1.2, .62, 1.75), cLum * vec3(2.3, .78, .58), top);
              #include <opaque_fragment>`);
            return;
          }
          if (key === 'canopyneon') {
            shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
              float cyanN = smoothstep(.0, .15, outgoingLight.g - outgoingLight.r);
              outgoingLight *= mix(1., 1.45, cyanN);
              #include <opaque_fragment>`);
          }
          if (/neon/.test(key) && BEAT) {
            // M41: the club page's light director: roof and bar neon pulse on the beat (0.78 + 0.22 kick there; here
            // centred on the still's level)
            shader.uniforms.clubBeat = beatU;
            shader.fragmentShader = 'uniform float clubBeat;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
              outgoingLight *= .90 + .22 * exp(-fract(clubBeat) * 4.);
              #include <opaque_fragment>`);
          }
          if (key === 'sign' && BEAT) {
            // M41: the sign's power-on when the page loads (each letter flickers on, left to right) and the rare dip of
            // one letter, as the club page's light director
            shader.uniforms.clubSignT = signT; shader.uniforms.clubSignDip = signDip;
            shader.vertexShader = 'attribute float clubLetter; varying float signLetter;\n' + shader.vertexShader.replace(
              '#include <project_vertex>', '#include <project_vertex>\n signLetter = clubLetter;');
            shader.fragmentShader = 'varying float signLetter; uniform float clubSignT; uniform vec2 clubSignDip;\n' +
              'float signHash(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
              float since = clubSignT - 1. - signLetter * .09, lit = 1.;
              if (since < 0.) lit = .10;
              else if (since < .45) lit = signHash(floor(since * 22.) + signLetter) > .45 ? 1. : .10;
              else if (abs(clubSignDip.x - signLetter) < .5 && clubSignT < clubSignDip.y) lit = signHash(floor(clubSignT * 1000. / 45.)) > .5 ? .12 : .7;
              outgoingLight *= lit;
              #include <opaque_fragment>`);
          }
          if (key === 'winbank') {
            shader.uniforms.clubSignT = signT;
            shader.vertexShader = 'attribute float clubBank; varying float bankId;\n' + shader.vertexShader.replace(
              '#include <project_vertex>', '#include <project_vertex>\n bankId = clubBank;');
            shader.fragmentShader = 'varying float bankId; uniform float clubSignT;\n' +
              'float bankHash(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
              float bP = 30. + 85. * bankHash(bankId * 3.7 + 1.);            // one on/off cycle, 30-115 s
              float bOff = (8. + 22. * bankHash(bankId * 5.3 + 2.)) / bP;     // the dark part of it
              float bPh = fract(clubSignT / bP + bankHash(bankId * 9.1 + 3.)), bF = .3 / bP;
              float bankOn = smoothstep(bOff - bF, bOff, bPh) * (1. - smoothstep(1. - bF, 1., bPh));
              outgoingLight *= mix(.10, 1., bankOn);
              #include <opaque_fragment>`);
          }
          if (key === 'shimmer') {
            shader.uniforms.clubTime = mirrorClock;
            shader.vertexShader = 'varying vec3 shimWorld;\n' + shader.vertexShader.replace(
              '#include <project_vertex>', '#include <project_vertex>\n shimWorld = (modelMatrix * vec4(transformed, 1.)).xyz;');
            shader.fragmentShader = 'varying vec3 shimWorld; uniform float clubTime;\n' + BAY_BANDS + shader.fragmentShader;
          }
          shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', key === 'shimmer' ? `
            // M40: the strips keep their own pink or cyan, more saturated (M39's lavender matrix washed the bay out),
            // lit only on the ripple crests, with the dark navy bay between (pass 1's contrast; target darkest third
            // about 27,23,87)
            float shimLum = dot(outgoingLight, vec3(.2126, .7152, .0722));
            vec3 shimC = max(vec3(0.), mix(vec3(shimLum), outgoingLight, 1.45)) * vec3(.95, .82, 1.0);
            // M41: flat (the dashes come from the water's own pass): no wavy crests
            outgoingLight = BAY_NAVY + shimC * .20;
            #include <opaque_fragment>` : `
            float gradeLum = dot(outgoingLight, vec3(.2126, .7152, .0722));
            outgoingLight = max(vec3(0.), mix(vec3(gradeLum), outgoingLight, ${sat.toFixed(2)})) * vec3(${mul.map((v) => v.toFixed(2)).join(',')});
            ${key === 'fins' ? `// M42: the organ pipes' shaded sides go pink-magenta (the target's 211,150,158 .. 217,125,212), the lit
            // fronts stay cream
            outgoingLight = mix(outgoingLight * vec3(1.30, .62, 1.22), outgoingLight, smoothstep(.22, .50, gradeLum));` : ''}
            #include <opaque_fragment>
            ${bloomWeight != null ? `gl_FragColor.a = ${bloomWeight.toFixed(2)};` : ''}`);
        };
        made.set(base, mat);
      }
      mesh.material = made.get(base);
      if (key === 'winbank') {   // M42: the bank's number for its own clock
        const g = mesh.geometry.clone(), id = (prepareLook.banks = (prepareLook.banks || 0) + 1);
        g.setAttribute('clubBank', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(id), 1));
        mesh.geometry = g;
      }
      if (key === 'sign') {   // the letter's number (Sign.01.A .. Sign.14.Underline) for the power-on
        const n = Number(names.map((x) => /^Sign\.(\d+)/.exec(x)).find(Boolean)?.[1] || 0);
        const g = mesh.geometry.clone();
        g.setAttribute('clubLetter', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(n), 1));
        mesh.geometry = g;
      }
    }
  }
  const tiles = new Map();
  for (const mesh of meshes) {
    const tile = nameOf(mesh).map((n) => /^Dance tile • row (\d+) col (\d+)/.exec(n)).find(Boolean);
    if (!tile) continue;
    const base = mesh.material;
    if (!tiles.has(base)) {
      const tileMat = base.clone();
      tiles.set(base, tileMat);
      tileMat.customProgramCacheKey = () => 'club-dance-tile-' + base.uuid;
      tileMat.onBeforeCompile = (shader) => {
        shader.uniforms.clubBeat = beatU; shader.uniforms.clubBoost = tileBoostU;
        shader.vertexShader = 'attribute float clubTone; attribute vec2 clubRC; varying float tileTone; varying vec2 tileRC;\n' + shader.vertexShader.replace(
          '#include <project_vertex>', '#include <project_vertex>\n tileTone = clubTone; tileRC = clubRC;');
        shader.fragmentShader = 'varying float tileTone; varying vec2 tileRC; uniform float clubBeat; uniform float clubBoost[48];\n' +
          'float tileHash(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
          // deeper teal and hot magenta (target tiles about 58,155,169 and 175,68,161), each tile a little different
          float tileLum = dot(outgoingLight, vec3(.2126, .7152, .0722));
          vec3 tileC = max(vec3(0.), mix(vec3(tileLum), outgoingLight, 1.15));
          // M41: flatter, glossier tiles (the baked light darkened each tile toward its edges): the brightness
          // spread inside a tile is compressed around its typical level
          tileC *= pow(max(tileLum, .004) / .30, -.45);
          float tileMag = smoothstep(-.02, .08, tileC.r - tileC.g);
          // M40: about 15% brighter than M39; the pinks go hot magenta (less green, more blue) instead of dusty rose
          float tone = mix(tileTone, min(tileTone, 1.30), tileMag);
          // (M42: the teal lighter and less grey, the pinks a touch warmer: target teal about 57,151,166, pink 163,68,163;
          // pass 4 had 31,121,147 and 168,49,174)
          tileC *= mix(vec3(1.70, .96, .66), vec3(.80, .76, .62), tileMag) * tone;
          // two or three teal tiles lit bright cyan, as in the target
          float tileHot = smoothstep(1.5, 1.7, tileTone) * (1. - tileMag);
          tileC = tileC * mix(vec3(1.), vec3(1.05, 1.22, 1.15), tileHot) + vec3(.02, .09, .10) * tileHot;
          ${BEAT ? `
          // M41: the club page's light director on the beat (118 BPM), four modes of four bars each: a diagonal wave,
          // a checker on the kick, a column chase, sparkle (centred on the still's level)
          float b = clubBeat, kick = exp(-fract(b) * 4.), mode = mod(floor(floor(b / 4.) / 4.), 4.), r = tileRC.x, c = tileRC.y, on;
          if (mode < .5) on = max(0., sin((r + c) * .75 - b * 1.5708));
          else if (mode < 1.5) on = mod(r + c + floor(b), 2.) < .5 ? kick * .6 + .4 : .08;
          else if (mode < 2.5) on = abs(mod(floor(b * 2.), 8.) - c) < .5 ? 1. : (abs(mod(floor(b * 2.) + 4., 8.) - c) < .5 ? .5 : .1);
          else on = tileHash(floor(b) * 97. + r * 13. + c) > .6 ? kick : .1;
          // M42: dancers light the tile under them (the club page's tileBoost: +0.45 a dancer)
          tileC *= min(1.70, .78 + .55 * on + .60 * clubBoost[int(r * 8. + c + .5)]);` : ''}
          outgoingLight = tileC;
          #include <opaque_fragment>`);
      };
    }
    const g = mesh.geometry.clone();
    const r = Number(tile[1]), c = Number(tile[2]);
    const h = Math.abs(Math.sin(r * 12.9898 + c * 78.233) * 43758.5453) % 1;
    // M40: 0.70 .. 1.28, and three teal tiles lit bright cyan (tone 1.8: the shader whitens them)
    const tone = HOT_TILES.has(`${r},${c}`) ? 1.8 : .70 + .58 * h;
    g.setAttribute('clubTone', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(tone), 1));
    const rc = new Float32Array(g.attributes.position.count * 2);
    for (let i = 0; i < rc.length; i += 2) { rc[i] = r - 1; rc[i + 1] = c - 1; }
    g.setAttribute('clubRC', new THREE.Float32BufferAttribute(rc, 2));
    mesh.geometry = g;
    mesh.material = tiles.get(base);
  }
}

function prepareWindowGlass() {
  const glass = new Map();
  for (const mesh of meshes) {
    if (![mesh.userData.name, mesh.parent?.userData.name].some(n => /^Ocean window \d .*glazed vista/.test(n || ''))) continue;
    const base = mesh.material;
    if (!glass.has(base)) {
      const mat = base.clone();
      mat.customProgramCacheKey = () => 'ocean-glazing';
      mat.onBeforeCompile = shader => {
        shader.vertexShader = 'varying vec3 paneWorld;\n' + shader.vertexShader.replace(
          '#include <project_vertex>', '#include <project_vertex>\n paneWorld = (modelMatrix * vec4(transformed,1.)).xyz;');
        shader.fragmentShader = 'varying vec3 paneWorld;\n' + HASH + '\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
          float pane = smoothstep(.032,.15,outgoingLight.b - max(outgoingLight.r,outgoingLight.g));
          // Short horizontal fragments of the reflected blue and pink bar
          // rings on the glazing. Keep the steel sash and wood frame dark.
          vec2 chip = floor(vec2((paneWorld.x+.32*paneWorld.z)*9.,paneWorld.y*19.));
          float stripe = .5+.5*sin(chip.x*.24 + sin(chip.y*.87)*.8);
          float shard = smoothstep(.03,.93,sin(chip.y*2.7 + floor(chip.x*.25)*.88));
          vec3 glassLight = mix(vec3(.11,.013,.24),vec3(.02,.13,.55),stripe);
          // M39: deeper blue glass with the club's own pink and cyan neon reflected in it, as broken vertical
          // smears a pixel column wide (the target's panes), instead of a flat blue
          float colH = clubHash(chip.x * 1.7 + 4.);
          float smear = step(.52, colH) * step(.42, clubHash(chip.x * 5.3 + floor(chip.y * .34) * 2.9));
          vec3 neon = mix(vec3(.40, .035, .34), vec3(.03, .22, .42), step(.84, colH));
          outgoingLight = outgoingLight * mix(1., .74, pane)
            + pane * (glassLight * (.06 + .75 * pow(stripe,2.) * shard) + neon * smear * .45);
          // M40: more saturated royal-blue panes, and the target's magenta band across the middle of each window
          // (the bar's pink ring reflected: world height 4.2-4.8 m, so it follows the wall's slant) with a thin
          // cyan line above it; each two-pixel row of the band is broken a little so it reads as a reflection
          float paneLum = dot(outgoingLight, vec3(.2126, .7152, .0722));
          // (M41: deeper cobalt, the target's panes are darker)
          outgoingLight = mix(outgoingLight, max(vec3(0.), mix(vec3(paneLum), outgoingLight, 1.55)) * vec3(.66, .64, .98), pane);
          float bandRow = clubHash(floor(paneWorld.y * 19.) * 3.7 + floor((paneWorld.x + .32 * paneWorld.z) * 3.) * 1.3);
          float magBand = step(4.22, paneWorld.y) * step(paneWorld.y, 4.78) * mix(.55, 1., bandRow);
          float cyanLine = step(5.02, paneWorld.y) * step(paneWorld.y, 5.14) * mix(.3, 1., bandRow);
          outgoingLight += pane * (vec3(.62, .03, .42) * magBand + vec3(.03, .20, .42) * cyanLine);
          #include <opaque_fragment>`);
      };
      glass.set(base,mat);
    }
    mesh.material = glass.get(base);
  }
}

// An eight-tap local halo, in linear light. Its radius is measured in native
// club pixels so full resolution and OBS use the same physical glow width.
let haloTarget, haloQuad;
const haloCamera = new THREE.Camera();
// M39: plus a soft bloom (`bloom=0` turns it off): the bright neon, sign, roof band and lamp globes, box-filtered
// down to a 240x135 target (8 stage pixels a texel at any px), blurred across and down with nine taps each, and
// added back in the final pass with the colour balance (less green in the cyans, `grade=0` turns that off).
let bloomA, bloomB, bloomPrefilter, bloomBlurX, bloomBlurY;
const quadGeo = new THREE.PlaneGeometry(2, 2);
const fullQuad = (material) => { const m = new THREE.Mesh(quadGeo, material); m.frustumCulled = false; return m; };
const QUAD_VS = `varying vec2 st; void main() { st = uv; gl_Position = vec4(position.xy,0.,1.); }`;
// M42: the final pass writes the full 1920x1080 canvas (each native pixel as a 2x2 block, the room unchanged) so the
// screen can be drawn over it at full resolution (club/3d-screen.js); `screenhd=0` keeps the M41 canvas at 960x540
const HD = PX > 1 && q.get('screen') !== '0' && q.get('screenhd') !== '0';
let nativeSize = null;
function setupHalo() {
  const size = nativeSize = new THREE.Vector2(Math.round(W / PX), Math.round(H / PX));
  const BLOOM = q.get('bloom') !== '0', GRADE = q.get('grade') !== '0';
  // M41: pixel-art outlines from the depth buffer (`outline=0` turns them off) and stepped shading (`poster=0`)
  const OUTLINE = q.get('outline') !== '0', POSTER = q.get('poster') !== '0';
  haloTarget = new THREE.WebGLRenderTarget(size.x, size.y, { samples: PX === 1 ? 4 : 0 });
  haloTarget.texture.colorSpace = THREE.SRGBColorSpace;
  if (OUTLINE || HD) { haloTarget.depthTexture = new THREE.DepthTexture(size.x, size.y); haloTarget.depthTexture.type = THREE.UnsignedIntType; }
  if (HD) renderer.setSize(W, H, false);
  if (BLOOM) {
    const opts = { type: THREE.HalfFloatType, depthBuffer: false };
    bloomA = new THREE.WebGLRenderTarget(W / 8, H / 8, opts);
    bloomB = new THREE.WebGLRenderTarget(W / 8, H / 8, opts);
    bloomPrefilter = fullQuad(new THREE.ShaderMaterial({
      uniforms: { picture: { value: haloTarget.texture } }, depthTest: false, depthWrite: false,
      vertexShader: QUAD_VS,
      fragmentShader: `varying vec2 st; uniform sampler2D picture;
        vec3 tap(vec2 d) {
          vec4 t = texture2D(picture, st + d / vec2(${W / 2}., ${H / 2}.));
          vec3 c = t.rgb * t.a;   // M40: alpha = the pixel's bloom weight (1, the sign 0.45)
          float m = max(c.r, max(c.g, c.b)), n = min(c.r, min(c.g, c.b));
          // only bright, coloured light blooms (neon, sign, lamps); white page text and pale walls hardly do
          return c * smoothstep(.55, 1.0, m) * (.25 + .65 * smoothstep(.10, .55, (m - n) / max(m, 1e-4)));
        }
        void main() {
          vec3 c = tap(vec2(-1.,-1.)) + tap(vec2(1.,-1.)) + tap(vec2(-1.,1.)) + tap(vec2(1.,1.));
          gl_FragColor = vec4(c * .25, 1.);
        }`
    }));
    const blur = (dir) => fullQuad(new THREE.ShaderMaterial({
      uniforms: { picture: { value: null } }, depthTest: false, depthWrite: false,
      vertexShader: QUAD_VS,
      fragmentShader: `varying vec2 st; uniform sampler2D picture;
        void main() {
          vec2 d = vec2(${dir}) / vec2(${W / 8}., ${H / 8}.);
          vec3 c = texture2D(picture, st).rgb * .2270;
          c += (texture2D(picture, st + d * 1.3846).rgb + texture2D(picture, st - d * 1.3846).rgb) * .3162;
          c += (texture2D(picture, st + d * 3.2308).rgb + texture2D(picture, st - d * 3.2308).rgb) * .0703;
          gl_FragColor = vec4(c, 1.);
        }`
    }));
    bloomBlurX = blur('.90, 0.'); bloomBlurX.material.uniforms.picture.value = bloomA.texture;
    bloomBlurY = blur('0., .90'); bloomBlurY.material.uniforms.picture.value = bloomB.texture;
  }
  const mat = new THREE.ShaderMaterial({
    uniforms: { picture: {value:haloTarget.texture}, bloom: { value: bloomA ? bloomA.texture : null },
      depth: { value: haloTarget.depthTexture || null }, camNear: { value: .1 }, camFar: { value: 400 }, camPersp: { value: 0 },
      native: { value: new THREE.Vector2(size.x, size.y) }, pxScale: { value: 2 / PX }, outScale: { value: HD ? PX : 1 } }, depthTest:false, depthWrite:false,
    vertexShader: `varying vec2 vst; void main() { vst = uv; gl_Position = vec4(position.xy,0.,1.); }`,
    fragmentShader:`varying vec2 vst; uniform sampler2D picture; uniform sampler2D bloom; uniform sampler2D depth;
      uniform float camNear, camFar, camPersp, pxScale, outScale; uniform vec2 native;
      // M42: at the full-size canvas every output pixel reads the middle of its native pixel (2x2 blocks, as before)
      vec2 st;
      vec3 bright(vec2 d) {
        vec4 t = texture2D(picture, st + d/vec2(960.,540.));
        vec3 c = t.rgb;
        return c * smoothstep(.40,.90,max(c.r,max(c.g,c.b))) * mix(.25, 1., t.a);
      }
      ${OUTLINE ? `
      // metres from the camera (orthographic page camera: depth is linear; free fly: perspective)
      float lin(vec2 uv) {
        float d = texture2D(depth, uv).x;
        return camPersp > .5 ? camNear * camFar / (camFar - d * (camFar - camNear)) : camNear + d * (camFar - camNear);
      }` : ''}
      void main() {
        st = outScale > 1.5 ? (floor(gl_FragCoord.xy / outScale) + .5) / native : vst;
        vec3 glow = bright(vec2(-1.6,0.)) + bright(vec2(1.6,0.))
                  + bright(vec2(0.,-1.6)) + bright(vec2(0.,1.6));
        glow += .48*(bright(vec2(-2.8,-2.8))+bright(vec2(2.8,-2.8))
                   + bright(vec2(-2.8,2.8))+bright(vec2(2.8,2.8)));
        vec4 base = texture2D(picture,st);
        vec3 c = base.rgb;
        ${OUTLINE ? `
        // M41: the art's dark outlines. One native pixel (2 stage px at px=2; scaled at px=1) on the near side of every
        // depth step (silhouettes) and on creases (the depth's second difference: zero on any flat face under the
        // orthographic camera). Chatters (alpha marker 0.99) and the brightest light (neon cores, lamp globes) are left out.
        vec2 o = pxScale / native;
        float d0 = lin(st), dl = lin(st - vec2(o.x, 0.)), dr = lin(st + vec2(o.x, 0.)), du = lin(st + vec2(0., o.y)), dd = lin(st - vec2(0., o.y));
        float farN = max(max(dl, dr), max(du, dd));
        float sil = smoothstep(.10, .35, (farN - d0) / (1. + .02 * d0));
        float crease = (abs(dl + dr - 2. * d0) + abs(du + dd - 2. * d0)) / (1. + .02 * d0);
        float edge = max(sil, .75 * smoothstep(.05, .16, crease));
        float cm = max(c.r, max(c.g, c.b));
        edge *= (1. - smoothstep(.55, .95, cm)) * (1. - step(.985, base.a) * step(base.a, .995));
        c = mix(c, c * vec3(.22, .16, .30) + vec3(.004, .001, .010), edge * .85);` : ''}
        c += glow*.06;
        ${BLOOM ? 'c += texture2D(bloom, st).rgb * .20;' : ''}
        ${GRADE ? `
        // colour balance toward the club's magenta-violet: pull the green out of cyans (target frame mean about
        // 99,66,140), keep warm whites warm
        float extra = max(0., c.g - c.r);
        c.g = c.g * .92 - extra * .18;
        c.b += extra * .06;
        // M41: deeper shadows and more contrast (the pass 3 review: shadows 15-25 levels too light): the dark and mid
        // tones go down, the lights stay
        // (chatters and the art-pack sprites, alpha marker 0.99, keep their own colours)
        float art = step(.985, base.a) * step(base.a, .995);
        // M42: the club floor (alpha marker 0.96) is eased: pass 4's curve made the lit floor and its light pools too dark
        float floorM = step(.955, base.a) * step(base.a, .965);
        float lv = max(c.r, max(c.g, c.b));
        c = mix(c * mix(mix(.66, .80, floorM), 1., smoothstep(.06, .50, lv)) * vec3(1., 1., 1.10), c, art);` : ''}
        ${POSTER ? `
        // M41: stepped shading like the art (flat bands instead of smooth gradients): the brightness is snapped to
        // levels in display space, the hue kept
        vec3 g = pow(max(c, vec3(0.)), vec3(1. / 2.2));
        float gm = max(g.r, max(g.g, g.b));
        float q = floor(gm * 15. + .5) / 15.;
        g *= gm > .002 ? q / gm : 0.;
        // (M42: and not on the smooth club floor, alpha marker 0.96: it banded there)
        c = mix(pow(g, vec3(2.2)), c, max(step(.985, base.a) * step(base.a, .995), step(.955, base.a) * step(base.a, .965)));` : ''}
        gl_FragColor = vec4(max(c, vec3(0.)),1.);
        #include <colorspace_fragment>
      }`
  });
  haloQuad = fullQuad(mat);
}
function renderBloom() {
  if (!bloomA) return;
  renderer.setRenderTarget(bloomA); renderer.render(bloomPrefilter, haloCamera);
  renderer.setRenderTarget(bloomB); renderer.render(bloomBlurX, haloCamera);
  renderer.setRenderTarget(bloomA); renderer.render(bloomBlurY, haloCamera);
}

// ---------- the club's walk area, in page pixels (scene.json), mapped onto the 3D floor ----------
let walk = [], avoid = [], person = null, spots = [], entries = [];
const inPoly = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const walkPoly = (x, y) => walk.findIndex((p) => inPoly(x, y, p));
const free = (x, y) => walkPoly(x, y) >= 0 && !avoid.some((p) => inPoly(x, y, p));
const ray = new THREE.Raycaster();
const floorCache = new Map();
// the 3D floor point under a page pixel: the first up-facing surface the page camera's ray hits there
function floorAt(x, y) {
  const k = `${Math.round(x / 4)},${Math.round(y / 4)}`;
  if (floorCache.has(k)) return floorCache.get(k);
  ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, 1 - (y / H) * 2), pageCam);
  let out = null;
  for (const h of ray.intersectObjects(meshes, false)) {
    const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : null;
    if (!n || n.y > 0.6) { out = h.point.clone(); break; }
  }
  floorCache.set(k, out);
  return out;
}
// how tall a chatter is there: the club page's person height (scene.json, by page y) turned into metres at that point
const tmpV = new THREE.Vector3();
function heightAt(p, y) {
  const hPx = person ? person.hTop + ((y - person.yTop) * (person.hBottom - person.hTop)) / (person.yBottom - person.yTop) : 60;
  const a = tmpV.copy(p).project(pageCam).y, b = tmpV.copy(p).add(new THREE.Vector3(0, 1, 0)).project(pageCam).y;
  const pxPerM = Math.abs(b - a) * H / 2;
  return pxPerM > 1 ? Math.max(0.3, Math.min(4, hPx / pxPerM)) : 1.5;
}
function randomSpot(poly) {
  for (let t = 0; t < 40; t++) {
    let x, y;
    if (Math.random() < 0.3 && spots.length) { const s = spots[(Math.random() * spots.length) | 0]; x = s.x + (Math.random() - 0.5) * 30; y = s.y + (Math.random() - 0.5) * 16; }
    else { const p = walk[poly ?? ((Math.random() * walk.length) | 0)]; const xs = p.map((v) => v[0]), ys = p.map((v) => v[1]); x = Math.min(...xs) + Math.random() * (Math.max(...xs) - Math.min(...xs)); y = Math.min(...ys) + Math.random() * (Math.max(...ys) - Math.min(...ys)); }
    if (!free(x, y) || (poly != null && walkPoly(x, y) !== poly) || atDoor(x, y)) continue;
    const p3 = floorAt(x, y);
    if (p3) return { x, y, p: p3 };
  }
  return null;
}
// a straight walk stays inside one walk area and out of the furniture (checked along the line in page pixels)
const clearLine = (a, b) => { for (let i = 1; i < 12; i++) { const t = i / 12; if (!free(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false; } return true; };

// ---------- emote pictures as cutout textures ----------
// M41: animated, looping as on the real club page (club/3d-emotes.js); M40's first-frame textures are gone
const POOL = ['PEPE', 'YEE', 'AYAYA', 'FeelsGoodMan', 'OMEGALUL', 'PepeLaugh', 'Klappa', 'WEOW', 'Wowee', 'AngelThump', 'GIMI', 'monkaS'];
const resized = (entry) => { for (const w of walkers.values()) if (w.tex === entry) sizeSprite(w); };
const emoteTexture = (e, who) => animatedEmote(e, who, resized);

// ---------- chatters ----------
const walkers = new Map();
const kickTokens = (text) => {
  const out = []; let last = 0;
  for (const m of text.matchAll(/\[emote:(\d{1,12}):([^\]\s]{1,40})\]/g)) {
    if (m.index > last) out.push(...SB.tokenize(text.slice(last, m.index)));
    out.push({ t: 'img', src: `/kick/emote/${m[1]}`, name: m[2] }); last = m.index + m[0].length;
  }
  if (last < text.length) out.push(...SB.tokenize(text.slice(last)));
  return out;
};
const pickEmote = (tokens) => tokens.find((t) => t.t === 'emote' || t.t === 'img');
function poolEmote(nick) { const names = POOL.filter((n) => SB.emotes.imageUrls?.has(n)); return { t: 'emote', name: names.length ? names[SB.hashHue(nick) % names.length] : 'PEPE' }; }
// M39: an emote is never taller than the club's person height there (scene.json person, 55-68 stage px), and a
// wide one is never wider than 1.25 of it (the real club's penguins are about 52-55 px)
function sizeSprite(w) {
  const a = w.tex.aspect || 1, h = a > 1.25 ? w.h * 1.25 / a : w.h;
  w.sprite.scale.set(h * a, h, 1);
}
function setEmote(w, e) {
  w.want = e;
  const was = w.tex;
  w.tex = emoteTexture(e, w.key);
  if (was && was !== w.tex) releaseEmote(was);
  w.sprite.material.map = w.tex.tex; w.sprite.material.needsUpdate = true;
  sizeSprite(w);
}
function makeWalker(key, src, nick) {
  const start = randomSpot();
  if (!start) return null;
  const mat = new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.5, depthWrite: true });
  // M41: chatters carry alpha 0.99 in the picture, so the outline pass leaves them as they are
  mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace(/}\s*$/, ' gl_FragColor.a = .99;\n}'); };
  const sprite = new THREE.Sprite(mat);
  sprite.layers.set(2);
  sprite.center.set(0.5, 0);   // stands on its feet
  sprite.position.copy(start.p);
  scene.add(sprite);
  const tag = document.createElement('div'); tag.className = `tag ${src}`; tag.textContent = nick; labels.append(tag);
  const w = { key, src, nick, sprite, tag, bub: null, bubUntil: 0, at: start, to: null, pause: Math.random() * 3, h: heightAt(start.p, start.y), last: Date.now(), phase: Math.random() * 6 };
  return w;
}
function retire() {
  if (walkers.size <= MAX) return;
  const quiet = [...walkers.values()].filter((w) => !w.jan).sort((a, b) => a.last - b.last)[0];
  if (quiet) removeWalker(quiet);
}
function removeWalker(w) {
  w.sprite.removeFromParent(); w.sprite.material.dispose(); w.tag.remove(); w.bub?.remove(); w.drink?.removeFromParent();
  releaseEmote(w.tex);
  walkers.delete(w.key);
}
function say(w, tokens) {
  w.bub?.remove();
  const b = document.createElement('div'); b.className = 'bub';
  let used = 0;
  for (const t of tokens) {
    if (used > 110) { b.append('…'); break; }
    if (t.t === 'emote') { b.append(SB.emoteEl(t.name, 24)); used += 4; }
    else if (t.t === 'img') { const i = new Image(); i.className = 'ie'; i.src = t.src; b.append(i); used += 4; }
    else { const v = t.v.slice(0, 110 - used); b.append(v); used += v.length; }
  }
  labels.append(b); w.bub = b; w.bubUntil = performance.now() + 7000; w.bubW = undefined;
}
function onChat(src, nick, text, tokens) {
  if (!room || !nick) return;
  const key = `${src}:${nick.toLowerCase()}`;
  let w = walkers.get(key);
  // M41: a janny on duty just talks (as the club page: a mod who is mopping keeps mopping)
  if (w?.jan && !w.leaving) { w.auto = false; w.until = 0; w.lastMsg = w.last = Date.now(); if (!text.startsWith('!')) say(w, tokens); return; }
  if (w?.jan) { removeWalker(w); w = null; }
  if (text.startsWith('!')) return;
  if (!w) { w = makeWalker(key, src, nick); if (!w) return; walkers.set(key, w); setEmote(w, pickEmote(tokens) || poolEmote(nick)); retire(); maybeQueue(w); }
  else { const e = pickEmote(tokens); if (e) setEmote(w, e); }
  w.last = Date.now();
  say(w, tokens);
  if (!w.to && !w.queued && Math.random() < 0.5) w.pause = 4 + Math.random() * 4;   // stops to talk
}

// M42: the panel's showers, drinks and door queue switches (as the club page's ctl)
const ctlValues = {};
function lifeSetting(v) {
  if (!v) return;
  Object.assign(ctlValues, v);
  if (v.showers !== undefined) life?.setShowers?.(v.showers);
  if (v.drinks !== undefined) drinksOn = v.drinks !== false;
  if (v.doorQueue !== undefined && !q.has('queue')) queueOn = v.doorQueue !== false;
}
function janSetting(v) { if (!q.has('jan') && Number.isInteger(v?.jannies)) JAN_MIN = Math.max(0, Math.min(6, v.jannies)); }
// ---------- jannies (club/index.html, owner 6 Dec 2026 "remember always") ----------
// Mods never walk in as ordinary chatters: a mod's message (DGG `moderator`, Kick `moderator` badge) brings in a cpMOP
// penguin (DGG's MOPPING emote, else the club's cpMOP picture) wearing their name that mops patches of the club's floor
// (off the dance floor, away from the other jannies) in slow back-and-forth strokes and says their messages; 10 min
// without a message and it clocks off. Even with no mod chatting, at least JAN_MIN are on duty: mods online in DGG chat
// (server /mods), then Kick mods and mods seen in chat, then the DinkDonk list; those stand-ins hand over after a
// 15-25 min shift. ?jan= sets the minimum (panel setting `jannies`, default 2), ?janidle= the quiet time.
let JAN_MIN = Math.max(0, Math.min(6, Math.round(Number(q.get('jan') ?? 2))));
const JAN_MAX = 6, JAN_IDLE = Math.max(20, Math.min(3600, Number(q.get('janidle')) || 600)) * 1000;
const JAN_EMOTE = 'MOPPING', JAN_IMG = '/club/assets/cpMOP.webp';
const MOD_LIST = ['tdnPanda', 'Lemmiwinks', 'Mitch', 'Bing', 'Titan'];
const seenMods = new Map();
let serverMods = { dgg: [], kick: [] };
const isDggMod = (m) => Array.isArray(m.features) && m.features.includes('moderator') && !m.features.includes('admin') && !m.features.includes('bot');
const activeJannies = () => [...walkers.values()].filter((w) => w.jan && !w.leaving);
const rnd = (a, b) => a + Math.random() * (b - a);
// the club's own floor (not the sidewalks, not the tiny door thresholds), as clubFloorPolys
let floorPolys = null;
function clubFloor() {
  if (floorPolys) return floorPolys;
  const area = (p) => Math.abs(p.reduce((a, [x, y], i) => { const [x2, y2] = p[(i + 1) % p.length]; return a + x * y2 - x2 * y; }, 0) / 2);
  floorPolys = walk.filter((p) => !p.some((v) => v[1] >= 1040) && area(p) > 5000);
  return floorPolys;
}
const onDance = (x, y) => !!dance && inPoly(x, y, dance);
let dance = null;
function floatAt(w, text, color) {   // "🧹 janny on duty", o7: rises over the chatter and fades
  const f = document.createElement('div');
  f.className = 'float'; f.textContent = text; f.style.color = color;
  labels.append(f);
  w.floats = (w.floats || []).concat({ el: f, at: performance.now() });
  setTimeout(() => f.remove(), 2400);
}
function janTarget(w) {
  const others = activeJannies().filter((o) => o !== w);
  for (let i = 0; i < 40; i++) {
    const poly = clubFloor()[(Math.random() * clubFloor().length) | 0];
    if (!poly) break;
    const s = randomSpot(walk.indexOf(poly));
    if (!s || onDance(s.x, s.y) || Math.hypot(s.x - w.at.x, s.y - w.at.y) < 120) continue;
    if (others.some((o) => o.to && Math.hypot(o.to.x - s.x, o.to.y - s.y) < 240)) continue;
    if (janLine(w.at, s)) return s;
  }
  return null;
}
// a janny's walk keeps off the dance floor (the club page routes non-dancers around it)
const janLine = (a, b) => { if (!clearLine(a, b)) return false; for (let i = 1; i < 12; i++) { const t = i / 12; if (onDance(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false; } return true; };
// mop strokes around where the janny stands: sideways along the floor's slant, a step forward each stroke
function mopStrokes(w) {
  const L = rnd(26, 46), n = 6 + Math.floor(Math.random() * 6), side = Math.random() < 0.5 ? 1 : -1;
  const ax = 1, ay = 0.48 * side, bx = -0.42 * side, by = 0.9;
  const pts = [];
  let prev = w.at;
  for (let i = 1; i <= n; i++) {
    const fw = (i - n / 2) * 7, st = i % 2 ? L : -L;
    const x = w.at.x + ax * st / 2 + bx * fw, y = w.at.y + ay * st / 2 + by * fw * 0.35;
    if (!free(x, y) || onDance(x, y) || !janLine(prev, { x, y })) break;
    const p = floorAt(x, y);
    if (!p) break;
    prev = { x, y, p }; pts.push(prev);
  }
  return pts;
}
function addJanny(src, nick, auto) {
  const key = `${src}:${nick.toLowerCase()}`;
  const old = walkers.get(key);
  if (old) removeWalker(old);
  const w = makeWalker(key, src, nick);
  if (!w) return null;
  w.jan = true; w.auto = auto; w.lastMsg = Date.now();
  // starts on the club's floor, off the dance floor
  for (let i = 0; i < 30 && (onDance(w.at.x, w.at.y) || !clubFloor().some((p) => inPoly(w.at.x, w.at.y, p))); i++) {
    const s0 = randomSpot(walk.indexOf(clubFloor()[(Math.random() * clubFloor().length) | 0]));
    if (s0) { w.at = s0; w.sprite.position.copy(s0.p); w.h = heightAt(s0.p, s0.y); }
  }
  w.until = auto ? Date.now() + rnd(15, 25) * 60_000 : 0;
  walkers.set(key, w);
  setEmote(w, SB.emotes.css && SB.emotes.names.has(JAN_EMOTE) ? { t: 'emote', name: JAN_EMOTE } : { t: 'img', src: JAN_IMG, name: 'cpMOP' });
  w.tag.classList.add('jan');
  w.pause = 0;
  setTimeout(() => { if (walkers.get(key) === w) { floatAt(w, '🧹 janny on duty', '#7ff7f0'); salute(w); } }, 600);
  return w;
}
function salute(j) {   // chatters near a janny coming on duty salute them (o7)
  let n = 0;
  for (const w of walkers.values()) {
    if (n >= 6 || w === j || w.jan) continue;
    if (Math.hypot(w.at.x - j.at.x, w.at.y - j.at.y) > 300) continue;
    n++;
    setTimeout(() => walkers.has(w.key) && floatAt(w, 'o7', '#cfe8ff'), 300 + n * 140);
  }
}
// M42: a janny clocking off walks out through the nearest door it can reach in a straight line (the club page's
// janLeave goes to an entry point); the door swings open as it gets there, then it is gone. No clear line: it fades out
// where it stands, as before.
function janLeave(w) {
  w.leaving = true; w.mop = null; w.mopping = false; w.pause = 0; w.to = null;
  const doorsIn = (entries || []).filter((e) => /door/i.test(e.name || ''))
    .map((e) => ({ e, d: Math.hypot(e.x - w.at.x, e.y - w.at.y) })).sort((a, b) => a.d - b.d);
  for (const { e } of doorsIn) {
    const p = floorAt(e.x, e.y + 6);
    if (p && clearLine(w.at, { x: e.x, y: e.y + 6 })) { walkTo(w, { x: e.x, y: e.y + 6, p }); w.exiting = true; return; }
  }
}
function walkTo(w, spot) { w.to = spot; w.from = w.sprite.position.clone(); w.dist = Math.max(1e-6, Math.hypot(spot.p.x - w.from.x, spot.p.z - w.from.z)); w.done = 0; }
function onModMessage(src, nick, text, tokens) {
  if (!room || !nick) return;
  seenMods.set(`${src}:${nick.toLowerCase()}`, { src, nick });
  let w = walkers.get(`${src}:${nick.toLowerCase()}`);
  if (!w || !w.jan || w.leaving) {
    const act = activeJannies();
    if (act.length >= JAN_MAX) { const stand = act.find((j) => j.auto); if (stand) janLeave(stand); else return; }
    w = addJanny(src, nick, false);
    if (!w) return;
  }
  w.auto = false; w.until = 0; w.lastMsg = Date.now(); w.last = Date.now();
  if (!text.startsWith('!')) say(w, tokens);
}
async function pollMods() { const r = await getJson('/mods'); if (r) serverMods = r; }
function janDuty() {
  if (!room) return;
  const now = Date.now();
  for (const j of activeJannies()) if (j.auto ? now > j.until : now - j.lastMsg > JAN_IDLE) janLeave(j);
  let need = JAN_MIN - activeJannies().length;
  if (need <= 0) return;
  const here = new Set(walkers.keys()), cands = [];
  const add = (src, nick) => { const k = `${src}:${String(nick).toLowerCase()}`; if (nick && !here.has(k) && !cands.some((c) => c.k === k)) cands.push({ k, src, nick: String(nick) }); };
  for (const n of serverMods.dgg || []) add('d', n);
  if (cands.length < need) for (const n of serverMods.kick || []) add('k', n);
  if (cands.length < need) for (const m of seenMods.values()) add(m.src, m.nick);
  if (cands.length < need) for (const n of MOD_LIST) add('d', n);
  while (need-- > 0 && cands.length) { const c = cands.splice(Math.floor(Math.random() * cands.length), 1)[0]; addJanny(c.src, c.nick, true); }
}
// a janny's step (instead of the chatters' wander): walk to a patch, mop it in strokes (slow), rest, next patch;
// clocking off: fades out where it stands (the 3D page's chatters have no doors to walk out of)
function stepJanny(w, dt) {
  if (w.leaving && w.exiting && w.to) {   // on the way out to the door
    w.done += w.h * 0.55 * dt;
    if (w.done >= w.dist) { w.sprite.position.copy(w.to.p); w.at = w.to; w.to = null; }
    else w.sprite.position.lerpVectors(w.from, w.to.p, w.done / w.dist);
    return;
  }
  if (w.leaving) {
    w.fade = (w.fade ?? 1) - dt / (w.exiting ? 0.5 : 1.2);
    w.sprite.material.opacity = Math.max(0, w.fade);
    w.tag.style.opacity = String(Math.max(0, w.fade));
    if (w.fade <= 0) removeWalker(w);
    return;
  }
  if (w.pause > 0) { w.pause -= dt; return; }
  if (!w.to) {
    if (w.mop?.length) { w.to = w.mop.shift(); }
    else if (w.mopping) { w.mopping = false; w.pause = rnd(1, 3.5); return; }
    else { w.to = janTarget(w); if (!w.to) { w.pause = 1; return; } }
    w.from = w.sprite.position.clone(); w.dist = Math.max(1e-6, Math.hypot(w.to.p.x - w.from.x, w.to.p.z - w.from.z)); w.done = 0;
  }
  w.done += w.h * 0.55 * dt * (w.mopping ? 0.42 : 1);   // the club page's walking pace; mop strokes are slow
  if (w.done >= w.dist) {
    w.sprite.position.copy(w.to.p); w.at = w.to; w.to = null;
    w.h = heightAt(w.at.p, w.at.y); sizeSprite(w);
    if (!w.mopping) {   // at the patch: mop it
      const st = mopStrokes(w);
      if (st.length > 2) { w.mopping = true; w.mop = st; } else w.pause = rnd(3, 6);
    }
  } else w.sprite.position.lerpVectors(w.from, w.to.p, w.done / w.dist);
}

// ---------- M42: tile boost, drinks, the door queue (club/index.html updateTileBoost / holdDrink / maybeQueue) ----------
let danceGrid = null;
function stepTileBoost() {
  const b = tileBoostU.value; b.fill(0);
  if (!danceGrid) return;
  for (const w of walkers.values()) {
    if (w.jan) continue;
    const [x, y] = stagePos(w);
    if (!onDance(x, y)) continue;
    for (let r = 0; r + 1 < danceGrid.length && r < 6; r++) for (let c = 0; c + 1 < danceGrid[r].length && c < 8; c++)
      if (inPoly(x, y, [danceGrid[r][c], danceGrid[r][c + 1], danceGrid[r + 1][c + 1], danceGrid[r + 1][c]])) b[r * 8 + c] += 0.45;
  }
}
// half the chatters carry one of the six drinks from the art pack's drink sheet at the emote's side (`holding=0..1`, the
// panel's drinks switch); not jannies or anyone queueing. One small sprite each (one draw a holder).
const HOLD_P = Math.max(0, Math.min(1, Number(q.get('holding') ?? 0.5)));
let drinkSheet = null, drinksOn = true;
const drinkMats = [];
function drinkMaterial(i) {
  if (!drinkSheet) return null;
  if (!drinkMats[i]) {
    const t = drinkSheet.tex.clone(); t.repeat.set(1 / drinkSheet.cols, 1 / drinkSheet.rows);
    t.offset.set((i % drinkSheet.cols) / drinkSheet.cols, 1 - (Math.floor(i / drinkSheet.cols) + 1) / drinkSheet.rows); t.needsUpdate = true;
    const m = new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: 0.5, depthWrite: true, toneMapped: false });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace(/}\s*$/, ' gl_FragColor.a = .99;\n}'); };
    drinkMats[i] = m;
  }
  return drinkMats[i];
}
const camRight = new THREE.Vector3(), camUp = new THREE.Vector3();
function stepDrinks() {
  if (!drinkSheet) return;
  camRight.setFromMatrixColumn(cam.matrixWorld, 0); camUp.setFromMatrixColumn(cam.matrixWorld, 1);
  for (const w of walkers.values()) {
    if (w.holds === undefined) w.holds = !w.jan && Math.random() < HOLD_P ? Math.floor(Math.random() * 64) : -1;
    const want = drinksOn && w.holds >= 0 && !w.jan && !w.queued && w.tex && !w.tex.pending;
    if (want && !w.drink) {
      w.drink = new THREE.Sprite(drinkMaterial(w.holds % (drinkSheet.cols * drinkSheet.rows)));
      w.drink.layers.set(2); w.drink.center.set(0.5, 0); scene.add(w.drink);
    }
    if (!w.drink) continue;
    w.drink.visible = want;
    if (!want) continue;
    // the club page: 26x38 at the emote's right edge (right: -16px), its foot 14% up the emote
    const eh = w.sprite.scale.y, ew = w.sprite.scale.x, k = eh / 64;
    w.drink.scale.set(26 * k, 38 * k, 1);
    w.drink.position.copy(w.sprite.position).addScaledVector(camRight, ew / 2 + 3 * k).addScaledVector(camUp, eh * 0.14);
    w.drink.material.rotation = 0;
  }
}
// chatters who arrive (some of them) line up at the rope beside the bouncer; every 2.5-6 s the bouncer waves the first
// one in: through the rope's gap and on into the club (`queue=0` off, the panel's doorQueue setting)
let queueArt = null, queueOn = q.get('queue') !== '0';
const queue = [];
// M42b: the door: the rope, its four marks and the bouncer (stage px, from the art's queue marks and the bouncer's
// rectangle 902-990 x 828-926). Nobody but the queue stops or turns up there; others walk through it normally. The 3D
// emotes stand a size larger than the club page's, so without this the people idling at the rope (behind it on the
// terrace and in front of it on the sidewalk), the four in the queue and their names piled up over the bouncer.
function atDoor(x, y) {
  if (!queueOn || !queueArt?.spots?.length) return false;
  const xs = queueArt.spots.map((s) => s[0]), ys = queueArt.spots.map((s) => s[1]);
  return x > Math.min(902, ...xs) - 40 && x < Math.max(990, ...xs) + 35 && y > 828 && y < Math.max(...ys) + 40;
}
// (11 Dec 2026, owner's "fix and redeploy"; review of M42b) the art's four marks are 33 px apart right on the bouncer:
// fine for the club page's small walkers, but the 3D emotes are 60-75 px wide, so the line hid him. In 3D the line
// starts at the last mark (by the bouncer's right shoulder) and runs on along the rope's direction, one emote width
// apart; a mark that isn't free floor keeps the art's own position.
function spaceQueue(Q) {
  if (!Q?.spots?.length) return Q;
  const a = Q.spots[0], b = Q.spots[Q.spots.length - 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, STEP = 60;
  const spots = Q.spots.map((s, i) => {
    const x = Math.round(b[0] + 12 + ux * STEP * i), y = Math.round(b[1] + uy * (12 + STEP * i));
    return free(x, y) ? [x, y] : s;
  });
  return { ...Q, spots, artSpots: Q.spots };
}
function maybeQueue(w) {
  if (!queueArt?.spots?.length || !queueOn || w.jan || queue.length >= queueArt.spots.length || Math.random() > 0.45) return;
  const [sx, sy] = queueArt.spots[queue.length], start = { x: sx + 70 + Math.random() * 40, y: sy - 12 - Math.random() * 10 };
  const p0 = free(start.x, start.y) ? floorAt(start.x, start.y) : null, p1 = floorAt(sx, sy);
  if (!p0 || !p1) return;
  w.at = { ...start, p: p0 }; w.sprite.position.copy(p0); w.h = heightAt(p0, start.y); sizeSprite(w);
  queue.push(w); w.queued = true; w.atMark = false; w.pause = 0; w.path = null;
  walkTo(w, { x: sx, y: sy, p: p1 });
}
function stepQueue(t) {
  for (let i = queue.length - 1; i >= 0; i--) if (walkers.get(queue[i].key) !== queue[i] || !queue[i].queued) queue.splice(i, 1);
  if (!queue.length) return;
  const head = queue[0];
  if (!queueOn) { for (const w of queue) { w.queued = false; w.pause = 0; } queue.length = 0; return; }
  if (!head.atMark) return;
  if (!stepQueue.next || stepQueue.next < t - 20_000) stepQueue.next = t + rnd(1500, 4000);
  if (t < stepQueue.next) return;
  stepQueue.next = t + rnd(2500, 6000);
  life?.wave?.();
  queue.shift(); head.queued = false; head.atMark = false; head.pause = 0;
  // through the gap in the rope (the queue's `gap`), then to a free spot on the club floor in a straight line
  const [gx, gy] = queueArt.gap, gp = floorAt(gx, gy), legs = [];
  if (gp) {
    legs.push({ x: gx, y: gy, p: gp });
    for (let i = 0; i < 30; i++) { const s = randomSpot(); if (s && s.y < gy - 40 && clearLine({ x: gx, y: gy - 8 }, s)) { legs.push(s); break; } }
  }
  if (legs.length) { walkTo(head, legs.shift()); head.path = legs; }
  queue.forEach((w, i) => { w.atMark = false; const [x, y] = queueArt.spots[i], p = floorAt(x, y); if (p) walkTo(w, { x, y, p }); });
}

// ---------- cameras ----------
const keys = new Set();
let yaw = 0, pitch = 0, look = false, orbit = false, orbitA = 0;
function toFly() {
  flyCam.quaternion.copy(cam.quaternion);
  if (cam.isOrthographicCamera) flyCam.position.copy(center).addScaledVector(cam.getWorldDirection(new THREE.Vector3()), -34 * scale).add(new THREE.Vector3(0, 2 * scale, 0));
  else flyCam.position.copy(cam.position);
  const e = new THREE.Euler().setFromQuaternion(flyCam.quaternion, 'YXZ'); yaw = e.y; pitch = e.x;
  cam = flyCam; mode = 'fly'; orbit = false;
}
addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'tab') { ev.preventDefault(); if (mode === 'fly') { cam = pageCam; mode = 'page'; } else toFly(); }
  else if (k === 'c') { cam = pageCam; mode = 'page'; orbit = false; pageCam.zoom = 1; pageCam.updateProjectionMatrix(); }
  else if (k === 'o') { if (mode === 'orbit') { orbit = false; mode = 'fly'; } else { toFly(); orbit = true; mode = 'orbit'; orbitA = Math.atan2(flyCam.position.x - center.x, flyCam.position.z - center.z); } }
  else if (k === 'h') help.classList.toggle('off');
  keys.add(k);
});
addEventListener('keyup', (ev) => keys.delete(ev.key.toLowerCase()));
canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
addEventListener('mousedown', (ev) => { if (ev.button === 2) { if (mode !== 'fly') toFly(); look = true; } });
addEventListener('mouseup', (ev) => { if (ev.button === 2) look = false; });
addEventListener('mousemove', (ev) => {
  if (!look || mode !== 'fly') return;
  yaw -= ev.movementX * 0.0035; pitch = Math.max(-1.5, Math.min(1.5, pitch - ev.movementY * 0.0035));
  flyCam.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
});
addEventListener('wheel', (ev) => {
  const c = cam; c.zoom = Math.max(0.6, Math.min(6, c.zoom * (ev.deltaY < 0 ? 1.1 : 1 / 1.1))); c.updateProjectionMatrix();
}, { passive: true });

// ---------- doors (M41): the six door leaves swing open when someone passes the doorway, as on the club page ----------
const doors = [];
const DOOR_CROSS = { 1: [285, 563], 2: [815, 467], 3: [952, 431] };
function setupDoors() {
  const leaves = new Map();
  for (const m of meshes) {
    const n = nameOf(m).map((x) => /^Door\.(\d)\.([LR])$/.exec(x)).find(Boolean);
    if (!n) continue;
    m.userData.door = true;
    const k = `${n[1]}${n[2]}`;
    (leaves.get(k) || leaves.set(k, { id: Number(n[1]), side: n[2], list: [] }).get(k)).list.push(m);
  }
  const box = (list) => { const b = new THREE.Box3(); for (const m of list) b.expandByObject(m); return b; };
  const view = pageCam.getWorldDirection(new THREE.Vector3());
  for (const leaf of leaves.values()) {
    const other = leaves.get(`${leaf.id}${leaf.side === 'L' ? 'R' : 'L'}`);
    const b = box(leaf.list), c = b.getCenter(new THREE.Vector3()), size = b.getSize(new THREE.Vector3());
    const pairC = other ? box(other.list).getCenter(new THREE.Vector3()).add(c).multiplyScalar(0.5) : c;
    const across = size.x >= size.z ? new THREE.Vector3(Math.sign(c.x - pairC.x) || 1, 0, 0) : new THREE.Vector3(0, 0, Math.sign(c.z - pairC.z) || 1);
    const hinge = c.clone().addScaledVector(across, (size.x >= size.z ? size.x : size.z) / 2);
    const pivot = new THREE.Group(); pivot.position.copy(hinge); scene.add(pivot); pivot.updateMatrixWorld(true);
    for (const m of leaf.list) pivot.attach(m);
    // swing inward (away from the page camera)
    const probe = c.clone().sub(hinge).applyAxisAngle(new THREE.Vector3(0, 1, 0), 1).add(hinge);
    const sign = probe.dot(view) > c.dot(view) ? 1 : -1;
    doors.push({ pivot, sign, open: 0, cross: DOOR_CROSS[leaf.id] || null });
  }
}
// ---------- wind (M42): the outdoor palms lean in one wind, the hotel flags and awnings flutter ----------
// Ported from the club page's stepMotion / windAt (8 Dec 2026): a slow calm/windy level plus gusts that roll in from the
// left, reaching palm after palm; every outdoor palm (palm-15 and up; palm-01..14 stand in pots inside and stay still)
// has its own spring (heavy crowns swing slower). Here the model's own palms bend in the vertex shader (a lean that
// grows with the square of the height above the palm's foot), so nothing is doubled and they move in free fly too;
// flags and awnings flutter. `wind=0` keeps them still. Cost: the bent pieces merge on their own (a few draws).
const WIND = q.get('wind') !== '0' && q.get('merge') !== '0';
const windLean = { value: new Float32Array(64) }, windFlut = { value: new Float32Array(64) }, windTime = { value: 0 };
const windItems = [];
const windState = { gusts: [], next: 0 };
function windAt(t, x) {
  if (t > windState.next) {
    windState.next = t + 4500 + Math.random() * 9500;
    windState.gusts.push({ t0: t, s: rnd(0.18, 0.5), d: rnd(1100, 2600), v: rnd(0.22, 0.42) });
    if (windState.gusts.length > 6) windState.gusts.shift();
  }
  let w = 0.22 + 0.12 * Math.sin(t / 41000 + 1.3) + 0.08 * Math.sin(t / 17000 + 0.4);
  for (const g of windState.gusts) { const u = (t - (g.t0 + x / g.v)) / g.d; if (u > -3 && u < 3) w += g.s * Math.exp(-u * u * 2); }
  return Math.max(0, Math.min(1.1, w));
}
function setupWind() {
  if (!WIND) return;
  const groups = new Map();
  for (const m of meshes) {
    const n = nameOf(m).join(' ');
    const p = /\bpalm-(\d+) \//.exec(n), f = /Hotel\.(Flag|Awning)\.(\d+)/.exec(n);
    const key = p && Number(p[1]) >= 15 ? `palm-${p[1]}` : f ? `${f[1]}-${f[2]}` : null;
    if (!key || m.userData.door || m.userData.fig) continue;
    (groups.get(key) || groups.set(key, { key, flag: !p, list: [] }).get(key)).list.push(m);
  }
  const b = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3();
  for (const g of groups.values()) {
    if (windItems.length >= 64) break;
    b.makeEmpty(); for (const m of g.list) b.expandByObject(m);
    b.getCenter(c); b.getSize(sz);
    const id = windItems.length, big = Math.max(0, Math.min(1, sz.x * sz.z / 30));
    windItems.push({ id, flag: g.flag, at: c.clone(), cx: null, wf: rnd(0.32, 0.5) - 0.14 * big, wz: rnd(0.12, 0.32), wk: rnd(0.6, 1.15), wl: 0.15, wv: 0, wfl: rnd(0.008, 0.014), wfp: rnd(0, 6.3) });
    for (const m of g.list) {
      const geo = m.geometry.clone(), n = geo.attributes.position.count, a = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) a.set([id, b.min.y, Math.max(0.2, sz.y), g.flag ? 1 : 0], i * 4);
      geo.setAttribute('clubWind', new THREE.Float32BufferAttribute(a, 4));
      m.geometry = geo; m.userData.wind = true;
    }
  }
}
const windMats = new Map();
function windMaterial(base) {
  if (windMats.has(base)) return windMats.get(base);
  const mat = base.clone(), prev = base.onBeforeCompile, key = base.customProgramCacheKey();
  mat.customProgramCacheKey = () => 'club-wind-' + key;
  mat.onBeforeCompile = function (shader, r) {
    prev.call(this, shader, r);
    Object.assign(shader.uniforms, { clubLean: windLean, clubFlut: windFlut, clubWindT: windTime });
    shader.vertexShader = 'attribute vec4 clubWind; uniform float clubLean[64]; uniform float clubFlut[64]; uniform float clubWindT;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      {
        int wi = int(clubWind.x + .5);
        float wu = clamp((transformed.y - clubWind.y) / clubWind.z, 0., 1.3);
        vec2 wdir = vec2(.94, -.34);
        float flut = clubFlut[wi] * sin(clubWindT * (clubWind.w > .5 ? 9. : 5.) + dot(transformed.xz, vec2(2.3, 1.7)) * (clubWind.w > .5 ? 1. : 2.) + clubWind.x);
        float bend = clubLean[wi] * clubWind.z * .16 * wu * wu;
        transformed.xz += wdir * (bend + flut * (clubWind.w > .5 ? wu : wu * wu));
        transformed.y -= clubLean[wi] * clubWind.z * .03 * wu * wu * wu;
      }`);
  };
  windMats.set(base, mat);
  return mat;
}
function stepWind(t, dt) {
  if (!windItems.length) return;
  windTime.value = t / 1000;
  const h = Math.min(0.5, dt) / 4;
  for (const a of windItems) {
    a.cx ??= (a.at.clone().project(pageCam).x + 1) / 2 * W;   // (the page camera is set after the merge)
    const w = windAt(t, a.cx);
    if (a.flag) { windFlut.value[a.id] = 0.03 + 0.10 * w; continue; }
    const target = 0.04 + a.wk * w + 0.025 * Math.sin(t * a.wfl + a.wfp), om = 2 * Math.PI * a.wf;
    for (let st = 0; st < 4; st++) { a.wv += (om * om * (target - a.wl) - 2 * a.wz * om * a.wv) * h; a.wl += a.wv * h; }
    if (a.wl < 0) { a.wl = 0; a.wv = Math.abs(a.wv) * 0.3; }
    windLean.value[a.id] = Math.min(a.wl, 1.1);
    windFlut.value[a.id] = 0.012 + 0.02 * w;   // the fronds shiver a little
  }
}

// M42: the model's own vendor and bouncer figures, hidden once the room's life has its animated ones (the sprites cover
// them from the page camera; in free fly both showed). Merged on their own, so hiding them costs no extra draws.
// (The sidewalk "ghosts" under them were the pack loops' own baked reflection: cut off in 3d-life.js.)
const figures = [];
const FIGURE_PARTS = /^(Apron bib|Bean crease|Eye|Face|Forearm|Hand|Hat ribbon|Loafer|Nose|Panama brim|Rolled coral sleeve|Rolled sleeve guayabera|Second sleeve|Trouser leg|Wiping forearm|Woven crown|Black trouser|Bow tie|Broad snout|Cream lower jaw|Curled green tail|Dark shirt front|Dinner shoe|Eye ridge|Folded claw|Golden eye|Green crown|Green hand|Left crossed forearm|Left jacket sleeve|Pupil|Raised brow|Right crossed forearm|Right jacket sleeve|Visible nostril|White dinner jacket|White satin lapel)(\.\d+)?$/;
function setupFigures() {
  const spots = [[-13.5, 25.7, 1.6], [-0.4, 20.9, 1.2]], b = new THREE.Box3(), c = new THREE.Vector3();
  for (const m of meshes) {
    if (!FIGURE_PARTS.test(nameOf(m)[0] || '')) continue;
    b.setFromObject(m); b.getCenter(c);
    if (spots.some(([x, z, r]) => Math.hypot(c.x - x, c.z - z) < r)) { m.userData.fig = true; figures.push(m); }
  }
}
const stagePos = (w) => { if (!w.to) return [w.at.x, w.at.y]; const u = Math.min(1, (w.done || 0) / (w.dist || 1)); return [w.at.x + (w.to.x - w.at.x) * u, w.at.y + (w.to.y - w.at.y) * u]; };
function stepDoors(dt) {
  if (!doors.length) return;
  const pos = [...walkers.values()].map(stagePos);
  for (const d of doors) {
    if (!d.cross) continue;
    const near = pos.some(([x, y]) => Math.hypot(x - d.cross[0], (y - d.cross[1]) * 1.6) < 46);
    d.open += ((near ? 1 : 0) - d.open) * Math.min(1, dt * (near ? 5 : 2.5));
    d.pivot.rotation.y = d.sign * d.open * 1.25;
  }
}

// ---------- frame ----------
const T0 = performance.now();
const inUse = new Set();
let emoteUpdates = 0;   // animated cutout frames drawn (for the capture tool's progress lines)
let life = null, screen = null;
const timer = new THREE.Timer();
let fpsN = 0, fpsT = 0, fps = 0, scale = 1;
const v3 = new THREE.Vector3(), fwd = new THREE.Vector3(), side = new THREE.Vector3();
function frame() {
  requestAnimationFrame(frame);
  timer.update(); const dt = Math.min(0.1, timer.getDelta()), now = performance.now();
  fpsN++; fpsT += dt; if (fpsT >= 1) { fps = Math.round(fpsN / fpsT); fpsN = 0; fpsT = 0; }
  if (mode === 'fly') {
    const sp = (keys.has('shift') ? 9 : 3) * scale * dt;
    flyCam.getWorldDirection(fwd); side.crossVectors(fwd, flyCam.up).normalize();
    if (keys.has('w')) flyCam.position.addScaledVector(fwd, sp);
    if (keys.has('s')) flyCam.position.addScaledVector(fwd, -sp);
    if (keys.has('d')) flyCam.position.addScaledVector(side, sp);
    if (keys.has('a')) flyCam.position.addScaledVector(side, -sp);
    if (keys.has('e')) flyCam.position.y += sp;
    if (keys.has('q')) flyCam.position.y -= sp;
  } else if (mode === 'orbit') {
    orbitA += dt * 0.12;
    const r = 30 * scale;
    flyCam.position.set(center.x + Math.sin(orbitA) * r, center.y + 13 * scale, center.z + Math.cos(orbitA) * r);
    flyCam.lookAt(center);
  }
  // walkers: pause, pick a clear target in their walk area, walk there
  if (now - (frame.retry || 0) > 2000) {   // emotes that waited for the emote list
    frame.retry = now;
    for (const w of walkers.values()) if (w.tex.pending && SB.emotes.imageUrls?.size) setEmote(w, SB.emotes.imageUrls.has(w.want?.name) ? w.want : poolEmote(w.nick));
  }
  for (const w of walkers.values()) {
    if (w.jan) {   // M41: jannies mop (stepJanny) and rock with the mop, as on the club page
      stepJanny(w, dt);
      // (M42: the club page's swing: 9 degrees at a quicker beat while a mop stroke moves, else 7, with a small bob)
      const sw = w.mopping && w.to ? Math.sin(now / 190 + w.phase) : Math.sin(now / 230 + w.phase);
      w.sprite.material.rotation = w.leaving && w.exiting ? Math.sin(now / 160 + w.phase) * 0.06 : w.leaving ? 0 : sw * (w.mopping && w.to ? 0.157 : 0.122);
      w.sprite.center.y = w.leaving ? 0 : -Math.abs(sw) * (w.mopping && w.to ? 0.02 : 0.025);
      continue;
    }
    if (w.queued && !w.to) { w.atMark = true; w.phase += dt * 2; w.sprite.material.rotation = 0; continue; }   // M42: waiting at the rope
    if (w.pause > 0) { w.pause -= dt; }
    else if (!w.to) {
      const poly = walkPoly(w.at.x, w.at.y);
      for (let t = 0; t < 8 && !w.to; t++) { const s = randomSpot(poly >= 0 ? poly : undefined); if (s && clearLine(w.at, s)) w.to = s; }
      if (w.to) { w.from = w.sprite.position.clone(); w.dist = Math.max(1e-6, Math.hypot(w.to.p.x - w.from.x, w.to.p.z - w.from.z)); w.done = 0; }
      if (!w.to) w.pause = 1 + Math.random() * 2;
    } else {
      w.done += w.h * 0.75 * dt;   // about a body height every 1.3 s
      if (w.done >= w.dist) {
        w.sprite.position.copy(w.to.p); w.at = w.to; w.to = null; w.h = heightAt(w.at.p, w.at.y); sizeSprite(w);
        if (w.path?.length) walkTo(w, w.path.shift());   // M42: a route of several legs (the door queue's way in)
        else w.pause = w.queued ? 0 : 2 + Math.random() * 9;
      }
      else w.sprite.position.lerpVectors(w.from, w.to.p, w.done / w.dist);
    }
    w.phase += dt * (w.to ? 9 : 2);
    w.sprite.material.rotation = w.to ? Math.sin(w.phase) * 0.06 : 0;
  }
  // M41: the emotes in use move on to their current frame; the room's life; the light director's clock
  inUse.clear(); for (const w of walkers.values()) inUse.add(w.tex);
  emoteUpdates += tickEmotes(now, inUse);
  life?.step(now);
  stepQueue(now);
  stepTileBoost();
  stepDrinks();
  stepDoors(dt);
  stepWind(now, dt);
  beatU.value = ((now - T0) / 60000) * 118;
  signT.value = (now - T0) / 1000;
  if (now > (frame.dipNext ??= now + 25000 + Math.random() * 45000)) { signDip.value.set(1 + Math.floor(Math.random() * 13), signT.value + .15 + Math.random() * .25); frame.dipNext = now + 25000 + Math.random() * 45000; }
  if (useBakedLight) renderer.info.reset();
  mirrorClock.value = now * .001;
  updateFixtureField(cam);
  updateMovingMirrors(now);
  if (haloTarget) renderer.setRenderTarget(haloTarget);
  renderer.render(scene, cam);
  if (haloTarget) {
    renderBloom();
    const hu = haloQuad.material.uniforms;
    hu.camNear.value = cam.near; hu.camFar.value = cam.far; hu.camPersp.value = cam.isPerspectiveCamera ? 1 : 0;
    renderer.setRenderTarget(null);
    renderer.render(haloQuad, haloCamera);
    if (screen?.overlay) {   // M42: the screen at full resolution over the finished room (3d-screen.js)
      screen.overlayCam(cam);
      renderer.autoClear = false; renderer.render(screen.overlay, cam); renderer.autoClear = true;
    }
  }
  // names and bubbles over the picture
  for (const w of walkers.values()) {
    const p = v3.copy(w.sprite.position).project(cam);
    const on = p.z < 1 && Math.abs(p.x) < 1.2 && Math.abs(p.y) < 1.2;
    w.tag.style.display = on ? '' : 'none';
    if (on) { w.tag.style.left = `${((p.x + 1) / 2) * W}px`; w.tag.style.top = `${((1 - p.y) / 2) * H + 4}px`; }
    if (w.floats?.length) {
      const t = v3.copy(w.sprite.position); t.y += w.h * 1.08; t.project(cam);
      w.floats = w.floats.filter((f) => f.el.isConnected);
      for (const f of w.floats) {
        const u = Math.min(1, (now - f.at) / 2200);
        f.el.style.left = `${((t.x + 1) / 2) * W}px`; f.el.style.top = `${((1 - t.y) / 2) * H - 30 - 46 * u}px`; f.el.style.opacity = String(1 - u * u);
      }
    }
    if (w.bub) {
      if (now > w.bubUntil) { w.bub.remove(); w.bub = null; continue; }
      const t = v3.copy(w.sprite.position); t.y += w.h * 1.08; t.project(cam);
      // M41: kept inside the frame as the club page's placeBubble does (6 px margin; the bubble's size is measured
      // once); a speaker out of the shot has no bubble
      const hx = ((t.x + 1) / 2) * W, head = ((1 - t.y) / 2) * H - 6;
      const off = !on || hx < -40 || hx > W + 40 || head < -20 || head > H + 40;
      w.bub.style.display = off ? 'none' : '';
      if (!off) {
        if (w.bubW === undefined) { w.bubW = w.bub.offsetWidth; w.bubH = w.bub.offsetHeight; }
        w.bub.style.left = `${Math.max(6 + w.bubW / 2, Math.min(W - w.bubW / 2 - 6, hx))}px`;
        w.bub.style.top = `${Math.max(6 + w.bubH, Math.min(H - 6, head))}px`;
      }
    }
  }
  if (!help.classList.contains('off')) help.textContent =
    `3D test · ${mode === 'page' ? 'page camera' : mode} · ${walkers.size} chatters (${activeJannies().length} jannies) · ${fps} fps · ${W / PX}x${H / PX}\n` +
    'Tab free fly (hold right mouse to look, WASD, Q/E, Shift) · C page camera · wheel zoom · O orbit · H hide';
}

// ---------- start ----------
(async () => {
  const [camJson, lightsJson, sceneJson] = await Promise.all([getJson(DIR + 'camera.json'), getJson(DIR + 'lights.json'), getJson(SCENE_JSON)]);
  let gltf;
  try { gltf = await loader.loadAsync(MODEL); }
  catch (e) { msg.textContent = `The 3D model isn't there yet:\n${MODEL}`; console.warn('model', e); return; }
  room = gltf.scene;
  useBakedLight = gltf.parser.json.asset.extras?.clubLighting === 'M38';
  if (useBakedLight) renderer.info.autoReset = false;
  scene.add(room);
  room.updateMatrixWorld(true);
  room.traverse((o) => { if (o.isMesh) meshes.push(o); });
  // brightness, then one draw per material: the export has ~2,500 separate pieces (3,478 draws a frame); the pieces
  // stay (hidden) for the floor lookups, which are faster on small pieces
  room.traverse((o) => {
    if (o.isLight && useBakedLight) o.visible = false;
    else if (o.isLight) o.intensity *= LIGHT_K;
    for (const m of [].concat(o.material || [])) if (m.emissiveIntensity != null && !m.userData.glowSet) { m.emissiveIntensity *= GLOW_K; m.userData.glowSet = true; }
  });
  if (useBakedLight) prepareLook();
  if (useBakedLight) prepareWindowGlass();
  if (useBakedLight && q.get('refl') !== '0') {
    prepareWetSurfaces();
    prepareRoomMaterials();
  }
  if (useBakedLight && q.get('glow') !== '0') setupHalo();
  setupFigures();
  setupWind();
  if (q.get('merge') !== '0') {
    const groups = new Map();
    if (q.get('doors') !== '0') setupDoors();
    // (M42: the vendor's and bouncer's figure parts merge on their own, so they can be hidden together)
    for (const m of meshes) if (!m.userData.door && !m.isSkinnedMesh && !m.morphTargetInfluences && !Array.isArray(m.material)) {
      const k = m.userData.fig ? `fig:${m.material.uuid}` : m.userData.wind ? `wind:${m.material.uuid}` : m.material;
      (groups.get(k) || groups.set(k, []).get(k)).push(m);
    }
    const merged = new THREE.Group(); merged.name = 'merged';
    for (const [key, list] of groups) {
      const mat = list[0].material;
      if (list.length < 2) continue;
      const anyIndex = list.some((m) => m.geometry.index), allIndex = list.every((m) => m.geometry.index);
      const geos = list.map((m) => { let g = m.geometry.clone(); if (anyIndex && !allIndex && g.index) g = g.toNonIndexed(); g.applyMatrix4(m.matrixWorld); for (const k of Object.keys(g.morphAttributes)) delete g.morphAttributes[k]; return g; });
      const names = Object.keys(geos[0].attributes).sort().join();
      if (geos.some((g) => Object.keys(g.attributes).sort().join() !== names)) { geos.forEach((g) => g.dispose()); continue; }
      const g = mergeGeometries(geos, false);
      geos.forEach((x) => x.dispose());
      if (!g) continue;
      const wind = typeof key === 'string' && key.startsWith('wind:');
      const mm = new THREE.Mesh(g, wind ? windMaterial(mat) : mat); mm.name = `merged ${mat.name}${wind ? ' (wind)' : ''}`;
      if (wind) mm.frustumCulled = false;   // (the bend moves the crowns past the merged box a little)
      merged.add(mm);
      if (typeof key === 'string' && key.startsWith('fig:')) figures.push(mm);
      for (const m of list) m.visible = false;
    }
    scene.add(merged);
  }
  const gltfCam = gltf.cameras.find((c) => /pagecam/i.test(c.name)) || gltf.cameras[0];
  applyCamera(camJson, gltfCam);
  if (mirrors.size) { makeFixtureField(lightsJson?.mesh_emitters || []); setupFloorPools(); }
  pageCam.layers.enable(2);
  flyCam.layers.enable(2);
  addLights(lightsJson);
  if (!room.getObjectByProperty('isLight', true) && !lightsJson) scene.add(new THREE.HemisphereLight(0x8a7cff, 0x201030, 1.2));
  if (sceneJson) {
    walk = sceneJson.walk || []; avoid = sceneJson.avoid || []; person = sceneJson.person || null;
    spots = sceneJson.spots || []; entries = sceneJson.entries || [];
  }
  const mid = floorAt(960, 640) || new THREE.Box3().setFromObject(room).getCenter(new THREE.Vector3());
  center.copy(mid);
  scale = camJson?.ortho_width ? camJson.ortho_width / 50 : Math.max(0.2, pageCam.position.distanceTo(center) / 20);
  updateFixtureField(cam);
  captureReflections();
  msg.textContent = '';
  // real chat only: DGG through this server's relay, Kick through /kick/events
  SB.cfg.relay = location.host;
  // M41: mods walk in as jannies (DGG `moderator` feature, Kick `moderator` badge), as on the club page
  if (q.get('dgg') !== '0') SB.on('msg', (m) => (isDggMod(m) ? onModMessage : onChat)('d', m.nick, m.text, m.tokens));
  dance = sceneJson?.dancefloor?.corners || null;
  danceGrid = sceneJson?.dancefloor?.grid || null;
  // M42: the art pack's door queue marks and drink sheet (the club page reads them from the same manifest)
  getJson('/club/art/pack-m/manifest.json').then((m) => {
    queueArt = spaceQueue(m?.queue || null);
    if (m?.drinks?.file) new THREE.TextureLoader().load('/club/art/pack-m/' + m.drinks.file, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
      drinkSheet = { tex, cols: m.drinks.cols || 1, rows: m.drinks.rows || 1 };
    });
  });
  // the screen (M41): the club page's screen content on the 3D screen surface
  if (sceneJson?.screen?.corners && q.get('screen') !== '0') screen = makeScreen({ scene, meshes, pageCam, W, H, corners: sceneJson.screen.corners, px: PX,
    hd: HD && !!haloTarget, chatters: () => [...walkers.values()].filter((w) => !(w.jan && w.auto)) });
  if (screen) screen.quad.layers.set(2);
  if (screen?.overlay) screen.setDepth(haloTarget.depthTexture, nativeSize, PX);
  // the server link: panel settings (screen texts, LED, jannies) always, Kick chat unless kick=0
  const es = new EventSource('/kick/events');
  es.addEventListener('ctl', (ev) => { let m; try { m = JSON.parse(ev.data); } catch { return; } screen?.onCtl(m); if (m?.type === 'settings') { janSetting(m.values); lifeSetting(m.values); }
    if (m?.type === 'cmd' && m.cmd === 'test' && /gift/.test(m.what || '')) life?.vip?.(); });
  // M42: a gifted sub (DGG `support` through core.js, Kick `support` events) brings the VIP bottle's sparkler (F5)
  const gift = (d) => { if (/GIFT/.test(d?.kind || '') && ctlValues.vipBottle !== false) life?.vip?.(); };
  SB.on('support', gift);
  es.addEventListener('support', (ev) => { try { gift(JSON.parse(ev.data)); } catch { /* */ } });
  if (q.get('kick') !== '0') es.onmessage = (ev) => {
    let m; try { m = JSON.parse(ev.data); } catch { return; }
    if (!m?.nick || !m.text) return;
    const mod = Array.isArray(m.badges) && m.badges.includes('moderator');
    (mod ? onModMessage : onChat)('k', m.nick, m.text, kickTokens(m.text));
  };
  getJson('/ctl/settings').then((r) => { janSetting(r?.values); lifeSetting(r?.values); });
  pollMods(); setInterval(pollMods, 60_000);
  setTimeout(janDuty, 4000); setInterval(janDuty, 5000);
  SB.start();
  frame();
  window.READY = true;
  // the room's life (M41, club/3d-life.js): loads its art while the room already runs; `life=0` leaves it out
  if (q.get('life') !== '0') makeLife({ scene, meshes, pageCam, W, H, walkers }).then((l) => { life = l; if (l) { for (const m of figures) m.visible = false; l.setShowers(ctlValues.showers); } }).catch((e) => console.warn('life', e));
  window.club3d = { THREE, scene, renderer, get pageCam() { return pageCam; }, flyCam, walkers, floorAt, captureReflections, get cam() { return cam; },
    get life() { return life; }, get screen() { return screen; }, emoteStats, doors, activeJannies, mirrors };
  // for the capture tool's progress lines
  window.stats = () => ({ chatters: walkers.size, jannies: activeJannies().map((j) => j.nick), emotes: { ...emoteStats(), framesDrawn: emoteUpdates }, lifeSprites: life?.count() ?? null,
    draws: renderer.info.render.calls, fps, queue: queue.length, drinks: [...walkers.values()].filter((w) => w.drink?.visible).length,
    dancers: [...tileBoostU.value].filter((v) => v > 0).length, leaving: [...walkers.values()].filter((w) => w.leaving).length,
    doorsOpen: doors.filter((d) => d.open > 0.5).length, rain: +(life?.weather.rain ?? 0).toFixed(2) });
})();
