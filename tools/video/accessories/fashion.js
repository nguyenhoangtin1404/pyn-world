// Fashion accessories (same contract as index.js): hats, face wear, things round the neck, a bag, a watch, an
// umbrella. Head items follow R, the head radius; body items are in the trunk's frame (torso y 0.195…0.465).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { checkCloth } from '../outfits/fashion.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const darker = (hex, k = 0.72) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
const at = (obj, x, y, z) => { obj.position.set(x, y, z); return obj; };
const rounded = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
const HEAD = (g, position, rotation = E(-0.12, 0, 0)) => ({ object: g, slot: 'head', rest: { position, rotation } });
const dome = (R, k = 1.04) => new THREE.SphereGeometry(R * k, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);

// Mũ lưỡi trai (baseball cap): a dome, a curved peak, a button. { color, peak, backwards: true }
function cap({ part, toon, R, o }) {
  const color = o.color ?? '#e63946', g = new THREE.Group();
  g.add(part(dome(R), toon(color)));
  g.add(at(part(new THREE.SphereGeometry(R * 0.07, 10, 8), toon(darker(color)), { outline: false }), 0, R * 1.03, 0));
  const peak = part(new THREE.CylinderGeometry(R * 0.72, R * 0.72, R * 0.05, 28, 1, false, -1.0, 2.0), toon(o.peak ?? darker(color, 0.8)));
  at(peak, 0, R * 0.02, R * 0.62).rotation.x = 0.12;
  g.add(peak);
  if (o.backwards) g.rotation.y = Math.PI;
  return HEAD(g, V(0, R * 0.3, -R * 0.04), E(-0.2, 0, 0));
}

// Mũ len (beanie): a dome, a rolled cuff, a pompom. { color, cuff, pompom: false }
function beanie({ part, toon, R, o }) {
  const color = o.color ?? '#3f8fd9', g = new THREE.Group();
  g.add(part(dome(R, 1.07), toon(color)));
  const cuff = part(new THREE.TorusGeometry(R * 1.02, R * 0.1, 10, 36), toon(o.cuff ?? darker(color, 0.8)));
  cuff.rotation.x = Math.PI / 2;
  g.add(cuff);
  if (o.pompom !== false) g.add(at(part(new THREE.SphereGeometry(R * 0.2, 16, 12), toon('#ffffff')), 0, R * 1.12, 0));
  return HEAD(g, V(0, R * 0.26, -R * 0.06), E(-0.28, 0, 0));
}

// Nón rơm (straw hat): a wide flat brim, a round crown, a ribbon. { color, ribbon }
function strawHat({ part, toon, R, o }) {
  const color = o.color ?? '#e6c673', g = new THREE.Group();
  const brim = part(new THREE.CylinderGeometry(R * 1.55, R * 1.55, R * 0.06, 40), toon(color));
  const crown = part(new THREE.SphereGeometry(R * 0.8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(color));
  crown.position.y = R * 0.03;
  const ribbon = part(new THREE.CylinderGeometry(R * 0.81, R * 0.82, R * 0.14, 28), toon(o.ribbon ?? '#c0392b'), { outline: false });
  ribbon.position.y = R * 0.1;
  g.add(brim, crown, ribbon);
  return HEAD(g, V(0, R * 0.76, -R * 0.02), E(-0.14, 0, 0));
}

// Mũ chóp (top hat): a tall crown, a thin brim, a band. { color, band }
function topHat({ part, toon, R, o }) {
  const color = o.color ?? '#1d1d24', g = new THREE.Group();
  g.add(part(new THREE.CylinderGeometry(R * 1.1, R * 1.1, R * 0.07, 32), toon(color)));
  g.add(at(part(new THREE.CylinderGeometry(R * 0.62, R * 0.66, R * 0.86, 28), toon(color)), 0, R * 0.46, 0));
  g.add(at(part(new THREE.CylinderGeometry(R * 0.67, R * 0.67, R * 0.14, 28), toon(o.band ?? '#c0182f'), { outline: false }), 0, R * 0.12, 0));
  return HEAD(g, V(0, R * 0.9, -R * 0.02), E(-0.1, 0, 0));
}

// Vương miện (crown): a gold ring, five points, a jewel. { color, jewel }
function crown({ part, toon, R, o }) {
  const gold = toon(o.color ?? '#f2c94c'), g = new THREE.Group();
  g.add(part(new THREE.CylinderGeometry(R * 0.56, R * 0.5, R * 0.2, 28), gold));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    g.add(at(part(new THREE.ConeGeometry(R * 0.11, R * 0.26, 4), gold), Math.sin(a) * R * 0.5, R * 0.22, Math.cos(a) * R * 0.5));
    g.add(at(part(new THREE.SphereGeometry(R * 0.05, 8, 6), toon('#ffffff'), { outline: false }), Math.sin(a) * R * 0.5, R * 0.37, Math.cos(a) * R * 0.5));
  }
  g.add(at(part(new THREE.SphereGeometry(R * 0.07, 10, 8), toon(o.jewel ?? '#e63946'), { outline: false }), 0, 0, R * 0.54));
  return HEAD(g, V(0, R * 0.97, -R * 0.04), E(-0.18, 0, 0));
}

