import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff, openRoute } from '../enter-order/enter-order';

/**
 * Code Maintenance (Post Office, Village/Area, Division, District, Upzila, Thana) + New Collector /
 * New Group Maintenance parity: record, on the unchanged app,
 * (1) the visible labels / inputs / selects / buttons / table headers of the page content, each kind
 * in its own DOM order, (2) the Enter focus sequence (with any pop-ups), (3) the same snapshot after the
 * View button is clicked (client-side only: shows the list table), and (4) the snapshot and control values
 * after the first entry of the first code list is picked (the Submit button turns into Update).
 * New Collector / New Group: their PageLoad answer is stubbed to "open" (see below).
 * Assert the restyled app gives the same. Never presses Submit / Update / Save / Delete / Add.
 *
 * Set CUFMS_API_URL to the API the app under test uses (the final log-off goes there).
 *   old: CUFMS_BASE_URL=http://localhost:4405 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/code-maintenance
 *   new: CUFMS_BASE_URL=http://localhost:4405 npx playwright test -c e2e/playwright.config.ts e2e/code-maintenance
 * CM_ONLY=post-office,thana limits the run (and a recording) to those shots.
 */
interface Shot {
  key: string;
  route: string;
  /** Enter presses (default 14) */
  steps?: number;
  /** selects (by formControlName), picked in this order (first real entry of each) for the "picked" snapshot;
   * View is clicked again afterwards */
  pick?: string[];
}
const shots: Shot[] = [
  { key: 'post-office', route: '/accounting/post-office-code-maintenance', pick: ['selectedOptionCode'] },
  { key: 'village-area', route: '/accounting/village-area-code-maintenance', pick: ['Village', 'DivisionDescription', 'DistDescription'] },
  { key: 'division', route: '/accounting/division-code-maintenance', pick: ['selectedOptionCode'] },
  { key: 'district', route: '/accounting/district-code-maintenance', pick: ['DivisionDescription', 'DistrictCode'] },
  { key: 'upzila', route: '/accounting/upzila-code-maintenance', pick: ['DivisionDescription', 'DistDescription', 'UpzilaCode'] },
  { key: 'thana', route: '/accounting/thana-code-maintenance', pick: ['DivisionDescription', 'DistDescription', 'UpzilaDist', 'ThanaCode'] },
  { key: 'new-collector', route: '/accounting/new-collector-maintenance', pick: ['Collectordesc', 'Division'] },
  { key: 'new-group', route: '/accounting/new-group-maintenance', pick: ['Regdesc'] },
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
      // rows are counted on any table in the page content (a scroll box may clip them)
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
      const o = Array.from((el as HTMLSelectElement).options).length;
      controls.push(`select: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} ro=${(el as HTMLSelectElement).disabled} opts=${o > 0}`);
    } else {
      const i = el as HTMLInputElement;
      controls.push(
        `${tag}[${i.type || ''}]: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} readonly=${i.readOnly} disabled=${i.disabled}`
      );
    }
  });
  return [...labels, '--', ...controls, '--', ...buttons, '--', ...ths, `rows: ${rows}`];
};

