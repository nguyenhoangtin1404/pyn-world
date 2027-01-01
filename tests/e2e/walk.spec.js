import { SHOWN } from '../../src/worlds/index.js';
import { WORLDS } from '../../src/worlds/all.js';
import { test, expect, openWorld, waitForWorld } from './helpers.js';

// Stroll mode (R): the viewer walks an avatar through the world with the keyboard. The tests drive the avatar
// through window.__pyn.walk.tick(dt, input) so what they see doesn't depend on the frame rate.

for (const { id } of WORLDS) {
  test(`${id}: enter, walk, stay on the ground, leave`, async ({ page }) => {
    test.setTimeout(300_000);
    await openWorld(page, id, { paused: true });
    const before = await page.evaluate(() => window.__pyn.W.people.length);
    await page.keyboard.press('KeyR');
    const r = await page.evaluate(() => {
      const { walk, rig, W } = window.__pyn;
      const k = W.scale.props;
      const p = walk.avatar.pos.clone();
      rig.update(0.016); // place the camera now: a frame may not have run since R (slow machine, parallel workers)
      const cam = rig.camera.position.distanceTo(p);
      // 60 steps forward; if blocked at once, turn 90° and try again (4 directions)
      let moved = 0, onGround = true;
      for (let turn = 0; turn < 4 && moved < 2 * k; turn++, rig.walkYaw += Math.PI / 2) {
        for (let i = 0; i < 60; i++) {
          walk.tick(0.05, { x: 0, z: 1, run: false });
          const a = walk.avatar.pos;
          if (walk.ground.canStand(a.x, a.z) === null || Math.abs(a.y - walk.ground.heightAt(a.x, a.z)) > 0.06) onGround = false;
        }
        moved = walk.avatar.pos.distanceTo(p);
      }
      return { mode: rig.mode, k, cam, moved, onGround, inScene: walk.avatar.group.parent === W.scene, people: W.people.length };
    });
    expect(r.mode).toBe('walk');
    expect(r.inScene).toBe(true);
    expect(r.people).toBe(before + 1);
    expect(r.cam).toBeGreaterThan(1.9 * r.k);
    expect(r.cam).toBeLessThan(10.5 * r.k);
    expect(r.moved).toBeGreaterThanOrEqual(2 * r.k);
    expect(r.onGround).toBe(true);
    await expect(page.locator('#walk-btn')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => [window.__pyn.rig.mode, window.__pyn.walk.active, window.__pyn.W.people.length])).toEqual(['overview', false, before]);
    await expect(page.locator('#walk-btn')).toHaveAttribute('aria-pressed', 'false');
    expect(page.errors).toEqual([]);
  });
}

for (const id of ['nghinhphong', 'pyn']) {
  test(`${id}: does not walk through things`, async ({ page }) => {
    test.setTimeout(300_000);
    await openWorld(page, id, { paused: true });
    await page.keyboard.press('KeyR');
    const r = await page.evaluate(() => {
      const { walk, rig, W } = window.__pyn;
      const k = W.scale.props;
      const g = walk.ground;
      // Boxes to aim at: the first building, else the first box collider.
      const boxes = W.buildings.length
        ? W.buildings.map((b) => ({ x: b.x, z: b.z, w: b.length, d: b.width, rot: b.angle }))
        : W.site.colliders.filter((c) => c.r === undefined).map((c) => ({ x: c.x, z: c.z, w: c.w, d: c.d, rot: c.rot ?? 0 }));
      const outside = (b, x, z) => {
        const dx = x - b.x, dz = z - b.z, c = Math.cos(b.rot), s = Math.sin(b.rot);
        return Math.abs(dx * c - dz * s) >= b.w / 2 || Math.abs(dx * s + dz * c) >= b.d / 2;
      };
      const tries = [];
      for (const b of boxes.slice(0, 40)) {
        const c = Math.cos(b.rot), s = Math.sin(b.rot);
        for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          // a point 1.5k from the edge on this side (the box's local frame: x = dx·c − dz·s, z = dx·s + dz·c)
          const lx = sx * (b.w / 2 + 1.5 * k), lz = sz * (b.d / 2 + 1.5 * k);
          const x = b.x + lx * c + lz * s, z = b.z - lx * s + lz * c;
          const h = g.canStand(x, z);
          if (h === null) continue;
          walk.avatar.pos.set(x, h, z);
          walk.avatar.sync();
          rig.walkYaw = Math.atan2(b.x - x, b.z - z);
          for (let i = 0; i < 100; i++) walk.tick(0.05, { x: 0, z: 1, run: false });
          const a = walk.avatar.pos;
          const gap = Math.max(Math.abs((a.x - b.x) * c - (a.z - b.z) * s) - b.w / 2, Math.abs((a.x - b.x) * s + (a.z - b.z) * c) - b.d / 2);
          tries.push({ standing: g.canStand(a.x, a.z) !== null, out: outside(b, a.x, a.z), gap: gap / k });
          if (tries.length >= 8) return tries;
        }
      }
      return tries;
    });
    expect(r.length).toBeGreaterThan(0);
    for (const t of r) {
      expect(t.standing).toBe(true);
      expect(t.out).toBe(true);
    }
    // ...and it really walked up to one of them (not stuck where it began, 1.5 k away): within 0.8 k of the edge
    expect(Math.min(...r.map((t) => t.gap))).toBeLessThan(0.8);
    expect(page.errors).toEqual([]);
  });
}

