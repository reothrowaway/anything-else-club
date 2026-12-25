// The new lighting (owner's picks of 25 Dec 2026): what its three parts share. `?lighting=old` gives the earlier look.
import * as THREE from 'three';

export const LIT = new URLSearchParams(location.search).get('lighting') !== 'old';

// The park and the beach are one picture on the models (3d-test.js, loadBeachWorld), and Sunset opens on that same picture
// (3d-ending.js). Both light it with this one function, so there is no jump between them.
//   litShore(color, stage pixel) : color as displayed (not linear), x 0-1920, y 1080-2687
export const shoreUniforms = {};
export const shoreLight = `
  vec3 litShore(vec3 c, vec2 st) { return c; }
`;
