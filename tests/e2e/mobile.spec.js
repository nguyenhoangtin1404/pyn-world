import AxeBuilder from '@axe-core/playwright';
import { test, expect, openWorld } from './helpers.js';

// On a phone (project "mobile" in playwright.config.js: Pixel 7, touch, a coarse pointer): NGHINH PHONG
// builds, the control panel opens with a tap, there is no shortcuts button (no keyboard), a tap on the author
// opens their card, and the narrated tour starts and stops by tapping.
test('NGHINH PHONG on a phone: panel, no shortcuts, the author, the tour', async ({ page }) => {
  test.setTimeout(300_000);
  await page.route('**/tour/*.mp3*', (route) => route.fulfill({ status: 404 })); // (subtitles only)
  await openWorld(page, 'nghinhphong');
  expect(await page.evaluate(() => matchMedia('(pointer: coarse)').matches)).toBe(true);

  // The panel: folded at first, a tap opens it.
  const toggle = page.locator('#panel-toggle');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.tap();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#panel-content')).toBeVisible();

  // No keyboard: the shortcuts button and list stay hidden, even with "Nâng cao" open.
  await page.locator('#advanced summary').tap();
  await expect(page.locator('#advanced')).toHaveAttribute('open', '');
  await expect(page.locator('#help-btn')).toBeHidden();
  await expect(page.locator('#help')).toBeHidden();
  await page.locator('#advanced summary').tap();

  // The author: brought on screen (a phone held upright sees less of the square), then tapped.
  const card = page.locator('#host-card');
  await expect(card).toBeHidden();
  await page.evaluate(() => {
    const { W, rig } = window.__pyn;
    const h = W.host, tall = h.head.y - h.person.group.position.y;
    rig.setMode('overview', { fly: false });
    rig.camera.position.copy(h.head).addScaledVector(h.facing, tall * 8).setY(h.head.y + tall * 2);
    rig.controls.target.copy(h.person.group.position);
    rig.controls.update();
  });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const at = await page.evaluate(() => {
    const { W, camera } = window.__pyn;
    const v = W.host.head.clone().lerp(W.host.person.group.position, 0.4).project(camera);
    const x = ((v.x + 1) / 2) * innerWidth, y = ((1 - v.y) / 2) * innerHeight;
    return { x, y, onCanvas: document.elementFromPoint(x, y)?.tagName === 'CANVAS' };
  });
  expect(at.onCanvas, `the author is on screen, not under a panel (${at.x.toFixed(0)}, ${at.y.toFixed(0)})`).toBe(true);
  await page.touchscreen.tap(at.x, at.y);
  await expect(card).toBeVisible();
  await page.locator('#host-close').tap();
  await expect(card).toBeHidden();

  // The tour: a tap on its chip starts it (the panel steps aside), a tap on ✕ stops it.
  const box = page.locator('#narration');
  await expect(box).toBeHidden();
  await page.getByRole('button', { name: /Thuyết minh/ }).first().tap();
  await expect(box).toBeVisible();
  await expect(page.locator('#narration-step')).toHaveText(/^1\//);
  await page.locator('#narration-next').tap();
  await expect(page.locator('#narration-step')).toHaveText(/^2\//);
  await page.locator('#narration-stop').tap();
  await expect(box).toBeHidden();
  expect(page.errors).toEqual([]);
});

// Strolling on a phone: the virtual stick (#walk-stick) walks the avatar, a swipe elsewhere looks around.
test('strolling on a phone: the stick walks, a swipe looks around', async ({ page }) => {
  test.setTimeout(300_000);
  await openWorld(page, 'nghinhphong', { paused: true });
  await page.locator('#panel-toggle').tap();
  await page.locator('#walk-btn').tap();
  await expect(page.locator('#toast')).toContainText('Kéo cần gạt'); // (not "WASD … Esc": a phone has neither)
  await expect(page.locator('#panel')).toHaveClass(/collapsed/); // (the stick would sit over the panel's controls)
  const stick = page.locator('#walk-stick');
  await expect(stick).toBeVisible();
  await expect(stick).toHaveAttribute('aria-label', 'Cần gạt để đi');
  // A language change (no reload) re-labels the stick.
  await page.locator('#lang-btn').evaluate((b) => b.click());
  await page.locator('#lang-list [lang="en"]').evaluate((b) => b.click());
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(stick).toHaveAttribute('aria-label', 'Joystick to walk');
  // The stick passes axe (serious/critical fail).
  const { violations } = await new AxeBuilder({ page }).include('#walk-stick').analyze();
  expect(violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => v.id)).toEqual([]);
  const box = await stick.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const fire = (type, y) =>
    page.evaluate(([type, x, y]) => {
      document.getElementById('walk-stick').dispatchEvent(new PointerEvent(type, { pointerType: 'touch', pointerId: 7, bubbles: true, clientX: x, clientY: y }));
    }, [type, cx, y]);

  // Hold the knob 50 px up: the avatar walks.
  const start = await page.evaluate(() => window.__pyn.walk.avatar.pos.clone());
  await fire('pointerdown', cy);
  await fire('pointermove', cy - 50);
  const moved = (s) => page.evaluate((s) => {
    const { walk } = window.__pyn;
    const p = walk.avatar.pos;
    return Math.hypot(p.x - s.x, p.z - s.z);
  }, s);
  await page.evaluate(() => { for (let i = 0; i < 40; i++) window.__pyn.walk.update(0.05); });
  expect(await moved(start)).toBeGreaterThanOrEqual(1);

  // pointercancel: the stick lets go.
  await fire('pointercancel', cy - 50);
  expect(await page.evaluate(() => ({ ...window.__pyn.walkPad.vector }))).toEqual({ x: 0, z: 0, run: false });
  const stop = await page.evaluate(() => window.__pyn.walk.avatar.pos.clone());
  await page.evaluate(() => { for (let i = 0; i < 20; i++) window.__pyn.walk.update(0.05); });
  expect(await moved(stop)).toBeLessThan(0.01);

  // A swipe on the right half of the canvas turns the view and does not walk.
  const yaw0 = await page.evaluate(() => window.__pyn.rig.walkYaw);
  const vp = page.viewportSize();
  const x = vp.width * 0.75;
  const y = vp.height * 0.4;
  await page.evaluate(([x, y]) => {
    const c = document.querySelector('canvas');
    const ev = (type, dx) => c.dispatchEvent(new PointerEvent(type, { pointerType: 'touch', pointerId: 9, bubbles: true, clientX: x + dx, clientY: y }));
    ev('pointerdown', 0);
    for (let i = 1; i <= 10; i++) ev('pointermove', i * 10);
    ev('pointerup', 100);
  }, [x, y]);
  expect(await page.evaluate(() => window.__pyn.rig.walkYaw)).not.toBeCloseTo(yaw0, 2);
  const after = await page.evaluate(() => window.__pyn.walk.avatar.pos.clone());
  await page.evaluate(() => { for (let i = 0; i < 20; i++) window.__pyn.walk.update(0.05); });
  expect(await moved(after)).toBeLessThan(0.01);
  expect(page.errors).toEqual([]);
});
