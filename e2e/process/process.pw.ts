import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff, openRoute } from '../enter-order/enter-order';

/**
 * Process pages parity (Backup Database, Day End Process): record, on the old app, (1) the visible
 * labels / inputs / selects / buttons / table headers of the page content, each kind in its own DOM
 * order, and (2) the Enter focus sequence (up to 12 presses, nothing filled, stops on a button).
 * Assert the new app gives the same. Same method as e2e/loan/loan-maintenance.pw.ts.
 *
 * SAFETY: Backup and End Of Day are never clicked; the backup / day-end / SMS-clear calls and every
 * other mutating call are aborted before they reach the API.
 *
 *   old: CUFMS_BASE_URL=http://localhost:4400 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/process
 *   new: CUFMS_BASE_URL=http://localhost:4402 npx playwright test -c e2e/playwright.config.ts e2e/process
 */
interface Shot {
  key: string;
  route: string;
}
const shots: Shot[] = [
  { key: 'backup-database', route: '/accounting/backup-database' },
  { key: 'day-end-process', route: '/accounting/day-end-process' },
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

test('Process pages keep the same fields and Enter order', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  const result: Record<string, { fields: string[]; enter: string[] }> = {};
  const fails: string[] = [];
  const dialogs = { list: [] as string[] };
  page.on('dialog', async (d) => {
    dialogs.list.push(`${d.type()}: ${d.message()}`);
    await d.accept().catch(() => undefined);
  });
  // never let a mutating call reach the API (the backup itself is a GET: aborted by name)
  await page.route(/BackupDatabaseProcess|DayEndProcess\/(ProcessUpdate|ClearSMSDetails|YearEnd)/i, (r) => r.abort());
  await page.route(/\/(Post|Save|Update|Delete|Insert|Process|Calculate|Transfer|Reverse|Execute|Add|Remove|Release|Refund|Reject|Backup)[A-Za-z]*/i, (r) => {
    const u = new URL(r.request().url());
    if (/\/(Get[A-Za-z]*|LoadData)$/i.test(u.pathname) || (r.request().resourceType() !== 'xhr' && r.request().resourceType() !== 'fetch')) return r.continue();
    return r.abort();
  });
  try {
    await login(page, 'Accounts Service');
    for (const s of shots) {
      dialogs.list = [];
      try {
        // each shot starts from a fresh page: go elsewhere first so the component is re-created
        await openRoute(page, '/accounting');
        await page.waitForTimeout(500);
        await openRoute(page, s.route);
        await page.waitForTimeout(3000);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        const fields = await page.evaluate(snapshotFn);
        const enter = await enterSequence(page, dialogs);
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
