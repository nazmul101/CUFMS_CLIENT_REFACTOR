import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff, openRoute } from '../enter-order/enter-order';

/**
 * Cheque Book Maintenance parity (Counter Cheque Book Issue, Cheque Book Issue, Cheque Status Changes,
 * Reverse Cheque Book, Search Cheque Page, and the "New Cheque book Issue" pop-up that the Withdrawal page
 * opens): record, on the unchanged app,
 * (1) the visible labels / inputs / selects / buttons / table headers of the page content, each kind in its
 * own DOM order, plus the API calls fired on load, (2) the Enter focus sequence (with any pop-ups), and
 * (3) after a read-only lookup (member 7 / account type 112, View, Select, Search): the same snapshot, the
 * control values, the pop-ups and the API calls.
 * Assert the restyled app gives the same. Never presses Submit / Update / Reverse / Stop / No / Print and
 * aborts every call that is not a known read.
 *
 * Needs cheque rows for member 7 (account type 112) and two counter cheques in the test DB, see
 * e2e/cheque-book/fixture.sql (run it only on a throw-away DB copy).
 *
 *   old: CUFMS_BASE_URL=http://localhost:4407 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/cheque-book
 *   new: CUFMS_BASE_URL=http://localhost:4407 npx playwright test -c e2e/playwright.config.ts e2e/cheque-book
 * CHQ_ONLY=issue,status limits the run (and a recording) to those shots.
 */
type Act =
  | { fill: string; value: string }
  | { click: string; nth?: number }
  | { wait: number };
interface Shot {
  key: string;
  route: string;
  /** element the snapshot is taken in (default: the whole page minus the shell) */
  root?: string;
  /** run before the first snapshot (e.g. open the pop-up) */
  open?: (page: Page) => Promise<void>;
  /** Enter presses (default 10) */
  steps?: number;
  /** read-only lookup after the Enter walk */
  load: Act[];
  /** run at the end (e.g. close the pop-up); its snapshot is kept as "closed" */
  close?: (page: Page) => Promise<void>;
}
const MODAL = 'ngb-modal-window';
const shots: Shot[] = [
  {
    key: 'counter',
    route: '/accounting/counter-cheque-book',
    steps: 6,
    load: [{ click: 'button:text-is("View")' }],
  },
  {
    key: 'issue',
    route: '/accounting/cheque-book-issue',
    load: [
      { fill: '#AccType', value: '112' },
      { fill: '#MemNo', value: '7' },
      { wait: 600 },
      { click: 'button:text-is("View")' },
    ],
  },
  {
    key: 'status',
    route: '/accounting/cheque-status-change',
    load: [
      { fill: '#MemNo', value: '7' },
      { fill: '#AccType', value: '112' },
      { wait: 600 },
      { click: 'button:text-is("Select"):not([disabled])' },
      { wait: 600 },
      { click: 'button:text-is("Back")' },
    ],
  },
  {
    key: 'reverse',
    route: '/accounting/reverse-cheque-book',
    load: [
      { fill: '#MemNo', value: '7' },
      { fill: '#AccType', value: '112' },
    ],
  },
  {
    key: 'search',
    route: '/accounting/search-cheque-number',
    load: [
      { fill: '#chequefx', value: 'CHQA' },
      { fill: '#ChequeNo', value: '102' },
      { click: 'button:text-is("Search")' },
    ],
  },
  {
    key: 'counter-modal',
    route: '/accounting/withdrawal',
    root: MODAL,
    open: async (page) => {
      // the Withdrawal page opens the pop-up from its "cheque book" question; call the same method
      await page.evaluate(() => {
        const w = window as unknown as { ng: { getComponent: (e: Element) => { callChequebookModal: () => void } } };
        w.ng.getComponent(document.querySelector('app-payment-transaction-withdrawal')!).callChequebookModal();
      });
      await page.locator(MODAL).waitFor({ state: 'visible', timeout: 15000 });
    },
    steps: 6,
    load: [{ click: `${MODAL} button:text-is("View")` }],
    close: async (page) => {
      await page.locator(`${MODAL} button[aria-label="Close"]`).click();
      await page.waitForTimeout(600);
    },
  },
];