// Mũ cao bồi (cowboy hat): a wide brim curled up at the sides, a dented crown. { color, band }
function cowboyHat({ part, toon, R, o }) {
  const color = o.color ?? '#9a6b3f', g = new THREE.Group();
  const brim = part(new THREE.CylinderGeometry(R * 1.45, R * 1.45, R * 0.05, 36), toon(color));
  brim.scale.set(1, 1, 0.82);
  g.add(brim);
  g.add(at(part(new THREE.CylinderGeometry(R * 0.5, R * 0.68, R * 0.62, 24), toon(color)), 0, R * 0.32, 0));
  g.add(at(part(new THREE.CylinderGeometry(R * 0.69, R * 0.7, R * 0.1, 24), toon(o.band ?? darker(color, 0.55)), { outline: false }), 0, R * 0.08, 0));
  for (const s of [-1, 1]) { // brim sides curl up
    const curl = part(new THREE.CylinderGeometry(R * 0.16, R * 0.16, R * 0.05, 12), toon(color), { outline: false });
    curl.rotation.z = s * 0.5;
    g.add(at(curl, s * R * 1.3, R * 0.07, 0));
  }
  return HEAD(g, V(0, R * 0.8, -R * 0.02), E(-0.1, 0, 0));
}

// Nón tai bèo (bucket hat): a soft sloping crown and a short drooping brim. { color }
function bucketHat({ part, toon, R, o }) {
  const color = o.color ?? '#7fb069', g = new THREE.Group();
  g.add(at(part(new THREE.CylinderGeometry(R * 0.82, R * 1.0, R * 0.52, 28), toon(color)), 0, R * 0.26, 0));
  g.add(part(new THREE.CylinderGeometry(R * 1.3, R * 1.1, R * 0.07, 32), toon(darker(color, 0.85))));
  g.add(at(part(new THREE.SphereGeometry(R * 0.82, 20, 8, 0, Math.PI * 2, 0, Math.PI / 4), toon(color), { outline: false }), 0, R * 0.34, 0));
  return HEAD(g, V(0, R * 0.62, -R * 0.02), E(-0.12, 0, 0));
}

// Nón sinh nhật (party hat): a striped cone, a pompom. { color, stripe }
function partyHat({ part, toon, R, o }) {
  const color = o.color ?? '#ff6fa3', g = new THREE.Group();
  g.add(at(part(new THREE.ConeGeometry(R * 0.5, R * 1.05, 24), toon(color)), 0, R * 0.52, 0));
  for (const y of [0.22, 0.5]) {
    const k = 1 - y / 1.05;
    g.add(at(part(new THREE.TorusGeometry(R * 0.5 * k + R * 0.01, R * 0.035, 6, 24), toon(o.stripe ?? '#ffe08a'), { outline: false }), 0, R * y, 0)).children.at(-1).rotation.x = Math.PI / 2;
  }
  g.add(at(part(new THREE.SphereGeometry(R * 0.13, 12, 8), toon('#ffe08a')), 0, R * 1.08, 0));
  return HEAD(g, V(0, R * 0.92, -R * 0.12), E(-0.2, 0, 0.12));
}

// Tai nghe (headphones): a band over the head, a cup over each ear. { color, cups }
function headphones({ part, toon, R, o }) {
  const g = new THREE.Group(), color = o.color ?? '#2b2b30';
  g.add(part(new THREE.TorusGeometry(R * 1.08, R * 0.05, 8, 40, Math.PI), toon(color), { outline: false }));
  for (const s of [-1, 1]) {
    const cup = part(new THREE.CylinderGeometry(R * 0.28, R * 0.28, R * 0.2, 20), toon(o.cups ?? '#e63946'));
    cup.rotation.z = Math.PI / 2;
    g.add(at(cup, s * R * 1.1, 0, 0));
  }
  return HEAD(g, V(0, R * 0.05, -R * 0.06), E(0, 0, 0));
}

