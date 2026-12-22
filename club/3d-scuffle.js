// PEPE vs YEE. Stage pixels are twice the size of the art pixels.
// Keep one canvas across fights, including trips to the beach.
const fist = [
  '...########..',
  '..#YY#YY#YY#.',
  '.#YWWYWWYWWY#',
  '.#YYY#YY#YYY#',
  '#PYYP#YP#PYP#',
  '#PPPP###PPPP#',
  '.#PP#WWWYYP#.',
  '.#PP#YYPPP#..',
  '..#RRRRRR#...',
  '...######....'
];
const star = [
  '....#....',
  '...#W#...',
  '...#W#...',
  '###YWY###',
  '#YWWWWWY#',
  '.#YYYYY#.',
  '..#YPY#..',
  '..#P#P#..',
  '.##...##.'
];
const ink = { '#': '#341948', W: '#fffbd6', Y: '#ffcf51', P: '#ff894b', R: '#ef365c' };
let canvas, g;
function icon(sprite, x, y, flip) {
  for (let j = 0; j < sprite.length; j++) for (let i = 0; i < sprite[j].length; i++) {
    const color = ink[sprite[j][i]];
    if (color) {
      g.fillStyle = color;
      g.fillRect(x+(flip ? -1 : 1)*(i-(sprite[j].length>>1)), y+j-5, 1, 1);
    }
  }
}

function oval(x, y, a, b, color) {
  g.fillStyle = color;
  for (let i = -b; i <= b; i++) {
    const w = Math.round(a*Math.sqrt(1-i*i/((b+.2)*(b+.2))));
    g.fillRect(x-w,y+i,2*w+1,1);
  }
}

export function dust(layer, near) {
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = 124; canvas.height = 96;
    canvas.className = 'ev';
    canvas.style.cssText = 'width:248px;height:192px;image-rendering:pixelated';
    g = canvas.getContext('2d');
  }
  canvas.getAnimations().forEach(a => a.cancel());
  canvas.style.transform = `translate(${Math.round(near[0])-124}px,${Math.round(near[1])-150}px)`;
  canvas.style.zIndex = String(Math.round(near[1])+5);
  layer.append(canvas);
  return canvas;
}

export function scuffle(seconds) {
  const t = Math.floor(seconds*18)/18;
  const x = 62 + Math.round(4.5*Math.sin(t*5.1)+1.5*Math.sin(t*13.7));
  const y = 59 + Math.round(2*Math.cos(t*4.3));
  g.clearRect(0,0,124,96);
  g.globalAlpha = .18;
  oval(x,76,31,5,'#31184d');
  oval(x,75,25,4,'#200f3d');
  g.globalAlpha = 1;
  // Unite the puffs with a continuous ink edge, then roll the lit lobes over it.
  for (let pass = 0; pass < 2; pass++) {
    oval(x,y,23,14,pass ? '#bc91c5' : '#341948');
    for (let i = 0; i < 10; i++) {
      const a = i*.62832 + t*1.35;
      const px = x+Math.round(18*Math.cos(a)), py = y+Math.round(9*Math.sin(a));
      const r = 9+Math.round(2*Math.sin(i*3+t*12));
      if (!pass) oval(px,py,r+1,r,'#341948');
      else {
        oval(px,py,r,r-1,'#9264a7');
        oval(px,py-2,r,r-3,'#e6b9ce');
        oval(px-1,py-3,r-2,r-5,'#ffe5cd');
        oval(px-2,py-5,3,1,'#fff8dd');
      }
    }
  }
  oval(x,y-1,17,9,'#e6b9ce');
  oval(x-2,y-3,14,7,'#ffe5cd');
  for (let i = 0; i < 5; i++) {
    const n = Math.floor(t/.13)-i;
    if (n < 0) continue;
    const u = (t-n*.13)/.65, reach = u*(2-u), side = n%2 ? 1 : -1;
    const px = x + Math.round(side*(12+reach*(18+13*Math.cos(n*4.1))));
    const py = y - Math.round(8 + (20+16*Math.sin(n*2.7))*reach + 9*Math.sin(Math.PI*u));
    g.globalAlpha = Math.min(1, (1-u)*3.5);
    icon(n%3 === 0 ? fist : star, px, py, side < 0);
  }
  // Broken, compressed floor copy directly below the contact shadow.
  for (let i = 0; i < 14; i++) {
    g.globalAlpha = (.34-.023*i)*(i%3 === 2 ? .4 : 1);
    g.drawImage(canvas, x-31, 74-i*2, 62, 1, x-31+Math.round(2*Math.sin(i*7)), 77+i, 62, 1);
  }
  g.globalAlpha = 1;
}