const dir = path.join(__dirname, 'expected');
const record = process.env.ENTER_ORDER_RECORD === '1';
const SKIP = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container, .cu-topbar, app-header, app-navbar';

/** control values in the root, in DOM order */
const valuesFn = ([root, skip]: [string | null, string]) => {
  const scope = root ? document.querySelector(root) : document;
  if (!scope) return ['(no root)'];
  const out: string[] = [];
  scope.querySelectorAll('input, select, textarea').forEach((el) => {
    const i = el as HTMLInputElement;
    const r = i.getBoundingClientRect();
    if (el.closest(skip) || r.width === 0 || r.height === 0 || i.type === 'hidden') return;
    const k = el.getAttribute('formcontrolname') || el.id || el.getAttribute('name') || el.tagName.toLowerCase();
    const v =
      i.type === 'checkbox'
        ? String(i.checked)
        : el.tagName === 'SELECT'
          ? `${i.value} (${(el as HTMLSelectElement).selectedOptions[0]?.text.trim() ?? ''}) disabled=${i.disabled}`
          : i.value;
    out.push(`${k} = ${v}`);
  });
  return out;
};

const snapshotFn = ([root, skip]: [string | null, string]) => {
  const scope = root ? document.querySelector(root) : document;
  if (!scope) return ['(no root)'];
  const vis = (el: Element) => {
    const r = (el as HTMLElement).getBoundingClientRect();
    const s = getComputedStyle(el as HTMLElement);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden';
  };
  const labels: string[] = [], controls: string[] = [], buttons: string[] = [], ths: string[] = [], texts: string[] = [];
  let rows = 0;
  scope.querySelectorAll('label, input, select, textarea, button, th, td, p, span, h1, h2, h3, h4, h5, h6').forEach((el) => {
    if (el.closest(skip)) return;
    // the date picker pop-up hangs off <body>; it is not part of the page
    if (el.closest('bs-datepicker-container, bs-daterangepicker-container')) return;
    const tag = el.tagName.toLowerCase();
    if (tag === 'td') {
      if (!(el as HTMLTableCellElement).cellIndex) rows++;
      return;
    }
    if (!vis(el)) return;
    const t = (el.textContent || '').trim().replace(/\s+/g, ' ');
    if (/^h\d$/.test(tag)) return; // headings move into a new title row
    if (tag === 'p' || tag === 'span') {
      // only the old texts that carry meaning (no-number hint, the pop-up question, the format line)
      if (/No Number Allowed|Already Exit|×/.test(t) && el.children.length === 0) texts.push(`${tag}: ${t}`);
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
      controls.push(
        `${tag}[${i.type || ''}]: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} id=${el.id} readonly=${i.readOnly} disabled=${i.disabled}`
      );
    }
  });
  return [...labels, '--', ...controls, '--', ...buttons, '--', ...ths, `rows: ${rows}`, '--', ...texts];
};

async function settle(page: Page, ms = 400) {
  await page.waitForTimeout(ms);
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(300);
}

async function enterSequence(page: Page, root: string | null, dialogs: { list: string[] }, steps = 10): Promise<string[]> {
  const startSel = await page.evaluate(
    ([r, skip]) => {
      document.querySelectorAll('[data-chq-start]').forEach((e) => e.removeAttribute('data-chq-start'));
      const scope = r ? document.querySelector(r) : document;
      if (!scope) return null;
      const els = Array.from(scope.querySelectorAll('input, select, textarea')).filter((el) => {
        const i = el as HTMLInputElement;
        const rc = i.getBoundingClientRect();
        return !el.closest(skip) && rc.width > 0 && rc.height > 0 && !i.disabled && !i.readOnly && i.type !== 'hidden';
      });
      if (!els.length) return null;
      els[0].setAttribute('data-chq-start', '1');
      return '[data-chq-start="1"]';
    },
    [root, SKIP] as [string | null, string]
  );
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
  // leave the last field (closes a date picker, runs its focusout like a user clicking away)
  await page.keyboard.press('Escape');
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await settle(page);
  return enter;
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
  closed?: string[];
  dialogs: string[];
  requests: string[];
}

