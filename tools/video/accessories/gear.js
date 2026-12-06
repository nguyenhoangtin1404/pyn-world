// More accessories (same contract as index.js): hats and things on the face, things held in a paw.
// Head positions follow R, the head radius; the painted eyes are at (±0.44 R, −0.08 R, 0.95 R), the
// mouth at (0, −0.5 R, 0.86 R) on the default head (toon/face.js).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const darker = (hex, k = 0.72) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
const at = (obj, x, y, z) => { obj.position.set(x, y, z); return obj; };

// Kính (glasses): two rings and a bridge in front of the eyes. { color, shape: 'round' | 'square' }
function glasses({ part, toon, R, o }) {
  const mat = toon(o.color ?? '#2b2b30'), g = new THREE.Group();
  const sides = o.shape === 'square' ? 4 : 28;
  for (const s of [-1, 1]) {
    const ring = part(new THREE.TorusGeometry(R * 0.25, R * 0.032, 8, sides), mat, { outline: false });
    if (sides === 4) ring.rotation.z = Math.PI / 4;
    g.add(at(ring, s * R * 0.44, 0, 0));
    const arm = part(new THREE.CylinderGeometry(R * 0.025, R * 0.025, R * 0.55, 6), mat, { outline: false });
    arm.rotation.x = Math.PI / 2;
    g.add(at(arm, s * R * 0.74, R * 0.02, -R * 0.33));
  }
  const bridge = part(new THREE.TorusGeometry(R * 0.07, R * 0.025, 6, 12, Math.PI), mat, { outline: false });
  g.add(at(bridge, 0, R * 0.02, R * 0.02));
  return { object: g, slot: 'head', rest: { position: V(0, -R * 0.08, R * 0.99), rotation: E(-0.06, 0, 0) } };
}

// Kính bảo hộ (goggles) pushed up on the forehead, a band round the head. { color (band) }
function goggles({ part, toon, R, o }) {
  const g = new THREE.Group();
  const band = part(new THREE.TorusGeometry(R * 1.0, R * 0.05, 6, 40), toon(o.color ?? '#3a3f4a'), { outline: false });
  band.rotation.x = Math.PI / 2;
  g.add(band);
  const glass = toon('#9fd8ff'), rim = toon('#5a6070');
  for (const s of [-1, 1]) {
    const lens = part(new THREE.CylinderGeometry(R * 0.2, R * 0.22, R * 0.14, 20), rim);
    lens.rotation.x = Math.PI / 2;
    const face = part(new THREE.CircleGeometry(R * 0.17, 20), glass, { outline: false });
    face.position.y = R * 0.072;
    face.rotation.x = -Math.PI / 2;
    lens.add(face);
    g.add(at(lens, s * R * 0.32, 0, R * 0.95));
  }
  return { object: g, slot: 'head', rest: { position: V(0, R * 0.42, 0), rotation: E(-0.32, 0, 0) } };
}

// Mũ đầu bếp (chef's hat): a tall band and a puffy top. { color }
function chefHat({ part, toon, R, o }) {
  const white = toon(o.color ?? '#ffffff'), g = new THREE.Group();
  g.add(part(new THREE.CylinderGeometry(R * 0.62, R * 0.58, R * 0.5, 28), white));
  for (const [x, z] of [[0, 0], [0.32, 0.1], [-0.32, 0.1], [0.1, -0.3], [-0.15, 0.32], [0.2, 0.3], [-0.25, -0.22]]) {
    g.add(at(part(new THREE.SphereGeometry(R * 0.38, 18, 12), white), x * R, R * 0.42, z * R));
  }
  return { object: g, slot: 'head', rest: { position: V(0, R * 1.02, -R * 0.08), rotation: E(-0.18, 0, 0) } };
}

// Mũ cảnh sát (a peaked cap, generic): crown, black peak, a plain gold badge. { color }
function policeCap({ part, toon, R, o }) {
  const color = o.color ?? '#24345e', g = new THREE.Group();
  g.add(part(new THREE.CylinderGeometry(R * 0.9, R * 0.74, R * 0.36, 32), toon(color)));
  const band = part(new THREE.CylinderGeometry(R * 0.76, R * 0.75, R * 0.12, 32), toon('#16161a'), { outline: false });
  g.add(at(band, 0, -R * 0.13, 0));
  const peak = part(new THREE.CylinderGeometry(R * 0.6, R * 0.6, R * 0.04, 24, 1, false, -1.1, 2.2), toon('#16161a'));
  g.add(at(peak, 0, -R * 0.17, R * 0.42));
  const badge = part(new THREE.SphereGeometry(R * 0.09, 12, 8), toon('#f2c94c'), { outline: false });
  badge.scale.z = 0.4;
  g.add(at(badge, 0, R * 0.02, R * 0.85));
  return { object: g, slot: 'head', rest: { position: V(0, R * 0.98, 0), rotation: E(-0.12, 0, 0) } };
}

// Mũ nồi (beret), tilted. { color }
function beret({ part, toon, R, o }) {
  const color = o.color ?? '#c0392b', g = new THREE.Group();
  const top = part(new THREE.SphereGeometry(R * 0.82, 28, 16), toon(color));
  top.scale.set(1, 0.32, 1);
  g.add(top, at(part(new THREE.CylinderGeometry(R * 0.04, R * 0.06, R * 0.12, 8), toon(darker(color))), 0, R * 0.29, 0));
  return { object: g, slot: 'head', rest: { position: V(R * 0.12, R * 0.9, -R * 0.05), rotation: E(-0.1, 0, -0.28) } };
}

