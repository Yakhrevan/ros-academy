import { expect, test } from '@playwright/test';

test('M5 PID comparison runs, invalidates on keyboard changes, and resets without changing M4 progress', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/ros-academy/#/labs');
  await page.getByRole('button', { name: 'Open simulation: Wheel-speed PID', exact: true }).click();
  const lab = page.getByRole('region', { name: 'Wheel-speed PID feedback' });
  const target = lab.getByRole('slider', { name: 'Target speed (rad/s)', exact: true });
  await expect(target).toHaveValue('6');
  await lab.getByRole('button', { name: 'Compare speed control' }).click();
  await expect(lab.getByText(/PID final speed:/)).toContainText('Open-loop final speed: 3.60 rad/s');
  await expect(lab.getByRole('img')).toBeVisible();
  await target.press('ArrowRight');
  await expect(target).toHaveValue('7');
  await expect(lab.getByRole('img')).toHaveCount(0);
  await lab.getByRole('button', { name: 'Compare speed control' }).click();
  await expect(lab.getByText(/PID final speed:/)).toContainText('Open-loop final speed: 4.60 rad/s');
  await expect(page.getByLabel('Session lab progress')).toHaveAttribute('value', '0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(376);
  await lab.getByRole('button', { name: 'Reset speed control' }).click();
  await expect(target).toHaveValue('6');
  await expect(lab.getByRole('img')).toHaveCount(0);
});
