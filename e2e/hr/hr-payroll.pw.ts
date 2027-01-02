import { expect, Page, test } from '@playwright/test';
import { execFileSync } from 'child_process';
import * as path from 'path';
import { login, logoff } from '../enter-order/enter-order';

/**
 * Human Resource > Monthly salary: the sheet of the approved design for 12 invented employees, worked out by hand, from
 * the first calculation to the approval. The one test user plays HR Officer and Manager by changing the role.
 *
 * It WRITES and it deletes every employee, salary sheet and the salary structure first: use a throw-away database only.
 * Same environment variables as hr-shell.pw.ts. It leaves the 12 employees and an approved sheet.
 */
const PG = process.env.CUFMS_E2E_PG ?? '';
const USER = Number(process.env.CUFMS_E2E_USER ?? 0);

const sql = (text: string): string =>
  execFileSync(process.env.CUFMS_E2E_PSQL ?? 'psql', ['-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-d', PG, '-c', text], {
    encoding: 'utf8',
  }).trim();

async function shot(page: Page, name: string): Promise<void> {
  if (!process.env.HR_SHOTS) return;
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(process.env.HR_SHOTS, `${name}.png`), fullPage: true });
}

const role = (no: number | null) =>
  sql(`delete from hrcufms.hr_user_role where ids_no = ${USER};` + (no ? `insert into hrcufms.hr_user_role (ids_no, role_no) values (${USER}, ${no});` : ''));

