// The stage, in the page: quiets a world (no people, cars, birds… — they would move between frames),
// puts the cast of a scene on the ground, and sets everything for a time t: poses, faces, lip sync,
// stickers, the scene's own actions, the camera. tools/video/render.mjs calls prepare() then frame(t).
import * as THREE from 'three';
import { MASK_LAYER } from './toon/kit.js';
import { EXPRESSIONS } from './toon/face.js';
import { OUTFITS } from './outfits/index.js';
import { SHOES } from './outfits/shoes.js';
import { ACCESSORIES } from './accessories/index.js';
import { animateStickers } from './toon/stickers.js';
import { buildCharacter } from './toon/rig.js';
import { SPECIES } from './species/index.js';
import { resolveCast } from './characters/index.js';
import { cameraAt, checkScript, entry, mouthOpen, poseAt, shakeAt } from './acting.js';

// Ground height actually drawn at (x, z) (roads and squares sit above the terrain).
function groundAt(W, camera, x, z) {
  const meshes = [];
  W.scene.traverseVisible((o) => {
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.material?.transparent) meshes.push(o);
  });
  const ray = new THREE.Raycaster(new THREE.Vector3(x, 200, z), new THREE.Vector3(0, -1, 0));
  ray.camera = camera;
  return ray.intersectObjects(meshes, false)[0]?.point.y ?? W.site.walkHeight(x, z);
}

// Hide what moves on its own (as tests/e2e/visual.spec.js does). Never the sealed sign.
function quiet(W) {
  for (const w of [...W.people, ...W.pedestrians]) w.group.visible = false;
  for (const v of W.vehicles) v.group.visible = false;
  for (const list of [W.followables.birds, W.followables.balloons]) for (const f of list) f.anchor().visible = false;
  for (const g of [W.seacraft?.group, W.beach?.group, W.host?.group]) if (g) g.visible = false;
}

export async function prepare(sceneId, timeline) {
  const { W, state, rig, camera } = window.__pyn;
  const scene = (await import(`./scenes/${sceneId}.js`)).default;
  const script = resolveCast(scene.script); // "preset": a character from tools/video/characters/
  const errors = checkScript(script, { expressions: Object.keys(EXPRESSIONS), outfits: Object.keys(OUTFITS), shoes: Object.keys(SHOES), accessories: Object.keys(ACCESSORIES) });
  if (errors.length) throw new Error(errors.join('\n'));
  state.paused = true;
  state.clock = 'still';
  state.hour = script.hour;
  W.sky.setHour(script.hour);
  quiet(W);

  // anchor: where the scene happens; dir: from there towards the camera (a unit vector on the ground)
  const { x: ax, z: az, dir: [dx, dz] } = scene.place(W);
  const dir = new THREE.Vector2(dx, dz).normalize();
  const side = new THREE.Vector2(dir.y, -dir.x); // to the right on screen
  const S = (script.size ?? 1.5) * W.scale.props; // character height in world units
  const cast = {};
  for (const c of script.cast) {
    const ch = buildCharacter(entry(SPECIES, c.species, 'species'), c);
    const [o1, o2] = c.offset ?? [0, 0]; // [to the right on screen, towards the camera] × S
    const x = ax + (side.x * o1 + dir.x * o2) * S, z = az + (side.y * o1 + dir.y * o2) * S;
    ch.home = { x, z, y: groundAt(W, camera, x, z), ry: Math.atan2(dir.x, dir.y) + (c.turn ?? 0) };
    ch.group.scale.setScalar(S);
    ch.blob.scale.setScalar(S);
    W.scene.add(ch.group, ch.blob);
    for (const o of [ch.group, ch.blob]) o.traverse((x) => x.layers.enable(MASK_LAYER));
    cast[c.id] = ch;
  }
  W.scene.traverse((o) => {
    if (o.isLight) o.layers.enable(MASK_LAYER);
  });
  const anchorY = Object.values(cast)[0]?.home.y ?? groundAt(W, camera, ax, az);
  const focus = new THREE.Vector3(ax, anchorY, az); // the sun's shadow box follows this
  rig.setMode('overview', { fly: false });
  rig.controls.minDistance = 0;
  camera.fov = script.fov ?? 50;
  camera.near = 0.05;
  camera.updateProjectionMatrix();
  for (let i = 0; i < 60; i++) W.lateUpdate({ raw: 0.05, camera, focus }); // the sky eases to its state

  const syl = timeline?.syl ?? [];
  const ctx = { W, THREE, cast, S, script, dir, side, anchor: focus };
  return {
    cast,
    frame(t) {
      for (const [id, ch] of Object.entries(cast)) {
        const p = poseAt(script.beats, t, id);
        const b = script.beats[p.beat];
        ch.arms.L.rotation.set(...p.L);
        ch.arms.R.rotation.set(...p.R);
        ch.head.rotation.set(...p.H);
        ch.head.scale.setScalar(ch.body.K); // the build's head size (a scene may squash it after)
        ch.group.position.set(ch.home.x, ch.home.y + p.y * S, ch.home.z);
        ch.group.rotation.set(0, ch.home.ry, p.z);
        ch.group.scale.setScalar(S);
        ch.setFace(b?.expr ?? 'happy', b ? mouthOpen(syl, p.beat, t) : false);
        animateStickers(ch.stickers, b?.expr, b ? t - b.t0 : 0);
        ch.resetProps(); // after the arms: a hand-held bag hangs from where the paw is now
        ch.blob.position.set(ch.home.x + 0.02 * S, ch.home.y + 0.004, ch.home.z);
        ch.blob.scale.setScalar(S * (1 - Math.min(0.5, p.y * 3)));
      }
      const extra = scene.update?.(t, ctx) ?? {}; // the scene's own actions (props flying away…)
      const [, a, d, h, look] = cameraAt(script.camera, t);
      const shake = shakeAt(script.shake ?? [], t) + (extra.shake ?? 0);
      const cd = dir.clone().rotateAround(new THREE.Vector2(), a);
      rig.camera.position.set(ax + cd.x * d * S, anchorY + h * S, az + cd.y * d * S);
      rig.controls.target.set(ax + shake * S, anchorY + (look + shake) * S, az);
      rig.controls.update();
      camera.updateMatrixWorld();
      W.lateUpdate({ raw: 1 / 30, camera, focus });
    },
    // Green-screen pass: the camera sees only the cast (MASK_LAYER) on green. Nothing else is touched.
    mask(on) {
      if (on) {
        this.saved = { layers: camera.layers.mask, bg: W.scene.background };
        camera.layers.set(MASK_LAYER);
        W.scene.background = new THREE.Color(0x00ff00);
      } else {
        camera.layers.mask = this.saved.layers;
        W.scene.background = this.saved.bg;
      }
    },
  };
}
