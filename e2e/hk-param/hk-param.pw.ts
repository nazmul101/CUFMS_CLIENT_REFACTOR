import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff, openRoute } from '../enter-order/enter-order';

/**
 * House Keeping > Parameter Control / Database / Reports parity: record, on the unchanged app,
 * (1) the visible labels / inputs / selects / buttons / table headers of the page content, each kind in its
 * own DOM order, plus the control values, (2) the Enter focus sequence (with any alerts), (3) for pages with
 * an account-type list: the same after each account type is picked (Customer Service: and, when the
 * "Slab Maintain" button shows, the slab pop-up opened and closed with its x), (4) the API calls made.
 * Assert the restyled app gives the same.
 *
 * Read-only: never presses Update / Submit / Save / Insert / Restore / Preview / All Mark, never sends
 * email or SMS. Every XHR that is not a known read is aborted (names matched case-sensitively, so
 * "LoadData" is not taken for "Add"), and anything under RestoreDatabase / backup is always aborted (the
 * Restore Database page is only opened and its layout recorded: no Enter walk, no clicks).
 *
 * Set CUFMS_API_URL to the API the app under test uses (the final log-off goes there).
 *   old: CUFMS_BASE_URL=http://localhost:4407 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/hk-param
 *   new: CUFMS_BASE_URL=http://localhost:4407 npx playwright test -c e2e/playwright.config.ts e2e/hk-param
 * HKP_ONLY=system,general limits the run (and a recording) to those shots.
 */
interface Shot {
  key: string;
  route: string;
  /** css of the first field of the Enter walk (default: first enabled input / select) */
  start?: string;
  /** Enter presses (default 20); 0 = no walk */
  steps?: number;
  /** select (by formControlName, or css) whose real entries are picked one after the other */
  pick?: string;
  /** after each pick, open the Slab Maintain pop-up when its button shows */
  slab?: boolean;
  /** Enter walk again after each pick, from this field */
  pickStart?: string;
}
const shots: Shot[] = [
  { key: 'system', route: '/housekeeping/parameter-maintenance---system' },
  { key: 'general', route: '/housekeeping/parameter-maintenance---general', steps: 3 },
  { key: 'customer-service', route: '/housekeeping/parameter-maintenance---customer-service', steps: 3, pick: 'select[formcontrolname="AccType"]', slab: true },
  { key: 'loan-surety', route: '/housekeeping/parameter-maintenance---loan-surety', start: 'input[formcontrolname="InterestRate"]' },
  { key: 'general-ledger', route: '/housekeeping/parameter-maintenance---general-ledger' },
  { key: 'email', route: '/housekeeping/parameter-maintenance---email-control', steps: 3 },
  { key: 'sms-control', route: '/housekeeping/parameter-maintenance---sms-control', steps: 0 },
  {
    key: 'interest', route: '/housekeeping/parameter-maintenance---interest-cal.', steps: 2,
    pick: 'select.hkp-acc, form select:not([formcontrolname])', pickStart: 'input[formcontrolname="PrmCalStartDay"]',
  },
  {
    key: 'dividend', route: '/housekeeping/parameter-maintenance---dividend-cal.', steps: 2,
    pick: 'select[formcontrolname="AccType"]', pickStart: 'input[formcontrolname="PrmIntRate"]',
  },
  {
    key: 'rebate', route: '/housekeeping/parameter-maintenance---rebate-cal.', steps: 2,
    pick: 'select[formcontrolname="AccType"]', pickStart: 'input[formcontrolname="InterestRate"]',
  },
  { key: 'mutual-aid', route: '/housekeeping/parameter-maintenance---mutual-aid-service', steps: 4, pick: 'select[formcontrolname="AccType"]' },
  { key: 'restore', route: '/housekeeping/restore-database', steps: 0 },
  { key: 'slab-report', route: '/housekeeping/parameter-slab-reports', steps: 3, pick: 'select[formcontrolname="AccType"]' },
];

const dir = path.join(__dirname, 'expected');
const record = process.env.ENTER_ORDER_RECORD === '1';
const SKIP = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container, .cu-topbar, app-header, app-navbar';

