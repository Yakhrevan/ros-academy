import { expect, test } from '@playwright/test';

test('M5 planner comparison shows equivalent costs and handles unknown space on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/ros-academy/#/labs');
  await page.getByRole('button', { name: 'Open simulation: A* vs Dijkstra', exact: true }).click();
  const lab = page.getByRole('region', { name: 'A* vs Dijkstra lab' });
  const statuses = lab.getByRole('status');
  await expect(statuses).toHaveCount(2);
  for (const status of await statuses.all()) await expect(status).toContainText('Path cost: 8 · 8 moves');
  await lab.getByRole('combobox', { name: 'Planner scenario' }).selectOption('unknownGate');
  for (const status of await statuses.all()) await expect(status).toContainText('No path');
  await lab.getByRole('checkbox', { name: 'Allow unknown cells (cost 3)' }).press('Space');
  for (const status of await statuses.all()) await expect(status).toContainText('Path cost: 8 · 6 moves');
  await expect(page.getByLabel('Session lab progress')).toHaveAttribute('value', '0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
