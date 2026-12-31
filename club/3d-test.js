// 3D test of the club (owner, 10 Dec 2026): the room drawn live with three.js from a glTF of the club scene; chatters
// from real DGG and Kick chat walk the club's own walk area (scene.json) as emote cutouts standing in the 3D room.
// M43 (11 Dec 2026, "reach full parity"): the club page's crowd, director, shows, crowd moments and panel run here too
// (club/3d-crowd.js). See 3d-test.html for the address options and keys.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { tickEmotes, emoteStats } from './3d-emotes.js';
import { makeFireworks, fireworksUniforms, flare, clubSky, shoreSky, washShader } from './3d-fireworks.js';
import { makeCrowd } from './3d-crowd.js';
import { power as partyPower, tiles as partyTiles, stepParty, makeRig, mirrorSweep, sandCue, sandShader } from './3d-party.js'; // U1
import { house, declarations, lightRoom, lightStatics, addSpill, spillVertex, wetLight } from './3d-crossfade.js';
import { makeScreen } from './3d-screen.js';
import { makeLife, limboImage } from './3d-life.js';
import { LIT, shoreLight, shoreUniforms } from './3d-light.js';
import { shoreCaster } from './3d-shore.js';
import { makeBeach, R3_PACK, F3_PACK } from './3d-beach.js'; // F3
import { makeMirror } from './3d-mirror.js';
import { makePieces, bodyHidden } from './3d-pieces.js';
import { makeOccl, OCCL_EPS } from './3d-occl.js';
import { makeVehicles } from './3d-vehicles.js';   // the street's vehicles, and the room's own new pieces (statics)
import { makeDetails, furnish } from './3d-details.js';   // the many small things that move
import { makeLooks } from './3d-looks.js';   // the filters that redraw the picture
import { makeAddons } from './3d-addon.js';   // private add-ons (not in this repo)
import { makeReady } from './3d-ready.js';   // 23 Dec 2026: programs made before something new is drawn
import { makeDusk } from './3d-dusk.js';
import { makeQuickdraw } from './3d-quickdraw.js';   // OPUS-Q1: the Quickdraw chat vote and the winner's 3D move

const q = new URLSearchParams(location.search);
let partyRig; // U1
// F1: finer floor cells only. Same world axes, threshold, jitter and gains.
const fineStreak = q.get('streak') !== 'old';
// M47c: at the page camera the chatters (and everything else in the page's people layer) are covered by the page's own
// walk-behind pieces and rules (club/3d-occl.js), not by the room's depth; `occl=depth` keeps the room's depth (M47b)
const OCCL = q.get('occl') === 'depth' ? 'depth' : 'pieces';
const OCU = { on: { value: 0 }, dec: { value: 0 } };   // (on: the people layer squeezed and cut now; dec: the depth to read back)
let occl = null, occlNow = false;
const W = 1920, H = 1080;
// render resolution: one picture pixel = PX stage pixels (2 = 960x540, the club's art). Owner, 11 Dec 2026: "an option to
// change the resolution": ?px= on the address wins, else the last choice made with Shift+P (kept in this browser)
// M48c (owner, 11 Dec 2026: "there's also options for 1440p and 4K"): px 0.75 = 2560x1440 and 0.5 = 3840x2160, drawn above
// the 1920x1080 stage (sharp when the window or OBS source is that big, supersampled when it isn't)
// Owner, 12 Dec 2026: "let's try keeping it at 1080p as the default, and then there should be an option for lower
// resolution, which will be 960 by 540, and then ... 1440p and 4K": px 1 is the default, the choices are 1080p, 1440p,
// 4K and 960x540 (640x360 and 480x270 are gone; an old ?px=3 or 4 snaps to 960x540). The choice is kept under a new key,
// so browsers that saved the old default (960x540) start at 1080p.
const PX_STEPS = [1, 0.75, 0.5, 2];
const PX_OK = (v) => { v = Number(v); if (!(v > 0)) return 0; return PX_STEPS.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a)); };
const PX_NAME = { 2: '960x540', 1: '1080p', 0.75: '1440p', 0.5: '4K' };
const resText = () => `${PX_NAME[PX] && PX_NAME[PX].includes('x') ? '' : PX_NAME[PX] + ' '}${Math.round(W / PX)}x${Math.round(H / PX)}`;
const PX_SAVED = (() => { try { return Number(localStorage.getItem('club3d.res')) || 0; } catch { return 0; } })();
// M48a: Shift+P changes it live (setPx): the renderer stays, its size and the picture's targets follow, the room runs on
let PX = PX_OK(q.get('px')) || PX_OK(PX_SAVED) || 1;
const MAX = Math.max(1, Math.min(150, Number(q.get('max')) || 40));
const MODEL = q.get('model') || '/club/art/club3d-d/club.glb';   // F3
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
const label = document.getElementById('label'), bubbles = document.getElementById('bubbles'), evLayer = document.getElementById('ev');
if (q.get('label') === '0') label.remove();
const fit = () => { const k = Math.min(innerWidth / W, innerHeight / H); stage.style.transform = `translate(${(innerWidth - W * k) / 2}px, ${(innerHeight - H * k) / 2}px) scale(${k})`; };
addEventListener('resize', fit); fit();

// ---------- renderer: drawn at 960x540 (px=2) and scaled up with hard pixels, like the club's art ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: PX <= 1, powerPreference: 'high-performance' });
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
const rnd = (a, b) => a + Math.random() * (b - a);
const getJson = async (u) => { try { const r = await fetch(u, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; } };

let room = null, meshes = [], center = new THREE.Vector3(), pmrem = null, envRT = null;
let useBakedLight = false;
// ---------- M44: the beach below the club (club/art/beach3d-a, the beach-h scene in the club model's world) ----------
// One tall orthographic picture: the club (stage y 0-1079), the park and the beach (1080-2687). The beach model is drawn
// with the beach pack's own picture projected onto it from the page camera (club/3d-beach.js composes that picture as the
// club page does: the night and sunset plates, their loops and lights, the rain), so at the page camera it is the pack
// pixel for pixel and in free fly the same colours lie on the 3D shapes; faces the page camera never sees keep the
// model's own colours. ?beach=0 leaves the beach out, ?beachmodel= picks another model.
const BEACH_MODEL = q.get('beachmodel') || '/club/art/beach3d-a/beach.glb';
// M45: the seam at stage y 1080 (the club page: the club's picture above, the park plate below). With the page camera the
// club model is clipped at that line and the beach model below it, so neither shows on the other's side: the club's
// near lane and curb no longer reach into the park in navy and grey; `seam=0` turns it off. (free fly: both whole)
const SEAM = { plane: new THREE.Plane(), c: 0, on: { value: 0 }, enabled: q.get('seam') !== '0', night: { value: null }, k: { value: 0 } };
const BW = { dusk: { value: 0 }, mesh: null, plateTex: null, seen: null, sunU: { value: null }, sunK: { value: 0 }, viewRect: { value: new THREE.Vector4(0, 0, 0, 0) },
  plateU: { value: null }, ready: false, anchors: null };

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
  const ws = crowd ? [...crowd.walkers.values()] : [], vis = []; for (const w of ws) { vis.push(w.sprite.visible); w.sprite.visible = false; }
  scene.environment = null;
  cube.update(renderer, scene);
  let i = 0; for (const w of ws) w.sprite.visible = vis[i++];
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
  const pos = [], color = [], shape = [], coords = [], tileIds = [];
  function lobe(part, tint, width, length, power, pool, tileId = -1) {
    for (const [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]) {
      coords.push(u,v);
      pos.push(...part.position);
      color.push(...tint.map(c => c * power));
      shape.push(width*.80,length,pool);
      tileIds.push(tileId);
    }
  }
  // The Cycles source places its glossy-ray-only apertures in layout units
  // (m10_reflections.py). Register their feet on the receiving planes once.
  // Widths and lengths thereafter live in the room and turn with the view.
  const ray = new THREE.Raycaster(), foot = new THREE.Vector3();
  const axis = pageCam.getWorldDirection(new THREE.Vector3());
  const perPixel = (pageCam.right - pageCam.left) / W;
  function aperture(x,y,w,h,hex,power,height,pool=.12,id=height < 0 ? -2 : -1) {
    ray.setFromCamera(new THREE.Vector2(2*x/W-1,1-2*y/H),pageCam);
    ray.ray.at((height-ray.ray.origin.y)/ray.ray.direction.y,foot);
    lobe({position:foot.toArray()},new THREE.Color(hex).toArray(),w*perPixel,
      h*perPixel/Math.abs(axis.y),power,pool,id);
  }
  const roadLamps = [[73,705],[269,955],[549,1008],[1282,868],[1815,759],[741,895],
    [893,869],[1041,838],[1218,810],[1437,768],[1573,742],[1707,714]];
  roadLamps.forEach(([x,y],i) => {
    const warm = i < 5 || (i >= 6 && i <= 8);
    aperture(x,y,i<5?36:29,i<5?294:275,warm?0xffcc9a:0xff72ce,warm?2.45:1.75,-.36,.23,i<5 ? -2 : -7);
    if (i<5 || i===6 || i===7) aperture(x-13,y+10,21,220,0xf45bbb,.68,-.36,.12,i<5 ? -2 : -7);
  });
  for (const [x,y] of [[824,899],[1660,763]]) aperture(x,y,39,203,0x68d4ff,1.9,-.36);
  // M41: the left street (0-280, 650-1000) has several orange and pink returns from the west wall's lit windows and
  // its lamps in the target; pass 3 had one
  for (const [x,y,w,h,col,k] of [[132,792,22,170,0xffa25a,1.55],[164,852,20,150,0xfc5ccf,1.25],[104,748,18,120,0xff7ad0,.95],
    [226,905,20,120,0xffb070,1.1],[268,968,26,110,0xffc890,1.6]]) aperture(x,y,w,h,col,k,-.36,.12,-7);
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
      lobe(parts[0], parts[0].color_linear, .58, 4.7, .90, .43, node.startsWith('Truss.1') ? -3 : -4);
    } else if (/^Bay\.Shimmer\./.test(node)) {
      const part = parts.reduce((a,b) => a.strength > b.strength ? a : b);
      lobe(part, part.color_linear, .60, 9.5, 1.15, .16, -2);
    } else if (/^Dance tile .*row 6 col [1-8]$/.test(node)) {
      // M40: vivid pink and cyan returns under the dance floor's front edge (weaker than pass 1's mirror image)
      const c = parts[0].color_linear, m = Math.max(...c, 1e-4);
      // (M42: stronger, the target's front-edge reflection 86,60,143 at 520-940, 730-800)
      const tileId = 5 * 8 + Number(node.at(-1)) - 1; // U1: zero-based front row
      lobe(parts[0], c.map((v) => (v / m) ** 1.6 * m), .48, 3.9, 2.7, .07, tileId);
    }
  }
  if (LIT) addSpill(aperture);
  const geo = new THREE.BufferGeometry();
  for (const [name,data,size] of [['position',pos,3],['tint',color,3],['shape',shape,3],['uv',coords,2]])
    geo.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  geo.setAttribute('tileId', new THREE.Float32BufferAttribute(tileIds, 1));
  spillShader = new THREE.ShaderMaterial({
    uniforms: { ...house, partyPower, partyTiles, eye: {value:new THREE.Vector3()}, direction: {value:new THREE.Vector3()}, perspective: {value:false} },
    side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `${LIT ? declarations : ''}\nattribute vec3 tint, shape;
      attribute float tileId; uniform float partyPower; uniform vec3 partyTiles[48];
      uniform vec3 eye, direction; uniform bool perspective;
      varying vec3 vTint, vShape; varying vec2 offset; varying float road;
      void main() {
        vec2 delta = perspective ? eye.xz - position.xz : direction.xz;
        vec2 axis = delta / max(.0001,length(delta));
        vShape = shape; vTint = tint;
        if (tileId >= 0.) {
          vTint = mix(tint, 3.2 * partyTiles[int(tileId)], partyPower);
          vShape.xy *= 1. + partyPower * vec2(.65, .65);
        }
        ${LIT ? spillVertex : ''}
        offset = vec2((uv.x-.5)*8.*vShape.x, mix(-2.,vShape.y,uv.y));
        vec2 world = position.xz + offset.x*vec2(axis.y,-axis.x) + offset.y*axis;
        gl_Position = vec4(world.x/32., (world.y-2.)/40., 0., 1.);
        road = float(abs(position.y + .36) < .001);   // U3 (merge: vShape/vTint are set above, before U1's party tint)
      }`,
    fragmentShader: `varying vec3 vTint,vShape; varying vec2 offset; varying float road;
      void main() {
        float y = clamp(offset.y/vShape.y,0.,1.);
        // U3: give the road apertures a hot core and feathered shoulders of similar total energy.
        // The club and bay keep M39's flat-topped profile.
        float w = vShape.x * (.34 + .30 * sqrt(y));
        float cross = offset.x/w;
        float profile = road > .5 ? exp(-1.18 * cross * cross) : 1. - smoothstep(.55, 1., abs(cross));
        float stripe = profile * smoothstep(-.4,.65,offset.y) * pow(1.-y,1.05) * 1.25;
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

let lastPartySpill = 0;
function updateFixtureField(camera) {
  if (!spillScene) return;
  camera.getWorldDirection(spillDir).negate();
  camera.getWorldPosition(spillEye);
  if (Math.hypot(spillDir.x, spillDir.z) > 1e-4) streakAxis.value.set(spillDir.x, spillDir.z).normalize();
  const u = spillShader.uniforms, perspective = camera.isPerspectiveCamera;
  if (u.perspective.value === perspective && spillDir.distanceToSquared(u.direction.value) < .0001 &&
      (!perspective || spillEye.distanceToSquared(u.eye.value) < .01) &&
      // U1: refresh the colored returns at the art rate, and once more on switch-off.
      (partyPower.value ? mirrorClock.value - lastPartySpill < 1 / 24 : !lastPartySpill)) return;
  lastPartySpill = partyPower.value ? mirrorClock.value : 0;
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
  // A constant house exposure in the cache. Dim the return at lookup so
  // a zoom mid-fade never leaves a half-lit copy in a stationary mirror.
  const level = house.ltDown.value;
  house.ltDown.value = 0;
  try { r.onBeforeRender(renderer, scene, camera); }
  finally { house.ltDown.value = level; }
  captureHeight.value = -100;
  plane.project.copy(r.material.uniforms.textureMatrix.value).multiply(r.matrixWorld.clone().invert());
  plane.view.copy(camera.matrixWorld);
  plane.lens.copy(camera.projectionMatrix);
  for (const input of mirrorInputs) input.map.value = input.plane.reflector.getRenderTarget().texture;
}

function updateMovingMirrors(now, cam) {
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

// V3FX: a less displaced contact sample under the light streaks.
// Alpha in this one target carries the source height. Sky/background clears to 1.
const mirrorRoom = q.get('mirrorroom') !== '0' && q.get('refl') !== '0';
const roomMap = { value: emptyMirror };
const roomProject = { value: new THREE.Matrix4() };
const roomReturn = `
  vec3 roomReturn(vec3 base, vec4 image, float grain, float gain) {
    float stamp = 1. - smoothstep(.46, .74, image.a);
    // Undo part of the capture's height attenuation and tint the dark silhouettes violet.
    vec3 surface = min(image.rgb * (1.15 + 3.2 * image.a), vec3(.54)) + vec3(.013,.005,.033);
    // Preserve dark gaps and the brightest neon while lifting the furniture.
    float weight = min(.91, gain * 1.95 * stamp * (.42 + .58 * min(grain, 1.)));
    return mix(base, surface, weight);
  }`;

// M39 (pass 2): only bright sources streak. The mirror is read through a bright-pass and smeared down the screen in
// a few nearest-texel taps. F1 breaks the floor into fine columns. U3 keeps pavement continuous across each row.
// The club floor gets its violet tone and the coloured light pools
// (dance floor spill, trusses, frog spot) from `floorPools`.
const streakAxis = { value: new THREE.Vector2(0, 1) };
const POOLS = 12;
const floorPools = { value: Array.from({ length: POOLS }, () => new THREE.Vector4()) };
const floorPoolColors = { value: Array.from({ length: POOLS }, () => new THREE.Vector3()) };
// (M42 tuning helper while matching: a number from the address, else the default; written into the shaders)
const TUNE = (k, d) => { const v = Number(q.get('t_' + k)); return (Number.isFinite(v) && q.has('t_' + k) ? v : d).toFixed(4); };
// The wet floor and the raised inlay share one incident light field in
// room coordinates. Only the specular returns above it break into rows.
const floorWash = `
  uniform vec4 fwLight, fwWash[4];
  uniform vec3 fwFountains;
  float poolAt(vec2 offset, vec2 radius) {
    vec2 d = offset / radius;
    float fall = 1. / (1. + dot(d,d));
    return fall * fall;
  }
  vec3 burstLight(vec2 p) {
    vec3 light = .088 * fwLight.rgb;
    // The four arches face the room from behind the bar. Stretch the
    // washes into the room and let each one drift with its shell.
    const vec4 arches = vec4(.65, 9.7, 14.45, 18.9);
    for (int i=0; i<4; i++) {
      float drift = fwWash[i].w - (float(i)+.5)*.25;
      vec2 center = vec2(arches[i]+drift*23., -2.+drift*28.);
      light += .21 * fwWash[i].rgb * poolAt(p-center, vec2(7.5, 14.));
    }
    light += .24 * fwFountains * poolAt(p-vec2(-10.,3.), vec2(11.,10.));
    return light;
  }`;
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
    if (mirrorRoom && f.floor) {
      roomProject.value = plane.project;
      mirrorInputs.push({ map: roomMap, plane });
    }
    mat.customProgramCacheKey = () => 'wet3-' + f.gain + (f.floor ? '-floor' : '') + (f.water ? '-water' : '') + (f.sidewalk ? '-walk' : '') + (f.street ? '-street' : '') + (f.shimmer ? '-shim' : '');
    mat.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, fireworksUniforms);
      if (LIT) Object.assign(shader.uniforms, house);
      shader.uniforms.clubMirror = map;
      shader.uniforms.clubSpill = { value: spillTarget.texture };
      shader.uniforms.clubProject = { value: plane.project };
      shader.uniforms.clubTime = mirrorClock;
      shader.uniforms.clubAxis = streakAxis;
      shader.uniforms.clubPools = floorPools;
      shader.uniforms.clubPoolColors = floorPoolColors;
      if (f.floor) shader.uniforms.partyPower = partyPower;
      shader.vertexShader = 'varying vec3 clubWorld;\n' + shader.vertexShader.replace(
        '#include <project_vertex>', '#include <project_vertex>\n clubWorld = (modelMatrix * vec4(transformed, 1.)).xyz;');
      shader.fragmentShader = `varying vec3 clubWorld;
        ${LIT ? declarations : ''}
        ${f.floor ? floorWash : washShader}
        uniform vec4 fwDisplay;
        uniform sampler2D clubMirror, clubSpill;
        uniform mat4 clubProject;
        uniform float clubTime;
        uniform vec2 clubAxis;
        ${mirrorRoom && f.floor ? roomReturn : ''}
        ${f.water ? BAY_BANDS : ''}
        ${f.floor ? `uniform float partyPower; uniform vec4 clubPools[${POOLS}]; uniform vec3 clubPoolColors[${POOLS}];` : ''}
        ${HASH}
        ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
          vec4 mirrorCoord = clubProject * vec4(clubWorld, 1.);
          vec2 uv = mirrorCoord.xy / mirrorCoord.w;
          // columns across the view direction (about two native pixels wide at the page camera), each with its
          // own strength and its own breaks along the streak: world-anchored, so they hold still when the camera moves
          vec2 across = vec2(clubAxis.y, -clubAxis.x);
          float acrossW = dot(clubWorld.xz, across);
          float along = dot(clubWorld.xz, clubAxis);
          ${f.street || f.sidewalk ? `
          // U3: keep pixel rows, but interpolate both displacement and light across the pavement.
          // A hard change of phase at a band boundary used to split even a single lamp in two.
          float row = floor(along * 9.);
          float band = acrossW * .9;
          float cell = floor(band);
          float t = smoothstep(0., 1., fract(band));
          float rough = mix(clubHash(row * 3.31 + cell * 7.7), clubHash(row * 3.31 + (cell + 1.) * 7.7), t);
          float grain = mix(clubHash(row * 5.7 + cell * 1.3), clubHash(row * 5.7 + (cell + 1.) * 1.3), t);
          float jit = .075 * sin(row * .61 + band * 1.3) + .055 * sin(row * 1.37 - band * 1.9)
                    + (rough - .5) * .25;
          float colGain = ${f.street ? '.72 + .34' : '.54 + .46'} * grain;` : `
          float col = floor(acrossW * ${f.floor && fineStreak ? '15.' : '9.5'});
          float colRand = clubHash(col * 1.37 + 3.1);
          // rows about two native pixels deep, each shifted sideways by its own random amount: the jagged,
          // pixel-stepped edge of a return on wet ground (random per row and streak, so no coherent waves)
          float row = floor(along * ${f.floor ? (fineStreak ? '13.' : '8.') : '4.5'});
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
          // its mirror image. A separate tap preserves the fine legs of stools and trusses.
          ${mirrorRoom && f.floor ? 'vec4 furniture = texture2D(clubMirror, uv + vec2(jit*.005,0.));' : ''}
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
          outgoingLight *= 1. - partyPower * .48; // U1: deeper violet under the moving reflections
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
          ${LIT ? wetLight(f) : ''}
          ${f.water ? `
          // (M42: the shimmer strips' broad lobes washed the lower bay lavender: much less of them there)
          outgoingLight += spill * broken * wet * ${TUNE('wsp', .08)} * (1. - .75 * nearBay);
          outgoingLight += echo * (${f.gain.toFixed(2)} * (.25 + 1.40 * broken) * inside * ink * wet) * (1. - .30 * nearBay);
          // yellow glints: lit windows caught on single ripple crests, twinkling
          float glint = step(.988, clubHash(floor(clubWorld.x * 5.) * 3.17 + floor(clubWorld.z / .11) * 11.3 + floor(clubTime * .7 + clubHash(cell.x + cell.y * 7.) * 5.)));
          outgoingLight += vec3(.95, .52, .10) * glint * .75 * wet;` : `
          outgoingLight += spill * colGain * wet * ${f.sidewalk ? (LIT ? '.54' : '.22') : '1.'};
          ${mirrorRoom && f.floor ? 'outgoingLight = roomReturn(outgoingLight, furniture, colGain, .61 * inside' + (LIT ? ' * .36 * (1.-ltDown)' : '') + ');' : ''}
          outgoingLight += echo * (${f.gain.toFixed(2)} * inside * ink * wet * (.35 + .65 * colGain));`}
          ${LIT && !f.floor ? 'outgoingLight *= 1.-.35*ltDown;' : ''}
          if (fwLight.w > 0. && clubCaptureHeight < -10.) {
            ${f.floor ? 'outgoingLight += burstLight(clubWorld.xz);' :
              f.water ? `outgoingLight += (sweep((clubWorld.x-12.)/13.+.035*wave,broken)*.41
                          + fwDisplay.rgb*(.06+.22*broken)) * wet;` :
              `outgoingLight += (sweep(clubWorld.x/45.+.5+.21*jit,colGain)*.27
                          + fwDisplay.rgb*(.048+.122*colGain)) * wet;`}
          }
          #include <opaque_fragment>
          ${f.floor ? `// M42: the club floor carries alpha 0.96 in the picture: the final pass grades it gentler and leaves it out
          // of the stepped shading (it banded the smooth floor and the medallion)
          gl_FragColor.a = .96;` : ''}`);
    };
    mesh.material = mat;
  }
}

