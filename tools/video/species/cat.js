// Cat: round head with pointed ears, whiskers, a tail. Its look is chosen per character with
// "look" in a script's cast (or a preset in characters/cats.js), every field optional:
//   coat: tabby (orange, the default) | grey | solid | black | white | tuxedo | calico | bengal | sphynx | siamese
//   fur:  short | long (a ruff, cheek tufts, a fluffy tail) | curly (curls on the head) | none (hairless: wrinkles)
//   ears: up | fold (folded forward) | big
//   eyes: black (default) | blue | green | yellow | amber | copper | odd (blue + yellow) | "#hex" | [left, right]
//   tail: long | short (a bobtail) | fluffy
//   face: normal | round | long | flat (a flat nose)
// With no look it is exactly the first cat (Mèo Cam). A species is data + a few painters/builders for
// toon/rig.js — copy dog.js to add an animal without variants.
import * as THREE from 'three';
import { FACE_CENTER, FACE_W } from '../toon/face.js';

const TAU = Math.PI * 2;
export const EYE_COLORS = { blue: '#4aa3ff', green: '#5cc46b', yellow: '#f2c94c', amber: '#e08a2e', copper: '#c8642c' };

// Coats: colours, stripes, and what is painted on the face (mask, blaze, patches, rosettes). bengal: leopard rosettes
// (also on a bare body: col.spot, outfits/index.js); sphynx: hairless skin — fur 'none' and big ears by default.
export const COATS = {
  tabby: { colors: { fur: '#f4a64a', furDark: '#d9802c', muzzle: '#fff6e8', inner: '#f6a6b2', paw: '#fff6e8', legs: '#1b1b1f' }, stripes: true },
  grey: { colors: { fur: '#a3abb5', furDark: '#6e7783', muzzle: '#f4f4f2', inner: '#f2a3b0', paw: '#f4f4f2', legs: '#1b1b1f' }, stripes: true },
  solid: { colors: { fur: '#7d8794', furDark: '#66707c', muzzle: '#9aa3ae', inner: '#e8a0aa', paw: '#7d8794', legs: '#1b1b1f' } }, // British blue
  black: { colors: { fur: '#2c2c34', furDark: '#1e1e24', muzzle: '#3b3b45', inner: '#e08a98', paw: '#2c2c34', legs: '#141418' } },
  white: { colors: { fur: '#f8f6f1', furDark: '#e5e0d6', muzzle: '#ffffff', inner: '#f6a6b2', paw: '#ffffff', legs: '#cfc8bc' } },
  tuxedo: { colors: { fur: '#2c2c34', furDark: '#1e1e24', muzzle: '#ffffff', inner: '#e08a98', paw: '#ffffff', legs: '#141418', belly: '#ffffff' }, blaze: true },
  calico: { colors: { fur: '#fbf7f0', furDark: '#f0a050', patch: '#2c2c34', muzzle: '#ffffff', inner: '#f6a6b2', paw: '#ffffff', legs: '#cfc8bc' }, patches: true, tail: 'furDark' },
  bengal: { colors: { fur: '#e9a85c', furDark: '#4a2e1c', spot: '#b8743a', muzzle: '#fbf0dc', inner: '#e99a8a', paw: '#fbf0dc', legs: '#2a1c14', belly: '#fbf0dc' }, rosettes: true, eyes: 'green' },
  sphynx: { colors: { fur: '#ebc6b8', furDark: '#c99486', muzzle: '#f2d4c8', inner: '#e48f92', paw: '#ebc6b8', legs: '#c99486' }, hairless: true, ears: 'furDark', eyes: 'yellow' },
  siamese: { colors: { fur: '#f3e6cf', furDark: '#5a4034', mask: 'rgba(150, 110, 90, 0.75)', muzzle: '#f3e6cf', inner: '#c98f86', paw: '#5a4034', legs: '#3a2a22' }, mask: true, tail: 'furDark', ears: 'furDark', eyes: 'blue' },
};