test.describe('Human Resource monthly salary', () => {
  test.skip(!PG || !USER, 'CUFMS_E2E_PG and CUFMS_E2E_USER are needed (throw-away database)');
  test.use({ baseURL: process.env.CUFMS_BASE_URL });

  test.beforeEach(() => {
    sql(`call hkcufms.sp_set_module_enabled(4, true);
         delete from hrcufms.hr_salary_sheet; delete from hrcufms.hr_employee_salary; delete from hrcufms.hr_employee_item; delete from hrcufms.hr_pay_scale; delete from hrcufms.hr_salary_item;
         insert into hrcufms.hr_salary_item (item_no, kind, name, calc, rate) values (1, 'A', 'House rent', 'P', 50), (2, 'A', 'Medical', 'P', 10), (3, 'A', 'Conveyance', 'F', 1500);
         delete from hrcufms.hr_setting; insert into hrcufms.hr_setting (id) values (1);
         delete from imagecufms.hr_employee_photo; delete from hrcufms.hr_employee_event; delete from hrcufms.hr_employee_education;
         delete from hrcufms.hr_employee_nominee; delete from hrcufms.hr_employee;
         delete from hkcufms.sysmodulectrl where idsno = ${USER} and moduleno = 4;
         insert into hkcufms.sysmodulectrl (idsno, moduleno, modulename) values (${USER}, 4, 'Human Resource');
         delete from hrcufms.erpmenu where userid = ${USER};
         insert into hrcufms.erpmenu (userid, moduleno, menuno, menuname, menuparentno) select ${USER}, 4, menu_no, menu_name, parent_no from hrcufms.hr_menu;
         insert into hrcufms.designation (desigcode, desigdescription) select n, d from unnest(array['Manager','Accountant','Loan Officer','Senior Cashier',
           'Cashier','Field Officer','Computer Operator','Security Guard','Office Assistant']) with ordinality x(d, n) where not exists (select 1 from hrcufms.designation);
         insert into hrcufms.hr_employee (emp_code, branch_no, name, department_code, designation_code, service_type, join_date, pay_by, bank_name, bank_account, created_by, updated_by)
           select 1000 + n, 101, v, (select min(departmentcode) from hkcufms.department), 3, case n when 11 then 3 when 12 then 2 else 1 end, '2016-01-15',
             case when n > 10 then 1 else 2 end, case when n <= 10 then 'Sonali Bank PLC' end, case when n <= 10 then '01000' || n end, 1, 1
           from unnest(array['Abdul Karim Sarker','Shirin Akter','Rafiqul Islam','Nasrin Sultana','Mahbub Alam','Tania Rahman','Jahangir Hossain','Sumi Begum',
             'Kamrul Hasan','Farzana Yasmin','Anwar Ali','Rokeya Khatun']) with ordinality x(v, n);
         insert into hrcufms.hr_employee_salary (emp_code, from_date, basic, updated_by)
           select 1000 + n, '2016-01-15', b, 1 from unnest(array[42000,32000,28000,27000,22000,20000,21000,19000,18000,18000,12000,11000]) with ordinality x(b, n);
         update btcufms.sysids set idsloginflag = 0 where idsno = ${USER};`);
    role(1);
  });
  test.afterEach(async ({ page }) => logoff(page));

  test('calculate, absent days, send, send back, approve, locked', async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('dialog', (d) => d.accept());
    const net = page.locator('#pNet');
    const row = (name: string) => page.locator('#pSheet tbody tr', { hasText: name });
    const act = async (button: string, success = true) => {
      const a = page.waitForResponse((r) => r.request().method() === 'POST' && /HumanResource\/Payroll\//i.test(r.url()));
      await page.locator(button).click();
      expect(((await (await a).json()) as { Success: boolean }).Success).toBe(success);
    };
    // the month before the process month: everybody worked in it from the first to the last day
    const month = sql("select to_char(processdate - interval '1 month', 'YYYY-MM') from cscufms.csparameter limit 1");

    await login(page);

    await test.step('no sheet yet, reached from the menu', async () => {
      await page.goto('/hr/menu/payroll');
      await page.getByRole('link', { name: /Monthly Salary/ }).last().click();
      await expect(page).toHaveURL(/\/hr\/monthly-salary/);
      await expect(page.getByText(/No salary sheet for/)).toBeVisible();
      await page.locator('#pMonth').selectOption({ index: 1 });
      await expect(page.locator('#pStart')).toBeVisible();
      await shot(page, 'p1-empty');
      await act('#pStart');
      await expect(page.locator('#pSheet tbody tr')).toHaveCount(12);
      expect(sql('select month from hrcufms.hr_salary_sheet')).toBe(`${month}-01`);
      await expect(net).toHaveText('4,25,300'); // 4,19,770 + the 5,530 of the absent days
    });

    await test.step('absent days: the sheet of the design', async () => {
      for (const [name, days] of [['Rafiqul Islam', '1'], ['Jahangir Hossain', '2'], ['Kamrul Hasan', '1'], ['Rokeya Khatun', '1']]) {
        await page.getByLabel(`${name}: absent days`).fill(days);
      }
      await expect(page.locator('#pSend')).toBeDisabled();
      await act('#pCalculate');
      await expect(net).toHaveText('4,19,770'); // the design has 4,10,770 after 9,000 of staff loans, which are not here yet
      await expect(page.locator('#pSheet tfoot')).toContainText('4,50,000');
      await expect(row('Jahangir Hossain')).toContainText('2,340');
      await expect(row('Jahangir Hossain')).toContainText('30,660');
      await expect(row('Anwar Ali')).toContainText('20,700');
      await expect(page.locator('#pPaid')).toContainText('3,80,607');
      await expect(page.locator('#pPaid')).toContainText('39,163');
      await expect(page.locator('#pChecks')).toContainText('4 employees with absent days, 5,530 Taka deducted');
      await shot(page, 'p2-sheet');
    });

    await test.step('a salary changed after the calculation holds the sheet back', async () => {
      sql('update hrcufms.hr_employee_salary set basic = 43000 where emp_code = 1001');
      await page.reload();
      await expect(page.locator('#pChecks')).toContainText('after the calculation');
      await expect(page.locator('#pSend')).toBeDisabled();
      await shot(page, 'p3-stop');
      sql('update hrcufms.hr_employee_salary set basic = 42000 where emp_code = 1001');
      await page.reload();
      await act('#pSend');
      await expect(page.locator('#pCalculate, #pSend, #pSheet input')).toHaveCount(0);
    });

    await test.step('Manager sends it back with a reason; the HR Officer sends it again', async () => {
      role(3);
      await page.reload();
      await page.locator('#pBack').click();
      await page.locator('#pReason').fill('Check the absent days of Kamrul Hasan');
      await shot(page, 'p4-send-back');
      await act('#pBackOk');
      role(1);
      await page.reload();
      await expect(page.getByText('Check the absent days of Kamrul Hasan')).toBeVisible();
      await expect(page.getByLabel('Jahangir Hossain: absent days')).toHaveValue('2');
      await act('#pSend');
    });

    await test.step('nobody approves their own sheet; another user does, and it is locked', async () => {
      role(3);
      await page.reload();
      await act('#pApprove', false);
      await expect(page.getByText('You sent this sheet yourself. Somebody else must approve it.')).toBeVisible();
      sql('update hrcufms.hr_salary_sheet set sent_by = sent_by + 1');
      await page.reload();
      await act('#pApprove');
      await expect(page.locator('#pMonth option:checked')).toContainText('approved');
      await expect(page.locator('#pApprove')).toHaveCount(0);
      sql('update hrcufms.hr_employee_salary set basic = 99000 where emp_code = 1001');
      role(1);
      await page.reload();
      await page.locator('#pMonth').selectOption({ index: 1 });
      await expect(net).toHaveText('4,19,770');
      await expect(page.locator('#pCalculate, #pSend, #pRemove, #pSheet input')).toHaveCount(0);
      await shot(page, 'p5-approved');
      sql('update hrcufms.hr_employee_salary set basic = 42000 where emp_code = 1001');
    });

    await test.step('HR home shows it; without a role nothing is shown', async () => {
      await page.goto('/hr/hr-home');
      await expect(page.locator('#hrSheetTile')).toContainText('4,19,770');
      await expect(page.locator('#hrSheetTile')).toContainText('Approved');
      await shot(page, 'p6-home');
      role(null);
      await page.reload();
      await expect(page.getByText('Your role: Other staff')).toBeVisible();
      await expect(page.locator('#hrSheetTile')).toHaveCount(0);
      await page.goto('/hr/monthly-salary');
      await expect(page.getByText('Monthly salary cannot be opened')).toBeVisible();
      await expect(page.locator('#pSheet')).toHaveCount(0);
    });

    await test.step('small laptop: the page itself does not scroll sideways', async () => {
      role(2);
      await page.setViewportSize({ width: 1024, height: 768 });
      await page.goto('/hr/monthly-salary');
      await page.locator('#pMonth').selectOption({ index: 1 });
      await expect(net).toBeVisible();
      await shot(page, 'p7-small');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      await page.setViewportSize({ width: 1440, height: 900 });
    });

    expect(problems).toEqual([]);
  });
});
