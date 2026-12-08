import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff, openRoute } from '../enter-order/enter-order';

/**
 * Loan Account Maintenance parity (New Loan Application + its guarantor tabs, Loan Account Reject,
 * Loan Application Report, Loan Payment Schedule, Loan Guarantor Verification): record, on the old
 * app, (1) the visible labels / inputs / selects / buttons / table headers of the page content, each
 * kind in its own DOM order, and (2) the Enter focus sequence (up to 12 presses, nothing filled,
 * stops on a button, mutating API calls aborted). Assert the new app gives the same.
 *
 *   old: CUFMS_BASE_URL=http://localhost:4400 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/loan
 *   new: CUFMS_BASE_URL=http://localhost:4401 npx playwright test -c e2e/playwright.config.ts e2e/loan
 */
interface Shot {
  key: string;
  route: string;
  /** tab link / button to click before the snapshot (guarantor tabs, Details pop-up) */
  tab?: string;
  /** localStorage values set before opening the route (Return Schedule page) */
  storage?: Record<string, string>;
  /** no Enter sequence (pop-up over the page) */
  noEnter?: boolean;
}
const returnSchedule = JSON.stringify({
  ApplicationDate: '01/07/2027', LoanMemberNo: '1', LoanMemberName: 'Test Member', LoanApplicationAmount: '200000',
  LoanGracePeriod: '1', LoanInstallmentAmount: '9415', LoanInterestRate: '12', LoanLastInstallmentAmount: '9388',
  LoanNoInstallment: '24', DepositMode: '1', LoanFirstInstallmentdate: '01/08/2027', LoanSecondInstallmentdate: '01/09/2027',
  LoanInterestCalMethod: '1',
});
const shots: Shot[] = [
  { key: 'new-loan-application', route: '/accounting/new-loan-application' },
  { key: 'new-loan-application--share', route: '/accounting/new-loan-application', tab: 'a[href="#share-guarantor-b1"]' },
  { key: 'new-loan-application--deposit', route: '/accounting/new-loan-application', tab: 'a[href="#deposit-guarantor-b1"]' },
  { key: 'new-loan-application--property', route: '/accounting/new-loan-application', tab: 'a[href="#property-guarantor-b1"]' },
  { key: 'new-loan-application--details', route: '/accounting/new-loan-application', tab: 'button:has-text("Details")', noEnter: true },
  {
    key: 'loan-return-schedule',
    route: '/accounting/loan-return-schedule',
    storage: { returnScheduleData: returnSchedule, accountTypeTitle: JSON.stringify('General Loan') },
  },
  { key: 'loan-account-reject', route: '/accounting/loan-account-reject' },
  { key: 'loan-application-report', route: '/accounting/loan-application-report' },
  { key: 'loan-payment-schedule', route: '/accounting/loan-payment-schedule' },
  { key: 'loan-guarantor-verification', route: '/accounting/loan-guarantor-verification' },
];

const dir = path.join(__dirname, 'expected');
const record = process.env.ENTER_ORDER_RECORD === '1';

const snapshotFn = () => {
  const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container, .cu-topbar, app-header, app-navbar';
  const vis = (el: Element) => {
    const r = (el as HTMLElement).getBoundingClientRect();
    const s = getComputedStyle(el as HTMLElement);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden';
  };
  const labels: string[] = [], controls: string[] = [], buttons: string[] = [], ths: string[] = [];
  document.querySelectorAll('label, input, select, textarea, button, th, h1, h2, h3, h4, h5, h6, [role=tab]').forEach((el) => {
    if (el.closest(skip) || !vis(el)) return;
    const tag = el.tagName.toLowerCase();
    const t = (el.textContent || '').trim().replace(/\s+/g, ' ');
    if (/^h\d$/.test(tag)) return; // headings move into a new title row
    if (tag === 'label') {
      if (t) labels.push(`label: ${t}`);
    } else if (tag === 'th') ths.push(`th: ${t}`);
    else if (tag === 'button' || (tag === 'input' && ['button', 'submit'].includes((el as HTMLInputElement).type)))
      buttons.push(`button: ${t || (el as HTMLInputElement).value}`);
    else if (tag === 'select') {
      const o = Array.from((el as HTMLSelectElement).options).length;
      controls.push(`select: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} ro=${(el as HTMLSelectElement).disabled} opts=${o > 0}`);
    } else {
      const i = el as HTMLInputElement;
      controls.push(
        `${tag}[${i.type || ''}]: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} readonly=${i.readOnly} disabled=${i.disabled}`
      );
    }
  });
  return [...labels, '--', ...controls, '--', ...buttons, '--', ...ths];
};

