import { expect, test } from '@playwright/test';

test('M5 swept square detects a missed obstacle and keyboard-adjustable clearance', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/ros-academy/#/labs');
  await page.getByRole('button', { name: 'Open simulation: Swept collision', exact: true }).click();
  const lab = page.getByRole('region', { name: 'Swept collision lab' });
  const status = lab.getByRole('status');
  await expect(status).toHaveText('Endpoints: clear. Swept route: contact at 30% of the route.');
  const offset = lab.getByRole('slider', { name: 'Route offset (m)' });
  await offset.press('End');
  await expect(status).toHaveText('Endpoints: clear. Swept route: clear.');
  for (let i = 0; i < 5; i++) await offset.press('ArrowLeft');
  await expect(offset).toHaveValue('1');
  const halfWidth = lab.getByRole('slider', { name: 'Robot half-width (m)' });
  await halfWidth.press('ArrowRight');
  await halfWidth.press('ArrowRight');
  await expect(status).toContainText('contact at 25%');
  await lab.getByRole('button', { name: 'Reverse route' }).press('Enter');
  await expect(status).toContainText('contact at 25%');
  await expect(page.getByLabel('Session lab progress')).toHaveAttribute('value', '0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
