import { test } from '@playwright/test';
import { EnterStep, login, logoff, recordEnterOrder, saveOrAssert } from './enter-order';

/**
 * Enter-order check: Maintenance › Member Maintenance › Open Member Information (REFACTOR Phase 3).
 *
 * Expected file recorded on CLIENT_REFACTOR main 10ce5bbd (Phase 1 did not change this page) against the REFACTOR
 * sim DB copy, then asserted on the restyled page (ui/member-creation).
 *
 * Flow: Member Type code → Member Name → Father → Mother → Spouse → Date of Birth → Gender code → Religion code
 * → Marital Status code → Place of Birth (list, chosen = focus moves on) → Introduce Mem. No. 1 → 2 → National Id
 * → Present Address Line → Village code → Mobile → Email. The sim DB has no village rows, so the Village code stays empty.
 *
 * Enter in Email moves focus to Submit and the same key press clicks it, so the member is CREATED ("Generated New
 * Member No n" alert, then the auto account page). That last step only runs with ENTER_ORDER_POST=1 (separate expected
 * file open-member-information-post.json); never use it outside a throw-away database. The alert contains the next
 * member number, so reset the database between the old and the new run (delete the created member and set
 * cscufms.recctrl.ctrlreclastno for ctrlrectype 1 back).
 */
test('Open Member Information keeps the Enter-key focus order', async ({ page }) => {
  const steps: EnterStep[] = [
    { fill: '1', note: 'Member Type code' },
    { fill: 'ENTER ORDER TEST', note: 'Member Name' },
    { fill: 'FATHER TEST', note: "Father's Name" },
    { fill: 'MOTHER TEST', note: "Mother's Name" },
    { fill: '', note: "Spouse's Name (optional)" },
    { fill: '01/01/1990', note: 'Date of Birth' },
    { fill: '1', note: 'Gender code' },
    { fill: '1', note: 'Religion code' },
    { fill: '1', note: 'Marital Status code' },
    { fill: '1', note: 'Place of Birth (list): change moves focus to Introduce 1, the Enter then to Introduce 2' },
    { fill: '', note: 'Introduce Mem. No. - 2' },
    { fill: '19901234567', note: 'National Id No' },
    { fill: 'ROAD 1', note: 'Present Address Line' },
    { fill: '', note: 'Village code (no villages in the sim DB)' },
    { fill: '01700000000', note: 'Mobile No' },
  ];
  const post = process.env.ENTER_ORDER_POST === '1';
  if (post) steps.push({ fill: '', note: 'Email, then Enter = Submit (creates the member)' });
  try {
    await login(page, 'Accounts Service');
    const rec = await recordEnterOrder(page, { route: '/accounting/open-member-information', start: '#MemTypeCode', steps });
    saveOrAssert(post ? 'open-member-information-post' : 'open-member-information', rec);
  } finally {
    await logoff(page);
  }
});
