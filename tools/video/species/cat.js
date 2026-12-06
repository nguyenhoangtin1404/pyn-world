// Cat: round head with pointed ears, tabby stripes, white muzzle, whiskers, curled tail.
// A species is data + a few painters/builders for toon/rig.js — copy this file to add an animal.
import * as THREE from 'three';
import { FACE_CENTER, FACE_W } from '../toon/face.js';

export default {
  id: 'cat',
  voice: 'cat', // tools/video/audio/voices.py
  colors: { fur: '#f4a64a', furDark: '#d9802c', muzzle: '#fff6e8', inner: '#f6a6b2', paw: '#fff6e8', legs: '#1b1b1f' },
  head: { radius: 0.25, scale: [1.08, 0.95, 1] },
  face: { eyeX: 64 },
  tail: { radius: 0.018, points: [[0, 0.25, -0.1], [0.05, 0.2, -0.2], [0.14, 0.26, -0.24], [0.18, 0.36, -0.2], [0.12, 0.4, -0.16], [0.09, 0.34, -0.17]] },

  paintBase(c, col) {
    const { x: fx, y: fy } = FACE_CENTER;
    c.fillStyle = col.fur;
    c.fillRect(0, 0, FACE_W, 512);
    c.fillStyle = col.furDark; // stripes over the top and back of the head, on the cheeks
    for (let i = -3; i <= 3; i++) {
      const x = fx + i * 34;
      c.beginPath();
      c.moveTo(x - 12, 0);
      c.quadraticCurveTo(x, 150 - Math.abs(i) * 18, x + 12, 0);
      c.fill();
    }
    for (const bx of [0.55, 0.68, 0.81]) c.fillRect(FACE_W * bx - 14, 40, 28, 140);
    for (const s of [-1, 1]) for (const dy of [0, 26]) c.fillRect(fx + s * 150 - 30, fy - 8 + dy, 60, 12);
    c.fillStyle = col.muzzle;
    c.beginPath();
    c.ellipse(fx, fy + 70, 120, 62, 0, 0, Math.PI * 2);
    c.fill();
  },

  paintDetails(c, col) {
    c.fillStyle = col.inner; // nose
    c.lineWidth = 4;
    c.beginPath(); c.moveTo(-13, 34); c.lineTo(13, 34); c.lineTo(0, 48); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = 3; // whiskers
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) {
      c.beginPath(); c.moveTo(s * 105, 62 + k * 14); c.lineTo(s * 175, 58 + k * 24); c.stroke();
    }
  },

  // Pointed ears with a pink inside; they poke through a hat.
  ears({ head, part, toon, col }) {
    for (const s of [-1, 1]) {
      const ear = part(new THREE.ConeGeometry(0.075, 0.16, 4), toon(col.fur));
      ear.position.set(s * 0.17, 0.25, 0.04);
      ear.rotation.set(0, Math.PI / 4, -s * 0.4);
      head.add(ear);
      const inner = part(new THREE.ConeGeometry(0.045, 0.11, 4), toon(col.inner), { outline: false });
      inner.position.set(s * 0.17, 0.24, 0.075);
      inner.rotation.copy(ear.rotation);
      head.add(inner);
    }
  },
};
