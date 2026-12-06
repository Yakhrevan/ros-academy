import { expect, test } from '@playwright/test';

test('M5 tracks a loop, reports progress and resets without touching M4', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/ros-academy/#/labs');
  await page.getByRole('button', { name: 'Open simulation: Waypoint tracking', exact: true }).click();
  const lab = page.getByRole('region', { name: 'Differential-drive waypoint tracking' });
  await lab.getByRole('combobox', { name: 'Route', exact: true }).selectOption('loop');
  await lab.getByRole('combobox', { name: 'Starting heading' }).selectOption('90');
  await lab.getByRole('button', { name: 'Track waypoints' }).click();
  await expect(lab.getByText(/Route complete:/)).toContainText('4 / 4 waypoints');
  await expect(lab.getByText(/Peak cross-track error:/)).toBeVisible();
  await expect(lab.getByRole('img')).toBeVisible();
  await expect(page.getByLabel('Session lab progress')).toHaveAttribute('value', '0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(376);
  await lab.getByRole('button', { name: 'Reset tracking' }).click();
  await expect(lab.getByRole('combobox', { name: 'Route', exact: true })).toHaveValue('corner');
  await expect(lab.getByRole('img')).toHaveCount(0);
});
