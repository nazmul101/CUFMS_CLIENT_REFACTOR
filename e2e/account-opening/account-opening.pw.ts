import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import {
  EnterOrderRecording,
  EnterStep,
  focusedElement,
  focusKey,
  login,
  logoff,
  openRoute,
  RecordedStep,
  saveOrAssert,
} from '../enter-order/enter-order';

/**
 * Account Opening Maintenance (Maintenance › Account Maintenance › Account Opening Maintenance), REFACTOR Phase 4.4.
 *
 * Record on the old app (CLIENT_REFACTOR main, this page unchanged by Phase 1), assert on the new one:
 *   CUFMS_BASE_URL=http://localhost:4451 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts account-opening
 *   CUFMS_BASE_URL=http://localhost:4450 npx playwright test -c e2e/playwright.config.ts account-opening
 * Same login variables as the Enter-order helper (CUFMS_E2E_USER / CUFMS_E2E_PASSWORD / CUFMS_API_URL).
 *
 * Checks, for one A/C type of every class the page can open (1 Standard, 2 Pension and, on a DB copy
 * that has them, 3, 4 and 5; classes 6-8 are refused by the API):
 *   1. visible fields: label texts, form controls (in DOM order) and buttons equal the old app's,
 *   2. Enter order: from A/C Type to Submit, filling each field it lands on, equals the old app's
 *      (the Submit request is answered by the test, so no account is created),
 *   3. nominee pop-up (A/C type AO_NOMINEE_TYPE, default 214): fields, Submit (saves one nominee for the
 *      member on the DB in use) and Select.
 *
 * Settings: AO_TYPES (comma list of A/C type codes, default 111,112,113,214,311,411,511; codes missing on
 * the DB are skipped and recorded as missing), AO_MEMBER (default 7), AO_VILLAGE (nominee village code,
 * default 1), AO_SHOTS (folder for screenshots), AO_TAG (screenshot name prefix, e.g. old / new).
 */

const TYPES = (process.env.AO_TYPES ?? '111,112,113,214,311,411,511').split(',').map((s) => s.trim()).filter(Boolean);
const MEMBER = process.env.AO_MEMBER ?? '7';
const VILLAGE = process.env.AO_VILLAGE ?? '1';
const ROUTE = '/accounting/account-opening-maintenance';
const START = '[id="a/c_type"]';
const expectedDir = path.join(__dirname, 'expected');
const record = process.env.ENTER_ORDER_RECORD === '1';

/** What to do when focus lands on a control: value to type (or option to pick), and the key to press. */
const FILL: Record<string, { fill?: string; pickOption?: number; key?: string | null }> = {
  MemberNo: { fill: MEMBER },
  OpenDate: {},
  DepositAmount: { fill: '1000' },
  FixedDeposit: { fill: '50000' },
  Period: { fill: '12' },
  InterestRate: {},
  MaturityAmount: {},
  InterestBenefits: { fill: '100' },
  // WithdrawalA/C moves on (change) only, as a mouse / arrow-key choice does; Enter does nothing there.
  WithdrawalAccountTypeId: { pickOption: 1, key: null },
  InterestCalculationId: {},
  AutoRenewalId: {},
  SpecialInstruction: { fill: 'E2E' },
  IsContractInt: {},
  CorrAccountNo: {},
  IsAutoTransCorrAccount: {},
  OldAccountNo: {},
  SmsService: {},
  ShareStatusId: {},
};

async function idle(page: Page, quietMs = 400): Promise<void> {
  const end = Date.now() + 20000;
  let quietSince = Date.now();
  while (Date.now() < end) {
    const busy = await page.locator('ngx-spinner .ngx-spinner-overlay').isVisible().catch(() => false);
    if (busy) quietSince = Date.now();
    if (Date.now() - quietSince >= quietMs) return;
    await page.waitForTimeout(50);
  }
}

function collectDialogs(page: Page) {
  const list: string[] = [];
  const handler = async (d: import('@playwright/test').Dialog) => {
    list.push(`${d.type()}: ${d.message()}`);
    await d.accept().catch(() => undefined);
  };
  page.on('dialog', handler);
  return { list, stop: () => page.off('dialog', handler) };
}