for (const id of ['nghinhphong', 'pyn', 'mientay']) {
  test(`${id}: does not walk into the sea or a river`, async ({ page }) => {
    test.setTimeout(300_000);
    await openWorld(page, id, { paused: true });
    await page.keyboard.press('KeyR');
    const r = await page.evaluate(async () => {
      const { walk, rig, W } = window.__pyn;
      const k = W.scale.props, g = walk.ground, half = W.cfg.size / 2;
      const WATER_Y = -2;
      // Shores: places one may stand with water 3k away in some compass direction; walk at the water from each.
      const tries = [];
      const step = 2 * k;
      for (let x = -half; x < half && tries.length < 12; x += step) {
        for (let z = -half; z < half && tries.length < 12; z += step) {
          if (g.canStand(x, z) === null) continue;
          for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (g.heightAt(x + dx * 3 * k, z + dz * 3 * k) >= WATER_Y) continue;
            walk.avatar.pos.set(x, g.canStand(x, z), z);
            walk.avatar.sync();
            rig.walkYaw = Math.atan2(dx, dz);
            let minH = Infinity;
            for (let i = 0; i < 200; i++) {
              walk.tick(0.05, { x: 0, z: 1, run: false });
              minH = Math.min(minH, g.heightAt(walk.avatar.pos.x, walk.avatar.pos.z));
            }
            tries.push({ minH, moved: Math.hypot(walk.avatar.pos.x - x, walk.avatar.pos.z - z) / k });
            break;
          }
        }
      }
      return { tries, WATER_Y };
    });
    expect(r.tries.length).toBeGreaterThan(0);
    for (const t of r.tries) expect(t.minH).toBeGreaterThanOrEqual(r.WATER_Y + 0.05);
    // ...and it did walk towards the water (at least 1.5 k of the 3 k to it), not stand still at the start
    expect(Math.max(...r.tries.map((t) => t.moved))).toBeGreaterThanOrEqual(1.5);
    expect(page.errors).toEqual([]);
  });
}

test('?walk starts strolling and skips the tour', async ({ page }) => {
  await page.goto('/3d/?walk&clock=fast');
  await waitForWorld(page, SHOWN[0].id);
  await expect.poll(() => page.evaluate(() => window.__pyn.rig.mode)).toBe('walk');
  await expect(page.locator('#narration')).toBeHidden();
  await expect(page.locator('#app')).not.toHaveClass(/touring/);
  expect(page.errors).toEqual([]);
});

