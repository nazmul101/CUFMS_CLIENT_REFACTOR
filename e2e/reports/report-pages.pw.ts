import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff, openRoute } from '../enter-order/enter-order';

/**
 * Report parameter pages parity (the 69 pages under src/app/modules/accounting/pages/reports/, without
 * cheque-book-print and pos-terminal-layout). Record, on the unchanged app, for every page:
 *   fields: the visible labels, inputs (tag, type, id, formControlName, name, value of radios / checkboxes,
 *           checked, readonly, disabled), selects, buttons and table headers of the page content, all in
 *           one list in DOM order;
 *   enter:  the Enter focus sequence from the first enabled input (nothing filled, up to 16 presses,
 *           stops when a button gets focus or focus stays put, so no button is ever pressed);
 *   enterMap: for every enabled input / select of the page, in DOM order, where one Enter press from it
 *           moves the focus ("from -> to"); catches a changed (keydown) handler anywhere on the page.
 * Then assert the restyled app gives the same.
 *
 * Nothing is posted and no report is opened: every non-GET XHR is aborted unless it is the login or a
 * known read (Get..., On..., Check..., ...), and anything on the ReportToken controller (the call that
 * stores the parameters and opens the report tab) is aborted whatever its method. Pop-up windows are closed.
 *
 *   record: CUFMS_BASE_URL=http://localhost:4405 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/reports
 *   assert: CUFMS_BASE_URL=http://localhost:4405 npx playwright test -c e2e/playwright.config.ts e2e/reports
 * RPT_ONLY=cash-book-report,detail-list-report limits the run (and a recording) to those pages.
 * Same login environment as the Enter-order helper (CUFMS_E2E_USER / CUFMS_E2E_PASSWORD / CUFMS_API_URL).
 */
interface Shot {
  key: string;
  route: string;
}
const A = (key: string, route: string): Shot => ({ key, route: `/accounting/${route}` });
const B = (key: string, route: string): Shot => ({ key, route: `/modules/booth/${route}` });
export const shots: Shot[] = [
  // date / options family
  A('cash-book-report', 'cash-book-report'),
  A('daily-transaction-summary-report', 'daily-transaction-summary-report'),
  A('daily-transaction-voucher-report', 'daily-transaction-voucher-report2'),
  A('cs-daily-transaction-voucher-report', 'daily-transaction-voucher-report'),
  A('deposit-maturity-report', 'deposit-maturity-report'),
  A('loan-expiry-report', 'loan-expiry-report'),
  A('budget-reports', 'budget-reports'),
  A('strength-analysis-report', 'strength-analysis-report'),
  A('received-and-payment-reports', 'received-and-payment-reports'),
  A('ye-gl-trial-balance-report', 'ye-gl-trial-balance-report'),
  A('ye-gl-transactions-list', 'ye-gl-transactions-list'),
  A('profit-and-loss-appropriation-transaction', 'profit-and-loss-appropriation-transaction'),
  A('provision-balance-report', 'provision-balance-report'),
  A('account-transfer-report', 'account-transfer-report'),
  A('previous-transaction-transfer-report', 'prevoius-transaction-transfer-reports'),
  B('booth-cs-voucher-wise-transaction-report', 'cs-voucher-wise-transaction-list'),
  B('booth-journal-report', 'journal-reports'),
  B('booth-received-and-payment-report', 'received-and-payment'),
  A('blank-collection-sheet', 'blank-collection-sheet'),
  A('generate-new-member-number-list', 'generate-new-member-number-list'),
  A('identity-card-list', 'identity-card-list'),
  A('member-admission-form', 'member-admission-form'),
  A('loan-application-report', 'loan-application-report'),
  A('voter-id-list', 'voter-id-list'),
  A('ledger-balance-report-by-ctrl', 'ledger-balance-report-by-ctrl'),
  // member / account family
  A('account-statement-report', 'account-statement'),
  A('member-statement-report', 'member-statement'),
  A('member-personnal-ledger-detail-report', 'member-personnal-ledger-detail'),
  A('personnal-ledger', 'personnal-ledger'),
  A('group-summary-statement-report', 'group-summary-statement'),
  A('guarantor-surity-report', 'guarantor-surity-report'),
  A('loan-information-report', 'loan-information-report'),
  A('member-loan-performance-report', 'member-loan-performance-report'),
  A('member-relation-information-report', 'member-relation-information'),
  A('member-nominee-statement-report', 'member-wise-nominee-information-report'),
  A('loan-time-allotment-report', 'loan-time-allotment-report'),
  A('cheque-book-register', 'cheque-book-register'),
  // filter list family
  A('cs-daily-transaction-report', 'cs-transaction-list'),
  A('cs-voucher-wise-transaction-report', 'cs-voucher-wise-transaction-list'),
  A('cash-collection-report', 'cash-collection-report'),
  A('cash-collection-report-by-a-c-type', 'cash-collection-report-by-a-c-type'),
  A('cash-disbursement-report', 'cash-disbursement-payment-report'),
  A('journal-report', 'journal-reports'),
  A('ledger-balance-report', 'ledger-balance-report'),
  A('inoperative-operative-account-report', 'inoperative-operative-account-report'),
  A('estimated-maturity-int-report', 'estimated-maturity-int.-report'),
  A('loan-application-report2', 'loan-application-report2'),
  A('loan-approved-and-rejected-report', 'loan-approved-and-rejected-report'),
  A('loan-disbursement-report', 'loan-disbursement-report'),
  A('loan-recovery-report', 'loan-recovery-report'),
  A('loan-receivable-amount-report', 'loan-receivable-amount-report'),
  A('risky-nonrisky-loan-report', 'loan-risky-non-risky-balance-report'),
  A('member-register-report', 'member-register-report'),
  A('member-register-report-by-account', 'member-register-report-by-account'),
  A('account-open-and-close-register', 'account-open-and-close-register'),
  A('member-image-information-report', 'member-image-information-report'),
  A('audit-reports', 'audit-reports'),
  A('received-payment-register-byid-report', 'received-and-payment-register-by-id.'),
  A('chart-of-account-report', 'chart-of-account-report'),
  A('gl-account-statement-reports', 'account-statement-reports'),
  // on-screen grid family
  A('deposit-defaulter-report', 'deposit-defaulter-report'),
  A('loan-defaulter-report', 'loan-defaulter-report'),
  A('final-accounts-report', 'final-accounts-reports'),
  A('monthly-monitoring-report', 'monthly-monitoring-report'),
  A('standard-account-int-report', 'standerd-account-int-report'),
  A('voucher-search-report', 'voucher-search-report'),
  // A/c type tick list family
  A('detail-list-report', 'detail-list-report'),
  A('loan-disb-recovery-analysis-report', 'loan-disb.and-recovery-analysis-report'),
  A('mutual-aid-service-report', 'mutual-aid-service-report'),
];