/** Labels, visible form controls (DOM order) and visible buttons of the account form. */
async function visibleFields(page: Page) {
  return page.evaluate(() => {
    const form = document.querySelector('app-account-opening-maintenance form')!;
    const shown = (el: Element) => {
      const h = el as HTMLElement;
      return !!(h.offsetWidth || h.offsetHeight || h.getClientRects().length);
    };
    const norm = (s: string | null) => (s || '').replace(/[\s ]+/g, '');
    const labels = Array.from(form.querySelectorAll('label'))
      .filter(shown)
      .map((l) => norm(l.textContent))
      .filter((t) => t.length > 0);
    const controls = Array.from(form.querySelectorAll('[formcontrolname]'))
      .filter(shown)
      .map((c) => `${c.getAttribute('formcontrolname')}${(c as HTMLInputElement).disabled ? '(disabled)' : ''}${(c as HTMLInputElement).readOnly ? '(readonly)' : ''}`);
    const buttons = Array.from(form.querySelectorAll('button')).filter(shown).map((b) => norm(b.textContent));
    return { labels, controls, buttons };
  });
}

async function chooseType(page: Page, code: string, dialogs: string[]) {
  const start = page.locator(START);
  await start.focus();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Delete');
  await page.keyboard.type(code, { delay: 20 });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  await idle(page);
  await page.waitForTimeout(300);
  return dialogs.slice();
}

async function shot(page: Page, name: string) {
  const dir = process.env.AO_SHOTS;
  if (!dir) return;
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, `${process.env.AO_TAG ?? 'run'}-${name}.png`), fullPage: true });
}

function saveOrAssertJson(name: string, actual: unknown) {
  const file = path.join(expectedDir, `${name}.json`);
  const resultsFile = path.join(__dirname, '..', 'enter-order', 'results', `account-opening-${name}.actual.json`);
  fs.mkdirSync(path.dirname(resultsFile), { recursive: true });
  fs.writeFileSync(resultsFile, JSON.stringify(actual, null, 2) + '\n');
  if (record) {
    fs.mkdirSync(expectedDir, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(actual, null, 2) + '\n');
    return;
  }
  expect(fs.existsSync(file), `expected file ${file} (record on the old app first)`).toBe(true);
  expect(actual).toEqual(JSON.parse(fs.readFileSync(file, 'utf8')));
}

/** Page open and its A/C type list loaded (typing a code before that clears it again). */
async function pageReady(page: Page) {
  await page.locator(START).waitFor({ state: 'visible' });
  await page.waitForFunction(() => {
    const sel = document.querySelector('select[formcontrolname="AccountTypeId"]') as HTMLSelectElement | null;
    return !!sel && sel.options.length > 1;
  }, undefined, { timeout: 30000 });
  await idle(page, 800);
}

async function typeAvailable(page: Page, code: string): Promise<boolean> {
  return page.evaluate((c) => {
    const sel = document.querySelector('select[formcontrolname="AccountTypeId"]') as HTMLSelectElement | null;
    return !!sel && Array.from(sel.options).some((o) => o.value === c);
  }, code);
}

test.describe.configure({ mode: 'serial' });

test('Account Opening: visible fields per A/C type class equal the old app', async ({ page }) => {
  const result: Record<string, unknown> = {};
  try {
    await login(page, 'Accounts Service');
    await openRoute(page, ROUTE);
    await pageReady(page);
    result['(page)'] = await visibleFields(page);
    await shot(page, 'empty');
    for (const code of TYPES) {
      if (!(await typeAvailable(page, code))) {
        result[code] = 'missing on this DB';
        continue;
      }
      const d = collectDialogs(page);
      await chooseType(page, code, d.list);
      const afterType = await visibleFields(page);
      // Member No. (shows the Nominee button and fills name / age / Corr. account)
      const member = page.locator('#MemberNo');
      let afterMember: unknown = null;
      if (await member.isVisible().catch(() => false)) {
        await member.focus();
        await page.keyboard.press('Control+A');
        await page.keyboard.type(MEMBER, { delay: 20 });
        await page.keyboard.press('Enter');
        await page.waitForTimeout(400);
        await idle(page);
        afterMember = await visibleFields(page);
      }
      d.stop();
      result[code] = { afterType, afterMember, dialogs: d.list };
      await shot(page, `type-${code}`);
      // fresh page for the next type (the old page keeps values between types)
      await openRoute(page, '/accounting');
      await openRoute(page, ROUTE);
      await pageReady(page);
    }
  } finally {
    await logoff(page);
  }
  saveOrAssertJson('visible-fields', result);
});

