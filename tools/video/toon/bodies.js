// Body builds, for every species (toon/rig.js): scale factors on the shared body. Pure data.
//   W, D: torso width and depth · H: torso height · L: leg length · legR: leg thickness
//   arm: [thickness, length] · K: head size · stoop: lean forward (rad) · chest: broad chest (muscles)
// "body": "chubby" in a script's cast (or a preset in characters/), or an object with the same fields.
export const BODIES = {
  normal: { W: 1, D: 1, H: 1, L: 1, legR: 1, arm: [1, 1], K: 1 },
  chubby: { W: 1.45, D: 1.4, H: 0.92, L: 0.72, legR: 1.45, arm: [1.5, 0.9], K: 1.05 }, // mũm mĩm
  petite: { W: 0.85, D: 0.9, H: 0.8, L: 0.82, legR: 0.85, arm: [0.85, 0.85], K: 0.92 }, // nhỏ nhắn
  slim: { W: 0.8, D: 0.82, H: 1.28, L: 1.6, legR: 0.85, arm: [0.85, 1.3], K: 0.9 }, // cao gầy
  muscular: { W: 1.3, D: 1.15, H: 1.1, L: 1.15, legR: 1.6, arm: [1.9, 1.1], K: 0.9, chest: true }, // cơ bắp
  baby: { W: 1.05, D: 1.05, H: 0.55, L: 0.5, legR: 1.2, arm: [1.1, 0.6], K: 0.95 }, // em bé: a big head
  child: { W: 0.9, D: 0.9, H: 0.75, L: 0.72, legR: 0.95, arm: [0.9, 0.8], K: 0.95 }, // trẻ em
  elder: { W: 1.05, D: 1.05, H: 0.95, L: 0.95, legR: 1, arm: [1, 1], K: 0.97, stoop: 0.16 }, // ông bà
};

// A build from its name or an object (missing fields from normal).
export function bodyOf(b) {
  if (!b) return BODIES.normal;
  if (typeof b === 'string') {
    if (!Object.hasOwn(BODIES, b)) throw new Error(`unknown body "${b}" (known: ${Object.keys(BODIES).join(', ')})`);
    return BODIES[b];
  }
  return { ...BODIES.normal, ...b };
}
