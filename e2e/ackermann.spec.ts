import { expect, test } from '@playwright/test';

test('M5 Ackermann changes steering with keyboard and resets without affecting M4', async ({page}) => {
  await page.setViewportSize({width:375,height:820});
  await page.goto('/ros-academy/#/labs');
  await page.getByRole('button', { name: 'Open simulation: Ackermann steering', exact: true }).click();
  const lab = page.getByRole('region',{name:'Ackermann steering geometry'});
  const steering = lab.getByRole('slider',{name:'Steering angle (degrees)',exact:true});
  await lab.getByRole('button',{name:'Simulate Ackermann'}).click();
  await expect(lab.getByText(/Rear-axle radius/)).toContainText('0.693 m');
  await expect(lab.getByRole('img')).toBeVisible();
  await steering.press('Home');
  await expect(steering).toHaveValue('-35');
  await expect(lab.getByRole('img')).toHaveCount(0);
  await lab.getByRole('button',{name:'Simulate Ackermann'}).click();
  await expect(lab.getByText(/Final pose:/)).toContainText('yaw -1.400 rad');
  await expect(page.getByLabel('Session lab progress')).toHaveAttribute('value','0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(376);
  await lab.getByRole('button',{name:'Reset Ackermann'}).click();
  await expect(steering).toHaveValue('30');
  await expect(lab.getByRole('img')).toHaveCount(0);
});