const dir = path.join(__dirname, 'expected');
const record = process.env.ENTER_ORDER_RECORD === '1';

const snapshotFn = () => {
  const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container, .cu-topbar, app-header, app-navbar, bs-datepicker-container';
  const vis = (el: Element) => {
    const r = (el as HTMLElement).getBoundingClientRect();
    const s = getComputedStyle(el as HTMLElement);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden';
  };
  const out: string[] = [];
  document.querySelectorAll('label, input, select, textarea, button, th').forEach((el) => {
    if (el.closest(skip) || !vis(el)) return;
    const tag = el.tagName.toLowerCase();
    const t = (el.textContent || '').trim().replace(/\s+/g, ' ');
    const ids = `id=${el.id || '-'} fcn=${el.getAttribute('formcontrolname') || '-'} name=${el.getAttribute('name') || '-'}`;
    if (tag === 'label') {
      if (t) out.push(`label: ${t}${el.getAttribute('for') ? ` (for ${el.getAttribute('for')})` : ''}`);
    } else if (tag === 'th') out.push(`th: ${t}`);
    else if (tag === 'button' || (tag === 'input' && ['button', 'submit'].includes((el as HTMLInputElement).type)))
      out.push(`button: ${t || (el as HTMLInputElement).value} ${ids} disabled=${(el as HTMLButtonElement).disabled}`);
    else if (tag === 'select') {
      const o = Array.from((el as HTMLSelectElement).options).length;
      out.push(`select: ${ids} disabled=${(el as HTMLSelectElement).disabled} opts=${o > 0}`);
    } else {
      const i = el as HTMLInputElement;
      const box = i.type === 'radio' || i.type === 'checkbox' ? ` value=${i.getAttribute('value') ?? '-'} checked=${i.checked}` : '';
      out.push(`${tag}[${i.type || ''}]: ${ids}${box} readonly=${i.readOnly} disabled=${i.disabled}`);
    }
  });
  return out;
};

