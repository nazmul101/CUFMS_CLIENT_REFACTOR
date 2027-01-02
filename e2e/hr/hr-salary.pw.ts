import { expect, Page, test } from '@playwright/test';
import { execFileSync } from 'child_process';
import * as path from 'path';
import { login, logoff } from '../enter-order/enter-order';

/**
 * Human Resource > Salary structure, and the Salary tab of an employee. The amounts are worked out by hand in the test.
 * Every name here is invented.
 *
 * It WRITES and it deletes every employee and the salary structure first: use a throw-away database only. Same
 * environment variables as hr-shell.pw.ts. It leaves three employees and the structure it saved.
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

test.describe('Human Resource salary', () => {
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
         insert into hrcufms.hr_employee (emp_code, branch_no, name, department_code, designation_code, service_type, join_date, created_by, updated_by)
           select c, 101, n, (select min(departmentcode) from hkcufms.department), 3, t, '2016-01-15', 1, 1
           from (values (1003, 'Rafiqul Islam', 1), (1005, 'Mahbub Alam', 1), (1011, 'Anwar Ali', 3)) v(c, n, t);
         update btcufms.sysids set idsloginflag = 0 where idsno = ${USER};`);
    role(1);
  });
  test.afterEach(async ({ page }) => logoff(page));

  test('structure, pay scale, salary of an employee, and who may see it', async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('dialog', (d) => d.accept());
    const gross = page.locator('[data-sum=gross]');
    const net = page.locator('[data-sum=net]');
    const answer = async (url: RegExp, click: () => Promise<void>) => {
      const a = page.waitForResponse((r) => r.request().method() === 'POST' && url.test(r.url()));
      await click();
      return (await (await a).json()) as { Success: boolean; Message: string };
    };
    const saveSalary = () => answer(/\/Salary\?checkOnly=false/i, () => page.locator('#hrSaveSalary').click());

    await login(page);

    await test.step('standard structure, reached from the menu; the trial is the hand calculation', async () => {
      await page.goto('/hr/menu/payroll');
      await page.getByRole('link', { name: /Salary Structure/ }).last().click();
      await expect(page).toHaveURL(/\/hr\/salary-structure/);
      await expect(page.getByText('Standard values, not saved yet')).toBeVisible();
      // 28,000 + 14,000 + 2,800 + 1,500 = 46,300; provident fund 2,800
      await expect(gross).toHaveText('46,300');
      await expect(net).toHaveText('43,500');
      await page.locator('#tDays').fill('1'); // 46,300 / 30 = 1,543
      await expect(net).toHaveText('41,957');
      await page.locator('#tType').selectOption({ label: 'Contract' }); // no provident fund
      await expect(net).toHaveText('44,757');
      await shot(page, 's1-structure');
    });

    await test.step('unsaved values count in the trial; a deduction and a pay scale are saved', async () => {
      await page.getByLabel('House rent: rate').fill('40');
      await expect(gross).toHaveText('43,500');
      await page.getByLabel('House rent: rate').fill('50');
      await page.locator('#hrAddD').click();
      const d = page.locator('#hrItemsD tbody tr').last();
      await d.getByLabel('Name', { exact: true }).fill('Welfare fund');
      await page.locator('#hrSave').click();
      await expect(page.getByText('Fill in the amount or percent of every row first.')).toBeVisible();
      await d.locator('input[type=number]').fill('100');
      await d.locator('select').last().selectOption({ label: 'Only chosen employees' });
      await page.locator('#hrAddScale').click();
      const s = page.locator('#hrScales tbody tr').last();
      await s.locator('input').nth(0).fill('Grade 8');
      for (const [n, v] of ['20000', '1000', '5', '1500', '5'].entries()) await s.locator('input').nth(n + 1).fill(v);
      await expect(s).toContainText('32,500'); // 20,000 + 5 x 1,000 + 5 x 1,500
      expect(await answer(/SalaryStructure$/i, () => page.locator('#hrSave').click())).toMatchObject({ Success: true });
      await expect(page.getByText('Standard values, not saved yet')).toHaveCount(0);
      await page.reload();
      await expect(page.getByLabel('Welfare fund: rate')).toHaveValue('100');
      await expect(page.getByLabel('Grade 8: starting basic')).toHaveValue('20000');
      await expect(page.locator('#hrSave')).toBeDisabled();
      await shot(page, 's2-structure-saved');
    });

    await test.step('employee: basic from the pay scale, exceptions, live result', async () => {
      await page.goto('/hr/employees?code=1003');
      await page.getByRole('tab', { name: 'Salary' }).click();
      await expect(page.getByText('Not set', { exact: true })).toBeVisible();
      await expect(page.locator('#sFrom')).toHaveValue('15/01/2016');
      await expect(page.locator('#hrSaveSalary')).toBeDisabled();
      await page.locator('#sScale').selectOption({ label: 'Grade 8' });
      await page.locator('#sStep').selectOption({ label: 'After 6 years: 26,500' });
      await expect(page.locator('#sBasic')).toHaveValue('26500');
      // 26,500 + 13,250 + 2,650 + 1,500 = 43,900; provident fund 2,650
      await expect(gross).toHaveText('43,900');
      await expect(net).toHaveText('41,250');
      await page.getByLabel('House rent: this employee').selectOption('own');
      await page.getByLabel('House rent: own rate').fill('40'); // 10,600
      await page.getByLabel('Provident fund: this employee').selectOption('no');
      await page.getByLabel('Welfare fund: this employee').selectOption('own');
      await page.getByLabel('Welfare fund: own rate').fill('200');
      await expect(gross).toHaveText('41,250');
      await expect(net).toHaveText('41,050');
      await page.getByRole('tab', { name: 'Education' }).click();
      await page.getByRole('tab', { name: 'Salary' }).click();
      await expect(page.getByLabel('House rent: own rate')).toHaveValue('40');
      await shot(page, 's3-employee');
      expect(sql('select count(*) from hrcufms.hr_employee_salary')).toBe('0');
      expect(await saveSalary()).toMatchObject({ Success: true });
      await expect(page.locator('#hrBasics li')).toHaveCount(1);
      await expect(page.locator('#hrSaveSalary')).toBeDisabled();
      expect(sql('select string_agg(item_no || $$=$$ || coalesce(rate::text, $$-$$), $$,$$ order by item_no) from hrcufms.hr_employee_item')).toBe('0=-,1=40.00,4=200.00');
    });

    await test.step('a raise by hand from a later date; then it is removed', async () => {
      await page.locator('#sScale').selectOption({ label: 'No pay scale' });
      await page.locator('#sBasic').fill('30000');
      await page.locator('#sFrom').fill('01/07/2025');
      await page.locator('#sFrom').press('Tab');
      expect(await saveSalary()).toMatchObject({ Success: true });
      await expect(page.locator('#hrBasics li')).toHaveCount(2);
      await expect(page.locator('#hrBasics li', { hasText: '01/07/2025' })).toContainText('30,000');
      expect(sql('select string_agg(from_date || $$=$$ || basic, $$,$$ order by from_date) from hrcufms.hr_employee_salary')).toBe('2016-01-15=26500.00,2025-07-01=30000.00');
      await shot(page, 's4-raise');
      await page.getByRole('button', { name: 'Remove the basic salary from 01/07/2025' }).click();
      await expect(page.locator('#hrBasics li')).toHaveCount(1);
      await expect(page.locator('#sBasic')).toHaveValue('26500');
    });

    await test.step('list and HR home', async () => {
      await page.goto('/hr/employees');
      await expect(page.locator('#hrList tbody tr', { hasText: 'Rafiqul Islam' })).toContainText('26,500');
      await expect(page.locator('#hrList tbody tr', { hasText: 'Mahbub Alam' })).toContainText('Not set');
      await shot(page, 's5-list');
      await page.goto('/hr/hr-home');
      await expect(page.getByText('1 of 3 have a basic salary')).toBeVisible();
      await expect(page.getByRole('link', { name: 'Open salary structure' })).toBeVisible();
      await shot(page, 's6-home');
    });

    await test.step('Accountant sees, but cannot change', async () => {
      role(2);
      await page.goto('/hr/employees?code=1003');
      await page.getByRole('tab', { name: 'Salary' }).click();
      await expect(net).toHaveText('41,050');
      await expect(page.locator('#hrSaveSalary, #sBasic')).toHaveCount(0);
      await page.goto('/hr/salary-structure');
      await expect(page.getByText('Only an HR Officer can change this.')).toBeVisible();
      await expect(page.getByLabel('House rent: rate')).toBeDisabled();
      await expect(page.locator('#hrSave, #hrAddA')).toHaveCount(0);
    });

    await test.step('no role: no salary anywhere', async () => {
      role(null);
      await page.goto('/hr/employees');
      await expect(page.locator('#hrList tbody tr')).toHaveCount(3);
      await expect(page.locator('#hrList')).not.toContainText('26,500');
      await expect(page.locator('#hrList th', { hasText: 'Basic' })).toHaveCount(0);
      await page.goto('/hr/employees?code=1003');
      await expect(page.locator('#eName')).toBeVisible();
      await expect(page.getByRole('tab', { name: 'Salary' })).toHaveCount(0);
    });

    await test.step('small laptop: the page itself does not scroll sideways', async () => {
      role(1);
      await page.setViewportSize({ width: 1024, height: 768 });
      for (const url of ['/hr/salary-structure', '/hr/employees?code=1003']) {
        await page.goto(url);
        if (url.includes('code')) await page.getByRole('tab', { name: 'Salary' }).click();
        await expect(net).toBeVisible();
        await shot(page, `s7-small-${url.includes('code') ? 'employee' : 'structure'}`);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      }
      await page.setViewportSize({ width: 1440, height: 900 });
    });

    expect(problems).toEqual([]);
  });
});
