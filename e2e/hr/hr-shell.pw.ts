import { expect, Page, test } from '@playwright/test';
import { execFileSync } from 'child_process';
import * as path from 'path';
import { login, logoff } from '../enter-order/enter-order';

/**
 * Human Resource shell: who sees the module, and the HR setup page.
 *   switched off -> not seen; switched on but not given -> not seen; module given but no menu -> pages refuse;
 *   menus given -> card, menu, HR home and HR setup work.
 *
 * It WRITES: module switch, modules and menus of the user, HR setup. Use a throw-away database only.
 *   CUFMS_E2E_PG="host=localhost port=5499 user=... dbname=cufms_refactor_hr"  (database behind the API)
 *   CUFMS_E2E_PSQL=<path of psql, default psql>
 *   CUFMS_E2E_USER = a user who has House Keeping 213 and 214; the test gives Human Resource to this same user.
 *   HR_SHOTS=<dir> saves screenshots.
 */
const PG = process.env.CUFMS_E2E_PG ?? '';
const USER = Number(process.env.CUFMS_E2E_USER ?? 0);
const MODULE = 'Human Resource';

const sql = (text: string): string =>
  execFileSync(process.env.CUFMS_E2E_PSQL ?? 'psql', ['-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-d', PG, '-c', text], {
    encoding: 'utf8',
  }).trim();

async function shot(page: Page, name: string): Promise<void> {
  if (!process.env.HR_SHOTS) return;
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(process.env.HR_SHOTS, `${name}.png`), fullPage: true });
}

const home = (page: Page) => page.goto('/');
const hrCard = (page: Page) => page.getByText(MODULE, { exact: true });