test('Cheque Book Maintenance pages keep the same fields, Enter order, pop-ups and lookups', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  const result: Record<string, Entry | { fields: string[] }> = {};
  const fails: string[] = [];
  const dialogs = { list: [] as string[] };
  page.on('dialog', async (d) => {
    dialogs.list.push(`${d.type()}: ${d.message()}`);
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
  // never let a mutating call reach the API: a POST / PUT / DELETE goes through only when its action is a
  // known read of these pages (or login / a Get... read); any action whose name carries a write word is
  // aborted, GET included. Case-sensitive on the CamelCase action name, so "LoadData" ("adD") is not caught.
  const postReads = new Set([
    'login', 'BegNoChanged', 'CheckBeginningNo', 'ChequeDetails', 'AccTypeChanged', 'MainGrid',
    'SelectedValueDetails', 'GetChequeGridInfo', 'ChequeInfo',
  ]);
  const writeWord = /(Update|Save|Set|Insert|Delete|Add|Authorize|Verify|Approve|Upload|Reverse|Submit|Post|Stop|PreviousAccNo|CheckBtnValue|InsertData)/;
  await page.route('**/*', (r) => {
    const req = r.request();
    if (req.resourceType() !== 'xhr' && req.resourceType() !== 'fetch') return r.continue();
    if (req.method() === 'OPTIONS') return r.continue();
    const last = new URL(req.url()).pathname.split('/').filter(Boolean).pop() || '';
    if (postReads.has(last)) return r.continue();
    if (writeWord.test(last)) return r.abort();
    if (req.method() === 'GET') return r.continue();
    return /^(Get|LogOff$)/.test(last) ? r.continue() : r.abort();
  });
  try {
    await login(page, 'Accounts Service');
    const only = (process.env.CHQ_ONLY || '').split(',').filter(Boolean);
    for (const s of shots.filter((x) => !only.length || only.includes(x.key))) {
      dialogs.list = [];
      const root = s.root ?? null;
      try {
        await openRoute(page, '/accounting');
        await page.waitForTimeout(500);
        requests = [];
        await openRoute(page, s.route);
        await page.waitForTimeout(2500);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        if (s.open) {
          requests = [];
          await s.open(page);
          await settle(page, 1500);
        }
        const fields = await page.evaluate(snapshotFn, [root, SKIP] as [string | null, string]);
        const load = [...requests].sort();
        const loadDialogs = dialogs.list.map((d) => `load ${d}`);
        requests = [];
        const enterDialogs = { list: [] as string[] };
        const enter = await enterSequence(page, root, dialogs, s.steps);
        enterDialogs.list = [...dialogs.list];
        dialogs.list = [];
        await runActs(page, s.load);
        await settle(page, 800);
        const loaded = await page.evaluate(snapshotFn, [root, SKIP] as [string | null, string]);
        const values = await page.evaluate(valuesFn, [root, SKIP] as [string | null, string]);
        const actDialogs = [...dialogs.list];
        let closed: string[] | undefined;
        if (s.close) {
          await s.close(page);
          closed = [`modal windows open: ${await page.locator(MODAL).count()}`];
        }
        result[s.key] = {
          fields,
          load,
          enter,
          loaded,
          values,
          ...(closed ? { closed } : {}),
          dialogs: [...loadDialogs, ...enterDialogs.list.map((d) => `enter ${d}`), ...actDialogs],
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
    const bad = (['fields', 'load', 'enter', 'loaded', 'values', 'closed', 'dialogs', 'requests'] as const).filter(
      (p) => JSON.stringify(exp[p]) !== JSON.stringify((v as Record<string, unknown>)[p])
    );
    rows.push(`${k}: ${bad.length ? 'FAIL ' + bad.join(',') : 'ok'}`);
    if (bad.length) fails.push(k);
  }
  console.log(rows.join('\n'));
  expect(fails, 'snapshots that differ').toEqual([]);
});