/** control values of the page content, in DOM order */
const valuesFn = (skip: string) => {
  const out: string[] = [];
  document.querySelectorAll('input, select, textarea').forEach((el) => {
    const i = el as HTMLInputElement;
    const r = i.getBoundingClientRect();
    if (el.closest(skip) || r.width === 0 || r.height === 0 || i.type === 'hidden') return;
    const k = el.getAttribute('formcontrolname') || el.id || el.getAttribute('name') || el.tagName.toLowerCase();
    const v = ['checkbox', 'radio'].includes(i.type)
      ? `${i.value}:${i.checked}`
      : el.tagName === 'SELECT'
        ? `${i.value} (${(el as HTMLSelectElement).selectedOptions[0]?.text.trim() ?? ''})`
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
  const labels: string[] = [], controls: string[] = [], buttons: string[] = [], ths: string[] = [], cells: string[] = [];
  let rows = 0;
  document.querySelectorAll('label, input, select, textarea, button, th, td, h1, h2, h3, h4, h5, h6, p').forEach((el) => {
    if (el.closest(skip)) return;
    const tag = el.tagName.toLowerCase();
    const t = (el.textContent || '').trim().replace(/\s+/g, ' ');
    if (tag === 'td') {
      if (!(el as HTMLTableCellElement).cellIndex) rows++;
      // text-only cells are the labels of the parameter tables
      if (vis(el) && t && !el.querySelector('input, select, button, label, p')) cells.push(`td: ${t}`);
      return;
    }
    if (!vis(el)) return;
    if (/^h\d$/.test(tag) || tag === 'p') {
      // the modal title stays; page titles move into the new title row
      if (el.closest('.modal-header')) labels.push(`title: ${t}`);
      return;
    }
    if (tag === 'label') {
      if (t) labels.push(`label: ${t}`);
    } else if (tag === 'th') ths.push(`th: ${t}`);
    else if (tag === 'button' || (tag === 'input' && ['button', 'submit'].includes((el as HTMLInputElement).type)))
      buttons.push(`button: ${t || (el as HTMLInputElement).value || el.getAttribute('aria-label') || ''} type=${(el as HTMLButtonElement).type}`);
    else if (tag === 'select') {
      const o = Array.from((el as HTMLSelectElement).options).map((x) => x.text.trim());
      controls.push(`select: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} disabled=${(el as HTMLSelectElement).disabled} opts=${o.join('|')}`);
    } else {
      const i = el as HTMLInputElement;
      controls.push(
        `${tag}[${i.type || ''}]: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} readonly=${i.readOnly} disabled=${i.disabled} max=${i.maxLength} ph=${i.placeholder || ''}`
      );
    }
  });
  return [...labels, '--', ...controls, '--', ...buttons, '--', ...ths, '--', ...cells, `rows: ${rows}`];
};

async function settle(page: Page, ms = 400) {
  await page.waitForTimeout(ms);
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(250);
}

async function enterSequence(page: Page, dialogs: { list: string[] }, start: string | undefined, steps = 20): Promise<string[]> {
  const startSel = await page.evaluate(
    ([css, skip]) => {
      document.querySelectorAll('[data-hkp-start]').forEach((e) => e.removeAttribute('data-hkp-start'));
      const els = Array.from(document.querySelectorAll(css || 'input, select, textarea')).filter((el) => {
        const i = el as HTMLInputElement;
        const r = i.getBoundingClientRect();
        return !el.closest(skip) && r.width > 0 && r.height > 0 && !i.disabled && !i.readOnly && i.type !== 'hidden';
      });
      if (!els.length) return null;
      els[0].setAttribute('data-hkp-start', '1');
      return '[data-hkp-start="1"]';
    },
    [start || '', SKIP] as const
  );
  if (!startSel) return ['(no focusable input)'];
  const enter: string[] = [];
  await page.locator(startSel).focus();
  enter.push('start: ' + focusKey(await focusedElement(page)));
  let same = 0;
  for (let i = 0; i < steps; i++) {
    const tag = await page.evaluate(() => document.activeElement?.tagName ?? '');
    if (tag === 'BUTTON' || tag === 'BODY' || tag === 'A') break;
    dialogs.list = [];
    const before = enter[enter.length - 1].replace(/^start: /, '');
    await page.keyboard.press('Enter');
    await settle(page);
    const f = focusKey(await focusedElement(page));
    enter.push(f + dialogs.list.map((d) => ` [dialog ${d}]`).join(''));
    // focus stays put: the field has no Enter handler, stop after the second press
    same = f === before ? same + 1 : 0;
    if (same >= 2) break;
  }
  return enter;
}

interface Entry { fields: string[]; values: string[]; enter: string[]; picks: Record<string, unknown>; requests: string[]; dialogs: string[] }

test('House Keeping Parameter / Database / Reports pages keep the same fields, Enter order and pop-ups', async ({ page }) => {
  test.setTimeout(20 * 60_000);
  const result: Record<string, Entry | { fields: string[] }> = {};
  const fails: string[] = [];
  const dialogs = { list: [] as string[] };
  let allDialogs: string[] = [];
  page.on('dialog', async (d) => {
    dialogs.list.push(`${d.type()}: ${d.message()}`);
    allDialogs.push(`${d.type()}: ${d.message()}`);
    await d.accept().catch(() => undefined);
  });
  let requests: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') requests.push(`${r.method()} ${new URL(r.url()).pathname}${new URL(r.url()).search}`);
  });
  page.on('requestfailed', (r) => {
    if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') requests.push(`  aborted: ${new URL(r.url()).pathname}`);
  });
  // never let a mutating call reach the API. Case-sensitive on purpose.
  const readAction = /^(Get[A-Z]\w*|GetAll|LoadData|PageLoad|SlabMaintainEnumData|login|LogOff)$/;
  const writeWord = /(Update|Save|Set|Insert|Delete|Add|Submit|Send|Test|Restore|Backup|Process|Post|Remove|Change|Reset|Initiali[sz]e)/;
  try {
    await login(page, 'House Keeping');
    // the guard goes on once the module is open (the home page's own calls are not part of these pages)
    await page.route('**/*', (r) => {
      const req = r.request();
      if (req.resourceType() !== 'xhr' && req.resourceType() !== 'fetch') return r.continue();
      if (req.method() === 'OPTIONS') return r.continue();
      const p = new URL(req.url()).pathname;
      if (/restore|backup|ReportToken|ExecuteReport/i.test(p)) return r.abort();
      const last = p.split('/').filter(Boolean).pop() || '';
      // AccTypeChange (Interest / Dividend / Mutual Aid) is a GET that only reads the account type's values
      if (req.method() === 'GET' && last === 'AccTypeChange') return r.continue();
      if (writeWord.test(last)) return r.abort();
      if (req.method() === 'GET') return r.continue();
      return readAction.test(last) ? r.continue() : r.abort();
    });
    const only = (process.env.HKP_ONLY || '').split(',').filter(Boolean);
    for (const s of shots.filter((x) => !only.length || only.includes(x.key))) {
      dialogs.list = [];
      allDialogs = [];
      try {
        await openRoute(page, '/housekeeping');
        await page.waitForTimeout(500);
        requests = [];
        await openRoute(page, s.route);
        await page.waitForTimeout(2500);
        await settle(page);
        const fields = await page.evaluate(snapshotFn, SKIP);
        const values = await page.evaluate(valuesFn, SKIP);
        const enter = s.steps === 0 ? [] : await enterSequence(page, dialogs, s.start, s.steps);
        const picks: Record<string, unknown> = {};
        if (s.pick) {
          const sel = page.locator(s.pick).first();
          const opts = (await sel.count())
            ? await sel.evaluate((e) => Array.from((e as HTMLSelectElement).options).map((o) => o.value).filter((v) => v !== '0' && v !== ''))
            : [];
          if (!opts.length) picks['(none)'] = 'no select / no entries';
          for (const v of opts) {
            await page.locator(s.pick).first().selectOption(v);
            await settle(page, 900);
            const p: Record<string, unknown> = {
              fields: await page.evaluate(snapshotFn, SKIP),
              values: await page.evaluate(valuesFn, SKIP),
            };
            if (s.pickStart) p.enter = await enterSequence(page, dialogs, s.pickStart, 40);
            if (s.slab) {
              const btn = page.locator('button', { hasText: /^\s*Slab Maintain\s*$/ });
              if (await btn.count()) {
                await btn.first().click();
                await settle(page, 1200);
                p.modal = await page.evaluate(snapshotFn, SKIP);
                p.modalValues = await page.evaluate(valuesFn, SKIP);
                await page.locator('ngb-modal-window .modal-header button[aria-label="Close"]').first().click();
                await settle(page, 600);
                p.modalClosed = await page.locator('ngb-modal-window').count();
              }
            }
            picks[v] = p;
          }
        }
        result[s.key] = { fields, values, enter, picks, requests: [...requests].sort(), dialogs: allDialogs };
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
    const bad = (['fields', 'values', 'enter', 'picks', 'requests', 'dialogs'] as const).filter(
      (p) => JSON.stringify(exp[p]) !== JSON.stringify((v as Record<string, unknown>)[p])
    );
    rows.push(`${k}: ${bad.length ? 'FAIL ' + bad.join(',') : 'ok'}`);
    if (bad.length) fails.push(k);
  }
  console.log(rows.join('\n'));
  expect(fails, 'snapshots that differ').toEqual([]);
});
