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
          return { tried: true, standing: g.canStand(a.x, a.z) !== null, out: outside(b, a.x, a.z) };
        }
      }
      return { tried: false };
    });
    expect(r.tried).toBe(true);
    expect(r.standing).toBe(true);
    expect(r.out).toBe(true);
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
      // A shore: somewhere one may stand with water 3k away in some compass direction.
      const step = 2 * k;
      for (let x = -half; x < half; x += step) {
        for (let z = -half; z < half; z += step) {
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
            return { found: true, minH, WATER_Y };
          }
        }
      }
      return { found: false };
    });
    expect(r.found).toBe(true);
    expect(r.minH).toBeGreaterThanOrEqual(r.WATER_Y + 0.05);
    expect(page.errors).toEqual([]);
  });
}

test('?walk starts strolling and skips the tour', async ({ page }) => {
  await page.goto('/?walk&clock=fast');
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

test('the overview keys fly again after strolling', async ({ page }) => {
  await openWorld(page, 'nghinhphong');
  await page.keyboard.press('KeyR');
  await page.keyboard.press('Escape');
  const cam = () => page.evaluate(() => window.__pyn.camera.position.toArray());
  const a = await cam();
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(300);
  await page.keyboard.up('KeyW');
  const b = await cam();
  expect(Math.hypot(...b.map((v, i) => v - a[i]))).toBeGreaterThan(0.05);
  expect(page.errors).toEqual([]);
});

test('still walks while paused', async ({ page }) => {
  await openWorld(page, 'nghinhphong');
  await page.keyboard.press('KeyR');
  await page.keyboard.press('Space');
  const r = await page.evaluate(() => {
    const { walk, W, rig } = window.__pyn;
    const t0 = W.time, p = walk.avatar.pos.clone();
    for (let i = 0; i < 20; i++) walk.tick(0.05, { x: 0, z: 1, run: false });
    return { paused: window.__pyn.state.paused, moved: walk.avatar.pos.distanceTo(p), t0, t1: W.time, mode: rig.mode };
  });
  expect(r.paused).toBe(true);
  expect(r.moved).toBeGreaterThan(0.1);
  expect(r.t1).toBe(r.t0);
  expect(r.mode).toBe('walk');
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
