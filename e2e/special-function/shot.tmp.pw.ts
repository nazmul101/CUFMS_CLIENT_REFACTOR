import { test } from '@playwright/test';
import { login, logoff, openRoute } from '../enter-order/enter-order';
test('shot', async ({ page }) => {
  try { await login(page, 'Accounts Service');
  for (const r of (process.env.SHOTS || '').split(',')) { await openRoute(page, '/accounting/'+r); await page.waitForTimeout(3500);
  await page.screenshot({ path: 'e2e/special-function/results/'+r+'.png' }); } } finally { await logoff(page); }
});
