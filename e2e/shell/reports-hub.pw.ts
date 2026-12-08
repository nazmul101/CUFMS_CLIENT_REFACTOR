import { expect, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { login, logoff } from '../enter-order/enter-order';

/**
 * Reports hub (/accounting/menu/cs-reports and /accounting/menu/accounting-reports): clicking the
 * group in the left menu opens the hub with every leaf report of that group (same text and route as
 * expected/menu.json, which is the left menu), and clicking a report opens the left menu's route.
 * Reports themselves are not opened beyond the route change. Same environment as the Enter-order helper.
 */
const GROUPS: [string, string][] = [
  ['CS Reports', '/accounting/menu/cs-reports'],
  ['Accounting Reports', '/accounting/menu/accounting-reports'],
];

function leavesOf(group: string): string[] {
  const rows: string[] = JSON.parse(fs.readFileSync(path.join(__dirname, 'expected', 'menu.json'), 'utf8'))['Accounts Service'];
  const out: string[] = [];
  let inGroup = false;
  for (const row of rows) {
    const [lvl, name, href] = row.split(' | ');
    if (lvl === '1') inGroup = name === group;
    else if (inGroup && href !== '(group)') out.push(`${name} | ${href}`);
  }
  return out;
}

test('Reports hub: every leaf report of CS Reports and Accounting Reports, opening the left-menu route', async ({ page }) => {
  test.setTimeout(180000);
  const read = () =>
    page.evaluate(() =>
      Array.from(document.querySelectorAll('.rh a.sf-link')).map(
        (a) => `${(a.querySelector('.rh-name')?.textContent || '').trim().replace(/\s+/g, ' ')} | ${a.getAttribute('href')}`
      )
    );

  try {
    await login(page, 'Accounts Service');
    await page.waitForURL((u) => u.pathname.startsWith('/accounting'));
    await page.evaluate(() => localStorage.removeItem('cufms.reportStars'));

    for (const [name, url] of GROUPS) {
      const expected = leavesOf(name);
      expect(expected.length, `${name} leaves in menu.json`).toBeGreaterThan(0);
      await page.locator('.cu-sidebar button.cu-nav-1', { hasText: new RegExp(`^\\s*${name}\\s*$`) }).click();
      await page.waitForURL((u) => u.pathname === url);
      await expect(page.locator('.rh h1.cu-page-title')).toHaveText(name, { timeout: 20000 });
      await expect(page.locator('.rh a.sf-link').first()).toBeVisible({ timeout: 20000 });
      const found = await read();
      // same reports, same order as the left menu, nothing added
      expect(found, name).toEqual(expected);
      await expect(page.locator('.rh-sub')).toContainText(`${expected.length} reports`);
      console.log(`${name}: ${found.length} reports match the left menu`);
      if (name !== 'CS Reports') continue;

      // CS Reports: group filter, search and star (browser storage only)
      const cs = leavesOf('CS Reports');
      const firstGroup = page.locator('.rh-g[data-group]').first();
      const groupCount = Number(await firstGroup.locator('i').textContent());
      await firstGroup.click();
      expect((await read()).length).toBe(groupCount);
      await page.locator('.rh-g', { hasText: 'All reports' }).click();
      expect((await read()).length).toBe(cs.length);

      await page.locator('.rh-search__input').fill('loan');
      const filtered = await read();
      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.every((r) => r.split(' | ')[0].toLowerCase().includes('loan'))).toBe(true);
      await page.locator('.rh-search__input').fill('');

      const [starName, starRoute] = cs[1].split(' | ');
      await page.locator(`.rh-row:has(a[href="${starRoute}"]) .rh-star`).click();
      await page.locator('.rh-g', { hasText: 'Starred' }).click();
      expect(await read()).toEqual([`${starName} | ${starRoute}`]);
      await page.locator(`.rh-row:has(a[href="${starRoute}"]) .rh-star`).click();
      await expect(page.locator('.rh-empty')).toBeVisible();
      await page.locator('.rh-g', { hasText: 'All reports' }).click();
      console.log('CS Reports: group filter, search and star OK');
    }

    // a report link opens the same route as the left menu
    const [, route] = leavesOf('Accounting Reports')[0].split(' | ');
    await page.locator(`.rh a.sf-link[href="${route}"]`).click();
    await page.waitForURL((u) => u.pathname === route);
    console.log(`Accounting Reports: link opens ${route}`);
  } finally {
    await page.evaluate(() => localStorage.removeItem('cufms.reportStars')).catch(() => undefined);
    await logoff(page);
  }
});
