// Sao la (saola): a shy forest bovid found only in the Annamite mountains of Vietnam and Laos, one of the
// rarest large mammals (the mascot of the 2021 SEA Games in Hà Nội). Chestnut coat, white stripes on the
// face, two long, nearly straight horns swept back, ears out to the sides.
import * as THREE from 'three';
import { FACE_CENTER, FACE_W } from '../toon/face.js';

export default {
  id: 'saola',
  voice: 'saola',
  colors: { fur: '#9a6240', furDark: '#4e3022', muzzle: '#fbf5ea', inner: '#e8b0a0', paw: '#3a2a20', legs: '#3a2a20', horn: '#2e2420' },
  head: { radius: 0.25, scale: [1.02, 0.98, 1] },
  face: { eyeX: 64 },
  tail: { radius: [0.02, 0.012], points: [[0, 0.25, -0.11], [0, 0.2, -0.17], [0.01, 0.15, -0.19]], color: 'furDark' },

  paintBase(c, col) {
    const { x: fx, y: fy } = FACE_CENTER;
    c.fillStyle = col.fur;
    c.fillRect(0, 0, FACE_W, 512);
    c.fillStyle = col.furDark; // a dark stripe down the middle of the face
    c.beginPath(); c.moveTo(fx - 24, 0); c.lineTo(fx + 24, 0); c.lineTo(fx + 30, fy + 20); c.lineTo(fx - 30, fy + 20); c.fill();
    c.fillStyle = col.muzzle; // white stripes above the eyes and on the cheeks, white muzzle
    for (const s of [-1, 1]) {
      c.beginPath(); c.ellipse(fx + s * 78, fy - 112, 40, 11, s * 0.3, 0, Math.PI * 2); c.fill(); // tilted up outwards: reads as raised brows, not a frown
      c.beginPath(); c.ellipse(fx + s * 120, fy + 40, 34, 70, s * 0.35, 0, Math.PI * 2); c.fill();
    }
    c.beginPath(); c.ellipse(fx, fy + 80, 105, 58, 0, 0, Math.PI * 2); c.fill();
  },

  paintDetails(c) {
    c.fillStyle = '#2a1d18'; // small dark nose
    c.beginPath(); c.ellipse(0, 40, 22, 13, 0, 0, Math.PI * 2); c.fill();
  },

  // Two long straight horns, slightly apart, swept back; long ears to the sides.
  ears({ head, part, toon, col, R, taperedTube }) {
    for (const s of [-1, 1]) {
      head.add(part(taperedTube([[s * R * 0.25, R * 0.8, -R * 0.05], [s * R * 0.38, R * 1.45, -R * 0.55], [s * R * 0.46, R * 1.9, -R * 1.05]], 0.026, 0.008), toon(col.horn)));
      const ear = part(new THREE.SphereGeometry(0.09, 18, 12), toon(col.fur));
      ear.scale.set(1, 0.4, 0.5);
      ear.position.set(s * R * 1.05, R * 0.35, -R * 0.08);
      ear.rotation.z = s * 0.3;
      head.add(ear);
      const inner = part(new THREE.SphereGeometry(0.06, 14, 10), toon(col.inner), { outline: false });
      inner.scale.set(1, 0.35, 0.3);
      inner.position.set(s * R * 1.08, R * 0.35, -R * 0.04);
      inner.rotation.z = s * 0.3;
      head.add(inner);
    }
  },
};
