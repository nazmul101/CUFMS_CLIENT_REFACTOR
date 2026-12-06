import { expect, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { focusedElement, focusKey, login, logoff, openRoute } from '../enter-order/enter-order';

/**
 * Special Function parity: for every route under Special Function (e2e/shell/expected/menu.json)
 * record, on the old app, (1) the ordered visible labels / inputs / selects / buttons / table headers
 * of the page content and (2) the Enter focus sequence (up to 12 presses, nothing filled, never on a
 * button, mutating API calls aborted). Assert the new app gives the same.
 *
 *   old: CUFMS_BASE_URL=http://localhost:4491 ENTER_ORDER_RECORD=1 npx playwright test -c e2e/playwright.config.ts e2e/special-function
 *   new: CUFMS_BASE_URL=http://localhost:4490 npx playwright test -c e2e/playwright.config.ts e2e/special-function
 * Optional SF_ONLY=route1,route2 to limit routes.
 */
const menu: Record<string, string[]> = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'shell', 'expected', 'menu.json'), 'utf8')
);
const lines = menu['Accounts Service'];
const from = lines.findIndex((l) => l.startsWith('1 | Special Function'));
const to = lines.findIndex((l) => l.startsWith('1 | CS Reports'));
const routes = lines
  .slice(from, to)
  .map((l) => l.split(' | ')[2])
  .filter((r) => r && r.startsWith('/'))
  .filter((r) => !process.env.SF_ONLY || process.env.SF_ONLY.split(',').some((x) => r.endsWith('/' + x)));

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
      if (t) labels.push(`label: ${t}`); // empty labels carry no text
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
  // each kind is compared in its own DOM order (cards/tables may move relative to fields in the new layout)
  return [...labels, '--', ...controls, '--', ...buttons, '--', ...ths];
};

test('Special Function pages keep the same fields and Enter order', async ({ page }) => {
  test.setTimeout(30 * 60_000);
  const result: Record<string, { fields: string[]; enter: string[] }> = {};
  const fails: string[] = [];
  let dialogs: string[] = [];
  page.on('dialog', async (d) => {
    dialogs.push(`${d.type()}: ${d.message()}`);
    await d.accept().catch(() => undefined);
  });
  // never let a mutating call reach the API
  await page.route(/\/(Post|Save|Update|Delete|Insert|Process|Calculate|Transfer|Reverse|Execute|Add|Remove|Release|Refund)[A-Za-z]*/i, (r) => {
    const u = new URL(r.request().url());
    if (/\/Get[A-Za-z]*$/i.test(u.pathname) || r.request().resourceType() !== 'xhr' && r.request().resourceType() !== 'fetch') return r.continue();
    return r.abort();
  });
  try {
    await login(page, 'Accounts Service');
    for (const route of routes) {
      const key = route.replace('/accounting/', '');
      dialogs = [];
      try {
        await openRoute(page, route);
        await page.waitForTimeout(3000);
        await page.waitForLoadState('networkidle').catch(() => undefined);
        const fields = await page.evaluate(snapshotFn);
        // first visible, enabled input/select in the content
        const startSel = await page.evaluate(() => {
          const skip = '.cu-sidebar, #navigation, header, nav, ngx-spinner, .toast-container';
          const els = Array.from(document.querySelectorAll('input, select, textarea')).filter((el) => {
            const i = el as HTMLInputElement;
            const r = i.getBoundingClientRect();
            return !el.closest(skip) && r.width > 0 && r.height > 0 && !i.disabled && !i.readOnly && i.type !== 'hidden';
          });
          if (!els.length) return null;
          els[0].setAttribute('data-sf-start', '1');
          return '[data-sf-start="1"]';
        });
        const enter: string[] = [];
        if (startSel) {
          await page.locator(startSel).focus();
          enter.push('start: ' + focusKey(await focusedElement(page)));
          for (let i = 0; i < 12; i++) {
            const tag = await page.evaluate(() => document.activeElement?.tagName ?? '');
            if (tag === 'BUTTON' || tag === 'BODY' || tag === 'A') break;
            dialogs = [];
            await page.keyboard.press('Enter');
            await page.waitForTimeout(400);
            await page.waitForLoadState('networkidle').catch(() => undefined);
            const f = focusKey(await focusedElement(page));
            enter.push(f + dialogs.map((d) => ` [dialog ${d}]`).join(''));
          }
        } else enter.push('(no focusable input)');
        result[key] = { fields, enter };
      } catch (e) {
        result[key] = { fields: [`ERROR ${(e as Error).message.split('\n')[0]}`], enter: [] };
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
    console.log(`Recorded ${Object.keys(result).length} routes`);
    return;
  }
  const rows: string[] = [];
  for (const [k, v] of Object.entries(result)) {
    const file = path.join(dir, `${k}.json`);
    const exp = JSON.parse(fs.readFileSync(file, 'utf8'));
    const fOk = JSON.stringify(exp.fields) === JSON.stringify(v.fields);
    const eOk = JSON.stringify(exp.enter) === JSON.stringify(v.enter);
    rows.push(`${k}: fields ${fOk ? 'ok' : 'FAIL'} / enter ${eOk ? 'ok' : 'FAIL'}`);
    if (!fOk || !eOk) fails.push(k);
  }
  console.log(rows.join('\n'));
  expect(fails, 'routes that differ').toEqual([]);
});
