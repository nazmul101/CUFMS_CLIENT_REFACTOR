import { defineConfig } from '@playwright/test';

/**
 * Playwright config for the REFACTOR browser checks (Enter-order helper, e2e/enter-order).
 *
 *   Record on the deployed (old) app:
 *     CUFMS_BASE_URL=http://localhost:4420 ENTER_ORDER_RECORD=1 npm run e2e:enter-order
 *   Assert on the new app:
 *     CUFMS_BASE_URL=http://localhost:4410 npm run e2e:enter-order
 *
 * Login values come from CUFMS_E2E_USER / CUFMS_E2E_PASSWORD (never commit them).
 * Uses the installed Google Chrome (channel 'chrome'); set PW_CHANNEL='' to use a
 * Playwright-downloaded Chromium instead.
 * Spec files are named *.pw.ts so the Karma unit-test build never picks them up.
 */
const channel = process.env.PW_CHANNEL ?? 'chrome';

export default defineConfig({
  testDir: '.',
  testMatch: '**/*.pw.ts',
  timeout: 180_000,
  workers: 1,
  fullyParallel: false,
  reporter: [['list']],
  outputDir: './test-results',
  use: {
    ...(channel ? { channel } : {}),
    headless: process.env.PW_HEADED !== '1',
    viewport: { width: 1440, height: 900 },
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
});