function prepareRoomMaterials() {
  // The field has its own grade. The figures, chips and brass share an
  // atlas material with unrelated props, so keep the batch and mask in 3D.
  const inlay = new Set(meshes.filter(m => nameOf(m).some(n =>
    /^(Violet aggregate field|Black cat profile|Brass outer divider)$/.test(n))).map(m => m.material));
  const materials = new Set(meshes.map(m => m.material));
  for (const mat of materials) {
    const compile = mat.onBeforeCompile;
    const key = mat.customProgramCacheKey();
    const medallion = inlay.has(mat);
    mat.customProgramCacheKey = () => 'club-radiance-' + key + (medallion ? '-inlay' : '');
    mat.onBeforeCompile = function(shader, renderer) {
      compile.call(this, shader, renderer);
      shader.uniforms.clubCaptureHeight = captureHeight;
      shader.vertexShader = 'varying float sourceHeight;\n' + shader.vertexShader.replace(
        '#include <project_vertex>', '#include <project_vertex>\n sourceHeight = (modelMatrix * vec4(transformed,1.)).y;');
      if (medallion) {
        Object.assign(shader.uniforms, fireworksUniforms);
        shader.vertexShader = 'varying vec2 inlayXZ;\n' + shader.vertexShader.replace(
          '#include <project_vertex>', '#include <project_vertex>\n inlayXZ = (modelMatrix * vec4(transformed,1.)).xz;');
        shader.fragmentShader = 'varying vec2 inlayXZ;\n' + floorWash + shader.fragmentShader.replace('#include <opaque_fragment>', `
          if (fwLight.w > 0. && clubCaptureHeight < -10. && sourceHeight > .025 && sourceHeight < .06) {
            vec2 d = inlayXZ - vec2(5.632, 6.969);
            if (dot(d,d) < 3.4*3.4) {
              // Preserve the dark enamel and the highlights on the fleece.
              float reflectance = smoothstep(.008,.09,max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)));
              float highlight = smoothstep(.045,.15,outgoingLight.g);
              outgoingLight += burstLight(inlayXZ) * (mix(.28,1.,reflectance) + .38*highlight);
            }
          }
          #include <opaque_fragment>`);
      }
      shader.fragmentShader = 'varying float sourceHeight; uniform float clubCaptureHeight;\n' +
        shader.fragmentShader.replace('#include <opaque_fragment>', `
          if (clubCaptureHeight > -10.) {
            // Rough surfaces retain nearby shapes. High parts of the facade
            // contribute much less than the railing immediately above them.
            outgoingLight *= exp(-.72 * max(0.,sourceHeight - clubCaptureHeight));
          }
          #include <opaque_fragment>`);
      // Write last, after the facade bloom markers. Their weights must
      // never masquerade as nearby objects in the floor capture.
      if (mirrorRoom) shader.fragmentShader = shader.fragmentShader.replace(/}\s*$/, `
          if (abs(clubCaptureHeight - .022) < .001) {
            // Let the mirror see past the thin dance inset and its tiles.
            if (sourceHeight < .065) discard;
            gl_FragColor.a = min(.96, sourceHeight * .19);
          }
        }`);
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
const canopyKick = 'exp(-fract(clubBeat) * 4.)';
const tileGlints = q.get('a4') !== '0';

// V1R. Only split these receivers out of the baked atlas. The normal and
// position attributes already survive the static merge in world space.
function prepareRoomLight() {
  const arches = q.get('a2') !== '0', steps = q.get('b3') !== '0';
  const made = new Map();
  for (const mesh of meshes) {
    const names = nameOf(mesh), base = mesh.material;
    let effect;
    if (arches && names.some(n => /^(Entrance [12] .*arch|Entrance\.\d+\.(Shell|Pilasters)$)/.test(n))) effect = shellLight;
    else if (tileGlints && names.some(n => /^Square mirror tessera/.test(n))) effect = tileGlint;
    else if (steps && names.some(n => /^Bar entrance .*four curved risers/.test(n)) && /^page-/.test(base.name)) effect = stairLight;
    else continue;
    const key = effect.name + base.uuid;
    if (!made.has(key)) {
      const mat = base.clone();
      mat.customProgramCacheKey = () => 'club-' + key;
      mat.onBeforeCompile = effect;
      made.set(key, mat);
    }
    mesh.material = made.get(key);
  }
}

function shellLight(shader) {
  // The two fans are different sizes. Measure from each fan's crown in
  // the fixed page axes of club3d-d/club.glb, independent of view or zoom.
  shader.vertexShader = 'varying vec3 fanLocal;\n' + shader.vertexShader.replace('#include <project_vertex>', `
    #include <project_vertex>
    vec3 wall = (modelMatrix * vec4(transformed, 1.)).xyz;
    vec2 p = vec2(960. + 38. * wall.x, 540. - 34.154 * wall.y + 16.658 * wall.z);
    vec2 fan = p.x < 540. ? p - vec2(287., 390.) : (p - vec2(813., 312.)) * 1.12;
    fanLocal = vec3(fan, abs((mat3(modelMatrix) * normal).z));`);
  shader.fragmentShader = 'varying vec3 fanLocal;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
    // Let the rim graze the stone cheeks and the arch below the narrow
    // end. Preserve the bright glass, dark mullions and recessed sides.
    vec2 f = fanLocal.xy;
    float rim = f.y < 39. ? length(f - vec2(0.,39.)) - 39. :
                abs(f.x) - max(0., 39. - .54 * (f.y - 39.));
    float warm = exp(-.005 * rim * rim) * (1. - smoothstep(94., 121., f.y));
    float cool = exp(-.00068 * (f.y + 6.) * (f.y + 6.)) * (1. - smoothstep(-8., 14., f.y));
    float stone = smoothstep(.038, .10, outgoingLight.r) * (1. - smoothstep(.28, .54, max(outgoingLight.r, outgoingLight.g)));
    float ridge = .12 + .88 * smoothstep(.3, .88, fanLocal.z);
    outgoingLight += stone * ridge * (vec3(.27,.076,.032) * warm + vec3(.012,.18,.28) * cool);
    #include <opaque_fragment>`);
}

function tileGlint(shader) {
  // Each of the 158 squares has one flat normal. Two opposing highlights
  // follow the wall dots across the rows on either side of the equator.
  shader.uniforms.mirrorSweep = mirrorSweep;
  if (LIT) Object.assign(shader.uniforms, house);
  shader.vertexShader = (LIT ? declarations : '') + 'uniform vec3 mirrorSweep; varying vec3 glint;\n' + shader.vertexShader.replace('#include <project_vertex>', `
    #include <project_vertex>
    vec3 facet = normalize(mat3(modelMatrix) * normal);
    float aim = dot(normalize(facet.xz), mirrorSweep.xy);
    float hot = smoothstep(.82, 1., abs(aim)) * (1. - smoothstep(.04, .20, abs(abs(facet.y) - .16)));
    glint = mix(${LIT ? 'ltLeft, ltRight' : 'vec3(1.70,.28,.84), vec3(.16,1.38,1.75)'}, step(0.,aim)) * hot * mirrorSweep.z;`);
  shader.fragmentShader = 'varying vec3 glint;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
    outgoingLight += glint;
    #include <opaque_fragment>`);
}

function stairLight(shader) {
  // The atlas primitive contains the four rolled lips plus the treads.
  // Light the full pink edge, including the upper bevel, leaving the gaps.
  shader.uniforms.stairCue = sandCue;
  shader.vertexShader = 'uniform vec2 stairCue; varying vec2 stair;\n' + shader.vertexShader.replace('#include <project_vertex>', `
    #include <project_vertex>
    float h = (modelMatrix * vec4(transformed, 1.)).y;
    float row = floor(h / .225 + .5);
    float lip = vec4(.22, .44, .67, .91)[int(clamp(row - 1., 0., 3.))];
    float phase = mod(stairCue.y, 32.) - row;
    // Hold the top edge for one beat before it fades.
    if (row == 4.) phase -= clamp(phase, 0., 1.);
    // club3d-d/club.glb has 55 mm fronts. The 4 mm tolerance excludes
    // the smaller roll at the foot of the next stair and the flat tread.
    vec3 n = mat3(modelMatrix) * normal;
    float edge = min(abs(abs(h - lip) - .0275), abs(h - lip - .055));
    float front = step(edge, .004) * step(.3, n.z) * step(-.1, n.y);
    stair = vec2(h - lip, front * stairCue.x * (1. - smoothstep(.08, .84, abs(phase))));`);
  shader.fragmentShader = 'varying vec2 stair;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
    float line = 1. - smoothstep(.026, .05, abs(stair.x));
    outgoingLight = mix(outgoingLight, vec3(1.35,.48,.20), line * stair.y);
    #include <opaque_fragment>`);
}

function prepareLook() {
  prepareRoomLight();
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
    // the sofas in raspberry velvet (ST1, 23 Dec 2026)
    ...(STATICS ? [[/(channel-back crescent|Corner settee|cocktail armchairs)/, /contact/i, 1.25, [1.25, .40, .62], 'sofa']] : []),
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
              outgoingLight *= .90 + .22 * ${canopyKick};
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
        if (mirrorRoom) {
          Object.assign(shader.uniforms, { roomMap, roomProject, clubAxis: streakAxis });
          shader.vertexShader = 'varying vec3 tileWorld;\n' + shader.vertexShader.replace('#include <project_vertex>',
            '#include <project_vertex>\n tileWorld = (modelMatrix * vec4(transformed,1.)).xyz;');
          shader.fragmentShader = `varying vec3 tileWorld; uniform sampler2D roomMap; uniform mat4 roomProject;
            uniform vec2 clubAxis; ${HASH} ${roomReturn}\n` + shader.fragmentShader;
        }
        shader.uniforms.clubBeat = beatU; shader.uniforms.clubBoost = tileBoostU; shader.uniforms.clubFlash = flashU;
        Object.assign(shader.uniforms, { partyPower, partyTiles }); // U1
        shader.vertexShader = 'attribute float clubTone; attribute vec2 clubRC, clubLocal; varying float tileTone; varying vec2 tileRC, tileLocal;\n' + shader.vertexShader.replace(
          '#include <project_vertex>', '#include <project_vertex>\n tileTone = clubTone; tileRC = clubRC; tileLocal = clubLocal;');
        shader.fragmentShader = 'varying float tileTone; varying vec2 tileRC, tileLocal; uniform vec3 partyTiles[48]; uniform float partyPower, clubBeat, clubBoost[48], clubFlash;\n' +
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
          // M43: the floor flashes on big moments (combos, subs, the party, the welcome: the page's floorFlash), checkered on
          // the half beat
          float fl = clubFlash * .5 * exp(-fract(b * 2.) * 4.) * (mod(r + c + floor(b * 2.), 2.) > .5 ? 1. : .3);
          tileC *= min(1.70, ${LIT ? '.80 + .16' : '.78 + .55'} * on + .60 * clubBoost[int(r * 8. + c + .5)] + 1.1 * fl);` : ''}
          if (partyPower > 0.) {
            int id = int(tileRC.x * 8. + tileRC.y + .5);
            float dist = dot(tileLocal, tileLocal);
            float edge = 1. - .94 * smoothstep(.89, 1., max(abs(tileLocal.x), abs(tileLocal.y)));
            vec3 led = partyTiles[id] * (${LIT ? '.18 + .44 * exp(-1.4 * dist) + min(.18, clubBoost[id])' : '.24 + .74 * exp(-1.4 * dist) + min(.55, clubBoost[id])'});
            tileC = mix(tileC, led * edge + vec3(${LIT ? '.06' : '.48'} * exp(-46. * dist)), partyPower);
          }
          ${LIT ? 'tileC *= mix(.74, 1., partyPower);' : ''}
          outgoingLight = tileC;
          ${mirrorRoom ? `vec4 coord = roomProject * vec4(tileWorld, 1.);
          float row = floor(dot(tileWorld.xz, clubAxis) * ${fineStreak ? '13.' : '8.'});
          float across = dot(tileWorld.xz, vec2(clubAxis.y, -clubAxis.x));
          float offset = (clubHash(row * 3.31 + floor(across * 1.1) * 7.7) - .5) * .003;
          float dash = clubHash(floor(across * ${fineStreak ? '7.5' : '4.75'}) * 7.13 + row * 1.91);
          vec4 image = texture2D(roomMap, coord.xy / coord.w + vec2(offset,0.));
          outgoingLight = roomReturn(tileC, image, step(.34,dash), .43 * (1. - ${LIT ? '1.' : '.72'} * partyPower));` : ''}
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
    // U1: tile-local coordinates survive the static mesh merge.
    // Each of the four corners occupies a different XZ quadrant around the tile origin.
    const uv = new Float32Array(rc.length);
    for (let i = 0; i < uv.length / 2; i++) {
      uv[i * 2] = Math.sign(g.attributes.position.getX(i));
      uv[i * 2 + 1] = Math.sign(g.attributes.position.getZ(i));
    }
    g.setAttribute('clubLocal', new THREE.Float32BufferAttribute(uv, 2));
    mesh.geometry = g;
    mesh.material = tiles.get(base);
  }
}

function prepareWindowGlass() {
  const glass = new Map();
  const pulse = BEAT && q.get('a3') !== '0';
  for (const mesh of meshes) {
    if (![mesh.userData.name, mesh.parent?.userData.name].some(n => /^Ocean window \d .*glazed vista/.test(n || ''))) continue;
    const base = mesh.material;
    if (!glass.has(base)) {
      const mat = base.clone();
      mat.customProgramCacheKey = () => 'ocean-glazing-' + pulse;
      mat.onBeforeCompile = shader => {
        Object.assign(shader.uniforms, fireworksUniforms, { fwCapture: captureHeight });
        shader.fragmentShader = clubSky + 'uniform vec4 fwLight; uniform float fwCapture;\n' + shader.fragmentShader;
        if (pulse) {
          shader.uniforms.clubBeat = beatU;
          shader.fragmentShader = 'uniform float clubBeat;\n' + shader.fragmentShader;
        }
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
          ${pulse ? `float reflected = .80 + .55 * ${canopyKick};
          magBand *= reflected;
          cyanLine *= reflected;` : ''}
          outgoingLight += pane * (vec3(.62, .03, .42) * magBand + vec3(.03, .20, .42) * cyanLine);
          if (fwLight.w > 0. && fwCapture < -10.) {
            vec3 sparks = windowSky(paneWorld);
            float lit = max(sparks.r,max(sparks.g,sparks.b));
            outgoingLight *= 1. - pane * (.18 * min(1.,dot(fwDisplay.rgb,vec3(1.))) + .7*lit);
            outgoingLight += pane * (sparks*sparks*3.4 + sparks*.68 + fwDisplay.rgb*.032);
          }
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
// Q5C: the room keeps its native grid. Draw the people together at output resolution,
// into the same depth buffer as the finished room, before lights and DOM overlays.
let fireworks;
const peopleScene = new THREE.Scene();
const ready = makeReady({ renderer, on: q.get('ready') !== '0' });
const haloCamera = new THREE.Camera();
// M39: plus a soft bloom (`bloom=0` turns it off): the bright neon, sign, roof band and lamp globes, box-filtered
// down to a 240x135 target (8 stage pixels a texel at any px), blurred across and down with nine taps each, and
// added back in the final pass with the colour balance (less green in the cyans, `grade=0` turns that off).
let bloomA, bloomB, bloomPrefilter, bloomBlurX, bloomBlurY;
const quadGeo = new THREE.PlaneGeometry(2, 2);
const fullQuad = (material) => { const m = new THREE.Mesh(quadGeo, material); m.frustumCulled = false; return m; };
const QUAD_VS = `varying vec2 st; void main() { st = uv; gl_Position = vec4(position.xy,0.,1.); }`;
// The screen's opt-out now only affects the screen. People always get at least 1080p.
const HD_OK = q.get('screen') !== '0' && q.get('screenhd') !== '0';
let HD = PX > 1 && HD_OK;
let nativeSize = null;
// M47 / Q5C: the ripple and duel rings read native room depth (allowing
// 10 cm for the water or floor) and test against full-resolution people.
const hdScene = q.get('hdrings') !== '0' ? new THREE.Scene() : null;
const HDU = { hdDepth: { value: null }, hdPic: { value: null }, hdNative: { value: new THREE.Vector2(960, 540) }, hdScale: { value: 2 },
  hdNear: { value: .1 }, hdFar: { value: 400 }, hdPersp: { value: 0 }, hdDec: OCU.dec, hdCover: { value: null }, hdVR: BW.viewRect };
// (M47c: the people layer's squeezed depth, read back as it was: hdDec)
// M47d: at the page camera with the page's pieces (hdDec > 0: 3d-occl.js is on) the rings are in the page's people layer
// like the cutouts: covered where the cover map has a drawn walk-behind piece with a line above the ring's own (hdWz, the
// chatter's z-index; each ring's material brings its own), not by the room's depth; the people layer's depth (the wader's
// or duelist's cutout over the ring's back half, a chatter in front) still hides them as before. Free fly and
// `occl=depth`: the room's depth, as M47
const HD_GLSL = `uniform sampler2D hdDepth, hdPic, hdCover; uniform vec2 hdNative; uniform vec4 hdVR; uniform float hdScale, hdNear, hdFar, hdPersp, hdDec, hdWz;
  float hdLin(float d) { return hdPersp > .5 ? hdNear * hdFar / (hdFar - d * (hdFar - hdNear)) : hdNear + d * (hdFar - hdNear); }
  bool hdHidden() {
    vec2 st = (floor(gl_FragCoord.xy / hdScale) + .5) / hdNative;
    float d0 = texture2D(hdDepth, st).x, a = texture2D(hdPic, st).a;
    // hdHidden keeps the floor/water tolerance. The hardware test against the
    // newly drawn people splits each ring into its visible front and hidden back.
    gl_FragDepth = min(d0, gl_FragCoord.z * (hdDec > 0. ? hdDec : 1.));
    bool hid = false, depth = true;
    if (hdDec > 0.) {
      vec2 hdF = gl_FragCoord.xy / (hdNative * hdScale);
      vec2 hdC = floor(vec2(hdVR.x + hdF.x * hdVR.z, hdVR.y + (1. - hdF.y) * hdVR.w) / 2.);
      float cz = -1e9;
      if (hdC.x >= 0. && hdC.y >= 0. && hdC.x < 960. && hdC.y < 1344.) cz = texture2D(hdCover, vec2((hdC.x + .5) / 960., 1. - (hdC.y + .5) / 1344.)).r;
      hid = hdWz < cz - .5;
      depth = d0 < hdDec;   // (only the people layer's depth: the room is behind it)
      d0 /= hdDec;
    }
    if (!hid && depth) hid = hdLin(d0) < hdLin(gl_FragCoord.z) - (a > .985 && a < .995 ? .004 : .10);
    return hid;
  }`;
const hdApi = () => (hdScene && haloTarget?.depthTexture ? {
  scene: hdScene, uniforms: HDU, glsl: HD_GLSL,
  // F1: these rings draw after the room light pass. Light each fragment at its
  // own depth, including replacement materials on an existing duel mesh.
  material(spec) {
    quickdraw?.lightActor(spec);
    return new THREE.ShaderMaterial(spec);
  },
} : null);
// M41: pixel-art outlines from the depth buffer (`outline=0` turns them off)
const OUTLINE = q.get('outline') !== '0';
// M48a: the room's picture at the size now (px=1: 4x MSAA, as the canvas's antialias did before); setPx makes a new one
function makeHaloTarget() {
  const size = nativeSize = new THREE.Vector2(Math.round(W / PX), Math.round(H / PX));
  haloTarget = new THREE.WebGLRenderTarget(size.x, size.y, { samples: PX <= 1 ? 4 : 0 });
  haloTarget.texture.colorSpace = THREE.SRGBColorSpace;
  haloTarget.depthTexture = new THREE.DepthTexture(size.x, size.y, THREE.UnsignedIntType);
  renderer.setSize(Math.max(W, size.x), Math.max(H, size.y), false);
  if (hdScene) { HDU.hdDepth.value = haloTarget.depthTexture; HDU.hdPic.value = haloTarget.texture; HDU.hdNative.value.copy(size); HDU.hdScale.value = Math.max(1, PX); }   // M47 (M48c: one canvas pixel a native pixel below px 1)
  return size;
}
function setupHalo() {
  const size = makeHaloTarget();
  const BLOOM = q.get('bloom') !== '0', GRADE = q.get('grade') !== '0';
  // M41: stepped shading (`poster=0`)
  const POSTER = q.get('poster') !== '0';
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
      native: { value: new THREE.Vector2(size.x, size.y) }, pxScale: { value: 2 / PX }, outScale: { value: Math.max(1, PX) },
      // M44: the club at sunset (the beach pack's club-sunset picture, as the club page crossfades it during the trip) and
      // the view's stage rectangle (page camera only; 0 in free fly)
      sunTex: BW.sunU, sunK: BW.sunK, viewRect: BW.viewRect, nightTex: SEAM.night, seamK: SEAM.k, occlDec: OCU.dec }, depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth,
    vertexShader: `varying vec2 vst; void main() { vst = uv; gl_Position = vec4(position.xy,0.,1.); }`,
    fragmentShader:`varying vec2 vst; uniform sampler2D picture; uniform sampler2D bloom; uniform sampler2D depth;
      uniform float camNear, camFar, camPersp, pxScale, outScale, occlDec; uniform vec2 native;
      uniform sampler2D sunTex; uniform float sunK; uniform vec4 viewRect; uniform sampler2D nightTex; uniform float seamK;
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
        if (d < occlDec) d /= occlDec;   // (M47c: the people layer's squeezed depth, as it was)
        return camPersp > .5 ? camNear * camFar / (camFar - d * (camFar - camNear)) : camNear + d * (camFar - camNear);
      }` : ''}
      void main() {
        st = outScale > 1.5 ? (floor(gl_FragCoord.xy / outScale) + .5) / native : vst;
        // Carry exactly this texel's depth through the room effects (also at 2x).
        gl_FragDepth = texture2D(depth, st).x;
        vec3 glow = bright(vec2(-1.6,0.)) + bright(vec2(1.6,0.))
                  + bright(vec2(0.,-1.6)) + bright(vec2(0.,1.6));
        glow += .48*(bright(vec2(-2.8,-2.8))+bright(vec2(2.8,-2.8))
                   + bright(vec2(-2.8,2.8))+bright(vec2(2.8,2.8)));
        vec4 base = texture2D(picture,st);
        vec3 c = base.rgb;
        // M44: the beach (alpha marker 0.97) is the beach pack's own picture, projected from the page camera onto the
        // beach model: it keeps its colours exactly (no outline, glow, grade or stepping; written as display colour)
        float plate = step(.965, base.a) * step(base.a, .975);
        ${OUTLINE ? `
        // M41: the art's dark outlines. One native pixel (2 stage px at px=2; scaled at px=1) on the near side of every
        // depth step (silhouettes) and on creases (the depth's second difference: zero on any flat face under the
        // orthographic camera). Art cutouts (alpha marker 0.99) and the brightest light (neon cores, lamp globes) are left out.
        vec2 o = pxScale / native;
        float d0 = lin(st), dl = lin(st - vec2(o.x, 0.)), dr = lin(st + vec2(o.x, 0.)), du = lin(st + vec2(0., o.y)), dd = lin(st - vec2(0., o.y));
        float farN = max(max(dl, dr), max(du, dd));
        float sil = smoothstep(.10, .35, (farN - d0) / (1. + .02 * d0));
        float crease = (abs(dl + dr - 2. * d0) + abs(du + dd - 2. * d0)) / (1. + .02 * d0);
        float edge = max(sil, .75 * smoothstep(.05, .16, crease));
        float cm = max(c.r, max(c.g, c.b));
        edge *= (1. - smoothstep(.55, .95, cm)) * (1. - step(.975, base.a) * step(base.a, .995)) * (1. - plate); // F1: shells .98, art .99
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
        // (art-pack sprites, alpha marker 0.99, keep their own colours)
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
        if (plate > .5) gl_FragColor.rgb = base.rgb;
        // M44: the club turns to the banner sunset during the trip (the club page's club-sunset crossfade, under the
        // chatters, now drawn separately, with marker 0.99 for the room art)
        // M45: the club's last 48 rows over the seam ease into the page's own club picture (pack-m lit.png; at sunset the
        // club-sunset picture, below), so the 3D club meets the park plate's painting without a step (trips and the beach only)
        if (seamK > .5 && viewRect.z > 0.) {
          vec2 sq = vec2(viewRect.x + vst.x * viewRect.z, viewRect.y + (1. - vst.y) * viewRect.w);
          float cutout = step(.985, base.a) * step(base.a, .995), band = smoothstep(1032., 1080., sq.y);
          ${LIT ? 'band *= smoothstep(1080.,1128.,viewRect.y+viewRect.w);' : ''}
          // F1: lit.png ends with a dark border texel. Extend the adjacent asphalt row over it.
          if (sq.y < 1080. && band > 0. && plate < .5 && cutout < .5)
            gl_FragColor.rgb = mix(gl_FragColor.rgb, texture2D(nightTex, vec2(sq.x / 1920., max(1.5 / 540., 1. - sq.y / 1080.))).rgb, band);
        }
        if (sunK > .001 && viewRect.z > 0.) {
          vec2 sp = vec2(viewRect.x + vst.x * viewRect.z, viewRect.y + (1. - vst.y) * viewRect.w);
          float cutout = step(.985, base.a) * step(base.a, .995);
          if (sp.y < 1080. && sp.y >= 0. && plate < .5 && cutout < .5)
            gl_FragColor.rgb = mix(gl_FragColor.rgb, texture2D(sunTex, vec2(sp.x / 1920., 1. - sp.y / 1080.)).rgb, sunK);
        }
      }`
  });
  haloQuad = fullQuad(mat);
}
// M48a: a new render resolution in place (Shift+P; owner, 11 Dec 2026: "can you make it not reload the page when res
// changes?"). The renderer stays (its `antialias` is fixed at creation; px=1's MSAA is the room target's own); the
// canvas's drawing size, the room's picture and depth (a new target, the old one freed), the final pass's native size,
// outline step and output scale, the full-resolution rings (HDU) and the screen (its LED pitch, and whether it is drawn in
// the room or over the finished picture) follow. Bloom (240x135), mirrors, the cover and height maps don't depend on it.
// Chatters, camera, director, scene, events and the ending keep running.
function setPx(next) {
  next = PX_OK(next) || 2;
  if (next === PX) return PX;
  PX = next; HD = PX > 1 && HD_OK;
  if (haloTarget) {
    const old = haloTarget;
    const size = makeHaloTarget();
    old.dispose();   // (three r187: its depth texture and MSAA buffers with it)
    if (bloomPrefilter) bloomPrefilter.material.uniforms.picture.value = haloTarget.texture;
    const hu = haloQuad.material.uniforms;
    hu.picture.value = haloTarget.texture; hu.depth.value = haloTarget.depthTexture || null;
    hu.native.value.copy(size); hu.pxScale.value = 2 / PX; hu.outScale.value = Math.max(1, PX);
  } else renderer.setSize(W / PX, H / PX, false);
  screen?.setMode?.({ px: PX, hd: HD && !!haloTarget });
  if (screen?.overlay) screen.setDepth(haloTarget.depthTexture, nativeSize, PX);
  setLabel();
  return PX;
}
// the panel's resolution (owner, 22 Dec 2026). ?px= in the link wins; between the panel and this page's Shift+P the last one
// wins: the page remembers which panel value it has already followed. A size saved here before the panel had one is kept
function panelRes(v) {
  if (q.has('px')) return;
  const next = { 540: 2, 1080: 1, 1440: 0.75, 2160: 0.5 }[v];
  if (!next) return;
  const first = panelRes.seen === undefined; let seen = panelRes.seen;
  if (first) try { seen = localStorage.getItem('club3d.resPanel'); } catch { /* private mode */ }
  panelRes.seen = v;   // (this page's own memory from here on: another page may have written the key already)
  if (seen === v && (!first || PX_SAVED)) return;
  const keep = first && seen == null && v === '1080' && PX_SAVED;
  try { localStorage.setItem('club3d.resPanel', v); if (!keep) localStorage.setItem('club3d.res', String(next)); } catch { /* private mode */ }
  if (!keep) setPx(next);
}
function renderBloom() {
  if (!bloomA) return;
  renderer.setRenderTarget(bloomA); renderer.render(bloomPrefilter, haloCamera);
  renderer.setRenderTarget(bloomB); renderer.render(bloomBlurX, haloCamera);
  renderer.setRenderTarget(bloomA); renderer.render(bloomBlurY, haloCamera);
}

// ---------- the club's floor under a stage pixel ----------
// M43: the crowd (club/3d-crowd.js, the club page's own code) lives in stage pixels; these map a stage pixel to the room.
// `stageCam` is the page camera as it stands at zoom 1 (the director moves the drawing camera's crop, not this one).
let stageCam = null;
const SC = () => stageCam || pageCam;
let walk = [], avoid = [];
const inPoly = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const free = (x, y) => walk.some((p) => inPoly(x, y, p)) && !avoid.some((p) => inPoly(x, y, p));
const ray = new THREE.Raycaster();
const floorCache = new Map();
// the 3D floor point under a page pixel: the first up-facing surface the page camera's ray hits there
function floorAt(x, y) {
  const k = `${Math.round(x / 4)},${Math.round(y / 4)}`;
  if (floorCache.has(k)) return floorCache.get(k);
  ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, 1 - (y / H) * 2), SC());
  let out = null;
  for (const h of ray.intersectObjects(meshes, false)) {
    const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : null;
    if (!n || n.y > 0.6) { out = h.point.clone(); break; }
  }
  floorCache.set(k, out);
  return out;
}
// M43: the same "first up-facing surface" for every stage pixel at once: the room drawn once from the page camera into a
// float target at 960x540, writing the world height of up-facing faces only (walls and risers are left out, so the floor
// behind them wins, as in floorAt). A chatter's feet are then the page camera's ray through their stage pixel at that
// height: exactly where the club page draws them, at the room's depth, with no ray cast per step.
// M44: the height map covers the whole tall stage (the club, y 0-1079, and the park and the beach below it, y 1080-2687:
// one orthographic picture, club/art/beach3d-a/camera.json), 960x1344, the beach model included; one float per pixel
// M45: below the club (stage y >= 1080) the chatters' map leaves out up-facing faces higher than 0.8 m (the lifeguard
// tower's roof and deck, umbrella canopies, the monument, palm crowns): a chatter walking behind one stands on the sand
// behind it, hidden by it, as on the page (before, the roof was the "floor" there and a chatter stood on it). The bonfire
// stumps (0.43 m) stay. The full map (HM.all) is kept for the beach's page pieces (3d-mirror.js: the lifeguard on the deck).
const HM = { w: W / 2, h: 1344, data: null, all: null, cap: Number(q.get('hmcap')) || 0.8 };
function buildHeightMap(cap = null) {
  const rt = new THREE.WebGLRenderTarget(HM.w, HM.h, { type: THREE.FloatType, depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { viewDir: { value: SC().getWorldDirection(new THREE.Vector3()) } },
    vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 viewDir; varying vec3 vW;
      void main() { vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(n, viewDir) > 0.) n = -n; if (n.y < .6) discard;
        ${cap != null ? `if ((${HM.h}. - gl_FragCoord.y) * 2. >= 1080. && vW.y > ${Number(cap).toFixed(3)}) discard;` : ''}
        gl_FragColor = vec4(vW.y, 0., 0., 1.); }` });
  const bg = scene.background, cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
  const tall = SC().clone(); tall.near = -90; tall.setViewOffset(W, H, 0, 0, W, HM.h * 2); tall.updateProjectionMatrix();   // (the sea's near edge: see frame)
  scene.overrideMaterial = mat; scene.background = null;
  renderer.setClearColor(0x000000, 0);
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, tall);
  const data = new Float32Array(HM.w * HM.h * 4);
  renderer.readRenderTargetPixels(rt, 0, 0, HM.w, HM.h, data);
  renderer.setRenderTarget(null); scene.overrideMaterial = null; scene.background = bg; renderer.setClearColor(cc, ca);
  rt.dispose(); mat.dispose();
  const h = new Float32Array(HM.w * HM.h);
  let n = 0; for (let i = 0; i < h.length; i++) { if (data[i * 4 + 3] > 0.5) { h[i] = data[i * 4]; n++; } else h[i] = NaN; }
  HM.data = n > 1000 ? h : null;   // (no float targets: the ray casts of floorAt instead)
  HM.filled = n;
}
function hAtAll(x, y) {   // M45: the first up-facing surface, props included (the beach's page pieces)
  if (!HM.all) return hAt(x, y);
  const ix = Math.max(0, Math.min(HM.w - 1, Math.floor(x / 2))), iy = Math.max(0, Math.min(HM.h - 1, Math.floor(y / 2)));
  const v = HM.all[(HM.h - 1 - iy) * HM.w + ix];
  return v === v ? v : null;
}
function hAt(x, y) {
  if (!HM.data) { const p = floorAt(x, y); return p ? p.y : null; }
  const ix = Math.max(0, Math.min(HM.w - 1, Math.floor(x / 2))), iy = Math.max(0, Math.min(HM.h - 1, Math.floor(y / 2)));
  const v = HM.data[(HM.h - 1 - iy) * HM.w + ix];
  return v === v ? v : null;
}
// M46: what hides a chatter's name. The club page's names are in the chatter's element, so a walk-behind piece in front of
// the chatter (the truss, a post, the bar, a rail) covers the name too. Here: the room's nearest opaque surface at every
// 2x2 stage pixel of the tall stage (club, park and beach), its depth along the page camera and its height, once at
// load. A name pixel is hidden where that surface is nearer than the chatter's feet and stands above the floor they are
// on (the floor in front of the feet is nearer as well, but it is floor). `namehide=0` off.
const OCC = { w: W / 2, h: 1344, t: null, y: null };
function buildOccMap() {
  const rt = new THREE.WebGLRenderTarget(OCC.w, OCC.h, { type: THREE.FloatType, depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { o0: { value: SR.o0.clone() }, dd: { value: SR.d.clone() } },
    vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform vec3 o0, dd; varying vec3 vW; void main() { gl_FragColor = vec4(dot(vW - o0, dd), vW.y, 0., 1.); }' });
  const hidden = [];
  scene.traverse((o) => { if ((o.isMesh || o.isSprite || o.isPoints || o.isLine) && o.visible) { const m = [].concat(o.material || [])[0]; if (o.isSprite || !m || m.transparent || m.depthWrite === false) { o.visible = false; hidden.push(o); } } });
  const bg = scene.background, cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
  const tall = SC().clone(); tall.near = -90; tall.layers.set(0); tall.setViewOffset(W, H, 0, 0, W, OCC.h * 2); tall.updateProjectionMatrix();
  scene.overrideMaterial = mat; scene.background = null; renderer.setClearColor(0x000000, 0);
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, tall);
  const data = new Float32Array(OCC.w * OCC.h * 4);
  renderer.readRenderTargetPixels(rt, 0, 0, OCC.w, OCC.h, data);
  renderer.setRenderTarget(null); scene.overrideMaterial = null; scene.background = bg; renderer.setClearColor(cc, ca);
  for (const o of hidden) o.visible = true;
  rt.dispose(); mat.dispose();
  OCC.t = new Float32Array(OCC.w * OCC.h); OCC.y = new Float32Array(OCC.w * OCC.h);
  for (let r = 0; r < OCC.h; r++) for (let c = 0; c < OCC.w; c++) {   // (rows top down, as the stage)
    const i = ((OCC.h - 1 - r) * OCC.w + c) * 4, j = r * OCC.w + c;
    if (data[i + 3] > 0.5) { OCC.t[j] = data[i]; OCC.y[j] = data[i + 1]; } else { OCC.t[j] = 1e9; OCC.y[j] = -1e9; }
  }
}
// M47b: the west wall return and the vendor's cafecito cart are never in front of a chatter (owner, 8 Dec 2026: "the wall
// with the windows should always be behind the emotes"; 10 Dec 2026, the vendor: "just make it so its always behind
// emotes"; the page never draws those pieces over anyone, index.html WALL_NEVER_OVER and /mascot-vendor/). In 3D the
// wall and the cart stood in front of chatters on the sidewalk below them, and their cutouts were hidden whole (the probe
// in drafts/3d-test/park/work: visible 0, page cover 0). Here: the depth of those surfaces along the page camera, every 2x2
// stage pixel of the club, once at load: the wall's parts, the cart's (the model's pieces standing inside the page's vendor
// pieces) and the vendor's cutout (3d-life.js: at the first surface under stage (448, 1018), 0.15 m toward the viewer) over
// the pixels of its loops (every frame; the page's vendor holdout pictures are empty: it is never drawn over anyone). A
// cutout whose box they overlap nearer than the cutout stands just in front of them (moved along the view: the page camera
// is orthographic, so its place in the picture doesn't change). `?wallfront=0` off.
const WR = { t: null, w: W / 2, h: H / 2, c0: 0, c1: 0, r0: 0, r1: 0 };
async function buildWallMap(manifest) {
  const list = [], ux = SR.rx.clone().divideScalar(SR.rx.lengthSq()), uy = SR.ry.clone().divideScalar(SR.ry.lengthSq());
  const stageOf = (v) => { const r = v.clone().sub(SR.o0); return [r.dot(ux), r.dot(uy)]; };
  const V = (manifest?.assets || []).filter((a) => (a.role || a.kind) === 'walker-holdout' && /mascot-vendor/.test(a.id) && a.file);
  const VL = (manifest?.assets || []).filter((a) => a.group === 'mascot.vendor' && a.kind === 'loop' && a.file);   // (the vendor's cutouts)
  const vr = V.length ? [Math.min(...V.map((a) => a.x)), Math.min(...V.map((a) => a.y)), Math.max(...V.map((a) => a.x + a.w)), Math.max(...V.map((a) => a.y + a.h))] : null;
  const box = new THREE.Box3(), mid = new THREE.Vector3();
  for (const m of meshes) {
    let wall = false;
    for (let o = m; o && !wall; o = o.parent) wall = /west[ _]return/i.test(`${o.userData?.name || ''} ${o.name || ''}`);
    let cart = false;
    if (!wall && vr && m.geometry) { box.setFromObject(m); const [x, y] = stageOf(box.getCenter(mid)); cart = x > vr[0] && x < vr[2] && y > vr[1] && y < vr[3]; }
    if (wall || cart) list.push(m);
  }
  if (!list.length) return;
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { o0: { value: SR.o0.clone() }, dd: { value: SR.d.clone() } },
    vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform vec3 o0, dd; varying vec3 vW; void main() { gl_FragColor = vec4(dot(vW - o0, dd), 0., 0., 1.); }' });
  const tmp = new THREE.Scene();
  for (const m of list) { const c = new THREE.Mesh(m.geometry, mat); c.matrixAutoUpdate = false; c.matrix.copy(m.matrixWorld); c.frustumCulled = false; tmp.add(c); }
  const rt = new THREE.WebGLRenderTarget(WR.w, WR.h, { type: THREE.FloatType, depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const c = SC().clone(); c.near = -90; c.updateProjectionMatrix();
  const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
  renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(tmp, c);
  const data = new Float32Array(WR.w * WR.h * 4);
  renderer.readRenderTargetPixels(rt, 0, 0, WR.w, WR.h, data);
  renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); rt.dispose(); mat.dispose();
  const t = new Float32Array(WR.w * WR.h).fill(1e9);
  for (let r = 0; r < WR.h; r++) for (let cl = 0; cl < WR.w; cl++) {   // (rows top down, as the stage)
    const i = ((WR.h - 1 - r) * WR.w + cl) * 4;
    if (data[i + 3] > 0.5) t[r * WR.w + cl] = data[i];
  }
  // the vendor's cutout (3d-life.js mascot('vendor', 448, 1018, -0.15)) over its loops' pixels, every frame (alpha >= 128)
  if (VL.length) {
    ray.setFromCamera(new THREE.Vector2((448 / W) * 2 - 1, 1 - (1018 / H) * 2), SC());
    const hit = ray.intersectObjects(meshes, false)[0];
    const imgs = await Promise.all(VL.map((a) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = '/club/art/pack-m/' + a.file; })));
    if (hit) {
      const tV = hit.point.clone().sub(SR.o0).dot(SR.d) - 0.15;
      const cv = document.createElement('canvas'); cv.width = WR.w; cv.height = WR.h;
      const g = cv.getContext('2d', { willReadFrequently: true });
      let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
      VL.forEach((a, k) => {
        const im = imgs[k]; if (!im) return;
        const cols = a.cols || 1, rows = a.rows || 1, fw = im.width / cols, fh = im.height / rows;
        for (let f = 0; f < (a.frames || 1); f++) g.drawImage(im, (f % cols) * fw, Math.floor(f / cols) * fh, fw, fh, a.x / 2, a.y / 2, a.w / 2, a.h / 2);
        bx0 = Math.min(bx0, a.x); by0 = Math.min(by0, a.y); bx1 = Math.max(bx1, a.x + a.w); by1 = Math.max(by1, a.y + a.h);
      });
      const x0 = Math.max(0, Math.floor(bx0 / 2)), y0 = Math.max(0, Math.floor(by0 / 2)), x1 = Math.min(WR.w, Math.ceil(bx1 / 2)), y1 = Math.min(WR.h, Math.ceil(by1 / 2));
      let n = 0;
      if (x1 > x0 && y1 > y0) { const px = g.getImageData(x0, y0, x1 - x0, y1 - y0).data;
        for (let r = y0; r < y1; r++) for (let cl = x0; cl < x1; cl++) if (px[((r - y0) * (x1 - x0) + cl - x0) * 4 + 3] >= 128) { n++; const j = r * WR.w + cl; if (tV < t[j]) t[j] = tV; } }
      WR.vendor = { tV: +tV.toFixed(3), cells: n };   // (debug)
    }
  }
  let c0 = WR.w, c1 = -1, r0 = WR.h, r1 = -1;
  for (let r = 0; r < WR.h; r++) for (let cl = 0; cl < WR.w; cl++) if (t[r * WR.w + cl] < 1e8) { if (cl < c0) c0 = cl; if (cl > c1) c1 = cl; if (r < r0) r0 = r; if (r > r1) r1 = r; }
  if (c1 < 0) return;
  Object.assign(WR, { t, c0, c1, r0, r1, parts: list.map((m) => m.userData.name || m.name) });
}
const wrV = new THREE.Vector3();
// how far a cutout at world point `pos` (its box x0-x1, y0-y1 in stage px at zoom 1) must come forward to be in front of the wall
function wallPull(pos, x0, y0, x1, y1) {
  if (!WR.t) return 0;
  const c0 = Math.max(WR.c0, Math.floor(x0 / 2)), c1 = Math.min(WR.c1, Math.floor(x1 / 2)), r0 = Math.max(WR.r0, Math.floor(y0 / 2)), r1 = Math.min(WR.r1, Math.floor(y1 / 2));
  if (c0 > c1 || r0 > r1) return 0;
  let m = 1e9;
  for (let r = r0; r <= r1; r++) for (let c = c0, j = r * WR.w + c0; c <= c1; c++, j++) if (WR.t[j] < m) m = WR.t[j];
  const st = wrV.copy(pos).sub(SR.o0).dot(SR.d);
  return m < st ? st - m + 0.05 : 0;
}
// M47: `namehide` = pieces (default: the page's own walk-behind pieces and rules, club/3d-pieces.js), depth (M46) or 0
const NAMEHIDE = ({ 0: '0', depth: 'depth' })[q.get('namehide')] || 'pieces';
let pieces = null;
// F1: hide a whole name only when foreground scenery covers most of the sprite.
const OCC_RISE = Number(q.get('namerise')) || 0.2;
const occV = new THREE.Vector3();
function nameHidden(w) {
  const depth = NAMEHIDE === 'depth';
  if (depth ? !OCC.t : !pieces) return false;
  occV.copy(w.sprite.position).sub(SR.o0);
  const x = occV.dot(SR.rx) / SR.rx.lengthSq(), y = occV.dot(SR.ry) / SR.ry.lengthSq();
  const height = w.sprite.scale.y / SR.k;
  // Some emote sheets carry wide transparent margins, as in Quickdraw's fit.
  const width = Math.min(1.2 * height, Math.abs(w.sprite.scale.x) / SR.k);
  if (!depth) return pieces.mask(w, x, y, width, height);
  const ft = occV.dot(SR.d) - .02, fh = (w.fy ?? 0) + OCC_RISE;
  return bodyHidden(w, x, y, width, height, (sx, sy) => {
    const ix = Math.floor(sx / 2), iy = Math.floor(sy / 2);
    if (ix < 0 || ix >= OCC.w || iy < 0 || iy >= OCC.h) return false;
    const j = iy * OCC.w + ix;
    return OCC.t[j] < ft && OCC.y[j] > fh;
  });
}
// the stage camera's rays: orthographic, so a ray's origin moves linearly with the stage pixel and its direction is fixed
const SR = { o0: new THREE.Vector3(), rx: new THREE.Vector3(), ry: new THREE.Vector3(), d: new THREE.Vector3(), up: new THREE.Vector3(), right: new THREE.Vector3(),
  rightFlat: new THREE.Vector3(), toward: new THREE.Vector3(), k: 1, sinElev: 1 };
