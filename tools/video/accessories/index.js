// Accessories a character can wear or hold: id → ({ part, toon, R, col, o }) => { object, slot, rest }.
// R = the head radius (sizes follow it, so one hat fits every species); `o` = the script's entry
// ({ "id": "phone", "color": "#…" } — a bare "phone" gives {}).
// slot: 'head' (default), 'body', 'handL' / 'handR' (positions from the paw; L = the
// character's left = the right of the screen). `rest` = { position, rotation, keep? } is where it sits;
// a scene can animate it away and put it back (the nón lá blown off in scenes/meo-non-la.js). For a hand,
// `keep` holds the rotation relative to the body whatever the arm does (a bag hangs straight down);
// `aim: 'head'` turns its +z side to the owner's face (a phone screen).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvas2d, canvasTexture, toonRamp } from '../toon/kit.js';
import { GEAR } from './gear.js';
import { FASHION } from './fashion.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Euler(x, y, z);
const rounded = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
const darker = (hex, k = 0.72) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

// Nón lá: a wide shallow cone with the rings of its leaf layers.
function nonLa({ part, R }) {
  const { cv, c } = canvas2d(64, 256);
  c.fillStyle = '#efd79a';
  c.fillRect(0, 0, 64, 256);
  c.fillStyle = '#c9a85e';
  for (let y = 30; y < 256; y += 38) c.fillRect(0, y, 64, 5);
  const mat = new THREE.MeshToonMaterial({ map: canvasTexture(cv), gradientMap: toonRamp(), side: THREE.DoubleSide });
  const object = part(new THREE.ConeGeometry(R * 1.44, R * 0.76, 48, 1, true), mat);
  return { object, slot: 'head', rest: { position: V(0, R * 1.12, -R * 0.16), rotation: E(-0.3, 0, 0) } };
}

// Nón bảo hiểm (scooter helmet): half sphere with a short brim. { color }
function helmet({ part, toon, R, o }) {
  const color = o.color ?? '#2f5fb3';
  const g = new THREE.Group();
  g.add(part(new THREE.SphereGeometry(R * 1.04, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), toon(color)));
  const brim = part(new THREE.CylinderGeometry(R * 0.5, R * 0.5, 0.012, 24, 1, false, -0.9, 1.8), toon(darker(color)));
  brim.position.set(0, 0, R * 0.62);
  g.add(brim);
  return { object: g, slot: 'head', rest: { position: V(0, R * 0.25, -R * 0.05), rotation: E(-0.2, 0, 0) } };
}

// Ba lô (backpack) on the back: a rounded bag, a front pocket, a flap, straps over the shoulders. { color }
function backpack({ part, toon, o }) {
  const color = o.color ?? '#f2a23a', dark = toon(darker(color)), main = toon(color);
  const g = new THREE.Group();
  const bag = part(rounded(0.2, 0.22, 0.1, 0.035), main);
  bag.position.set(0, 0.34, -0.175);
  const pocket = part(rounded(0.13, 0.09, 0.04, 0.018), dark);
  pocket.position.set(0, 0.3, -0.235);
  const flap = part(rounded(0.19, 0.07, 0.11, 0.03), dark);
  flap.position.set(0, 0.43, -0.178);
  g.add(bag, pocket, flap);
  for (const s of [-1, 1]) { // over the shoulder, down the chest
    const curve = new THREE.CatmullRomCurve3([V(s * 0.06, 0.43, -0.13), V(s * 0.075, 0.468, -0.02), V(s * 0.075, 0.44, 0.09), V(s * 0.07, 0.3, 0.12)]);
    g.add(part(new THREE.TubeGeometry(curve, 20, 0.011, 6), dark, { outline: false }));
  }
  return { object: g, slot: 'body', rest: { position: V(0, 0, 0), rotation: E(0, 0, 0) } };
}

// Túi xách (handbag) hanging from a paw by its handle. { color, slot: 'handL' | 'handR' }
function handbag({ part, toon, o }) {
  const color = o.color ?? '#c0392b';
  const g = new THREE.Group();
  const handle = part(new THREE.TorusGeometry(0.04, 0.007, 8, 20, Math.PI), toon(darker(color, 0.6)), { outline: false });
  handle.position.y = -0.045;
  const bag = part(rounded(0.13, 0.1, 0.05, 0.02), toon(color));
  bag.position.y = -0.095;
  const clasp = part(new THREE.SphereGeometry(0.01, 10, 8), toon('#f2c94c'), { outline: false });
  clasp.position.set(0, -0.07, 0.027);
  g.add(handle, bag, clasp);
  return { object: g, slot: 'handL', rest: { position: V(0, 0.03, 0), rotation: E(0, 0, 0), keep: E(0, 0, 0) } };
}

// Điện thoại (phone) in a paw, its screen turned to its owner's face whatever the pose (`aim: 'head'`):
// the camera sees its back and lens.
// { color (case), screen: 'chat' | 'photo' } — pose "phone" looks at it, "selfie" holds it up.
function phone({ part, toon, o }) {
  const color = o.color ?? '#ff7eb6';
  const g = new THREE.Group();
  const body = part(rounded(0.06, 0.11, 0.012, 0.008), toon(color));
  const { cv, c } = canvas2d(128, 236);
  const sky = c.createLinearGradient(0, 0, 0, 236);
  sky.addColorStop(0, '#7fd4ff');
  sky.addColorStop(1, '#c79bff');
  c.fillStyle = sky;
  c.fillRect(0, 0, 128, 236);
  c.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 4; i++) c.fillRect(i % 2 ? 40 : 12, 40 + i * 44, 76, 28); // chat bubbles
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.094), new THREE.MeshBasicMaterial({ map: canvasTexture(cv) }));
  screen.position.z = 0.0065; // +z: aimed at the face (Object3D.lookAt turns +z to the target)
  const lens = part(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 14), toon('#222228'), { outline: false });
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0.015, 0.035, -0.007);
  g.add(body, screen, lens);
  return { object: g, slot: 'handR', rest: { position: V(0, -0.01, 0.03), rotation: E(0, 0, 0), aim: 'head' } };
}

// gear.js: glasses, goggles, chef-hat, police-cap, beret, headband, bow, pacifier, book, brush, flask, cane.
// fashion.js: cap, beanie, straw-hat, top-hat, crown, cowboy-hat, bucket-hat, party-hat, headphones, sunglasses,
// flower-crown, scarf, khan-ran, bowtie, necklace, shoulder-bag, watch, umbrella.
export const ACCESSORIES = { 'non-la': nonLa, helmet, backpack, handbag, phone, ...GEAR, ...FASHION };