test('R stops the tour', async ({ page }) => {
  await page.route('**/tour/*.mp3*', (route) => route.fulfill({ status: 404 }));
  await openWorld(page, 'nghinhphong');
  await page.keyboard.press('KeyI');
  await expect(page.locator('#app')).toHaveClass(/touring/);
  await page.keyboard.press('KeyR');
  await expect(page.locator('#app')).not.toHaveClass(/touring/);
  expect(await page.evaluate(() => window.__pyn.rig.mode)).toBe('walk');
  expect(page.errors).toEqual([]);
});

test('digits and V leave the stroll', async ({ page }) => {
  await openWorld(page, 'nghinhphong', { paused: true });
  const now = () => page.evaluate(() => [window.__pyn.rig.mode, window.__pyn.walk.active, window.__pyn.state.mode]);
  await page.keyboard.press('KeyR');
  expect(await now()).toEqual(['walk', true, 'walk']);
  await page.keyboard.press('Digit1');
  expect(await now()).toEqual(['overview', false, 'overview']);
  await page.keyboard.press('KeyR');
  expect((await now())[0]).toBe('walk');
  await page.keyboard.press('KeyV');
  expect(await now()).toEqual(['overview', false, 'overview']);
  expect(page.errors).toEqual([]);
});

// A world without a landmark or a tour: V and I do nothing but say so — yet the stroll is over, the chip and the mode say so,
// and Esc then does not start another.
for (const key of ['KeyV', 'KeyI']) {
  test(`pyn: ${key} ends the stroll cleanly`, async ({ page }) => {
    await openWorld(page, 'pyn', { paused: true });
    await page.keyboard.press('KeyR');
    expect(await page.evaluate(() => window.__pyn.state.mode)).toBe('walk');
    await page.keyboard.press(key);
    expect(await page.evaluate(() => [window.__pyn.rig.mode, window.__pyn.walk.active, window.__pyn.state.mode])).toEqual(['overview', false, 'overview']);
    await expect(page.locator('#walk-btn')).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => [window.__pyn.rig.mode, window.__pyn.walk.active, window.__pyn.state.mode])).toEqual(['overview', false, 'overview']);
    expect(page.errors).toEqual([]);
  });
}

// A camera that is refused (no train here) leaves the mode, and the HUD, as they were.
test('a refused camera key keeps the current mode', async ({ page }) => {
  await openWorld(page, 'nghinhphong', { paused: true });
  await page.keyboard.press('Digit6');
  const before = await page.evaluate(() => [window.__pyn.rig.mode, window.__pyn.state.mode]);
  expect(before).toEqual(['person', 'person']);
  await page.keyboard.press('Digit2');
  expect(await page.evaluate(() => [window.__pyn.rig.mode, window.__pyn.state.mode])).toEqual(before);
  expect(page.errors).toEqual([]);
});

test('the overview keys fly again after strolling', async ({ page }) => {
  await openWorld(page, 'nghinhphong');
  await page.keyboard.press('KeyR');
  await page.keyboard.press('Escape');
  const cam = () => page.evaluate(() => window.__pyn.camera.position.toArray());
  const a = await cam();
  // Hold W until the camera has moved (not a fixed wait: software GL may run no frame in 300 ms).
  await page.keyboard.down('KeyW');
  await expect.poll(async () => Math.hypot(...(await cam()).map((v, i) => v - a[i])), { timeout: 10_000 }).toBeGreaterThan(0.05);
  await page.keyboard.up('KeyW');
  expect(page.errors).toEqual([]);
});

test('still walks while paused', async ({ page }) => {
  await openWorld(page, 'nghinhphong');
  await page.keyboard.press('KeyR');
  await page.keyboard.press('Space');
  expect(await page.evaluate(() => window.__pyn.state.paused)).toBe(true);
  // the way ahead: a yaw with room to walk (of 8), then hold W while the page's own loop runs
  const start = await page.evaluate(() => {
    const { walk, rig, W } = window.__pyn;
    const p = walk.avatar.pos, k = W.scale.props;
    for (let i = 0; i < 8; i++) {
      const yaw = (i * Math.PI) / 4;
      if (walk.ground.canStand(p.x + Math.sin(yaw) * 4 * k, p.z + Math.cos(yaw) * 4 * k) !== null) { rig.walkYaw = yaw; break; }
    }
    return { time: W.time, p: p.toArray() };
  });
  await page.keyboard.down('KeyW');
  await page.waitForFunction((p) => Math.hypot(...window.__pyn.walk.avatar.pos.toArray().map((v, i) => v - p[i])) > 0.3, start.p, { timeout: 30_000 });
  await page.keyboard.up('KeyW');
  const after = await page.evaluate(() => ({ time: window.__pyn.W.time, mode: window.__pyn.rig.mode }));
  expect(after.time).toBe(start.time); // the world stood still
  expect(after.mode).toBe('walk');
  expect(page.errors).toEqual([]);
});