const FACES = {
  normal: { scale: [1.08, 0.95, 1], eyeX: 64 },
  round: { scale: [1.14, 1.04, 1], eyeX: 66 },
  long: { scale: [0.96, 1.1, 0.98], eyeX: 56 },
  flat: { scale: [1.16, 0.92, 0.9], eyeX: 70, flat: true }, // Persian: flat face, nose up between the eyes
};

const TAILS = {
  long: { radius: 0.018, points: [[0, 0.25, -0.1], [0.05, 0.2, -0.2], [0.14, 0.26, -0.24], [0.18, 0.36, -0.2], [0.12, 0.4, -0.16], [0.09, 0.34, -0.17]] },
  short: { ball: 0.045, at: [0, 0.25, -0.125] },
  fluffy: { radius: [0.03, 0.05], points: [[0, 0.25, -0.1], [0.06, 0.22, -0.2], [0.15, 0.3, -0.25], [0.17, 0.42, -0.2]] },
};

function eyesOf(e, coat) {
  const v = e ?? coat.eyes;
  if (!v || v === 'black') return undefined;
  if (v === 'odd') return [EYE_COLORS.blue, EYE_COLORS.yellow];
  const one = (x) => EYE_COLORS[x] ?? x;
  return Array.isArray(v) ? v.map(one) : one(v);
}

// A sphere part on the head (fur tufts, curls).
function puff(head, part, toon, color, r, x, y, z, outline = true) {
  const p = part(new THREE.SphereGeometry(r, 14, 10), toon(color), { outline });
  p.position.set(x, y, z);
  head.add(p);
  return p;
}

const base = {
  id: 'cat',
  voice: 'cat', // tools/video/audio/voices.py
};

