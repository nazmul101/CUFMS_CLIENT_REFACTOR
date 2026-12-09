import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff, openRoute } from '../enter-order/enter-order';

/**
 * House Keeping > System Control parity (User's Maintenance, System Setup Maintenance, Report Setup
 * Maintenance, Holiday Maintenance, Maintenance Control, Create LOGO Image, Reset Unit Day End
 * Confirmation): record, on the unchanged app,
 * (1) the visible labels / inputs / selects / buttons / table headers / paragraph texts of the page content,
 * each kind in its own DOM order, plus the API calls fired on load, (2) the Enter focus sequence (with any
 * alerts) from the first field, plus the Enter map (Enter once in every field: where the focus goes), and
 * (3) after a read-only lookup (user 2, account type 112, the first list entry, View / Show Id Info): the
 * same snapshot, the control values, the alerts and the API calls.
 * Assert the restyled app gives the same. Never presses Save / Add / Update / Submit / Reset / Upload or any
 * other write button, never ticks a check box, and aborts every call that is not a known read.
 *
 *   old: CUFMS_BASE_URL=http://localhost:4406 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/hk-system
 *   new: CUFMS_BASE_URL=http://localhost:4406 npx playwright test -c e2e/playwright.config.ts e2e/hk-system
 * HKS_ONLY=add-user,edit-user limits the run (and a recording) to those shots.
 * HKS_SHOTS=<dir> also saves a full-page screenshot of every page after its lookup (HKS_W / HKS_H set the
 * viewport, e.g. 1366x768 or 1920x1080).
 */
type Act =
  | { fill: string; value: string }
  | { select: string; index: number }
  | { click: string; nth?: number }
  | { wait: number };
interface Shot {
  key: string;
  route: string;
  /** Enter presses (default 10) */
  steps?: number;
  /** read-only lookup after the Enter walk */
  load: Act[];
}
const H = '/housekeeping';
const shots: Shot[] = [
  // User's Maintenance
  { key: 'add-user', route: `${H}/add-new-user`, load: [{ click: 'button:text-is("Show Id Info")' }] },
  {
    key: 'edit-user',
    route: `${H}/edit-user-id`,
    load: [{ fill: '#IDNumber', value: '2' }, { wait: 600 }, { click: 'button:text-is("Show Id Info")' }],
  },
  { key: 'module-control', route: `${H}/user-module-control`, load: [{ fill: 'input[formcontrolname="IDNumber"]', value: '2' }] },
  {
    key: 'menu-access',
    route: `${H}/generate-user-menu-accessibility`,
    load: [{ fill: '#IDNumber', value: '2' }, { select: '#selectedModule', index: 1 }, { wait: 800 }],
  },
  { key: 'initialize', route: `${H}/initialize-user-id`, load: [{ fill: 'input[formcontrolname="IDNumber"]', value: '2' }] },
  { key: 'reset-pass', route: `${H}/reset-user-passward`, load: [{ fill: 'input[formcontrolname="IdsNo"]', value: '2' }] },
  { key: 'trn-limit', route: `${H}/user-transaction-limit-accessibility`, load: [{ fill: '#IDNumber', value: '2' }] },
  // System Setup Maintenance
  {
    key: 'acc-type',
    route: `${H}/account-type-maintenance`,
    steps: 14,
    load: [{ fill: 'input[formcontrolname="AccTypeCode"]', value: '112' }, { wait: 800 }, { click: 'button:text-is("View")' }],
  },
  {
    key: 'fields-setup',
    route: `${H}/fields-setup-maintenance`,
    load: [{ select: 'select[formcontrolname="Flag"]', index: 1 }, { wait: 600 }, { click: 'button:text-is("View")' }],
  },
  { key: 'acc-open-ctl', route: `${H}/account-open-control-maintenance`, load: [{ fill: '#AccClass', value: '1' }] },
  { key: 'records-ctl', route: `${H}/records-control-maintenance`, load: [{ click: 'button:text-is("View")' }] },
  { key: 'param-ctl', route: `${H}/parameter-control-maintenance`, load: [{ fill: '#AccClass', value: '1' }] },
  { key: 'salary-ctl', route: `${H}/salary-code-control-maintenance`, load: [] },
  {
    key: 'master-trn',
    route: `${H}/master-transaction-control-setup`,
    steps: 4,
    load: [{ select: 'select[formcontrolname="AccountClassId"]', index: 1 }, { wait: 800 }],
  },
  { key: 'auto-voucher', route: `${H}/auto-voucher-print-control`, steps: 4, load: [] },
  // Report Setup Maintenance
  {
    key: 'cash-coll-rpt',
    route: `${H}/others-a-c-cash-collection-report-control`,
    load: [{ select: 'select[formcontrolname="columns"]', index: 1 }, { wait: 600 }],
  },
  {
    key: 'ledger-rpt',
    route: `${H}/personnal-ledger-report-control`,
    load: [{ select: 'select[formcontrolname="columns"]', index: 1 }, { wait: 600 }],
  },
  { key: 'cash-rpt-type', route: `${H}/cash-report-control-by-a-c-type`, steps: 4, load: [] },
  // Holiday Maintenance
  { key: 'holiday-type', route: `${H}/holidaytype-maintenance`, load: [{ click: 'button:text-is("View")' }] },
  { key: 'weekly-holiday', route: `${H}/weekly-holiday-maintenance`, load: [] },
  { key: 'national-holiday', route: `${H}/national-holiday-maintenance`, load: [{ click: 'button:text-is("View")' }] },
  // Maintenance Control
  {
    key: 'sms-msg',
    route: `${H}/sms-massage-maintenance-control`,
    load: [{ select: 'select[formcontrolname="SelectedOptionCode"]', index: 1 }, { wait: 600 }],
  },
  {
    key: 'voucher-sign',
    route: `${H}/voucher-signature-maintenance-control`,
    load: [{ select: 'select[formcontrolname="SelectedOptionCode"]', index: 1 }, { wait: 600 }],
  },
  { key: 'logo', route: `${H}/create-logo-image`, steps: 2, load: [] },
  { key: 'reset-day-end', route: `${H}/reset-unit-day-end-confirmation`, steps: 3, load: [] },
];

