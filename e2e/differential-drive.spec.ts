import { expect, test } from '@playwright/test';

test('M5 drive responds to keyboard inputs without changing M4 progress', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/ros-academy/#/labs');
  await page.getByRole('button', { name: 'Open simulation: Differential drive & odometry', exact: true }).click();
  const lab = page.getByRole('region', { name: 'Differential-drive kinematics' });
  await expect(lab).toBeVisible();
  const progress = page.getByLabel('Session lab progress');
  await expect(progress).toHaveAttribute('value', '0');
  await lab.getByRole('button', { name: 'Simulate drive' }).click();
  await expect(lab.getByText(/Final pose:/)).toContainText('x 1.000 m, y 0.000 m');
  await expect(lab.getByRole('img', { name: /Simulated path/ })).toBeVisible();
  await lab.getByRole('slider', { name: /Right wheel speed/ }).press('ArrowRight');
  await expect(lab.getByText(/Final pose:/)).toHaveCount(0);
  await lab.getByRole('button', { name: 'Simulate drive' }).click();
  await expect(lab.getByText(/Final pose:/)).toContainText('heading 0.833 rad');
  await expect(progress).toHaveAttribute('value', '0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(376);
  await lab.getByRole('button', { name: 'Reset drive' }).click();
  await expect(lab.getByRole('slider', { name: /Right wheel speed/ })).toHaveValue('4');
  await expect(lab.getByRole('img')).toHaveCount(0);
});