test('Account Opening: Enter order per A/C type class equals the old app', async ({ page }) => {
  // In the old app Enter on the last field moves focus to Submit and the same key press clicks it
  // (as in Cash Deposit). The Submit call is answered here, so no account is created; the page shows
  // the answer's message in its usual alert, which the recording keeps.
  await page.route('**/AccountOpenMaintenance/Submit', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ Success: false, Message: 'E2E: Submit not sent' }) })
  );
  try {
    await login(page, 'Accounts Service');
    for (const code of TYPES) {
      await openRoute(page, '/accounting');
      await openRoute(page, ROUTE);
      await pageReady(page);
      if (!(await typeAvailable(page, code))) continue;

      const d = collectDialogs(page);
      await page.locator(START).focus();
      const startFocus = await focusedElement(page);
      const steps: RecordedStep[] = [];
      let lastKey = '';
      let input: EnterStep = { fill: code, note: 'A/C Type' };
      for (let i = 0; i < 25; i++) {
        d.list.length = 0;
        const rule = i === 0 ? { fill: code } : FILL[(await focusedElement(page)).formcontrolname ?? ''] ?? {};
        const tag = await page.evaluate(() => document.activeElement?.tagName ?? '');
        if (rule.pickOption !== undefined && tag === 'SELECT') {
          await page.evaluate((idx) => {
            const sel = document.activeElement as HTMLSelectElement;
            if (sel.options.length > idx) sel.selectedIndex = idx;
            sel.dispatchEvent(new Event('change', { bubbles: true }));
          }, rule.pickOption);
          input = { note: `pick option ${rule.pickOption}`, key: 'none' };
        } else {
          if (rule.fill !== undefined) {
            await page.keyboard.press('Control+A');
            await page.keyboard.press('Delete');
            await page.keyboard.type(rule.fill, { delay: 20 });
          }
          input = { fill: rule.fill, key: 'Enter' };
        }
        if (rule.key !== null) await page.keyboard.press('Enter');
        await page.waitForTimeout(400);
        await idle(page);
        await page.waitForTimeout(300);
        const focus = await focusedElement(page);
        const key = focusKey(focus);
        steps.push({ step: i + 1, input, focus, focusKey: key, dialogs: [...d.list], toasts: [] });
        if (key === 'submit' || key === lastKey) break; // never press Enter on Submit
        lastKey = key;
      }
      d.stop();
      const rec: EnterOrderRecording = {
        route: ROUTE,
        start: START,
        module: 'Accounts Service',
        recordedFrom: process.env.CUFMS_BASE_URL ?? '',
        recordedAt: new Date().toISOString(),
        startFocus,
        steps,
      };
      // expected file: e2e/enter-order/expected/account-opening-<code>.json (Enter-order helper)
      saveOrAssert(`account-opening-${code}`, rec);
    }
  } finally {
    await logoff(page);
  }
});

