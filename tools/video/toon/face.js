// Faces painted on a character's head: the head is a sphere with an equirectangular texture, the face
// is drawn around u = 0.25 (the sphere's +z side). Eyes and mouths are small painters, combined into
// named expressions; every (expression, mouth open/closed) pair becomes one texture, swapped at runtime.
// Painters draw around (0, 0) = the face centre, in pixels of a 1024 × 512 texture.
import { canvas2d, canvasTexture } from './kit.js';

export const FACE_W = 1024, FACE_H = 512;
export const FACE_CENTER = { x: FACE_W * 0.25, y: FACE_H * 0.55 };
const TAU = Math.PI * 2;

function heart(c, x, y, r, fill) {
  c.beginPath();
  c.moveTo(x, y + r * 0.9);
  c.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.9, y - r * 1.3, x, y - r * 0.45);
  c.bezierCurveTo(x + r * 0.9, y - r * 1.3, x + r * 1.5, y - r * 0.1, x, y + r * 0.9);
  c.fillStyle = fill;
  c.fill();
  c.stroke();
}
function star(c, x, y, r, fill) { // 4-point twinkle
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, k = i % 2 ? 0.3 : 1;
    c.lineTo(x + Math.sin(a) * r * k, y - Math.cos(a) * r * k);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
const line = (c, w, pts) => {
  c.lineWidth = w;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
};
const oval = (c, x, y, rx, ry, fill, w = 0) => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fillStyle = fill;
  c.fill();
  if (w) {
    c.lineWidth = w;
    c.stroke();
  }
};

// Eye colour: p.iris = a colour, or [left eye on the picture, right eye] (odd eyes); none = black eyes.
const irisOf = (p, s) => (Array.isArray(p.iris) ? p.iris[s < 0 ? 0 : 1] : p.iris);
function pupil(c, p, s, x, y, r) { // a pupil of radius r, in a coloured iris if the character has one
  const iris = irisOf(p, s);
  if (iris) {
    oval(c, x, y, r * 2.1, r * 2.1, iris);
    oval(c, x, y, r * 0.95, r * 1.25, p.ink);
    oval(c, x - r * 0.7, y - r * 0.8, r * 0.45, r * 0.45, '#fff');
  } else oval(c, x, y, r, r, p.ink);
}
function bigEye(c, p, s, x, y, rx, ry) { // a big shiny eye: all iris with a slit of pupil, or all black
  const iris = irisOf(p, s);
  if (!iris) return oval(c, x, y, rx, ry, p.ink);
  oval(c, x, y, rx, ry, iris);
  c.lineWidth = 6;
  c.stroke();
  oval(c, x, y + 2, rx * 0.42, ry * 0.75, p.ink);
}