const dir = path.join(__dirname, 'expected');
const record = process.env.ENTER_ORDER_RECORD === '1';
const SKIP = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container, .cu-topbar, app-header, app-navbar';

/** control values, in DOM order */
const valuesFn = (skip: string) => {
  const out: string[] = [];
  document.querySelectorAll('input, select, textarea').forEach((el) => {
    const i = el as HTMLInputElement;
    const r = i.getBoundingClientRect();
    if (el.closest(skip) || r.width === 0 || r.height === 0 || i.type === 'hidden') return;
    const k = el.getAttribute('formcontrolname') || el.id || el.getAttribute('name') || el.tagName.toLowerCase();
    const v =
      i.type === 'checkbox' || i.type === 'radio'
        ? String(i.checked)
        : el.tagName === 'SELECT'
          ? `${i.value} (${(el as HTMLSelectElement).selectedOptions[0]?.text.trim() ?? ''}) disabled=${i.disabled}`
          : i.type === 'file'
            ? '(file)'
            : i.value;
    out.push(`${k} = ${v}`);
  });
  return out;
};

const snapshotFn = (skip: string) => {
  const vis = (el: Element) => {
    const r = (el as HTMLElement).getBoundingClientRect();
    const s = getComputedStyle(el as HTMLElement);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden';
  };
  const labels: string[] = [], controls: string[] = [], buttons: string[] = [], ths: string[] = [], texts: string[] = [];
  let rows = 0;
  let checked = 0;
  document.querySelectorAll('label, input, select, textarea, button, th, td, p, h1, h2, h3, h4, h5, h6').forEach((el) => {
    if (el.closest(skip)) return;
    if (el.closest('bs-datepicker-container, bs-daterangepicker-container')) return;
    const tag = el.tagName.toLowerCase();
    if (tag === 'td') {
      if (!(el as HTMLTableCellElement).cellIndex) rows++;
      return;
    }
    if (/^h\d$/.test(tag)) return; // headings belong to the new title row
    if (!vis(el)) return;
    const t = (el.textContent || '').trim().replace(/\s+/g, ' ');
    if (tag === 'p') {
      if (t) texts.push(`p: ${t}`);
      return;
    }
    if (tag === 'label') {
      if (t) labels.push(`label: ${t}`);
    } else if (tag === 'th') ths.push(`th: ${t}`);
    else if (tag === 'button' || (tag === 'input' && ['button', 'submit'].includes((el as HTMLInputElement).type)))
      buttons.push(`button: ${t || (el as HTMLInputElement).value} type=${(el as HTMLButtonElement).type} disabled=${(el as HTMLButtonElement).disabled}`);
    else if (tag === 'select') {
      const s = el as HTMLSelectElement;
      controls.push(
        `select: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} disabled=${s.disabled} opts=${Array.from(s.options).map((o) => o.text.trim()).join('|')}`
      );
    } else {
      const i = el as HTMLInputElement;
      if (i.type === 'checkbox' && el.closest('td, [formarrayname]')) {
        // grid check boxes: count them (and how many are ticked) instead of one line each
        if (i.checked) checked++;
        return;
      }
      controls.push(
        `${tag}[${i.type || ''}]: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} id=${el.id} readonly=${i.readOnly} disabled=${i.disabled}`
      );
    }
  });
  const grid = document.querySelectorAll('td input[type="checkbox"], [formarrayname] input[type="checkbox"]').length;
  return [...labels, '--', ...controls, `grid checkboxes: ${grid} ticked ${checked}`, '--', ...buttons, '--', ...ths, `rows: ${rows}`, '--', ...texts];
};

