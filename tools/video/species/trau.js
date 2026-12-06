// Trâu (water buffalo): Vietnam's emblem of the countryside and hard work (the golden buffalo was the
// mascot of the 2003 SEA Games in Hà Nội). Slate-grey hide, wide crescent horns swept back, big pale
// muzzle with nostrils, small ears under the horns, thin tail with a tuft. Low, slow voice; "ò" is a moo.
import * as THREE from 'three';
import { FACE_CENTER, FACE_W } from '../toon/face.js';

export default {
  id: 'trau',
  voice: 'trau',
  colors: { fur: '#6b7280', furDark: '#4a505b', muzzle: '#c9bdb4', inner: '#e6a1a8', paw: '#4a505b', legs: '#2f3238', horn: '#e2d6bf' },
  head: { radius: 0.25, scale: [1.16, 0.92, 1] },
  face: { eyeX: 70 },
  tail: { radius: [0.014, 0.01], points: [[0, 0.26, -0.11], [0.015, 0.18, -0.16], [0.03, 0.1, -0.17]], color: 'furDark' },

  paintBase(c, col) {
    const { x: fx, y: fy } = FACE_CENTER;
    c.fillStyle = col.fur;
    c.fillRect(0, 0, FACE_W, 512);
    c.fillStyle = col.furDark; // a darker tuft on the forehead
    c.beginPath(); c.ellipse(fx, fy - 150, 90, 50, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = col.muzzle; // big pale muzzle
    c.beginPath(); c.ellipse(fx, fy + 78, 150, 78, 0, 0, Math.PI * 2); c.fill();
  },

  paintDetails(c) {
    c.fillStyle = '#3a3036'; // nostrils
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 26, 44, 12, 8, s * 0.4, 0, Math.PI * 2); c.fill(); }
  },

  // Crescent horns going out and curling up and back; small ears below them.
  ears({ head, part, toon, col, R, taperedTube }) {
    for (const s of [-1, 1]) {
      const horn = part(taperedTube([[s * R * 0.5, R * 0.62, -R * 0.1], [s * R * 1.15, R * 0.78, -R * 0.2], [s * R * 1.5, R * 1.05, -R * 0.42], [s * R * 1.38, R * 1.38, -R * 0.62]], 0.045, 0.012), toon(col.horn));
      head.add(horn);
      const ear = part(new THREE.SphereGeometry(0.075, 18, 12), toon(col.fur));
      ear.scale.set(1, 0.42, 0.5);
      ear.position.set(s * R * 1.08, R * 0.25, -R * 0.05);
      ear.rotation.z = s * -0.25;
      head.add(ear);
    }
  },
};
