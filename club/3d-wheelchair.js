import * as T from 'three';
import { build, rig } from '/club/art/wheelchair-a/model.js';

const tau = 2 * Math.PI;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (x,k) => Math.max(-k, Math.min(k,x));
const turn = new T.Matrix4(), root = new T.Matrix4(), joint = new T.Matrix4(), hub = new T.Matrix4();
const axis = new T.Matrix4().makeRotationX(Math.PI / 2); // Sunset is Z-up
const size = new T.Vector3(), color = new T.Color();
let parts, lettering;
const withFlag = new URLSearchParams(location.search).get('yeeflag') !== '0';

// Flat facets keep the highlights broad enough for the native pixel grid.
function geometry(faces,flag) {
  const pos = [], rgb = [], uv = [];
  for (const [tint,a,...rest] of faces) {
    color.setHex(tint);
    for (let i=1;i<rest.length;i++) {
      for (const p of [a,rest[i-1],rest[i]]) {
        pos.push(p[0],p[1],p[2]);
        rgb.push(color.r,color.g,color.b);
        if (flag) uv.push(p[3] ?? -1,p[4] ?? -1);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  if (flag) geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  return geo;
}

// One extra batch per pass. The staff and cloth use the frame's matrices,
// cover lines and fade. A negative U marks the solid hardware.
function flagMaterial(sunset,mirror,occl) {
  if (!lettering) {
    lettering=new T.TextureLoader().load('/club/art/wheelchair-a/flag.png');
    lettering.colorSpace=T.SRGBColorSpace;
    lettering.magFilter=lettering.minFilter=T.NearestFilter;
    lettering.generateMipmaps=false;
  }
  const mat=new T.ShaderMaterial({
    uniforms:{ lettering:{value:lettering} },
    vertexColors:true, side:T.DoubleSide, transparent:true, toneMapped:false,
    depthWrite:!mirror || sunset,
    vertexShader:`
      attribute float floorY, opacityA;
      attribute vec3 flutter;
      varying vec2 st;
      varying vec4 paint;
      void main() {
        st=uv;
        vec3 p=position;
        vec3 tint=color;
        if (uv.x>=0.) {
          float phase=flutter.x-6.8*uv.x+.35*uv.y;
          float wave=sin(phase);
          p+=uv.x*(1.+.55*flutter.y)*vec3(3.2*wave,1.9*sin(phase+.9),-.6*wave);
          tint=vec3(1.+.18*cos(phase));
        } else {
          vec3 n=normalize(mat3(modelViewMatrix*instanceMatrix)*normal);
          tint*=.55+.65*abs(dot(n,normalize(vec3(.32,.85,.41))));
        }
        // Telescope into the clamp while passing under a door lintel.
        if (p.y>68.) {
          p.y=68.+(p.y-68.)*flutter.z;
          if (uv.x>=0.) p.xz=mix(vec2(-19.,-35.),p.xz,flutter.z);
        }
        vec4 world=instanceMatrix*vec4(p,1.);
        float alpha=opacityA;
        ${mirror ? (sunset ? `
          world.z=2.*floorY-world.z;
          alpha*=1.-.006*p.y;` : `
          world.z+=(world.y-floorY)*1.72;
          world.y=floorY+.011;
          alpha*=.16*(1.-p.y/215.);`) : ''}
        paint=vec4(tint,alpha);
        vec4 view=modelViewMatrix*world;
        gl_Position=projectionMatrix*view;
        ${mirror ? 'if (floorY < -100.) gl_Position=vec4(3.,3.,3.,1.);' : `
          // A flat emote has no back. Keep the staff behind its cutout
          // even when the grip turns toward the camera. Preserve screen XY.
          vec4 seat=modelViewMatrix*instanceMatrix*vec4(0.,30.,0.,1.);
          vec4 depth=projectionMatrix*seat;
          gl_Position.z=max(gl_Position.z,depth.z/depth.w*gl_Position.w);`}
      }`,
    fragmentShader:`
      uniform sampler2D lettering;
      varying vec2 st;
      varying vec4 paint;
      void main() {
        gl_FragColor=paint;
        if (st.x>=0.) {
          float u=${mirror?'!':''}gl_FrontFacing ? st.x : 1.-st.x;
          gl_FragColor.rgb*=texture2D(lettering,vec2(u,st.y)).rgb;
        }
        ${sunset?'gl_FragColor=sRGBTransferOETF(gl_FragColor);':'#include <colorspace_fragment>'}
      }`
  });
  mat.forceSinglePass=true;
  if (mirror && occl) occl.patch(mat).value=0; else occl?.patch(mat,{attr:true});   // V3: see the frame's mirror
  mat.userData.qdLit=true;
  return mat;
}

function motion(x,z,yaw) {
  return { x,z,yaw, left:0,right:0, steerL:yaw,steerR:yaw, frontL:0,frontR:0, spin:null,
    phase:(x+z)%tau, rush:0 };
}

// Integrate displacement in the horizontal plane. The two sides have
// different arc lengths, even on a turn in place. A caster follows its
// kingpin's velocity with a lag proportional to the fork's actual trail.
function advance(m,x,z,unit,dt,spin,parkYaw) {
  const dx=(x-m.x)/unit, dz=(z-m.z)/unit, d=Math.hypot(dx,dz);
  m.x=x; m.z=z;
  if (withFlag) {
    const speed=d>85 ? 0 : Math.min(1,d/Math.max(.001,dt*80));
    m.rush+=(speed-m.rush)*(1-Math.exp(-6*dt));
    m.phase=(m.phase+dt*(3+2*m.rush))%tau;
  }
  if (d>85) { m.spin=spin; return; } // restart / scene cut
  // Don't catch up on a partial spin when entering or leaving a dance.
  let da=spin==null || m.spin==null ? 0 : wrap(spin-m.spin);
  m.spin=spin;
  if (d>.0001) {
    da=clamp(wrap(Math.atan2(dx,dz)-m.yaw),dt*10);
  } else {
    // At a marked stop, pivot on the rear wheels and ease into the final heading.
    if (parkYaw!=null) da=clamp(wrap(parkYaw-m.yaw)*(1-Math.exp(-5*dt)),dt*2.7);
    if (Math.abs(da)<.00001) return;
  }
  const mid=m.yaw+da*.5;
  m.yaw=wrap(m.yaw+da);
  const travel=dx*Math.sin(mid)+dz*Math.cos(mid)<0 ? -d : d;
  m.left=(m.left+(travel+da*rig.track)/rig.rear)%tau;
  m.right=(m.right+(travel-da*rig.track)/rig.rear)%tau;
  for (let sign=-1;sign<=1;sign+=2) {
    const forward=travel-sign*19*da, side=(rig.kingpin-rig.axle)*da;
    const heading=mid+Math.atan2(side,forward), dist=Math.hypot(forward,side);
    const last=sign<0?m.steerL:m.steerR;
    const steer=wrap(last+wrap(heading-last)*(1-Math.exp(-dist/rig.trail)));
    const roll=dist*Math.cos(heading-steer)/rig.front;
    if (sign<0) { m.steerL=steer; m.frontL=(m.frontL+roll)%tau; }
    else { m.steerR=steer; m.frontR=(m.frontR+roll)%tau; }
  }
}

export function wheelchairPool(scene,occl,reflections=null,stageK=0,sinElev=1,doors=[]) {
  const sunset=!!reflections;
  // Share the static attributes between the page and Sunset. Only matrices,
  // depth lines and fades belong to a particular pass.
  parts ??= Object.entries(build(withFlag)).map(([name,faces])=>[name,geometry(faces,name==='flag')]);
  const material = new T.ShaderMaterial({
    vertexColors:true, side:T.DoubleSide, transparent:true, toneMapped:false,
    vertexShader:`
      attribute float opacityA;
      varying vec4 paint;
      void main() {
        vec3 n=normalize(mat3(modelViewMatrix*instanceMatrix)*normal);
        float key=abs(dot(n,normalize(vec3(.32,.85,.41))));
        float gleam=smoothstep(.82,.99,key);
        vec3 lit=color*(.56+.58*key) + (.025+.65*color.b)*gleam*vec3(.69,.94,1.);
        lit+=pow(abs(n.x),8.)*vec3(.16,.015,.11);
        paint=vec4(lit,opacityA);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec4 paint;
      void main() {
        gl_FragColor=paint;
        ${sunset?'gl_FragColor=sRGBTransferOETF(paint);':'#include <colorspace_fragment>'}
      }`
  });
  material.forceSinglePass=true;
  occl?.patch(material,{attr:true});
  material.userData.qdLit=true;   // V3: Quickdraw dims and lights the chairs with the people
  const batches = {};
  // A second pass shares the wheel matrices. Fold the silhouette onto
  // the floor along the page camera's view, fading away from contact.
  let mirror;
  if (sunset) {
    // The ending samples its own Z-up reflection target on wet sand.
    mirror=new T.ShaderMaterial({
      vertexColors:true, side:T.DoubleSide, transparent:true, toneMapped:false,
      vertexShader:`
        attribute float floorY, opacityA;
        varying vec4 paint;
        void main() {
          vec4 p=instanceMatrix*vec4(position,1.);
          float h=(p.z-floorY)/length(instanceMatrix[1].xyz);
          p.z=2.*floorY-p.z;
          paint=vec4(color,opacityA*(1.-.006*h));
          gl_Position=projectionMatrix*modelViewMatrix*p;
          if (floorY < -100.) gl_Position=vec4(3.,3.,3.,1.);
        }`,
      fragmentShader:material.fragmentShader
    });
    mirror.forceSinglePass=true;
  } else {
    mirror=new T.ShaderMaterial({
      vertexColors:true, side:T.DoubleSide, transparent:true, depthWrite:false, toneMapped:false,
      vertexShader:`
        attribute float floorY;
        varying vec4 paint;
        void main() {
          vec4 p=instanceMatrix*vec4(position,1.);
          float h=p.y-floorY;
          float unit=length(instanceMatrix[1].xyz);
          p.z+=h*1.72;
          p.y=floorY+.011;
          paint=vec4(color,.32*max(0.,1.-h/(unit*64.)));
          gl_Position=projectionMatrix*modelViewMatrix*p;
          if (floorY < -100.) gl_Position=vec4(3.,3.,3.,1.);
        }`,
      fragmentShader:material.fragmentShader
    });
    mirror.forceSinglePass=true;
    // V3: line 0, as the guests' floor copies: every drawn piece (table, stools, rail) covers the reflection
    if (occl) occl.patch(mirror).value=0;
  }
  mirror.userData.qdLit=true;
  const capacity=288; // 250 guests plus staff, performers and departures
  for (const [name,base] of parts) {
    const flag=name==='flag';
    const n=capacity*(name==='frame'||flag?1:2);
    const geo=new T.BufferGeometry();
    for (const [key,attr] of Object.entries(base.attributes)) geo.setAttribute(key,attr);
    for (const attr of ['occlWzA','opacityA','floorY']) geo.setAttribute(attr,flag
      ? batches.frame.geometry.attributes[attr] : new T.InstancedBufferAttribute(new Float32Array(n),1));
    if (flag) geo.setAttribute('flutter',new T.InstancedBufferAttribute(new Float32Array(n*3),3));
    const mesh=new T.InstancedMesh(geo,flag?flagMaterial(sunset,false,occl):material,n);
    if (flag) mesh.instanceMatrix=batches.frame.instanceMatrix;
    mesh.name='Wheelchair '+name;
    mesh.frustumCulled=false;
    mesh.count=0; mesh.visible=false;
    if (!sunset) mesh.layers.set(2);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    {
      const copy=new T.InstancedMesh(geo,flag?flagMaterial(sunset,true,occl):mirror,n);
      copy.name='Wheelchair reflection '+name;
      copy.frustumCulled=false; copy.visible=false; copy.renderOrder=-2;
      copy.instanceMatrix=mesh.instanceMatrix;
      if (!sunset) copy.layers.set(2);
      mesh.reflection=copy;
      (reflections || scene).add(copy);
    }
    batches[name]=mesh;
  }
  const {frame,wheel,fork,caster,flag}=batches, list=Object.values(batches);
  let line=0, opacity=1, floorY=0, reflect=false;
  function put(mesh,matrix) {
    const i=mesh.count++;
    mesh.setMatrixAt(i,matrix);
    mesh.geometry.attributes.occlWzA.setX(i,line);
    mesh.geometry.attributes.opacityA.setX(i,opacity);
    mesh.geometry.attributes.floorY.setX(i,floorY);
  }
  function draw(owner,p,unit,dt,spin=null,fade=1,wet=false,parkYaw=null) {
    if (frame.count>=capacity) return;
    // The map's floor height eases across thin rails. Its depth must not
    // spin the wheels of a parked chair while that easing settles.
    const x=sunset?p.x:owner.x*stageK, z=sunset?-p.y:owner.y*stageK/sinElev;
    const m=sunset ? (owner.sunChair ??= motion(x,z,parkYaw ?? owner.chair?.yaw ?? -.96))
      : (owner.chair ??= motion(x,z,owner.flip?-.96:.96));
    floorY=wet?(sunset?p.z:p.y):-1000;
    reflect ||= wet;
    advance(m,x,z,unit,dt,spin,parkYaw);
    line=owner.wz8 ?? 1e9; opacity=fade;
    root.makeRotationY(m.yaw).scale(size.setScalar(unit));
    if (sunset) root.premultiply(axis);
    root.setPosition(p);
    if (flag) {
      let extension=1;
      for (let i=0;i<doors.length;i++) {
        const cross=doors[i].cross;
        const d=Math.hypot(owner.x-cross[0],owner.y-cross[1]);
        extension=Math.min(extension,.18+.82*T.MathUtils.smoothstep(d,8,42));
      }
      flag.geometry.attributes.flutter.setXYZ(frame.count,m.phase,m.rush,extension);
    }
    put(frame,root);
    for (let sign=-1;sign<=1;sign+=2) {
      joint.makeTranslation(sign*rig.track,rig.rear,rig.axle);
      joint.multiply(turn.makeRotationX(sign<0?m.left:m.right));
      if (sign<0) joint.multiply(turn.makeRotationY(Math.PI));
      put(wheel,joint.premultiply(root));
      joint.makeRotationY((sign<0?m.steerL:m.steerR)-m.yaw).setPosition(sign*19,0,rig.kingpin).premultiply(root);
      put(fork,joint);
      hub.makeRotationX(sign<0?m.frontL:m.frontR).setPosition(0,rig.front,-rig.trail);
      put(caster,hub.premultiply(joint));
    }
  }
  function begin() { reflect=false; for (let i=0;i<list.length;i++) list[i].count=0; }
  function end() {
    if (flag) {
      flag.count=frame.count;
      if (flag.count) flag.geometry.attributes.flutter.needsUpdate=true;
    }
    for (let i=0;i<list.length;i++) {
      const mesh=list[i];
      mesh.visible=mesh.count>0;
      mesh.reflection.visible=reflect;
      mesh.reflection.count=mesh.count;
      if (mesh===flag) continue; // remaining attributes shared with frame
      if (reflect) mesh.geometry.attributes.floorY.needsUpdate=true;
      if (!mesh.visible) continue;
      mesh.instanceMatrix.needsUpdate=true;
      mesh.geometry.attributes.occlWzA.needsUpdate=true;
      mesh.geometry.attributes.opacityA.needsUpdate=true;
    }
  }
  return {begin,draw,end,withFlag};
}

export const seatHeight=rig.seat;
// The animated YEEHAW face stays at column 74 of its 100-column sheet.
// Keep its full transparent margin for the action to the left.
// PARDNER stands left of its sheet's middle (columns 14-51). V3: both use their offset standing too.
export const seatOffset = (name,width) => name==='YEEHAW' ? -.24*width : name==='PARDNER' ? .17*width : 0;
// Keep short cutouts and rear views clear of the seat back and arm pads.
export const seatPull = (h,unit,away=false) => away || h < 48*unit ? 54*unit : 0;
