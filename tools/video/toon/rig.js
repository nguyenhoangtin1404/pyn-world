// A toon character from a species file (tools/video/species/*.js): small biped body (stick legs, clothes,
// arms on shoulder pivots), big round head with a painted face, species ears and tail, accessories,
// stickers and a blob shadow. Height ≈ 1 unit before scaling: scale the group to place it in a world.
import * as THREE from 'three';
import { blobShadow, part, toonMaterial } from './kit.js';
import { faceAtlas } from './face.js';
import { createStickers } from './stickers.js';
import { ACCESSORIES } from '../accessories/index.js';

export const HEAD_Y = 0.66;

/**
 * @param {object} species  a species module's default export
 * @param {{ colors?: object, outfit?: { shirt?: string, buttons?: boolean }, accessories?: string[] }} [opts]
 */
export function buildCharacter(species, { colors = {}, outfit = {}, accessories = [] } = {}) {
  const col = { ...species.colors, ...colors };
  const shirt = outfit.shirt ?? '#3f8fd9';
  const group = new THREE.Group();
  const toon = (c, map) => toonMaterial(c, map);
  const legMat = toon(col.legs);
  for (const s of [-1, 1]) {
    const leg = part(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 10), legMat, { outline: false });
    leg.position.set(s * 0.06, 0.1, 0);
    const foot = part(new THREE.SphereGeometry(0.04, 16, 10), legMat, { outline: false });
    foot.scale.set(1, 0.55, 1.4);
    foot.position.set(s * 0.06, 0.02, 0.02);
    group.add(leg, foot);
  }
  const torso = part(new THREE.CylinderGeometry(0.105, 0.125, 0.27, 24), toon(shirt));
  torso.position.y = 0.33;
  group.add(torso);
  if (outfit.buttons !== false) {
    for (const y of [0.3, 0.37]) {
      const b = part(new THREE.SphereGeometry(0.014, 10, 8), toon('#ffffff'), { outline: false });
      b.position.set(0, y, 0.112);
      group.add(b);
    }
  }
  let tail = null;
  if (species.tail) {
    const curve = new THREE.CatmullRomCurve3(species.tail.points.map((p) => new THREE.Vector3(...p)));
    tail = part(new THREE.TubeGeometry(curve, 40, species.tail.radius, 8), toon(col.fur));
    group.add(tail);
  }
  const arm = (s) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.115, 0.43, 0);
    const a = part(new THREE.CylinderGeometry(0.022, 0.022, 0.17, 10), toon(shirt));
    a.position.y = -0.085;
    const paw = part(new THREE.SphereGeometry(0.036, 16, 12), toon(col.paw));
    paw.position.y = -0.18;
    pivot.add(a, paw);
    group.add(pivot);
    return pivot;
  };
  const arms = { L: arm(1), R: arm(-1) }; // L = the character's left (+x)

  const head = new THREE.Group();
  head.position.y = HEAD_Y;
  const faces = faceAtlas(species, col);
  const faceMat = toon(null, faces.get('happy', false));
  const R = species.head.radius;
  const skull = part(new THREE.SphereGeometry(R, 48, 32), faceMat);
  skull.scale.set(...species.head.scale);
  head.add(skull);
  species.ears?.({ head, part, toon, col, R });
  group.add(head);

  const props = {};
  for (const name of accessories) {
    const make = ACCESSORIES[name];
    if (!make) throw new Error(`unknown accessory ${name} (tools/video/accessories/index.js)`);
    const a = make({ part, toon, R });
    a.object.position.copy(a.rest.position);
    a.object.rotation.copy(a.rest.rotation);
    (a.slot === 'body' ? group : head).add(a.object);
    props[name] = a;
  }

  const stickers = createStickers(group, head, { headY: HEAD_Y, headR: R });
  const blob = blobShadow();
  return {
    species,
    group,
    head,
    arms,
    torso,
    tail,
    props,
    stickers,
    blob,
    setFace(expr, open) {
      const t = faces.get(expr, open);
      if (faceMat.map !== t) faceMat.map = t;
    },
  };
}