test('stops when the window loses focus', async ({ page }) => {
  await openWorld(page, 'nghinhphong', { paused: true });
  await page.keyboard.press('KeyR');
  await page.keyboard.down('KeyW');
  await page.evaluate(() => dispatchEvent(new Event('blur')));
  const r = await page.evaluate(() => {
    const { walk } = window.__pyn;
    const p = walk.avatar.pos.clone();
    for (let i = 0; i < 20; i++) walk.update(0.05);
    return walk.avatar.pos.distanceTo(p);
  });
  await page.keyboard.up('KeyW');
  expect(r).toBe(0);
  expect(page.errors).toEqual([]);
});

test('R while a world is being built does nothing', async ({ page }) => {
  test.setTimeout(300_000);
  await openWorld(page, 'nghinhphong');
  const entered = await page.evaluate(() => {
    window.__pyn.switchWorld('pyn'); // (not awaited: the old world is gone at once)
    return window.__pyn.walk.enter();
  });
  expect(entered).toBe(false);
  await waitForWorld(page, 'pyn');
  expect(page.errors).toEqual([]);
});

test('switching worlds while strolling frees everything', async ({ page }) => {
  test.setTimeout(480_000);
  await openWorld(page, 'nghinhphong');
  const gpu = () => page.evaluate(() => {
    const { memory, programs } = window.__pyn.renderer.info;
    return { geometries: memory.geometries, textures: memory.textures, programs: programs.length };
  });
  const first = {};
  for (let round = 0; round < 3; round++) {
    for (const id of ['pyn', 'nghinhphong']) {
      await page.keyboard.press('KeyR');
      await page.evaluate(() => { for (let i = 0; i < 20; i++) window.__pyn.walk.tick(0.05, { x: 0, z: 1, run: false }); });
      expect(await page.evaluate(() => window.__pyn.walk.active)).toBe(true);
      await page.evaluate((id) => window.__pyn.switchWorld(id), id);
      await waitForWorld(page, id);
      expect(await page.evaluate(() => [window.__pyn.walk.active, window.__pyn.rig.mode, window.__pyn.state.mode])).toEqual([false, 'overview', 'overview']);
      await page.waitForTimeout(500);
      const now = await gpu();
      if (round === 1) first[id] = now;
      else if (round === 2) expect(now, `${id}, second time`).toEqual(first[id]);
    }
  }
  expect(page.errors).toEqual([]);
});

test('reduced motion: the camera cuts', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openWorld(page, 'nghinhphong', { paused: true });
  await page.keyboard.press('KeyR');
  const r = await page.evaluate(() => {
    const { walk, rig, W } = window.__pyn;
    rig.update(0.016);
    return { d: rig.camera.position.distanceTo(walk.avatar.pos), k: W.scale.props };
  });
  expect(r.d).toBeGreaterThan(2 * r.k);
  expect(r.d).toBeLessThan(10 * r.k + 2 * r.k);
  expect(page.errors).toEqual([]);
});

test('leaving the stroll mid-drag throws nothing', async ({ page }) => {
  await openWorld(page, 'nghinhphong', { paused: true });
  await page.keyboard.press('KeyR');
  await page.mouse.move(400, 300);
  await page.mouse.down();
  await page.keyboard.press('Escape');
  await page.mouse.move(450, 320);
  await page.mouse.move(500, 340);
  await page.mouse.up();
  expect(await page.evaluate(() => window.__pyn.rig.mode)).toBe('overview');
  expect(page.errors).toEqual([]);
});

