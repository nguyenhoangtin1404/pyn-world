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
import { entry } from '../acting.js';

export const HEAD_Y = 0.66;
export { PAW_Y };

// "accessories": ["non-la", { "id": "phone", "color": "#…" }] → [{ id, … }]
const asSpec = (x) => (typeof x === 'string' ? { id: x } : x);

/**
 * @param {object} species  a species module's default export
 * @param {{ colors?: object, outfit?: { id?: string, color?: string, [k: string]: any },
 *           accessories?: (string | { id: string, [k: string]: any })[] }} [opts]
 */
export function buildCharacter(species, { colors = {}, outfit = {}, accessories = [] } = {}) {
  const col = { ...species.colors, ...colors };
  const group = new THREE.Group();
  const toon = (c, map) => toonMaterial(c, map);

  const dress = entry(OUTFITS, outfit.id ?? 'shirt', 'outfit (tools/video/outfits/index.js)');
  if (typeof dress !== 'function') throw new Error(`outfit ${outfit.id} is not a builder`);
  const clothes = dress({ part, toon, col, o: outfit });
  group.add(clothes.body);

  const legMat = toon(col.legs);
  const pants = clothes.pants && toon(clothes.pants.color);
  for (const s of [-1, 1]) {
    const leg = part(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 10), legMat, { outline: false });
    leg.position.set(s * 0.06, 0.1, 0);
    const foot = part(new THREE.SphereGeometry(0.04, 16, 10), legMat, { outline: false });
    foot.scale.set(1, 0.55, 1.4);
    foot.position.set(s * 0.06, 0.02, 0.02);
    group.add(leg, foot);
    if (pants) { // trouser leg from the hip down `height`
      const h = clothes.pants.height ?? 0.17, r = clothes.pants.radius ?? 0.032;
      const p = part(new THREE.CylinderGeometry(r * 0.9, r, h, 14), pants);
      p.position.set(s * 0.06, 0.21 - h / 2, 0);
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
    group.add(tail);
  }
  const arm = (s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.115, 0.43, 0);
    const a = part(new THREE.CylinderGeometry(0.022, 0.022, 0.17, 10), clothes.sleeve ?? toon(col.fur));
    a.position.y = -0.085;
    const paw = part(new THREE.SphereGeometry(0.036, 16, 12), toon(col.paw));
    paw.position.y = PAW_Y;
    pivot.add(a, paw);
    group.add(pivot);
    return pivot;
  };
  const arms = { L: arm(1), R: arm(-1) }; // L = the character's left (+x, the right of the screen)

  const head = new THREE.Group();
  head.position.y = HEAD_Y;
  const faces = faceAtlas(species, col);
  const faceMat = toon(null, faces.get('happy', false));
  const R = species.head.radius;
  const skull = part(new THREE.SphereGeometry(R, 48, 32), faceMat);
  skull.scale.set(...species.head.scale);
  head.add(skull);
  // ears, horns, beak: anything on the head. May return { mouth(open, expr) } for a mouth that moves in 3D
  // (a beak) instead of the painted one (species.face.mouth = false).
  const headParts = species.ears?.({ head, part, toon, col, R, taperedTube }) ?? {};
  group.add(head);

  // Accessories go on a slot: head, body, handL / handR (the paw; `rest.keep` = its rotation relative to
  // the body whatever the arm does — a bag hangs straight down, a phone stays facing its owner).
  const slots = { head, body: group, handL: arms.L, handR: arms.R };
  const props = {};
  for (const spec of accessories.map(asSpec)) {
    const make = entry(ACCESSORIES, spec.id, 'accessory (tools/video/accessories/index.js)');
    if (typeof make !== 'function') throw new Error(`accessory ${spec.id} is not a builder`);
    const a = make({ part, toon, R, col, o: spec });
    const slot = entry(slots, spec.slot ?? a.slot ?? 'head', `slot for accessory ${spec.id}`);
    a.parent = slot;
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
      if (a.rest.keep && a.parent !== head && a.parent !== group) {
        a.object.quaternion.copy(q.copy(a.parent.quaternion).invert().multiply(new THREE.Quaternion().setFromEuler(a.rest.keep)));
      }
      if (a.rest.aim === 'head') {
        a.object.updateMatrixWorld();
        a.object.lookAt(head.localToWorld(eyes.set(0, 0, R * 0.8)));
      }
    }
  };
  resetProps();

  const stickers = createStickers(group, head, { headY: HEAD_Y, headR: R });
  const blob = blobShadow();
  return {
    species,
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
