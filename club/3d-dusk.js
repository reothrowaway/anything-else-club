// The sky and the open sea round the beach for a camera that stands on the sand (31 Dec 2026): Quickdraw's winner move at the
// beach (3d-quickdraw.js). The page camera looks down and never sees a horizon, so the beach model has none. One sphere round the
// camera, drawn first and behind everything: a Miami sunset with a big striped sun over the sea (toward the viewer, +z), dark
// violet with stars over the club, and below the horizon the sea with the sun's path on it. Hidden, it costs nothing.
export function makeDusk({ THREE, scene, BW }) {
  const U = { time: { value: 0 }, sunAz: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: `varying vec3 vDir;
      void main() { vDir = position; gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + position * 20., 1.); gl_Position.z = gl_Position.w * .99999; }`,
    fragmentShader: `uniform float time, sunAz; varying vec3 vDir;
      float h1(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
      vec3 ramp(float e) {
        vec3 c = mix(vec3(1., .70, .36), vec3(1., .42, .46), smoothstep(0., .09, e));
        c = mix(c, vec3(.78, .24, .56), smoothstep(.07, .22, e)); c = mix(c, vec3(.36, .13, .47), smoothstep(.2, .42, e));
        return mix(c, vec3(.12, .06, .26), smoothstep(.4, .8, e)); }
      void main() {
        vec3 d = normalize(vDir);
        const float Q = 520.;                                         // the club's pixel blocks, as steps of the view angle
        float az = atan(d.x, d.z) - sunAz, el = asin(clamp(d.y, -1., 1.));
        vec2 g = floor(vec2(az, el) * Q); az = (g.x + .5) / Q; el = (g.y + .5) / Q;
        float away = smoothstep(.5, 2.6, abs(az)), dith = (mod(g.x + g.y * 2., 4.) - 1.5) / 4.;
        vec3 night = mix(vec3(.30, .12, .42), vec3(.07, .04, .19), smoothstep(0., .45, el + dith * .02));
        vec3 c;
        if (el >= 0.) {
          float e = floor((el + dith * .016) * 46.) / 46.;
          c = mix(ramp(max(0., e)), night, away);
          float r = length(vec2(az, el - .115)), R = .15;             // the sun: 17 degrees across, its foot in the sea
          c += vec3(.55, .22, .10) * exp(-r * 5.2) * (1. - away);
          float cl = vn(vec2(az * 7. + time * .006, el * 62.)) * .65 + vn(vec2(az * 19. - time * .01, el * 120.)) * .35;
          float cloud = smoothstep(.60, .68, cl) * smoothstep(.02, .07, el) * (1. - smoothstep(.30, .52, el));
          if (r < R) {
            float k = (el - .115 + R) / (2. * R), bar = fract(k * 9.);  // stripes, wider toward the foot
            vec3 s = mix(vec3(1., .28, .52), vec3(1., .90, .42), smoothstep(.12, .86, k));
            c = bar < .52 * (1. - smoothstep(.05, .72, k)) ? mix(c, vec3(.86, .22, .50), .55) : s;
          }
          c = mix(c, mix(vec3(.60, .16, .46), vec3(1., .52, .48), smoothstep(.62, .86, cl)) * mix(1., .4, away), cloud * mix(.75, .5, away));
          float st = h1(g + 7.);
          if (st > .9975 && cloud < .1) c += vec3(.8, .75, 1.) * smoothstep(.16, .42, el) * (.55 + .45 * sin(time * 2. + st * 9e3)) * step(R, r);
        } else {
          float D = 1.6 / max(.002, -tan(el)), row = floor(log(D) * 26.);   // rows of waves, closer together toward the horizon
          float w = h1(vec2(row, floor(az * (30. + 500. / D) + h1(vec2(row, 3.)) * 9. + time * (.4 + h1(vec2(row, 1.))))));
          vec3 deep = mix(vec3(.05, .30, .40), vec3(.10, .12, .34), smoothstep(2., 30., D));
          c = mix(deep, mix(vec3(.86, .34, .50), vec3(.16, .09, .32), away), smoothstep(14., 260., D) * .8);
          c += (w - .5) * .10;
          float path = 1. - smoothstep(.05, .17, abs(az) + (h1(vec2(row, floor(time * 5.))) - .5) * .09);
          c = mix(c, vec3(1., .72, .44), path * step(.42, w) * (.55 + .45 * smoothstep(10., 120., D)));
        }
        gl_FragColor = vec4(clamp(c, 0., 1.), .97);                   // .97 = display colors as they are (3d-test.js, the beach)
      }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), mat);
  mesh.name = 'dusk sky'; mesh.frustumCulled = false; mesh.renderOrder = -1e6; mesh.visible = false;
  scene.add(mesh);
  return { mesh, step(now, on) { mesh.visible = on; BW.dusk.value = on ? 1 : 0; if (on) U.time.value = now / 1000 % 3600; }, set sunAz(v) { U.sunAz.value = v; } };
}
