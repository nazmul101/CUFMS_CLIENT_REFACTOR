import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff, openRoute } from '../enter-order/enter-order';

/**
 * CS Transaction parity (Transfer Deposit, New Fixed Deposit, Loan Settlement, Member Deposit Query,
 * Withdrawal, Interest Benefit Withdrawal, Loan Disbursement, Encashment, Adjustment Transactions,
 * Verify Daily CS Transactions, Daily Reverse CS Transaction): record, on the unchanged app, (1) the
 * visible labels / inputs / selects / buttons / table headers of the page content, each kind in its
 * own DOM order, and (2) the Enter focus sequence (up to 12 presses, nothing filled, stops on a
 * button, mutating API calls aborted). Assert the restyled app gives the same.
 *
 * Set CUFMS_API_URL to the API the app under test uses (the final log-off goes there).
 *   old: CUFMS_BASE_URL=http://localhost:4403 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/cs-transaction
 *   new: CUFMS_BASE_URL=http://localhost:4403 npx playwright test -c e2e/playwright.config.ts e2e/cs-transaction
 * CS_ONLY=withdrawal,encashment limits the run (and a recording) to those pages.
 */
interface Shot {
  key: string;
  route: string;
  /** no Enter sequence */
  noEnter?: boolean;
  /** value typed (once) into the field with this focus key before Enter is pressed on it (reaches the later fields) */
  fills?: Record<string, string>;
  /** Enter presses (default 16); Loan Disbursement stops early: with nothing filled a late focus() in
   * the page sometimes moves the cursor back to Application No. after several presses (timing, not layout) */
  steps?: number;
  /** extra wait (ms) after each Enter; Encashment's member lookup is sometimes slow (flaky on the original page too) */
  settle?: number;
}
const shots: Shot[] = [
  { key: 'transfer-deposit', route: '/accounting/transfer-deposit', fills: { MemberNo: '7', AccountTypeCode: '111', VoucherNo: '99001' } },
  { key: 'new-fixed-deposit', route: '/accounting/new-fixed-deposit', fills: { MemberNo: '7', AccountTypeCode: '214' } },
  { key: 'loan-settlement', route: '/accounting/loan-settlement' },
  { key: 'member-deposit-query', route: '/accounting/member-deposit-query' },
  { key: 'withdrawal', route: '/accounting/withdrawal', fills: { AccountTypeCode: '112', MemberNo: '7', TransactionTypeCode: '1', VoucherOrChqNo: '99001', VoucherNo: '99001' } },
  { key: 'interest-benefit-withdrawal', route: '/accounting/interest-benefit-withdrawal', fills: { AccountTypeCode: '214', MemberNo: '7' } },
  { key: 'loan-disbursement', route: '/accounting/loan-disbursement', steps: 4 },
  { key: 'encashment', route: '/accounting/encashment', settle: 1500, fills: { AccountTypeCode: '214', MemberNo: '7', VoucherNo: '99001' } },
  { key: 'adjustment-transactions', route: '/accounting/adjustment-transactions', fills: { AccountTypeCode: '112', MemberNo: '7', TransactionTypeCode: '1', VoucherOrChqNo: '99001', VoucherNo: '99001' } },
  { key: 'verify-daily-cs-transactions', route: '/accounting/verify-daily-cs-transactions' },
  { key: 'daily-reverse-cs-transaction', route: '/accounting/daily-reverse-cs-transaction' },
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

async function enterSequence(page: Page, dialogs: { list: string[] }, fills: Record<string, string> = {}, steps = 16, settle = 0): Promise<string[]> {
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
  const filled = new Set<string>();
  for (let i = 0; i < steps; i++) {
    const tag = await page.evaluate(() => document.activeElement?.tagName ?? '');
    if (tag === 'BUTTON' || tag === 'BODY' || tag === 'A') break;
    dialogs.list = [];
    const key = focusKey(await focusedElement(page)).split('#')[0];
    const v = key in fills && !filled.has(key) ? fills[key] : undefined;
    if (v !== undefined) {
      filled.add(key);
      await page.keyboard.press('Control+A');
      await page.keyboard.type(v);
    }
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await page.waitForTimeout(400 + settle);
    const f = focusKey(await focusedElement(page));
    enter.push((v !== undefined ? `(${v}) ` : '') + f + dialogs.list.map((d) => ` [dialog ${d}]`).join(''));
  }
  return enter;
}

test('CS Transaction pages keep the same fields and Enter order', async ({ page }) => {
  test.setTimeout(15 * 60_000);
  const result: Record<string, { fields: string[]; enter: string[] }> = {};
  const fails: string[] = [];
  const dialogs = { list: [] as string[] };
  page.on('dialog', async (d) => {
    dialogs.list.push(`${d.type()}: ${d.message()}`);
    await d.accept().catch(() => undefined);
  });
  const requests: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') requests.push(`${r.method()} ${new URL(r.url()).pathname}`);
  });
  page.on('requestfailed', (r) => requests.push(`  aborted: ${new URL(r.url()).pathname}`));
  // never let a mutating call reach the API: every POST / PUT / DELETE is aborted unless its action is a
  // known read (Get..., On...Change, Check..., Calculate..., LoadData, TransactionSearch, ...). Submit, Insert,
  // Post, Update, Reverse(Data), Verify(Data), ProcessUpdate, Delete... never get through.
  const readAction = /^(Get|On|Check|Calculate|MemDetails|LoadData|TransactionSearch|ValidDataCheck|SelectAccountFromHelp|login$|LogOff$)/i;
  await page.route('**/*', (r) => {
    const req = r.request();
    if ((req.resourceType() !== 'xhr' && req.resourceType() !== 'fetch') || req.method() === 'GET' || req.method() === 'OPTIONS')
      return r.continue();
    const last = new URL(req.url()).pathname.split('/').filter(Boolean).pop() || '';
    return readAction.test(last) ? r.continue() : r.abort();
  });
  try {
    await login(page, 'Accounts Service');
    const only = (process.env.CS_ONLY || '').split(',').filter(Boolean);
    for (const s of shots.filter((x) => !only.length || only.includes(x.key))) {
      dialogs.list = [];
      try {
        // each shot starts from a fresh page: go elsewhere first so the component is re-created
        await openRoute(page, '/accounting');
        await page.waitForTimeout(500);
        await openRoute(page, s.route);
        await page.waitForTimeout(3000);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        const fields = await page.evaluate(snapshotFn);
        const enter = s.noEnter ? [] : await enterSequence(page, dialogs, s.fills, s.steps, s.settle);
        await page.keyboard.press('Escape').catch(() => undefined);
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
  fs.writeFileSync(path.join(__dirname, 'results', 'requests.txt'), requests.join('\n') + '\n');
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
