import { expect, test } from '@playwright/test';

test('challenge grading, persistence and navigation work in browser', async ({ page }) => {
  await page.goto('/ros-academy/');
  await expect(page.getByRole('heading', { name: /Understand how robots really work/i })).toBeVisible();
  await page.getByRole('button', { name: 'Games & quizzes' }).click();
  await expect(page.getByRole('heading', { name: 'Games & Challenges' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Start challenge/i })).toHaveCount(6);
  await page.getByRole('button', { name: /Start challenge/i }).first().click();
  await page.getByRole('button', { name: /The topic name/i }).click();
  await page.getByRole('button', { name: /Check answer/i }).click();
  await expect(page.locator('.explanation-box')).toContainText('Not yet');
  await page.getByRole('button', { name: /subscription callback in a node/i }).click();
  await page.getByRole('button', { name: /Check answer/i }).click();
  await expect(page.locator('.explanation-box')).toContainText('Correct');
  await page.getByRole('button', { name: /Choose another challenge/i }).click();
  await expect(page.getByText('1 of 6 challenges passed')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Games & quizzes' }).click();
  await expect(page.getByText('1 of 6 challenges passed')).toBeVisible();
});

test('project roadmap opens and manual checklist persists across reload', async ({ page }) => {
  await page.goto('/ros-academy/');
  await page.locator('.sidebar').getByRole('button', { name: 'Projects', exact: true }).click();
  await expect(page.getByRole('button', { name: /View project roadmap/i })).toHaveCount(4);
  await page.getByRole('button', { name: /View project roadmap/i }).first().click();
  await expect(page.getByRole('heading', { name: /Differential-drive robot/i })).toBeVisible();
  await expect(page.getByText(/check_urdf robot.urdf/)).toBeVisible();
  await page.getByRole('checkbox').first().check();
  await expect(page.getByText('1 of 3 steps self-checked')).toBeVisible();
  await page.reload();
  await page.locator('.sidebar').getByRole('button', { name: 'Projects', exact: true }).click();
  await page.getByRole('button', { name: /View project roadmap/i }).first().click();
  await expect(page.getByRole('checkbox').first()).toBeChecked();
});

test('lesson progress stays accurate and all main sections remain reachable', async ({ page }) => {
  await page.goto('/ros-academy/');
  await page.getByRole('button', { name: 'Learning path' }).click();
  await expect(page.getByText('15 available').first()).toBeVisible();
  await page.getByRole('button', { name: /Explore lessons/i }).first().click();
  await expect(page.getByText('0 of 15 available lessons completed')).toBeVisible();
  await page.getByRole('button', { name: /All learning paths/i }).click();
  await page.getByRole('button', { name: 'ROS visualizer' }).click();
  await expect(page.getByRole('heading', { name: /ROS 2 Communication Lab/i })).toBeVisible();
});

for (const width of [320, 768, 1280]) {
  test(`layout does not overflow horizontally at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto('/ros-academy/');
    await expect(page.getByRole('heading', { name: /Understand how/i })).toBeVisible();
    const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(hasHorizontalOverflow).toBe(false);
  });
}
