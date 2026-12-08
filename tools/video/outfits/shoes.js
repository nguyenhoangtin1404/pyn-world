// Shoes: id → ({ part, toon, o, f }) => THREE.Group for ONE foot. Origin = the ground under the ankle (y 0 =
// floor, +z = toes, x = 0 = the foot's own middle; rig.js puts it at the leg's x). `f` = the foot's size factor
// (1 for a normal body, bigger for chunky legs). The bare foot is a 0.04-radius paw 0.02 high; shoes cover it.
// Use: "outfit": { "id": "tee", "shoes": "sneakers" } or { "shoes": { "id": "boots", "color": "#6b4a2f" } }.
// Add a shoe: one function here and its name in SHOES.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const darker = (hex, k = 0.72) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
const rounded = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
const put = (obj, x, y, z) => { obj.position.set(x, y, z); return obj; };

// A shoe body: a squashed sphere (the upper) over a flat sole. { h: upper height, len: length, w: width }
function upper(part, mat, { w = 0.044, h = 0.032, len = 1.35, y = 0.026, z = 0.014 } = {}) {
  const u = part(new THREE.SphereGeometry(1, 20, 14), mat);
  u.scale.set(w, h, w * len);
  return put(u, 0, y, z);
}
const sole = (part, mat, w = 0.047, d = 0.17, h = 0.012, z = 0.016) => put(part(rounded(w * 2, h, d, h * 0.45), mat), 0, h / 2, z);

// Giày thể thao: a white sole and toe cap, laces, a coloured upper. { color, sole }
function sneakers({ part, toon, o, f }) {
  const g = new THREE.Group();
  const col = o.color ?? '#e63946';
  g.add(sole(part, toon(o.sole ?? '#ffffff'), 0.046 * f, 0.165 * f));
  g.add(upper(part, toon(col), { w: 0.043 * f, h: 0.03 * f }));
  g.add(put(part(new THREE.SphereGeometry(0.03 * f, 14, 10), toon(o.sole ?? '#ffffff'), { outline: false }), 0, 0.02, 0.058 * f));
  for (const z of [0.0, 0.016, 0.032]) { // laces
    g.add(put(part(new THREE.BoxGeometry(0.036 * f, 0.004, 0.005), toon('#ffffff'), { outline: false }), 0, 0.054 * f, z));
  }
  return g;
}

// Ủng da / boots: an ankle boot with a shaft up the shin and a heel. { color }
function boots({ part, toon, o, f }) {
  const g = new THREE.Group();
  const col = o.color ?? '#6b4a2f';
  g.add(sole(part, toon('#2b2118'), 0.047 * f, 0.17 * f, 0.014));
  g.add(upper(part, toon(col), { w: 0.043 * f, h: 0.03 * f }));
  const shaft = part(new THREE.CylinderGeometry(0.03 * f, 0.034 * f, 0.075, 16), toon(col));
  g.add(put(shaft, 0, 0.055, -0.004));
  g.add(put(part(new THREE.CylinderGeometry(0.034 * f, 0.034 * f, 0.012, 16), toon(darker(col)), { outline: false }), 0, 0.092, -0.004)); // cuff
  g.add(put(part(rounded(0.06 * f, 0.016, 0.03, 0.006), toon('#2b2118')), 0, 0.008, -0.045 * f)); // heel
  return g;
}

// Ủng cao su (rain boots): glossy tall shaft up to the knee, one bright colour. { color }
function rainBoots({ part, toon, o, f }) {
  const g = new THREE.Group();
  const col = o.color ?? '#f2c94c';
  g.add(sole(part, toon(darker(col, 0.55)), 0.049 * f, 0.172 * f, 0.014));
  g.add(upper(part, toon(col), { w: 0.045 * f, h: 0.032 * f }));
  g.add(put(part(new THREE.CylinderGeometry(0.036 * f, 0.04 * f, 0.13, 18), toon(col)), 0, 0.075, -0.004));
  g.add(put(part(new THREE.CylinderGeometry(0.043 * f, 0.043 * f, 0.012, 18), toon(darker(col, 0.8)), { outline: false }), 0, 0.14, -0.004));
  return g;
}

