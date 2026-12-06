// Hamster, a favourite small pet: round and golden, big white cheeks, small round ears, pink paws,
// no tail to speak of. A tiny squeaky voice; "chít" is a squeak.
import * as THREE from 'three';
import { FACE_CENTER, FACE_W } from '../toon/face.js';

export default {
  id: 'hamster',
  voice: 'hamster',
  colors: { fur: '#eaa95c', furDark: '#c98540', muzzle: '#fff7ea', inner: '#f6a6b2', paw: '#f7c2bd', legs: '#efb3ad' },
  head: { radius: 0.26, scale: [1.2, 0.9, 1] },
  face: { eyeX: 66 },
  tail: null,

  paintBase(c, col) {
    const { x: fx, y: fy } = FACE_CENTER;
    c.fillStyle = col.fur;
    c.fillRect(0, 0, FACE_W, 512);
    c.fillStyle = col.furDark; // a darker band over the top of the head
    c.beginPath(); c.ellipse(fx, 20, 160, 70, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = col.muzzle; // white cheeks and chin, wide
    c.beginPath(); c.ellipse(fx, fy + 70, 175, 92, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(fx, fy - 40, 26, 60, 0, 0, Math.PI * 2); c.fill(); // white stripe between the eyes
  },

  paintDetails(c, col) {
    c.fillStyle = col.inner;
    c.lineWidth = 3;
    c.beginPath(); c.ellipse(0, 36, 10, 7, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    for (const s of [-1, 1]) for (const k of [-1, 1]) { c.beginPath(); c.moveTo(s * 70, 50 + k * 6); c.lineTo(s * 130, 44 + k * 16); c.stroke(); }
  },

  // Small round ears, pink inside, a bit to the back.
  ears({ head, part, toon, col, R }) {
    for (const s of [-1, 1]) {
      const ear = part(new THREE.SphereGeometry(0.06, 16, 12), toon(col.fur));
      ear.scale.set(1, 1, 0.45);
      ear.position.set(s * R * 0.78, R * 0.72, -R * 0.1);
      ear.rotation.z = s * -0.3;
      const inner = part(new THREE.SphereGeometry(0.04, 14, 10), toon(col.inner), { outline: false });
      inner.scale.set(1, 1, 0.3);
      inner.position.set(s * R * 0.8, R * 0.72, -R * 0.07);
      head.add(ear, inner);
    }
  },
};
