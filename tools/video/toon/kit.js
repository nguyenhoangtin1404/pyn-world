// Toon look shared by every video character: 3-step toon shading, an inverted-hull outline of constant
// width on screen, parts = mesh + outline, canvas textures, a soft blob shadow, sticker shapes.
// Runs in the page (served by Vite, so `three` is the app's own copy).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The green-screen pass of the video renders only this camera layer: the character, its blob, the
// lights. Nothing in the world is hidden for it (the sealed sign must never be hidden: world/seal.js).
export const MASK_LAYER = 5;

// The paw, under a character's shoulder pivot (toon/rig.js): where hand-held accessories sit.
export const PAW_Y = -0.18;

let ramp = null;
export function toonRamp() {
  if (ramp) return ramp;
  ramp = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 185, 185, 185, 255, 255, 255, 255, 255]), 3, 1);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  return ramp;
}

export const toonMaterial = (color, map = null, opts = {}) =>
  new THREE.MeshToonMaterial({ color: map ? 0xffffff : color, map, gradientMap: toonRamp(), ...opts });

// Outline: back faces pushed out along the normal by a width proportional to the distance → the same
// line width on screen near and far (≈ 0.65 % of the view height per unit of `width`).
export function outlineMaterial(width = 1, color = [0.07, 0.07, 0.09]) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uWidth: { value: 0.0065 * width }, uColor: { value: new THREE.Vector3(...color) } },
    vertexShader: `uniform float uWidth;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        mv.xyz += normalize(normalMatrix * normal) * (-mv.z) * uWidth;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: 'uniform vec3 uColor; void main() { gl_FragColor = vec4(uColor, 1.0); }',
  });
}
const OUTLINE = outlineMaterial();

// A piece of a character: the mesh (casts a shadow) and, unless `outline: false`, its outline.
export function part(geo, mat, { outline = true, shadow = true } = {}) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = shadow;
  g.add(m);
  if (outline) g.add(new THREE.Mesh(geo, OUTLINE));
  return g;
}

export function canvas2d(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return { cv, c: cv.getContext('2d') };
}

export function canvasTexture(cv, anisotropy = 8) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

// Soft dark ellipse on the ground under a character (its own object: stays down when the character jumps).
export function blobShadow(w = 0.5, d = 0.42, strength = 0.8) {
  const { cv, c } = canvas2d(128, 128);
  const g = c.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, `rgba(15,8,0,${strength})`);
  g.addColorStop(0.55, `rgba(15,8,0,${strength * 0.55})`);
  g.addColorStop(1, 'rgba(15,8,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2;
  blob.renderOrder = 2;
  return blob;
}

// A flat shape made solid with rounded edges (the outline stays whole), centred on its bounding box.
export const extrude = (shape, depth, bevel = 0.08) => {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 16 });
  geo.center();
  return geo;
};

// A tube along a curve that narrows from r0 to r1 (horns, feathers, tails); ends closed with caps.
export function taperedTube(points, r0, r1, segments = 24, radial = 10) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))));
  const geo = new THREE.TubeGeometry(curve, segments, 1, radial, false);
  const pos = geo.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const k = i / segments, r = r0 + (r1 - r0) * k;
    curve.getPointAt(k, c);
    for (let j = 0; j <= radial; j++) {
      const n = i * (radial + 1) + j;
      v.fromBufferAttribute(pos, n).sub(c).multiplyScalar(r).add(c);
      pos.setXYZ(n, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  const cap = (k, r) => {
    const b = new THREE.SphereGeometry(Math.max(r, 1e-4), radial, 8);
    const p = curve.getPointAt(k);
    b.translate(p.x, p.y, p.z);
    return b;
  };
  return mergeGeometries([geo.index ? geo.toNonIndexed() : geo, cap(0, r0).toNonIndexed(), cap(1, r1).toNonIndexed()].map((g) => { g.deleteAttribute('uv'); return g; }));
}

export function heartGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.9, 0.1, -0.55, 0.85, 0, 0.35);
  s.bezierCurveTo(0.55, 0.85, 0.9, 0.1, 0, -0.5);
  return extrude(s, 0.25);
}

export function starGeometry(points = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? 0.42 : 1, a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return extrude(s, 0.3);
}