async function enterSequence(page: Page, dialogs: { list: string[] }): Promise<string[]> {
  const startSel = await page.evaluate(() => {
    document.querySelectorAll('[data-ln-start]').forEach((e) => e.removeAttribute('data-ln-start'));
    const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container';
    const els = Array.from(document.querySelectorAll('input, select, textarea')).filter((el) => {
      const i = el as HTMLInputElement;
      const r = i.getBoundingClientRect();
      return !el.closest(skip) && r.width > 0 && r.height > 0 && !i.disabled && !i.readOnly && i.type !== 'hidden';
    });
    if (!els.length) return null;
    els[0].setAttribute('data-ln-start', '1');
    return '[data-ln-start="1"]';
  });
  const enter: string[] = [];
  if (!startSel) return ['(no focusable input)'];
  await page.locator(startSel).focus();
  enter.push('start: ' + focusKey(await focusedElement(page)));
  for (let i = 0; i < 12; i++) {
    const tag = await page.evaluate(() => document.activeElement?.tagName ?? '');
    if (tag === 'BUTTON' || tag === 'BODY' || tag === 'A') break;
    dialogs.list = [];
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    const f = focusKey(await focusedElement(page));
    enter.push(f + dialogs.list.map((d) => ` [dialog ${d}]`).join(''));
  }
  return enter;
}

test('Loan Account Maintenance pages keep the same fields and Enter order', async ({ page }) => {
  test.setTimeout(15 * 60_000);
  const result: Record<string, { fields: string[]; enter: string[] }> = {};
  const fails: string[] = [];
  const dialogs = { list: [] as string[] };
  page.on('dialog', async (d) => {
    dialogs.list.push(`${d.type()}: ${d.message()}`);
    await d.accept().catch(() => undefined);
  });
  // never let a mutating call reach the API
  await page.route(/\/(Post|Save|Update|Delete|Insert|Process|Calculate|Transfer|Reverse|Execute|Add|Remove|Release|Refund|Reject)[A-Za-z]*/i, (r) => {
    const u = new URL(r.request().url());
    if (/\/Get[A-Za-z]*$/i.test(u.pathname) || (r.request().resourceType() !== 'xhr' && r.request().resourceType() !== 'fetch')) return r.continue();
    return r.abort();
  });
  // Return Schedule calculates on the API (POST): answer it here with two fixed rows instead
  await page.route(/\/ReturnScheduleData$/i, (r) =>
    r.fulfill({
      contentType: 'application/json',
      body: JSON.stringify([
        { ID: 1, LoanMthDate: '2027-08-01T00:00:00', InstlAmt: 9415, LoanAmt: 200000, IntAmt: 2000, LoanPayable: 192585 },
        { ID: 2, LoanMthDate: '2027-09-01T00:00:00', InstlAmt: 9415, LoanAmt: 192585, IntAmt: 1926, LoanPayable: 185096 },
      ]),
    })
  );
  try {
    await login(page, 'Accounts Service');
    for (const s of shots) {
      dialogs.list = [];
      try {
        // each shot starts from a fresh page: go elsewhere first so the component is re-created
        await openRoute(page, '/accounting');
        await page.waitForTimeout(500);
        if (s.storage) await page.evaluate((kv) => Object.entries(kv).forEach(([k, v]) => localStorage.setItem(k, v)), s.storage);
        await openRoute(page, s.route);
        await page.waitForTimeout(3000);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        if (s.tab) {
          await page.locator(s.tab).click();
          await page.waitForTimeout(800);
        }
        const fields = await page.evaluate(snapshotFn);
        const enter = s.noEnter ? [] : await enterSequence(page, dialogs);
        if (s.noEnter) await page.keyboard.press('Escape').catch(() => undefined);
        await page.evaluate(() => document.querySelectorAll('ngb-modal-window .close').forEach((b) => (b as HTMLElement).click()));
        result[s.key] = { fields, enter };
      } catch (e) {
        result[s.key] = { fields: [`ERROR ${(e as Error).message.split('\n')[0]}`], enter: [] };
      }
    }
  } finally {
    await logoff(page);
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(path.join(__dirname, 'results'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'results', 'actual.json'), JSON.stringify(result, null, 2) + '\n');
  if (record) {
    for (const [k, v] of Object.entries(result)) fs.writeFileSync(path.join(dir, `${k}.json`), JSON.stringify(v, null, 2) + '\n');
    console.log(`Recorded ${Object.keys(result).length} snapshots`);
    return;
  }
  const rows: string[] = [];
  for (const [k, v] of Object.entries(result)) {
    const exp = JSON.parse(fs.readFileSync(path.join(dir, `${k}.json`), 'utf8'));
    const fOk = JSON.stringify(exp.fields) === JSON.stringify(v.fields);
    const eOk = JSON.stringify(exp.enter) === JSON.stringify(v.enter);
    rows.push(`${k}: fields ${fOk ? 'ok' : 'FAIL'} / enter ${eOk ? 'ok' : 'FAIL'}`);
    if (!fOk || !eOk) fails.push(k);
  }
  console.log(rows.join('\n'));
  expect(fails, 'snapshots that differ').toEqual([]);
});