test('thanhpho: walks along a city street', async ({ page }) => {
  test.setTimeout(300_000);
  await openWorld(page, 'thanhpho', { paused: true });
  await page.keyboard.press('KeyR');
  const r = await page.evaluate(() => {
    const { walk, rig, W } = window.__pyn;
    const k = W.scale.props, g = walk.ground, p0 = walk.avatar.pos.clone(), a = W.anchors['ngan-hang'];
    const start = { fromAnchor: Math.hypot(p0.x - a.x, p0.z - a.z), fromCentre: Math.hypot(p0.x, p0.z) };
    let moved = 0, onGround = true;
    for (let turn = 0; turn < 4 && moved < 2 * k; turn++, rig.walkYaw += Math.PI / 2) {
      const from = walk.avatar.pos.clone();
      for (let i = 0; i < 60; i++) {
        walk.tick(0.05, { x: 0, z: 1, run: false });
        const q = walk.avatar.pos;
        if (g.canStand(q.x, q.z) === null) onGround = false;
      }
      moved = walk.avatar.pos.distanceTo(from);
    }
    return { ...start, moved, onGround, k };
  });
  expect(r.fromAnchor).toBeLessThanOrEqual(60); // it starts in the city, near the first named place...
  expect(r.fromCentre).toBeLessThan(150); // ...not out beyond its edge
  expect(r.moved).toBeGreaterThanOrEqual(2 * r.k);
  expect(r.onGround).toBe(true);
  expect(page.errors).toEqual([]);
});

test('noithat: walks into a room', async ({ page }) => {
  test.setTimeout(300_000);
  await openWorld(page, 'noithat', { paused: true });
  await page.keyboard.press('KeyR');
  const r = await page.evaluate(() => {
    const { walk, rig, W } = window.__pyn;
    const k = W.scale.props, g = walk.ground;
    const a = W.anchors['van-phong'];
    // the room this place is in: its box collider (14 × 10 m) nearest to it, in the room's own frame (front +z)
    const room = W.site.colliders.filter((c) => c.walk && c.w > 0).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0];
    const c = Math.cos(room.rot), s = Math.sin(room.rot);
    const local = (p) => [(p.x - room.x) * c - (p.z - room.z) * s, (p.x - room.x) * s + (p.z - room.z) * c].map((v) => v / k);
    const start = local(walk.avatar.pos);
    rig.walkYaw = Math.atan2(-Math.sin(room.rot), -Math.cos(room.rot)); // into the room: along its −z
    for (let i = 0; i < 250; i++) walk.tick(0.05, { x: 0, z: 1, run: false });
    const end = local(walk.avatar.pos);
    return { start, end, standing: g.canStand(walk.avatar.pos.x, walk.avatar.pos.z) !== null };
  });
  expect(Math.abs(r.start[0])).toBeLessThan(7); // it starts in the room
  expect(r.start[1]).toBeGreaterThan(0);
  expect(r.standing).toBe(true);
  expect(Math.abs(r.end[0])).toBeLessThan(7); // still between the side walls
  expect(r.end[1]).toBeGreaterThan(-5.1); // not through the back wall...
  expect(r.end[1]).toBeLessThan(-3.5); // ...but up to it
  expect(page.errors).toEqual([]);
});

test('maple: crosses the railway only at the level crossing', async ({ page }) => {
  test.setTimeout(300_000);
  await openWorld(page, 'maple', { paused: true });
  await page.keyboard.press('KeyR');
  const r = await page.evaluate(() => {
    const { walk, W } = window.__pyn;
    const g = walk.ground, frames = W.track.frames;
    return W.roads.flatMap((road) => road.crossings).map(({ p: [x, z] }) => {
      // the rails 30 frames along from the crossing: no road there
      let i = 0;
      frames.forEach((f, j) => { if (Math.hypot(f.p.x - x, f.p.z - z) < Math.hypot(frames[i].p.x - x, frames[i].p.z - z)) i = j; });
      const f = frames[(i + 30) % frames.length].p;
      return { atCrossing: g.canStand(x, z) !== null, onRails: g.canStand(f.x, f.z) !== null };
    });
  });
  expect(r.length).toBeGreaterThan(0);
  for (const c of r) expect(c).toEqual({ atCrossing: true, onRails: false });
  expect(page.errors).toEqual([]);
});

