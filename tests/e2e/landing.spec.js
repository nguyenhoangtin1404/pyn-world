import { test, expect } from './helpers.js';

test('landing page at / renders media, switches languages, opens legal modal, and links to /3d/', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Tháp Nghinh Phong/);
  await expect(page.locator('#s0-title')).toHaveText('Tháp Nghinh Phong');

  // Hero image loads cleanly
  const heroImg = page.locator('#sec-0 img.bg-img');
  await expect(heroImg).toHaveAttribute('src', '/media/hero-dawn.jpg');
  expect(await heroImg.evaluate((img) => img.complete && img.naturalWidth === 1100)).toBe(true);

  // Language switcher updates copy
  await page.locator('.lang-btn[data-lang="en"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#s0-title')).toHaveText('Nghinh Phong Tower');
  await page.locator('.lang-btn[data-lang="vi"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');

  // Scroll through sections to trigger lazy Three.js, Wind 2D canvas, and Night LED image
  for (const id of ['sec-1', 'sec-2', 'sec-3']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
  }
  await expect(page.locator('#sec-3 .reveal')).toHaveClass(/in-view/);
  const nightImg = page.locator('#sec-3 img.bg-img');
  await expect(nightImg).toHaveAttribute('src', '/media/night-led.jpg');
  await expect.poll(async () => nightImg.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);

  // 3D CTA points to /3d/
  await expect(page.locator('#btn-3d')).toHaveAttribute('href', '/3d/');

  // Legal modal opens and closes with Escape
  await page.locator('#legal-open-btn').click();
  await expect(page.locator('#legal-modal')).toHaveClass(/open/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#legal-modal')).not.toHaveClass(/open/);

  expect(page.errors).toEqual([]);
});
