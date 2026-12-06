// Accessories a character can wear: name → ({ part, toon, R }) => { object, rest: { position, rotation }, slot }.
// slot 'head' (default) follows the head; 'body' follows the body. `rest` is where it sits, so a scene can
// animate it away and put it back (the nón lá blown off by the wind in scenes/meo-non-la.js).
import * as THREE from 'three';
import { canvas2d, canvasTexture, toonRamp } from '../toon/kit.js';

// Nón lá: a wide shallow cone with the rings of its leaf layers.
function nonLa({ part, R }) {
  const { cv, c } = canvas2d(64, 256);
  c.fillStyle = '#efd79a';
  c.fillRect(0, 0, 64, 256);
  c.fillStyle = '#c9a85e';
  for (let y = 30; y < 256; y += 38) c.fillRect(0, y, 64, 5);
  const mat = new THREE.MeshToonMaterial({ map: canvasTexture(cv), gradientMap: toonRamp(), side: THREE.DoubleSide });
  const object = part(new THREE.ConeGeometry(R * 1.44, R * 0.76, 48, 1, true), mat);
  return { object, slot: 'head', rest: { position: new THREE.Vector3(0, R * 1.12, -R * 0.16), rotation: new THREE.Euler(-0.3, 0, 0) } };
}

// Nón bảo hiểm (scooter helmet): half sphere with a short brim.
function helmet({ part, toon, R }) {
  const g = new THREE.Group();
  g.add(part(new THREE.SphereGeometry(R * 1.04, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), toon('#2f5fb3')));
  const brim = part(new THREE.CylinderGeometry(R * 0.5, R * 0.5, 0.012, 24, 1, false, -0.9, 1.8), toon('#24467f'));
  brim.position.set(0, 0, R * 0.62);
  g.add(brim);
  return { object: g, slot: 'head', rest: { position: new THREE.Vector3(0, R * 0.25, -R * 0.05), rotation: new THREE.Euler(-0.2, 0, 0) } };
}

export const ACCESSORIES = { 'non-la': nonLa, helmet };