test('Account Opening: nominee pop-up fields, save and select', async ({ page }) => {
  const result: Record<string, unknown> = {};
  const d = collectDialogs(page);
  try {
    await login(page, 'Accounts Service');
    await openRoute(page, ROUTE);
    await pageReady(page);
    await chooseType(page, process.env.AO_NOMINEE_TYPE ?? '214', d.list);
    await page.locator('#MemberNo').focus();
    await page.keyboard.type(MEMBER, { delay: 20 });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    await idle(page);
    await page.getByRole('button', { name: 'Nominee', exact: true }).click();
    const modal = page.locator('ngb-modal-window');
    await modal.waitFor({ state: 'visible' });
    await idle(page, 800);
    const fields = async () =>
      modal.evaluate((m) => {
        const shown = (el: Element) => {
          const h = el as HTMLElement;
          return !!(h.offsetWidth || h.offsetHeight || h.getClientRects().length);
        };
        const norm = (s: string | null) => (s || '').replace(/[\s ]+/g, '');
        return {
          title: norm(m.querySelector('.modal-title, h4, b')?.textContent ?? ''),
          labels: Array.from(m.querySelectorAll('label')).filter(shown).map((l) => norm(l.textContent)).filter(Boolean)
            // the NID image fields are the approved new item (Phase 4.2), not part of the old pop-up
            .filter((t) => !t.startsWith('NIDimage')),
          controls: Array.from(m.querySelectorAll('[formcontrolname]')).filter(shown).map((c) => c.getAttribute('formcontrolname')),
          fileInputs: Array.from(m.querySelectorAll('input[type=file]')).filter((f) => !(f as HTMLElement).closest('[data-new-item]')).length,
          buttons: Array.from(m.querySelectorAll('button')).filter(shown).map((b) => norm(b.textContent) || b.getAttribute('aria-label') || '?'),
          tableHead: Array.from(m.querySelectorAll('table th')).map((t) => norm(t.textContent)),
          // the list grows by one row per run (each run saves a nominee), so only "has rows" is compared
          hasRows: m.querySelectorAll('table tr td').length > 0,
        };
      });
    const opened: Record<string, unknown> = await fields();
    delete opened.tableHead;
    delete opened.hasRows;
    result.opened = opened;
    await shot(page, 'nominee-empty');

    const ctl = (n: string) => modal.locator(`[formcontrolname="${n}"]`).first();
    const name = `E2E Nominee ${Date.now() % 100000}`;
    await ctl('NomineeName').fill(name);
    await ctl('Relation').fill('Wife');
    await ctl('PreVillageCode').fill(VILLAGE);
    await ctl('PreVillageCode').press('Tab');
    await idle(page, 600);
    await ctl('SharePer').fill('10');
    await ctl('SharePer').press('Tab');
    await page.waitForTimeout(300);
    result.filled = await fields();
    await shot(page, 'nominee-filled');
    d.list.length = 0;
    await modal.getByRole('button', { name: 'Submit', exact: true }).click();
    await page.waitForTimeout(500);
    await idle(page, 800);
    result.afterSubmit = { dialogs: [...d.list], ...(await fields()) };
    await shot(page, 'nominee-saved');

    const select = modal.getByRole('button', { name: 'Select', exact: true }).first();
    if (await select.isVisible().catch(() => false)) {
      await select.click();
      await idle(page, 800);
      result.afterSelect = {
        ...(await fields()),
        relation: await ctl('Relation').inputValue(),
      };
      await shot(page, 'nominee-selected');
    } else {
      result.afterSelect = 'no Select button (list empty after Submit)';
    }
  } finally {
    d.stop();
    await logoff(page);
  }
  // the nominee name has a run-specific suffix; do not compare it
  saveOrAssertJson('nominee', JSON.parse(JSON.stringify(result).replace(/E2E Nominee \d+/g, 'E2E Nominee N')));
});

/**
 * On Account Opening the pop-up saves into accnom with AccNo 0 but lists the temporary table, so the
 * saved nominee never shows there (existing behaviour, recorded above). Select / Update / Delete are
 * therefore checked through Account Edit Maintenance, which opens the same pop-up for an existing account
 * (page itself unchanged). Each run saves one nominee and deletes it again.
 */
