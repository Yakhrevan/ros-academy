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
  await expect(page).toHaveURL(/#\/projects\/diff-drive$/);
  await expect(page.getByRole('heading', { name: /Differential-drive robot/i })).toBeVisible();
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

test('shareable lesson and project URLs reopen the correct content directly', async ({ page }) => {
  await page.goto('/ros-academy/#/lesson/ros-nodes');
  await expect(page.getByRole('heading', { name: /Nodes, topics & message flow/i }).first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: /Nodes, topics & message flow/i }).first()).toBeVisible();
  await page.goto('/ros-academy/#/games/match-concept');
  await expect(page.getByRole('heading', { name: 'Engineering scenario' })).toBeVisible();
  await page.goto('/ros-academy/#/projects/warehouse-amr');
  await expect(page.getByRole('heading', { name: /Warehouse AMR/i }).first()).toBeVisible();
});

test('course navigation supports browser back and forward with readable paths', async ({ page }) => {
  await page.goto('/ros-academy/');
  await page.locator('.sidebar').getByRole('button', { name: 'Learning path' }).click();
  await expect(page).toHaveURL(/#\/paths$/);
  await page.getByRole('button', { name: /Explore lessons/i }).first().click();
  await expect(page).toHaveURL(/#\/paths\/linux-fundamentals$/);
  await page.goBack();
  await expect(page.getByRole('heading', { name: /Your robotics learning path/i })).toBeVisible();
  await page.goForward();
  await expect(page.getByText('0 of 15 available lessons completed')).toBeVisible();
  await page.goto('/ros-academy/#/paths/programming-for-robotics');
  await expect(page.getByRole('heading', { name: /Programming for Robotics/i }).first()).toBeVisible();
});

test('global search, concept filters and keyboard shortcut reveal all published lessons', async ({ page }) => {
  await page.goto('/ros-academy/');
  await page.keyboard.press('/');
  const search = page.getByRole('searchbox', { name: 'Search lessons and concepts' });
  await expect(search).toBeFocused();
  await search.fill('qos reliability');
  await expect(page).toHaveURL(/#\/paths$/);
  await expect(page.getByRole('heading', { name: 'DDS discovery & QoS' })).toBeVisible();
  await page.getByLabel('Learning path').selectOption('ROS 2 Internals');
  await expect(page.getByText('1 available lesson')).toBeVisible();
  await page.getByLabel('Learning path').selectOption('Industrial Engineering');
  await expect(page.getByRole('heading', { name: 'No matching lessons' })).toBeVisible();
  await page.getByRole('button', { name: /Clear filters/i }).click();
  await expect(page.getByText('22 available lessons')).toBeVisible();
  await search.fill('linux');
  await search.press('Escape');
  await expect(search).toHaveValue('');
});

test('resume skips completed recent lessons and respects incomplete progression', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('ros-academy:dashboard-progress',
    JSON.stringify({ completed: ['linux-files'], lastLessonId: 'linux-files', xp: 20 })));
  await page.goto('/ros-academy/');
  const resume = page.locator('.dashboard-resume-row');
  await expect(resume).toContainText('Processes, signals & environment');
  await expect(resume.getByRole('button', { name: /Start next lesson/i })).toBeVisible();
  await resume.getByRole('button', { name: /Start next lesson/i }).click();
  await expect(page).toHaveURL(/#\/lesson\/linux-process$/);
});

test('mobile navigation is dismissible by scrim, Escape and selecting a section', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/ros-academy/');
  const menu = page.getByRole('button', { name: 'Toggle navigation' });
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await page.getByRole('button', { name: 'Close navigation' }).click({ position: { x: 360, y: 120 }, force: true });
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await page.locator('.sidebar').getByRole('button', { name: 'Games & quizzes' }).click();
  await expect(page.getByRole('heading', { name: 'Games & Challenges' })).toBeVisible();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
});
