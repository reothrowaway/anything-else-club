// LT3B. One native texel per pair of stage pixels, in the same coordinates as the plate.
// R = projected shadow, G = surface, B = baked shade to remove (or the sunward edge of a prop),
// A = local lamp falloff. The last 48 rows give the crest height at each x in each surf frame.
import * as T from 'three';
import { LIT, shoreUniforms } from './3d-light.js';

const W = 960, H = 804, FRAMES = 48;
const field = LIT ? new Uint8Array(W * (H + FRAMES) * 4) : null;

// Rasterize the union, never accumulate darkness where two triangles overlap. The page camera
// looks straight down -Z in plan. Flatten at the foot before projecting, so the trunk meets its
// own shadow. Both the original beach and statics-a supply world-space triangle lists.
function cast(p, ux, uy, o0, offsetX = 0, offsetY = 0) {
  const scale = ux.x * .5, depth = uy.z * .5;
  const left = offsetX - o0.x * scale, top = offsetY - (o0.y * uy.y + o0.z * uy.z + 1080) * .5;
  for (let i = 0; i < p.length; i += 9) {
    // All the closed objects on the dunes share the park direction. No split within a prop.
    const park = top + p[i + 2] * depth < 350;
    const dx = park ? 23 : -32, dy = park ? -15 : -4;
    // The redesigned solids share one triangle list. Isolate the lookout by its
    // world footprint so the thin court mesh crossing its shade keeps its contrast.
    const tower = p[i] > -1 && p[i] < 6 && p[i+2] > 87 && p[i+2] < 96;
    let x0 = left + p[i] * scale + dx * p[i+1], y0 = top + p[i+2] * depth + dy * p[i+1];
    let x1 = left + p[i+3] * scale + dx * p[i+4], y1 = top + p[i+5] * depth + dy * p[i+4];
    let x2 = left + p[i+6] * scale + dx * p[i+7], y2 = top + p[i+8] * depth + dy * p[i+7];
    if (y0 > y1) { let t = y0; y0 = y1; y1 = t; t = x0; x0 = x1; x1 = t; }
    if (y1 > y2) { let t = y1; y1 = y2; y2 = t; t = x1; x1 = x2; x2 = t; }
    if (y0 > y1) { let t = y0; y0 = y1; y1 = t; t = x0; x0 = x1; x1 = t; }
    const end = Math.min(H, Math.ceil(y2 - .5));
    for (let y = Math.max(0, Math.ceil(y0 - .5)); y < end; y++) {
      const cy = y + .5;
      const a = x0 + (x2-x0) * ((cy-y0)/(y2-y0));
      const b = cy < y1 ? x0 + (x1-x0) * ((cy-y0)/(y1-y0)) : x1 + (x2-x1) * ((cy-y1)/(y2-y1));
      const hi = Math.min(W, Math.ceil(Math.max(a,b)-.5));
      for (let x = Math.max(0, Math.ceil(Math.min(a,b)-.5)); x < hi; x++) {
        const k = (y*W+x)*4;
        field[k] = tower ? Math.max(field[k], 208) : 255;
      }
    }
  }
}

// The last two umbrellas were added as plate pieces after the GLB was made.
// Instance the first umbrella's triangles at the two extra pole anchors in that pack.
const parasol = [];
export function shoreCaster(name, geometry, proj, statics) {
  if (!LIT) return;
  if (name && !/^(Palm|Lummus .*frond|M17k|Park seat|Coastal|Dune \||Net |Parasol|Disc lane)/.test(name) &&
      (statics || !/^(Beach Walk .*?(lamp|lantern|opal)|Court|Tower|Pier|Deck|Roof|Stair|Seat|Hearth|Tiki)/.test(name))) return;
  if (/Short lawn shadow/.test(name)) return;
  const points = geometry.attributes.position.array;
  if (/^Parasol/.test(name) && points[0] < -15) parasol.push({ points, proj });
  cast(points, proj.ux.value, proj.uy.value, proj.o0.value);
  if (shoreUniforms.shoreField.value) shoreUniforms.shoreField.value.needsUpdate = true;
}

