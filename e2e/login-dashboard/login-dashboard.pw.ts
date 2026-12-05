import { expect, test } from '@playwright/test';
import { env, focusedElement, focusKey, login, logoff, saveOrAssert, EnterOrderRecording } from '../enter-order/enter-order';

/**
 * Phase 2 checks: Login (Enter order, Show button, cooperative name) and Dashboard (module
 * cards, quick actions, recently opened). Same environment variables as the Enter-order helper
 * (CUFMS_BASE_URL, CUFMS_API_URL, CUFMS_E2E_USER, CUFMS_E2E_PASSWORD, CUFMS_E2E_TERMINAL).
 *
 * Login Enter order: record on the old app (main) with ENTER_ORDER_RECORD=1, assert on the new one.
 */

const base = () => env('CUFMS_BASE_URL').replace(/\/$/, '');

test('Login: Enter moves User ID -> Password -> Sign In, and Enter in Password logs in', async ({ page }) => {
  await page.goto(`${base()}/sign-in?ab=${encodeURIComponent(env('CUFMS_E2E_TERMINAL', '1'))}`);
  const start = page.locator('#username');
  await start.waitFor({ state: 'visible' });
  await start.focus();
  const startFocus = await focusedElement(page);
  const steps: EnterOrderRecording['steps'] = [];

  const press = async (n: number, fill: string | undefined) => {
    if (fill !== undefined) await page.keyboard.type(fill, { delay: 20 });
    await page.keyboard.press('Enter');
    // Enter in Password focuses Sign In and the same key press clicks it (old app too), so the login
    // runs; wait until it has left the sign-in page so a slow API cannot change what is recorded.
    if (n === 2) await page.waitForURL((u) => !u.pathname.includes('sign-in'), { timeout: 15000 });
    await page.waitForTimeout(400);
    const f = await focusedElement(page);
    steps.push({ step: n, input: { fill: fill === undefined ? undefined : n === 2 ? '<password>' : fill }, focus: f, focusKey: focusKey(f), dialogs: [], toasts: [] });
  };
  await press(1, env('CUFMS_E2E_USER'));
  await press(2, env('CUFMS_E2E_PASSWORD'));
  try {
    // already logged in by the Enter in Password; the next Enter has nothing to do on the sign-in page
    expect(new URL(page.url()).pathname).not.toContain('sign-in');
    steps.push({ step: 3, input: {}, focus: { tag: 'page', formcontrolname: null, id: null, name: null, type: null, text: null }, focusKey: 'left-sign-in', dialogs: [], toasts: [] });
  } finally {
    await logoff(page);
  }
  saveOrAssert('login', {
    route: '/sign-in',
    start: '#username',
    recordedFrom: base(),
    recordedAt: new Date().toISOString(),
    startFocus,
    steps,
  });
});

test('Login: Show button toggles the password, cooperative name is shown, ?ab= is kept', async ({ page }) => {
  await page.goto(`${base()}/sign-in?ab=7`);
  await page.locator('#password').waitFor();
  if (process.env.CUFMS_NEW_UI !== '0') {
    await expect(page.locator('#cooperative-name')).not.toBeEmpty({ timeout: 10000 });
    await expect(page.locator('#password')).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Show' }).click();
    await expect(page.locator('#password')).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Hide' }).click();
    await expect(page.locator('#password')).toHaveAttribute('type', 'password');
    // Tab order is unchanged: the Show button is skipped
    await page.locator('#password').focus();
    await page.keyboard.press('Tab');
    expect((await focusedElement(page)).id).toBe('submit');
  }
  // no ?ab= -> same error toast as before
  await page.goto(`${base()}/sign-in`);
  await page.locator('#username').fill('1');
  await page.locator('#password').fill('x');
  await page.locator('#submit').click();
  await expect(page.locator('.toast-message')).toContainText('Please use Terminal shortcut or call support!');
});

test('Dashboard: every module card opens its module, quick actions open their routes, recently opened lists them', async ({ page }) => {
  const moduleRoutes: { [name: string]: string } = { 'Accounts Service': '/accounting', 'House Keeping': '/housekeeping', Booth: '/booth' };
  const quick: [string, string][] = [
    ['Cash Deposit', '/accounting/cash-deposit'],
    ['Withdrawal', '/accounting/withdrawal'],
    ['Open Member', '/accounting/open-member-information'],
    ['Loan Disbursement', '/accounting/loan-disbursement'],
    ['General Journal', '/accounting/general-journal-transactions'],
    ['Member Statement', '/accounting/member-statement'],
    ['Cash Book Report', '/accounting/cash-book-report'],
    ['Day End Process', '/accounting/day-end-process'],
  ];
  const goHome = async () => {
    await page.goto(base() + '/');
    await page.locator('.db-module, .menuList').first().waitFor({ timeout: 20000 });
  };
  try {
    await login(page);
    await page.locator('.db-module, .menuList').first().waitFor({ timeout: 20000 });
    const names = (await page.locator('.db-module b, .menuList p').allTextContents()).map((t) => t.trim());
    expect(names.length).toBeGreaterThan(0);
    console.log('Module cards:', names.join(', '));
    for (const name of names) {
      await goHome();
      await page.getByText(name, { exact: true }).first().click();
      const route = moduleRoutes[name] ?? '/';
      await page.waitForURL((u) => u.pathname.startsWith(route) && u.pathname !== '/', { timeout: 20000 });
      console.log(`Module ${name} -> ${new URL(page.url()).pathname}`);
    }
    if (process.env.CUFMS_NEW_UI !== '0') {
      for (const [label, route] of quick) {
        await goHome();
        await page.locator('.db-action', { hasText: label }).click();
        await page.waitForURL((u) => u.pathname === route, { timeout: 20000 });
        await page.waitForTimeout(1500); // let the menu register the screen
        console.log(`Quick action ${label} -> ${route}`);
      }
      await goHome();
      const recent = (await page.locator('.db-recent__row').allTextContents()).map((t) => t.trim());
      console.log('Recently opened:', recent.join(' | '));
      expect(recent.length).toBeGreaterThan(0);
      expect(recent[0]).toContain('Day End Process');
    }
  } finally {
    await logoff(page);
  }
});
