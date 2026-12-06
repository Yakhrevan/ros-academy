import { expect, test } from '@playwright/test';

test('M10 encrypts, previews and restores local progress with explicit keyboard confirmation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/ros-academy/');
  await page.evaluate(() => {
    localStorage.setItem('ros-academy:dashboard-progress', JSON.stringify({ completed: ['linux-files'], xp: 44, lastLessonId: 'linux-files' }));
    localStorage.setItem('ros-academy:study-v1', JSON.stringify({ 'linux-files': { note: 'Private fixed test note', bookmarked: true, checkpoints: ['practice'] } }));
    localStorage.setItem('other-application', 'kept');
  });
  await page.reload();
  await page.getByRole('button', { name: 'Offline & backup' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Offline & backup' })).toBeVisible();
  await page.getByLabel('New backup passphrase').fill('release test passphrase');
  const transfer = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download encrypted backup' }).press('Enter');
  const downloaded = await transfer;
  expect(downloaded.suggestedFilename()).toMatch(/\.rosbackup$/);
  const path = (await downloaded.path())!;

  await page.evaluate(() => {
    localStorage.setItem('ros-academy:dashboard-progress', JSON.stringify({ completed: [], xp: 0, lastLessonId: '' }));
    localStorage.removeItem('ros-academy:study-v1');
  });
  await page.getByLabel('Encrypted backup file').setInputFiles(path);
  await page.getByLabel('Backup passphrase', { exact: true }).fill('intentional wrong passphrase');
  await page.getByRole('button', { name: 'Preview restore' }).press('Enter');
  await expect(page.getByText(/Cannot unlock backup/)).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('ros-academy:dashboard-progress')!).xp)).toBe(0);

  await page.getByLabel('Backup passphrase', { exact: true }).fill('release test passphrase');
  await page.getByRole('button', { name: 'Preview restore' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Restore preview' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Restore records' })).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  await page.getByRole('checkbox', { name: 'Replace the listed records and reload.' }).check();
  const reload = page.waitForEvent('load');
  await page.getByRole('button', { name: 'Restore records' }).press('Enter');
  await reload;
  await expect(page.locator('.xp-pill')).toContainText('44 XP');
  const stored = await page.evaluate(() => ({
    note: JSON.parse(localStorage.getItem('ros-academy:study-v1')!)['linux-files'].note,
    unrelated: localStorage.getItem('other-application'),
  }));
  expect(stored).toEqual({ note: 'Private fixed test note', unrelated: 'kept' });
});

test('M10 production shell and unvisited lazy routes work offline under /ros-academy/', async ({ page, context }) => {
  test.skip(!process.env.PLAYWRIGHT_PRODUCTION, 'Service worker installs only in the production build.');
  await page.goto('/ros-academy/#/release');
  await expect(page.getByText('Offline learning is ready on this browser.')).toBeVisible({ timeout: 15000 });
  expect(await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toMatch(/\/ros-academy\/sw\.js$/);
  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Offline & backup' })).toBeVisible();
    await page.goto('/ros-academy/#/workspace');
    await expect(page.getByRole('heading', { name: /Virtual ROS 2/i })).toBeVisible();
    await page.goto('/ros-academy/#/labs/qos');
    await expect(page.getByRole('heading', { name: 'QoS compatibility' })).toBeVisible();
    await page.getByRole('button', { name: 'Run simulation' }).click();
    await expect(page.getByText('Mission not yet passed')).toBeVisible();
    await page.goto('/ros-academy/#/projects/diff-drive');
    await expect(page.getByRole('heading', { name: /Differential-drive robot/i })).toBeVisible();
    const magic = await page.evaluate(async () => new DataView(await (await fetch('/ros-academy/models/amr/industrial-amr.glb')).arrayBuffer()).getUint32(0, true));
    expect(magic).toBe(0x46546c67);
  } finally {
    await context.setOffline(false);
  }
});