test('Nominee pop-up via Account Edit: Submit, Select, Update, Delete', async ({ page }) => {
  const result: Record<string, unknown> = {};
  const d = collectDialogs(page);
  try {
    await login(page, 'Accounts Service');
    await openRoute(page, '/accounting/account-edit-maintenance');
    const memberNo = page.locator('input[formcontrolname="MemberNo"]').first();
    await memberNo.waitFor({ state: 'visible' });
    await page.waitForFunction(() => {
      const sel = document.querySelector('select[formcontrolname="AccountTypeId"]') as HTMLSelectElement | null;
      return !!sel && sel.options.length > 1;
    }, undefined, { timeout: 30000 });
    await idle(page, 800);
    await memberNo.fill(MEMBER);
    await memberNo.press('Tab');
    await idle(page, 800);
    const acType = page.locator('#AccountTypeCode');
    await acType.fill(process.env.AO_NOMINEE_TYPE ?? '214');
    await acType.press('Tab');
    await page.waitForTimeout(400);
    await idle(page, 800);
    await page.getByRole('button', { name: 'Nominee', exact: true }).click();
    const modal = page.locator('ngb-modal-window');
    await modal.waitFor({ state: 'visible' });
    await idle(page, 800);

    const ctl = (n: string) => modal.locator(`[formcontrolname="${n}"]`).first();
    const buttons = async () =>
      modal.evaluate((m) =>
        Array.from(m.querySelectorAll('button'))
          .filter((b) => !!((b as HTMLElement).offsetWidth || (b as HTMLElement).offsetHeight))
          .map((b) => (b.textContent || '').replace(/[\s\u00a0]+/g, '') || b.getAttribute('aria-label') || '?')
          .filter((t) => t !== 'Select')
      );
    const rowCount = async () => modal.locator('table tr:has(td)').count();
    const row = (name: string) => modal.locator('table tr', { hasText: name });

    const before = await rowCount();
    const name = `E2E Nominee ${Date.now() % 100000}`;
    await ctl('NomineeName').fill(name);
    await ctl('Relation').fill('Wife');
    await ctl('PreVillageCode').fill(VILLAGE);
    await ctl('PreVillageCode').press('Tab');
    await idle(page, 600);
    await ctl('SharePer').fill('1');
    await ctl('SharePer').press('Tab');
    await page.waitForTimeout(300);
    d.list.length = 0;
    await modal.getByRole('button', { name: 'Submit', exact: true }).click();
    await page.waitForTimeout(500);
    await idle(page, 800);
    result.submit = { dialogs: [...d.list], addedRows: (await rowCount()) - before, listed: await row(name).count(), buttons: await buttons() };
    await shot(page, 'nominee-edit-list');

    await row(name).getByRole('button', { name: 'Select', exact: true }).click();
    await idle(page, 800);
    result.select = { name: await ctl('NomineeName').inputValue(), relation: await ctl('Relation').inputValue(), share: await ctl('SharePer').inputValue(), buttons: await buttons() };
    await shot(page, 'nominee-edit-selected');

    await ctl('Relation').fill('Son');
    d.list.length = 0;
    await modal.getByRole('button', { name: 'Update', exact: true }).click();
    await page.waitForTimeout(500);
    await idle(page, 800);
    result.update = { dialogs: [...d.list], relationInList: (await row(name).textContent())?.includes('Son') ?? false, buttons: await buttons() };

    await row(name).getByRole('button', { name: 'Select', exact: true }).click();
    await idle(page, 800);
    d.list.length = 0;
    await modal.getByRole('button', { name: 'Delete', exact: true }).click();
    await page.waitForTimeout(500);
    await idle(page, 800);
    result.delete = { dialogs: [...d.list], listed: await row(name).count(), rowsBack: (await rowCount()) === before, buttons: await buttons() };
  } finally {
    d.stop();
    await logoff(page);
  }
  saveOrAssertJson('nominee-edit', JSON.parse(JSON.stringify(result).replace(/E2E Nominee \d+/g, 'E2E Nominee N')));
});

/**
 * New item (Phase 4.2): nominee NID front / back upload into member documents (Session D's API,
 * docs/api/member-images.md). New app only; skipped when the pop-up has no NID inputs (old app).
 * Through Account Edit: Submit with both images -> 2 documents for (member, AccType, AccNo, NomNo = accnom Id);
 * Select shows them; Delete removes the nominee and its documents. Images: AO_NID_FRONT / AO_NID_BACK (JPEG/PNG).
 * Also on Account Opening: Submit with a front image stores it with AccNo 0 (the pop-up's AccNo there).
 */
