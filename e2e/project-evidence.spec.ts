import { expect, test } from '@playwright/test';

test('M7 all ten evidence benches open without touching manual checklists', async ({page})=>{
  await page.setViewportSize({width:375,height:820});
  const ids=['diff-drive','mecanum-amr','warehouse-amr','line-follower','slam-navigation','pick-place','multi-robot','fleet-management','industrial-safety','embedded-bridge'];
  for(const id of ids){
    await page.goto('/ros-academy/#/projects/'+id);
    const run=page.getByRole('button',{name:'Run evidence check'});
    await run.press('Enter');
    await expect(page.getByRole('status')).toContainText('Nominal criterion met');
    await page.getByLabel('Evidence fixture').selectOption('fault');
    await run.press('Enter');
    await expect(page.getByRole('status')).toContainText('Fault detected');
    await expect(page.getByText('0 of 3 steps self-checked')).toBeVisible();
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.getByText('Read runnable TypeScript source').click();
  await expect(page.getByText(/export function runProjectBench/)).toBeVisible();
});
