/**
 * Enter-order test helper (REFACTOR Phase 1.4).
 *
 * Records the Enter-key focus sequence of a screen so a redesigned page can be checked
 * against the deployed app: record on the old app, assert on the new app.
 *
 *   1. log in through the sign-in page (?ab=<terminal>) and open a module from the home page,
 *   2. open a route inside the SPA (no reload),
 *   3. focus a start element, then for each step: type the given value into the focused
 *      element (if any), press Enter, wait until requests / spinner / focus timers are done,
 *      and record the focused element (formcontrolname / id / name) plus any alert() or
 *      toast that appeared during the step.
 *
 * Settings (environment variables, nothing secret is stored in the repo):
 *   CUFMS_BASE_URL       app under test, e.g. http://localhost:4420 (old) or http://localhost:4410 (new)
 *   CUFMS_API_URL        API base used for the final log-off, default http://localhost:5600/
 *   CUFMS_E2E_USER       login id
 *   CUFMS_E2E_PASSWORD   password
 *   CUFMS_E2E_TERMINAL   value of ?ab= on the sign-in URL, default 1
 *
 * See cash-deposit.pw.ts for a complete example and e2e/playwright.config.ts for running.
 */
import { expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

export interface EnterStep {
  /** Value typed into the focused element before Enter (selects its text first). Omit to just press Enter. */
  fill?: string;
  /** Key to press, default 'Enter'. */
  key?: string;
  /** Optional note kept in the recording (what the step is meant to do). */
  note?: string;
}

export interface FocusedElement {
  tag: string;
  formcontrolname: string | null;
  id: string | null;
  name: string | null;
  type: string | null;
  text: string | null;
}

export interface RecordedStep {
  step: number;
  input: EnterStep;
  /** Element that had focus after the step. */
  focus: FocusedElement;
  /** Short key used for comparison: formcontrolname, else id, else name, else tag:text. */
  focusKey: string;
  dialogs: string[];
  toasts: string[];
}

export interface EnterOrderRecording {
  route: string;
  start: string;
  module?: string;
  recordedFrom: string;
  recordedAt: string;
  startFocus: FocusedElement;
  steps: RecordedStep[];
}

export interface EnterOrderScenario {
  /** Route inside the app, e.g. /accounting/cash-deposit. */
  route: string;
  /** Module name on the home page to open first (exact text), e.g. 'Accounting'. */
  module?: string;
  /** CSS selector of the element to focus first, e.g. '#AccountTypeCode'. */
  start: string;
  steps: EnterStep[];
  /** Extra wait after each step for focus moved by setTimeout (ms), default 350. */
  settleMs?: number;
}

export function env(name: string, fallback?: string): string {
  const v = process.env[name];
  if (v !== undefined && v !== '') return v;
  if (fallback !== undefined) return fallback;
  throw new Error(`Environment variable ${name} is required for the Enter-order helper.`);
}

/** Tracks open XHR/fetch requests so a step can wait until the app is idle. */
class NetworkWatcher {
  private open = 0;
  private lastChange = Date.now();

  constructor(page: Page) {
    const isApp = (url: string) => !/\.(js|css|map|woff2?|png|svg|ico)(\?|$)/.test(url);
    page.on('request', (r) => {
      if (isApp(r.url()) && ['xhr', 'fetch'].includes(r.resourceType())) {
        this.open++;
        this.lastChange = Date.now();
      }
    });
    const done = (r: { url(): string; resourceType(): string }) => {
      if (isApp(r.url()) && ['xhr', 'fetch'].includes(r.resourceType())) {
        this.open = Math.max(0, this.open - 1);
        this.lastChange = Date.now();
      }
    };
    page.on('requestfinished', done);
    page.on('requestfailed', done);
  }

  async idle(page: Page, quietMs: number, timeoutMs = 20000): Promise<void> {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      const spinnerVisible = await page
        .locator('ngx-spinner .ngx-spinner-overlay')
        .isVisible()
        .catch(() => false);
      if (this.open === 0 && !spinnerVisible && Date.now() - this.lastChange >= quietMs) return;
      await page.waitForTimeout(50);
    }
  }
}