function setupStageRays() {
  const c = SC(), at = (x, y) => new THREE.Vector3((x / W) * 2 - 1, 1 - (y / H) * 2, -1).unproject(c);
  SR.o0.copy(at(0, 0)); SR.rx.copy(at(1, 0)).sub(SR.o0); SR.ry.copy(at(0, 1)).sub(SR.o0);
  c.getWorldDirection(SR.d);
  SR.right.setFromMatrixColumn(c.matrixWorld, 0).normalize(); SR.up.setFromMatrixColumn(c.matrixWorld, 1).normalize();
  SR.rightFlat.set(SR.right.x, 0, SR.right.z).normalize(); SR.toward.set(-SR.d.x, 0, -SR.d.z).normalize();
  SR.k = c.isOrthographicCamera ? (c.right - c.left) / W : 0.026;
  SR.sinElev = Math.max(0.2, -SR.d.y);
}
function posAt(x, y, h, out = new THREE.Vector3()) {
  out.copy(SR.o0).addScaledVector(SR.rx, x).addScaledVector(SR.ry, y);
  return out.addScaledVector(SR.d, (h - out.y) / SR.d.y);
}

// ---------- M44: the beach model and the projected beach picture ----------
async function loadBeachWorld() {
  if (q.get('beach') === '0') return;
  let g;
  try { g = await loader.loadAsync(BEACH_MODEL); } catch (e) { console.warn('beach model', e); return; }
  const root = g.scene; root.updateMatrixWorld(true);
  const raw = !!haloTarget;   // (the final pass writes the beach's display colours straight through; without it: linear)
  const geos = [], stopped = [], anchors = {};
  // Stage pixel and depth of a world point, shared by the plate and the shadow projection.
  const ux = SR.rx.clone().divideScalar(SR.rx.lengthSq()), uy = SR.ry.clone().divideScalar(SR.ry.lengthSq());
  const proj = { o0: { value: SR.o0.clone() }, ux: { value: ux }, uy: { value: uy }, dd: { value: SR.d.clone() } };
  root.traverse((o) => {
    const nm = o.userData.name || o.name;
    if (/^Anchor • /.test(nm)) { anchors[nm.slice(9)] = o.getWorldPosition(new THREE.Vector3()); return; }
    if (!o.isMesh) return;
    const m = o.material, col = (m.color || new THREE.Color(0.5, 0.45, 0.42)).clone();
    if (m.emissive && (m.emissiveIntensity || 0) > 0 && m.emissive.getHex()) col.lerp(m.emissive, 0.5);
    if (raw) col.convertLinearToSRGB();
    let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(geo.attributes)) if (k !== 'position') geo.deleteAttribute(k);
    geo.morphAttributes = {};
    geo.applyMatrix4(o.matrixWorld);
    if (LIT) shoreCaster(nm, geo, proj, statics);
    const n = geo.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
    // R3: keep the bodies and wheels together at the end of the draw range for rollback packs.
    if (/^(Stopped (pedi)?cab|Crossing \|)/.test(nm)) stopped.push(geo);
    else geos.push(geo);
  });
  if (!geos.length) return;
  // the open water toward the viewer: the model's sea ends before the stage's bottom edge (stage y ~2570; the pack's
  // picture goes on to 2687): a flat sea just under the model's own, out toward the viewer, takes the picture there
  {
    const tmpMesh = new THREE.Mesh(mergeGeometries(geos, false)), rc = new THREE.Raycaster();
    rc.set(SR.o0.clone().addScaledVector(SR.rx, 960).addScaledVector(SR.ry, 2480), SR.d);
    const hit = rc.intersectObject(tmpMesh, false)[0];
    tmpMesh.geometry.dispose();
    if (hit) {
      const sea = new THREE.PlaneGeometry(1200, 600).toNonIndexed(); sea.rotateX(-Math.PI / 2);
      sea.translate(hit.point.x, hit.point.y - 0.02, hit.point.z + 300 - 10);
      sea.deleteAttribute('normal'); sea.deleteAttribute('uv');
      const n = sea.attributes.position.count, c = new Float32Array(n * 3), col = new THREE.Color(0.10, 0.10, 0.30);
      if (raw) col.convertLinearToSRGB();
      for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
      sea.setAttribute('color', new THREE.BufferAttribute(c, 3));
      geos.push(sea);
      BW.seaY = hit.point.y;
    }
  }
  // M45: the park plate's first rows (stage y 1080-1300: Ocean Drive's near lane, the crosswalk's end, the curb) have no
  // beach geometry under them (the club model's road was drawn there in navy). A flat road at the club's road height
  // takes the plate's picture there, so the seam is the page's own (rings, shadows and cars on it as on the road above)
  if (SEAM.enabled) {
    const P = (x, y) => posAt(x, y, -0.36, new THREE.Vector3());
    const a = P(-300, 1076), b = P(2220, 1076), c = P(2220, 1320), d = P(-300, 1320);
    const road = new THREE.BufferGeometry().setFromPoints([a, b, c, a, c, d]);
    const n = 6, col = new THREE.Color(0.10, 0.08, 0.20), cc = new Float32Array(n * 3);
    if (raw) col.convertLinearToSRGB();
    for (let i = 0; i < n; i++) { cc[i * 3] = col.r; cc[i * 3 + 1] = col.g; cc[i * 3 + 2] = col.b; }
    road.setAttribute('color', new THREE.BufferAttribute(cc, 3));
    geos.push(road);
  }
  const roadCount = geos.reduce((sum, g) => sum + g.attributes.position.count, 0);
  geos.push(...stopped);
  const geo = mergeGeometries(geos, false); geos.forEach((x) => x.dispose());
  // R3: the model loads before the pack. Start with the requested layout for
  // the depth and height maps, and honor the actual pack if loading falls back.
  BW.crossingCount = (base) => base === F3_PACK || base === R3_PACK ? roadCount : geo.attributes.position.count; // F3
  geo.setDrawRange(0, BW.crossingCount(q.get('beachpack') || F3_PACK)); // F3
  const vert = `uniform vec3 o0, ux, uy, dd; attribute vec3 color; varying vec3 vSt; varying vec3 vCol;
    void main() { vec4 w = modelMatrix * vec4(position, 1.); vec3 r = w.xyz - o0; vSt = vec3(dot(r, ux), dot(r, uy), dot(r, dd)); vCol = color;
      gl_Position = projectionMatrix * viewMatrix * w; }`;
  // which faces the page camera sees: the nearest depth along its rays over the tall stage, once
  const seenRT = new THREE.WebGLRenderTarget(960, 1344, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
  const depthMat = new THREE.ShaderMaterial({ uniforms: proj, side: THREE.DoubleSide, vertexShader: vert,
    fragmentShader: 'varying vec3 vSt; varying vec3 vCol; void main() { gl_FragColor = vec4(vSt.z, 1., 0., 1.); }' });
  const tmp = new THREE.Scene(), dm = new THREE.Mesh(geo, depthMat); dm.frustumCulled = false; tmp.add(dm);
  // (M45: with the seam on, the club hides the park only above stage y 1080, where it is drawn)
  const clubDepth = SEAM.enabled ? new THREE.ShaderMaterial({ uniforms: proj, side: THREE.DoubleSide, vertexShader: vert,
    fragmentShader: 'varying vec3 vSt; varying vec3 vCol; void main() { if (vSt.y >= 1080.) discard; gl_FragColor = vec4(vSt.z, 1., 0., 1.); }' }) : depthMat;
  for (const m of meshes) if (m.material?.depthWrite !== false && !m.material?.transparent) {   // (the club in front of the park hides it too)
    const c = new THREE.Mesh(m.geometry, clubDepth); c.matrixAutoUpdate = false; c.matrix.copy(m.matrixWorld); c.frustumCulled = false; tmp.add(c);
  }
  const tall = SC().clone(); tall.near = -90; tall.setViewOffset(W, H, 0, 0, W, 2688); tall.updateProjectionMatrix();
  const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
  renderer.setClearColor(0x000000, 0); seenRT.texture.colorSpace = THREE.NoColorSpace;
  renderer.setRenderTarget(seenRT); renderer.clear(); renderer.render(tmp, tall);
  renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); depthMat.dispose(); if (clubDepth !== depthMat) clubDepth.dispose();
  BW.seen = seenRT;
  if (LIT) shoreUniforms.shoreSun = BW.sunK;
  const mat = new THREE.ShaderMaterial({ uniforms: { ...proj, ...shoreUniforms, ...fireworksUniforms, sandCue, dusk: BW.dusk, plate: BW.plateU, seen: { value: seenRT.texture }, hasPlate: { value: 0 }, seamOn: SEAM.on, pageView: { value: true } },
    vertexShader: vert, side: THREE.DoubleSide, toneMapped: false,
    fragmentShader: `uniform sampler2D plate, seen; uniform float hasPlate, seamOn, dusk; uniform bool pageView; varying vec3 vSt; varying vec3 vCol;
      ${sandShader}
      ${washShader}
      ${shoreSky}
      ${shoreLight}
      ${HASH}
      #ifdef F3_TILES
        uniform sampler2D detailMap;
        uniform vec4 detailBox[F3_TILES];
        uniform vec2 detailOrigin[F3_TILES], detailSize;
        uniform float detailSun;
      #endif
      void main() {
        if (seamOn > .5 && vSt.y < 1080.) discard;   // M45: above the seam the club is drawn (the page's own layout)
        vec3 c = vCol;
        // a camera on the sand (Quickdraw, 3d-dusk.js) also sees what the plate doesn't cover: the model's bare sand gets the plate's
        // pink, its sea is left out (the sky's own sea lies there)
        if (dusk > .5) {
          if (vCol.b > vCol.r * 1.12 && vCol.b > vCol.g * 1.05 && vSt.y > 2150.) { if (vSt.x < 0. || vSt.x > 1920. || vSt.y > 2560.) discard; }
          else if (vCol.r > .6 && vCol.r > vCol.b && vCol.g > .42 && vCol.b > .34 && vCol.r - vCol.b < .4) c = vec3(.93, .46, .53) * (.96 + .05 * clubHash(floor(vSt.x * .25) + floor(vSt.y * .25) * 57.));
        }
        float v = (vSt.y - 1080.) / 1608.;
        if (hasPlate > .5 && v >= 0. && v <= 1. && vSt.x >= 0. && vSt.x <= 1920.) {
          // Q5B: the page looks along the plate rays. A neighboring depth texel can hit a frond
          // instead of the sand behind it. Only a different viewpoint needs this visibility test.
          bool covered = pageView;
          if (!pageView) {
            vec2 d = texture2D(seen, vec2(vSt.x / 1920., 1. - vSt.y / 2688.)).rg;
            covered = d.y < .5 || vSt.z <= d.x + .35;
          }
          if (covered) {
            vec4 t = texture2D(plate, vec2(vSt.x / 1920., 1. - v)); c = t.rgb * t.a;
            #ifdef F3_TILES
              // Same projection, visibility, color space and pixel edges as the plate.
              if (detailSun > .003 && vSt.y >= 1800. && vSt.y < 2400.) {
                for (int i = 0; i < F3_TILES; ++i) {
                  vec2 p = vSt.xy - detailBox[i].xy;
                  if (all(greaterThanEqual(p, vec2(0.))) && all(lessThan(p, detailBox[i].zw))) {
                    vec2 uv = (detailOrigin[i] + floor(p) + .5) / detailSize;
                    vec4 d = texture2D(detailMap, vec2(uv.x, 1. - uv.y));
                    c = mix(c, d.rgb, d.a * detailSun);
                  }
                }
              }
            #endif
            ${raw ? 'c = litShore(c, vSt.xy);' : LIT ? 'c = sRGBTransferEOTF(vec4(litShore(sRGBTransferOETF(vec4(c,1.)).rgb,vSt.xy),1.)).rgb;' : ''}
            c = partySand(c, vSt.xy); // U1
            if (fwLight.w > 0. && vSt.y > 1740.) {
              float sea = smoothstep(2170.,2330.,vSt.y) * smoothstep(.01,.19,c.b-c.r);
              float row = floor(vSt.y*.5);
              float grain = clubHash(row*3.13 + floor(vSt.x*.043));
              float strand = smoothstep(2020.,2380.,vSt.y + (vSt.x-960.)*.078);
              c += (1.-.7*c) * strand * (fwDisplay.rgb*.16 +
                sweep(vSt.x/1920.+sea*(clubHash(row)-.5)*.11,mix(.8,grain,sea))*(.24+.14*sea));
              if (sea > .01) {
                vec3 stars = oceanBurst(vSt.xy,grain);
                c += stars * sea * 1.24;
              }
            }
          }
        }
        gl_FragColor = vec4(c, ${raw ? '.97' : '1.'});
        ${raw ? '' : '#include <colorspace_fragment>'}
      }` });
  BW.mat = mat;
  BW.mesh = new THREE.Mesh(geo, mat); BW.mesh.name = 'beach (beach3d-a)';
  scene.add(BW.mesh);
  BW.raw = raw; BW.anchors = anchors; BW.ready = true;
}
// the beach picture (a 960x804 canvas, stage y 1080-2687 at half size) from club/3d-beach.js; it marks it as changed
function setBeachPlate(cv, base, details) {
  // R3: if a requested pack failed, the projection follows the successful one.
  BW.mesh.geometry.setDrawRange(0, BW.crossingCount(base));
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.colorSpace = BW.raw ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  BW.plateTex = t; BW.plateU.value = t;
  if (details) { // F3: no extra draw or shader path on rollback packs
    const { tiles, tex } = details;
    tex.colorSpace = t.colorSpace;
    BW.mat.defines.F3_TILES = tiles.length;
    Object.assign(BW.mat.uniforms, {
      detailMap: { value: tex }, detailSun: { value: 0 },
      detailSize: { value: new THREE.Vector2(tex.image.width, tex.image.height) },
      detailBox: { value: tiles.map(a => new THREE.Vector4(a.x, a.y, a.w, a.h)) },
      detailOrigin: { value: tiles.map(a => new THREE.Vector2(...a.tile)) },
    });
    BW.mat.needsUpdate = true;
  }
  if (BW.mat) BW.mat.uniforms.hasPlate.value = 1;
  return t;
}
function setClubSun(img) {
  const t = new THREE.Texture(img); t.needsUpdate = true;
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.NoColorSpace;
  BW.sunU.value = t;
}

