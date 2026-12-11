// @ts-check
import { Walker } from '../world/walker.js';
import { isShared } from '../world/lowpoly.js';
import { RUN_SPEED, WALK_SPEED, createGround, sourceOf, startPoint, stepAvatar } from '../world/stroll.js';
import { keysVector, toWorld } from './stick.js';
import { mulberry32 } from '../utils.js';
import { authorPerson } from '../features/host.js';

/** @typedef {import('../types').WalkInput} WalkInput */
/** @typedef {import('../types').Ground} Ground */
/**
 * @typedef {object} Walk
 * @property {boolean} active
 * @property {Walker | null} avatar
 * @property {Ground | null} ground
 * @property {() => boolean} enter
 * @property {() => void} exit
 * @property {(dt: number, input: WalkInput) => void} tick
 * @property {(raw: number) => void} update
 */

// Stroll mode: the viewer walks an avatar through the world. App code, not a world feature: it adds the
// avatar to the world on enter and takes it out on exit (a world is never left with it — switchWorld
// calls exit() before the world is disposed). The avatar is the author (authorPerson(), its own fixed
// stream): it must not touch any world's rng.

/**
 * @param {{ rig: import('../cameras.js').CameraRig, world: () => import('../World.js').World | null, pad?: { vector: WalkInput } }} app
 * @returns {Walk}
 */
export function createWalk({ rig, world, pad }) {
  /** @type {WeakMap<object, { ground: Ground, start: import("three").Vector3 }>} one ground and start point per world, made the first time they are needed */
  const grounds = new WeakMap();
  /** @type {import('../World.js').World | null} */
  let host = null;
  /** @type {Walker | null} */
  let avatar = null;
  /** @type {Ground | null} */
  let ground = null;
  let k = 1;
  let time = 0;

  /** @type {Walk} */
  const walk = {
    get active() {
      return avatar !== null;
    },
    get avatar() {
      return avatar;
    },
    get ground() {
      return ground;
    },

    enter() {
      const w = world();
      if (!w || avatar) return false;
      let made = grounds.get(w);
      if (!made) {
        const g0 = createGround(sourceOf(w));
        const lm = w.landmarks[0];
        const anchor = Object.values(w.anchors)[0];
        made = { ground: g0, start: startPoint(g0, [w.host?.person.group.position, lm?.walk?.[0], lm?.spot, anchor, rig.controls.target].filter(Boolean)) }; // (where the author stands first: they step out to stroll)
        grounds.set(w, made);
      }
      const g = made.ground, at = made.start.clone();
      k = g.k;
      // The author strolls (features/host.js): in a world where they stand, they step out — hidden there till the stroll ends.
      const a = new Walker(mulberry32(1404), g.heightAt, { person: authorPerson() });
      a.group.scale.multiplyScalar(k);
      a.pos.copy(at);
      /** @type {any} */ (a).quiet = true; // (stays in world.people for the doors, but isn't a voice: World.listen skips it)
      a.heading = w.host ? w.host.person.group.rotation.y : Math.atan2(at.x - rig.camera.position.x, at.z - rig.camera.position.z); // as the author faced, or away from where the camera was
      if (w.host) w.host.group.visible = false;
      a.sync();
      w.scene.add(a.group);
      w.people.push(a);
      const mesh = a.person.mesh;
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere(); // (World.figureShadows reads it)
      w.figures.push(mesh);
      host = w;
      ground = g;
      avatar = a;
      rig.startWalk({ pos: a.pos, heading: a.heading, k }, (/** @type {import("three").Vector3} */ p, /** @type {import("three").Vector3} */ q) => g.segmentBlocked(p, q));
      rig.setMode('walk');
      return true;
    },

    exit() {
      if (!avatar || !host) return;
      const a = avatar, w = host;
      avatar = null;
      host = null;
      if (w.host) w.host.group.visible = true; // (the author is back on their square)
      ground = null;
      rig.endWalk();
      w.scene.remove(a.group);
      for (const list of [w.people, w.figures]) {
        const i = list.indexOf(/** @type {any} */ (list === w.people ? a : a.person.mesh));
        if (i >= 0) list.splice(i, 1);
      }
      // The figure's own geometry and bone texture (its materials are the shared ones, kept).
      a.group.traverse((o) => {
        const m = /** @type {import("three").SkinnedMesh} */ (o);
        if (m.isSkinnedMesh) m.skeleton.dispose();
        if (m.geometry && !isShared(m.geometry)) m.geometry.dispose();
      });
    },

    tick(dt, input) {
      if (!avatar || !ground) return;
      time += dt;
      const { vx, vz } = toWorld(input, rig.walkYaw);
      const speed = (input.run ? RUN_SPEED : WALK_SPEED) * k;
      const s = stepAvatar(ground, avatar.pos, vx * speed, vz * speed, dt);
      avatar.moveBy(s, Math.atan2(vx, vz), dt, time);
    },

    update(raw) {
      if (!avatar) return;
      const v = pad?.vector;
      walk.tick(raw, v && Math.hypot(v.x, v.z) > 0 ? v : keysVector(rig.keys));
    },
  };
  return walk;
}
