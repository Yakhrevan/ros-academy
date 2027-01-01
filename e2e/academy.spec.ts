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
  await expect(page.getByRole('button', { name: /View project roadmap/i })).toHaveCount(11);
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
  await expect(page.getByText('2 available lessons')).toBeVisible();
  await page.getByLabel('Learning path').selectOption('Industrial Engineering');
  await expect(page.getByRole('heading', { name: 'No matching lessons' })).toBeVisible();
  await page.getByRole('button', { name: /Clear filters/i }).click();
  await expect(page.getByText('47 available lessons')).toBeVisible();
  await expect(page.getByText('2 available lessons', { exact: true })).toBeVisible();
  await page.getByLabel('Learning path').selectOption('Industrial Engineering');
  await expect(page.getByRole('heading', { name: 'No matching lessons' })).toBeVisible();
  await page.getByRole('button', { name: /Clear filters/i }).click();
  await expect(page.getByText('42 available lessons')).toBeVisible();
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

test('M2 journal saves notes, bookmarks and personal checkpoints after reload', async ({ page }) => {
  await page.goto('/ros-academy/#/lesson/ros-nodes');
  await expect(page.getByRole('heading', { name: 'Study notes & checkpoints' })).toBeVisible();
  const notes = page.getByRole('textbox', { name: 'Notes for Nodes, topics & message flow' });
  await notes.fill('Publisher -> topic -> subscription; check QoS.');
  await page.getByRole('button', { name: 'Bookmark lesson' }).click();
  await page.getByRole('checkbox', { name: /I can explain the main concept/i }).check();
  await expect(page.getByText(/1 of 3 self-checked/)).toBeVisible();
  await page.reload();
  await expect(notes).toHaveValue('Publisher -> topic -> subscription; check QoS.');
  await expect(page.getByRole('button', { name: 'Bookmarked' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('checkbox', { name: /I can explain the main concept/i })).toBeChecked();
  await page.locator('.sidebar').getByRole('button', { name: 'My study dashboard' }).click();
  await expect(page).toHaveURL(/#\/study$/);
  await expect(page.getByRole('heading', { name: 'Bookmarked lessons' })).toBeVisible();
  await expect(page.getByText('Publisher -> topic -> subscription; check QoS.')).toBeVisible();
  await expect(page.getByText('1 / 141')).toBeVisible();
  await expect(page.getByText('0 / 47')).toBeVisible();
  await expect(page.getByText('1 / 126')).toBeVisible();
  await expect(page.getByText('0 / 42')).toBeVisible();
});

test('M2 self-checks do not award XP, mark lessons complete or alter graded progress', async ({ page }) => {
  await page.goto('/ros-academy/#/lesson/services');
  await expect(page.getByText(/suggested topic first/i)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Nodes, topics & message flow' })).toBeVisible();
  await page.getByRole('checkbox', { name: /I tried the example or simulation/i }).check();
  await page.getByRole('checkbox', { name: /I know where this applies/i }).check();
  await expect(page.getByText(/2 of 3 self-checked/)).toBeVisible();
  await page.locator('.sidebar').getByRole('button', { name: 'My study dashboard' }).click();
  await expect(page.getByText('2 / 141')).toBeVisible();
  await expect(page.getByText('0 / 47')).toBeVisible();
  await expect(page.locator('.xp-pill')).toContainText('0 XP');
  await page.goto('/ros-academy/#/paths/ros-2-core');
  await expect(page.getByText(/0 of \d+ available lessons completed/)).toBeVisible();
  await expect(page.getByText('2 / 126')).toBeVisible();
  await expect(page.getByText('0 / 42')).toBeVisible();
  await expect(page.locator('.xp-pill')).toContainText('0 XP');
  await page.goto('/ros-academy/#/paths/ros-2-core');
  await expect(page.getByText('0 of 3 available lessons completed')).toBeVisible();
});

test('M2 roadmap shows every published lesson and navigable advisory prerequisites', async ({ page }) => {
  await page.goto('/ros-academy/#/paths/linux-fundamentals');
  await expect(page.getByRole('heading', { name: 'Published lesson sequence' })).toBeVisible();
  const steps = page.locator('.course-roadmap-step');
  await expect(steps).toHaveCount(15);
  await expect(steps.nth(1)).toContainText('Linux filesystem & navigation');
  await expect(steps.nth(1)).toContainText('1 suggested prerequisite');
  await steps.nth(1).getByRole('button', { name: /Open lesson/i }).click();
  await expect(page).toHaveURL(/#\/lesson\/linux-process$/);
  await expect(page.getByRole('heading', { name: 'Study notes & checkpoints' })).toBeVisible();
  await page.getByRole('button', { name: 'Linux filesystem & navigation' }).click();
  await expect(page).toHaveURL(/#\/lesson\/linux-files$/);
});

for (const width of [320, 375, 768]) {
  test(`M2 journal, study dashboard and roadmap fit ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    for (const route of ['study', 'paths/linux-fundamentals', 'lesson/ros-nodes']) {
      await page.goto('/ros-academy/#/' + route);
      await expect(page.locator('.main-content')).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      expect(overflow, `horizontal overflow at ${width}px for ${route}`).toBe(false);
    }
  });
}

test('M3 standard lesson attempts are submitted, persisted and separate from one-time XP', async ({ page }) => {
  await page.goto('/ros-academy/#/lesson/ros-nodes');
  const quiz = page.locator('.quiz-panel');
  await quiz.getByRole('button', { name: /The topic name/i }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('ros-academy:assessment-v1') || '{"attempts":[]}').attempts.length)).toBe(0);
  await quiz.getByRole('button', { name: 'Check answer' }).click();
  await expect(quiz.getByRole('status')).toContainText('Not quite');
  await quiz.getByRole('button', { name: 'Try again' }).click();
  await quiz.getByRole('button', { name: /subscriber node and its callback/i }).click();
  await quiz.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.locator('.xp-pill')).toContainText('10 XP');
  await quiz.getByRole('button', { name: 'Practise again' }).click();
  await quiz.getByRole('button', { name: /subscriber node and its callback/i }).click();
  await quiz.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.locator('.xp-pill')).toContainText('10 XP');
  await page.locator('.sidebar').getByRole('button', { name: 'Mastery & assessment' }).click();
  await expect(page).toHaveURL(/#\/mastery$/);
  await expect(page.getByRole('heading', { name: 'Mastery & assessment' })).toBeVisible();
  await expect(page.locator('.mastery-stats')).toContainText('1 / 47');
  await expect(page.locator('.mastery-stats')).toContainText('1 / 42');
  await expect(page.locator('.mastery-stats')).toContainText('On track');
  await expect(page.locator('.mastery-history li')).toHaveCount(3);
  await page.reload();
  await expect(page.locator('.mastery-history li')).toHaveCount(3);
  await expect(page.locator('.xp-pill')).toContainText('10 XP');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('ros-academy:assessment-v1')!).attempts.map((a: { correct: boolean }) => a.correct))).toEqual([false, true, true]);
});

test('M3 Linux command check records explicit attempts without marking a lesson complete', async ({ page }) => {
  await page.goto('/ros-academy/#/lesson/linux-files');
  await page.locator('.lesson-stage-nav').getByRole('button', { name: /Check.*Test your understanding/i }).click();
  const quiz = page.locator('.knowledge-check');
  await expect(quiz.getByText('What does pwd print?')).toBeVisible();
  await quiz.getByRole('button', { name: /All files in the directory/i }).click();
  await quiz.getByRole('button', { name: 'Check answer' }).click();
  await expect(quiz).toContainText('Not quite');
  await page.locator('.sidebar').getByRole('button', { name: 'Mastery & assessment' }).click();
  await expect(page.locator('.mastery-stats')).toContainText('1 / 47');
  await expect(page.locator('.mastery-stats')).toContainText('1 / 42');
  await expect(page.locator('.mastery-stats')).toContainText('Need revision');
  await expect(page.locator('.mastery-history')).toContainText('Linux check · pwd');
  await expect(page.locator('.xp-pill')).toContainText('0 XP');
  await expect(page.locator('.mastery-topics')).not.toContainText('Lesson marked complete');
});

test('M3 challenge history distinguishes practice from lesson mastery', async ({ page }) => {
  await page.goto('/ros-academy/#/games/match-concept');
  await page.getByRole('button', { name: /The topic name/i }).click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.getByRole('button', { name: /subscription callback in a node/i }).click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.locator('.sidebar').getByRole('button', { name: 'Mastery & assessment' }).click();
  await expect(page.locator('.mastery-stats')).toContainText('0 / 47');
  await expect(page.locator('.mastery-stats')).toContainText('0 / 42');
  await expect(page.locator('.mastery-history li')).toHaveCount(2);
  await expect(page.locator('.mastery-history')).toContainText('2 challenge submissions');
  await expect(page.locator('.xp-pill')).toContainText('15 XP');
});

for (const width of [320, 375, 768]) {
  test(`M3 mastery dashboard and assessment interaction fit ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto('/ros-academy/#/mastery');
    await expect(page.getByRole('heading', { name: 'Mastery & assessment' })).toBeVisible();
    await expect(page.getByLabel('Learning path')).toBeVisible();
    const overflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflows).toBe(false);
  });
}

test('M8 professional curriculum exposes mobile practice evidence without changing existing progress', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.addInitScript(() => {
    localStorage.setItem('ros-academy:dashboard-progress', JSON.stringify({ completed: ['linux-files'], lastLessonId: 'linux-files', xp: 20 }));
  });
  await page.goto('/ros-academy/#/paths/industrial-engineering');
  await expect(page.getByText('0 of 3 available lessons completed')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Robot safety: risk review and evidence boundaries' })).toBeVisible();
  await page.locator('.course-roadmap-step').filter({ has: page.getByRole('heading', { name: 'Robot safety: risk review and evidence boundaries', exact: true }) })
    .getByRole('button', { name: 'Open lesson' }).click();
  await expect(page).toHaveURL(/#\/lesson\/industrial-risk-review$/);
  await expect(page.getByRole('heading', { name: 'Apply it in practice' })).toBeVisible();
  const reveal = page.getByText('Check expected evidence', { exact: true });
  const evidence = page.getByText(/Each line identifies mode, exposed person/);
  await expect(evidence).toBeHidden();
  await reveal.focus();
  await page.keyboard.press('Enter');
  await expect(evidence).toBeVisible();
  await expect(page.getByRole('link', { name: 'OSHA Industrial Robots and Robot System Safety' })).toHaveAttribute('href', /^https:\/\/www\.osha\.gov\//);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.goto('/ros-academy/#/paths/linux-fundamentals');
  await expect(page.getByText('1 of 15 available lessons completed')).toBeVisible();
});