// ---------- the crowd (club/3d-crowd.js) and what it needs from the 3D room ----------
let crowd = null;
const projV = new THREE.Vector3();
function project(v) {
  projV.copy(v).project(cam);
  if (projV.z > 1 || projV.z < -1 || Math.abs(projV.x) > 1.6 || Math.abs(projV.y) > 1.6) return null;
  return [((projV.x + 1) / 2) * W, ((1 - projV.y) / 2) * H];
}
function basis(c, right, up, fwd) { c.updateMatrixWorld(); right.setFromMatrixColumn(c.matrixWorld, 0).normalize(); up.setFromMatrixColumn(c.matrixWorld, 1).normalize(); c.getWorldDirection(fwd); }
// the art the crowd uses from the pack: the door queue's marks (spaced for the 3D emotes, M42), the limbo marks, the drinks
// sheet and the seats' drink spots, the west wall's walk-behind pieces (kept clear of emotes), the DJ sheep's rectangle
async function crowdArt(m) {
  const P = '/club/art/pack-m/', img = (u) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = u; });
  const out = { queue: spaceQueue(m?.queue || null), limbo: m?.limbo || null, drinks: null, holdouts: [], sheep: null, motion: [] };
  // M44: the limbo set's pieces with their pictures (the beach's limbo: club/beach-shows.js draws them on the sand)
  // F1: on sand the stands get two small contact shadows instead of the wet reflection.
  for (const a of (m?.assets || []).filter((x) => x.group === 'event.limbo')) {
    const i = await img(limboImage(a.id));
    if (i) out.motion.push({ ...a, img: i });
    if (a.id !== 'loop.limbo-set') continue;
    const shadow = document.createElement('canvas');
    shadow.width = a.w / 2; shadow.height = a.h / 2;
    const g = shadow.getContext('2d');
    g.fillStyle = 'rgba(57,20,60,.42)';
    for (const [x, y] of [[7, 31], [75, 22]]) {
      g.beginPath(); g.ellipse(x, y, 8, 3, 0, 0, Math.PI * 2); g.fill();
    }
    out.motion.unshift({ ...a, id: 'limbo-shadow', img: shadow });
  }
  const sheep = (m?.assets || []).find((a) => a.group === 'mascot.sheep' && (a.state === 'groove' || a.state === 'idle'));
  if (sheep) out.sheep = { x: sheep.x, y: sheep.y, w: sheep.w, h: sheep.h };
  for (const a of (m?.assets || []).filter((x) => (x.role || x.kind) === 'walker-holdout' && /west-return|West return/i.test(`${x.id} ${x.name || ''}`))) {
    const i = await img(P + a.file); if (i) out.holdouts.push({ ...a, img: i });
  }
  if (m?.drinks?.file && m.drink_spots) {
    const sp = Array.isArray(m.drink_spots) ? m.drink_spots.map((d) => [d.seat || d.name, d]) : Object.entries(m.drink_spots);
    out.drinks = { tex: null, cols: m.drinks.cols || 1, rows: m.drinks.rows || 1, w: m.drinks.w, h: m.drinks.h, spots: new Map(sp.map(([k, d]) => [k, Array.isArray(d) ? { x: d[0], y: d[1] } : d])) };
    new THREE.TextureLoader().load(P + m.drinks.file, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
      out.drinks.tex = tex;
    });
  }
  return out;
}

