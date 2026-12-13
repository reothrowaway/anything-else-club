import * as T from 'three';
import { build, rig } from '/club/art/wheelchair-a/model.js';

const tau = 2 * Math.PI;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (x,k) => Math.max(-k, Math.min(k,x));
const turn = new T.Matrix4(), root = new T.Matrix4(), joint = new T.Matrix4(), hub = new T.Matrix4();
const axis = new T.Matrix4().makeRotationX(Math.PI / 2); // Sunset is Z-up
const size = new T.Vector3(), color = new T.Color();
let parts;

// Flat facets keep the highlights broad enough for the native pixel grid.
function geometry(faces) {
  const pos = [], rgb = [];
  for (const [tint,a,...rest] of faces) {
    color.setHex(tint);
    for (let i=1;i<rest.length;i++) {
      pos.push(...a, ...rest[i-1], ...rest[i]);
      for (let j=0;j<3;j++) rgb.push(color.r,color.g,color.b);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  return geo;
}

function motion(x,z,yaw) {
  return { x,z,yaw, left:0,right:0, steerL:yaw,steerR:yaw, frontL:0,frontR:0, spin:null };
}

// Integrate displacement in the horizontal plane. The two sides have
// different arc lengths, even on a turn in place. A caster follows its
// kingpin's velocity with a lag proportional to the fork's actual trail.
function advance(m,x,z,unit,dt,spin,parkYaw) {
  const dx=(x-m.x)/unit, dz=(z-m.z)/unit, d=Math.hypot(dx,dz);
  m.x=x; m.z=z;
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

export function wheelchairPool(scene,occl,reflections=null,stageK=0,sinElev=1) {
  const sunset=!!reflections;
  // Share the static attributes between the page and Sunset. Only matrices,
  // depth lines and fades belong to a particular pass.
  parts ??= Object.entries(build()).map(([name,faces])=>[name,geometry(faces)]);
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
    occl?.patch(mirror,{attr:true});
  }
  const capacity=288; // 250 guests plus staff, performers and departures
  for (const [name,base] of parts) {
    const n=capacity*(name==='frame'?1:2);
    const geo=new T.BufferGeometry();
    for (const attr of ['position','normal','color']) geo.setAttribute(attr,base.attributes[attr]);
    for (const attr of ['occlWzA','opacityA']) geo.setAttribute(attr,new T.InstancedBufferAttribute(new Float32Array(n),1));
    const mesh=new T.InstancedMesh(geo,material,n);
    mesh.name='Wheelchair '+name;
    mesh.frustumCulled=false;
    mesh.count=0; mesh.visible=false;
    if (!sunset) mesh.layers.set(2);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    {
      geo.setAttribute('floorY',new T.InstancedBufferAttribute(new Float32Array(n),1));
      const copy=new T.InstancedMesh(geo,mirror,n);
      copy.name='Wheelchair reflection '+name;
      copy.frustumCulled=false; copy.visible=false; copy.renderOrder=-2;
      copy.instanceMatrix=mesh.instanceMatrix;
      if (!sunset) copy.layers.set(2);
      mesh.reflection=copy;
      (reflections || scene).add(copy);
    }
    batches[name]=mesh;
  }
  const {frame,wheel,fork,caster}=batches, list=Object.values(batches);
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
    for (let i=0;i<list.length;i++) {
      const mesh=list[i];
      mesh.visible=mesh.count>0;
      mesh.reflection.visible=reflect;
      mesh.reflection.count=mesh.count;
      if (reflect) mesh.geometry.attributes.floorY.needsUpdate=true;
      if (!mesh.visible) continue;
      mesh.instanceMatrix.needsUpdate=true;
      mesh.geometry.attributes.occlWzA.needsUpdate=true;
      mesh.geometry.attributes.opacityA.needsUpdate=true;
    }
  }
  return {begin,draw,end};
}

export const seatHeight=rig.seat;
// The animated YEEHAW face stays at column 74 of its 100-column sheet.
// Keep its full transparent margin for the action to the left.
export const seatOffset = (name,width) => name==='YEEHAW' ? -.24*width : 0;
// Extra-wide cutouts are height limited by MAXW. Keep the low face ahead
// of the seat back and arm pads without changing its projected size.
export const seatPull = (h,unit) => h < 48*unit ? 54*unit : 0;