test.describe('Human Resource shell', () => {
  test.skip(!PG || !USER, 'CUFMS_E2E_PG and CUFMS_E2E_USER are needed (throw-away database)');
  test.use({ baseURL: process.env.CUFMS_BASE_URL });

  test.beforeEach(() => {
    sql(`call hkcufms.sp_set_module_enabled(4, false);
         delete from hkcufms.sysmodulectrl where idsno = ${USER} and moduleno = 4;
         delete from hrcufms.erpmenu where userid = ${USER};
         delete from hrcufms.hr_user_role;
         update hrcufms.hr_gl_account set gl_code = null;
         update hrcufms.hr_setting set updated_at = null, pf_percent = 10, pf_service = 1, pf_office_percent = 0;
         update btcufms.sysids set idsloginflag = 0 where idsno = ${USER};`);
  });
  test.afterEach(async ({ page }) => logoff(page));

  test('only a user with permission sees it, and HR setup is kept', async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('dialog', (d) => d.accept());

    await login(page);

    await test.step('switched off: no card, not in the module list, page refuses', async () => {
      await expect(page.getByText('House Keeping', { exact: true }).first()).toBeVisible();
      await expect(hrCard(page)).toHaveCount(0);
      await page.goto('/housekeeping/user-module-control');
      await expect(page.locator('#Data')).toContainText('Booth');
      await expect(page.locator('#Data')).not.toContainText(MODULE);
      await page.goto('/hr/hr-setup');
      await expect(page.getByText('HR setup cannot be opened')).toBeVisible();
      await expect(page).toHaveURL(/hr-setup/);
    });

    await test.step('switched on, not given: still not seen', async () => {
      sql('call hkcufms.sp_set_module_enabled(4, true)');
      await home(page);
      await expect(page.getByText('House Keeping', { exact: true }).first()).toBeVisible();
      await expect(hrCard(page)).toHaveCount(0);
      await page.goto('/hr/hr-home');
      await expect(page.getByText('Human Resource cannot be opened')).toBeVisible();
      await shot(page, '1-refused');
    });

    await test.step("give the module in User's Module Control", async () => {
      await page.goto('/housekeeping/user-module-control');
      const row = page.locator('#Data tr', { hasText: MODULE });
      await expect(row).toBeVisible();
      const loaded = page.waitForResponse(/GetModulesByUserId/i);
      await page.locator('input[formcontrolname="IDNumber"]').fill(String(USER));
      await page.locator('input[formcontrolname="IDNumber"]').press('Tab');
      await loaded;
      await expect(page.locator('#Data tr', { hasText: 'House Keeping' }).locator('input')).toBeChecked();
      await row.locator('input').check();
      const saved = page.waitForResponse(/Module\/AssignedModules/i);
      await page.getByRole('button', { name: 'Save', exact: true }).click();
      expect((await saved).status()).toBe(200);
    });

    await test.step('module without a screen: the setup refuses', async () => {
      await page.goto('/hr/hr-setup');
      await expect(page.getByText('HR setup cannot be opened')).toBeVisible();
    });

    await test.step("give the menus in Generate User's Menu Accessibility", async () => {
      await page.goto('/housekeeping/generate-user-menu-accessibility');
      await page.locator('#IDNumber').fill(String(USER));
      await page.locator('#IDNumber').press('Tab');
      await expect(page.locator('#selectedModule option', { hasText: MODULE })).toHaveCount(1);
      await page.locator('#selectedModule').selectOption({ label: MODULE });
      await expect(page.locator('#Data')).toContainText('HR Setup');
      await page.getByRole('button', { name: 'All Mark', exact: true }).click();
      await shot(page, '2-menus');
      const saved = page.waitForResponse((r) => r.request().method() === 'POST' && /menu/i.test(r.url()));
      await page.getByRole('button', { name: /Update|Save|Submit/ }).first().click();
      expect((await saved).status()).toBe(200);
      expect(sql(`select string_agg(menuno::text, ',' order by menuno) from hrcufms.erpmenu where userid = ${USER}`)).toBe('401,410,411,430,431,432,440,442');
    });

    await test.step('the card opens HR home', async () => {
      await home(page);
      await shot(page, '3-dashboard');
      await hrCard(page).first().click();
      await expect(page).toHaveURL(/\/hr\/hr-home/);
      await expect(page.getByRole('heading', { name: 'HR home' })).toBeVisible();
      await shot(page, '4-hr-home');
    });

    await test.step('HR setup: a wrong account is refused, a good one is kept after reload', async () => {
      await page.getByRole('link', { name: 'Open HR setup' }).click();
      await expect(page.getByText('Standard values, not saved yet')).toBeVisible();
      await shot(page, '5-setup-new');
      const first = page.locator('#hrAccounts tbody tr').first();
      await first.locator('input').fill('999999999');
      await first.locator('input').press('Tab');
      await expect(first).toContainText('999999999 is not an active account');
      await page.locator('#hrSave').click();
      await expect(page.getByText('Correct the accounts marked in red first.')).toBeVisible();
      await shot(page, '6-setup-wrong');

      const code = (await first.locator('select option').nth(1).innerText()).split(' - ')[0];
      await first.locator('input').fill(code);
      await first.locator('input').press('Tab');
      await expect(first).toContainText('Set');
      await page.locator('#hrPf').fill('8.5');
      await page.locator('#hrPfOffice').fill('7.25');
      await page.locator('#hrPfWho').selectOption({ label: 'All employees' });
      await page.locator('#hrUsers tbody tr').filter({ has: page.locator(`td.m:text-is("${USER}")`) }).locator('select').selectOption({ label: 'HR Officer' });
      const saved = page.waitForResponse((r) => r.request().method() === 'POST' && /HumanResource\/Setup/i.test(r.url()));
      await page.locator('#hrSave').click();
      expect((await (await saved).json()).Success).toBe(true);
      await expect(page.getByText('Standard values, not saved yet')).toHaveCount(0);

      await page.reload();
      await expect(first.locator('input')).toHaveValue(code);
      await expect(page.locator('#hrPf')).toHaveValue('8.5');
      expect(sql('select pf_percent, pf_office_percent, pf_service from hrcufms.hr_setting')).toBe('8.50|7.25|0');
      await shot(page, '7-setup-saved');
      await page.goto('/hr/hr-home');
      await expect(page.getByText('Your role: HR Officer')).toBeVisible();
    });

    await test.step('small laptop: the page itself does not scroll sideways', async () => {
      await page.setViewportSize({ width: 1024, height: 768 });
      for (const p of ['hr-home', 'hr-setup']) {
        await page.goto(`/hr/${p}`);
        await expect(page.locator('h1.cu-page-title')).toBeVisible();
        await shot(page, `8-small-${p}`);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      }
      await page.setViewportSize({ width: 1440, height: 900 });
    });

    await test.step('switched off again: gone at once, and the other modules still work', async () => {
      sql('call hkcufms.sp_set_module_enabled(4, false)');
      await home(page);
      await expect(page.getByText('House Keeping', { exact: true }).first()).toBeVisible();
      await expect(hrCard(page)).toHaveCount(0);
      await page.getByText('House Keeping', { exact: true }).first().click();
      await expect(page).toHaveURL(/housekeeping/);
    });

    expect(problems).toEqual([]);
  });
});
