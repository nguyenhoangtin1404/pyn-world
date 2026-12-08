// A toon character from a species file (tools/video/species/*.js): small biped body (stick legs, arms on
// shoulder pivots), big round head with a painted face, species ears and tail, an outfit
// (tools/video/outfits), accessories (tools/video/accessories), stickers and a blob shadow.
// Height ≈ 1 unit before scaling: scale the group to place it in a world.
import * as THREE from 'three';
import { PAW_Y, blobShadow, part, taperedTube, toonMaterial } from './kit.js';
import { faceAtlas } from './face.js';
import { createStickers } from './stickers.js';
import { ACCESSORIES } from '../accessories/index.js';
import { OUTFITS } from '../outfits/index.js';
import { SHOES } from '../outfits/shoes.js';
import { entry } from '../acting.js';
import { bodyOf } from './bodies.js';

export const HEAD_Y = 0.66;
export { PAW_Y };

// "accessories": ["non-la", { "id": "phone", "color": "#…" }] → [{ id, … }]
const asSpec = (x) => (typeof x === 'string' ? { id: x } : x);

/**
 * @param {object} species  a species module's default export
 * @param {{ colors?: object, outfit?: { id?: string, color?: string, [k: string]: any },
 *           accessories?: (string | { id: string, [k: string]: any })[], body?: string | object,
 *           look?: object }} [opts]  body: toon/bodies.js; look: species.variant() options (cat.js)
 */
