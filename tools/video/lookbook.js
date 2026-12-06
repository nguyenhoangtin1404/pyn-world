// Lookbook: characters on a plain background, one cell each, without a world — to see an outfit, an
// accessory, an expression or a pose in seconds. Open /tools/video/lookbook.html?spec=<url-encoded JSON>
// or let tools/video/lookbook.mjs do it. Spec: { cols?, cell?: [w, h], cells: [{ species | preset, body?, look?, outfit?,
// accessories?, colors?, expr?, pose?, u? (seconds into the pose), open? (mouth), turn?, camera?: [distance, height, look-at height], label? }] }.
import * as THREE from 'three';
import { buildCharacter } from './toon/rig.js';
import { animateStickers } from './toon/stickers.js';
import { SPECIES } from './species/index.js';
import { POSES, entry } from './acting.js';
import { castMember } from './characters/index.js';

const spec = JSON.parse(new URLSearchParams(location.search).get('spec') ?? '{"cells":[{"species":"cat"}]}');
const cols = spec.cols ?? Math.min(4, spec.cells.length);
const [cw, ch] = spec.cell ?? [300, 400];
const rows = Math.ceil(spec.cells.length / cols);
const grid = document.getElementById('grid');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(devicePixelRatio);
renderer.setSize(cols * cw, rows * ch);
renderer.setClearColor('#f6ead2');
renderer.shadowMap.enabled = true;
renderer.setScissorTest(true);
grid.append(renderer.domElement);
grid.style.width = `${cols * cw}px`;

for (const [i, raw] of spec.cells.entries()) {
  const cell = castMember(raw); // { preset: 'ong-meo' } → the character from tools/video/characters/
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#fff6e8', '#b59a7a', 1.6));
  const sun = new THREE.DirectionalLight('#fff1d6', 2.2);
  sun.position.set(1.5, 3, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0015;
  sun.shadow.normalBias = 0.01;
  Object.assign(sun.shadow.camera, { left: -1, right: 1, top: 1.5, bottom: -0.5 });
  scene.add(sun);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(0.6, 48), new THREE.MeshLambertMaterial({ color: '#e6d3ad' }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const c = buildCharacter(entry(SPECIES, cell.species ?? 'cat', 'species'), cell);
  const pose = entry(POSES, cell.pose ?? 'stand', 'pose');
  if (typeof pose !== 'function') throw new Error(`pose ${cell.pose} is not a function`);
  const p = pose(cell.u ?? 0.5);
  c.arms.L.rotation.set(...p.L);
  c.arms.R.rotation.set(...p.R);
  c.head.rotation.set(...p.H);
  c.group.position.y = p.y;
  c.group.rotation.set(0, cell.turn ?? 0, p.z);
  c.resetProps();
  c.setFace(cell.expr ?? 'happy', !!cell.open);
  animateStickers(c.stickers, cell.expr ?? 'happy', cell.u ?? 0.5);
  c.blob.position.y = 0.002;
  scene.add(c.group, c.blob);

  const camera = new THREE.PerspectiveCamera(30, cw / ch, 0.05, 20);
  const [dist, camY, lookY] = cell.camera ?? [3.1, 0.62, 0.5]; // close-up of a head: [1.2, 0.7, 0.66]
  camera.position.set(0, camY, dist);
  camera.lookAt(0, lookY, 0);
  const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
  renderer.setViewport(x, (rows - 1 - Math.floor(i / cols)) * ch, cw, ch);
  renderer.setScissor(x, (rows - 1 - Math.floor(i / cols)) * ch, cw, ch);
  renderer.render(scene, camera);
  const label = document.createElement('div');
  label.className = 'label';
  Object.assign(label.style, { left: `${x}px`, top: `${y + ch - 30}px`, width: `${cw}px` });
  label.textContent = cell.label ?? cell.name ?? [cell.species, cell.outfit?.id, cell.expr, cell.pose].filter(Boolean).join(' · ');
  grid.append(label);
}
window.__lookbookDone = true;
