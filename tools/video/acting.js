// Acting: what a character does at time t, from a scene script. Pure logic (no Three.js) — unit tested in
// tests/unit/video-acting.test.js. A script is a list of beats { t0, t1, who, expr, pose, line, mood };
// lines are spoken by tools/video/audio/mix.py, which writes the syllable times used for lip sync.

const { sin, abs, PI } = Math;
export const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const lerp = (a, b, k) => a + (b - a) * k;

// Poses as functions of u (seconds since the beat began) → arm rotations L/R [x, y, z] (around the
// shoulder; −x swings the arm forward, ±z raises it sideways), head rotation H, hop y (× character height),
// body roll z. Add a pose here and use its name in a script.
export const POSES = {
  stand: () => ({ L: [0, 0, 0.2], R: [0, 0, -0.2], H: [0, 0, 0], y: 0, z: 0 }),
  wave: (u) => ({ L: [0.35, 0, 2.05 + 0.4 * sin(u * PI * 4.4)], R: [0, 0, -0.25], H: [0, 0, 0.08 * sin(u * PI * 2.2)], y: abs(sin(u * PI * 2.2)) * 0.025, z: 0 }),
  clasp: (u) => ({ L: [-1.25, 0, 0.55], R: [-1.25, 0, -0.55], H: [-0.12, 0, 0.14 * sin(u * PI * 1.6)], y: abs(sin(u * PI * 1.6)) * 0.015, z: 0.04 * sin(u * PI * 1.6) }),
  hip: (u) => ({ L: [0, 0, 0.62], R: [-1.5, 0, -0.15], H: [0, 0.1, -0.16], y: 0, z: 0.05 + 0.01 * sin(u * 3) }),
  shock: (u) => ({ L: [0.5, 0, 2.1], R: [0.5, 0, -2.1], H: [-0.35 * smooth((u - 0.25) / 0.3), 0, u > 0.4 ? sin(u * 70) * 0.02 : 0], y: u < 0.4 ? sin((u / 0.4) * PI) * 0.14 : 0, z: 0 }),
  angry: (u) => ({ L: [0, 0, 0.2], R: [-0.75, 0, -2.3 + 0.28 * sin(u * PI * 10)], H: [-0.25, 0, sin(u * 60) * 0.015], y: abs(sin(u * PI * 2.4)) * 0.04, z: -0.04 }),
  cry: (u) => ({ L: [-2.0, 0, 0.45], R: [-2.0, 0, -0.45], H: [0.12, 0, 0.05 * sin(u * PI * 3)], y: abs(sin(u * PI * 4)) * 0.012, z: 0 }),
  dizzy: (u) => ({ L: [0, 0, 0.7 + 0.2 * sin(u * 8)], R: [0, 0, -0.7 - 0.2 * sin(u * 8 + 1)], H: [0, 0, 0.2 * sin(u * PI * 2.6 + 1)], y: 0, z: 0.12 * sin(u * PI * 2.6) }),
  // looking down at a phone in the right paw (accessory "phone"), thumb tapping
  phone: (u) => ({ L: [-0.5, 0, 0.25], R: [-1.25, 0.15, -0.3 + 0.03 * sin(u * 18)], H: [0.28, 0, 0.06 * sin(u * 1.3)], y: 0, z: 0 }),
  // phone held up high in front, head tilted, a little bounce at the "click"
  selfie: (u) => ({ L: [0.35, 0, 1.9 + 0.25 * sin(u * PI * 3)], R: [-1.85, 0, -1.05], H: [-0.15, 0, 0.18], y: abs(sin(u * PI * 1.5)) * 0.02, z: -0.06 }),
  // paws together in front, swaying, looking down and away
  shy: (u) => ({ L: [-0.75, 0, -0.3], R: [-0.75, 0, 0.3], H: [0.22, 0.25 + 0.06 * sin(u * 2.4), 0.1], y: 0, z: 0.05 * sin(u * 2.4) }),
  // arms hanging, head nodding off and jerking back up
  sleepy: (u) => {
    const n = (u * 0.6) % 1, drop = n < 0.85 ? smooth(n / 0.85) : 1 - smooth((n - 0.85) / 0.15);
    return { L: [0.1, 0, 0.12], R: [0.1, 0, -0.12], H: [0.42 * drop, 0, 0.12 * drop], y: 0, z: 0.03 * drop };
  },
  // holding the belly, shaking with laughter, head thrown back
  laugh: (u) => ({ L: [-1.0, 0, 0.35 + 0.08 * sin(u * 26)], R: [-1.0, 0, -0.35 - 0.08 * sin(u * 26)], H: [-0.3, 0, 0.05 * sin(u * 13)], y: abs(sin(u * PI * 5)) * 0.03, z: 0.04 * sin(u * 6) }),
  // deadpan: arms down, not a twitch, the head turning slowly to look at you
  stare: (u) => ({ L: [0, 0, 0.08], R: [0, 0, -0.08], H: [0.04, -0.35 * smooth(u / 1.2), 0], y: 0, z: 0 }),
  cheer: (u) => ({ L: [-0.55, 0, 2.2 + 0.15 * sin(u * PI * 6)], R: [-0.55, 0, -2.2 - 0.15 * sin(u * PI * 6)], H: [-0.1, 0, 0], y: abs(sin(u * PI * 1.7)) * 0.09, z: 0 }),
};

