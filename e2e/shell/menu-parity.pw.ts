import { expect, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { login, logoff } from '../enter-order/enter-order';

/**
 * Menu parity: every menu item (level, name, route) in DOM order, read from the old blue top bar
 * (deployed app) or from the new left sidebar (all groups opened). Groups (items with sub-items)
 * are written as '(group)'. Record on the old app with ENTER_ORDER_RECORD=1, assert on the new app.
 * Same environment variables as the Enter-order helper.
 */
test('left menu has the same items, order, levels and routes as the old top bar', async ({ page }) => {
  const expectedFile = path.join(__dirname, 'expected', 'menu.json');
  const result: Record<string, string[]> = {};
  try {
    await login(page);
    for (const [mod, route] of [['Accounts Service', '/accounting'], ['House Keeping', '/housekeeping']]) {
      await page.goto(process.env.CUFMS_BASE_URL + '/');
      await page.waitForTimeout(2500);
      await page.getByText(mod, { exact: true }).first().click();
      await page.waitForURL((u) => u.pathname.startsWith(route));
      await page.waitForTimeout(3000);
      const isNew = (await page.locator('.cu-sidebar').count()) > 0;
      if (isNew) {
        // open every group (level 1, then level 2)
        for (let pass = 0; pass < 3; pass++) {
          const closed = page.locator('.cu-sidebar button[aria-expanded="false"]');
          const n = await closed.count();
          for (let i = n - 1; i >= 0; i--) await closed.nth(i).click();
        }
        result[mod] = await page.evaluate(() =>
          Array.from(document.querySelectorAll('.cu-sidebar .cu-nav-1, .cu-sidebar .cu-nav-2, .cu-sidebar .cu-nav-3')).map((el) => {
            const lvl = el.classList.contains('cu-nav-1') ? 1 : el.classList.contains('cu-nav-2') ? 2 : 3;
            const href = el.getAttribute('href') ?? '(group)';
            return `${lvl} | ${(el.textContent || '').trim().replace(/\s+/g, ' ')} | ${href}`;
          })
        );
      } else {
        result[mod] = await page.evaluate(() => {
          const rows: string[] = [];
          const walk = (ul: Element, lvl: number) => {
            for (const li of Array.from(ul.querySelectorAll(':scope > li, :scope > div > li'))) {
              const a = li.querySelector(':scope > a');
              if (!a) continue;
              const sub = li.querySelector(':scope > ul.submenu');
              const hasKids = !!sub && sub.querySelectorAll('li').length > 0;
              rows.push(`${lvl} | ${(a.textContent || '').trim().replace(/\s+/g, ' ')} | ${hasKids ? '(group)' : a.getAttribute('href')}`);
              if (sub) walk(sub, lvl + 1);
            }
          };
          walk(document.querySelector('#navigation .navigation-menu')!, 1);
          return rows.filter((r) => !r.startsWith('1 | CUBIS |'));
        });
      }
    }
  } finally {
    await logoff(page);
  }
  if (process.env.ENTER_ORDER_RECORD === '1') {
    fs.writeFileSync(expectedFile, JSON.stringify(result, null, 2) + '\n');
    console.log(`Recorded menu from ${process.env.CUFMS_BASE_URL}: ${Object.entries(result).map(([k, v]) => `${k} ${v.length}`).join(', ')}`);
    return;
  }
  const expected = JSON.parse(fs.readFileSync(expectedFile, 'utf8'));
  for (const mod of Object.keys(expected)) {
    expect(result[mod], `menu of ${mod}`).toEqual(expected[mod]);
  }
  console.log(`Menu identical: ${Object.entries(result).map(([k, v]) => `${k} ${v.length} items`).join(', ')}`);
});
