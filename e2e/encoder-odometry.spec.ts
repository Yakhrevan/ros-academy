import { expect, test } from '@playwright/test';

test('M5 encoder resolution changes the estimate, not the ideal reference', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/ros-academy/#/labs');
  await page.getByRole('button', { name: 'Open simulation: Differential drive & odometry', exact: true }).click();
  const lab = page.getByRole('region', { name: 'Differential-drive kinematics' });
  const resolution = lab.getByRole('combobox', { name: 'Encoder ticks per revolution' });
  await resolution.selectOption('8');
  await lab.getByRole('button', { name: 'Simulate drive' }).click();
  await expect(lab.getByText(/Final pose:/)).toContainText('x 1.000 m');
  await expect(lab.getByText(/Encoder estimate:/)).toContainText('x 0.982 m');
  await expect(lab.getByText(/Wheel ticks:/)).toContainText('left 25, right 25');
  await resolution.selectOption('360');
  await expect(lab.getByText(/Encoder estimate:/)).toHaveCount(0);
  await lab.getByRole('button', { name: 'Simulate drive' }).click();
  await expect(lab.getByText(/Final pose:/)).toContainText('x 1.000 m');
  await expect(lab.getByText(/Encoder estimate:/)).toContainText('x 1.000 m');
  await expect(page.getByLabel('Session lab progress')).toHaveAttribute('value', '0');
  await lab.getByRole('button', { name: 'Reset drive' }).click();
  await expect(resolution).toHaveValue('24');
  await expect(lab.getByText(/Encoder estimate:/)).toHaveCount(0);
});
