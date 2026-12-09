import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff, openRoute } from '../enter-order/enter-order';

/**
 * Account Edit Maintenance + Edit Loan Account Informations parity: record, on the unchanged app,
 * (1) the visible labels / inputs / selects / buttons / table headers of the page content, each kind
 * in its own DOM order, (2) the Enter focus sequence (typed values reach the later fields), and
 * (3) for the "filled" shots the field snapshot and control values after an existing account is
 * loaded. Assert the restyled app gives the same. Never presses Update / Nominee / Add / Delete.
 *
 * Set CUFMS_API_URL to the API the app under test uses (the final log-off goes there).
 *   old: CUFMS_BASE_URL=http://localhost:4406 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/account-edit
 *   new: CUFMS_BASE_URL=http://localhost:4406 npx playwright test -c e2e/playwright.config.ts e2e/account-edit
 * AE_ONLY=account-edit--111 limits the run (and a recording) to those shots.
 */
interface Shot {
  key: string;
  route: string;
  /** value typed (once) into the field with this focus key before Enter is pressed on it */
  fills?: Record<string, string>;
  /** Enter presses (default 16) */
  steps?: number;
  /** extra wait (ms) after each Enter */
  settle?: number;
  /** after the Enter sequence: values typed into these inputs (by formControlName), each followed by Tab
   * (the original pages keep the cursor on Member No. / A/C Type after Enter, so later fields are filled directly) */
  post?: Record<string, string>;
  /** Edit Loan: show the guarantor tabs as after a loan account is loaded (the DB has no loan account):
   * sets the component's showOtherComponent through the Angular dev-mode `ng` debug API */
  showTabs?: boolean;
  /** tab link to click before the snapshot */
  tab?: string;
}
const shots: Shot[] = [
  { key: 'account-edit', route: '/accounting/account-edit-maintenance', steps: 6 },
  { key: 'account-edit--111', route: '/accounting/account-edit-maintenance', fills: { MemberNo: '7', AccountTypeCode: '111' }, settle: 600, steps: 6 },
  { key: 'account-edit--112', route: '/accounting/account-edit-maintenance', fills: { MemberNo: '7', AccountTypeCode: '112' }, settle: 600, steps: 6 },
  { key: 'account-edit--214', route: '/accounting/account-edit-maintenance', fills: { MemberNo: '7', AccountTypeCode: '214' }, settle: 600, steps: 6 },
  { key: 'edit-loan-account', route: '/accounting/edit-loan-account-informations', steps: 6 },
  { key: 'edit-loan-account--share', route: '/accounting/edit-loan-account-informations', showTabs: true, tab: 'a[href="#share-guarantor-b1"]', steps: 6 },
  { key: 'edit-loan-account--deposit', route: '/accounting/edit-loan-account-informations', showTabs: true, tab: 'a[href="#deposit-guarantor-b1"]', steps: 6 },
  { key: 'edit-loan-account--property', route: '/accounting/edit-loan-account-informations', showTabs: true, tab: 'a[href="#property-guarantor-b1"]', steps: 6 },
  { key: 'edit-loan-account--761', route: '/accounting/edit-loan-account-informations', fills: { MemberNo: '7' }, post: { AccountType: '761' }, settle: 600, steps: 6 },
];

const dir = path.join(__dirname, 'expected');
const record = process.env.ENTER_ORDER_RECORD === '1';

/** control values of the page content (filled state), in DOM order */
const valuesFn = () => {
  const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container, .cu-topbar, app-header, app-navbar';
  const out: string[] = [];
  document.querySelectorAll('input, select, textarea').forEach((el) => {
    const i = el as HTMLInputElement;
    const r = i.getBoundingClientRect();
    if (el.closest(skip) || r.width === 0 || r.height === 0 || i.type === 'hidden') return;
    const k = el.getAttribute('formcontrolname') || el.id || el.getAttribute('name');
    const v = i.type === 'checkbox' ? String(i.checked) : el.tagName === 'SELECT' ? `${i.value} (${(el as HTMLSelectElement).selectedOptions[0]?.text.trim() ?? ''})` : i.value;
    out.push(`${k} = ${v}`);
  });
  return out;
};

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

test('Account Edit + Edit Loan Account pages keep the same fields, values and Enter order', async ({ page }) => {
  test.setTimeout(15 * 60_000);
  const result: Record<string, { fields: string[]; enter: string[]; filled?: string[]; values?: string[] }> = {};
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
  // known read; any action (GET included) whose name carries a write word is aborted too
  // (e.g. a Get... that also updates a temp table).
  const readAction = /^(Get|On|Check|Calculate|MemDetails|LoadData|TransactionSearch|ValidDataCheck|SelectAccountFromHelp|login$|LogOff$)/i;
  const writeWord = /(Update|Save|Set|Insert|Delete)/i;
  await page.route('**/*', (r) => {
    const req = r.request();
    if (req.resourceType() !== 'xhr' && req.resourceType() !== 'fetch') return r.continue();
    if (req.method() === 'OPTIONS') return r.continue();
    const last = new URL(req.url()).pathname.split('/').filter(Boolean).pop() || '';
    if (writeWord.test(last)) return r.abort();
    if (req.method() === 'GET') return r.continue();
    return readAction.test(last) ? r.continue() : r.abort();
  });
  try {
    await login(page, 'Accounts Service');
    const only = (process.env.AE_ONLY || '').split(',').filter(Boolean);
    for (const s of shots.filter((x) => !only.length || only.includes(x.key))) {
      dialogs.list = [];
      try {
        // each shot starts from a fresh page: go elsewhere first so the component is re-created
        await openRoute(page, '/accounting');
        await page.waitForTimeout(500);
        await openRoute(page, s.route);
        await page.waitForTimeout(3000);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        if (s.showTabs) {
          await page.evaluate(() => {
            const w = window as unknown as { ng: { getComponent: (e: Element) => { showOtherComponent: boolean }; applyChanges: (c: unknown) => void } };
            const c = w.ng.getComponent(document.querySelector('app-edit-loan-account') as Element);
            c.showOtherComponent = true;
            w.ng.applyChanges(c);
          });
          await page.waitForTimeout(800);
        }
        if (s.tab) {
          await page.locator(s.tab).click();
          await page.waitForTimeout(800);
        }
        const fields = await page.evaluate(snapshotFn);
        const enter = await enterSequence(page, dialogs, s.fills, s.steps, s.settle);
        const entry: { fields: string[]; enter: string[]; filled?: string[]; values?: string[] } = { fields, enter };
        for (const [k, v] of Object.entries(s.post || {})) {
          await page.locator(`input[formcontrolname="${k}"]`).first().fill(v);
          await page.keyboard.press('Tab');
          await page.waitForTimeout(800);
          await page.waitForLoadState('networkidle').catch(() => undefined);
        }
        if (s.fills) {
          await page.waitForTimeout(800);
          entry.filled = await page.evaluate(snapshotFn);
          entry.values = await page.evaluate(valuesFn);
        }
        await page.keyboard.press('Escape').catch(() => undefined);
        await page.evaluate(() => document.querySelectorAll('ngb-modal-window .close').forEach((b) => (b as HTMLElement).click()));
        result[s.key] = entry;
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
    const bad = (['fields', 'enter', 'filled', 'values'] as const).filter((p) => JSON.stringify(exp[p]) !== JSON.stringify(v[p]));
    rows.push(`${k}: ${bad.length ? 'FAIL ' + bad.join(',') : 'ok'}`);
    if (bad.length) fails.push(k);
  }
  console.log(rows.join('\n'));
  expect(fails, 'snapshots that differ').toEqual([]);
});
