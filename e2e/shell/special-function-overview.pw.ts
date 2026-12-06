import { expect, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { login, logoff } from '../enter-order/enter-order';

/**
 * Special Function overview (/accounting/special-function): every Special Function menu item in
 * expected/menu.json (the old top bar) is on the page with the same text and route, and nothing else.
 * The page is opened the way a user does: click "Special Function" in the left menu, which also
 * opens its sub-menu. Same environment variables as the Enter-order helper.
 */
test('Special Function overview lists every Special Function menu item with its route', async ({ page }) => {
  const menu: string[] = JSON.parse(fs.readFileSync(path.join(__dirname, 'expected', 'menu.json'), 'utf8'))['Accounts Service'];
  const expected: string[] = [];
  let inside = false;
  for (const row of menu) {
    const [lvl, name, href] = row.split(' | ');
    if (lvl === '1') inside = name === 'Special Function';
    else if (inside && href !== '(group)') expected.push(`${name} | ${href}`);
  }
  expect(expected.length, 'Special Function items in menu.json').toBeGreaterThan(0);

  try {
    await login(page, 'Accounts Service');
    await page.waitForURL((u) => u.pathname.startsWith('/accounting'));
    const group = page.locator('.cu-sidebar button.cu-nav-1', { hasText: 'Special Function' });
    await group.click();
    await page.waitForURL((u) => u.pathname === '/accounting/special-function');
    await expect(page.locator('.sf-link').first()).toBeVisible({ timeout: 20000 });
    await expect(page.locator('.cu-sidebar button.cu-nav-1', { hasText: 'Special Function' })).toHaveAttribute('aria-expanded', 'true');

    const read = () =>
      page.evaluate(() =>
        Array.from(document.querySelectorAll('.sf-link')).map(
          (a) => `${(a.childNodes[0]?.textContent || '').trim().replace(/\s+/g, ' ')} | ${a.getAttribute('href')}`
        )
      );
    const found = await read();
    expect([...found].sort()).toEqual([...expected].sort());

    // search filters the cards client-side
    await page.locator('.sf-search__input').fill('loan');
    const filtered = await read();
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((r) => r.toLowerCase().includes('loan'))).toBe(true);

    // a link opens the same route as the left menu
    await page.locator('.sf-search__input').fill('');
    const first = expected[0].split(' | ')[1];
    await page.locator(`.sf-link[href="${first}"]`).click();
    await page.waitForURL((u) => u.pathname === first);
    console.log(`Special Function overview: ${found.length} items match menu.json; search and link OK`);
  } finally {
    await logoff(page);
  }
});