// Compress the projected cloth about the pole's shadow ray (-32, -4).
// Sample the original silhouette with a widening penumbra, leaving the foot intact.
function softenCanopy(a, source) {
  const pole = Math.round((a.x + a.w/2)/2), foot = (a.base_y-1080)/2;
  for (let x = Math.max(0, pole-96); x < pole-14; x++) {
    const reach = pole-x, ray = foot-reach/8;
    const cloth = Math.min(1, (reach-14)/22);
    const far = Math.min(1, Math.max(0, (reach-32)/54));
    const radius = Math.round(cloth + 3*far);
    const weight = (1 - .27*cloth - .34*far) / (2*radius+1)**2;
    for (let y = Math.floor(ray)-15; y <= ray+15; y++) {
      const sample = Math.round(y + (y+.5-ray)*.82*cloth);
      let sum = 0;
      for (let j = sample-radius; j <= sample+radius; j++) {
        if (Math.abs(j+.5-ray) > 16) continue;
        for (let i = x-radius; i <= x+radius; i++) sum += source[j*W+i];
      }
      field[(y*W+x)*4] = Math.round(sum*weight);
    }
  }
}

function pool(x, y, rx, ry) {
  x *= .5; y = (y-1080)*.5;
  for (let j = Math.max(0, Math.floor(y-ry)); j < Math.min(y+ry,H); j++) {
    for (let i = Math.max(0, Math.floor(x-rx)); i < Math.min(x+rx,W); i++) {
      const f = Math.max(0, 1 - ((i-x)/rx)**2 - ((j-y)/ry)**2);
      const k = (j*W+i)*4+3;
      field[k] = Math.max(field[k], Math.round(255*f*f));
    }
  }
}

function surfRows(assets, g, base) {
  // The top edge of the purple backwash is irregular and interrupted by torches.
  // Search from the dry side, require a sustained change, then smooth across a post.
  const wet = new Uint8Array(W);
  for (let x = 0; x < W; x++) {
    const estimate = Math.round(680-.094*x);
    wet[x] = estimate-560;
    let run = 0;
    for (let y = estimate-16; y <= estimate+27; y++) {
      const i = (y*W+x)*4;
      run = base[i+1] < 91 && base[i+2] >= 82 ? run+1 : 0;
      if (run === 5) { wet[x] = y-4-560; break; }
    }
  }
  for (let x = 0; x < W; x++) {
    let sum = 0;
    for (let j = -15; j <= 15; j++) sum += wet[Math.min(W-1,Math.max(0,x+j))];
    const edge = Math.round(sum/31);
    for (let f = 0; f < FRAMES; f++) field[((H+f)*W+x)*4+1] = edge;
  }
  // Read the moving lip before the torch and neon reflections have been added to it.
  for (const a of assets) if (a.kind === 'loop' && a.group === 'surf.foam') {
    const w = a.im.width, h = a.im.height, fw = w/a.cols, fh = h/a.rows;
    g.canvas.width = w; g.canvas.height = h; g.drawImage(a.im,0,0);
    const pixels = g.getImageData(0,0,w,h).data;
    for (let f = 0; f < FRAMES; f++) {
      const start = ((f%a.cols)*fw + Math.floor(f/a.cols)*fh*w)*4;
      for (let x = 0; x < fw; x++) {
        const col = a.x/2+x, k = ((H+f)*W+col)*4;
        let y = 0;
        for (; y < fh; y++) {
          const i = start + (x+y*w)*4;
          if (pixels[i+3] > 100 && pixels[i] > 189 && pixels[i+1] > 135) break;
        }
        if (y < fh) field[k] = (a.y-2200)/2+y;
      }
    }
  }
  for (let k = H*W*4; k < field.length; k += 4) {
    if (!field[k]) {
      const x = k/4%W;
      let d = 1;
      while (d < 12 && !(x>=d && field[k-4*d]) && !(x+d<W && field[k+4*d])) d++;
      field[k] = d === 12 ? Math.round(154-.096*x) : (x>=d && field[k-4*d]) || field[k+4*d];
    }
  }
  // Bridge occasional one-column holes where a foam highlight changes palette.
  for (let f = 0; f < FRAMES; f++) {
    for (let x = 1; x < W-1; x++) {
      const k = ((H+f)*W+x)*4;
      const mid = (field[k-4]+field[k+4])*.5;
      if (Math.abs(field[k]-mid) > 3) field[k] = Math.round(mid);
    }
  }
}