async function enterSequence(page: Page, dialogs: { list: string[] }, steps = 14): Promise<string[]> {
  const startSel = await page.evaluate(() => {
    document.querySelectorAll('[data-cm-start]').forEach((e) => e.removeAttribute('data-cm-start'));
    const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container';
    const els = Array.from(document.querySelectorAll('input, select, textarea')).filter((el) => {
      const i = el as HTMLInputElement;
      const r = i.getBoundingClientRect();
      return !el.closest(skip) && r.width > 0 && r.height > 0 && !i.disabled && !i.readOnly && i.type !== 'hidden';
    });
    if (!els.length) return null;
    els[0].setAttribute('data-cm-start', '1');
    return '[data-cm-start="1"]';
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
    await page.waitForTimeout(300);
    const f = focusKey(await focusedElement(page));
    enter.push(f + dialogs.list.map((d) => ` [dialog ${d}]`).join(''));
  }
  return enter;
}

interface Entry { fields: string[]; enter: string[]; viewed: string[]; picked: string[]; values: string[]; requests: string[] }

test('Code / Collector / Group Maintenance pages keep the same fields, Enter order and list tables', async ({ page }) => {
  test.setTimeout(15 * 60_000);
  const result: Record<string, Entry | { fields: string[] }> = {};
  const fails: string[] = [];
  const dialogs = { list: [] as string[] };
  page.on('dialog', async (d) => {
    dialogs.list.push(`${d.type()}: ${d.message()}`);
    await d.accept().catch(() => undefined);
  });
  let requests: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') requests.push(`${r.method()} ${new URL(r.url()).pathname}`);
  });
  page.on('requestfailed', (r) => {
    if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') requests.push(`  aborted: ${new URL(r.url()).pathname}`);
  });
  // never let a mutating call reach the API: every POST / PUT / DELETE is aborted unless its action is a
  // known read; any action (GET included) whose name carries a write word is aborted too.
  const readAction = /^(Get|On|Check|Calculate|LoadData|login$|LogOff$)/i;
  const writeWord = /(Update|Save|Set|Insert|Delete|Add)/i;
  await page.route('**/*', (r) => {
    const req = r.request();
    if (req.resourceType() !== 'xhr' && req.resourceType() !== 'fetch') return r.continue();
    if (req.method() === 'OPTIONS') return r.continue();
    const last = new URL(req.url()).pathname.split('/').filter(Boolean).pop() || '';
    if (writeWord.test(last)) return r.abort();
    if (req.method() === 'GET') return r.continue();
    return readAction.test(last) ? r.continue() : r.abort();
  });
  // New Collector / New Group open only when the cooperative uses collectors / groups (CS parameters
  // MemCollectorFlag / MemGroupFlag); the test DB has them off, so their PageLoad answer is replaced by the
  // "flags on" answer ({ Open: null, Visible: null }) instead of changing the DB.
  await page.route(/\/(Collector|GroupCode)\/PageLoad$/, (r) => {
    if (r.request().method() === 'OPTIONS') return r.continue();
    const origin = r.request().headers()['origin'] || '*';
    return r.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': origin, 'access-control-allow-credentials': 'true' },
      body: JSON.stringify({ Visible: null, Open: null }),
    });
  });
  try {
    await login(page, 'Accounts Service');
    const only = (process.env.CM_ONLY || '').split(',').filter(Boolean);
    for (const s of shots.filter((x) => !only.length || only.includes(x.key))) {
      dialogs.list = [];
      try {
        // each shot starts from a fresh page: go elsewhere first so the component is re-created
        await openRoute(page, '/accounting');
        await page.waitForTimeout(500);
        requests = [];
        await openRoute(page, s.route);
        await page.waitForTimeout(2500);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        const fields = await page.evaluate(snapshotFn);
        const enter = await enterSequence(page, dialogs, s.steps);
        // View is client-side only (shows the list already loaded)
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
            const sel = page.locator(`select[formcontrolname="${name}"]`).first();
            if (!(await sel.count())) {
              picked.push(`(no select ${name})`);
              continue;
            }
            const vals = await sel.evaluate((e) => Array.from((e as HTMLSelectElement).options).map((o) => o.value));
            const v = vals.find((x) => x !== '0' && x !== '');
            if (v === undefined) continue;
            await sel.selectOption(v);
            await page.waitForTimeout(800);
            await page.waitForLoadState('networkidle').catch(() => undefined);
            await page.waitForTimeout(400);
          }
          if (await view.count()) {
            await view.first().click();
            await page.waitForTimeout(600);
          }
          picked = [...picked, ...(await page.evaluate(snapshotFn))];
          values = await page.evaluate(valuesFn);
        }
        await page.keyboard.press('Escape').catch(() => undefined);
        result[s.key] = { fields, enter, viewed, picked, values, requests: [...requests].sort() };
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
    const bad = (['fields', 'enter', 'viewed', 'picked', 'values', 'requests'] as const).filter(
      (p) => JSON.stringify(exp[p]) !== JSON.stringify((v as Record<string, unknown>)[p])
    );
    rows.push(`${k}: ${bad.length ? 'FAIL ' + bad.join(',') : 'ok'}`);
    if (bad.length) fails.push(k);
  }
  console.log(rows.join('\n'));
  expect(fails, 'snapshots that differ').toEqual([]);
});
