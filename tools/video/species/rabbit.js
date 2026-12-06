// Thỏ (rabbit), one of the most kept pets in the world: long ears with a pink inside, pink nose, two
// front teeth, pompom tail. A small high voice.
import * as THREE from 'three';
import { FACE_CENTER, FACE_W } from '../toon/face.js';

export default {
  id: 'rabbit',
  voice: 'rabbit',
  colors: { fur: '#f6f1ea', furDark: '#e2d3c4', muzzle: '#ffffff', inner: '#f6a6b2', paw: '#ffffff', legs: '#e9ddd0' },
  head: { radius: 0.25, scale: [1.05, 0.95, 1] },
  face: { eyeX: 62 },
  tail: { ball: 0.055, at: [0, 0.24, -0.13] },

  paintBase(c, col) {
    const { x: fx, y: fy } = FACE_CENTER;
    c.fillStyle = col.fur;
    c.fillRect(0, 0, FACE_W, 512);
    c.fillStyle = col.furDark; // a soft patch on the back of the head
    c.beginPath(); c.ellipse(FACE_W * 0.75, 120, 120, 80, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = col.muzzle;
    c.beginPath(); c.ellipse(fx, fy + 66, 100, 54, 0, 0, Math.PI * 2); c.fill();
  },

  paintDetails(c, col) {
    c.fillStyle = col.inner; // pink nose
    c.lineWidth = 4;
    c.beginPath(); c.ellipse(0, 38, 13, 9, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#fff'; // two front teeth under the nose
    c.lineWidth = 3;
    for (const s of [-1, 1]) { c.beginPath(); c.rect(s * 9 - 8, 52, 16, 16); c.fill(); c.stroke(); }
    c.lineWidth = 3;
    for (const s of [-1, 1]) for (const k of [-1, 1]) { c.beginPath(); c.moveTo(s * 60, 54 + k * 8); c.lineTo(s * 120, 50 + k * 18); c.stroke(); }
  },

  // Long ears standing up (slightly apart, one a bit bent), pink inside.
  ears({ head, part, toon, col, R }) {
    for (const s of [-1, 1]) {
      const ear = new THREE.Group();
      const outer = part(new THREE.SphereGeometry(0.1, 20, 14), toon(col.fur));
      outer.scale.set(0.42, 1.55, 0.3);
      const inner = part(new THREE.SphereGeometry(0.08, 16, 12), toon(col.inner), { outline: false });
      inner.scale.set(0.32, 1.35, 0.15);
      inner.position.z = 0.016;
      ear.add(outer, inner);
      ear.position.set(s * R * 0.4, R * 1.3, -R * 0.08);
      ear.rotation.set(-0.1, 0, s * -0.18 + (s > 0 ? -0.25 : 0));
      head.add(ear);
    }
  },
};
