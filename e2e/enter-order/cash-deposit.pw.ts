import { test } from '@playwright/test';
import { EnterStep, login, logoff, recordEnterOrder, saveOrAssert } from './enter-order';

/**
 * Enter-order demo: CS Transaction › Collection Transactions › Cash Deposit.
 *
 * Flow of the deployed app on the REFACTOR sim DB (cufms_refactor; the A/C Type and Old A/c No.
 * fields are hidden there because ShowOldAccNo is off): Member No. → Voucher No. → GL Code → Amount
 * → next GL Code (empty ends the list) → Amount Received.
 *
 * Pressing Enter in Amount Received moves focus to Update and the same key press clicks it, so the
 * deposit is POSTED. That last step only runs with ENTER_ORDER_POST=1 (separate expected file
 * cash-deposit-post.json); never use it outside a throw-away database.
 *
 * Test data: member 7, savings GL code 20211001, amount 100, a random unused voucher number
 * (override with CD_VOUCHER) so a rerun never hits "Voucher Already Exist".
 */
test('Cash Deposit keeps the Enter-key focus order', async ({ page }) => {
  const post = process.env.ENTER_ORDER_POST === '1';
  const voucher = process.env.CD_VOUCHER ?? String(9000000 + Math.floor(Math.random() * 999999));
  const steps: EnterStep[] = [
    { fill: '7', note: 'Member No.' },
    { fill: voucher, note: 'Voucher No.' },
    { fill: '20211001', note: 'GL Code (savings)' },
    { fill: '100', note: 'Amount' },
    { fill: '', note: 'empty GL Code on the next row ends the list' },
  ];
  if (post) steps.push({ fill: '100', note: 'Amount Received, then Enter = Update (posts)' });

  try {
    await login(page, 'Accounts Service');
    const rec = await recordEnterOrder(page, { route: '/accounting/cash-deposit', start: '#MemberNo', steps });
    saveOrAssert(post ? 'cash-deposit-post' : 'cash-deposit', rec);
  } finally {
    await logoff(page);
  }
});
