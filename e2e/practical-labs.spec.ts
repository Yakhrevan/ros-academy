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
for (const width of [320,375,768,1024,1440]) {
  test('M4 practical lab layout fits '+width+'px', async ({page}, testInfo) => {
for (const width of [320,375,768]) {
  test('M4 practical lab layout fits '+width+'px', async ({page}) => {
    await page.setViewportSize({width,height:820});
    await page.goto('/ros-academy/#/labs/debug');
    await expect(page.getByRole('heading',{name:'ROS graph debugging'})).toBeVisible();
    await page.getByRole('button',{name:'Run simulation'}).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth+1)).toBe(false);
    await page.screenshot({ path: testInfo.outputPath(`lab-${width}.png`), fullPage: true });
    await page.getByRole('button', { name: 'All practical labs' }).click();
    await expect(page.getByRole('button', { name: 'Open Publisher and subscriber', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth+1)).toBe(false);
    await page.screenshot({ path: testInfo.outputPath(`catalog-${width}.png`), fullPage: true });
  });
}

test('M4 all nine labs preserve existing journal, assessment and XP evidence', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/ros-academy/#/lesson/ros-nodes');
  const notes = page.getByRole('textbox', { name: 'Notes for Nodes, topics & message flow' });
  await notes.fill('Existing ROS study evidence');
  await page.getByRole('button', { name: 'Bookmark lesson' }).click();
  await page.getByRole('checkbox', { name: /I can explain the main concept/i }).check();
  const quiz = page.locator('.quiz-panel');
  await quiz.getByRole('button', { name: /subscriber node and its callback/i }).click();
  await quiz.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.locator('.xp-pill')).toContainText('10 XP');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('ros-academy:assessment-v1')!).attempts.length)).toBe(1);
  await page.locator('.sidebar').getByRole('button', { name: 'Practical labs' }).click();
  const snapshot = () => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(key => key.startsWith('ros-academy:')).sort().map(key => [key, localStorage.getItem(key)])));
  const before = await snapshot();
  const missions: [string, Record<string,string>][] = [
    ['Publisher and subscriber', {'Publisher topic':'/chatter','Publisher message type':'std_msgs/msg/String'}],
    ['QoS compatibility', {'Publisher reliability':'reliable'}],
    ['Service request and response', {'Service name':'/add_two_ints','Request a':'20','Request b':'22'}],
    ['Action goal and cancellation', {'Goal distance (m)':'3','Cancel request':'after first feedback'}],
    ['Parameter validation', {'Requested speed (m/s)':'0.5','Parameter type':'double'}],
    ['TF2 coordinate transformation', {'map to base_link yaw (degrees)':'90'}],
    ['URDF joint modelling', {'Joint type':'revolute','Requested joint angle (degrees)':'90'}],
    ['Navigation and occupancy mapping', {'Simulated observation':'reveal corridor','Corridor state':'clear'}],
    ['ROS graph debugging', {'Subscriber topic':'/scan','Subscriber type':'sensor_msgs/msg/LaserScan','Subscriber reliability':'best effort'}],
  ];
  for (const [title, controls] of missions) {
    await page.getByRole('button',{name:'Open '+title,exact:true}).click();
    for (const [label,value] of Object.entries(controls)) await page.getByLabel(label,{exact:true}).selectOption(value);
    await page.getByRole('button',{name:'Run simulation'}).click();
    await expect(page.getByText('Mission passed',{exact:true})).toBeVisible();
    await page.getByRole('button',{name:'All practical labs'}).click();
  }
  await expect(page.getByText('9 / 9 labs passed this session')).toBeVisible();
  await expect(page.getByText('AMR integration exercise: 5 / 5')).toBeVisible();
  await expect(page.locator('.xp-pill')).toContainText('10 XP');
  expect(await snapshot()).toEqual(before);
  await page.locator('.sidebar').getByRole('button',{name:'Mastery & assessment'}).click();
  await expect(page.locator('.mastery-history li')).toHaveCount(1);
  await page.locator('.sidebar').getByRole('button',{name:'Practical labs'}).click();
  await expect(page.getByText('0 / 9 labs passed this session')).toBeVisible();
  await page.goto('/ros-academy/#/lesson/ros-nodes');
  await expect(notes).toHaveValue('Existing ROS study evidence');
  await expect(page.getByRole('button',{name:'Bookmarked'})).toHaveAttribute('aria-pressed','true');
  await expect(page.getByRole('checkbox',{name:/I can explain the main concept/i})).toBeChecked();
  await expect(page.locator('.xp-pill')).toContainText('10 XP');
});

test('M4 keyboard controls, reset and history preserve explicit execution', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  await page.goto('/ros-academy/#/labs');
  const open = page.getByRole('button', { name: 'Open Publisher and subscriber', exact: true });
  await open.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  const topic = page.getByRole('combobox', { name: 'Publisher topic', exact: true });
  const type = page.getByRole('combobox', { name: 'Publisher message type', exact: true });
  await topic.focus();
  await page.keyboard.press('End');
  await expect(topic).toHaveValue('/chatter');
  await page.keyboard.press('Tab');
  await expect(type).toBeFocused();
  await page.keyboard.press('End');
  await expect(type).toHaveValue('std_msgs/msg/String');
  await expect(page.getByText('Runs: 0', { exact: true })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Run simulation' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Mission passed', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Reset configuration' }).click();
  await expect(topic).toHaveValue('/status');
  await expect(type).toHaveValue('std_msgs/msg/Int32');
  await expect(page.getByText('Runs: 0', { exact: true })).toBeVisible();
  await expect(page.getByText('Mission passed', { exact: true })).toHaveCount(0);
  await expect(page.getByText('1 / 9 labs passed this session')).toBeVisible();
  await page.getByRole('button', { name: 'Run simulation' }).click();
  await expect(page.getByText('Mission not yet passed', { exact: true })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#\/labs$/);
  await page.goForward();
  await expect(page).toHaveURL(/#\/labs\/pubsub$/);
  await expect(topic).toHaveValue('/status');
  await expect(page.getByText('Runs: 0', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