test('Nominee NID front/back upload (new item)', async ({ page }) => {
  const front = process.env.AO_NID_FRONT;
  const back = process.env.AO_NID_BACK;
  test.skip(!front || !back, 'AO_NID_FRONT / AO_NID_BACK not set');
  const api = (process.env.CUFMS_API_URL ?? 'http://localhost:5600/').replace(/\/?$/, '/');
  const d = collectDialogs(page);
  const docs = async (q: string) => {
    const token = await page.evaluate(() => localStorage.getItem('token'));
    const r = await page.request.get(`${api}Member/Documents/1/${MEMBER}?${q}`, { headers: { Authorization: `Bearer ${token}` } });
    expect(r.ok(), `GET documents ${q}`).toBe(true);
    return (await r.json()) as { Id: number; DocType: string; AccType: number; AccNo: number; NomNo: number }[];
  };
  try {
    await login(page, 'Accounts Service');
    // ---- Account Edit (saved nominee: Select / Delete available)
    await openRoute(page, '/accounting/account-edit-maintenance');
    const memberNo = page.locator('input[formcontrolname="MemberNo"]').first();
    await memberNo.waitFor({ state: 'visible' });
    await page.waitForFunction(() => {
      const sel = document.querySelector('select[formcontrolname="AccountTypeId"]') as HTMLSelectElement | null;
      return !!sel && sel.options.length > 1;
    }, undefined, { timeout: 30000 });
    await idle(page, 800);
    await memberNo.fill(MEMBER);
    await memberNo.press('Tab');
    await idle(page, 800);
    await page.locator('#AccountTypeCode').fill(process.env.AO_NOMINEE_TYPE ?? '214');
    await page.locator('#AccountTypeCode').press('Tab');
    await page.waitForTimeout(400);
    await idle(page, 800);
    const accNo = await page.locator('[formcontrolname="AccountNo"]').first().inputValue();
    await page.getByRole('button', { name: 'Nominee', exact: true }).click();
    const modal = page.locator('ngb-modal-window');
    await modal.waitFor({ state: 'visible' });
    await idle(page, 800);
    const nidInputs = modal.locator('[data-new-item] input[type=file]');
    test.skip((await nidInputs.count()) === 0, 'no NID inputs (old app)');

    const ctl = (n: string) => modal.locator(`[formcontrolname="${n}"]`).first();
    const name = `E2E NID ${Date.now() % 100000}`;
    await ctl('NomineeName').fill(name);
    await ctl('Relation').fill('Wife');
    await ctl('PreVillageCode').fill(VILLAGE);
    await ctl('PreVillageCode').press('Tab');
    await idle(page, 600);
    await ctl('SharePer').fill('1');
    await ctl('SharePer').press('Tab');
    await modal.locator('#nm-nid_front').setInputFiles(front!);
    await modal.locator('#nm-nid_back').setInputFiles(back!);
    await expect(modal.locator('.nm-nid-thumb')).toHaveCount(2);
    await shot(page, 'nominee-nid-chosen');
    await modal.getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(page.locator('.toast-message', { hasText: 'NID image saved' })).toBeVisible({ timeout: 20000 });
    expect(d.list).toContain('alert: Nominee Information Saved!');

    const row = modal.locator('table tr', { hasText: name });
    await row.getByRole('button', { name: 'Select', exact: true }).click();
    await idle(page, 800);
    await expect(modal.locator('.nm-nid-thumb')).toHaveCount(2, { timeout: 15000 });
    await shot(page, 'nominee-nid-selected');
    const id = Number(await ctl('Id').inputValue());
    const ref = `accType=${process.env.AO_NOMINEE_TYPE ?? '214'}&accNo=${accNo}&nomNo=${id}`;
    const stored = await docs(ref);
    expect(stored.map((x) => x.DocType).sort()).toEqual(['nid_back', 'nid_front']);

    await modal.getByRole('button', { name: 'Delete', exact: true }).click();
    await idle(page, 800);
    await expect(row).toHaveCount(0);
    await expect.poll(async () => (await docs(ref)).length, { timeout: 15000 }).toBe(0);
    await modal.locator('button[aria-label="Close"]').click();

    // ---- Account Opening (AccNo 0, nominee listed nowhere afterwards: existing behaviour)
    await openRoute(page, '/accounting');
    await openRoute(page, ROUTE);
    await pageReady(page);
    await chooseType(page, process.env.AO_NOMINEE_TYPE ?? '214', d.list);
    await page.locator('#MemberNo').focus();
    await page.keyboard.type(MEMBER, { delay: 20 });
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    await idle(page);
    await page.getByRole('button', { name: 'Nominee', exact: true }).click();
    await modal.waitFor({ state: 'visible' });
    await idle(page, 800);
    const before = (await docs(`docType=nid_front&accType=${process.env.AO_NOMINEE_TYPE ?? '214'}`)).filter((x) => x.AccNo === 0).length;
    await ctl('NomineeName').fill(`${name} O`);
    await ctl('Relation').fill('Son');
    await ctl('PreVillageCode').fill(VILLAGE);
    await ctl('PreVillageCode').press('Tab');
    await idle(page, 600);
    await ctl('SharePer').fill('1');
    await ctl('SharePer').press('Tab');
    await modal.locator('#nm-nid_front').setInputFiles(front!);
    await modal.getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(page.locator('.toast-message', { hasText: 'NID image saved' }).last()).toBeVisible({ timeout: 20000 });
    await expect
      .poll(async () => (await docs(`docType=nid_front&accType=${process.env.AO_NOMINEE_TYPE ?? '214'}`)).filter((x) => x.AccNo === 0).length, { timeout: 15000 })
      .toBe(before + 1);
  } finally {
    d.stop();
    await logoff(page);
  }
});