export async function focusedElement(page: Page): Promise<FocusedElement> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) {
      return { tag: 'body', formcontrolname: null, id: null, name: null, type: null, text: null };
    }
    const text = (el.textContent || '').trim().replace(/\s+/g, ' ').substring(0, 40) || null;
    return {
      tag: el.tagName.toLowerCase(),
      formcontrolname: el.getAttribute('formcontrolname'),
      id: el.id || null,
      name: el.getAttribute('name'),
      type: el.getAttribute('type'),
      text: el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.tagName === 'TEXTAREA' ? null : text,
    };
  });
}

export function focusKey(f: FocusedElement): string {
  const base = f.formcontrolname || f.id || f.name || `${f.tag}:${f.text ?? ''}`;
  // Rows of a FormArray share a formcontrolname; the id tells them apart (GLAccNo0, GLAccNo1 ...).
  if (f.formcontrolname && f.id && f.id !== f.formcontrolname) return `${base}#${f.id}`;
  return base;
}

/** Logs in through the sign-in page and, if given, opens a module from the home page. */
export async function login(page: Page, module?: string): Promise<void> {
  const base = env('CUFMS_BASE_URL');
  const terminal = env('CUFMS_E2E_TERMINAL', '1');
  await page.goto(`${base.replace(/\/$/, '')}/sign-in?ab=${encodeURIComponent(terminal)}`);
  await page.locator('#username').fill(env('CUFMS_E2E_USER'));
  await page.locator('#password').fill(env('CUFMS_E2E_PASSWORD'));
  const loginResponse = page
    .waitForResponse((r) => /\/Account\/login$/i.test(new URL(r.url()).pathname), { timeout: 15000 })
    .then((r) => r.json())
    .catch(() => null);
  await page.locator('#submit').click();
  try {
    await page.waitForURL((u) => !u.pathname.includes('sign-in'), { timeout: 15000 });
  } catch {
    const body = await loginResponse;
    const msg = body && body.Message ? body.Message : 'still on the sign-in page';
    // "This user already logged in!" = the user's login flag is set (another session, or a run that
    // did not log off). On a throw-away DB: update btcufms.sysids set idsloginflag=0 where idsno=<user>.
    throw new Error(`Login failed: ${msg}`);
  }
  if (module) {
    await page.getByText(module, { exact: true }).first().click();
    await page.waitForURL((u) => u.pathname !== '/' && !u.pathname.includes('sign-in'), { timeout: 20000 });
  }
}

/** Ends the session on the API side (so the user's login flag is cleared). */
export async function logoff(page: Page): Promise<void> {
  const api = env('CUFMS_API_URL', 'http://localhost:5600/');
  const token = await page.evaluate(() => localStorage.getItem('token')).catch(() => null);
  if (!token) return;
  await page.request
    .get(`${api.replace(/\/?$/, '/')}Account/LogOff`, { headers: { Authorization: `Bearer ${token}` } })
    .catch(() => undefined);
}

/** Opens a route inside the running SPA (Angular router handles popstate), without a reload. */
export async function openRoute(page: Page, route: string): Promise<void> {
  await page.evaluate((r) => {
    history.pushState({}, '', r);
    window.dispatchEvent(new PopStateEvent('popstate', { state: {} }));
  }, route);
  await page.waitForURL((u) => u.pathname === route, { timeout: 15000 });
}