// Kính râm (sunglasses): dark lenses, a thin frame. { color (frame), lens, shape: 'round' | 'square', up }
// `up` pushes them onto the forehead; a bird (its beak is the mouth) gets that by default so they don't cover it.
function sunglasses({ part, toon, R, o, species }) {
  const frame = toon(o.color ?? '#15151a'), lens = toon(o.lens ?? '#1a1a22'), g = new THREE.Group();
  for (const s of [-1, 1]) {
    const l = part(new THREE.CylinderGeometry(R * 0.27, R * 0.27, R * 0.04, o.shape === 'square' ? 4 : 28), lens);
    l.rotation.x = Math.PI / 2;
    if (o.shape === 'square') l.rotation.y = Math.PI / 4;
    l.scale.x = 1.1;
    g.add(at(l, s * R * 0.44, 0, 0));
    const arm = part(new THREE.CylinderGeometry(R * 0.025, R * 0.025, R * 0.55, 6), frame, { outline: false });
    arm.rotation.x = Math.PI / 2;
    g.add(at(arm, s * R * 0.74, R * 0.02, -R * 0.33));
  }
  g.add(at(part(new THREE.BoxGeometry(R * 0.2, R * 0.05, R * 0.04), frame, { outline: false }), 0, R * 0.05, 0));
  const up = o.up ?? species?.face?.mouth === false;
  return up ? HEAD(g, V(0, R * 0.46, R * 0.9), E(-0.5, 0, 0)) : HEAD(g, V(0, -R * 0.08, R * 0.99), E(-0.06, 0, 0));
}

// Vòng hoa (flower crown): a green ring set with flowers. { color (flowers: one or a list) }
function flowerCrown({ part, toon, R, o }) {
  const g = new THREE.Group();
  const ring = part(new THREE.TorusGeometry(R * 1.01, R * 0.05, 6, 36), toon('#4f9d55'), { outline: false });
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  const colors = [].concat(o.color ?? ['#ff6fa3', '#ffffff', '#ffd23f', '#a259ff']);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, x = Math.sin(a) * R * 1.02, z = Math.cos(a) * R * 1.02;
    g.add(at(part(new THREE.SphereGeometry(R * 0.14, 10, 8), toon(colors[i % colors.length])), x, 0, z));
    g.add(at(part(new THREE.SphereGeometry(R * 0.05, 8, 6), toon('#ffe08a'), { outline: false }), x * 1.09, 0, z * 1.09));
  }
  return HEAD(g, V(0, R * 0.36, 0), E(-0.3, 0, 0));
}

// Things on the body (the trunk's frame).
// Khăn quàng (scarf): a thick ring round the neck and a long tail over the chest. { color, stripe }
function scarf({ part, toon, o }) {
  const color = o.color ?? '#d62828', g = new THREE.Group();
  const ring = part(new THREE.TorusGeometry(0.086, 0.02, 8, 28), toon(color), { outline: false });
  ring.rotation.x = Math.PI / 2 - 0.12;
  g.add(at(ring, 0, 0.452, 0.006));
  const tail = part(rounded(0.045, 0.15, 0.016, 0.006), toon(color));
  g.add(at(tail, 0.05, 0.37, 0.112)).children.at(-1).rotation.z = -0.08;
  g.add(at(part(rounded(0.045, 0.012, 0.018, 0.004), toon(o.stripe ?? '#ffffff'), { outline: false }), 0.05, 0.33, 0.113));
  return { object: g, slot: 'body', rest: { position: V(0, 0, 0), rotation: E(0, 0, 0) } };
}

// Khăn rằn (the Mekong's checked scarf) round the neck. { scarfA, scarfB }
function khanRan({ part, toon, o }) {
  const mat = toon(null, checkCloth(o.scarfA, o.scarfB)), g = new THREE.Group();
  const ring = part(new THREE.TorusGeometry(0.085, 0.015, 8, 28), mat, { outline: false });
  ring.rotation.x = Math.PI / 2 - 0.12;
  g.add(at(ring, 0, 0.455, 0.004));
  g.add(at(part(new THREE.BoxGeometry(0.04, 0.1, 0.012), mat), 0.045, 0.4, 0.105)).children.at(-1).rotation.set(0.12, 0, -0.1);
  return { object: g, slot: 'body', rest: { position: V(0, 0, 0), rotation: E(0, 0, 0) } };
}

// Nơ cổ (bow tie) under the chin. { color }
function bowtie({ part, toon, o }) {
  const mat = toon(o.color ?? '#c0182f'), g = new THREE.Group();
  for (const s of [-1, 1]) {
    const w = part(new THREE.ConeGeometry(0.022, 0.04, 4), mat);
    w.rotation.z = s * Math.PI / 2;
    w.scale.z = 0.5;
    g.add(at(w, s * 0.02, 0.447, 0.108));
  }
  g.add(at(part(new THREE.SphereGeometry(0.011, 10, 8), toon(darker(o.color ?? '#c0182f')), { outline: false }), 0, 0.447, 0.112));
  return { object: g, slot: 'body', rest: { position: V(0, 0, 0), rotation: E(0, 0, 0) } };
}