export function buildCharacter(species, { colors = {}, outfit = {}, accessories = [], body, look } = {}) {
  if (species.variant) species = species.variant(look ?? {}); // a cat's coat, ears, eyes, tail, face…
  const col = { ...species.colors, ...colors };
  const B = bodyOf(body);
  const group = new THREE.Group();
  const toon = (c, map) => toonMaterial(c, map);

  // The body is drawn at the normal build (legs 0…0.2, torso 0.195…0.465, head at HEAD_Y) and scaled per
  // part: legs by L, the trunk (clothes, tail) by W/H/D from the hips, arms on their own, the head by K.
  const hipY = 0.2 * B.L;
  const hips = new THREE.Group(); // leans forward for an elder (stoop); everything above the legs is in it
  hips.position.y = hipY;
  hips.rotation.x = B.stoop ?? 0;
  group.add(hips);
  const trunk = new THREE.Group();
  trunk.scale.set(B.W, B.H, B.D);
  trunk.position.y = -0.2 * B.H;
  hips.add(trunk);

  const dress = entry(OUTFITS, outfit.id ?? 'shirt', 'outfit (tools/video/outfits/index.js)');
  if (typeof dress !== 'function') throw new Error(`outfit ${outfit.id} is not a builder`);
  const clothes = dress({ part, toon, col, o: outfit });
  trunk.add(clothes.body);
  const cloth = clothes.sleeve ?? toon(col.fur);
  if (B.chest) { // broad chest and shoulders, in the shirt (or fur)
    const chest = part(new THREE.SphereGeometry(0.1, 20, 14), cloth);
    chest.scale.set(1.35, 0.62, 0.95);
    chest.position.set(0, 0.42, 0.02);
    trunk.add(chest);
  }

  const legMat = toon(col.legs);
  const pants = clothes.pants && toon(clothes.pants.color);
  const shoeSpec = outfit.shoes ? (typeof outfit.shoes === 'string' ? { id: outfit.shoes } : outfit.shoes) : null;
  const shoeMake = shoeSpec && entry(SHOES, shoeSpec.id, 'shoes (tools/video/outfits/shoes.js)');
  for (const s of [-1, 1]) {
    const x = s * 0.06 * Math.min(B.W, 1.25);
    const leg = part(new THREE.CylinderGeometry(0.022 * B.legR, 0.022 * B.legR, 0.2 * B.L, 10), legMat, { outline: false });
    leg.position.set(x, 0.1 * B.L, 0);
    group.add(leg);
    if (shoeSpec) { // outfit.shoes: a shoe per foot instead of the bare paw
      const shoe = shoeMake({ part, toon, o: shoeSpec, f: Math.max(1, B.legR * 0.8) });
      shoe.position.x = x;
      group.add(shoe);
    } else {
      const foot = part(new THREE.SphereGeometry(0.04 * Math.max(1, B.legR * 0.8), 16, 10), legMat, { outline: false });
      foot.scale.set(1, 0.55, 1.4);
      foot.position.set(x, 0.02, 0.02);
      group.add(foot);
    }
    if (pants) { // trouser leg from the hip down `height`
      const h = (clothes.pants.height ?? 0.17) * B.L, r = (clothes.pants.radius ?? 0.032) * Math.max(B.legR, 0.9);
      const p = part(new THREE.CylinderGeometry(r * 0.9, r, h, 14), pants);
      p.position.set(x, hipY + 0.01 - h / 2, 0);
      group.add(p);
    }
  }
  // tail: { points, radius: r | [r at the root, r at the tip], color?: colour key or hex, tip? } — a curved tube;
  // or { ball: r, at: [x, y, z], color? } — a pompom (rabbit). Colour: col.fur unless given.
  let tail = null;
  const t = species.tail;
  if (t) {
    const mat = toon(col[t.color] ?? t.color ?? col.fur);
    if (t.ball) {
      tail = part(new THREE.SphereGeometry(t.ball, 20, 14), mat);
      tail.position.set(...t.at);
    } else {
      const [r0, r1] = Array.isArray(t.radius) ? t.radius : [t.radius, t.radius];
      tail = part(taperedTube(t.points, r0, r1, 40, 8), mat);
      if (t.tip) { // a tip of another colour (a fox's white tail end): { color, size? (× the end radius) }
        const tip = part(new THREE.SphereGeometry(r1 * (t.tip.size ?? 1.25), 16, 12), toon(col[t.tip.color] ?? t.tip.color));
        tip.position.set(...t.points.at(-1));
        tail.add(tip);
      }
    }
    trunk.add(tail);
  }
  const [armR, armL] = B.arm;
  const pawY = PAW_Y * armL;
  const arm = (s) => {
    const pivot = new THREE.Group(); // rotates (poses); the arm inside it is scaled, the paw is not squashed
    pivot.position.set(s * 0.115 * B.W, (0.43 - 0.2) * B.H, 0);
    const sleeve = part(new THREE.CylinderGeometry(0.022, 0.022, 0.17, 10), cloth);
    sleeve.scale.set(armR, armL, armR);
    sleeve.position.y = -0.085 * armL;
    const paw = part(new THREE.SphereGeometry(0.036 * Math.max(1, armR * 0.75), 16, 12), toon(col.paw));
    paw.position.y = pawY;
    const hand = new THREE.Group(); // where hand-held accessories go
    hand.position.y = pawY;
    pivot.add(sleeve, paw, hand);
    pivot.userData.hand = hand;
    hips.add(pivot);
    return pivot;
  };
  const arms = { L: arm(1), R: arm(-1) }; // L = the character's left (+x, the right of the screen)

  const head = new THREE.Group();
  const headY = 0.265 * B.H + 0.195 * B.K; // above the hips
  head.position.y = headY;
  head.scale.setScalar(B.K);
  const faces = faceAtlas(species, col);
  const faceMat = toon(null, faces.get('happy', false));
  const R = species.head.radius;
  const skull = part(new THREE.SphereGeometry(R, 48, 32), faceMat);
  skull.scale.set(...species.head.scale);
  head.add(skull);
  // ears, horns, beak: anything on the head. May return { mouth(open, expr) } for a mouth that moves in 3D
  // (a beak) instead of the painted one (species.face.mouth = false).
  const headParts = species.ears?.({ head, part, toon, col, R, taperedTube }) ?? {};
  hips.add(head);

  // Accessories go on a slot: head, body, handL / handR (the paw; `rest.keep` = its rotation relative to
  // the body whatever the arm does — a bag hangs straight down, a phone stays facing its owner).
  const slots = { head, body: trunk, handL: arms.L.userData.hand, handR: arms.R.userData.hand };
  const props = {};
  for (const spec of accessories.map(asSpec)) {
    const make = entry(ACCESSORIES, spec.id, 'accessory (tools/video/accessories/index.js)');
    if (typeof make !== 'function') throw new Error(`accessory ${spec.id} is not a builder`);
    const a = make({ part, toon, R, col, o: spec, species });
    const name = spec.slot ?? a.slot ?? 'head';
    const slot = entry(slots, name, `slot for accessory ${spec.id}`);
    a.parent = slot;
    a.arm = name === 'handL' ? arms.L : name === 'handR' ? arms.R : null;
    slot.add(a.object);
    props[spec.id] = a;
  }
  const q = new THREE.Quaternion(), eyes = new THREE.Vector3();
  const resetProps = () => { // back to where they sit (a scene may then move them: scenes/meo-non-la.js)
    if (Object.values(props).some((a) => a.rest.aim)) group.updateMatrixWorld(true);
    for (const a of Object.values(props)) {
      a.object.visible = true;
      a.object.position.copy(a.rest.position);
      a.object.rotation.copy(a.rest.rotation);
      if (a.rest.keep && a.arm) {
        a.object.quaternion.copy(q.copy(a.arm.quaternion).invert().multiply(new THREE.Quaternion().setFromEuler(a.rest.keep)));
      }
      if (a.rest.aim === 'head') {
        a.object.updateMatrixWorld();
        a.object.lookAt(head.localToWorld(eyes.set(0, 0, R * 0.8)));
      }
    }
  };
  resetProps();

  const top = hipY + headY; // head centre above the ground (no stoop)
  const stickers = createStickers(group, head, { headY: top, headR: R * B.K });
  const blob = blobShadow(0.5 * Math.max(1, B.W * 0.9), 0.42 * Math.max(1, B.D * 0.9));
  return {
    species,
    body: B,
    height: top + R * B.K * species.head.scale[1],
    group,
    head,
    arms,
    torso: clothes.body,
    tail,
    props,
    stickers,
    blob,
    resetProps,
    setFace(expr, open) {
      const t = faces.get(expr, open);
      if (faceMat.map !== t) faceMat.map = t;
      headParts.mouth?.(open, expr);
    },
  };
}
