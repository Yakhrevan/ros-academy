import { expect, test } from '@playwright/test';

test('M4 practical labs navigation, explicit simulation, retry and isolated progress', async ({ page }) => {
  await page.goto('/ros-academy/');
  await page.locator('.sidebar').getByRole('button',{name:'Practical labs'}).click();
  await expect(page).toHaveURL(/#\/labs$/);
  await expect(page.getByRole('heading',{name:'Practical ROS 2 labs'})).toBeVisible();
  await expect(page.getByText('0 / 9 labs passed this session')).toBeVisible();
  await page.getByRole('button',{name:'Open Publisher and subscriber'}).click();
  await expect(page).toHaveURL(/#\/labs\/pubsub$/);
  await page.getByRole('button',{name:'Run simulation'}).click();
  await expect(page.getByText('Mission not yet passed')).toBeVisible();
  await page.getByLabel('Publisher topic').selectOption('/chatter');
  await page.getByLabel('Publisher message type').selectOption('std_msgs/msg/String');
  await expect(page.getByText('1 / 9 labs passed this session')).toHaveCount(0);
  await page.getByRole('button',{name:'Run simulation'}).click();
  await expect(page.getByText('Mission passed',{exact:true})).toBeVisible();
  await expect(page.getByText('1 / 9 labs passed this session')).toBeVisible();
  await page.getByRole('button',{name:'Run simulation'}).click();
  await expect(page.getByText('1 / 9 labs passed this session')).toBeVisible();
  await expect(page.locator('.xp-pill')).toContainText('0 XP');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('ros-academy:assessment-v1') || '{"attempts":[]}').attempts)).toEqual([]);
  await page.getByRole('button',{name:'All practical labs'}).click();
  await expect(page.getByText('1 / 9 labs passed this session')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#\/labs\/pubsub$/);
  await page.reload();
  await expect(page.getByText('0 / 9 labs passed this session')).toBeVisible();
});
test('M4 occupancy planning respects unknown cells and displays the computed path', async ({ page }) => {
  await page.goto('/ros-academy/#/labs/navigation');
  await page.getByRole('button',{name:'Run simulation'}).click();
  await expect(page.getByText('No known collision-free path')).toBeVisible();
  await page.getByLabel('Simulated observation').selectOption('reveal corridor');
  await page.getByLabel('Corridor state').selectOption('clear');
  await page.getByRole('button',{name:'Run simulation'}).click();
  await expect(page.getByText('Path found: 6 steps')).toBeVisible();
  await expect(page.getByRole('img',{name:/Occupancy grid:/})).toBeVisible();
});
for (const width of [320,375,768]) {
  test('M4 practical lab layout fits '+width+'px', async ({page}) => {
    await page.setViewportSize({width,height:820});
    await page.goto('/ros-academy/#/labs/debug');
    await expect(page.getByRole('heading',{name:'ROS graph debugging'})).toBeVisible();
    await page.getByRole('button',{name:'Run simulation'}).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth+1)).toBe(false);
  });
}