// Giày cao gót (high heels): a pointed slim shoe on a stiletto, the foot arched. { color }
function heels({ part, toon, o, f }) {
  const g = new THREE.Group();
  const col = o.color ?? '#c0182f';
  const body = part(new THREE.SphereGeometry(1, 18, 12), toon(col));
  body.scale.set(0.034 * f, 0.02, 0.07 * f);
  body.rotation.x = -0.28;
  g.add(put(body, 0, 0.044, 0.026));
  g.add(put(part(new THREE.ConeGeometry(0.0075, 0.045, 8), toon(darker(col, 0.6))), 0, 0.0225, -0.03 * f)); // stiletto
  g.add(put(part(rounded(0.05 * f, 0.008, 0.04, 0.003), toon(darker(col, 0.6))), 0, 0.042, -0.02));
  const tip = part(new THREE.SphereGeometry(0.02 * f, 12, 8), toon(col), { outline: false });
  tip.scale.set(1, 0.5, 1.3);
  g.add(put(tip, 0, 0.026, 0.07 * f));
  return g;
}

// Dép quai hậu (sandals): a flat sole, the toes out, two straps and a buckle. { color, sole }
function sandals({ part, toon, o, f }) {
  const g = new THREE.Group();
  const strap = toon(o.color ?? '#8a5a2b');
  g.add(sole(part, toon(o.sole ?? '#d9b27a'), 0.044 * f, 0.16 * f, 0.012));
  g.add(put(part(new THREE.BoxGeometry(0.082 * f, 0.007, 0.018), strap, { outline: false }), 0, 0.016, 0.03));
  g.add(put(part(new THREE.BoxGeometry(0.084 * f, 0.007, 0.016), strap, { outline: false }), 0, 0.019, 0.0));
  g.add(put(part(new THREE.BoxGeometry(0.07 * f, 0.008, 0.012), strap, { outline: false }), 0, 0.02, -0.044 * f)); // heel strap
  g.add(put(part(new THREE.SphereGeometry(0.007, 8, 6), toon('#f2c94c'), { outline: false }), 0.04 * f, 0.021, 0.0));
  return g;
}

// Dép tông (flip-flops): a thick flat sole and a Y of two thin straps. { color (straps), sole }
function flipFlops({ part, toon, o, f }) {
  const g = new THREE.Group();
  g.add(sole(part, toon(o.sole ?? '#4fb3d9'), 0.046 * f, 0.17 * f, 0.016));
  const strap = toon(o.color ?? '#ffffff');
  for (const s of [-1, 1]) {
    const bar = part(new THREE.CylinderGeometry(0.0045, 0.0045, 0.075, 6), strap, { outline: false });
    bar.rotation.set(Math.PI / 2, 0, s * -0.38);
    g.add(put(bar, s * 0.019 * f, 0.02, 0.03));
  }
  g.add(put(part(new THREE.SphereGeometry(0.007, 8, 6), strap, { outline: false }), 0, 0.02, 0.06));
  return g;
}

// Giày lười (loafers): smooth dress shoes with a little tassel or strap. { color, sole }
function loafers({ part, toon, o, f }) {
  const g = new THREE.Group();
  const col = o.color ?? '#2a2a33';
  g.add(sole(part, toon('#15151a'), 0.045 * f, 0.165 * f, 0.012));
  g.add(upper(part, toon(col), { w: 0.042 * f, h: 0.026 * f, len: 1.4 }));
  g.add(put(part(new THREE.BoxGeometry(0.05 * f, 0.006, 0.014), toon('#c9a64a'), { outline: false }), 0, 0.049 * f, 0.03)); // buckle bar
  return g;
}

// Dép lông (fuzzy slippers): fat soft shoes. { color }
function slippers({ part, toon, o, f }) {
  const g = new THREE.Group();
  const col = toon(o.color ?? '#ffb3c4');
  const body = part(new THREE.SphereGeometry(1, 18, 12), col);
  body.scale.set(0.05 * f, 0.036 * f, 0.072 * f);
  g.add(put(body, 0, 0.034, 0.025));
  g.add(put(part(new THREE.SphereGeometry(0.014, 10, 8), toon('#ffffff'), { outline: false }), 0, 0.064, 0.05)); // pompom
  return g;
}

export const SHOES = { sneakers, boots, 'rain-boots': rainBoots, heels, sandals, 'flip-flops': flipFlops, loafers, slippers };
