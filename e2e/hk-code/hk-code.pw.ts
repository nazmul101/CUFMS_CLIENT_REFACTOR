import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff } from '../enter-order/enter-order';

/**
 * House Keeping > Code Setup parity (Profession, Nationality, Account Status, Transaction Type / Code /
 * Pay Type, Nature, Loan Security / Purpose, Loan and Member Rejected / Verify / Approved Note, Section,
 * Department, Designation, Service Type, Bank; Area, Grade, Salary Allowance and Salary Deduction have a
 * menu entry but no route). Record, on the unchanged app,
 * (1) the visible labels / inputs / selects / buttons / table headers of the page content, each kind in its
 * own DOM order, (2) the Enter focus sequence (with any pop-ups), (3) the same snapshot after the View
 * button is clicked (client-side only: shows the list table), (4) the snapshot and control values after the
 * first real entry of each listed select is picked (Submit turns into Update), and (5) the API calls.
 * Assert the restyled app gives the same. Never presses Submit / Update / Save / Delete / Add: every
 * non-GET call (other than the log-in) and every call whose action carries a write word is aborted.
 *
 * Set CUFMS_API_URL to the API the app under test uses (the final log-off goes there).
 *   old: CUFMS_BASE_URL=http://localhost:4405 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/hk-code
 *   new: CUFMS_BASE_URL=http://localhost:4405 npx playwright test -c e2e/playwright.config.ts e2e/hk-code
 * HKC_ONLY=profession,bank limits the run (and a recording) to those shots.
 */
interface Shot {
  key: string;
  route: string;
  /** Enter presses (default 12) */
  steps?: number;
  /** selects (by formControlName) picked in this order (first real entry of each) for the "picked" snapshot */
  pick?: string[];
}
const sel = ['selectedOptionCode'];
const shots: Shot[] = [
  { key: 'profession', route: '/housekeeping/profession-code-maintenance', pick: sel },
  { key: 'nationality', route: '/housekeeping/nationality-code-maintenance', pick: sel },
  { key: 'account-status', route: '/housekeeping/account-status-maintenance', pick: sel },
  { key: 'transaction-type', route: '/housekeeping/transaction-type-maintenance', pick: sel },
  { key: 'transaction-code', route: '/housekeeping/transaction-code-maintenance', pick: sel },
  { key: 'transaction-pay-type', route: '/housekeeping/transaction-pay-type-maintenance', pick: ['selectAccTypeCode', 'selectPayTypeCode'] },
  { key: 'nature', route: '/housekeeping/nature-code-maintenance', pick: sel },
  { key: 'loan-security', route: '/housekeeping/loan-security-code-maintenance', pick: sel },
  { key: 'loan-purpose', route: '/housekeeping/loan-purpose-code-maintenance', pick: sel },
  { key: 'loan-rejected-note', route: '/housekeeping/loan-rejected-note-maintenance', pick: sel },
  { key: 'loan-verify-note', route: '/housekeeping/loan-verify-note-maintenance', pick: sel },
  { key: 'loan-approved-note', route: '/housekeeping/loan-approved-note-maintenance', pick: sel },
  { key: 'member-rejected-note', route: '/housekeeping/member-rejected-note-maintenance', pick: sel },
  { key: 'member-verify-note', route: '/housekeeping/member-verify-note-maintenance', pick: sel },
  { key: 'member-approved-note', route: '/housekeeping/member-approved-note-maintenance', pick: sel },
  { key: 'section', route: '/housekeeping/section-code-maintenance', pick: sel },
  { key: 'department', route: '/housekeeping/department-code-maintenance', pick: sel },
  { key: 'area', route: '/housekeeping/area-code-maintenance' },
  { key: 'designation', route: '/housekeeping/designation-code-maintenance', pick: sel },
  { key: 'grade', route: '/housekeeping/grade-code-maintenance' },
  { key: 'service-type', route: '/housekeeping/service-type-code-maintenance', pick: sel },
  { key: 'bank', route: '/housekeeping/bank-code-maintenance', pick: sel },
  { key: 'salary-allowance', route: '/housekeeping/salary-allowance-code-maintenance' },
  { key: 'salary-deduction', route: '/housekeeping/salary-deduction-code-maintenance' },
];