// Eyes: (c, p) with p = palette { ink, fur, eyeX, iris? }. Both eyes at x = ±eyeX, y ≈ -10.
export const EYES = {
  arc(c, p) { // ^ ^ closed happy
    c.lineWidth = 10;
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * p.eyeX, -8, 30, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  },
  heart(c, p) {
    c.lineWidth = 6;
    for (const s of [-1, 1]) heart(c, s * p.eyeX, -12, 40, '#ff4d6d');
    for (const s of [-1, 1]) oval(c, s * p.eyeX - 14, -30, 8, 8, '#fff');
  },
  wink(c, p) { // left winks, right half-lidded
    c.lineWidth = 10;
    c.beginPath(); c.arc(-p.eyeX, -8, 30, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    oval(c, p.eyeX, -8, 42, 34, '#fff', 7);
    pupil(c, p, 1, p.eyeX + 6, -2, 14);
    c.beginPath(); c.ellipse(p.eyeX, -30, 48, 24, 0, Math.PI, 0); c.fillStyle = p.fur; c.fill();
    line(c, 9, [[p.eyeX - 44, -26], [p.eyeX + 46, -26]]);
  },
  wide(c, p) { // shocked: big whites, tiny pupils, brows up
    for (const s of [-1, 1]) {
      oval(c, s * p.eyeX, -12, 46, 52, '#fff', 7);
      pupil(c, p, s, s * p.eyeX, -10, 9);
      line(c, 8, [[s * (p.eyeX - 39), -78], [s * (p.eyeX + 41), -90]]);
    }
  },
  glare(c, p) { // angry
    for (const s of [-1, 1]) {
      oval(c, s * p.eyeX, -6, 40, 32, '#fff', 7);
      pupil(c, p, s, s * (p.eyeX - 4), -2, 13);
      line(c, 12, [[s * (p.eyeX - 44), -34], [s * (p.eyeX + 44), -66]]);
    }
  },
  tears(c, p) { // shut eyes, tear streams, sad brows
    for (const s of [-1, 1]) {
      line(c, 10, [[s * (p.eyeX - 34), -6], [s * (p.eyeX + 28), -16]]);
      c.fillStyle = 'rgba(110,190,255,.9)';
      c.beginPath();
      c.moveTo(s * (p.eyeX - 16), 0); c.lineTo(s * (p.eyeX + 14), 0); c.lineTo(s * (p.eyeX + 20), 130); c.lineTo(s * (p.eyeX - 20), 130);
      c.fill();
      line(c, 9, [[s * (p.eyeX - 44), -60], [s * (p.eyeX + 36), -44]]);
    }
  },
  spiral(c, p) { // dizzy
    c.lineWidth = 6;
    for (const s of [-1, 1]) {
      c.beginPath();
      for (let a = 0; a < Math.PI * 6; a += 0.1) {
        const r = 3 + a * 2.4, x = s * p.eyeX + Math.cos(a * s) * r, y = -10 + Math.sin(a * s) * r;
        if (a) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.stroke();
    }
  },
  sparkle(c, p) { // excited: big shiny eyes with star highlights
    for (const s of [-1, 1]) {
      bigEye(c, p, s, s * p.eyeX, -10, 38, 46);
      oval(c, s * p.eyeX - 12, -28, 13, 13, '#fff');
      star(c, s * p.eyeX + 12, 6, 14, '#fff');
    }
  },
  squint(c, p) { // laughing: > <
    for (const s of [-1, 1]) line(c, 10, [[s * (p.eyeX + 30), -34], [s * (p.eyeX - 26), -10], [s * (p.eyeX + 30), 14]]);
  },
  down(c, p) { // shy: looking down and aside, worried brows
    for (const s of [-1, 1]) {
      oval(c, s * p.eyeX, -6, 36, 38, '#fff', 7);
      pupil(c, p, s, s * p.eyeX + 10, 12, 15);
      line(c, 7, [[s * (p.eyeX - 34), -76], [s * (p.eyeX + 30), -62]]); // inner ends up: worried
    }
  },
  sleepy(c, p) { // heavy lids: half-closed, drooping
    for (const s of [-1, 1]) {
      oval(c, s * p.eyeX, 0, 36, 24, '#fff', 7);
      pupil(c, p, s, s * p.eyeX, 8, 11);
      c.beginPath(); c.ellipse(s * p.eyeX, -6, 42, 22, 0, Math.PI, 0); c.fillStyle = p.fur; c.fill();
      line(c, 9, [[s * (p.eyeX - 40), -4], [s * (p.eyeX + 40), 0]]);
    }
  },
  flat(c, p) { // blank stare: small eyes under heavy, perfectly flat lids
    for (const s of [-1, 1]) {
      oval(c, s * p.eyeX, -4, 30, 20, '#fff', 6);
      pupil(c, p, s, s * p.eyeX, 0, 9);
      c.fillStyle = p.fur;
      c.fillRect(s * p.eyeX - 38, -34, 76, 28);
      line(c, 9, [[s * p.eyeX - 36, -6], [s * p.eyeX + 36, -6]]);
    }
  },
  sad(c, p) { // big wet eyes, brows up in the middle
    for (const s of [-1, 1]) {
      bigEye(c, p, s, s * p.eyeX, -8, 34, 42);
      oval(c, s * p.eyeX - 10, -24, 11, 11, '#fff');
      oval(c, s * p.eyeX + 10, 8, 6, 6, '#fff');
      c.fillStyle = 'rgba(110,190,255,.85)';
      c.beginPath(); c.ellipse(s * p.eyeX, 32, 30, 8, 0, 0, Math.PI); c.fill();
      line(c, 8, [[s * (p.eyeX + 30), -60], [s * (p.eyeX - 38), -80]]);
    }
  },
};

// Mouths: (c, p, open). Around y ≈ +60…+120 (under the nose at +34).
export const MOUTHS = {
  smile(c, p, open) {
    c.lineWidth = 6;
    if (!open) return line(c, 6, [[-30, 62], [-15, 74], [0, 64], [15, 74], [30, 62]]);
    c.fillStyle = '#c8384d';
    c.beginPath(); c.moveTo(-34, 58); c.quadraticCurveTo(0, 128, 34, 58); c.closePath(); c.fill(); c.stroke();
    oval(c, 0, 92, 16, 10, '#ff8fa0');
  },
  o: (c, p, open) => oval(c, 0, 86, open ? 24 : 13, open ? 34 : 16, '#8e2236', 6),
  smirk(c, p, open) {
    c.lineWidth = 6;
    c.beginPath();
    if (open) { c.moveTo(-20, 66); c.quadraticCurveTo(10, 112, 38, 58); c.closePath(); c.fillStyle = '#c8384d'; c.fill(); }
    else { c.moveTo(-24, 70); c.quadraticCurveTo(10, 84, 36, 60); }
    c.stroke();
  },
  shout(c, p, open) {
    if (!open) return line(c, 6, [[-32, 80], [-16, 70], [0, 80], [16, 70], [32, 80]]);
    c.lineWidth = 6;
    c.fillStyle = '#8e2236';
    c.beginPath(); c.moveTo(-40, 60); c.lineTo(40, 60); c.lineTo(26, 116); c.lineTo(-26, 116); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff';
    c.fillRect(-36, 62, 72, 12);
  },
  wail(c, p, open) {
    if (open) return oval(c, 0, 92, 40, 34, '#8e2236', 6);
    c.lineWidth = 6;
    c.fillStyle = '#8e2236';
    c.beginPath(); c.moveTo(-30, 90); c.quadraticCurveTo(0, 60, 30, 90); c.closePath(); c.fill(); c.stroke();
  },
  wavy(c, p, open) {
    if (open) return oval(c, 0, 86, 16, 20, '#8e2236', 6);
    line(c, 6, Array.from({ length: 17 }, (_, i) => [-32 + i * 4, 80 + Math.sin((-32 + i * 4) / 6) * 6]));
  },
  grin(c, p, open) { // laughing D
    c.lineWidth = 6;
    c.fillStyle = '#c8384d';
    c.beginPath(); c.moveTo(-46, 56); c.lineTo(46, 56); c.quadraticCurveTo(44, open ? 140 : 108, 0, open ? 140 : 108); c.quadraticCurveTo(-44, open ? 140 : 108, -46, 56); c.fill(); c.stroke();
    oval(c, 0, open ? 116 : 94, 20, open ? 14 : 8, '#ff8fa0');
    c.fillStyle = '#fff';
    c.fillRect(-40, 58, 80, 10);
  },
  tiny(c, p, open) { // shy: a small wobbly line, a small o when speaking
    if (open) return oval(c, 0, 76, 10, 12, '#8e2236', 5);
    line(c, 5, [[-14, 76], [-5, 70], [5, 78], [14, 72]]);
  },
  yawn(c, p, open) {
    oval(c, 0, 90, open ? 26 : 18, open ? 34 : 22, '#8e2236', 6);
    oval(c, 0, open ? 112 : 102, 12, 6, '#ff8fa0');
  },
  flat(c, p, open) { // a straight line; speaking: a small square
    if (open) return c.strokeRect(-12, 66, 24, 16);
    line(c, 6, [[-26, 74], [26, 74]]);
  },
  tongue(c, p, open) { // cheeky: a grin with the tongue out at the side
    c.lineWidth = 6;
    c.beginPath(); c.moveTo(-30, 64); c.quadraticCurveTo(0, open ? 100 : 84, 30, 64); c.stroke();
    c.fillStyle = '#ff7f95';
    c.beginPath(); c.ellipse(12, open ? 92 : 84, 13, 17, -0.3, 0, Math.PI * 2); c.fill(); c.stroke();
    line(c, 3, [[12, open ? 82 : 74], [14, open ? 98 : 90]]);
  },
  frown(c, p, open) {
    if (open) return oval(c, 0, 90, 20, 16, '#8e2236', 6);
    c.lineWidth = 6;
    c.beginPath(); c.moveTo(-26, 92); c.quadraticCurveTo(0, 66, 26, 92); c.stroke();
  },
};

// Named expressions (what a script asks for). Add one with registerExpression().
export const EXPRESSIONS = {
  happy: { eyes: 'arc', mouth: 'smile', blush: true },
  love: { eyes: 'heart', mouth: 'smile', blush: true },
  smug: { eyes: 'wink', mouth: 'smirk', blush: true },
  shock: { eyes: 'wide', mouth: 'o' },
  angry: { eyes: 'glare', mouth: 'shout', tint: 'rgba(220,40,40,.25)', vein: true },
  cry: { eyes: 'tears', mouth: 'wail' },
  dizzy: { eyes: 'spiral', mouth: 'wavy' },
  excited: { eyes: 'sparkle', mouth: 'smile', blush: true },
  laugh: { eyes: 'squint', mouth: 'grin', blush: true },
  shy: { eyes: 'down', mouth: 'tiny', blush: 'strong' },
  sleepy: { eyes: 'sleepy', mouth: 'yawn' },
  sad: { eyes: 'sad', mouth: 'frown' },
  blank: { eyes: 'flat', mouth: 'flat' },
  cheeky: { eyes: 'wink', mouth: 'tongue', blush: true }, // tinh nghịch // mặt ngơ: deadpan, nothing moves
};
export function registerExpression(name, spec) {
  if (!EYES[spec.eyes] || !MOUTHS[spec.mouth]) throw new Error(`expression ${name}: unknown eyes/mouth ${spec.eyes}/${spec.mouth}`);
  EXPRESSIONS[name] = spec;
}

function vein(c) { // 💢-like mark, top right of the forehead
  c.save();
  c.strokeStyle = '#e0283c';
  c.lineWidth = 10;
  for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    c.beginPath();
    c.moveTo(110 + a * 10, -140 + b * 32);
    c.quadraticCurveTo(110 + a * 12, -140 + b * 12, 110 + a * 32, -140 + b * 10);
    c.stroke();
  }
  c.restore();
}

// Every expression × open/closed as textures. `species.paintBase(c, colors)` paints fur and muzzle on
// the whole texture (absolute pixels, FACE_CENTER is the face); `species.paintDetails(c, colors)` adds
// nose, whiskers… around (0, 0) on top of eyes and mouth.
export function faceAtlas(species, colors) {
  const p = { ink: '#18181c', fur: colors[species.face?.lid] ?? colors.fur, eyeX: species.face?.eyeX ?? 64, iris: species.face?.iris }; // fur: the eyelids' colour
  const base = canvas2d(FACE_W, FACE_H);
  species.paintBase(base.c, colors);
  const textures = {};
  for (const [name, e] of Object.entries(EXPRESSIONS)) {
    for (const open of [false, true]) {
      const { cv, c } = canvas2d(FACE_W, FACE_H);
      c.drawImage(base.cv, 0, 0);
      c.translate(FACE_CENTER.x, FACE_CENTER.y);
      c.lineCap = c.lineJoin = 'round';
      c.strokeStyle = p.ink;
      if (e.tint) { c.fillStyle = e.tint; c.fillRect(-150, -170, 300, 110); }
      if (e.blush) for (const s of [-1, 1]) oval(c, s * 100, 40, 28, 14, `rgba(255,110,130,${e.blush === 'strong' ? 0.75 : 0.45})`);
      if (e.blush === 'strong') for (const s of [-1, 1]) for (const k of [-1, 0, 1]) line(c, 4, [[s * 100 + k * 14 - 6, 50], [s * 100 + k * 14 + 6, 30]]); // ///
      EYES[e.eyes](c, p);
      c.strokeStyle = p.ink;
      c.save();
      c.translate(0, species.face?.mouthY ?? 0); // a beak pushes the mouth down
      if (species.face?.mouth !== false) MOUTHS[e.mouth](c, p, open); // false: a 3D mouth (beak) instead
      c.restore();
      if (e.vein) vein(c);
      c.strokeStyle = p.ink;
      species.paintDetails?.(c, colors);
      textures[`${name}:${open ? 1 : 0}`] = canvasTexture(cv);
    }
  }
  return { get: (expr, open) => textures[`${expr}:${open ? 1 : 0}`] ?? textures['happy:0'] };
}