// Worked out in slices of some 20 ms: the club is on screen already (25 Dec 2026).
const pause = () => new Promise((r) => setTimeout(r));
export async function bakeShore(assets) {
  const g = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  g.canvas.width = W; g.canvas.height = H; g.imageSmoothingEnabled = false;
  for (const a of assets) if (a.kind === 'base' && a.state === 'sunset' && a.y >= 1080)
    g.drawImage(a.im, a.x/2, (a.y-1080)/2, a.w/2, a.h/2);
  const base = g.getImageData(0,0,W,H).data;
  g.clearRect(0,0,W,H);
  for (const a of assets) if (a.kind === 'depth' && a.state === 'sunset')
    g.drawImage(a.im,0,0,a.im.width/a.cols,a.im.height/a.rows,a.x/2,(a.y-1080)/2,a.w/2,a.h/2);
  const props = g.getImageData(0,0,W,H).data;
  await pause();
  surfRows(assets,g,base);
  for (let y = 0; y < H; y++) { if (y % 200 === 0) await pause(); for (let x = 0; x < W; x++) {
    const i = (y*W+x)*4, r = base[i], green = base[i+1], b = base[i+2];
    let surface = 0, lift = 0;
    if (props[i+3] > 110) {
      surface = 4;
      if (y < 360) {
        if (x >= 406 && x < 501 && y >= 95 && y < 177) surface = 5; // dedication
        else if (x >= 3 && props[i-9] < 110) lift = 255;
        else if (x > 5 && props[i-21] < 110) lift = 130;
      } else if (y >= 492 && y < 622 && (x < 390 || x > 680)) {
        surface = 6;
        if (props[i+W*8+3] < 110) lift = 255;
      }
    } else if (y < 360 && y+.222*x < 150) surface = 1;
    else if (y < 320 && green >= r-4 && green > b && r > 68 && r < 130) {
      surface = 2;
      // The high bit identifies the lawn stripe. Low bits retain its original red for the fade.
      lift = Math.min(127,r) + (r >= 112 ? 128 : 0);
    } else if (y < 360 && (b > green-6 || r > 230)) {
      surface = 3;
      if (r < 196 && b > green+12 && r > 120) lift = Math.min(255,(197-r)*5);
    } else if (y >= 360 && y+.094*x < 719) {
      const wet = y - field[(H*W+x)*4+1] - 560;
      if (wet < 2 && r >= 111 && r < 181 && green >= 59 && green <= 113 && b >= 82 && b < 119 &&
          (green > 79 || r < 139) && b > green-12) lift = r;
      if (wet >= -4 && wet < 32 && r < 139 && green < 75 && b >= 76) { surface = 7; lift = r; }
    }
    field[i+1] = surface; field[i+2] = lift;
  } }
  await pause();
  // Recover the lawn stripe across the soft edge of the old shadow by sampling
  // along the mower's direction. Spread the amber road reflections along each row.
  for (let y = 0; y < 320; y++) for (let x = 0; x < W; x++) {
    const i = (y*W+x)*4;
    if (field[i+1] === 2 && base[i] < 114) {
      for (let d = 8; d <= 24; d += 8) {
        const offset = (d + W*Math.round(.49*d))*4;
        if ((x+d < W && field[i+offset+1] === 2 && base[i+offset] >= 115) ||
            (x >= d && field[i-offset+1] === 2 && base[i-offset] >= 115)) {
          field[i+2] |= 128;
          break;
        }
      }
    } else if (field[i+1] === 1) {
      // Protect the crossing and the curb from the high-gain lamp reflection.
      const crossing = 32 - Math.abs(x - .97*y - 214);
      const curb = y + .222*x - 146;
      field[i+2] = 255 * Math.min(1, Math.max(0, crossing/6, curb/2));
      let glow = 0;
      for (let j = Math.max(0,x-18); j <= Math.min(W-1,x+18); j+=2) {
        const k = (y*W+j)*4;
        if (base[k+1] < base[k] && base[k+2] < base[k]) glow += Math.max(0,base[k]-146)*(19-Math.abs(j-x));
      }
      field[i+3] = Math.min(255,glow/54);
    }
  }
  await pause();
  // Expand across the dithered perimeter by two texels, then recover the underlying
  // sand from the nearest unshaded samples in the same row. G above 7 stores the
  // replacement red and B the original red, leaving room for the animated lights.
  const replace = new Uint8Array(W*H);
  for (let n = 360*W; n < 710*W; n++) if (!field[n*4+1] && field[n*4+2]) {
    const x = n%W;
    for (let j = -2; j <= 2; j++) replace.fill(1,n+j*W-Math.min(2,x),n+j*W+Math.min(3,W-x));
  }
  for (let y = 360; y < 710; y++) {
    for (let x = 0; x < W; x++) {
      const n = y*W+x, i = n*4;
      if (!replace[n] || field[i+1] || base[i] < 102 || base[i] > 219 || base[i+1] > 150 || base[i+2] < 80) continue;
      let end = n+1;
      while (end < (y+1)*W && replace[end]) end++;
      const l = x ? base[(n-1)*4] : 0, r = end%W ? base[end*4] : 0;
      const a = l >= 182 && l <= 212 ? l : 193, b = r >= 182 && r <= 212 ? r : 193;
      for (let j = n; j < end; j++) {
        const k = j*4;
        if (field[k+1] || base[k] < 102 || base[k] > 219 || base[k+1] > 150 || base[k+2] < 80) continue;
        field[k+1] = Math.round(a+(b-a)*((j-n+1)/(end-n+1)));
        field[k+2] = base[k];
      }
      x = end-y*W-1;
    }
  }
  for (const a of assets) {
    if (a.state !== 'sunset' || a.kind !== 'depth') continue;
    if (/^umbrella-\d+$/.test(a.group)) pool(a.x+a.w/2,a.base_y,62,28);
    if (/^torch-/.test(a.group)) pool(a.x+a.w/2,a.base_y,35,16);
    if (/^park-lamp/.test(a.group)) pool(a.x+a.w/2,a.base_y,48,21);
  }
  const first = assets.find(a => a.id === 'depth.sunset.umbrella-1');
  if (first) for (const pole of assets) if (/^depth\.sunset\.umbrella-[45]-pole$/.test(pole.id)) {
    const dx = (pole.x+pole.w/2 - first.x-first.w/2)/2, dy = (pole.base_y-first.base_y)/2;
    for (const { points, proj } of parasol) cast(points,proj.ux.value,proj.uy.value,proj.o0.value,dx,dy);
  }
  parasol.length = 0;
  pool(1053,2240,112,49);
  // One native-pixel penumbra. Suppress isolated leaf tips on the dunes.
  await pause();
  const shade = new Uint8Array(W*H);
  for (let i = 0; i < shade.length; i++) shade[i] = field[i*4] ? 1 : 0;
  for (let i = W+1; i < shade.length-W-1; i++) {
    const sides = (i%W ? shade[i-1] : 0)+((i+1)%W ? shade[i+1] : 0)+shade[i-W]+shade[i+W];
    field[i*4] = Math.min(field[i*4] || 255, shade[i]*(sides ? 134 : 48) + sides*31);
  }
  for (let i = 0; i < shade.length; i++) shade[i] = field[i*4];
  for (const a of assets) if (a.kind === 'depth' && a.state === 'sunset' && /^umbrella-\d+$/.test(a.group))
    softenCanopy(a, shade);
  const tex = new T.DataTexture(field,W,H+FRAMES);
  tex.magFilter = tex.minFilter = T.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  shoreUniforms.shoreField.value = tex;
}
