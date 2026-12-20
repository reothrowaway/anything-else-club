// U6 • model space is right, up, forward. One seated emote is 60 units tall.
// Each group has a local origin at its actual joint. Rings run around X.
export const rig = { rear: 25, track: 25, axle: -11, front: 7, kingpin: 23, trail: 5, seat: 31 };
export function build(withFlag = false) {
  const frame = [], wheel = [], fork = [], caster = [];
  const ink = 0x14102b, rubber = 0x252044, navy = 0x32306d, blue = 0x5454a1;
  const steel = 0x96a6e7, aqua = 0x46eaff, white = 0xe7fbff, hot = 0xff4385, coral = 0xff523e;
  const turn = Math.PI * 2;
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const unit = a => a.map(x => x / Math.hypot(...a));
  function tube(part, a, b, radius, color, n = 6) {
    const d = unit(b.map((v,i) => v-a[i]));
    const u = unit(cross(d, Math.abs(d[1]) < .9 ? [0,1,0] : [1,0,0])), v = cross(d,u);
    const end = p => Array.from({length:n}, (_,j) => p.map((x,i) =>
      x + radius * (u[i]*Math.cos(turn*j/n) + v[i]*Math.sin(turn*j/n))));
    const lo = end(a), hi = end(b);
    for (let i=0; i<n; i++) {
      const j = (i+1)%n;
      part.push([color,lo[i],lo[j],hi[j],hi[i]]);
    }
    part.push([color,...lo.reverse()], [color,...hi]);
  }
  function block(part,x,y,z,w,h,d,color) {
    const p = Array.from({length:8},(_,i) => [x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2]);
    for (const f of [[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2],[0,1,5,4],[2,6,7,3]]) part.push([color,...f.map(i=>p[i])]);
  }
  function ring(part,n,profile) {
    const circle = (x,r) => Array.from({length:n},(_,i)=>[x,r*Math.cos(turn*i/n),r*Math.sin(turn*i/n)]);
    const loops = profile.map(([x,r])=>circle(x,r));
    for (let k=0;k<loops.length;k++) {
      const a=loops[k], b=loops[(k+1)%loops.length];
      for (let i=0;i<n;i++) {
        const j=(i+1)%n;
        part.push([profile[k][2],a[i],b[i],b[j],a[j]]);
      }
    }
  }

  // A shallow sling, with a folded edge and piped back.
  for (let i=-2; i<2; i++) {
    const seat = (u,z) => [u*10,31+.55*u*u,z];
    const back = (u,y) => [u*10,y,-17-(y-31)*.13+.55*u*u];
    frame.push([i%2 ? navy : 0x403e88,seat(i,-17),seat(i,19),seat(i+1,19),seat(i+1,-17)]);
    frame.push([navy,back(i,31),back(i+1,31),back(i+1,57),back(i,57)]);
    tube(frame,seat(i,19),seat(i+1,19),1.8,blue);
    tube(frame,back(i,57),back(i+1,57),1.45,steel);
  }
  tube(frame,[-25,25,-11],[25,25,-11],2.2,steel);
  tube(frame,[-19,15,21],[19,15,21],1.45,aqua);
  for (const side of [-1,1]) {
    const x=side*19;
    tube(frame,[x,25,-11],[x,33,20],2,aqua);
    tube(frame,[x,25,-11],[-x,15,21],1.2,steel);
    tube(frame,[x,24,-13],[x,62,-20],2,aqua);
    tube(frame,[x,61,-20],[x,65,-24],2,white);
    tube(frame,[x,65,-23],[x,65,-36],2.6,rubber);
    tube(frame,[x,65,-35],[x,65,-37],2.55,steel);
    tube(frame,[x,33,19],[x,43,17],1.65,aqua);
    tube(frame,[x,43,17],[x,47,12],1.7,white);
    block(frame,x,46,0,7,2,31,hot);
    block(frame,x,48.5,0,7.5,4,32,navy);
    block(frame,x,50.6,0,5,.65,29,blue);
    tube(frame,[x,33,18],[x,18,23],2.1,steel);
    tube(frame,[x,32,17],[.8*x,10,35],1.5,aqua);
    block(frame,.54*x,10,38,17,2.6,12,steel);
    block(frame,.54*x,11.4,38,15,.8,10,navy);
    for (const z of [35,38,41]) block(frame,.54*x,12,z,13,.6,1,white);
    tube(frame,[x,32,18],[x+side*2,32,18],2.6,hot);
  }

  // Wide shoulders for sand. Separate push hoop, four stand-offs and an
  // asymmetric coral valve mark so the wheel phase reads even at a distance.
  ring(wheel,24,[[-3,20,ink],[-3,23,rubber],[-1.8,25,rubber],[1.8,25,0x443c64],[3,23,ink],[3,20,steel]]);
  ring(wheel,24,[[3,18.5,steel],[4.5,21,aqua],[6,20.5,white],[6,18.4,aqua],[4.5,17.8,steel]]);
  for (let i=0;i<8;i++) {
    const p=(x,r)=>[x,r*Math.cos(turn*i/8),r*Math.sin(turn*i/8)];
    tube(wheel,p(2,2),p(0,21),1.05,i%2 ? steel : white,4);
    if (!(i%2)) tube(wheel,p(0,21),p(5,20),1.3,steel,4);
  }
  tube(wheel,[0,0,0],[5,0,0],5.4,coral,10);
  tube(wheel,[5,0,0],[6,0,0],3.4,hot,8);
  tube(wheel,[6,0,0],[6.5,0,0],1.8,white);
  block(wheel,3.2,22,0,1.3,3,4,hot);

  tube(fork,[0,19,0],[0,15,0],3.2,white);
  tube(fork,[-4,15,0],[4,15,0],1.8,steel);
  for (const x of [-4,4]) tube(fork,[x,15,0],[x,7,-5],1.5,steel);
  ring(caster,12,[[-2.8,4,aqua],[-2.8,5.5,rubber],[-1.8,7,ink],[1.8,7,rubber],[2.8,5.5,aqua],[2.8,4,steel]]);
  tube(caster,[-5,0,0],[5,0,0],2.4,aqua,8);
  block(caster,0,0,4,5.7,1.6,3,white);
  const parts = { frame, wheel, fork, caster };
  if (withFlag) {
    // Clamp the staff to the left push grip. The trailing edge runs out
    // and back, broadside both at the club mark and at the Sunset stop.
    const flag = parts.flag = [], x = -19, z = -35;
    // Grow upward from the same lower tie to preserve head clearance.
    const scale = 1.1, bottom = 108, top = bottom + 43*scale;
    tube(flag,[x,61,z],[x,68,z],3.7,steel,8);
    tube(flag,[x,68,z],[x,top+2,z],1.2,white);
    tube(flag,[x,top+1,z],[x,top+4,z],1.9,white);
    for (const y of [bottom,top]) tube(flag,[x,y-1,z],[x,y+1,z],1.7,navy);
    // Cloth vertices include UVs. Only the free edge gets the full wave.
    const cloth = (u,v) => [x-12*scale*u,bottom+(top-bottom)*v,z-64*scale*u,u,v];
    for (let i=0;i<12;i++) {
      const a=i/12, b=(i+1)/12;
      flag.push([white,cloth(a,0),cloth(b,0),cloth(b,1),cloth(a,1)]);
    }
  }
  return parts;
}