// The entry `name` of a lookup table (poses, outfits, accessories, species…), or an error naming what
// exists. Only the table's own entries: a name from a script or a URL ("constructor", "toString"…) never
// reaches a built-in of Object.
export function entry(table, name, what) {
  if (Object.hasOwn(table, name) && table[name] != null) return table[name];
  throw new Error(`unknown ${what} "${name}" (known: ${Object.keys(table).join(', ')})`);
}
export const has = (table, name) => Object.hasOwn(table, name);

const mixPose = (a, b, k) => {
  const v = (x, y) => x.map((n, i) => lerp(n, y[i], k));
  return { L: v(a.L, b.L), R: v(a.R, b.R), H: v(a.H, b.H), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k) };
};

// Index of the beat of `who` playing at t (the last one holds after its end; -1 before the first).
export function beatIndex(beats, t, who) {
  let found = -1;
  beats.forEach((b, i) => {
    if ((who == null || b.who === who) && t >= b.t0) found = i;
  });
  return found;
}

// Pose of `who` at t; the first `blend` seconds of a beat ease from the previous beat's pose.
export function poseAt(beats, t, who, blend = 0.15) {
  const i = beatIndex(beats, t, who);
  if (i < 0) return { beat: -1, ...POSES.stand(0) };
  const b = beats[i];
  const u = t - b.t0;
  let p = entry(POSES, b.pose, 'pose')(u);
  const prev = beatIndex(beats, b.t0 - 1e-6, who);
  if (prev >= 0 && u < blend) p = mixPose(entry(POSES, beats[prev].pose, 'pose')(t - beats[prev].t0), p, smooth(u / blend));
  return { beat: i, ...p };
}

// Is the mouth open at t? Open for most of every syllable of the beat (all of a long one, like a meow).
export function mouthOpen(syllables, beat, t) {
  return syllables.some((s) => s.beat === beat && t >= s.t && t < s.t + (s.d > 0.3 ? s.d : s.d * 0.8));
}

// Camera keys [t, angle, distance, height, look] (distances × character height): eased between keys.
export function cameraAt(keys, t) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [a, b] = [keys[i], keys[i + 1] ?? keys[i]];
  const k = b[0] > a[0] ? smooth((t - a[0]) / (b[0] - a[0])) : 0;
  return a.map((v, j) => lerp(v, b[j], k));
}

// Camera shake: [[t0, length, amplitude], …] → offset at t (decaying wobble).
export function shakeAt(list, t) {
  let s = 0;
  for (const [t0, len, amp] of list) if (t >= t0 && t < t0 + len) s += sin((t - t0) * 90) * amp * (1 - (t - t0) / len);
  return s;
}

// Problems in a script, as messages (empty = fine). `expressions`, `outfits`, `accessories` = the names
// tools/video knows (toon/face.js, outfits/, accessories/); a list left out is not checked.
export function checkScript(script, { expressions, poses = POSES, outfits, accessories, shoes } = {}) {
  const errors = [];
  const cast = new Set((script.cast ?? []).map((c) => c.id));
  for (const c of script.cast ?? []) {
    const o = c.outfit?.id ?? 'shirt';
    if (outfits && !outfits.includes(o)) errors.push(`cast ${c.id}: unknown outfit "${o}"`);
    const sh = typeof c.outfit?.shoes === 'string' ? c.outfit.shoes : c.outfit?.shoes?.id;
    if (shoes && sh && !shoes.includes(sh)) errors.push(`cast ${c.id}: unknown shoes "${sh}"`);
    for (const a of c.accessories ?? []) {
      const id = typeof a === 'string' ? a : a.id;
      if (accessories && !accessories.includes(id)) errors.push(`cast ${c.id}: unknown accessory "${id}"`);
    }
  }
  const last = {};
  for (const [i, b] of (script.beats ?? []).entries()) {
    const at = `beat ${i} (${b.line ?? ''})`;
    if (!(b.t1 > b.t0)) errors.push(`${at}: t1 must be after t0`);
    if (last[b.who] != null && b.t0 < last[b.who] - 1e-9) errors.push(`${at}: starts before the previous beat of ${b.who} ends`);
    last[b.who] = b.t1;
    if (!cast.has(b.who)) errors.push(`${at}: unknown character "${b.who}"`);
    if (!has(poses, b.pose)) errors.push(`${at}: unknown pose "${b.pose}"`);
    if (expressions && !expressions.includes(b.expr)) errors.push(`${at}: unknown expression "${b.expr}"`);
    if (b.t1 > script.end + 1e-9) errors.push(`${at}: ends after the scene (${script.end} s)`);
  }
  const cam = script.camera ?? [];
  if (!cam.length || cam[0][0] !== 0) errors.push('camera: the first key must be at t = 0');
  for (let i = 1; i < cam.length; i++) if (cam[i][0] <= cam[i - 1][0]) errors.push(`camera: key ${i} is not after key ${i - 1}`);
  return errors;
}