/** Runs a scenario and returns the recorded focus sequence. */
export async function recordEnterOrder(page: Page, scenario: EnterOrderScenario): Promise<EnterOrderRecording> {
  const net = new NetworkWatcher(page);
  const settle = scenario.settleMs ?? 350;
  let dialogs: string[] = [];
  const onDialog = async (d: import('@playwright/test').Dialog) => {
    dialogs.push(`${d.type()}: ${d.message()}`);
    await d.accept().catch(() => undefined);
  };
  page.on('dialog', onDialog);

  await openRoute(page, scenario.route);
  const start = page.locator(scenario.start);
  await start.waitFor({ state: 'visible', timeout: 20000 });
  await net.idle(page, 500);
  await start.focus();
  const startFocus = await focusedElement(page);

  const steps: RecordedStep[] = [];
  for (let i = 0; i < scenario.steps.length; i++) {
    const s = scenario.steps[i];
    dialogs = [];
    const toastsBefore = new Set((await page.locator('.toast-message').allTextContents()).map((t) => t.trim()));
    if (s.fill !== undefined) {
      const tag = await page.evaluate(() => document.activeElement?.tagName ?? '');
      if (tag === 'SELECT') {
        await page.evaluate((v) => {
          const sel = document.activeElement as HTMLSelectElement;
          sel.value = v;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }, s.fill);
      } else {
        await page.keyboard.press('Control+A');
        await page.keyboard.press('Delete');
        if (s.fill.length) await page.keyboard.type(s.fill, { delay: 20 });
      }
    }
    await page.keyboard.press(s.key ?? 'Enter');
    await page.waitForTimeout(settle);
    await net.idle(page, settle);
    await page.waitForTimeout(settle);
    const focus = await focusedElement(page);
    const toasts = (await page.locator('.toast-message').allTextContents())
      .map((t) => t.trim())
      .filter((t) => t && !toastsBefore.has(t));
    steps.push({ step: i + 1, input: s, focus, focusKey: focusKey(focus), dialogs: [...dialogs], toasts });
  }
  page.off('dialog', onDialog);

  return {
    route: scenario.route,
    start: scenario.start,
    module: scenario.module,
    recordedFrom: env('CUFMS_BASE_URL'),
    recordedAt: new Date().toISOString(),
    startFocus,
    steps,
  };
}

/** Compact form used in assertions and reports: one line per step. */
export function sequence(rec: EnterOrderRecording): string[] {
  return rec.steps.map((s) => {
    const extras = [...s.dialogs.map((d) => `[dialog ${d}]`), ...s.toasts.map((t) => `[toast ${t}]`)];
    return [s.focusKey, ...extras].join(' ');
  });
}

export function expectedPath(name: string): string {
  return path.join(__dirname, 'expected', `${name}.json`);
}

/**
 * Record mode (ENTER_ORDER_RECORD=1): save the recording as the expected file.
 * Otherwise: load the expected file and assert the same focus / dialog / toast sequence.
 */
export function saveOrAssert(name: string, rec: EnterOrderRecording): void {
  const file = expectedPath(name);
  const actualFile = path.join(__dirname, 'results', `${name}.actual.json`);
  fs.mkdirSync(path.dirname(actualFile), { recursive: true });
  fs.writeFileSync(actualFile, JSON.stringify(rec, null, 2) + '\n');
  if (process.env.ENTER_ORDER_RECORD === '1') {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(rec, null, 2) + '\n');
    console.log(`Recorded ${name}: ${rec.steps.length} steps from ${rec.recordedFrom}\n  ${sequence(rec).join('\n  ')}`);
    return;
  }
  if (!fs.existsSync(file)) {
    throw new Error(`No expected recording ${file}. Record it on the old app first (ENTER_ORDER_RECORD=1).`);
  }
  const expected: EnterOrderRecording = JSON.parse(fs.readFileSync(file, 'utf8'));
  console.log(
    `Enter order ${name} on ${rec.recordedFrom} (expected from ${expected.recordedFrom}):\n  ${sequence(rec).join('\n  ')}`
  );
  expect(focusKey(rec.startFocus), 'start element').toBe(focusKey(expected.startFocus));
  expect(sequence(rec), `Enter-order sequence of ${name}`).toEqual(sequence(expected));
}
