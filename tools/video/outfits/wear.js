// Everyday, school and job clothes: a torso painted with a wrap-around texture (collar, lapels, tie,
// buttons, pockets, a number…) plus a few 3D bits (a coat's skirt, a scarf knot). Cheap to add one:
// paint the front on a 512×192 canvas with paint(c, o) — x 256 is the middle of the chest (128…384 is
// what the camera sees from the front), y 0 the shoulders' top (y = (0.465 − height) × 711) — and say
// the sleeves and trousers. Generic clothes, no real insignia (a police shirt has a plain star).
import * as THREE from 'three';
import { canvas2d, canvasTexture, toonRamp } from '../toon/kit.js';

const TAU = Math.PI * 2;
export const darker = (hex, k = 0.75) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

export function rect(c, x, y, w, h, color) { c.fillStyle = color; c.fillRect(x, y, w, h); }
export function dot(c, x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
export function poly(c, color, ...pts) {
  c.fillStyle = color;
  c.beginPath();
  for (const [i, [x, y]] of pts.entries()) (i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.closePath();
  c.fill();
}
export function line(c, color, w, ...pts) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  for (const [i, [x, y]] of pts.entries()) (i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.stroke();
}
export const collar = (c, color, edge = '#00000033') => { // two collar points under the chin
  for (const s of [-1, 1]) { poly(c, color, [256, 6], [256 + s * 44, 0], [256 + s * 36, 30]); line(c, edge, 2, [256, 6], [256 + s * 36, 30]); }
};
export const buttons = (c, x, ys, color, r = 5) => { for (const y of ys) dot(c, x, y, r, color); };
export const pocket = (c, x, y, color, edge) => { rect(c, x - 18, y, 36, 30, color); line(c, edge, 2, [x - 18, y], [x + 18, y]); };

// The torso: the default tunic's cylinder with the texture's middle on the chest.
function torso(part, toon, paint, base, o) {
  const { cv, c } = canvas2d(512, 192);
  rect(c, 0, 0, 512, 192, base);
  paint(c, o);
  const mesh = part(new THREE.CylinderGeometry(0.105, 0.125, 0.27, 32, 1, false, Math.PI), toon(null, canvasTexture(cv)));
  mesh.position.y = 0.33;
  return mesh;
}

// A long coat's lower half, open at the front (doctor, scientist): it hangs from the waist to the knees.
function coatSkirt(part, color, length = 0.1) {
  const mat = new THREE.MeshToonMaterial({ color, gradientMap: toonRamp(), side: THREE.DoubleSide });
  const g = new THREE.CylinderGeometry(0.126, 0.142, length, 32, 1, true, 0.35, TAU - 0.7); // the gap is at +z
  const skirt = part(g, mat);
  skirt.position.y = 0.2 - length / 2;
  return skirt;
}

export const DRESS = {
  // Áo thun + quần jean (casual): a T-shirt with a fish on it. { color, pants }
  tee: { base: '#ff8a5c', sleeve: true, pants: { color: '#3b5f8f', radius: 0.034 },
    paint(c, o) {
      line(c, darker(o.color ?? '#ff8a5c'), 6, [226, 2], [256, 18], [286, 2]); // round neck
      const f = o.print ?? '#ffffff'; // a fish
      c.fillStyle = f;
      c.beginPath(); c.ellipse(250, 92, 30, 18, 0, 0, TAU); c.fill();
      poly(c, f, [276, 92], [300, 74], [300, 110]);
      dot(c, 236, 88, 4, darker(o.color ?? '#ff8a5c', 0.5));
    } },
  // Công sở (office): a blazer over a white shirt and a tie. { color (blazer), tie, pants }
  office: { base: '#3d4a63', sleeve: true, pants: { color: '#2e3442', radius: 0.034 },
    paint(c, o) {
      poly(c, '#ffffff', [208, 0], [304, 0], [256, 118]); // the shirt in the V
      collar(c, '#ffffff', '#00000022');
      const tie = o.tie ?? '#c0392b';
      poly(c, tie, [248, 22], [264, 22], [262, 30], [270, 104], [256, 120], [242, 104], [250, 30]);
      poly(c, darker(tie), [248, 14], [264, 14], [264, 26], [248, 26]);
      const lapel = darker(o.color ?? '#3d4a63', 0.7);
      for (const s of [-1, 1]) line(c, lapel, 4, [256 + s * 48, 0], [256 + s * 22, 70], [256 + s * 6, 120]);
      buttons(c, 256, [140, 166], '#1d222c', 5);
      rect(c, 300, 128, 34, 5, lapel); rect(c, 178, 128, 34, 5, lapel); // pocket slits
    } },
  // Học sinh (student): white shirt, red scarf, navy shorts. { pants, scarf }
  student: { base: '#fbfbf7', sleeve: true, pants: { color: '#22305a', radius: 0.036, height: 0.11 },
    paint(c) {
      collar(c, '#ffffff', '#00000030');
      line(c, '#00000022', 2, [256, 30], [256, 192]);
      buttons(c, 256, [70, 110, 150], '#d8d8d0', 4);
      pocket(c, 300, 60, '#f2f2ea', '#00000030');
    },
    extra({ part, toon, o }) { // khăn quàng đỏ: a knot and two tails
      const red = toon(o.scarf ?? '#d62828');
      const g = new THREE.Group();
      const ring = part(new THREE.TorusGeometry(0.083, 0.012, 8, 28), red, { outline: false });
      ring.rotation.x = Math.PI / 2 - 0.15;
      ring.position.set(0, 0.455, 0.006);
      const knot = part(new THREE.SphereGeometry(0.017, 12, 8), red);
      knot.position.set(0, 0.425, 0.098);
      g.add(ring, knot);
      for (const s of [-1, 1]) {
        const tail = part(new THREE.ConeGeometry(0.018, 0.075, 3), red, { outline: false });
        tail.position.set(s * 0.016, 0.385, 0.108);
        tail.rotation.set(0.25, 0, Math.PI + s * 0.25);
        g.add(tail);
      }
      return g;
    } },
  // Bác sĩ (doctor): an open white coat over blue scrubs, a pen, a stethoscope. { scrubs }
  doctor: { base: '#fafcff', sleeve: true, skirt: '#fafcff', pants: { color: '#6fa8dc', radius: 0.034 },
    paint(c, o) {
      poly(c, o.scrubs ?? '#6fa8dc', [214, 0], [298, 0], [256, 90]);
      for (const s of [-1, 1]) line(c, '#c9d3df', 3, [256 + s * 46, 0], [256 + s * 14, 90], [256 + s * 10, 192]);
      pocket(c, 302, 100, '#f0f4fa', '#c9d3df');
      rect(c, 294, 92, 4, 22, '#2f6fd1'); // a pen
      line(c, '#40444c', 5, [214, 2], [222, 60], [246, 96]); // stethoscope round the neck
      line(c, '#40444c', 5, [298, 2], [290, 60], [266, 96]);
      line(c, '#40444c', 5, [246, 96], [256, 110], [256, 130]);
      dot(c, 256, 138, 10, '#b8bec8'); dot(c, 256, 138, 6, '#8a929e');
    } },
  // Đầu bếp (chef): a double-breasted white jacket, a red neckerchief. { scarf, pants }
  chef: { base: '#ffffff', sleeve: true, pants: { color: '#2b2b30', radius: 0.035 },
    paint(c, o) {
      rect(c, 196, 0, 120, 12, '#f1f1f1'); // band collar
      poly(c, o.scarf ?? '#e04848', [236, 12], [276, 12], [256, 40]);
      line(c, '#00000022', 2, [300, 14], [292, 192]);
      for (const x of [232, 280]) buttons(c, x, [60, 98, 136], '#d0d0d0', 6);
    } },
  // Cảnh sát (police, generic): a navy shirt, pockets, a plain gold star, a belt. { color }
  police: { base: '#24345e', sleeve: true, pants: { color: '#1b2748', radius: 0.035 },
    paint(c, o) {
      const dark = darker(o.color ?? '#24345e', 0.7);
      collar(c, darker(o.color ?? '#24345e', 0.85), dark);
      line(c, dark, 2, [256, 30], [256, 170]);
      buttons(c, 256, [70, 108, 146], '#e0b840', 4);
      for (const x of [212, 300]) { rect(c, x - 20, 56, 40, 34, dark); rect(c, x - 22, 52, 44, 10, darker(o.color ?? '#24345e', 0.55)); }
      c.fillStyle = '#f2c94c'; // a five-point star over the left pocket
      c.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, a = (i / 10) * TAU - Math.PI / 2; c.lineTo(300 + Math.cos(a) * r, 36 + Math.sin(a) * r); }
      c.fill();
      rect(c, 0, 168, 512, 18, '#18181c'); rect(c, 246, 166, 20, 22, '#e0b840'); // belt
    } },
  // Giáo viên (teacher): a cardigan over a blouse; long trousers or { skirt: '#…' }. { color, blouse }
  teacher: { base: '#7fb8a4', sleeve: true, pants: { color: '#4b4f63', radius: 0.034 },
    paint(c, o) {
      rect(c, 226, 0, 60, 192, o.blouse ?? '#fff4e2');
      collar(c, o.blouse ?? '#fff4e2', '#00000030');
      for (const s of [-1, 1]) line(c, darker(o.color ?? '#7fb8a4', 0.7), 4, [256 + s * 30, 0], [256 + s * 30, 192]);
      buttons(c, 292, [70, 110, 150], darker(o.color ?? '#7fb8a4', 0.55), 5);
      rect(c, 190, 96, 4, 22, '#c0392b'); // a red pen in a pocket
      pocket(c, 200, 110, darker(o.color ?? '#7fb8a4', 0.9), darker(o.color ?? '#7fb8a4', 0.7));
    } },
  // Vận động viên (athlete): a sleeveless jersey with a number, shorts. { color, number, stripe }
  athlete: { base: '#e63946', sleeve: false, pants: { radius: 0.037, height: 0.075 },
    paint(c, o) {
      const stripe = o.stripe ?? '#ffffff';
      line(c, stripe, 6, [218, 2], [256, 34], [294, 2]);
      for (const x of [128, 384]) rect(c, x - 6, 0, 12, 192, stripe);
      c.fillStyle = stripe;
      c.font = 'bold 86px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(o.number ?? 10), 256, 112);
    } },
  // Họa sĩ (artist): a beige smock splashed with paint, a big pocket. { color }
  artist: { base: '#efe3c8', sleeve: true, pants: { color: '#4a4a58', radius: 0.034 },
    paint(c) {
      line(c, '#c8b48c', 5, [224, 2], [256, 24], [288, 2]);
      const splash = ['#e63946', '#f2c94c', '#3f8fd9', '#5cc46b', '#a259ff', '#ff8a5c'];
      for (let i = 0; i < 16; i++) dot(c, 150 + ((i * 97) % 220), 30 + ((i * 61) % 150), 5 + (i % 3) * 3, splash[i % splash.length]);
      rect(c, 206, 120, 100, 52, '#e2d3b2'); line(c, '#c8b48c', 3, [206, 120], [306, 120]);
    } },
  // Nhà khoa học (scientist): a buttoned lab coat over a teal shirt, pens in the pocket.
  scientist: { base: '#f7f9fb', sleeve: true, skirt: '#f7f9fb', pants: { color: '#3c4454', radius: 0.034 },
    paint(c, o) {
      poly(c, o.shirt ?? '#3aa6a0', [226, 0], [286, 0], [256, 50]);
      for (const s of [-1, 1]) line(c, '#c9d3df', 3, [256 + s * 44, 0], [256 + s * 6, 56], [256 + s * 6, 192]);
      buttons(c, 256, [80, 120, 160], '#c9d3df', 5);
      pocket(c, 210, 96, '#eef2f6', '#c9d3df');
      for (const [x, col] of [[200, '#c0392b'], [208, '#2f6fd1'], [216, '#222']]) rect(c, x, 86, 4, 18, col);
    } },
  // Áo len (cardigan, a grandparent): knitted, buttoned, a shirt collar. { color, pants }
  cardigan: { base: '#9a4a4a', sleeve: true, pants: { color: '#6b5444', radius: 0.035 },
    paint(c, o) {
      const dark = darker(o.color ?? '#9a4a4a', 0.78);
      for (let x = 132; x < 384; x += 22) line(c, dark, 2, [x, 20], [x + 6, 40], [x, 60], [x + 6, 80], [x, 100], [x + 6, 120], [x, 140], [x + 6, 160], [x, 180]);
      poly(c, '#f4efe4', [232, 0], [280, 0], [256, 34]);
      collar(c, '#f4efe4', '#00000030');
      rect(c, 250, 30, 12, 162, dark);
      buttons(c, 256, [58, 92, 126, 160], '#e8d6b0', 6);
    } },
  // Áo liền quần (a baby's onesie): soft colour, a bib with a paw print. { color }
  onesie: { base: '#ffe08a', sleeve: true, pants: { radius: 0.038 },
    paint(c) {
      c.fillStyle = '#ffffff';
      c.beginPath(); c.ellipse(256, 30, 58, 58, 0, 0, Math.PI); c.fill();
      dot(c, 256, 58, 12, '#ff9fb2');
      for (const [dx, dy] of [[-16, -12], [-6, -20], [6, -20], [16, -12]]) dot(c, 256 + dx, 58 + dy, 5, '#ff9fb2');
      buttons(c, 256, [120, 150], '#ffffff', 5);
    } },
};

export function outfit(d) {
  return ({ part, toon, col, o }) => {
    const base = o.color ?? d.base;
    const body = new THREE.Group();
    body.add(torso(part, toon, d.paint, base, o));
    if (d.skirt) body.add(coatSkirt(part, o.coat ?? d.skirt, o.length ?? 0.1));
    const skirtColor = o.skirt ?? d.skirtDefault;
    if (skirtColor) { // a skirt instead of trousers
      const s = part(new THREE.CylinderGeometry(0.125, 0.155, 0.09, 28), toon(skirtColor));
      s.position.y = 0.155;
      body.add(s);
    }
    if (d.extra) body.add(d.extra({ part, toon, col, o }));
    const pants = skirtColor ? null : { ...d.pants, color: o.pants ?? d.pants.color ?? base };
    return { body, sleeve: d.sleeve ? toon(base) : null, pants };
  };
}

export const makeWear = (table) => Object.fromEntries(Object.entries(table).map(([id, d]) => [id, outfit(d)]));
export const WEAR = makeWear(DRESS);