const dir = path.join(__dirname, 'expected');
const record = process.env.ENTER_ORDER_RECORD === '1';

/** control values of the page content, in DOM order */
const valuesFn = () => {
  const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container, .cu-topbar, app-header, app-navbar';
  const out: string[] = [];
  document.querySelectorAll('input, select, textarea').forEach((el) => {
    const i = el as HTMLInputElement;
    const r = i.getBoundingClientRect();
    if (el.closest(skip) || r.width === 0 || r.height === 0 || i.type === 'hidden') return;
    const k = el.getAttribute('formcontrolname') || el.id || el.getAttribute('name') || el.tagName.toLowerCase();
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
  let rows = 0;
  document.querySelectorAll('label, input, select, textarea, button, th, td, h1, h2, h3, h4, h5, h6, [role=tab]').forEach((el) => {
    if (el.closest(skip)) return;
    const tag = el.tagName.toLowerCase();
    if (tag === 'td') {
      if (!(el as HTMLTableCellElement).cellIndex) rows++;
      return;
    }
    if (!vis(el)) return;
    const t = (el.textContent || '').trim().replace(/\s+/g, ' ');
    if (/^h\d$/.test(tag)) return; // headings move into a new title row
    if (tag === 'label') {
      if (t) labels.push(`label: ${t}`);
    } else if (tag === 'th') ths.push(`th: ${t}`);
    else if (tag === 'button' || (tag === 'input' && ['button', 'submit'].includes((el as HTMLInputElement).type)))
      buttons.push(`button: ${t || (el as HTMLInputElement).value} type=${(el as HTMLButtonElement).type}`);
    else if (tag === 'select') {
      const s = el as HTMLSelectElement;
      const o = Array.from(s.options);
      controls.push(`select: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} ro=${s.disabled} opts=${o.length > 0} first=${o[0]?.text.trim() ?? ''}`);
    } else {
      const i = el as HTMLInputElement;
      controls.push(
        `${tag}[${i.type || ''}]: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} readonly=${i.readOnly} disabled=${i.disabled}`
      );
    }
  });
  return [...labels, '--', ...controls, '--', ...buttons, '--', ...ths, `rows: ${rows}`];
};

async function enterSequence(page: Page, dialogs: { list: string[] }, steps = 12): Promise<string[]> {
  const startSel = await page.evaluate(() => {
    document.querySelectorAll('[data-hkc-start]').forEach((e) => e.removeAttribute('data-hkc-start'));
    const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container';
    const els = Array.from(document.querySelectorAll('input, select, textarea')).filter((el) => {
      const i = el as HTMLInputElement;
      const r = i.getBoundingClientRect();
      return !el.closest(skip) && r.width > 0 && r.height > 0 && !i.disabled && !i.readOnly && i.type !== 'hidden';
    });
    if (!els.length) return null;
    els[0].setAttribute('data-hkc-start', '1');
    return '[data-hkc-start="1"]';
  });
  const enter: string[] = [];
  if (!startSel) return ['(no focusable input)'];
  await page.locator(startSel).focus();
  enter.push('start: ' + focusKey(await focusedElement(page)));
  for (let i = 0; i < steps; i++) {
    const tag = await page.evaluate(() => document.activeElement?.tagName ?? '');
    if (tag === 'BUTTON' || tag === 'BODY' || tag === 'A') break;
    dialogs.list = [];
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    await page.waitForLoadState('networkidle').catch(() => undefined);
    await page.waitForTimeout(250);
    const f = focusKey(await focusedElement(page));
    enter.push(f + dialogs.list.map((d) => ` [dialog ${d}]`).join(''));
  }
  return enter;
}

/** opens a route inside the SPA; returns the path the router ends on (a missing route lands elsewhere) */
async function goRoute(page: Page, route: string): Promise<string> {
  await page.evaluate((r) => {
    history.pushState({}, '', r);
    window.dispatchEvent(new PopStateEvent('popstate', { state: {} }));
  }, route);
  await page.waitForTimeout(2500);
  await page.waitForLoadState('networkidle').catch(() => undefined);
  return page.evaluate(() => location.pathname);
}

interface Entry { landed: string; fields: string[]; enter: string[]; viewed: string[]; picked: string[]; values: string[]; requests: string[] }

test('House Keeping Code Setup pages keep the same fields, Enter order and list tables', async ({ page }) => {
  test.setTimeout(20 * 60_000);
  const result: Record<string, Entry | { fields: string[] }> = {};
  const fails: string[] = [];
  const dialogs = { list: [] as string[] };
  page.on('dialog', async (d) => {
    dialogs.list.push(`${d.type()}: ${d.message()}`);
    await d.accept().catch(() => undefined);
  });
  let requests: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') requests.push(`${r.method()} ${new URL(r.url()).pathname}${new URL(r.url()).search}`);
  });
  page.on('requestfailed', (r) => {
    if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') requests.push(`  aborted: ${new URL(r.url()).pathname}`);
  });
  // Never let a mutating call reach the API. Write words are matched case-sensitively ("LoadData" holds
  // "adD"): a capitalised word anywhere, or a lower-case word at the start of the action name.
  const writeWord = /(Update|Save|Set|Insert|Delete|Add|Remove|Reset|Approve|Post)|^(update|save|set|insert|delete|add|remove|reset|approve|post)/;
  await page.route('**/*', (r) => {
    const req = r.request();
    if (req.resourceType() !== 'xhr' && req.resourceType() !== 'fetch') return r.continue();
    if (req.method() === 'OPTIONS') return r.continue();
    const last = new URL(req.url()).pathname.split('/').filter(Boolean).pop() || '';
    if (/^(login|LogOff)$/.test(last)) return r.continue();
    if (writeWord.test(last)) return r.abort();
    return req.method() === 'GET' ? r.continue() : r.abort();
  });
  try {
    await login(page, 'House Keeping');
    const only = (process.env.HKC_ONLY || '').split(',').filter(Boolean);
    for (const s of shots.filter((x) => !only.length || only.includes(x.key))) {
      dialogs.list = [];
      try {
        // each shot starts from a fresh page: go elsewhere first so the component is re-created
        await goRoute(page, '/housekeeping');
        requests = [];
        const landed = await goRoute(page, s.route);
        const fields = await page.evaluate(snapshotFn);
        const enter = await enterSequence(page, dialogs, s.steps);
        const view = page.locator('button', { hasText: /^\s*View\s*$/ });
        if (await view.count()) {
          await view.first().click();
          await page.waitForTimeout(600);
        }
        const viewed = await page.evaluate(snapshotFn);
        let picked: string[] = [];
        let values: string[] = [];
        if (s.pick) {
          for (const name of s.pick) {
            const sl = page.locator(`select[formcontrolname="${name}"]`).first();
            if (!(await sl.count())) {
              picked.push(`(no select ${name})`);
              continue;
            }
            const vals = await sl.evaluate((e) => Array.from((e as HTMLSelectElement).options).map((o) => o.value));
            const v = vals.find((x) => x !== '0' && x !== '');
            if (v === undefined) {
              picked.push(`(no entry in ${name})`);
              continue;
            }
            dialogs.list = [];
            await sl.selectOption(v);
            await page.waitForTimeout(800);
            await page.waitForLoadState('networkidle').catch(() => undefined);
            await page.waitForTimeout(400);
            picked.push(...dialogs.list.map((d) => `[dialog ${d}]`));
          }
          if (await view.count()) {
            await view.first().click();
            await page.waitForTimeout(600);
          }
          picked = [...picked, ...(await page.evaluate(snapshotFn))];
          values = await page.evaluate(valuesFn);
        }
        await page.keyboard.press('Escape').catch(() => undefined);
        result[s.key] = { landed, fields, enter, viewed, picked, values, requests: [...requests].sort() };
      } catch (e) {
        result[s.key] = { fields: [`ERROR ${(e as Error).message.split('\n')[0]}`] };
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
    const bad = (['landed', 'fields', 'enter', 'viewed', 'picked', 'values', 'requests'] as const).filter(
      (p) => JSON.stringify(exp[p]) !== JSON.stringify((v as Record<string, unknown>)[p])
    );
    rows.push(`${k}: ${bad.length ? 'FAIL ' + bad.join(',') : 'ok'}`);
    if (bad.length) fails.push(k);
  }
  console.log(rows.join('\n'));
  expect(fails, 'snapshots that differ').toEqual([]);
});