// ---------- M42: tile boost (club/index.html updateTileBoost); M43: the floor flashes on big moments (floorFlash) ----------
let dance = null, danceGrid = null;
const flashU = { value: 0 };
function stepTileBoost() {
  const b = tileBoostU.value; b.fill(0);
  if (!danceGrid || !crowd) return;
  for (const w of crowd.walkers.values()) {
    if (!crowd.onDance(w.x, w.y)) continue;
    for (let r = 0; r + 1 < danceGrid.length && r < 6; r++) for (let c = 0; c + 1 < danceGrid[r].length && c < 8; c++)
      if (inPoly(w.x, w.y, [danceGrid[r][c], danceGrid[r][c + 1], danceGrid[r + 1][c + 1], danceGrid[r + 1][c]])) b[r * 8 + c] += 0.45;
  }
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

// ---------- M43: floor decals: the contact shadow under every chatter and the admission ring (club/armband.js) ----------
// The page draws both as flat pixel pictures at the feet. Here they lie on the floor itself (a quad whose page-camera
// picture is exactly the page's), so the ring's back half is behind the emote and its front half in front, by depth.
// One draw for all shadows, one for all rings. Seated chatters: the ring's clasp alone, upright at the emote's lower left.
const BAND_Q = q.get('band');
const decals = { shadow: null, ring: null, cells: null, atlasW: 1, atlasH: 1 };
function quadBatch(mat, max, parent = scene) {
  const pos = new Float32Array(max * 12), uv = new Float32Array(max * 8), idx = new Uint32Array(max * 6), wzA = new Float32Array(max * 4).fill(1e9);
  for (let i = 0; i < max; i++) { const b = i * 4; idx.set([b, b + 1, b + 2, b, b + 2, b + 3], i * 6); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('occlWzA', new THREE.BufferAttribute(wzA, 1).setUsage(THREE.DynamicDrawUsage));   // M47c: each quad's chatter's depth line
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  if (occl) occl.patch(mat, { attr: true });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.layers.set(2);
  parent.add(mesh);
  let n = 0;
  // Keep a parallel owner list so the Sunset camera can carry these exact
  // floor quads along each walker's sampled route, including both band halves.
  const owners = [];
  return { mesh, owners, begin() { n = owners.length = 0; },
    // corner c (top left), ax = the quad's width vector, ay = its height vector (down the picture), uv rectangle; wz: its
    // chatter's depth line (M47c, 3d-occl.js)
    add(c, ax, ay, u0, v0, u1, v1, wz = 1e9, owner = null) {
      if (n >= max) return;
      owners[n] = owner;
      const p = n * 12, u = n * 8;
      pos[p] = c.x; pos[p + 1] = c.y; pos[p + 2] = c.z;
      pos[p + 3] = c.x + ax.x; pos[p + 4] = c.y + ax.y; pos[p + 5] = c.z + ax.z;
      pos[p + 6] = c.x + ax.x + ay.x; pos[p + 7] = c.y + ax.y + ay.y; pos[p + 8] = c.z + ax.z + ay.z;
      pos[p + 9] = c.x + ay.x; pos[p + 10] = c.y + ay.y; pos[p + 11] = c.z + ay.z;
      uv[u] = uv[u + 6] = u0; uv[u + 2] = uv[u + 4] = u1;
      uv[u + 1] = uv[u + 3] = v1; uv[u + 5] = uv[u + 7] = v0;
      wzA[n * 4] = wzA[n * 4 + 1] = wzA[n * 4 + 2] = wzA[n * 4 + 3] = wz;
      n++;
    },
    end() { g.setDrawRange(0, n * 6); g.attributes.position.needsUpdate = true; g.attributes.uv.needsUpdate = true; g.attributes.occlWzA.needsUpdate = true; mesh.visible = n > 0; } };
}
const keepAlpha = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
async function setupDecals() {
  // the shadow: the page's .sh (38 x 14, rgba(20, 0, 40, .55) fading out)
  const c = document.createElement('canvas'); c.width = 64; c.height = 24;
  const g = c.getContext('2d'); g.setTransform(1, 0, 0, 12 / 32, 0, 0);
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(20,0,40,.55)'); gr.addColorStop(1, 'rgba(20,0,40,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const st = new THREE.CanvasTexture(c); st.colorSpace = THREE.SRGBColorSpace;
  if (q.get('shadow') !== '0') {
    const sm = new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true, ...keepAlpha });
    decals.shadow = quadBatch(sm, 260); decals.shadow.mesh.renderOrder = -1;
  }
  // M45: the page's optional ?wear=ring: the contact shadow becomes a glowing ring in the chat's colour (38 x 16 at the
  // feet, transparent to 52%, the colour at 62%, fading out, a 4 px glow), one batch per chat
  if (q.get('wear') === 'ring') {
    for (const [key, col] of [['wearD', '#3d8bff'], ['wearK', '#3dff5a']]) {
      const rc = document.createElement('canvas'); rc.width = 100; rc.height = 56;   // 50 x 28 stage px at 2x: the ring + glow margin
      const rg = rc.getContext('2d'); rg.shadowColor = col; rg.shadowBlur = 8;
      rg.save(); rg.translate(50, 28); rg.scale(1, 16 / 38);
      const gr2 = rg.createRadialGradient(0, 0, 0, 0, 0, 38);
      gr2.addColorStop(0, 'rgba(0,0,0,0)'); gr2.addColorStop(0.52, 'rgba(0,0,0,0)'); gr2.addColorStop(0.62, col);
      gr2.addColorStop(0.78, col + '73'); gr2.addColorStop(1, 'rgba(0,0,0,0)');
      rg.fillStyle = gr2; rg.beginPath(); rg.arc(0, 0, 38, 0, 7); rg.fill(); rg.restore();
      const rt = new THREE.CanvasTexture(rc); rt.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true, ...keepAlpha });
      decals[key] = quadBatch(m, 200); decals[key].mesh.renderOrder = -1;
    }
  }
  if (BAND_Q === '0') return;
  const man = await getJson('/club/art/armband-a/manifest.json');
  if (!man?.cells) return;
  const tex = await new Promise((res) => new THREE.TextureLoader().load('/club/art/armband-a/' + man.sheet, res, undefined, () => res(null)));
  if (!tex) return;
  tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  decals.cells = man.cells; decals.atlasW = man.width || tex.image.width; decals.atlasH = man.height || tex.image.height;
  const rm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true });
  decals.ring = quadBatch(rm, 400, haloTarget ? peopleScene : scene); decals.ring.mesh.renderOrder = 5;
}
const dc = new THREE.Vector3(), dax = new THREE.Vector3(), day = new THREE.Vector3(), dUp = new THREE.Vector3(), dRight = new THREE.Vector3(), dFwd = new THREE.Vector3();
function stepDecals() {
  if (!crowd) return;
  const S = decals.shadow, R = decals.ring, k = SR.k, dz = k / SR.sinElev;
  if (S && beach?.B.active && !decals.fire && q.get('b2') !== '0') {
    const mat = new THREE.MeshBasicMaterial({ map: beach.fireMap(), transparent: true, depthWrite: false,
      toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true, ...keepAlpha });
    decals.fire = quadBatch(mat, 128);
    decals.fire.mesh.renderOrder = -2;
  }
  const fire = decals.fire;
  fire?.begin();
  S?.begin(); R?.begin(); decals.wearD?.begin(); decals.wearK?.begin();
  const bandsOn = R && (BAND_Q === '1' || (BAND_Q !== '0' && crowd.ctl.armbands !== false));
  basis(cam, dRight, dUp, dFwd);
  for (const w of crowd.walkers.values()) {
    w.banded = false;   // (M46: the name box moves down 8 px while the ring is on, as the page's .has-admission-band .nm)
    if (!w.feet || !w.shown) continue;
    const s = w.s || 1, seated = !!(w.seat && w.seat.kind === 'seat' && w.pause > 0);
    // floor quad: stage offsets (ox, oy) in px from the feet, size (sw, sh) px
    // M45: over the ending's video (w.over: the spot table's screen point and scale) the shadow and the ring lie flat in
    // the picture at the cutout's feet, as the page's overlay copies carry them (depth: behind the cutout, the ring's front
    // half in front of it)
    const ov = w.over && w.over[3] ? w.over : null;
    const wz = w.wz8 ?? 1e9;   // (M47c: the shadow and the rings are in the chatter's element on the page: its depth line)
    // R2: keep the ring at the projected feet when the deck sets the depth.
    const floorQuad = ov || w.beach?.paddling ? (B, ox, oy, sw, sh, u0, v0, u1, v1, dd = 0.02) => {
      dc.copy(w.feet).addScaledVector(dRight, ox * k).addScaledVector(dUp, -oy * k).addScaledVector(dFwd, dd);
      B.add(dc, dax.copy(dRight).multiplyScalar(sw * k), day.copy(dUp).multiplyScalar(-sh * k), u0, v0, u1, v1, wz, w);
    } : (B, ox, oy, sw, sh, u0, v0, u1, v1) => {
      dc.copy(w.feet).addScaledVector(SR.rightFlat, ox * k).addScaledVector(SR.toward, oy * dz); dc.y = (w.fy ?? 0.008) + 0.01;
      B.add(dc, dax.copy(SR.rightFlat).multiplyScalar(sw * k), day.copy(SR.toward).multiplyScalar(sh * dz), u0, v0, u1, v1, wz, w);
    };
    if (w.over && !ov) continue;
    // M44: a wader is half under water: no contact shadow (the ripple instead; the page hides its .sh over 0.12). M46: the
    // admission ring stays, at the waterline round the cutout, as the page's (armband.js has no wade rule)
    const wading = (w.wade || 0) > 0.12;
    const WR = w.src === 'k' ? decals.wearK : decals.wearD;
    // F1: keep both shadow styles and the ring under the same point on the prone torso.
    const prone = !ov && w.beach?.there && w.beach.spot?.kind === 'towel' && Math.abs(w.sprite.material.rotation) > 1;
    const inset = prone ? -Math.sin(w.sprite.material.rotation) * (w.emH || 60) * s * .36 : 0;
    if (fire && !seated && !wading && !ov && beach.B.active) beach.castFire(fire, w, dc, dax, day);
    if (WR && !seated && !wading) floorQuad(WR, inset - 25 * s, -14 * s, 50 * s, 28 * s, 0, 0, 1, 1);
    else if (S && !seated && !wading) floorQuad(S, inset - 19 * s, -7 * s, 38 * s, 14 * s, 0, 0, 1, 1);
    // the ring (armband.js): no ring for stand-in jannies, show performers and cast
    // (M44: armband.js's own rule: beach walkers wear theirs, and so does a beach show's gathered audience)
    const audience = crowd.events.running?.s?.audience;
    if (!bandsOn || (w.jan && w.auto) || w.performer || (w.script && !w.queued && !w.couple && (!w.beach || w.beach.show) && !audience?.includes(w))) continue;
    const boxW = w.riding ? 88 : (w.emH || 60) * (w.figA || w.tex?.aspect || 1);
    const target = (1.2 * (boxW * 0.8 || 40)) / 2, width = target < 22 ? 20 : target < 27 ? 24 : 30;
    const growth = w.big || 1, step = growth < 1.25 ? 1 : growth < 1.75 ? 1.5 : 2, key = `${w.src === 'k' ? 'k' : 'd'}-${width}-${step}-`;
    const sc = s / growth * Math.max(1, growth / 2) * (w.riding ? 1.48 : 1), cell = (n) => decals.cells[key + n];
    const uvOf = (c) => [c.x / decals.atlasW, 1 - (c.y + c.h) / decals.atlasH, (c.x + c.w) / decals.atlasW, 1 - c.y / decals.atlasH];
    // (owner, 13 Dec 2026: the seated clasp read as an armband: "should always be ring at the feet") seated chatters and
    // the bonfire's stump sitters wear the same flat ring at their feet as everyone else; the clasp branch below is unused
    const clasp = false;
    if (cell(clasp ? 'clasp' : 'front')) w.banded = true;
    if (!clasp) {
      for (const part of ['back', 'front']) {
        const c = cell(part); if (!c) continue;
        const [u0, v0, u1, v1] = uvOf(c);
        floorQuad(R, inset - c.ax * 2 * sc, -c.ay * 2 * sc, c.w * 2 * sc, c.h * 2 * sc, u0, v0, u1, v1, part === 'back' ? 0.02 : -0.02);
      }
    } else {   // the clasp alone, upright at the lower left of the seated emote, a little toward the viewer
      const c = cell('clasp'); if (!c) continue;
      const [u0, v0, u1, v1] = uvOf(c), ex = -(boxW * s) / 2 + 2 * c.ax * sc;
      dc.copy(w.feet).addScaledVector(dRight, (ex - c.ax * 2 * sc) * k).addScaledVector(dUp, c.ay * 2 * sc * k).addScaledVector(dFwd, -0.3);
      R.add(dc, dax.copy(dRight).multiplyScalar(c.w * 2 * sc * k), day.copy(dUp).multiplyScalar(-c.h * 2 * sc * k), u0, v0, u1, v1, wz);
    }
  }
  fire?.end();
  S?.end(); R?.end(); decals.wearD?.end(); decals.wearK?.end();
}
// ---------- cameras ----------
const keys = new Set();
let yaw = 0, pitch = 0, look = false, orbit = false, orbitA = 0;
// Q5B: crop the current shot once. The wheel may tighten it, never reveal scenery beyond it.
let wheelZoom = 1;
const zoomOf = () => (crowd?.cam.z || 1) * wheelZoom;
function resetCamera() {
  keys.clear();
  look = orbit = false; yaw = pitch = orbitA = 0;
  flyCam.zoom = wheelZoom = 1;
  flyCam.position.set(0, 0, 0); flyCam.quaternion.identity(); flyCam.updateProjectionMatrix();
  cam = pageCam; mode = 'page'; dirKey = '';
  if (frame.near0 != null) pageCam.near = frame.near0;
  pageCam.clearViewOffset();
  if (crowd) applyDirector();
}
function toFly() {
  flyCam.quaternion.copy(cam.quaternion);
  // M44: from what the page camera shows now (the club or the beach), not always the club's middle
  const c = crowd?.cam, h = c ? hAt(c.x, c.y) : null, at = c && h != null ? posAt(c.x, c.y, h) : center;
  if (cam.isOrthographicCamera) flyCam.position.copy(at).addScaledVector(cam.getWorldDirection(new THREE.Vector3()), -34 * scale).add(new THREE.Vector3(0, 2 * scale, 0));
  else flyCam.position.copy(cam.position);
  const e = new THREE.Euler().setFromQuaternion(flyCam.quaternion, 'YXZ'); yaw = e.y; pitch = e.x;
  cam = flyCam; mode = 'fly'; orbit = false;
}
// M45: the 3D-only keys (Tab, C, O, the wheel, right-drag) don't touch the shot while the director owns the page camera
// (a stray key or wheel in OBS's interact window): they work once free fly is on (in fly or orbit, or `?fly=1`) or with
// the director off (D). H shows the help (hidden by default: it would be on stream; `?help=1` shows it from the start).
const FLY_Q = q.get('fly') === '1';
const flyOK = () => mode !== 'page' || FLY_Q || crowd?.director.on === false;
if (q.get('help') !== '1') help.classList.add('off');
addEventListener('keydown', (ev) => {
  if (ev.altKey || ev.ctrlKey || ev.metaKey) return;   // (Alt+C opens the panel, club/panel-key.js)
  const k = ev.key.toLowerCase();
  if (k === 'tab') { ev.preventDefault(); if (mode === 'fly') { cam = pageCam; mode = 'page'; } else if (flyOK()) toFly(); }
  else if (k === 'c') { if (flyOK()) resetCamera(); }
  else if (k === 'o') { if (mode === 'orbit') { orbit = false; mode = 'fly'; } else if (flyOK()) { toFly(); orbit = true; mode = 'orbit'; orbitA = Math.atan2(flyCam.position.x - center.x, flyCam.position.z - center.z); } }
  else if (k === 'h') help.classList.toggle('off');
  else if (k === 'p' && ev.shiftKey && !ev.repeat) {
    // Shift+P: the next resolution (1080p -> 1440p -> 4K -> 960x540), live (M48a: setPx, no reload)
    const next = PX_STEPS[(PX_STEPS.indexOf(PX) + 1) % PX_STEPS.length];
    try { localStorage.setItem('club3d.res', String(next)); } catch { /* private mode: the address still carries it */ }
    setPx(next);
    // the address follows without a reload, so a later reload (a new deploy's) keeps the size
    // (22 Dec 2026: only a link that has it already; on the others it would shut out the panel's resolution)
    if (q.has('px')) try { const u = new URL(location.href); u.searchParams.set('px', String(next)); history.replaceState(history.state, '', u); } catch { /* (file: or sandboxed) */ }
  }
  keys.add(k);
});
addEventListener('keyup', (ev) => keys.delete(ev.key.toLowerCase()));
canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
// while a private add-on is open, the bars beside the picture do nothing either (no browser menu, no free fly, no zoom)
addEventListener('contextmenu', (ev) => { if (addons?.busy && (ev.target === document.body || ev.target === document.documentElement)) ev.preventDefault(); });
addEventListener('mousedown', (ev) => { if (ev.button === 2 && flyOK() && !addons?.busy) { if (mode !== 'fly') toFly(); look = true; } });
addEventListener('mouseup', (ev) => { if (ev.button === 2) look = false; });
addEventListener('mousemove', (ev) => {
  if (!look || mode !== 'fly') return;
  yaw -= ev.movementX * 0.0035; pitch = Math.max(-1.5, Math.min(1.5, pitch - ev.movementY * 0.0035));
  flyCam.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
});
addEventListener('wheel', (ev) => {
  if (!flyOK() || addons?.busy || mode === 'qd' || !ev.deltaY) return;
  const factor = ev.deltaY < 0 ? 1.1 : 1 / 1.1;
  if (mode === 'page') {
    if (!['ending', 'ended'].includes(window.Beach?.mode)) wheelZoom = Math.max(1, Math.min(6, wheelZoom * factor));
  } else {
    flyCam.zoom = Math.max(0.6, Math.min(6, flyCam.zoom * factor)); flyCam.updateProjectionMatrix();
  }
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
// left, reaching palm after palm; every outdoor palm (palm-15 and up; L2 also lifts indoor feathers 03 and 04)
// has its own spring (heavy crowns swing slower). Here the model's own palms bend in the vertex shader (a lean that
// grows with the square of the height above the palm's foot), so nothing is doubled and they move in free fly too;
// flags and awnings flutter. `wind=0` keeps them still. Cost: the bent pieces merge on their own (a few draws).
const WIND = q.get('wind') !== '0' && q.get('merge') !== '0';
const windLean = { value: new Float32Array(64) }, windFlut = { value: new Float32Array(64) }, windTime = { value: 0 };
const windItems = [];
const windState = { gusts: [], next: 0 };
// L2: isolate the traveling pulses from the slow base wind. Both the cart and doorway sample this field.
const breeze = { on: WIND && q.get('doorbreeze') !== '0' && q.get('life') !== '0', lift: 0, follow: 0, starts: 0 };
function gust(t, x) {
  let sum = 0;
  for (const g of windState.gusts) {
    const u = (t - (g.t0 + x / g.v)) / g.d;
    if (Math.abs(u) < 3) sum += g.s * Math.exp(-u * u * 2);
  }
  return sum;
}
function windAt(t, x) {
  if (t > windState.next) {
    windState.next = t + 4500 + Math.random() * 9500;
    windState.gusts.push({ t0: t, s: rnd(0.18, 0.5), d: rnd(1100, 2600), v: rnd(0.22, 0.42) });
    if (windState.gusts.length > 6) windState.gusts.shift();
  }
  let w = 0.22 + 0.12 * Math.sin(t / 41000 + 1.3) + 0.08 * Math.sin(t / 17000 + 0.4);
  w += gust(t, x);
  return Math.max(0, Math.min(1.1, w));
}
// M47: an outdoor palm's lean now (the page's palm loop frame comes from it: 3d-pieces.js, the names behind a palm)
const palmIx = new Map();
function palmLean(key) {
  if (!palmIx.size) for (const a of windItems) if (!a.flag && a.key) palmIx.set(a.key, a);
  const a = palmIx.get(key);
  return a ? Math.min(a.wl, 1.1) : null;
}
function setupWind() {
  if (!WIND) return;
  const groups = new Map();
  for (const m of meshes) {
    const n = nameOf(m).join(' ');
    const p = /\bpalm-(\d+) \//.exec(n), f = /Hotel\.(Flag|Awning)\.(\d+)/.exec(n);
    const indoor = breeze.on && /\bpalm-0[34] \/ Feather/.test(n); // L2: exclude golden canes, trunks and pots
    const key = p && (indoor || Number(p[1]) >= 15) ? `palm-${p[1]}` : f ? `${f[1]}-${f[2]}` : null;
    if (!key || m.userData.door || m.userData.fig) continue;
    (groups.get(key) || groups.set(key, { key, flag: !p, list: [] }).get(key)).list.push(m);
  }
  const b = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3();
  for (const g of groups.values()) {
    if (windItems.length >= 64) break;
    b.makeEmpty(); for (const m of g.list) b.expandByObject(m);
    b.getCenter(c); b.getSize(sz);
    const id = windItems.length, big = Math.max(0, Math.min(1, sz.x * sz.z / 30));
    windItems.push({ id, key: g.key, flag: g.flag, at: c.clone(), cx: null, wf: rnd(0.32, 0.5) - 0.14 * big, wz: rnd(0.12, 0.32), wk: rnd(0.6, 1.15), wl: 0.15, wv: 0, wfl: rnd(0.008, 0.014), wfp: rnd(0, 6.3) });
    for (const m of g.list) {
      const geo = m.geometry.clone(), n = geo.attributes.position.count, a = new Float32Array(n * 4);
      if (/^palm-0[34]$/.test(g.key)) {
        // L2: each feather has its own origin at the base. Normalize before baking the world matrix.
        const pos = geo.attributes.position;
        let reach = .01;
        for (let i = 0; i < n; i++) reach = Math.max(reach, c.fromBufferAttribute(pos, i).length());
        for (let i = 0; i < n; i++) a.set([id, (c.fromBufferAttribute(pos, i).length() / reach) ** 2, 1, -1], i * 4);
      } else for (let i = 0; i < n; i++) a.set([id, b.min.y, Math.max(0.2, sz.y), g.flag ? 1 : 0], i * 4);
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
        if (clubWind.w < -.5) {
          transformed.y += clubLean[wi] * clubWind.y * .38;
        } else {
        float wu = clamp((transformed.y - clubWind.y) / clubWind.z, 0., 1.3);
        vec2 wdir = vec2(.94, -.34);
        float flut = clubFlut[wi] * sin(clubWindT * (clubWind.w > .5 ? 9. : 5.) + dot(transformed.xz, vec2(2.3, 1.7)) * (clubWind.w > .5 ? 1. : 2.) + clubWind.x);
        float bend = clubLean[wi] * clubWind.z * .16 * wu * wu;
        transformed.xz += wdir * (bend + flut * (clubWind.w > .5 ? wu : wu * wu));
        transformed.y -= clubLean[wi] * clubWind.z * .03 * wu * wu * wu;
        }
      }`);
  };
  windMats.set(base, mat);
  return mat;
}
function stepWind(t, dt) {
  if (!windItems.length) return;
  windTime.value = t / 1000;
  const h = Math.min(0.5, dt) / 4;
  if (breeze.on) { // L2: hinge aperture, then a second, slower response across the door
    const door = doors.find(d => d.cross === DOOR_CROSS[2]);
    const target = window.Beach?.clubHidden ? 0 : Math.abs(Math.sin(door?.pivot.rotation.y || 0)) * Math.min(1, gust(t, 815) * 3);
    if (target > .1 && !breeze.active) breeze.starts++;
    breeze.active = target > .1;
    breeze.follow += (breeze.lift - breeze.follow) * (1 - Math.exp(-dt * 3));
    breeze.lift += (target - breeze.lift) * (1 - Math.exp(-dt * (target > breeze.lift ? 10 : 4)));
  }
  for (const a of windItems) {
    if (a.key === 'palm-03' || a.key === 'palm-04') {
      windLean.value[a.id] = a.wl = a.key === 'palm-03' ? breeze.lift : breeze.follow;
      continue;
    }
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
// The Art Deco redesign (owner, 22 Dec 2026: "redesign static objects ... the bar, or the walls or club lights"; drafts ST1): new
// pieces from blender/statics stand on the old walls and furniture; the old parts they replace are left out. ?statics=0: as before.
const STATICS = q.get('statics') !== '0' && MODEL === '/club/art/club3d-d/club.glb';
const RETIRED = /^(Bar canopy|Canopy\.(Marquee|Neon)|Truss \d • lattice|Truss\.\d\.\d\.Head|Entrance\.\d+\.Shell|DJ • illuminated console • luminous|Deck\.Speaker)/;
let statics = null; const outside = []; let details = null, places = null;   // the beach's and the park's pieces, shown with them
const FIGURE_PARTS = /^(Apron bib|Bean crease|Eye|Face|Forearm|Hand|Hat ribbon|Loafer|Nose|Panama brim|Rolled coral sleeve|Rolled sleeve guayabera|Second sleeve|Trouser leg|Wiping forearm|Woven crown|Black trouser|Bow tie|Broad snout|Cream lower jaw|Curled green tail|Dark shirt front|Dinner shoe|Eye ridge|Folded claw|Golden eye|Green crown|Green hand|Left crossed forearm|Left jacket sleeve|Pupil|Raised brow|Right crossed forearm|Right jacket sleeve|Visible nostril|White dinner jacket|White satin lapel)(\.\d+)?$/;
function setupFigures() {
  const spots = [[-13.5, 25.7, 1.6], [-0.4, 20.9, 1.2]], b = new THREE.Box3(), c = new THREE.Vector3();
  for (const m of meshes) {
    if (!FIGURE_PARTS.test(nameOf(m)[0] || '')) continue;
    b.setFromObject(m); b.getCenter(c);
    if (spots.some(([x, z, r]) => Math.hypot(c.x - x, c.z - z) < r)) { m.userData.fig = true; figures.push(m); }
  }
}
function stepDoors(dt) {
  if (!doors.length || !crowd) return;
  const pos = [...crowd.walkers.values()].map((w) => [w.x, w.y]);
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
let life = null, screen = null, beach = null, mirror = null, quickdraw = null, addons = null;
const timer = new THREE.Timer();
let fpsN = 0, fpsT = 0, fps = 0, scale = 1, fpsDue = 0;
const fwd = new THREE.Vector3(), side = new THREE.Vector3();
// M43: the director's shot (club/3d-crowd.js `cam`: centre and zoom in stage px) is the page camera's crop, as the club
// page's CSS zoom of its room: the orthographic camera's view offset, so the picture is the page's own framing
let dirKey = '';
const WARM_MS = q.get('warmms') !== null ? Number(q.get('warmms')) : 500;
function applyDirector() {
  // Q5B: share the very same rectangle with the cover map, seam, and HD decals.
  const c = crowd.cam, z = zoomOf(), key = `${c.x},${c.y},${z}`;
  const r = BW.viewRect.value.set(c.x - 960 / z, c.y - 540 / z, W / z, H / z);
  if (key === dirKey) return;
  dirKey = key;
  pageCam.setViewOffset(W, H, r.x, r.y, r.z, r.w);
}
const looks = makeLooks({ renderer, beat: beatU });
let prepared = false;
function frame() {
  requestAnimationFrame(frame);
  // M43: the page's frame rate cap (panel `fps`: 30 by default, 60, or 0 = uncapped; ?fps= wins), so the rate is steady
  const tNow = performance.now(), CAP = addons?.fps ?? crowd?.FPS ?? 0;
  if (CAP > 0) {
    const iv = 1000 / CAP;
    if (tNow < fpsDue - 2) return;
    fpsDue = fpsDue + iv > tNow ? fpsDue + iv : tNow + iv * 0.5;
  }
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
  // OPUS-Q1: the Quickdraw winner's move (club/3d-quickdraw.js) takes over from the page camera while it plays
  if (quickdraw) {
    let qc = null;
    try { quickdraw.frame(now, dt); qc = quickdraw.camera(now, dt); }
    catch (e) { console.warn('quickdraw', e); crowd?.clubApi?.events?.interrupt('quickdraw error'); }   // (a fault ends the show, never the page)
    if (qc && mode === 'page') { cam = qc; mode = 'qd'; }
    else if (!qc && mode === 'qd') { cam = pageCam; mode = 'page'; dirKey = ''; }
  }
  // M47c: the page camera's picture covers the people layer by the page's own pieces (3d-occl.js) once they are loaded
  occlNow = !!occl?.ready() && mode === 'page';
  // the crowd: the club page's tick (routes, seats, groups, shows, the director), then each chatter's cutout
  fireworks?.step(now, !!quickdraw?.running, !!window.Beach?.clubHidden);
  stepParty(now, dt, crowd?.ctl.partyLights, quickdraw?.running); // U1
  if (addons?.holds) addons.step(now, dt);
  else try { crowd?.step(now, dt, cam); } catch (e) { console.warn('crowd', e); }
  // M41: the emotes in use move on to their current frame; the room's life; the light director's clock
  inUse.clear(); if (crowd) for (const w of crowd.walkers.values()) if (w.tex) inUse.add(w.tex);
  if (crowd) for (const w of crowd.clubApi.deckCopies) inUse.add(w.tex); // U2: independent yacht passengers
  const roles = beach?.B.ending?.roles;
  if (roles) for (const role of roles) if (role.tex) inUse.add(role.tex);
  emoteUpdates += tickEmotes(now, inUse);
  // M45: the page's clubHidden (index.html tick): while the camera is at the beach and the club is off screen its room
  // life (mascots, traffic, loops), tile boost, doors and wind step only every WARM_MS (0.5 s, ?warmms=), as the page's
  // stepArt; the club's mirrors pause (below); the chatters' wet-floor copies are the club's only
  const clubOff = !!window.Beach?.clubHidden && mode === 'page';
  partyRig?.(!clubOff, crowd?.ctl.mirrorBall !== false, fireworks?.win); // U1
  if (!clubOff || now - (frame.warm || 0) > WARM_MS) {
    frame.warm = now;
    life?.step(now);
    stepTileBoost();
    stepDoors(dt);
    stepWind(now, dt);
  }
  stepDecals();
  beatU.value = ((now - T0) / 60000) * 118; statics?.tick(now / 1000);
  if (statics) { const b = window.Beach, away = !!b?.clubHidden && mode === 'page'; statics.g.visible = !away; const near = away || mode !== 'page' || (crowd?.cam?.y ?? 0) > 560; for (const o of outside) { o.tick(now / 1000); o.g.visible = near; } }
  if (details) { const y = mode === 'page' ? crowd?.cam?.y ?? 0 : -1; details.tick(now / 1000); details.show('club', y < 0 || !window.Beach?.clubHidden); details.show('street', y < 1750); details.show('beach', y < 0 || y > 1050); }
  const set = window.Beach?.ending; if (set?.world && !set.lookedUp) { set.lookedUp = true; ready.add(set.world); }   // Sunset has a beach of its own: the same new pieces and small animations stand there
  if (statics && places && set?.world && !set.dressed) { set.dressed = []; for (const name of ['beach', 'fire']) makeVehicles({ url: `/club/art/statics-a/${name}.glb`, scene: set.world, still: true, zup: true, scale: 1, px: () => PX, sun: BW.sunK, beat: beatU }).then((o) => { o.get(name).group.visible = true; set.dressed.push(o); }).catch((e) => console.warn('sunset statics', e));
    if (q.get('details') !== '0') { const d = makeDetails({ scene: set.world, sun: BW.sunK, beat: beatU, layer: 0, zup: true }); furnish(d, places, 'beach'); d.build(); set.dressed.push(d); } }
  if (set?.active && set.dressed) for (const o of set.dressed) o.tick(now / 1000);
  if (set?.prime && !set.primed && !set.active && !quickdraw?.running && now > (set.primeAt || 0) && set.dressed?.length >= (q.get('details') !== '0' ? 3 : 2) && decals.ring) { set.primeAt = now + (window.SETTLED === false ? 0 : 250); if (!set.prime()) set.primed = true; }
  signT.value = (now - T0) / 1000;
  flashU.value = crowd && now < crowd.floorFlash ? 1 : 0;
  if (now > (frame.dipNext ??= now + 25000 + Math.random() * 45000)) { signDip.value.set(1 + Math.floor(Math.random() * 13), signT.value + .15 + Math.random() * .25); frame.dipNext = now + 25000 + Math.random() * 45000; }
  // M44: the page camera stands only ~30 m back from the club: the near edge of the beach's sea lies behind it. While the
  // view's bottom edge is that far down, its near plane moves back (orthographic: the picture is the same; the club's
  // mirrors, which read the camera, are off screen then)
  if (crowd && mode === 'page') {
    frame.near0 ??= pageCam.near;
    // (M45: from the seam down, not only at the sea's edge: the club's near lane and the park's first rows, stage y
    // ~1040-1180, lie in front of the near plane too; they showed as a navy band in the trip and monument shots.
    // The club's mirrors capture with the original near plane, below)
    const want = BW.ready && crowd.cam.y + 540 / zoomOf() > 1040 ? -90 : frame.near0;
    if (pageCam.near !== want) { pageCam.near = want; pageCam.updateProjectionMatrix(); dirKey = ''; }
  }
  if (crowd && mode === 'page') applyDirector();
  else BW.viewRect.value.set(0, 0, 0, 0);
  if (BW.mat) BW.mat.uniforms.pageView.value = mode === 'page';
  if (SEAM.enabled) { const on = mode === 'page'; SEAM.on.value = on ? 1 : 0; if (!on && BW.dusk.value > .5) SEAM.plane.set(new THREE.Vector3(-1, 0, 0), 28.4); else if (SEAM.n) SEAM.plane.set(SEAM.n, on ? SEAM.c : 1e9);   /* (from the sand: the club's street ends where the beach does, no dark tongue into the sea) */ SEAM.k.value = on && SEAM.night.value && window.Beach?.active ? 1 : 0; }
  // M44: the club's sunset crossfade during the trip (final pass) and what the beach needs this frame
  BW.sunK.value = BW.sunU.value ? (window.Beach?.sun || 0) : 0;
  const clubHidden = !!window.Beach?.clubHidden && mode === 'page';
  if (useBakedLight) renderer.info.reset();
  mirrorClock.value = now * .001;
  if (!clubHidden) {
    updateFixtureField(cam);
    let mc = cam;   // (M45: the mirrors' captures from the page camera with its own near plane: see the near plane above)
    if (mode === 'page' && frame.near0 != null && cam.near !== frame.near0) { mc = (frame.mcam ??= cam.clone()); mc.copy(cam); mc.near = frame.near0; mc.updateProjectionMatrix(); mc.updateMatrixWorld(); }
    updateMovingMirrors(now, mc);
  }   // (M44: the club's mirrors wait while only the beach is seen)
  beach?.frame(now);
  try { mirror?.step(); } catch (e) { console.warn('mirror', e); }
  const sunset = beach?.B.ending;
  if (sunset?.active && sunset.opacity >= 1) {
    prepared = false;
    sunset.present();
    looks.present(now);
    crowd?.overlay(cam, dt, mode === 'page');
    return;
  }
  // M47c: which pieces are drawn now (markHoldouts: the chatters' and the vehicles' boxes) and their cover map
  prepared = false;
  if (occlNow) {
    try { const tb = life?.trafficBoxes?.(), bx = addons?.holds ? addons.boxes() : crowd.holdBoxes(); if (!occl.update(now, tb?.length ? bx.concat(tb) : bx)) occlNow = false; else prepared = !addons?.holds; }
    catch (e) { console.warn('occl', e); occlNow = false; }
  }
  OCU.on.value = occlNow ? 1 : 0; OCU.dec.value = occlNow ? OCCL_EPS : 0;
  if (haloTarget) renderer.setRenderTarget(haloTarget);
  if (window.READY) ready.step(scene, cam);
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
    renderer.autoClear = false;
    quickdraw?.lightRoom(cam);   // F1: dim the room before blending the lit cutouts
    looks.beforePeople();
    if (window.READY) ready.step(peopleScene, cam);
    // Beach guest light normally rests at zero. Borrow the existing tint
    // for this draw only so it never feeds back into the guest light easing.
    const guests = peopleScene.children, pulse = flare.value;
    if (pulse.w && window.Beach?.clubHidden) {
      for (let i = 0; i < guests.length; i++) {
        const d = guests[i].material?.userData;
        if (d?.guestLight && !d.gold?.value) {
          // Occlusion depth is the guest's foot line in eighths of a stage pixel.
          const feet = (d.occlWz?.value ?? 2340*8)/8;
          const shore = Math.min(1,Math.max(0,(feet-2010)/330));
          d.guestLight.value.set(pulse.x,pulse.y,pulse.z).multiplyScalar(.54*shore);
        }
      }
    }
    renderer.render(peopleScene, cam);
    if (pulse.w && window.Beach?.clubHidden) {
      for (let i = 0; i < guests.length; i++) guests[i].material?.userData?.guestLight?.value.setScalar(0);
    }
    if (quickdraw?.lit || sunset?.active) looks.afterPeople();
    renderer.autoClear = true;
    if (hdScene) {   // M47: the ripple and duel rings at full resolution (see hdScene)
      HDU.hdNear.value = cam.near; HDU.hdFar.value = cam.far; HDU.hdPersp.value = cam.isPerspectiveCamera ? 1 : 0;
      renderer.autoClear = false; renderer.render(hdScene, cam); renderer.autoClear = true;
    }
  }
  try { quickdraw?.post(cam); } catch (e) { console.warn('quickdraw', e); }   // OPUS-Q1: the dark room, the spotlights
  if (sunset?.active) sunset.present();
  looks.present(now, sunset?.active ? 1 - sunset.opacity : 1);   // the filters that redraw the picture (3d-looks.js)
  OCU.on.value = 0; OCU.dec.value = 0;   // (M47c: the mirrors' captures next frame see the room's depth)
  // names, bubbles, floats and the events' layer over the picture
  if (addons?.holds) addons.after(now, dt);
  else try { crowd?.overlay(cam, dt, mode === 'page'); } catch (e) { console.warn('overlay', e); }
  if (!help.classList.contains('off')) help.textContent =
    `3D test · ${mode === 'page' ? 'page camera' : mode} · ${crowd?.walkers.size ?? 0} chatters (${crowd?.activeJannies().length ?? 0} jannies) · ${fps} fps · ${resText()}\n` +
    `Tab free fly (hold right mouse to look, WASD, Q/E, Shift) · C page camera · wheel zoom · O orbit${flyOK() ? '' : ' (director off first: D)'} · H hide · Shift+P resolution\n` +
    'Director: F next arrival · R someone · W/Esc wide · D on/off · T stop the show · Alt+C panel · Shift+F filters';
}
// P4: nothing in the room's own model moves once it is built (the doors hang on pivots of their own, the wind and the signs
// are in the shaders), and nearly all of its ~4,400 objects are the hidden originals of the merged meshes, kept for lookups.
// three.js still walked and recomputed every one of them each frame, twice in a frame with a mirror. The few still drawn go
// on a short list, the model itself is skipped. The meshes keep their parents and world matrices. ?settle=0 = as before
function settleRoom() {
  if (!room || q.get('merge') === '0' || q.get('settle') === '0') return;
  room.updateMatrixWorld(true);
  const list = [];
  (function walk(o) { if (!o.visible) return; if (o.isMesh || o.isLine || o.isPoints || o.isSprite || o.isLight) list.push(o); else o.children.forEach(walk); })(room);
  const shown = new THREE.Group(); shown.name = 'room, drawn'; shown.children = list; shown.matrixAutoUpdate = false;
  shown.updateMatrixWorld = room.updateMatrixWorld = () => {};
  room.visible = false; scene.add(shown);
}
// ---------- start ----------
(async () => {
  const [camJson, lightsJson, sceneJson] = await Promise.all([getJson(DIR + 'camera.json'), getJson(DIR + 'lights.json'), getJson(SCENE_JSON)]);
  let gltf;
  // (the loading screen, club/loading.js, reads the label's "loading the club… N%", as on the club page)
  try { gltf = await loader.loadAsync(MODEL, (e) => { if (e.total) label.textContent = `loading the club… ${Math.round((e.loaded / e.total) * 90)}%`; }); }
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
  if (useBakedLight && q.get('refl') !== '0') prepareWetSurfaces();
  if (useBakedLight && LIT) lightRoom(meshes);
  if (useBakedLight && q.get('refl') !== '0') prepareRoomMaterials();
  // F1: skip the two-stage-pixel depth ink on the thin fan shells. Give only
  // those meshes a marker before batching, preserving the baked shading and grade.
  if (useBakedLight && OUTLINE) for (const mesh of meshes) {
    if (!nameOf(mesh).some(n => /^Entrance\.\d+\.Shell$/.test(n))) continue;
    const base = mesh.material, mat = mesh.material = base.clone();
    mat.customProgramCacheKey = () => 'fan-' + base.customProgramCacheKey();
    mat.onBeforeCompile = function (shader, r) {
      base.onBeforeCompile.call(this, shader, r);
      shader.fragmentShader = shader.fragmentShader.replace(/}\s*$/, 'gl_FragColor.a = .98; }');
    };
  }
  if (useBakedLight && q.get('glow') !== '0') setupHalo();
  setupFigures();
  if (STATICS) try { statics = await makeVehicles({ url: '/club/art/statics-a/club.glb', scene, still: true, scale: 1, px: () => PX, sun: BW.sunK, beat: beatU }); statics.g = statics.get('club').group; } catch (e) { console.warn('statics', e); statics = null; }
  if (LIT && statics) lightStatics(statics.g);
  setupWind();
  if (q.get('merge') !== '0') {
    const groups = new Map();
    if (q.get('doors') !== '0') setupDoors();
    // (M42: the vendor's and bouncer's figure parts merge on their own, so they can be hidden together)
    if (STATICS && statics) for (const m of meshes) if (nameOf(m).some((n) => RETIRED.test(n))) { m.visible = false; m.userData.retired = true; }
    for (const m of meshes) if (!m.userData.door && !m.userData.retired && !m.isSkinnedMesh && !m.morphTargetInfluences && !Array.isArray(m.material)) {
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
  if (sceneJson) { walk = sceneJson.walk || []; avoid = sceneJson.avoid || []; }
  const mid = floorAt(960, 640) || new THREE.Box3().setFromObject(room).getCenter(new THREE.Vector3());
  center.copy(mid);
  scale = camJson?.ortho_width ? camJson.ortho_width / 50 : Math.max(0.2, pageCam.position.distanceTo(center) / 20);
  updateFixtureField(cam);
  captureReflections();
  msg.textContent = '';
  // real chat only: DGG through this server's relay, Kick through /kick/events
  SB.cfg.relay = location.host;
  dance = sceneJson?.dancefloor?.corners || null;
  danceGrid = sceneJson?.dancefloor?.grid || null;
  // M43: the stage camera (the page camera at zoom 1, for every stage-pixel lookup) and the floor's height map
  stageCam = pageCam.clone();
  stageCam.updateMatrixWorld(true);
  setupStageRays();
  fireworks = makeFireworks(q, scene, SR, posAt);
  partyRig = makeRig(scene, lightsJson?.mesh_emitters || [], posAt, SR, useBakedLight && tileGlints); // U1
  // M44: the beach model, in the same world, before the height map (the chatters stand on its sand too)
  label.textContent = 'loading the club… 92%';
  try { await loadBeachWorld(); } catch (e) { console.warn('beach model', e); }
  try {
    buildHeightMap();
    if (BW.ready && HM.data && q.get('hmcap') !== '0') { HM.all = HM.data; buildHeightMap(HM.cap); if (!HM.data) HM.data = HM.all; }
  } catch (e) { console.warn('height map', e); HM.data = null; }
  if (NAMEHIDE === 'depth') try { buildOccMap(); } catch (e) { console.warn('name map', e); OCC.t = null; }   // M46 (M47: only for namehide=depth)
  if (SEAM.enabled && BW.ready) {
    renderer.localClippingEnabled = true;
    SEAM.plane.setFromNormalAndCoplanarPoint(SR.up.clone(), posAt(960, 1080, 0));
    SEAM.c = SEAM.plane.constant; SEAM.n = SEAM.plane.normal.clone();
    const mats = new Set();
    for (const g of [room, scene.getObjectByName('merged')]) g?.traverse((o) => { if (o.isMesh && !o.isSprite) for (const m of [].concat(o.material || [])) mats.add(m); });
    for (const m of mats) { m.clippingPlanes = [SEAM.plane]; m.needsUpdate = true; }
    new THREE.TextureLoader().load('/club/art/pack-m/lit.png', (t) => { t.colorSpace = THREE.NoColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; SEAM.night.value = t; });
  }
  label.textContent = 'loading the club… 95%';
  const manifest = await getJson('/club/art/pack-m/manifest.json');
  // M47b (M47c: only with `occl=depth`; at the page camera the page's own pieces decide now, and free fly never pulled)
  if (OCCL === 'depth' && q.get('wallfront') !== '0') try { await buildWallMap(manifest); } catch (e) { console.warn('wall map', e); WR.t = null; }
  // M47c: the page's walk-behind pieces over the people layer (club/3d-occl.js), before anything in that layer is made
  if (OCCL === 'pieces') try { occl = makeOccl({ THREE, renderer, U: OCU, viewRect: BW.viewRect.value }); } catch (e) { console.warn('occl', e); occl = null; }
  if (occl) HDU.hdCover.value = occl.rt.texture;   // M47d: the rings read the cover map too (HD_GLSL)
  const art = await crowdArt(manifest);
  // the screen (M41): the club page's screen content on the 3D screen surface
  if (sceneJson?.screen?.corners && q.get('screen') !== '0') screen = makeScreen({ scene, meshes, pageCam: stageCam, W, H, corners: sceneJson.screen.corners, px: PX,
    hd: HD && !!haloTarget, chatters: () => (crowd ? [...crowd.walkers.values()].filter((w) => !(w.jan && w.auto)) : []) });
  if (screen) screen.quad.layers.set(2);
  if (screen?.overlay) screen.setDepth(haloTarget.depthTexture, nativeSize, PX);
  // OPUS-Q1: the Quickdraw chat vote (before the crowd, which hands it its tools)
  const people = haloTarget ? peopleScene : scene;   // direct render with glow=0
  try { quickdraw = makeQuickdraw({ ready, THREE, q, people, renderer, stage, labels, scene, BW, makeDusk, posAt, hAt, project, stageCam: () => stageCam, pageCam: () => pageCam,
    mode: () => mode, halo: () => haloTarget, OCU, zoomOf }); } catch (e) { console.warn('quickdraw', e); quickdraw = null; }
  // M43: the club page's crowd (club/3d-crowd.js)
  crowd = makeCrowd({ q, fireworks, SB, sceneJson, art, room: scene, scene3: people, labels, bubbleLayer: bubbles, evLayer, quickdraw,
    floorPools, floorPoolColors, emitters: lightsJson?.mesh_emitters,
    renderer, life: () => life, screen: () => screen, pageMode: () => mode === 'page',
    occl, occlOn: () => occlNow,   // M47c
    posAt, heightAt: hAt, k: SR.k, stageUp: SR.up, stageRight: SR.right, stageRightFlat: SR.rightFlat, towardViewer: SR.toward, viewDir: SR.d, sinElev: SR.sinElev,
    basis, project, zoomOf, resetCamera, directorKeys: () => mode === 'page' || mode === 'qd',
    // M46: names hidden behind walk-behind pieces; M47: the page's own pieces (3d-pieces.js), `namehide=depth` the M46 way
    nameHidden: NAMEHIDE === '0' ? null : nameHidden,
    wallPull: WR.t ? wallPull : null,   // M47b: the west wall return and the vendor's cart never in front of a chatter
    namePrep: NAMEHIDE === '0' || NAMEHIDE === 'depth' ? null : (boxes) => { if (pieces && !prepared) { const bx = boxes(), tb = life?.trafficBoxes?.(); pieces.prep(tb?.length ? bx.concat(tb) : bx); } },   // (prepared: the cover map asked the same pieces about the same boxes this frame)
    hd: hdApi(),
    reflHere: (x, y) => y < 1080,   // M44: the chatters' wet-floor copies are the club's (the page draws none at the beach)
    panelRes,
    onCtl: (m) => {
      if (m.type === 'cmd' && m.cmd === 'wide') resetCamera();
      screen?.onCtl(m);
    } });
  // M44: the beach below the club (club/3d-beach.js: club/beach.js on the 3D page)
  if (BW.ready) {
    try {
      beach = makeBeach({ q, THREE, scene, people, renderer, crowd, C: crowd.clubApi, BW, setBeachPlate, setClubSun, posAt, hAt, SR, stage, canvas, evLayer, hd: hdApi(), occl, // R2: boards sort with the crowd
        labels, bubbles, pageCam: () => pageCam, mode: () => mode, project, basis, resetCamera,
        decals, endingEntries: () => mirror?.entries, endingSize: () => nativeSize || { x: W / PX, y: H / PX } });
    } catch (e) { console.warn('beach', e); }
  }
  // M45: the beach's page pieces (lifeguard, ball, frisbee, beach-life's sprites, the limbo set) in the room's depth
  if (q.get('mirror') !== '0') mirror = makeMirror({ THREE, scene: people, evLayer, stage, posAt, hAt: hAtAll, k: SR.k, stageUp: SR.up, seaY: BW.seaY, occl,
    stageRight: SR.right, viewDir: SR.d, // R3: keep the binoculars on the lookout's plane, just in front
    crowd: { cam: crowd.cam, zoom: zoomOf }, pageMode: () => mode === 'page',
    overlayEl: () => window.Beach?.overlayEl?.() || null, screenPoint: (x, y, nz, out) => window.Beach.screenPoint(x, y, nz, out) });
  if (STATICS) getJson('/club/art/statics-a/places.json').then((p) => { places = p; if (!places || q.get('details') === '0') return; details = makeDetails({ scene, sun: BW.sunK, beat: beatU, px: () => PX, occl }); furnish(details, places); details.build(); }).catch((e) => console.warn('details', e));
  if (statics) for (const [name, patched] of [['beach', true], ['fire', false]]) makeVehicles({ url: `/club/art/statics-a/${name}.glb`, scene, still: true, scale: 1, px: () => PX, sun: BW.sunK, beat: beatU, occl: patched ? occl : null })
    .then((o) => { o.g = o.get(name).group; o.g.visible = false; outside.push(o);
      if (LIT && BW.mat) shoreCaster(null, o.g.children[0].geometry, BW.mat.uniforms, true); }).catch((e) => console.warn('statics', e));
  setupDecals().catch((e) => console.warn('decals', e));
  // M47: the page's walk-behind pieces for the names (loads their pictures while the room already runs)
  // (M47c: and for the chatters themselves, 3d-occl.js)
  if ((NAMEHIDE !== '0' && NAMEHIDE !== 'depth') || occl) makePieces({ manifest, mover: (id) => life?.mover?.(id) ?? null, palmLean,
    musicTick: (t) => (life ? life.musicTick(t) : 0) }).then((p) => { pieces = p; return occl?.setPieces(p); }).catch((e) => console.warn('name pieces', e));
  crowd.start().then(setLabel).catch((e) => console.warn('crowd start', e));
  addons = makeAddons({ THREE, scene, people, renderer, SR, posAt, hAt, project, basis, occl, zoomOf, stage, labels, bubbles, evLayer, beat: beatU, ready, crowd: () => crowd, api: () => window.__club, SB,
    toPage: () => { if (mode !== 'page') { cam = pageCam; mode = 'page'; dirKey = ''; } wheelZoom = 1; }, reset: () => { dirKey = ''; resetCamera(); } });
  const settle = q.get('settle') !== '0'; let warmed = !settle;
  if (settle) window.SETTLED = false;   // (the loading screen waits for this, club/loading.js)
  else { setTimeout(() => fireworks?.warm(), 4000); setTimeout(() => { quickdraw?.warm(pageCam); crowd?.clubApi.dieFx.warm(renderer, pageCam); }, 2500); }   // V3; OPUS-Q1: their programs made before the first show
  SB.start();
  settleRoom();
  frame();
  setLabel();
  window.READY = true;
  // 29 Dec 2026 (owner: "a few stutters after the page freshly reloaded"): what gets ready after the room is up (the duel, the fireworks, the
  // street, the beach's Sunset) stopped the picture for its first seconds. The loading screen now stays over it until that is done and the
  // picture has run smoothly for 0.8 s, 12 s at most. ?settle=0 = as before.
  if (settle) {
    const t0 = performance.now(); let last = t0, calm = t0;
    const reveal = (why) => { if (window.SETTLED) return; window.SETTLED = true; window.settledAfter = [Math.round(performance.now() - t0), why]; };
    setTimeout(() => reveal('time limit'), 12_000);   // (also in a hidden tab, where no frames run)
    setTimeout(() => { try { quickdraw?.warm(pageCam); } catch (e) { console.warn('quickdraw warm', e); } crowd?.clubApi.dieFx.warm(renderer, pageCam); setTimeout(() => { fireworks?.warm(); warmed = true; }, 150); }, 150);
    const look = (t) => {
      if (window.SETTLED) return;
      const sunset = window.Beach?.ending;
      if (t - last > 60 || !warmed || (q.get('life') !== '0' && !life) || (beach && !sunset?.primed && !sunset?.active) || ready.waiting || ready.queued) calm = t;
      last = t;
      if (t - calm > 800) reveal('calm'); else requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }
  // the room's life (M41, club/3d-life.js): loads its art while the room already runs; `life=0` leaves it out
  const loungeFlame = MODEL === '/club/art/club3d-d/club.glb' ? DIR + 'lounge-flame.png' : null; // F3
  if (q.get('life') !== '0') makeLife({ vehicles: q.get('cars') === 'old' ? null : (o) => makeVehicles({ scene, px: () => PX, ...o }).then((v) => { v.warm(renderer, stageCam, haloTarget).catch((e) => console.warn('vehicles', e)); return v; }), scene, meshes, pageCam: stageCam, W, H, walkers: crowd.walkers, occl, loungeFlame,
    roadSun: spillScene ? BW.sunK : null }).then((l) => {
    life = l;
    if (l) {
      for (const m of figures) m.visible = false;
      Object.assign(l.hooks, { floatAt: crowd.floatAt, personH: crowd.personH, gust, breeze }); // L2
      l.setShowers(crowd.ctl.showers); l.settings(crowd.ctl);
    }
  }).catch((e) => console.warn('life', e));
  window.club3d = { THREE, scene, renderer, get pageCam() { return pageCam; }, get stageCam() { return stageCam; }, flyCam, get walkers() { return crowd.walkers; }, floorAt, hAt, posAt, HM,
    captureReflections, get mirrorEntries() { return mirror?.entries; }, get cam() { return cam; }, get life() { return life; }, get screen() { return screen; }, emoteStats, doors, crowd, mirrors, BW, get beach() { return beach; }, get pieces() { return pieces; }, WR, wallPull, get occl() { return occl; }, get occlNow() { return occlNow; }, OCU, OCCL_EPS, peopleScene, hdScene, HDU,   // (M47d: hdScene, HDU)
    ready, get addons() { return addons; }, get details() { return details; }, setPx, get px() { return PX; }, get hd() { return HD; }, get haloTarget() { return haloTarget; }, get haloQuad() { return haloQuad; },   // (M48a)
    fireworks, get quickdraw() { return quickdraw; } };   // (OPUS-Q1)
  // the page's test hooks (club/index.html clubDebug): the director and the shows, for tests
  window.clubDebug = { peek: crowd.peek, followSomeone: crowd.followSomeone, wide: crowd.wide, director: crowd.director, events: crowd.events, cam: crowd.cam,
    run: crowd.run, celebrate: crowd.celebrate, cheer: crowd.cheer, hangSpots: crowd.hangSpots, walkers: () => crowd.walkers };
  // for the capture tool's progress lines (and the panel's "Now" list)
  window.stats = () => ({ ...crowd.stats(), chatters: crowd.walkers.size, emotes: { ...emoteStats(), framesDrawn: emoteUpdates }, lifeSprites: life?.count() ?? null,
    draws: renderer.info.render.calls, fps, drinks: [...crowd.walkers.values()].filter((w) => w.drink?.visible).length,
    tileDancers: [...tileBoostU.value].filter((v) => v > 0).length, doorsOpen: doors.filter((d) => d.open > 0.5).length, rain: +(life?.weather.rain ?? 0).toFixed(2),
    mascots: life ? Object.entries(life.states()).filter(([k]) => ['cat', 'sheep', 'bouncer', 'vendor'].includes(k)).map(([k, v]) => `${k}:${v}`).join(' ') : '',
    look: window.ClubLook?.current?.() ?? '', mirrored: mirror?.count() ?? null, heightMap: HM.data ? `${HM.filled} px` : 'ray casts', mode,
    res: resText() });   // (owner, 13 Dec 2026: the panel shows each open page's render resolution)
  crowd.startState(window.stats);
  // a new deploy reloads open pages by itself (checked every 30 s), as the club page; with a private add-on
  // open it waits until that is over (ver stays the old one, so the next check asks again)
  let ver = null;
  setInterval(async () => {
    try { const v = (await (await fetch('/version', { cache: 'no-store' })).json()).version; if (ver && v !== ver) { if (addons?.busy) return; location.reload(); } ver = v; } catch { /* server restarting */ }
  }, 30_000);
})();
// the club label (the page's #label): the club's name, live chat, which model
function setLabel() {
  if (!label.isConnected) return;
  label.textContent = `Anything Else? club · ${crowd?.clubName || 'prototype'}  `;
  // M48c (owner, 11 Dec 2026: "the resolution always shows up on the bottom left"): the render size, kept current by setPx
  const sm = document.createElement('small'); sm.textContent = `live DGG + Kick chat · 3D ${MODEL.split('/').filter(Boolean).slice(-2, -1)[0] || 'model'} · ${resText()}`;
  label.append(sm);
  // (owner, 13 Dec 2026: "make it so this fades the same as the control panel") like the Alt+C hint (club/panel-key.js):
  // it shows for 10 s, then fades out (.35 s, 8 px down). It shows again for 10 s when it changes (chat up, Shift+P).
  label.classList.remove('gone');
  clearTimeout(setLabel.t); setLabel.t = setTimeout(() => label.classList.add('gone'), 10000);
}