// Băng đô (headband, sport): a band round the forehead. { color }
function headband({ part, toon, R, o }) {
  const band = part(new THREE.TorusGeometry(R * 1.01, R * 0.07, 8, 40), toon(o.color ?? '#ffffff'));
  band.rotation.x = Math.PI / 2;
  const g = new THREE.Group();
  g.add(band);
  return { object: g, slot: 'head', rest: { position: V(0, R * 0.36, 0), rotation: E(-0.3, 0, 0) } };
}

// Nơ (a bow) on one side of the head. { color }
function bow({ part, toon, R, o }) {
  const mat = toon(o.color ?? '#ff6fa3'), g = new THREE.Group();
  for (const s of [-1, 1]) {
    const loop = part(new THREE.ConeGeometry(R * 0.2, R * 0.36, 4), mat);
    loop.rotation.z = s * Math.PI / 2;
    loop.scale.z = 0.5;
    g.add(at(loop, s * R * 0.18, 0, 0));
  }
  g.add(part(new THREE.SphereGeometry(R * 0.09, 12, 8), toon(darker(o.color ?? '#ff6fa3'))));
  return { object: g, slot: 'head', rest: { position: V(R * 0.55, R * 0.72, R * 0.35), rotation: E(-0.4, 0.5, -0.5) } };
}

// Núm vú giả (a baby's pacifier) on the mouth. { color }
function pacifier({ part, toon, R, o }) {
  const color = o.color ?? '#7fc8ff', g = new THREE.Group();
  const shield = part(new THREE.CylinderGeometry(R * 0.2, R * 0.2, R * 0.06, 20), toon(color));
  shield.rotation.x = Math.PI / 2;
  const ring = part(new THREE.TorusGeometry(R * 0.11, R * 0.03, 8, 20), toon(darker(color)), { outline: false });
  g.add(shield, at(ring, 0, -R * 0.06, R * 0.06));
  return { object: g, slot: 'head', rest: { position: V(0, -R * 0.5, R * 0.9), rotation: E(-0.4, 0, 0) } };
}

// Things held in a paw (positions from the paw; `keep` holds their angle to the body whatever the arm does).
// Sách (a book), its cover to the camera. { color, slot }
function book({ part, toon, o }) {
  const color = o.color ?? '#3f8fd9', g = new THREE.Group();
  g.add(part(new RoundedBoxGeometry(0.1, 0.13, 0.03, 2, 0.006), toon(color)));
  const pages = part(new THREE.BoxGeometry(0.092, 0.124, 0.024), toon('#fbf7ec'), { outline: false });
  g.add(at(pages, 0.006, 0, 0));
  return { object: g, slot: 'handL', rest: { position: V(0, 0.02, 0.04), rotation: E(0, 0, 0), keep: E(0.15, 0, 0) } };
}

// Cọ vẽ (a paintbrush) pointing up, its tip dipped in paint. { color (paint), slot }
function brush({ part, toon, o }) {
  const g = new THREE.Group();
  g.add(part(new THREE.CylinderGeometry(0.007, 0.009, 0.16, 8), toon('#c98a4b')));
  g.add(at(part(new THREE.CylinderGeometry(0.01, 0.009, 0.025, 8), toon('#c0c4cc'), { outline: false }), 0, 0.09, 0));
  g.add(at(part(new THREE.ConeGeometry(0.011, 0.04, 8), toon(o.color ?? '#e63946')), 0, 0.12, 0));
  return { object: g, slot: 'handR', rest: { position: V(0, 0.02, 0.02), rotation: E(0, 0, 0), keep: E(0.2, 0, -0.35) } };
}

// Bình thí nghiệm (a flask) with a coloured liquid and bubbles. { color (liquid), slot }
function flask({ part, toon, o }) {
  const g = new THREE.Group();
  const liquid = part(new THREE.ConeGeometry(0.045, 0.06, 20), toon(o.color ?? '#5cdb8b'));
  const glass = part(new THREE.CylinderGeometry(0.014, 0.024, 0.045, 14), toon('#dff2ff'));
  g.add(at(liquid, 0, 0.035, 0), at(glass, 0, 0.085, 0));
  for (const [x, y, r] of [[0.004, 0.125, 0.008], [-0.006, 0.145, 0.006], [0.003, 0.163, 0.004]]) {
    g.add(at(part(new THREE.SphereGeometry(r, 10, 8), toon(o.color ?? '#5cdb8b'), { outline: false }), x, y, 0));
  }
  return { object: g, slot: 'handR', rest: { position: V(0, -0.02, 0.03), rotation: E(0, 0, 0), keep: E(0, 0, 0) } };
}

// Gậy chống (a walking stick) down to the ground, a curved handle in the paw. { color, slot }
function cane({ part, toon, o }) {
  const mat = toon(o.color ?? '#7a4b2a'), g = new THREE.Group();
  g.add(at(part(new THREE.CylinderGeometry(0.009, 0.009, 0.3, 8), mat), 0, -0.15, 0));
  const hook = part(new THREE.TorusGeometry(0.025, 0.009, 8, 16, Math.PI), mat);
  g.add(at(hook, -0.025, 0, 0));
  return { object: g, slot: 'handR', rest: { position: V(0, 0, 0.04), rotation: E(0, 0, 0), keep: E(0, 0, 0) } };
}

export const GEAR = {
  glasses, goggles, 'chef-hat': chefHat, 'police-cap': policeCap, beret, headband, bow, pacifier,
  book, brush, flask, cane,
};