test('mientay: walks out on the landing stage and over a monkey bridge', async ({ page }) => {
  test.setTimeout(300_000);
  await openWorld(page, 'mientay', { paused: true });
  await page.keyboard.press('KeyR');
  const r = await page.evaluate(() => {
    const { walk, rig, W } = window.__pyn;
    const a = walk.avatar, g = walk.ground;
    /** From (x, z) on the bank, walk along `yaw` for `secs`; where it ended and how high. */
    const go = (x, z, yaw, secs) => {
      a.pos.set(x, g.heightAt(x, z), z);
      a.sync();
      rig.walkYaw = yaw;
      const start = { dry: g.canStand(x, z) !== null };
      let top = -Infinity;
      for (let t = 0; t < secs; t += 0.05) {
        walk.tick(0.05, { x: 0, z: 1, run: false });
        top = Math.max(top, g.heightAt(a.pos.x, a.pos.z));
      }
      return { ...start, top, x: a.pos.x, y: g.heightAt(a.pos.x, a.pos.z), z: a.pos.z, water: W.site.walkHeight(a.pos.x, a.pos.z) };
    };
    const stage = W.walkDecks.find((d) => Math.hypot(d.x - W.anchors['ben-song'].x, d.z - W.anchors['ben-song'].z) < 1);
    const bridge = W.walkDecks.find((d) => Math.hypot(d.x - 76, d.z - 60) < 1);
    return {
      decks: W.walkDecks.length,
      stageY: stage.y,
      bridgeY: bridge.y,
      bridgeWest: bridge.x - bridge.w / 2,
      stage: go(-30, -34, Math.PI, 8), // north bank, walking south onto the stage
      bridge: go(88, 60, -Math.PI / 2, 20), // east bank, walking west over Kênh B
    };
  });
  expect(r.decks).toBe(4); // the stage and three monkey bridges
  expect(r.stage.dry).toBe(true);
  expect(r.stage.y).toBeCloseTo(r.stageY, 5); // out on the planks …
  expect(r.stage.water).toBeLessThan(-2); // … over the water
  expect(r.bridge.dry).toBe(true);
  expect(r.bridge.top).toBe(r.bridgeY); // up on the pole …
  expect(r.bridge.x).toBeLessThan(r.bridgeWest - 1); // … over the canal and down the far bank
  expect(r.bridge.water).toBeGreaterThan(-2);
  expect(page.errors).toEqual([]);
});

test('the stick is hidden on a desktop', async ({ page }) => {
  await openWorld(page, 'nghinhphong', { paused: true });
  await page.keyboard.press('KeyR');
  expect(await page.evaluate(() => window.__pyn.walk.active)).toBe(true); // (the stroll did start)
  await expect(page.locator('#walk-stick')).toBeHidden();
  expect(page.errors).toEqual([]);
});

// The avatar is in world.people (the doors open for it) but is not a voice: a lone stroller is not a crowd.
test('the avatar alone adds no crowd noise', async ({ page }) => {
  await openWorld(page, 'nghinhphong', { paused: true });
  await page.keyboard.press('KeyR');
  const r = await page.evaluate(() => {
    const { walk, W } = window.__pyn;
    const p = walk.avatar.pos;
    // a spot far from everyone else: the avatar stands in the middle of nowhere for the ear
    const at = { x: p.x, y: p.y + 1.8, z: p.z };
    const withAvatar = W.listen(at).crowd;
    const i = W.people.indexOf(walk.avatar);
    W.people.splice(i, 1);
    const without = W.listen(at).crowd;
    W.people.splice(i, 0, walk.avatar);
    return { withAvatar, without, listed: i >= 0 };
  });
  expect(r.listed).toBe(true);
  expect(r.withAvatar).toBe(r.without);
});

