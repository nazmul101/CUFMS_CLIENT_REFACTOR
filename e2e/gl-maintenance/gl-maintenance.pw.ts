import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff, openRoute } from '../enter-order/enter-order';

/**
 * G/L Code Maintenance parity (Open Chart Of Account, Modify Chart Of Account, Booth GL Code Control
 * Maintenance, Profit & Loss Appropriation Maintenance): record, on the unchanged app, (1) the visible
 * labels / inputs / selects / buttons / table headers of the page content, each kind in its own DOM order,
 * (2) the Enter focus sequence (with dialogs), (3) after the shot's actions (radio clicks, select picks,
 * row edit) the field snapshot and control values, and (4) the API calls the page makes (sorted per shot).
 * Assert the restyled app gives the same. Never presses Add / Modify / Save / Submit / Update / Delete.
 *
 * Set CUFMS_API_URL to the API the app under test uses (the final log-off goes there).
 *   old: CUFMS_BASE_URL=http://localhost:4407 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/gl-maintenance
 *   new: CUFMS_BASE_URL=http://localhost:4407 npx playwright test -c e2e/playwright.config.ts e2e/gl-maintenance
 * GLM_ONLY=open-coa--detail limits the run (and a recording) to those shots.
 * GLM_SHOTS=<dir> also saves full-page screenshots of every shot (after its actions) into that folder;
 * GLM_VW=1920 runs at that viewport width (height 1080) instead of the config's 1440 x 900.
 */
type Action =
  | { click: string }
  /** pick an option of a select: by index, or by value when that value exists (else the step is skipped) */
  | { select: string; index?: number; value?: string };
interface Shot {
  key: string;
  route: string;
  /** value typed (once) into the field with this focus key before Enter is pressed on it;
   * `opt:<selector>` takes the value of option 1 of that select */
  fills?: Record<string, string>;
  /** Enter presses (default 6) */
  steps?: number;
  /** extra wait (ms) after each Enter */
  settle?: number;
  /** done after the Enter sequence, then the "filled" snapshot and values are taken */
  actions?: Action[];
}
const OPEN = '/accounting/open-chart-of-account';
const MODIFY = '/accounting/modify-chart-of-account';
const BOOTH = '/accounting/booth-gl-code-control-maintenance';
const PL = '/accounting/profit-and-loss-appropriation-maint.';
const radio = (v: string) => `input[formcontrolname="rbtMethod1"][value="${v}"]`;
const sel = (n: string) => `select[formcontrolname="${n}"]`;
const shots: Shot[] = [
  { key: 'open-coa', route: OPEN, steps: 3 },
  { key: 'open-coa--main', route: OPEN, steps: 3, actions: [{ click: radio('1') }, { select: sel('header'), index: 1 }] },
  {
    key: 'open-coa--sub',
    route: OPEN,
    steps: 3,
    actions: [{ click: radio('2') }, { select: sel('header'), index: 1 }, { select: sel('mainHeader'), index: 1 }],
  },
  {
    key: 'open-coa--detail',
    route: OPEN,
    steps: 3,
    actions: [
      { click: radio('3') },
      { select: sel('header'), index: 1 },
      { select: sel('mainHeader'), index: 1 },
      { select: sel('subHeader'), index: 1 },
    ],
  },
  {
    key: 'open-coa--overdraft',
    route: OPEN,
    steps: 3,
    actions: [
      { click: radio('3') },
      { select: sel('header'), value: '10000000' },
      { select: sel('mainHeader'), value: '10100000' },
      { select: sel('subHeader'), value: '10106000' },
    ],
  },
  { key: 'modify-coa', route: MODIFY, steps: 4 },
  { key: 'modify-coa--gl', route: MODIFY, fills: { GLCodeId: 'opt:select[formcontrolname="GLCodeDescription"]' }, settle: 600, steps: 4, actions: [] },
  { key: 'booth', route: BOOTH, steps: 2, actions: [] },
  { key: 'pl-approp', route: PL, steps: 6 },
  {
    key: 'pl-approp--codes',
    route: PL,
    fills: { ProvCode: 'opt:select[formcontrolname="ProvCodeSelect"]', ExpCode: 'opt:select[formcontrolname="ExpCodeSelect"]' },
    settle: 400,
    steps: 6,
    actions: [],
  },
  { key: 'pl-approp--edit', route: PL, steps: 0, actions: [{ click: '.mdi-square-edit-outline' }] },
];

const dir = path.join(__dirname, 'expected');
const record = process.env.ENTER_ORDER_RECORD === '1';
const shotDir = process.env.GLM_SHOTS || '';
if (process.env.GLM_VW) test.use({ viewport: { width: Number(process.env.GLM_VW), height: 1080 } });

