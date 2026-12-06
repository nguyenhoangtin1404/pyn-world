// Cáo Tây Tạng (Tibetan fox), famous for its blank, square face: a wide flat head, sandy on top, grey
// bands down the cheeks, white chin, small narrow eyes, small ears, a bushy tail with a white tip.
// Pairs well with the "blank" expression (mặt ngơ) and the "stare" pose. A low, flat voice.
import * as THREE from 'three';
import { FACE_CENTER, FACE_W } from '../toon/face.js';

export default {
  id: 'tibetan-fox',
  voice: 'tibetan-fox',
  colors: { fur: '#d99a52', furDark: '#9a9690', muzzle: '#f6f0e6', inner: '#f3e6d6', paw: '#8a5a33', legs: '#5c3d27', tip: '#fbf7f0' },
  head: { radius: 0.25, scale: [1.3, 0.86, 1] }, // wide and flat: the square face
  face: { eyeX: 64, lid: 'furDark' }, // eyelids grey like the cheeks round the eyes
  tail: { radius: [0.03, 0.055], points: [[0, 0.24, -0.1], [0.04, 0.17, -0.2], [0.12, 0.12, -0.24], [0.2, 0.12, -0.22]], tip: { color: 'tip', size: 1.15 } },

  paintBase(c, col) {
    const { x: fx, y: fy } = FACE_CENTER;
    c.fillStyle = col.fur;
    c.fillRect(0, 0, FACE_W, 512);
    c.fillStyle = col.furDark; // grey cheeks and sides: what makes the face look square
    for (const s of [-1, 1]) c.fillRect(s > 0 ? fx + 22 : fx - 212, fy - 44, 190, 220); // a sandy stripe stays down the nose
    c.fillRect(FACE_W * 0.47, fy - 20, FACE_W * 0.56, 200); // and round the back, under the sandy top
    c.fillStyle = col.muzzle; // white chin and muzzle, flat at the top
    c.beginPath();
    c.moveTo(fx - 95, fy + 25);
    c.lineTo(fx + 95, fy + 25);
    c.quadraticCurveTo(fx + 100, fy + 150, fx, fy + 160);
    c.quadraticCurveTo(fx - 100, fy + 150, fx - 95, fy + 25);
    c.fill();
  },

  paintDetails(c) {
    c.fillStyle = '#2b2420'; // small dark nose
    c.beginPath(); c.ellipse(0, 36, 15, 10, 0, 0, Math.PI * 2); c.fill();
  },

  // Small triangle ears, set wide apart, white inside.
  ears({ head, part, toon, col, R }) {
    for (const s of [-1, 1]) {
      const ear = part(new THREE.ConeGeometry(0.055, 0.1, 4), toon(col.fur));
      ear.position.set(s * R * 0.92, R * 0.78, -R * 0.05);
      ear.rotation.set(0, Math.PI / 4, -s * 0.55);
      const inner = part(new THREE.ConeGeometry(0.033, 0.07, 4), toon(col.inner), { outline: false });
      inner.position.set(s * R * 0.93, R * 0.76, -R * 0.0);
      inner.rotation.copy(ear.rotation);
      head.add(ear, inner);
    }
  },
};
