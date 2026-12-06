// Vẹt (budgerigar / parakeet), the most kept pet bird: green body, yellow face with blue cheek spots,
// black wavy bars on the back of the head, a hooked beak with a blue cere (that opens to talk), long tail. No clothes
// suit it best: "outfit": { "id": "bare" } (the arms are its wings). A chirpy voice; "chíp" is a chirp.
import * as THREE from 'three';
import { FACE_CENTER, FACE_W } from '../toon/face.js';

export default {
  id: 'parrot',
  voice: 'parrot',
  colors: { fur: '#79c94a', furDark: '#2f7d2a', muzzle: '#ffe45c', belly: '#a5dd6a', inner: '#5b8cff', paw: '#79c94a', legs: '#d79a92', beak: '#f3c977', beakDark: '#d9a650', cere: '#6f9cff' },
  head: { radius: 0.25, scale: [1.04, 1.0, 1] },
  face: { eyeX: 60, mouth: false }, // the beak is the mouth (see ears())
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

  // Hooked beak: the upper half curls down over a small lower half, which opens when the bird talks
  // (no painted mouth: face.mouth = false); a blue cere (the nostril band) at its base; a tuft on top.
  ears({ head, part, toon, col, R, taperedTube }) {
    const k = R / 0.25, P = (x, y, z) => [x * k, y * k, z * k];
    const upper = part(taperedTube([P(0, -0.01, 0.215), P(0, -0.015, 0.268), P(0, -0.04, 0.298), P(0, -0.072, 0.296), P(0, -0.092, 0.276)], 0.056 * k, 0.009 * k), toon(col.beak));
    const hinge = new THREE.Group(); // the lower half pivots here, under the hook
    hinge.position.set(...P(0, -0.068, 0.245));
    const lower = part(taperedTube([P(0, 0, 0), P(0, -0.018, 0.026), P(0, -0.034, 0.036)], 0.03 * k, 0.012 * k), toon(col.beakDark));
    hinge.add(lower);
    const inside = new THREE.Mesh(new THREE.SphereGeometry(0.026 * k, 14, 10), toon('#7a2232')); // seen when it opens
    inside.position.set(...P(0, -0.092, 0.255));
    const cere = part(new THREE.SphereGeometry(0.036 * k, 16, 10), toon(col.cere), { outline: false });
    cere.scale.set(1.45, 0.6, 0.75);
    cere.position.set(...P(0, 0.035, 0.235));
    head.add(upper, hinge, inside, cere);
    for (const [x, r] of [[-0.03, 0.25], [0, 0], [0.03, -0.25]]) {
      const f = part(new THREE.ConeGeometry(0.02, 0.09, 8), toon(col.fur));
      f.position.set(x * k, R * 1.0, R * 0.25);
      f.rotation.set(-0.5, 0, r);
      head.add(f);
    }
    const WIDE = new Set(['shock', 'laugh', 'angry', 'cry', 'sleepy']); // expressions with the beak left open
    return {
      mouth(open, expr) {
        hinge.rotation.x = (open ? 0.55 : 0) + (WIDE.has(expr) ? 0.35 : 0);
      },
    };
  },
};
