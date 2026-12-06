import { expect, test } from '@playwright/test';

test('M5 ultrasonic cone and timeout respond to keyboard on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/ros-academy/#/labs');
  await page.getByRole('button', { name: 'Open simulation: Ultrasonic echo', exact: true }).click();
  const lab = page.getByRole('region', { name: 'Ultrasonic echo lab' });
  const status = lab.getByRole('status');
  await expect(status).toContainText('Range: 1.20 m · Echo: 7.00 ms');
  const cone = lab.getByRole('slider', { name: 'Full cone width (°)' });
  await cone.press('Home');
  await expect(cone).toHaveValue('10');
  await expect(status).toContainText('Range: 2.40 m');
  await lab.getByRole('slider', { name: 'Echo maximum range (m)' }).press('Home');
  await expect(status).toContainText('No return. Timeout: 2.92 ms');
  await lab.getByRole('slider', { name: 'Echo maximum range (m)' }).press('End');
  await lab.getByRole('combobox', { name: 'Ultrasonic scene' }).selectOption('empty');
  await expect(status).toContainText('No return. Timeout: 23.32 ms');
  await expect(page.getByLabel('Session lab progress')).toHaveAttribute('value', '0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
