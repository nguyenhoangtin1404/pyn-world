// Vẹt (budgerigar / parakeet), the most kept pet bird: green body, yellow face with blue cheek spots,
// black wavy bars on the back of the head, a hooked beak with a blue cere, long tail feathers. No clothes
// suit it best: "outfit": { "id": "bare" } (the arms are its wings). A chirpy voice; "chíp" is a chirp.
import * as THREE from 'three';
import { FACE_CENTER, FACE_W } from '../toon/face.js';

export default {
  id: 'parrot',
  voice: 'parrot',
  colors: { fur: '#79c94a', furDark: '#2f7d2a', muzzle: '#ffe45c', belly: '#a5dd6a', inner: '#5b8cff', paw: '#79c94a', legs: '#d79a92', beak: '#f2c66b' },
  head: { radius: 0.25, scale: [1.04, 1.0, 1] },
  face: { eyeX: 60, mouthY: 58 }, // the mouth under the beak: open = an open beak
  tail: { radius: [0.05, 0.012], points: [[0, 0.24, -0.1], [0, 0.13, -0.2], [0, 0.02, -0.28]], color: 'furDark' },

  paintBase(c, col) {
    const { x: fx, y: fy } = FACE_CENTER;
    c.fillStyle = col.fur;
    c.fillRect(0, 0, FACE_W, 512);
    c.fillStyle = col.muzzle; // yellow face and forehead
    c.beginPath(); c.ellipse(fx, fy - 10, 190, 190, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#1d2a18'; // wavy bars on the back of the head
    c.lineWidth = 9;
    for (let y = 30; y < 300; y += 34) {
      c.beginPath();
      for (let x = FACE_W * 0.47; x < FACE_W * 1.03; x += 8) c.lineTo(x, y + Math.sin(x / 18) * 7);
      c.stroke();
    }
    c.fillStyle = col.inner; // blue cheek spots
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(fx + s * 118, fy + 90, 22, 26, 0, 0, Math.PI * 2); c.fill(); }
  },

  // Beak (hooked: a cone pointing down) with a blue cere above it, and a little tuft on top.
  ears({ head, part, toon, col, R }) {
    const beak = part(new THREE.ConeGeometry(0.062, 0.13, 16), toon(col.beak));
    beak.rotation.x = Math.PI + 0.55;
    beak.position.set(0, -R * 0.3, R * 0.98);
    const cere = part(new THREE.SphereGeometry(0.036, 14, 10), toon('#6fa0ff'), { outline: false });
    cere.scale.set(1.2, 0.5, 0.6);
    cere.position.set(0, -R * 0.12, R * 0.97);
    head.add(beak, cere);
    for (const [x, r] of [[-0.03, 0.25], [0, 0], [0.03, -0.25]]) {
      const f = part(new THREE.ConeGeometry(0.02, 0.09, 8), toon(col.fur));
      f.position.set(x, R * 1.0, R * 0.25);
      f.rotation.set(-0.5, 0, r);
      head.add(f);
    }
  },
};