async function settle(page: Page, ms = 400) {
  await page.waitForTimeout(ms);
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(300);
}

async function enterSequence(page: Page, dialogs: { list: string[] }, steps = 10): Promise<string[]> {
  const startSel = await page.evaluate((skip) => {
    document.querySelectorAll('[data-hks-start]').forEach((e) => e.removeAttribute('data-hks-start'));
    const els = Array.from(document.querySelectorAll('input, select, textarea')).filter((el) => {
      const i = el as HTMLInputElement;
      const rc = i.getBoundingClientRect();
      return (
        !el.closest(skip) && rc.width > 0 && rc.height > 0 && !i.disabled && !i.readOnly && i.type !== 'hidden' && i.type !== 'file'
      );
    });
    if (!els.length) return null;
    els[0].setAttribute('data-hks-start', '1');
    return '[data-hks-start="1"]';
  }, SKIP);
  const enter: string[] = [];
  if (!startSel) return ['(no focusable input)'];
  await page.locator(startSel).focus();
  enter.push('start: ' + focusKey(await focusedElement(page)));
  for (let i = 0; i < steps; i++) {
    const tag = await page.evaluate(() => document.activeElement?.tagName ?? '');
    if (tag === 'BUTTON' || tag === 'BODY' || tag === 'A') break;
    dialogs.list = [];
    await page.keyboard.press('Enter');
    await settle(page);
    const f = focusKey(await focusedElement(page));
    enter.push(f + dialogs.list.map((d) => ` [dialog ${d}]`).join(''));
  }
  await page.keyboard.press('Escape');
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await settle(page);
  return enter;
}

/**
 * Enter map: every enabled field of the page (grid check boxes left out, at most 30), in DOM order: focus it,
 * press Enter once, record where the focus went (and any alert). Buttons are never pressed.
 */
async function enterMap(page: Page, dialogs: { list: string[] }): Promise<string[]> {
  const n = await page.evaluate((skip) => {
    document.querySelectorAll('[data-hks-i]').forEach((e) => e.removeAttribute('data-hks-i'));
    const els = Array.from(document.querySelectorAll('input, select, textarea')).filter((el) => {
      const i = el as HTMLInputElement;
      const rc = i.getBoundingClientRect();
      if (i.type === 'checkbox' && el.closest('td, [formarrayname]')) return false;
      return (
        !el.closest(skip) && rc.width > 0 && rc.height > 0 && !i.disabled && !i.readOnly && i.type !== 'hidden' && i.type !== 'file'
      );
    });
    els.slice(0, 30).forEach((el, k) => el.setAttribute('data-hks-i', String(k)));
    return Math.min(els.length, 30);
  }, SKIP);
  const out: string[] = [];
  for (let k = 0; k < n; k++) {
    const loc = page.locator(`[data-hks-i="${k}"]`);
    if (!(await loc.count())) {
      out.push(`#${k} (gone)`);
      continue;
    }
    if (!(await loc.isVisible()) || !(await loc.isEnabled())) {
      out.push(`#${k} (hidden or disabled now)`);
      continue;
    }
    await loc.focus();
    const from = focusKey(await focusedElement(page));
    dialogs.list = [];
    await page.keyboard.press('Enter');
    await settle(page, 250);
    const to = focusKey(await focusedElement(page));
    out.push(`${from} -> ${to}` + dialogs.list.map((d) => ` [dialog ${d}]`).join(''));
  }
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await settle(page, 200);
  return out;
}

async function runActs(page: Page, acts: Act[]) {
  for (const a of acts) {
    if ('wait' in a) {
      await page.waitForTimeout(a.wait);
      continue;
    }
    if ('fill' in a) {
      const el = page.locator(a.fill).first();
      await el.fill(a.value);
      await el.evaluate((e) => (e as HTMLInputElement).blur());
    } else if ('select' in a) {
      await page.locator(a.select).first().selectOption({ index: a.index });
    } else {
      await page.locator(a.click).nth(a.nth ?? 0).click();
    }
    await settle(page, 700);
  }
}

