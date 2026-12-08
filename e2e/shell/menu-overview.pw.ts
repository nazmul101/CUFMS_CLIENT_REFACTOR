import { expect, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { login, logoff } from '../enter-order/enter-order';

/**
 * Menu group overview (/<module>/menu/<group>): clicking a level-1 group in the left menu opens a
 * page with every screen of that group (same text and route as expected/menu.json, nothing else).
 * Special Function has its own page and test. Same environment variables as the Enter-order helper.
 */
const MODULES: [string, string][] = [
  ['Accounts Service', '/accounting'],
  ['House Keeping', '/housekeeping'],
];

const slug = (s: string) =>
  s.trim().replace(/\s+/g, '-').toLowerCase().replace("user's", 'user').replace(/\//g, '-').replace(/&/g, 'and').replace(/[[\]]/g, '');

for (const [mod, base] of MODULES) {
  test(`${mod}: every menu group opens an overview with all its screens`, async ({ page }) => {
    test.setTimeout(180000);
    const rows: string[] = JSON.parse(fs.readFileSync(path.join(__dirname, 'expected', 'menu.json'), 'utf8'))[mod];
    const groups = new Map<string, string[]>();
    let current = '';
    for (const row of rows) {
      const [lvl, name, href] = row.split(' | ');
      if (lvl === '1') {
        current = name;
        if (href === '(group)' && name !== 'Special Function') groups.set(name, []);
      } else if (groups.has(current) && href !== '(group)') groups.get(current)!.push(`${name} | ${href}`);
    }
    expect(groups.size, `groups of ${mod} in menu.json`).toBeGreaterThan(0);

    const read = () =>
      page.evaluate(() =>
        Array.from(document.querySelectorAll('.sf-link')).map(
          (a) => `${(a.childNodes[0]?.textContent || '').trim().replace(/\s+/g, ' ')} | ${a.getAttribute('href')}`
        )
      );

    try {
      await login(page, mod);
      await page.waitForURL((u) => u.pathname.startsWith(base));
      for (const [name, expected] of groups) {
        const url = `${base}/menu/${slug(name)}`;
        await page.locator('.cu-sidebar button.cu-nav-1', { hasText: new RegExp(`^\\s*${name}\\s*$`) }).click();
        await page.waitForURL((u) => u.pathname === url);
        await expect(page.locator('h1.cu-page-title')).toHaveText(name, { timeout: 20000 });
        await expect(page.locator('.sf-link').first()).toBeVisible({ timeout: 20000 });
        const found = await read();
        expect([...found].sort(), name).toEqual([...expected].sort());
        console.log(`${mod} / ${name}: ${found.length} screens match menu.json`);
      }

      // search filters client-side; a link opens the same route as the left menu
      const [lastName, lastExpected] = [...groups].pop()!;
      const word = lastExpected[0].split(' | ')[0].split(' ')[0].toLowerCase();
      await page.locator('.sf-search__input').fill(word);
      const filtered = await read();
      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.every((r) => r.split(' | ')[0].toLowerCase().includes(word))).toBe(true);
      const first = lastExpected[0].split(' | ')[1];
      await page.locator(`.sf-link[href="${first}"]`).click();
      await page.waitForURL((u) => u.pathname === first);
      console.log(`${mod}: search and link OK (${lastName})`);
    } finally {
      await logoff(page);
    }
  });
}
