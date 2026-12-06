// 3D "manga" stickers around a character, outlined like the rest: hearts (love), stars orbiting the head
// (dizzy), falling tears (cry), sweat drops (shock). animateStickers() shows the ones the expression asks
// for; positions are in the character's own units (height ≈ 1, head centre at headY).
import * as THREE from 'three';
import { heartGeometry, part, starGeometry, toonMaterial } from './kit.js';

export function createStickers(group, head, { headY = 0.66, headR = 0.25 } = {}) {
  const fx = new THREE.Group();
  group.add(fx);
  const heartGeo = heartGeometry(), starGeo = starGeometry();
  const blue = new THREE.MeshBasicMaterial({ color: '#7cc9ff' });
  const hearts = [0, 1, 2].map(() => fx.add(part(heartGeo, toonMaterial('#ff4d6d'))).children.at(-1));
  const stars = [0, 1, 2, 3].map(() => fx.add(part(starGeo, toonMaterial('#ffd84a'))).children.at(-1));
  const tears = [0, 1, 2, 3].map(() => fx.add(part(new THREE.SphereGeometry(0.03, 16, 12), blue)).children.at(-1));
  const sweat = [[0.8, 0.64, 0.6], [1, 0.24, 0.45], [-0.88, 0.48, 0.5]].map(([x, y, s]) => {
    const d = part(new THREE.SphereGeometry(0.035 * s, 16, 12), blue);
    d.scale.y = 1.4;
    d.position.set(x * headR, y * headR, 0.8 * headR);
    head.add(d);
    return d;
  });
  return { hearts, stars, tears, sweat, headY, headR };
}

// Which stickers each expression shows. Extend with STICKERS_FOR.myExpr = ['hearts'].
export const STICKERS_FOR = { love: ['hearts'], dizzy: ['stars'], cry: ['tears'], shock: ['sweat'] };

// u: seconds since the expression started.
export function animateStickers(st, expr, u) {
  const on = new Set(STICKERS_FOR[expr] ?? []);
  const { sin, cos, PI, max } = Math;
  const top = st.headY + st.headR;
  st.hearts.forEach((h, i) => {
    const ph = (u * 0.7 + i / 3) % 1;
    h.visible = on.has('hearts');
    h.position.set((i - 1) * 0.28 + 0.04 * sin(u * 4 + i), top - 0.13 + ph * 0.55, 0.12);
    h.scale.setScalar(0.07 * max(0.001, sin(PI * ph)));
    h.rotation.set(0, sin(u * 3 + i) * 0.6, 0);
  });
  st.stars.forEach((s, i) => {
    const a = u * 5 + (i * PI) / 2, r = st.headR * 1.3;
    s.visible = on.has('stars');
    s.position.set(cos(a) * r, top + 0.11 + 0.04 * sin(2 * a), sin(a) * r);
    s.rotation.set(0, -a, u * 4);
    s.scale.setScalar(0.045);
  });
  st.tears.forEach((d, i) => {
    const ph = (u * 1.4 + i / 4) % 1, side = i % 2 ? 1 : -1;
    d.visible = on.has('tears');
    d.position.set(side * (0.17 + ph * 0.12), st.headY + 0.02 - ph * 0.34 + 0.09 * sin(PI * ph), 0.22);
    d.scale.set(1, 1.4, 1).multiplyScalar(max(0.001, 1 - ph * 0.6));
  });
  for (const d of st.sweat) d.visible = on.has('sweat');
}
