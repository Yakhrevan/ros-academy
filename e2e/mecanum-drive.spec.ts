import { expect, test } from '@playwright/test';

test('M5 Mecanum teaches strafe wheel signs and supports keyboard edits and reset', async ({page}) => {
  await page.setViewportSize({width:375,height:820});
  await page.goto('/ros-academy/#/labs');
  await page.getByRole('button', { name: 'Open simulation: Mecanum drive', exact: true }).click();
  const lab = page.getByRole('region',{name:'Mecanum drive kinematics'});
  await lab.getByRole('button',{name:'Simulate Mecanum'}).click();
  await expect(lab.getByText(/Wheel speeds/)).toContainText('FL -4.000, FR 4.000, RL 4.000, RR -4.000');
  await expect(lab.getByText(/Final pose:/)).toContainText('x 0.000 m, y 0.400 m');
  const slider = lab.getByRole('slider',{name:'Yaw rate (rad/s)',exact:true});
  await slider.press('ArrowRight');
  await expect(lab.getByRole('img')).toHaveCount(0);
  await lab.getByRole('button',{name:'Simulate Mecanum'}).click();
  await expect(lab.getByText(/Final pose:/)).toContainText('yaw 0.500 rad');
  await expect(page.getByLabel('Session lab progress')).toHaveAttribute('value','0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(376);
  await lab.getByRole('button',{name:'Reset Mecanum'}).click();
  await expect(slider).toHaveValue('0');
  await expect(lab.getByRole('img')).toHaveCount(0);
});
