import { test } from '@playwright/test';
import { EnterStep, login, logoff, recordEnterOrder, saveOrAssert } from './enter-order';

/**
 * Enter-order check: Maintenance › Member Maintenance › Edit Member Informations (REFACTOR ui/member-layout).
 *
 * Expected file recorded on CLIENT_REFACTOR 6747449c (the deployed look, before any restyle of this page) against
 * the REFACTOR sim DB copy, then asserted on the restyled page (same UI as Open Member Information).
 *
 * Flow: Member No. (Enter loads the member and moves to Member Name) → Father → Mother → Spouse → Admission Date
 * → Date of Birth → Gender code → Religion code → Marital Status code → Place of Birth (list, chosen = focus moves to
 * Introduce 1) → Introduce 2 → National Id → Present Address Line → Village code → Mobile → Email. Enter in Email has
 * no handler: the browser's implicit submit clicks the form's default button (View Relation), nothing is saved.
 *
 * Read-only for the data: the loaded values are kept (no typing), Update is never pressed. Test member: 5
 * (override with EM_MEMBER).
 */
test('Edit Member Informations keeps the Enter-key focus order', async ({ page }) => {
  const member = process.env.EM_MEMBER ?? '5';
  const steps: EnterStep[] = [
    { fill: member, note: 'Member No. (loads the member)' },
    { note: 'Member Name - English' },
    { note: "Father's Name" },
    { note: "Mother's Name" },
    { note: "Spouse's Name" },
    { note: 'Admission Date' },
    { note: 'Date of Birth' },
    { note: 'Gender code' },
    { note: 'Religion code' },
    { note: 'Marital Status code' },
    { fill: '1', note: 'Place of Birth (list): change moves focus to Introduce 1, the Enter then to Introduce 2' },
    { note: 'Introduce Mem. No. - 2' },
    { note: 'National Id No' },
    { note: 'Present Address Line' },
    { note: 'Village code' },
    { note: 'Mobile No' },
    { note: 'Email (no handler: implicit submit = View Relation)' },
  ];
  try {
    await login(page, 'Accounts Service');
    const rec = await recordEnterOrder(page, {
      route: '/accounting/edit-member-informations',
      start: 'input[formcontrolname="MemberNo"]',
      steps,
    });
    saveOrAssert('edit-member-information', rec);
  } finally {
    await logoff(page);
  }
});