function variant(look = {}) {
  const pick = (table, key, what) => {
    if (key == null) return undefined;
    if (!Object.hasOwn(table, key)) throw new Error(`cat look: unknown ${what} "${key}" (known: ${Object.keys(table).join(', ')})`);
    return table[key];
  };
  const coat = pick(COATS, look.coat, 'coat') ?? COATS.tabby;
  const face = pick(FACES, look.face, 'face') ?? FACES.normal;
  const fur = look.fur ?? (coat.hairless ? 'none' : 'short');
  if (!['short', 'long', 'curly', 'none'].includes(fur)) throw new Error(`cat look: unknown fur "${fur}" (known: short, long, curly, none)`);
  const ears = look.ears ?? (fur === 'none' ? 'big' : 'up');
  if (!['up', 'fold', 'big'].includes(ears)) throw new Error(`cat look: unknown ears "${ears}" (known: up, fold, big)`);
  const tailShape = pick(TAILS, look.tail ?? (fur === 'long' ? 'fluffy' : 'long'), 'tail');
  const tail = tailShape.ball ? { ...tailShape } : { ...tailShape, color: coat.tail };
  if (fur === 'none' && !tail.ball) tail.radius = 0.012; // a hairless cat's thin "rat tail"
  if (tail.ball) tail.color = coat.tail;

  return {
    ...base,
    variant: undefined,
    look: { coat: look.coat ?? 'tabby', face: look.face ?? 'normal', fur, ears, tail: look.tail, eyes: look.eyes },
    colors: { ...coat.colors },
    head: { radius: 0.25, scale: face.scale },
    face: { eyeX: face.eyeX, iris: eyesOf(look.eyes, coat) },
    tail,

    paintBase(c, col) {
      const { x: fx, y: fy } = FACE_CENTER;
      c.fillStyle = col.fur;
      c.fillRect(0, 0, FACE_W, 512);
      if (coat.stripes) { // over the top and back of the head, on the cheeks
        c.fillStyle = col.furDark;
        for (let i = -3; i <= 3; i++) {
          const x = fx + i * 34;
          c.beginPath();
          c.moveTo(x - 12, 0);
          c.quadraticCurveTo(x, 150 - Math.abs(i) * 18, x + 12, 0);
          c.fill();
        }
        for (const bx of [0.55, 0.68, 0.81]) c.fillRect(FACE_W * bx - 14, 40, 28, 140);
        for (const s of [-1, 1]) for (const dy of [0, 26]) c.fillRect(fx + s * 150 - 30, fy - 8 + dy, 60, 12);
      }
      if (coat.patches) { // calico: an orange patch and a black one on the head, more round the back
        c.fillStyle = col.furDark;
        c.beginPath(); c.ellipse(fx - 95, fy - 95, 90, 70, 0.4, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(FACE_W * 0.7, 160, 110, 80, 0, 0, TAU); c.fill();
        c.fillStyle = col.patch;
        c.beginPath(); c.ellipse(fx + 110, fy - 110, 80, 60, -0.3, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(FACE_W * 0.88, 260, 80, 70, 0, 0, TAU); c.fill();
      }
      if (coat.rosettes) { // bengal: rosettes (a dark broken ring round a warmer centre) over the head, an M on the forehead
        let seed = 5;
        const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < 46; i++) {
          const x = rnd() * FACE_W, y = 20 + rnd() * 300, r = 13 + rnd() * 10;
          if (Math.abs(x - fx) < 150 && y > fy - 120) continue; // keep the face clear
          c.fillStyle = col.spot;
          c.beginPath(); c.ellipse(x, y, r, r * 0.8, rnd(), 0, TAU); c.fill();
          c.strokeStyle = col.furDark;
          c.lineWidth = 6;
          c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0.3, TAU - 0.6); c.stroke();
        }
        c.strokeStyle = col.furDark;
        c.lineWidth = 9;
        c.lineCap = 'round';
        c.beginPath(); c.moveTo(fx - 40, fy - 95); c.lineTo(fx - 22, fy - 140); c.lineTo(fx, fy - 105); c.lineTo(fx + 22, fy - 140); c.lineTo(fx + 40, fy - 95); c.stroke();
        for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(fx + sx * 100, fy - 20); c.quadraticCurveTo(fx + sx * 140, fy + 5, fx + sx * 175, fy - 5); c.stroke(); }
      }
      if (fur === 'none') { // hairless: wrinkles on the forehead and the cheeks
        c.strokeStyle = col.furDark;
        c.lineWidth = 5;
        c.lineCap = 'round';
        for (const [dy, w] of [[-150, 70], [-128, 90], [-106, 60]]) {
          c.beginPath(); c.moveTo(fx - w, fy + dy + 8); c.quadraticCurveTo(fx, fy + dy - 8, fx + w, fy + dy + 8); c.stroke();
        }
        for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(fx + sx * 120, fy + 40); c.quadraticCurveTo(fx + sx * 140, fy + 75, fx + sx * 125, fy + 110); c.stroke(); }
      }
      c.fillStyle = col.muzzle;
      c.beginPath();
      c.ellipse(fx, fy + (face.flat ? 62 : 70), face.flat ? 135 : 120, face.flat ? 70 : 62, 0, 0, TAU);
      c.fill();
      if (coat.blaze) { // tuxedo: a white stripe up the nose
        c.beginPath(); c.moveTo(fx - 22, fy - 120); c.lineTo(fx + 22, fy - 120); c.lineTo(fx + 60, fy + 30); c.lineTo(fx - 60, fy + 30); c.fill();
      }
      if (coat.mask) { // siamese: a darker mask round the nose and muzzle, soft at the edge
        const g = c.createRadialGradient(fx, fy + 62, 10, fx, fy + 62, 95);
        g.addColorStop(0, col.mask);
        g.addColorStop(0.55, col.mask);
        g.addColorStop(1, 'rgba(160, 122, 100, 0)');
        c.fillStyle = g;
        c.beginPath(); c.ellipse(fx, fy + 62, 100, 80, 0, 0, TAU); c.fill();
      }
    },

    paintDetails(c, col) {
      const ny = face.flat ? 22 : 34; // a flat face: the nose sits higher, small
      const k = face.flat ? 0.7 : 1;
      c.fillStyle = coat.mask ? '#2a1d18' : col.inner;
      c.lineWidth = 4;
      c.beginPath(); c.moveTo(-13 * k, ny); c.lineTo(13 * k, ny); c.lineTo(0, ny + 14 * k); c.closePath(); c.fill(); c.stroke();
      c.lineWidth = 3; // whiskers (light on a dark coat)
      if (col.fur === COATS.black.colors.fur || coat.blaze) c.strokeStyle = '#e8e8ee';
      for (const s of [-1, 1]) for (const kk of [-1, 0, 1]) {
        const len = fur === 'none' ? 0.35 : 1; // a hairless cat: short, sparse whiskers
        if (fur === 'none' && kk) continue;
        c.beginPath(); c.moveTo(s * 105, 62 + kk * 14); c.lineTo(s * (105 + 70 * len), 58 + kk * 24); c.stroke();
      }
    },

    ears({ head, part, toon, col, R }) {
      const outer = toon(col[coat.ears] ?? col.fur);
      for (const s of [-1, 1]) {
        const big = ears === 'big' ? 1.4 : 1, fold = ears === 'fold';
        const ear = part(new THREE.ConeGeometry((fold ? 0.07 : 0.075) * big, 0.16 * big * (fold ? 0.7 : 1), 4), fold ? toon(col[coat.ears] ?? col.furDark) : outer);
        const inner = part(new THREE.ConeGeometry(0.045 * big, 0.11 * big * (fold ? 0.6 : 1), 4), toon(col.inner), { outline: false });
        if (fold) { // small, folded forward and down over the head (Scottish fold): a rounded flap
          ear.position.set(s * 0.155, 0.25, 0.05);
          ear.rotation.set(1.0, Math.PI / 4, -s * 0.35, 'ZXY'); // square to the face, tipped forward, then out
          ear.scale.set(1, 1, 0.75);
          inner.visible = false;
        } else {
          ear.position.set(s * 0.17 * (big > 1 ? 1.08 : 1), 0.25 + (big - 1) * 0.06, 0.04);
          ear.rotation.set(0, Math.PI / 4, -s * 0.4 * (big > 1 ? 1.25 : 1));
          inner.position.set(ear.position.x, ear.position.y - 0.01, 0.075);
          inner.rotation.copy(ear.rotation);
        }
        head.add(ear, inner);
        if (fur === 'long' && !fold) { // lynx tips
          const tuft = part(new THREE.ConeGeometry(0.018, 0.06, 6), outer, { outline: false });
          tuft.position.set(s * (0.2 + (big - 1) * 0.1), 0.34 + (big - 1) * 0.12, 0.03);
          tuft.rotation.z = -s * 0.5;
          head.add(tuft);
        }
      }
      if (fur === 'long') { // a ruff round the sides and back of the neck, tufts on the cheeks
        for (let i = 0; i < 12; i++) { // all round the neck, lower under the chin (a bib) so the mouth shows
          const a = (i / 12) * TAU, front = Math.max(0, Math.cos(a));
          puff(head, part, toon, i % 2 ? col.fur : col.muzzle, 0.068, Math.sin(a) * R * 0.86, -R * (0.62 + 0.22 * front), Math.cos(a) * R * (0.86 - 0.12 * front));
        }
        for (const s of [-1, 1]) {
          const t = part(new THREE.ConeGeometry(0.035, 0.09, 8), toon(col.fur));
          t.position.set(s * R * 1.08, -R * 0.28, R * 0.15);
          t.rotation.z = s * 1.9;
          head.add(t);
        }
      }
      if (fur === 'curly') { // curls over the top and back of the head (Selkirk / Devon rex)
        for (let i = 0; i < 30; i++) {
          const h = 0.25 + 0.72 * ((i * 0.618034) % 1), a = i * 2.39996; // spread over the upper half
          const x = Math.cos(a) * Math.sqrt(1 - h * h), z = Math.sin(a) * Math.sqrt(1 - h * h);
          if (z > 0.35 && h < 0.8) continue; // keep the face clear
          puff(head, part, toon, col.fur, 0.03, x * R * 1.06, h * R * 0.96, z * R * 1.02, false);
        }
      }
    },
  };
}

const cat = {
  ...base,
  colors: COATS.tabby.colors,
  head: { radius: 0.25, scale: FACES.normal.scale },
  face: { eyeX: 64 },
  tail: TAILS.long,
  variant,
};
export default cat;