// A camera key with nothing to show (2 = the train, and NGHINH PHONG has none) is refused: the stroll goes on.
test('a refused camera key keeps the stroll', async ({ page }) => {
  await openWorld(page, 'nghinhphong', { paused: true });
  await page.keyboard.press('KeyR');
  expect(await page.evaluate(() => window.__pyn.rig.canSetMode('train'))).toBe(false);
  await page.keyboard.press('Digit2');
  expect(await page.evaluate(() => [window.__pyn.rig.mode, window.__pyn.walk.active])).toEqual(['walk', true]);
  await page.keyboard.press('Digit1'); // an accepted one leaves it
  expect(await page.evaluate(() => [window.__pyn.rig.mode, window.__pyn.walk.active])).toEqual(['overview', false]);
  expect(page.errors).toEqual([]);
});

// The stroll avatar is the author (features/host.js authorPerson): where the author stands, they step out.
const authorLook = (page) => page.evaluate(() => {
  const p = window.__pyn.walk.avatar.person;
  return { carry: p.carry, colours: Array.from(p.mesh.geometry.attributes.color.array) };
});

test('nghinhphong: the author steps out to stroll', async ({ page }) => {
  test.setTimeout(300_000);
  await openWorld(page, 'nghinhphong', { paused: true });
  const host = await page.evaluate(() => {
    const { W } = window.__pyn, g = W.host.person.group;
    return { x: g.position.x, z: g.position.z, yaw: g.rotation.y, k: W.scale.props, colours: Array.from(W.host.person.mesh.geometry.attributes.color.array) };
  });
  await page.keyboard.press('KeyR');
  const r = await page.evaluate(() => {
    const { W, walk } = window.__pyn;
    return { visible: W.host.group.visible, x: walk.avatar.pos.x, z: walk.avatar.pos.z, heading: walk.avatar.heading };
  });
  expect(r.visible).toBe(false);
  expect(await authorLook(page)).toEqual({ carry: 'laptop', colours: host.colours });
  expect(Math.hypot(r.x - host.x, r.z - host.z)).toBeLessThan(2 * host.k);
  expect(r.heading).toBeCloseTo(host.yaw, 6);
  // A tap where the author stood opens nothing: they are out strolling.
  const at = await page.evaluate(() => {
    const { W, camera } = window.__pyn;
    const v = W.host.head.clone().lerp(W.host.person.group.position, 0.4).project(camera);
    return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight };
  });
  await page.mouse.click(at.x, at.y);
  await expect(page.locator('#host-card')).toBeHidden();
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => window.__pyn.W.host.group.visible)).toBe(true);
  await page.keyboard.press('KeyR');
  expect(await page.evaluate(() => window.__pyn.W.host.group.visible)).toBe(false);
  await page.keyboard.press('Digit1');
  expect(await page.evaluate(() => [window.__pyn.walk.active, window.__pyn.W.host.group.visible])).toEqual([false, true]);
  expect(page.errors).toEqual([]);
});

test('the author strolls in a world without them', async ({ page }) => {
  test.setTimeout(300_000);
  await openWorld(page, 'nghinhphong', { paused: true });
  await page.keyboard.press('KeyR');
  const there = await authorLook(page);
  await openWorld(page, 'pyn', { paused: true });
  await page.keyboard.press('KeyR');
  expect(await page.evaluate(() => window.__pyn.W.host)).toBeNull();
  expect(await authorLook(page)).toEqual(there);
  expect(there.carry).toBe('laptop');
  expect(page.errors).toEqual([]);
});

test('switching world mid-stroll brings the author back', async ({ page }) => {
  test.setTimeout(300_000);
  await openWorld(page, 'nghinhphong');
  await page.keyboard.press('KeyR');
  expect(await page.evaluate(() => window.__pyn.W.host.group.visible)).toBe(false);
  for (const id of ['pyn', 'nghinhphong']) {
    await page.evaluate((id) => window.__pyn.switchWorld(id), id);
    await waitForWorld(page, id);
  }
  expect(await page.evaluate(() => [window.__pyn.walk.active, window.__pyn.W.host.group.visible])).toEqual([false, true]);
  expect(page.errors).toEqual([]);
});