// Dây chuyền (necklace): pearls on the chest, a gem in front. { color (pearls), gem }
function necklace({ part, toon, o }) {
  const g = new THREE.Group(), pearl = toon(o.color ?? '#fbf3e6');
  for (let i = 0; i < 15; i++) {
    const a = -1.25 + (i / 14) * 2.5;
    g.add(at(part(new THREE.SphereGeometry(0.008, 8, 6), pearl, { outline: false }), Math.sin(a) * 0.112, 0.455 - 0.03 * Math.cos(a), Math.cos(a) * 0.112));
  }
  g.add(at(part(new THREE.SphereGeometry(0.014, 10, 8), toon(o.gem ?? '#3fb6e8')), 0, 0.41, 0.116));
  return { object: g, slot: 'body', rest: { position: V(0, 0, 0), rotation: E(0, 0, 0) } };
}

// Túi đeo chéo (a crossbody bag): a strap from the shoulder to the hip, a bag on the hip. { color }
function shoulderBag({ part, toon, o }) {
  const color = o.color ?? '#3fa796', g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([V(-0.07, 0.462, 0.03), V(-0.02, 0.4, 0.112), V(0.06, 0.3, 0.12), V(0.128, 0.235, 0.06), V(0.135, 0.22, 0)]);
  g.add(part(new THREE.TubeGeometry(curve, 24, 0.008, 6), toon(darker(color)), { outline: false }));
  g.add(at(part(rounded(0.05, 0.095, 0.12, 0.018), toon(color)), 0.142, 0.19, 0.0));
  g.add(at(part(new THREE.SphereGeometry(0.011, 8, 6), toon('#f2c94c'), { outline: false }), 0.171, 0.2, 0.0));
  return { object: g, slot: 'body', rest: { position: V(0, 0, 0), rotation: E(0, 0, 0) } };
}

// Đồng hồ (a wristwatch) round the arm above the paw. { color (strap), face, slot }
function watch({ part, toon, o }) {
  const g = new THREE.Group();
  const band = part(new THREE.TorusGeometry(0.028, 0.011, 8, 18), toon(o.color ?? '#3b3b44'), { outline: false });
  band.rotation.x = Math.PI / 2;
  g.add(band);
  const face = part(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 18), toon(o.face ?? '#e8e8ee'));
  face.rotation.x = Math.PI / 2;
  g.add(at(face, 0, 0, 0.034));
  g.add(at(part(new THREE.BoxGeometry(0.004, 0.016, 0.004), toon('#222228'), { outline: false }), 0, 0.004, 0.043)); // hands
  g.add(at(part(new THREE.BoxGeometry(0.012, 0.004, 0.004), toon('#222228'), { outline: false }), 0.004, 0, 0.043));
  return { object: g, slot: 'handL', rest: { position: V(0, 0.05, 0), rotation: E(0, 0, 0) } };
}

// Ô (an umbrella): a pole in the paw and a scalloped canopy. { color, slot }
function umbrella({ part, toon, o }) {
  const color = o.color ?? '#e63946', g = new THREE.Group();
  g.add(at(part(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 8), toon('#6b4a2f')), 0, 0.12, 0));
  const canopy = part(new THREE.SphereGeometry(0.16, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), toon(color));
  canopy.scale.y = 0.6;
  g.add(at(canopy, 0, 0.2, 0));
  g.add(at(part(new THREE.SphereGeometry(0.01, 8, 6), toon('#f2c94c'), { outline: false }), 0, 0.3, 0));
  const hook = part(new THREE.TorusGeometry(0.018, 0.006, 6, 12, Math.PI), toon('#6b4a2f'), { outline: false });
  hook.rotation.z = Math.PI;
  g.add(at(hook, -0.018, -0.03, 0));
  return { object: g, slot: 'handR', rest: { position: V(0, 0.03, 0.03), rotation: E(0, 0, 0), keep: E(0.05, 0, -0.12) } };
}

export const FASHION = {
  cap, beanie, 'straw-hat': strawHat, 'top-hat': topHat, crown, 'cowboy-hat': cowboyHat, 'bucket-hat': bucketHat,
  'party-hat': partyHat, headphones, sunglasses, 'flower-crown': flowerCrown,
  scarf, 'khan-ran': khanRan, bowtie, necklace, 'shoulder-bag': shoulderBag, watch, umbrella,
};
