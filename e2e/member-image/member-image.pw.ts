import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff, openRoute } from '../enter-order/enter-order';

/**
 * Member Image Maintenance parity (Member Card / Picture / Signature / Referance Picture Authorization and
 * Verify Member Signature Card): record, on the unchanged app,
 * (1) the visible labels / inputs / selects / buttons / table headers of the page content, each kind in its
 * own DOM order, (2) the Enter focus sequence (with any pop-ups), and (3) after member 7 (who has a test
 * photo) is typed into Member No. and the field is left: the same snapshot, the control values, whether an
 * image is shown, the pop-ups and the API calls.
 * Assert the restyled app gives the same. Never picks a file and never presses Upload / Update / Delete.
 *
 *   old: CUFMS_BASE_URL=http://localhost:4405 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/member-image
 *   new: CUFMS_BASE_URL=http://localhost:4405 npx playwright test -c e2e/playwright.config.ts e2e/member-image
 * MI_ONLY=card,verify limits the run (and a recording) to those shots.
 */
interface Shot {
  key: string;
  route: string;
  /** Enter presses (default 10) */
  steps?: number;
}
const shots: Shot[] = [
  { key: 'card', route: '/accounting/member-card-authorization' },
  { key: 'picture', route: '/accounting/member-picture-authorization' },
  { key: 'signature', route: '/accounting/member-signature-authorization' },
  { key: 'referance', route: '/accounting/member-referance-picture-authorization' },
  { key: 'verify', route: '/accounting/verify-member-signature-card' },
];
const MEMBER = '7';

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
    const v = i.type === 'checkbox' ? String(i.checked) : i.type === 'file' ? `(file ${i.files?.length ?? 0})` : el.tagName === 'SELECT' ? `${i.value} (${(el as HTMLSelectElement).selectedOptions[0]?.text.trim() ?? ''})` : i.value;
    out.push(`${k} = ${v}`);
  });
  return out;
};

/** images shown in the page content (a data: / blob: / http source, loaded or not) */
const imagesFn = () => {
  const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container, .cu-topbar, app-header, app-navbar';
  const out: string[] = [];
  document.querySelectorAll('img').forEach((el) => {
    if (el.closest(skip)) return;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const src = el.getAttribute('src') || '';
    const kind = src.startsWith('data:') ? 'data' : src.startsWith('blob:') ? 'blob' : src ? 'url' : 'none';
    out.push(`img: ${kind} loaded=${el.complete && el.naturalWidth > 0}`);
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
    // a file input may be visually hidden behind a styled "Choose file" label: count it when it is in the layout
    const fileInput = tag === 'input' && (el as HTMLInputElement).type === 'file';
    if (!fileInput && !vis(el)) return;
    if (fileInput && getComputedStyle(el as HTMLElement).display === 'none') return;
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
        `${tag}[${i.type || ''}]: ${el.getAttribute('formcontrolname') || el.id || el.getAttribute('name')} id=${el.id} readonly=${i.readOnly} disabled=${i.disabled}`
      );
    }
  });
  return [...labels, '--', ...controls, '--', ...buttons, '--', ...ths, `rows: ${rows}`];
};

async function enterSequence(page: Page, dialogs: { list: string[] }, steps = 10): Promise<string[]> {
  const startSel = await page.evaluate(() => {
    document.querySelectorAll('[data-mi-start]').forEach((e) => e.removeAttribute('data-mi-start'));
    const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container';
    const els = Array.from(document.querySelectorAll('input, select, textarea')).filter((el) => {
      const i = el as HTMLInputElement;
      const r = i.getBoundingClientRect();
      return !el.closest(skip) && r.width > 0 && r.height > 0 && !i.disabled && !i.readOnly && i.type !== 'hidden' && i.type !== 'file';
    });
    if (!els.length) return null;
    els[0].setAttribute('data-mi-start', '1');
    return '[data-mi-start="1"]';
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

interface Entry { fields: string[]; enter: string[]; loaded: string[]; values: string[]; images: string[]; dialogs: string[]; requests: string[] }

test('Member Image Maintenance pages keep the same fields, Enter order and member load', async ({ page }) => {
  test.setTimeout(10 * 60_000);
  const result: Record<string, Entry | { fields: string[] }> = {};
  const fails: string[] = [];
  const dialogs = { list: [] as string[] };
  page.on('dialog', async (d) => {
    dialogs.list.push(`${d.type()}: ${d.message()}`);
    // a confirm (Delete Picture) is never expected; dismiss it so nothing is sent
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
  // never let a mutating call reach the API: every POST / PUT / DELETE is aborted unless its action is a
  // known read; any action (GET included) whose name carries a write word is aborted too. The two GET reads
  // of Verify Member Signature Card carry "Verify" in their name and are let through by exact name.
  const readAction = /^(Get|On|Check|Calculate|LoadData|login$|LogOff$)/i;
  // case-sensitive on the CamelCase action name, so a read like PictureCardLoadData ("adD") is not caught
  const writeWord = /(Update|Save|Set|Insert|Delete|Add|Authorize|Verify|Approve|Upload)/;
  const knownReads = new Set(['VerifyMemSignaturePageLoad', 'VerifyMemSignatureOldAcc']);
  await page.route('**/*', (r) => {
    const req = r.request();
    if (req.resourceType() !== 'xhr' && req.resourceType() !== 'fetch') return r.continue();
    if (req.method() === 'OPTIONS') return r.continue();
    const last = new URL(req.url()).pathname.split('/').filter(Boolean).pop() || '';
    if (req.method() === 'GET' && knownReads.has(last)) return r.continue();
    if (writeWord.test(last)) return r.abort();
    if (req.method() === 'GET') return r.continue();
    return readAction.test(last) ? r.continue() : r.abort();
  });
  try {
    await login(page, 'Accounts Service');
    const only = (process.env.MI_ONLY || '').split(',').filter(Boolean);
    for (const s of shots.filter((x) => !only.length || only.includes(x.key))) {
      dialogs.list = [];
      try {
        await openRoute(page, '/accounting');
        await page.waitForTimeout(500);
        requests = [];
        await openRoute(page, s.route);
        await page.waitForTimeout(2500);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        const fields = await page.evaluate(snapshotFn);
        const enter = await enterSequence(page, dialogs, s.steps);
        // load member 7: type it into Member No. and leave the field (change + focusout)
        dialogs.list = [];
        const mem = page.locator('input#MemNo').first();
        await mem.fill(MEMBER);
        await mem.evaluate((e) => (e as HTMLInputElement).blur());
        await page.waitForTimeout(1200);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        await page.waitForTimeout(800);
        const loaded = await page.evaluate(snapshotFn);
        const values = await page.evaluate(valuesFn);
        const images = await page.evaluate(imagesFn);
        result[s.key] = { fields, enter, loaded, values, images, dialogs: [...dialogs.list], requests: [...requests].sort() };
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
    const bad = (['fields', 'enter', 'loaded', 'values', 'images', 'dialogs', 'requests'] as const).filter(
      (p) => JSON.stringify(exp[p]) !== JSON.stringify((v as Record<string, unknown>)[p])
    );
    rows.push(`${k}: ${bad.length ? 'FAIL ' + bad.join(',') : 'ok'}`);
    if (bad.length) fails.push(k);
  }
  console.log(rows.join('\n'));
  expect(fails, 'snapshots that differ').toEqual([]);
});