/** control values of the page content (filled state), in DOM order */
const valuesFn = () => {
  const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container, .cu-topbar, app-header, app-navbar';
  const out: string[] = [];
  document.querySelectorAll('input, select, textarea').forEach((el) => {
    const i = el as HTMLInputElement;
    const r = i.getBoundingClientRect();
    if (el.closest(skip) || r.width === 0 || r.height === 0 || i.type === 'hidden') return;
    const k = el.getAttribute('formcontrolname') || el.id || el.getAttribute('name') || i.type;
    const v =
      i.type === 'checkbox' || i.type === 'radio'
        ? String(i.checked)
        : el.tagName === 'SELECT'
          ? `${i.value} (${(el as HTMLSelectElement).selectedOptions[0]?.text.trim() ?? ''})`
          : i.value;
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
  document.querySelectorAll('label, input, select, textarea, button, th, h1, h2, h3, h4, h5, h6, [role=tab], [type=button]:not(input):not(button)').forEach((el) => {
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
    } else if (tag === 'input' || tag === 'textarea') {
      const i = el as HTMLInputElement;
      controls.push(
        `${tag}[${i.type || ''}]: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} readonly=${i.readOnly} disabled=${i.disabled}`
      );
    } else rows++; // row action icons (span type=button): counted only
  });
  document.querySelectorAll('table').forEach((tb) => {
    if (!tb.closest(skip) && vis(tb)) ths.push(`rows: ${tb.querySelectorAll('tr').length - 1}`);
  });
  return [...labels, '--', ...controls, '--', ...buttons, `icons: ${rows}`, '--', ...ths];
};

async function resolveFill(page: Page, v: string): Promise<string> {
  if (!v.startsWith('opt:')) return v;
  return page.evaluate((s) => (document.querySelector(s) as HTMLSelectElement | null)?.options[1]?.value ?? '', v.slice(4));
}

async function enterSequence(page: Page, dialogs: { list: string[] }, fills: Record<string, string> = {}, steps = 6, settle = 0): Promise<string[]> {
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
  if (!steps) return enter;
  await page.locator(startSel).focus();
  enter.push('start: ' + focusKey(await focusedElement(page)));
  const filled = new Set<string>();
  for (let i = 0; i < steps; i++) {
    const tag = await page.evaluate(() => document.activeElement?.tagName ?? '');
    if (tag === 'BUTTON' || tag === 'BODY' || tag === 'A') break;
    dialogs.list = [];
    const key = focusKey(await focusedElement(page)).split('#')[0];
    const v = key in fills && !filled.has(key) ? await resolveFill(page, fills[key]) : undefined;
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

async function runAction(page: Page, a: Action): Promise<void> {
  if ('click' in a) {
    const l = page.locator(a.click).first();
    if ((await l.count()) === 0) return;
    await l.click();
  } else {
    const l = page.locator(a.select).first();
    if (a.value !== undefined) {
      const has = await l.evaluate((s, v) => Array.from((s as HTMLSelectElement).options).some((o) => o.value === v), a.value);
      if (!has) return;
      await l.selectOption(a.value);
    } else {
      const v = await l.evaluate((s, i) => (s as HTMLSelectElement).options[i]?.value ?? null, a.index ?? 1);
      if (v === null) return;
      await l.selectOption(v);
    }
  }
  await page.waitForTimeout(600);
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.waitForTimeout(300);
}

test('G/L Code Maintenance pages keep the same fields, values, Enter order and API calls', async ({ page }) => {
  test.setTimeout(15 * 60_000);
  type Entry = { fields: string[]; enter: string[]; filled?: string[]; values?: string[]; calls?: string[] };
  const result: Record<string, Entry> = {};
  const fails: string[] = [];
  const dialogs = { list: [] as string[] };
  page.on('dialog', async (d) => {
    dialogs.list.push(`${d.type()}: ${d.message()}`);
    await d.accept().catch(() => undefined);
  });
  const requests: string[] = [];
  let calls: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') {
      const u = new URL(r.url());
      requests.push(`${r.method()} ${u.pathname}`);
      if (r.method() !== 'OPTIONS') calls.push(`${r.method()} ${u.pathname}${u.search}`);
    }
  });
  page.on('requestfailed', (r) => requests.push(`  aborted: ${new URL(r.url()).pathname}`));
  // never let a mutating call reach the API: every POST / PUT / DELETE is aborted unless its action is a
  // known read; any action (GET included) whose name carries a write word is aborted too
  // (ProvLoss/Delete is a GET).
  const readAction = /^(Get|On|Check|login$|LogOff$)/i;
  const writeWord = /(Update|Save|Set|Insert|Delete|Add|Submit)/i;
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
    if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
    const only = (process.env.GLM_ONLY || '').split(',').filter(Boolean);
    for (const s of shots.filter((x) => !only.length || only.includes(x.key))) {
      dialogs.list = [];
      try {
        // each shot starts from a fresh page: go elsewhere first so the component is re-created
        await openRoute(page, '/accounting');
        await page.waitForTimeout(800);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        calls = [];
        await openRoute(page, s.route);
        await page.waitForTimeout(3000);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        const fields = await page.evaluate(snapshotFn);
        const enter = await enterSequence(page, dialogs, s.fills, s.steps ?? 6, s.settle);
        const entry: Entry = { fields, enter };
        if (s.actions) {
          dialogs.list = [];
          for (const a of s.actions) await runAction(page, a);
          await page.waitForTimeout(500);
          entry.filled = await page.evaluate(snapshotFn);
          entry.values = await page.evaluate(valuesFn);
          if (dialogs.list.length) entry.values.push(...dialogs.list.map((d) => `[dialog ${d}]`));
        }
        entry.calls = [...calls].sort();
        if (shotDir) await page.screenshot({ path: path.join(shotDir, `${s.key}.png`), fullPage: true });
        await page.keyboard.press('Escape').catch(() => undefined);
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
    const bad = (['fields', 'enter', 'filled', 'values', 'calls'] as const).filter((p) => JSON.stringify(exp[p]) !== JSON.stringify(v[p]));
    rows.push(`${k}: ${bad.length ? 'FAIL ' + bad.join(',') : 'ok'}`);
    if (bad.length) fails.push(k);
  }
  console.log(rows.join('\n'));
  expect(fails, 'snapshots that differ').toEqual([]);
});
