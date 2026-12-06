import { expect, test } from '@playwright/test';

test('M5 LiDAR separates range-limit hits from no return on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/ros-academy/#/labs');
  const lab = page.getByRole('region', { name: '2D LiDAR scan lab' });
  const status = lab.getByRole('status');
  await expect(status).toContainText('Forward beam: 3.00 m');
  const range = lab.getByRole('slider', { name: 'Maximum range (m)' });
  await range.focus();
  await range.press('ArrowLeft');
  await range.press('ArrowLeft');
  await expect(range).toHaveValue('3');
  await expect(status).toContainText('Forward beam: 3.00 m');
  await range.press('ArrowLeft');
  await expect(status).toContainText('Forward beam: No return');
  await range.press('End');
  const heading = lab.getByRole('slider', { name: 'Sensor heading (°)' });
  await heading.focus();
  for (let i = 0; i < 6; i++) await heading.press('ArrowRight');
  await expect(heading).toHaveValue('90');
  await expect(status).toContainText('Forward beam: 2.00 m');
  await lab.getByRole('combobox', { name: 'LiDAR scene' }).selectOption('clear');
  await expect(status).toContainText('0 hits, 13 without a return');
  await lab.getByText('Read all 13 beam measurements').click();
  await expect(lab.getByRole('listitem')).toHaveCount(13);
  await expect(page.getByLabel('Session lab progress')).toHaveAttribute('value', '0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