interface Entry {
  fields: string[];
  load: string[];
  enter: string[];
  loaded: string[];
  values: string[];
  dialogs: string[];
  requests: string[];
}

test('House Keeping System Control pages keep the same fields, Enter order and lookups', async ({ page }) => {
  test.setTimeout(15 * 60_000);
  const shotDir = process.env.HKS_SHOTS;
  if (process.env.HKS_W) await page.setViewportSize({ width: +process.env.HKS_W, height: +(process.env.HKS_H || 900) });
  const result: Record<string, Entry | { fields: string[] }> = {};
  const fails: string[] = [];
  const dialogs = { list: [] as string[] };
  page.on('dialog', async (d) => {
    dialogs.list.push(`${d.type()}: ${d.message()}`);
    // a confirm() would only come from a write button; answer No
    if (d.type() === 'confirm') await d.dismiss().catch(() => undefined);
    else await d.accept().catch(() => undefined);
  });
  let requests: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') requests.push(`${r.method()} ${new URL(r.url()).pathname}`);
  });
  page.on('requestfailed', (r) => {
    if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') requests.push(`  aborted: ${new URL(r.url()).pathname}`);
  });
  // Never let a mutating call reach the API. GET writes exist here (Account/UnlockUser, Account/ResetPassword,
  // UserMaintenance/UserResetPassword), so the write-word test runs for every method. Case-sensitive on the
  // CamelCase action name ("LoadData" carries "adD" but is not caught). A Get... action is a read; any other
  // POST goes through only when listed as a known read.
  const postReads = new Set(['login']);
  const writeWord =
    /(Update|Save|Set[A-Z]|Insert|Delete|Add|Authorize|Upload|Reset|Unlock|Initialize|Generate|Create|Remove|Submit|Post|Assign|Migrate|Change|Mark|Lock)|^(insert|update|delete|save|submit)$/;
  await page.route('**/*', (r) => {
    const req = r.request();
    if (req.resourceType() !== 'xhr' && req.resourceType() !== 'fetch') return r.continue();
    if (req.method() === 'OPTIONS') return r.continue();
    const last = new URL(req.url()).pathname.split('/').filter(Boolean).pop() || '';
    if (postReads.has(last)) return r.continue();
    if (/^Get/.test(last) && req.method() === 'GET') return r.continue();
    if (writeWord.test(last)) return r.abort();
    if (req.method() === 'GET') return r.continue();
    return /^(Get|LogOff$)/.test(last) ? r.continue() : r.abort();
  });
  try {
    await login(page, 'House Keeping');
    const only = (process.env.HKS_ONLY || '').split(',').filter(Boolean);
    for (const s of shots.filter((x) => !only.length || only.includes(x.key))) {
      dialogs.list = [];
      try {
        await openRoute(page, H);
        await page.waitForTimeout(500);
        requests = [];
        await openRoute(page, s.route).catch(() => undefined);
        await page.waitForTimeout(2500);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        const url = new URL(page.url()).pathname;
        const fields = [`url: ${url}`, ...(await page.evaluate(snapshotFn, SKIP))];
        const load = [...requests].sort();
        const loadDialogs = dialogs.list.map((d) => `load ${d}`);
        requests = [];
        const enter = await enterSequence(page, dialogs, s.steps);
        const enterDialogs = [...dialogs.list];
        dialogs.list = [];
        enter.push('-- map', ...(await enterMap(page, dialogs)));
        dialogs.list = [];
        dialogs.list = [];
        await runActs(page, s.load);
        await settle(page, 800);
        const loaded = await page.evaluate(snapshotFn, SKIP);
        const values = await page.evaluate(valuesFn, SKIP);
        if (shotDir) {
          fs.mkdirSync(shotDir, { recursive: true });
          await page.screenshot({ path: path.join(shotDir, `${s.key}-${process.env.HKS_W || 1440}.png`), fullPage: true });
        }
        result[s.key] = {
          fields,
          load,
          enter,
          loaded,
          values,
          dialogs: [...loadDialogs, ...enterDialogs.map((d) => `enter ${d}`), ...dialogs.list],
          requests: [...requests].sort(),
        };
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
    const bad = (['fields', 'load', 'enter', 'loaded', 'values', 'dialogs', 'requests'] as const).filter(
      (p) => JSON.stringify(exp[p]) !== JSON.stringify((v as Record<string, unknown>)[p])
    );
    rows.push(`${k}: ${bad.length ? 'FAIL ' + bad.join(',') : 'ok'}`);
    if (bad.length) fails.push(k);
  }
  console.log(rows.join('\n'));
  expect(fails, 'snapshots that differ').toEqual([]);
});