async function enterSequence(page: Page, dialogs: { list: string[] }, steps = 16): Promise<string[]> {
  const startSel = await page.evaluate(() => {
    document.querySelectorAll('[data-ln-start]').forEach((e) => e.removeAttribute('data-ln-start'));
    const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container, .cu-topbar';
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
  let prev = '';
  for (let i = 0; i < steps; i++) {
    const tag = await page.evaluate(() => document.activeElement?.tagName ?? '');
    if (tag === 'BUTTON' || tag === 'BODY' || tag === 'A') break;
    dialogs.list = [];
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await page.waitForTimeout(300);
    const now = focusKey(await focusedElement(page)) + dialogs.list.map((d) => ` [dialog ${d}]`).join('');
    enter.push(now);
    if (now === prev) break; // focus stays on the same box: Enter does not move on from here
    prev = now;
  }
  return enter;
}

/** One Enter press from every enabled, visible input / select / textarea, in DOM order. */
async function enterMap(page: Page, dialogs: { list: string[] }): Promise<string[]> {
  const n = await page.evaluate(() => {
    document.querySelectorAll('[data-em]').forEach((e) => e.removeAttribute('data-em'));
    const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container, .cu-topbar, .modal';
    let i = 0;
    document.querySelectorAll('input, select, textarea').forEach((el) => {
      const x = el as HTMLInputElement;
      const r = x.getBoundingClientRect();
      if (el.closest(skip) || !r.width || !r.height || x.disabled || x.type === 'hidden') return;
      el.setAttribute('data-em', String(i++));
    });
    return i;
  });
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const loc = page.locator(`[data-em="${i}"]`);
    if (!(await loc.count()) || !(await loc.isVisible()) || (await loc.isDisabled())) {
      out.push(`#${i} (gone)`);
      continue;
    }
    await loc.focus();
    const from = focusKey(await focusedElement(page));
    dialogs.list = [];
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await page.waitForTimeout(150);
    out.push(`${from} -> ${focusKey(await focusedElement(page))}${dialogs.list.map((d) => ` [dialog ${d}]`).join('')}`);
    await page.keyboard.press('Escape').catch(() => undefined);
  }
  return out;
}

test('Report parameter pages keep the same fields and Enter order', async ({ page, context }) => {
  test.setTimeout(30 * 60_000);
  const result: Record<string, { fields: string[]; enter: string[]; enterMap: string[] }> = {};
  const fails: string[] = [];
  const dialogs = { list: [] as string[] };
  page.on('dialog', async (d) => {
    dialogs.list.push(`${d.type()}: ${d.message()}`);
    await d.accept().catch(() => undefined);
  });
  context.on('page', (p) => p.close().catch(() => undefined));
  const requests: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') requests.push(`${r.method()} ${new URL(r.url()).pathname}`);
  });
  page.on('requestfailed', (r) => requests.push(`  aborted: ${new URL(r.url()).pathname}`));
  const readAction = /^(Get|On|Check|Load|Search|MemDetails|login$|LogOff$)/i;
  await page.route('**/*', (r) => {
    const req = r.request();
    if (req.resourceType() !== 'xhr' && req.resourceType() !== 'fetch') return r.continue();
    const p = new URL(req.url()).pathname;
    if (/ReportToken/i.test(p)) return r.abort();
    if (req.method() === 'GET' || req.method() === 'OPTIONS') return r.continue();
    const last = p.split('/').filter(Boolean).pop() || '';
    return readAction.test(last) ? r.continue() : r.abort();
  });
  try {
    await login(page, 'Accounts Service');
    const only = (process.env.RPT_ONLY || '').split(',').filter(Boolean);
    for (const s of shots.filter((x) => !only.length || only.includes(x.key))) {
      dialogs.list = [];
      requests.push(`== ${s.key}`);
      try {
        // each shot starts from a fresh page: go elsewhere first so the component is re-created
        await openRoute(page, '/accounting');
        await page.waitForTimeout(400);
        await openRoute(page, s.route);
        await page.waitForTimeout(2500);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        const fields = await page.evaluate(snapshotFn);
        const enter = await enterSequence(page, dialogs);
        await page.keyboard.press('Escape').catch(() => undefined);
        // a fresh page again, so the map starts from the same state as the sequence did
        await openRoute(page, '/accounting');
        await page.waitForTimeout(400);
        await openRoute(page, s.route);
        await page.waitForTimeout(2500);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        const map = await enterMap(page, dialogs);
        await page.keyboard.press('Escape').catch(() => undefined);
        await page.evaluate(() => document.querySelectorAll('ngb-modal-window .close').forEach((b) => (b as HTMLElement).click()));
        result[s.key] = { fields, enter, enterMap: map };
      } catch (e) {
        result[s.key] = { fields: [`ERROR ${(e as Error).message.split('\n')[0]}`], enter: [], enterMap: [] };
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
    const mOk = JSON.stringify(exp.enterMap) === JSON.stringify(v.enterMap);
    rows.push(`${k}: fields ${fOk ? 'ok' : 'FAIL'} / enter ${eOk ? 'ok' : 'FAIL'} / enter map ${mOk ? 'ok' : 'FAIL'}`);
    if (!fOk || !eOk || !mOk) fails.push(k);
  }
  console.log(rows.join('\n'));
  expect(fails, 'snapshots that differ').toEqual([]);
});
