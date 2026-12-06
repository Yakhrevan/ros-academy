import { expect, test } from '@playwright/test';

test('M5 occupancy mapping reveals occluded cells from a second viewpoint on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/ros-academy/#/labs');
  await page.getByRole('button', { name: 'Open simulation: Occupancy mapping', exact: true }).click();
  const lab = page.getByRole('region', { name: 'Occupancy mapping lab' });
  const status = lab.getByRole('status');
  await expect(status).toHaveText('0 free · 0 occupied · 45 unknown');
  await lab.getByRole('button', { name: 'Scan from west' }).press('Enter');
  await expect(lab.getByRole('cell', { name: 'Cell 4, 2: occupied' })).toBeVisible();
  await expect(lab.getByRole('cell', { name: 'Cell 5, 2: unknown' })).toBeVisible();
  await lab.getByRole('button', { name: 'Scan from east' }).press('Space');
  await expect(lab.getByRole('cell', { name: 'Cell 5, 2: free' })).toBeVisible();
  await expect(lab.getByRole('cell', { name: 'Cell 0, 0: unknown' })).toBeVisible();
  await expect(status).toHaveText('16 free · 1 occupied · 28 unknown');
  await lab.getByRole('button', { name: 'Reset occupancy map' }).press('Enter');
  await expect(status).toHaveText('0 free · 0 occupied · 45 unknown');
  await expect(page.getByLabel('Session lab progress')).toHaveAttribute('value', '0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
