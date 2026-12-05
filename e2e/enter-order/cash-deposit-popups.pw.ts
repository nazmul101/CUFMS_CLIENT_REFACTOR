import { expect, Page, test } from '@playwright/test';
import { env, login, logoff, openRoute } from './enter-order';

/**
 * Cash Deposit pop-ups still appear after the restyle (same texts, same Yes / No handlers).
 *
 * "Voucher Already Exist": member 7 + a voucher number that is already in cscufms.transaction
 * for member 7 (e.g. the one posted by the ENTER_ORDER_POST=1 run of cash-deposit.pw.ts):
 *   CD_EXISTING_VOUCHER=<vchno> npm run e2e:enter-order -- cash-deposit-popups
 * The test answers "No", so nothing is changed: the app shows alert('Please Input Another Voucher No.').
 *
 * "Current Month Deposit Posted" needs a DPS / pension account whose current month is already paid;
 * it only runs when CD_PENSION_MEMBER and CD_PENSION_GL are given (answers "No", nothing posted).
 * "Due Interest Remaining" appears only while posting a loan closure, so it is not automated here.
 */
async function waitIdle(page: Page): Promise<void> {
  await page.waitForTimeout(400);
  await page.locator('ngx-spinner .ngx-spinner-overlay').waitFor({ state: 'hidden', timeout: 20000 }).catch(() => undefined);
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(400);
}

async function typeEnter(page: Page, value: string): Promise<void> {
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  await page.keyboard.type(value, { delay: 20 });
  await page.keyboard.press('Enter');
  await waitIdle(page);
}

test.describe('Cash Deposit pop-ups', () => {
  let dialogs: string[] = [];

  test.beforeEach(async ({ page }) => {
    dialogs = [];
    page.on('dialog', async (d) => {
      dialogs.push(d.message());
      await d.accept().catch(() => undefined);
    });
  });

  test('Voucher Already Exist', async ({ page }) => {
    const voucher = process.env.CD_EXISTING_VOUCHER;
    test.skip(!voucher, 'Set CD_EXISTING_VOUCHER to a voucher already posted for member 7.');
    try {
      await login(page, 'Accounts Service');
      await openRoute(page, '/accounting/cash-deposit');
      await page.locator('#MemberNo').waitFor({ state: 'visible', timeout: 20000 });
      await waitIdle(page);
      await page.locator('#MemberNo').focus();
      await typeEnter(page, env('CD_MEMBER', '7'));
      await expect(page.locator('#VoucherNo')).toBeFocused();
      await typeEnter(page, voucher!);

      const pop = page.locator('.modal_alert');
      await expect(pop).toBeVisible();
      await expect(pop).toContainText('Voucher Already Exist');
      await expect(pop).toContainText('Wish to Edit Voucher Information ?');
      await expect(pop.getByRole('button', { name: 'Yes' })).toBeVisible();
      await pop.getByRole('button', { name: 'No' }).click();
      await waitIdle(page);
      await expect(pop).toHaveCount(0);
      expect(dialogs).toContain('Please Input Another Voucher No.');
    } finally {
      await logoff(page);
    }
  });

  test('Current Month Deposit Posted', async ({ page }) => {
    const member = process.env.CD_PENSION_MEMBER;
    const gl = process.env.CD_PENSION_GL;
    test.skip(!member || !gl, 'Set CD_PENSION_MEMBER and CD_PENSION_GL (DPS account already paid this month).');
    try {
      await login(page, 'Accounts Service');
      await openRoute(page, '/accounting/cash-deposit');
      await page.locator('#MemberNo').waitFor({ state: 'visible', timeout: 20000 });
      await waitIdle(page);
      await page.locator('#MemberNo').focus();
      await typeEnter(page, member!);
      if (await page.locator('#VoucherNo').count()) {
        await typeEnter(page, String(9000000 + Math.floor(Math.random() * 999999)));
      }
      await typeEnter(page, gl!);

      const pop = page.locator('.modal_alert');
      await expect(pop).toBeVisible();
      await expect(pop).toContainText('Current Month Deposit Posted');
      await expect(pop).toContainText('Wish to Advance Deposit ?');
      await pop.getByRole('button', { name: 'No' }).click();
      await waitIdle(page);
      await expect(pop).toHaveCount(0);
    } finally {
      await logoff(page);
    }
  });
});
