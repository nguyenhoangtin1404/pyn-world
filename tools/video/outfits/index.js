// Outfits: id → ({ part, toon, col, o }) => { body, sleeve, pants? }. `o` is the script's outfit object
// ({ id, color, … any option the outfit reads }). The body of every species is the same (toon/rig.js):
// torso y 0.195…0.465 (radius 0.105 at the top, 0.125 at the bottom), shoulders at (±0.115, 0.43), arms
// 0.17 long hanging down to the paw at 0.18 under the shoulder, legs 0…0.2 at x = ±0.06.
// Returns `body` (added to the character), `sleeve` (the arm's material; null = bare fur), and `pants`
// ({ color, radius?, height? } — the legs' cloth; none = bare legs in the species' leg colour).
// Add an outfit: one function here, its name in OUTFITS, then "outfit": { "id": "…" } in a script.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvas2d, canvasTexture, extrude } from '../toon/kit.js';
import { WEAR } from './wear.js';

const TAU = Math.PI * 2;

// The default: a short tunic with two buttons ({ color, buttons: false }).
function shirt({ part, toon, o }) {
  const color = o.color ?? o.shirt ?? '#3f8fd9';
  const body = new THREE.Group();
  const torso = part(new THREE.CylinderGeometry(0.105, 0.125, 0.27, 24), toon(color));
  torso.position.y = 0.33;
  body.add(torso);
  if (o.buttons !== false) {
    for (const y of [0.3, 0.37]) {
      const b = part(new THREE.SphereGeometry(0.014, 10, 8), toon('#ffffff'), { outline: false });
      b.position.set(0, y, 0.112);
      body.add(b);
    }
  }
  return { body, sleeve: toon(color) };
}

// Small flowers on a cloth colour (áo dài silk): repeated across the texture so it wraps a cylinder.
function flowers(color, accent, seed = 1) {
  const { cv, c } = canvas2d(256, 256);
  c.fillStyle = color;
  c.fillRect(0, 0, 256, 256);
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 14; i++) {
    const x = rnd() * 256, y = rnd() * 256, r = 7 + rnd() * 7;
    c.fillStyle = accent;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      c.beginPath();
      c.arc(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.45, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#ffe7a0';
    c.beginPath();
    c.arc(x, y, r * 0.3, 0, TAU);
    c.fill();
  }
  const t = canvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Áo dài: fitted top, long sleeves, two long flaps (front and back) split at the sides down to the
// ankles, over wide white trousers. { color, accent (flower colour; false = plain), pants }.
function aoDai({ part, toon, o }) {
  const color = o.color ?? '#d94f6b';
  const map = o.accent === false ? null : flowers(color, o.accent ?? '#ffb3c4', 7);
  const silk = map ? toon(null, map) : toon(color);
  const body = new THREE.Group();
  const torso = part(new THREE.CylinderGeometry(0.1, 0.112, 0.27, 24), silk);
  torso.position.y = 0.33;
  body.add(torso);
  // a flap: a thin trapezoid (rounded edges keep the outline whole), flaring out a little at the hem
  const shape = new THREE.Shape();
  shape.moveTo(-0.085, 0);
  shape.lineTo(0.085, 0);
  shape.lineTo(0.105, -0.19);
  shape.quadraticCurveTo(0, -0.2, -0.105, -0.19);
  shape.closePath();
  const flapGeo = extrude(shape, 0.006, 0.004); // centred: its middle is 0.1 under the waist
  for (const side of [1, -1]) {
    const flap = part(flapGeo, silk);
    flap.position.set(0, 0.118, side * 0.118);
    flap.rotation.set(-side * 0.16, side > 0 ? 0 : Math.PI, 0); // hems flare out
    body.add(flap);
  }
  // mandarin collar peeking out under the chin
  const collar = part(new THREE.CylinderGeometry(0.06, 0.07, 0.03, 20), silk);
  collar.position.y = 0.47;
  body.add(collar);
  return { body, sleeve: silk, pants: { color: o.pants ?? '#fbfaf5', radius: 0.034 } };
}

// Yếm (dungarees) over a T-shirt: denim shorts, a bib with two straps and two gold buttons.
// { color (denim), shirt (T-shirt colour) }.
function dungarees({ part, toon, o }) {
  const denim = toon(o.color ?? '#4f7fc4'), tee = toon(o.shirt ?? '#fff3d6');
  const body = new THREE.Group();
  const torso = part(new THREE.CylinderGeometry(0.105, 0.12, 0.27, 24), tee);
  torso.position.y = 0.33;
  const waist = part(new THREE.CylinderGeometry(0.124, 0.13, 0.12, 24), denim);
  waist.position.y = 0.255;
  const bib = part(new RoundedBoxGeometry(0.13, 0.11, 0.02, 2, 0.008), denim);
  bib.position.set(0, 0.36, 0.108);
  body.add(torso, waist, bib);
  for (const s of [-1, 1]) {
    const strap = part(new THREE.TorusGeometry(0.11, 0.009, 6, 20, Math.PI), denim, { outline: false });
    strap.rotation.set(0, Math.PI / 2, 0);
    strap.position.set(s * 0.05, 0.4, 0);
    const button = part(new THREE.SphereGeometry(0.013, 10, 8), toon('#f2c94c'), { outline: false });
    button.position.set(s * 0.045, 0.4, 0.12);
    body.add(strap, button);
  }
  return { body, sleeve: tee, pants: { color: o.color ?? '#4f7fc4', radius: 0.036, height: 0.1 } };
}

// Leopard rosettes on the fur (a bengal cat's bare body: col.spot), wrapping round the torso.
function rosettes(col) {
  const { cv, c } = canvas2d(512, 192);
  c.fillStyle = col.fur;
  c.fillRect(0, 0, 512, 192);
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 34; i++) {
    const x = rnd() * 512, y = rnd() * 192, r = 10 + rnd() * 8;
    c.fillStyle = col.spot;
    c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0, TAU); c.fill();
    c.strokeStyle = col.furDark;
    c.lineWidth = 5;
    c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0.3, TAU - 0.6); c.stroke();
  }
  const t = canvasTexture(cv);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

// No clothes: the body in the species' fur with a lighter belly (birds, or a mascot look). { belly: false }
function bare({ part, toon, col, o }) {
  const body = new THREE.Group();
  const torso = part(new THREE.CylinderGeometry(0.105, 0.125, 0.27, 24), col.spot ? toon(null, rosettes(col)) : toon(col.fur));
  torso.position.y = 0.33;
  body.add(torso);
  if (o.belly !== false) {
    const belly = part(new THREE.SphereGeometry(0.1, 20, 14), toon(col.belly ?? col.muzzle), { outline: false });
    belly.scale.set(0.85, 1.1, 0.35);
    belly.position.set(0, 0.31, 0.088);
    body.add(belly);
  }
  return { body, sleeve: null };
}

// wear.js: tee, office, student, doctor, chef, police, teacher, athlete, artist, scientist, cardigan, onesie.
export const OUTFITS = { shirt, 'ao-dai': aoDai, dungarees, bare, ...WEAR };
