// Dog: floppy ears, a patch over one eye, big black nose, short tail up. Shows what a new species needs:
// colours, head size, base/detail painters, ears, tail, a voice profile — the rest is shared.
import * as THREE from 'three';
import { FACE_CENTER, FACE_W } from '../toon/face.js';

export default {
  id: 'dog',
  voice: 'dog',
  colors: { fur: '#e9c793', furDark: '#8a5a33', muzzle: '#fff4e2', inner: '#c98a5b', paw: '#fff4e2', legs: '#3a2a20' },
  head: { radius: 0.25, scale: [1.12, 0.92, 1] },
  face: { eyeX: 66 },
  tail: { radius: 0.022, points: [[0, 0.24, -0.1], [0.02, 0.3, -0.18], [0.03, 0.4, -0.2]] },

  paintBase(c, col) {
    const { x: fx, y: fy } = FACE_CENTER;
    c.fillStyle = col.fur;
    c.fillRect(0, 0, FACE_W, 512);
    c.fillStyle = col.furDark; // patch over the right eye, a spot on the back of the head
    c.beginPath(); c.ellipse(fx + 66, fy - 14, 70, 64, 0.3, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(FACE_W * 0.72, 140, 90, 70, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = col.muzzle;
    c.beginPath(); c.ellipse(fx, fy + 70, 130, 70, 0, 0, Math.PI * 2); c.fill();
  },

  paintDetails(c) {
    c.fillStyle = '#18181c'; // big nose
    c.beginPath(); c.ellipse(0, 40, 26, 17, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff';
    c.beginPath(); c.ellipse(-8, 34, 7, 4, 0, 0, Math.PI * 2); c.fill();
  },

  // Floppy ears hanging down the sides of the head.
  ears({ head, part, toon, col }) {
    for (const s of [-1, 1]) {
      const ear = part(new THREE.SphereGeometry(0.1, 20, 14), toon(col.furDark));
      ear.scale.set(0.45, 1.1, 0.8);
      ear.position.set(s * 0.25, 0.04, -0.01);
      ear.rotation.z = s * 0.25;
      head.add(ear);
    }
  },
};
