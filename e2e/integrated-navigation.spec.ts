import { expect, test } from '@playwright/test';

test('M5 studio keyboard journey stops, replans and docks without changing progress', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/ros-academy/#/labs');
  await expect(page.getByRole('heading', {name:'Robot Simulation Studio'})).toBeVisible();
  const picker = page.getByRole('button', {name:'Open simulation: Integrated navigation'});
  await picker.press('Enter');
  const lab = page.getByRole('region', {name:'Integrated navigation mission'});
  await lab.getByRole('button', {name:'Scan aisle'}).press('Space');
  await lab.getByRole('button', {name:'Plan route'}).press('Enter');
  await expect(lab.getByRole('status')).toContainText('Stop: no path');
  await lab.getByRole('button', {name:'Execute one step'}).press('Enter');
  await expect(lab.getByRole('status')).toContainText('Position: (0, 2)');
  await lab.getByRole('button', {name:'Scan aisle'}).press('Enter');
  await lab.getByRole('button', {name:'Plan route'}).press('Enter');
  await expect(lab.getByRole('status')).toContainText('8 steps');
  for (let i = 0; i < 8; i++) await lab.getByRole('button', {name:'Execute one step'}).press('Enter');
  await expect(lab.getByRole('status')).toContainText('Dock reached.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole('button', {name:'All simulation labs'}).press('Enter');
  await expect(picker).toBeVisible();
  await page.getByRole('button', {name:'Open simulation: Differential drive & odometry'}).press('Enter');
  await expect(page.getByRole('region', {name:'Differential-drive kinematics'})).toHaveCount(1);
  await expect(page.getByLabel('Session lab progress')).toHaveAttribute('value','0');
});

test('M5 shows alternate AMR angles and serves the real GLB', async ({ page, request }) => {
  await page.goto('/ros-academy/#/labs');
  const model = page.getByRole('region', {name:'Industrial AMR model'});
  const side = model.getByRole('button', {name:'side'});
  await side.press('Enter');
  await expect(side).toHaveAttribute('aria-pressed', 'true');
  const image = model.getByRole('img', {name:'side angle of the industrial mobile robot'});
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(480);
  const href = await model.getByRole('link', {name:'Download 3D model (.glb)'}).getAttribute('href');
  const response = await request.get(href!);
  expect(response.ok()).toBe(true);
  expect((await response.body()).subarray(0, 4).toString()).toBe('glTF');
});
