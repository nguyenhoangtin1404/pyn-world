// More clothes (same recipe as DRESS in wear.js: a painted torso, sleeves, trousers or a skirt, an optional 3D bit):
// street wear (hoodie, jacket, sweater), weather (raincoat), night (pajamas), dressy (tuxedo, sundress), work
// (waiter, apron, hotel, farmer), the Mekong (áo bà ba with a khăn rằn), and swimwear.
// Paint on a 512×192 canvas: x 256 = the chest's middle (128…384 visible from the front), y 0 = the shoulders.
import * as THREE from 'three';
import { canvas2d, canvasTexture } from '../toon/kit.js';
import { buttons, collar, darker, dot, line, makeWear, pocket, poly, rect } from './wear.js';

const TAU = Math.PI * 2;

// Khăn rằn: a checked cotton scarf of the Mekong (white and dark checks), round the neck with two tails.
export function checkCloth(a = '#f4f1e6', b = '#3d4a3a') {
  const { cv, c } = canvas2d(64, 64);
  rect(c, 0, 0, 64, 64, a);
  c.fillStyle = b;
  for (let i = 0; i < 4; i++) { c.fillRect(i * 16, 0, 8, 64); c.fillRect(0, i * 16, 64, 8); }
  const t = canvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function neckScarf({ part, toon, o }) {
  const mat = toon(null, checkCloth(o.scarfA, o.scarfB));
  const g = new THREE.Group();
  const ring = part(new THREE.TorusGeometry(0.083, 0.014, 8, 28), mat, { outline: false });
  ring.rotation.x = Math.PI / 2 - 0.12;
  ring.position.set(0, 0.455, 0.004);
  g.add(ring);
  const tail = part(new THREE.BoxGeometry(0.04, 0.1, 0.012), mat);
  tail.position.set(0.045, 0.4, 0.105);
  tail.rotation.set(0.12, 0, -0.1);
  g.add(tail);
  return g;
}

// A hood bunched behind the neck (hoodie, raincoat).
function hood({ part, toon, o, color }) {
  const h = part(new THREE.TorusGeometry(0.075, 0.03, 10, 24), toon(color ?? o.color), { outline: true });
  h.rotation.x = Math.PI / 2 - 0.5;
  h.position.set(0, 0.445, -0.045);
  return h;
}

// Áo bông / hoodie: a pocket, drawstrings, a hood behind. { color, pants }
// Tuxedo / waiter etc. below.
const FASHION = {
  hoodie: { base: '#8f8fd8', sleeve: true, pants: { color: '#3b4252', radius: 0.036 },
    paint(c, o) {
      const dark = darker(o.color ?? '#8f8fd8', 0.78);
      poly(c, dark, [214, 0], [298, 0], [256, 26]); // the neck opening
      for (const s of [-1, 1]) line(c, '#f4f4f4', 4, [256 + s * 14, 18], [256 + s * 17, 76]);
      for (const s of [-1, 1]) dot(c, 256 + s * 17, 80, 4, '#f4f4f4');
      poly(c, dark, [172, 120], [340, 120], [356, 184], [156, 184]); // kangaroo pocket
      line(c, darker(o.color ?? '#8f8fd8', 0.6), 2, [172, 120], [156, 184]);
      line(c, darker(o.color ?? '#8f8fd8', 0.6), 2, [340, 120], [356, 184]);
    },
    extra: (a) => hood({ ...a, color: darker(a.o.color ?? '#8f8fd8', 0.9) }) },
  jacket: { base: '#6b4f3a', sleeve: true, pants: { color: '#2e3442', radius: 0.035 },
    paint(c, o) {
      const dark = darker(o.color ?? '#6b4f3a', 0.7);
      collar(c, dark, '#00000044');
      line(c, '#c9ccd2', 4, [256, 24], [256, 192]); // zip
      for (let y = 30; y < 190; y += 12) rect(c, 252, y, 8, 3, '#8a8f99');
      dot(c, 256, 26, 5, '#d8dbe0');
      for (const x of [196, 316]) { line(c, dark, 3, [x - 22, 96], [x + 22, 96]); line(c, dark, 3, [x - 22, 96], [x - 20, 138]); line(c, dark, 3, [x + 22, 96], [x + 20, 138]); }
      rect(c, 0, 176, 512, 16, dark);
    } },
  sweater: { base: '#e07a5f', sleeve: true, pants: { color: '#4a4f66', radius: 0.035 },
    paint(c, o) {
      const dark = darker(o.color ?? '#e07a5f', 0.8);
      for (let y = 22; y < 192; y += 18) line(c, dark, 3, [0, y], [512, y]);
      rect(c, 128, 70, 256, 22, o.stripe ?? '#f4e3b0'); rect(c, 128, 100, 256, 8, o.stripe ?? '#f4e3b0');
      rect(c, 0, 0, 512, 22, darker(o.color ?? '#e07a5f', 0.85)); // roll neck
    },
    extra({ part, toon, o }) {
      const ring = part(new THREE.CylinderGeometry(0.082, 0.088, 0.04, 22), toon(darker(o.color ?? '#e07a5f', 0.85)));
      ring.position.y = 0.468;
      return ring;
    } },
  raincoat: { base: '#f2c94c', sleeve: true, pants: { color: '#f2c94c', radius: 0.036 },
    paint(c, o) {
      const dark = darker(o.color ?? '#f2c94c', 0.75);
      collar(c, dark, '#00000033');
      line(c, dark, 2, [256, 28], [256, 192]);
      buttons(c, 256, [60, 96, 132, 168], '#f7f7f7', 7);
      for (const x of [186, 326]) { rect(c, x - 26, 110, 52, 44, dark); rect(c, x - 28, 106, 56, 10, darker(o.color ?? '#f2c94c', 0.6)); }
      line(c, '#ffffff66', 5, [150, 20], [162, 60]); // a shine
    },
    extra: (a) => hood({ ...a, color: darker(a.o.color ?? '#f2c94c', 0.82) }) },
  pajamas: { base: '#9fc5e8', sleeve: true, pants: { color: '#9fc5e8', radius: 0.037 },
    paint(c, o) {
      const dark = darker(o.color ?? '#9fc5e8', 0.82);
      for (let x = 0; x < 512; x += 36) rect(c, x, 0, 12, 192, dark);
      collar(c, '#ffffff', '#00000030');
      buttons(c, 256, [56, 92, 128, 164], '#ffffff', 5);
      c.fillStyle = '#f2c94c'; // a moon
      c.beginPath(); c.arc(318, 84, 22, 0, TAU); c.fill();
      c.fillStyle = o.color ?? '#9fc5e8';
      c.beginPath(); c.arc(328, 78, 19, 0, TAU); c.fill();
      for (const [x, y] of [[190, 70], [210, 120], [160, 140]]) dot(c, x, y, 5, '#f2c94c');
    } },
  tuxedo: { base: '#1c1c22', sleeve: true, pants: { color: '#1c1c22', radius: 0.035 },
    paint(c, o) {
      poly(c, '#ffffff', [218, 0], [294, 0], [256, 150]);
      for (const s of [-1, 1]) { poly(c, o.lapel ?? '#2d2d36', [256 + s * 6, 130], [256 + s * 54, 0], [256 + s * 34, 0], [256 + s * 20, 60]); }
      buttons(c, 256, [60, 96, 132], '#cfd2d8', 4);
      poly(c, o.bow ?? '#c0182f', [256, 8], [226, -2], [226, 22]); poly(c, o.bow ?? '#c0182f', [256, 8], [286, -2], [286, 22]);
      dot(c, 256, 8, 6, darker(o.bow ?? '#c0182f', 0.7));
      rect(c, 312, 104, 20, 3, '#ffffff'); // a pocket square
    } },
  waiter: { base: '#ffffff', sleeve: true, pants: { color: '#1f1f26', radius: 0.035 },
    paint(c, o) {
      const vest = o.vest ?? '#26262e';
      poly(c, vest, [196, 0], [316, 0], [304, 192], [208, 192]);
      poly(c, '#ffffff', [230, 0], [282, 0], [256, 46]);
      poly(c, o.bow ?? '#1a1a20', [256, 8], [232, 0], [232, 18]); poly(c, o.bow ?? '#1a1a20', [256, 8], [280, 0], [280, 18]);
      buttons(c, 256, [66, 104, 142], '#c9a64a', 5);
      line(c, '#00000055', 2, [256, 50], [256, 192]);
    } },
  apron: { base: '#e8dcc2', sleeve: true, pants: { color: '#3c4454', radius: 0.034 },
    paint(c, o) {
      const ap = o.apron ?? '#2f7d6d';
      poly(c, ap, [196, 22], [316, 22], [336, 192], [176, 192]);
      line(c, ap, 5, [196, 22], [172, 0]); line(c, ap, 5, [316, 22], [340, 0]); // straps
      pocket(c, 256, 124, darker(ap, 0.8), darker(ap, 0.6));
      rect(c, 234, 40, 44, 22, '#ffffff'); // a name tag
      rect(c, 240, 48, 32, 3, '#9aa0a8'); rect(c, 240, 55, 22, 3, '#9aa0a8');
    } },
  hotel: { base: '#b3222f', sleeve: true, pants: { color: '#1f1f26', radius: 0.035 },
    paint(c, o) {
      const gold = '#e0b840';
      poly(c, '#ffffff', [236, 0], [276, 0], [256, 30]);
      for (const x of [226, 286]) buttons(c, x, [50, 84, 118, 152], gold, 5);
      line(c, gold, 3, [256, 28], [256, 192]);
      rect(c, 0, 0, 512, 6, gold);
      rect(c, 296, 56, 40, 24, '#00000022'); rect(c, 300, 62, 32, 4, gold);
      c.fillStyle = o.color ?? '#b3222f';
    },
    extra({ part, toon }) { // gold shoulder cord
      const cord = part(new THREE.TorusGeometry(0.075, 0.006, 6, 20, Math.PI * 1.1), toon('#e0b840'), { outline: false });
      cord.rotation.set(Math.PI / 2 - 0.6, 0, 0.5);
      cord.position.set(-0.01, 0.43, 0.06);
      return cord;
    } },
  farmer: { base: '#5a6b3a', sleeve: true, pants: { color: '#6b5444', radius: 0.036 },
    paint(c) {
      line(c, '#00000033', 3, [210, 0], [256, 30], [302, 0]);
      for (let y = 40; y < 190; y += 24) { line(c, '#ffffff22', 2, [0, y], [512, y]); }
      rect(c, 200, 110, 60, 36, '#4a5a2e'); line(c, '#3a4724', 2, [200, 110], [260, 110]);
      for (const [x, y] of [[300, 60], [330, 140], [180, 60]]) dot(c, x, y, 7, '#7d8f55');
    } },
  'ao-ba-ba': { base: '#26262a', sleeve: true, pants: { color: '#26262a', radius: 0.035 },
    paint(c) {
      line(c, '#00000066', 3, [226, 0], [256, 30], [286, 0]);
      buttons(c, 238, [44, 84, 124, 164], '#d8c68a', 4);
      line(c, '#ffffff22', 2, [256, 30], [236, 192]);
      rect(c, 300, 112, 40, 36, '#1c1c20'); line(c, '#ffffff22', 2, [300, 112], [340, 112]);
    },
    extra: neckScarf },
  sundress: { base: '#f7b6c9', sleeve: false, pants: { radius: 0.034 }, skirtDefault: '#f7b6c9',
    paint(c, o) {
      const dark = darker(o.color ?? '#f7b6c9', 0.8);
      for (const x of [150, 210, 290, 350, 400]) for (const y of [60, 120, 170]) { dot(c, x + ((y / 60) % 2) * 20, y, 7, '#ffffff'); dot(c, x + ((y / 60) % 2) * 20, y, 3, '#f2c94c'); }
      line(c, dark, 4, [128, 8], [256, 40], [384, 8]);
      for (const x of [128, 384]) rect(c, x - 6, 0, 12, 192, o.strap ?? '#ffffff');
      rect(c, 0, 168, 512, 24, dark);
    } },
  swimwear: { base: '#2ab7ca', sleeve: false, pants: { color: '#2ab7ca', radius: 0.039, height: 0.07 },
    paint(c, o) {
      const s = o.stripe ?? '#ffffff';
      for (const y of [60, 100, 140]) rect(c, 0, y, 512, 14, s);
      for (const x of [128, 384]) rect(c, x - 6, 0, 12, 192, darker(o.color ?? '#2ab7ca', 0.75));
    } },
};

export const FASHION_WEAR = makeWear(FASHION);
