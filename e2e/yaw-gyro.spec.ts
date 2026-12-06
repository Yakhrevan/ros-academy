import { expect, test } from '@playwright/test';

test('M5 yaw gyro shows bias drift at rest and can be reset by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/ros-academy/#/labs');
  await page.getByRole('button', { name: 'Open simulation: Yaw gyro', exact: true }).click();
  const lab = page.getByRole('region', { name: 'Yaw gyro drift lab' });
  const status = lab.getByRole('status');
  await expect(status).toHaveText(/True yaw: 0\.00°.*Estimated yaw: 12\.00°.*Drift: 12\.00°/);
  const bias = lab.getByRole('slider', { name: 'Gyro bias (°/s)' });
  await bias.press('ArrowLeft');
  await bias.press('ArrowLeft');
  await expect(bias).toHaveValue('0');
  await expect(status).toContainText('Drift: 0.00°');
  const rate = lab.getByRole('slider', { name: 'True yaw rate (°/s)' });
  await rate.press('ArrowLeft');
  await expect(status).toContainText('True yaw: -6.00°');
  await expect(status).toContainText('Estimated yaw: -6.00°');
  await lab.getByRole('button', { name: 'Reset gyro lab' }).press('Enter');
  await expect(status).toContainText('Drift: 12.00°');
  await expect(page.getByLabel('Session lab progress')).toHaveAttribute('value', '0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
