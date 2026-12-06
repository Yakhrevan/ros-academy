import { expect, test } from '@playwright/test';

test('M9 revises a practical trace, distinguishes hint use, and preserves legacy progress on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto('/ros-academy/');
  await page.evaluate(() => localStorage.setItem('ros-academy:dashboard-progress',
    JSON.stringify({ completed: ['ros-nodes'], lastLessonId: 'ros-nodes', xp: 20 })));
  await page.reload();
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('button', { name: 'Learning coach', exact: true }).click();
  await expect(page).toHaveURL(/#\/coach$/);
  await page.getByLabel('Choose your pathway').selectOption('comms');
  const assessment = page.getByRole('article', { name: 'Case assessment' });
  await assessment.getByRole('button', { name: 'Practical trace · Untried' }).press('Enter');
  await assessment.getByRole('radio', { name: 'Increase subscriber history to 100' }).check();
  await assessment.getByRole('button', { name: 'Score case' }).press('Enter');
  await expect(assessment.getByRole('status')).toContainText('Needs review.');
  const next = page.locator('.coach-next');
  await expect(next.getByText('Revisit a missed case in your selected pathway.')).toBeVisible();
  await assessment.getByRole('button', { name: 'Try case again' }).click();
  await assessment.getByRole('button', { name: 'Show local hint' }).press('Enter');
  await assessment.getByRole('radio', { name: 'Request best effort on the subscriber' }).check();
  await assessment.getByRole('button', { name: 'Score case' }).click();
  await expect(assessment.getByRole('status')).toContainText('Correct with hint.');
  await page.reload();
  await expect(page.getByLabel('Choose your pathway')).toHaveValue('comms');
  await expect(assessment.getByRole('button', { name: 'Practical trace · Assisted' })).toBeVisible();
  await expect(next.getByText('Retry without a hint')).toBeVisible();
  await assessment.getByRole('button', { name: 'Practical trace · Assisted' }).click();
  await assessment.getByRole('radio', { name: 'Request best effort on the subscriber' }).check();
  await assessment.getByRole('button', { name: 'Score case' }).click();
  await expect(assessment.getByRole('status')).toContainText('Correct without hint.');
  await expect(assessment.getByRole('button', { name: 'Practical trace · Independent' })).toBeVisible();
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 820 });
    const layout = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      overflow: [...document.querySelectorAll('.learning-coach *')]
        .filter((element) => element.getBoundingClientRect().right > innerWidth + 1)
        .map((element) => element.tagName + '.' + element.className).slice(0, 6),
    }));
    expect(layout.width, JSON.stringify(layout)).toBeLessThanOrEqual(width + 1);
  }
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('ros-academy:dashboard-progress')!));
  expect(after).toMatchObject({ completed: ['ros-nodes'], xp: 20 });
  await page.getByRole('button', { name: /Open Embedded motor bridge/i }).click();
  await expect(page).toHaveURL(/#\/projects\/embedded-bridge$/);
});

test('M9 interview rubrics are self-review and do not create a score', async ({ page }) => {
  await page.goto('/ros-academy/#/coach');
  await page.getByText('ROS 2: the graph is visible, but scan is silent', { exact: true }).click();
  await page.getByText('Compare with the rubric', { exact: true }).filter({ visible: true }).click();
  await expect(page.getByText(/Compare requested\/offered QoS/)).toBeVisible();
  await expect(page.getByText('0 / 5', { exact: true })).toHaveCount(2);
  expect(await page.evaluate(() => localStorage.getItem('ros-academy:coach-v1'))).toBeNull();
});
