import { expect, Page, test } from '@playwright/test';
import { execFileSync } from 'child_process';
import * as path from 'path';
import { login, logoff } from '../enter-order/enter-order';

/**
 * Human Resource > Employees: import the 12 sample employees from Excel, add one by hand, photo, education, nominee,
 * member link, job change in the history, left. Every name here is invented.
 *
 * It WRITES and it deletes every employee first: use a throw-away database only. Same environment variables as
 * hr-shell.pw.ts, and CUFMS_E2E_PYTHON (default python, with openpyxl) to fill the Excel form.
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

const FILL = `
import sys, openpyxl
b = openpyxl.load_workbook(sys.argv[1]); s = b["Employees"]
rows = [("1001","Abdul Karim Sarker","Administration","Manager","Permanent","12/03/2012","Male"),
 ("1002","Shirin Akter","Accounts","Accountant","Permanent","01/07/2014","Female"),
 ("1003","Rafiqul Islam","General","Loan Officer","Permanent","15/01/2016","Male"),
 ("1004","Nasrin Sultana","Accounts","Senior Cashier","Permanent","10/08/2015","Female"),
 ("1005","Mahbub Alam","Accounts","Cashier","Permanent","02/02/2019","Male"),
 ("1006","Tania Rahman","Accounts","Accountant","Permanent","01/09/2020","Female"),
 ("1007","Jahangir Hossain","General","Field Officer","Permanent","18/04/2018","Male"),
 ("1008","Sumi Begum","General","Field Officer","Permanent","05/11/2021","Female"),
 ("1009","Kamrul Hasan","General","Field Officer","Permanent","01/03/2023","Male"),
 ("1010","Farzana Yasmin","Administration","Computer Operator","Permanent","12/06/2022","Female"),
 ("1011","Anwar Ali","Security","Security Guard","Contract","01/01/2024","Male"),
 ("","Rokeya Khatun","Administration",sys.argv[3],"Probation","15/10/2026","Female")]
for n, r in enumerate(rows, 2):
  for c, v in zip((1,2,12,13,14,15,7), r):
    if v: s.cell(n, c).value = v
b.save(sys.argv[2])
`;

test.describe('Human Resource employees', () => {
  test.skip(!PG || !USER, 'CUFMS_E2E_PG and CUFMS_E2E_USER are needed (throw-away database)');
  test.use({ baseURL: process.env.CUFMS_BASE_URL });

  test.beforeEach(() => {
    sql(`call hkcufms.sp_set_module_enabled(4, true);
         delete from hrcufms.hr_salary_sheet; delete from hrcufms.hr_employee_salary; delete from hrcufms.hr_employee_item;
         delete from imagecufms.hr_employee_photo; delete from hrcufms.hr_employee_event; delete from hrcufms.hr_employee_education;
         delete from hrcufms.hr_employee_nominee; delete from hrcufms.hr_employee;
         delete from hkcufms.sysmodulectrl where idsno = ${USER} and moduleno = 4;
         insert into hkcufms.sysmodulectrl (idsno, moduleno, modulename) values (${USER}, 4, 'Human Resource');
         delete from hrcufms.erpmenu where userid = ${USER};
         insert into hrcufms.erpmenu (userid, moduleno, menuno, menuname, menuparentno) select ${USER}, 4, menu_no, menu_name, parent_no from hrcufms.hr_menu;
         insert into hrcufms.designation (desigcode, desigdescription) select n, d from unnest(array['Manager','Accountant','Loan Officer','Senior Cashier',
           'Cashier','Field Officer','Computer Operator','Security Guard','Office Assistant']) with ordinality x(d, n) where not exists (select 1 from hrcufms.designation);
         update btcufms.sysids set idsloginflag = 0 where idsno = ${USER};`);
  });
  test.afterEach(async ({ page }) => logoff(page));

  test('import, add, edit, photo, history', async ({ page }, info) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('dialog', (d) => d.accept());
    const save = async () => {
      const answer = page.waitForResponse((r) => r.request().method() === 'POST' && /HumanResource\/Employees$/i.test(r.url()));
      await page.locator('#hrSave').click();
      return (await (await answer).json()) as { Success: boolean; Message: string };
    };

    await login(page);

    await test.step('empty list, reached from the menu', async () => {
      await page.goto('/hr/menu/staff');
      await page.getByRole('link', { name: /Employees/ }).last().click();
      await expect(page).toHaveURL(/\/hr\/employees/);
      await expect(page.getByText('No employee added yet')).toBeVisible();
    });

    await test.step('Excel: a wrong row stops everything, the corrected file adds 12', async () => {
      await page.locator('#hrImport').click();
      const download = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Download the form' }).click();
      const form = info.outputPath('form.xlsx');
      await (await download).saveAs(form);
      const fill = (out: string, designation: string) => {
        execFileSync(process.env.CUFMS_E2E_PYTHON ?? 'python', ['-c', FILL, form, info.outputPath(out), designation]);
        return info.outputPath(out);
      };
      await page.locator('#hrFile').setInputFiles(fill('wrong.xlsx', 'Astronaut'));
      await expect(page.getByText('1 of 12 rows have a problem. Nothing was added.')).toBeVisible();
      await expect(page.getByText('Designation "Astronaut" is not correct.')).toBeVisible();
      await shot(page, 'e1-import-wrong');
      await page.locator('#hrFile').setInputFiles(fill('good.xlsx', 'Office Assistant'));
      await expect(page.getByText('12 employees can be added.')).toBeVisible();
      expect(sql('select count(*) from hrcufms.hr_employee')).toBe('0');
      await page.locator('#hrAddAll').click();
      await expect(page.locator('#hrList tbody tr')).toHaveCount(12);
      await page.locator('#hrList tbody tr').last().scrollIntoViewIfNeeded();
      await shot(page, 'e2-list');
    });

    await test.step('search and filters', async () => {
      await page.locator('#hrSearch').fill('rafiq');
      await expect(page.locator('#hrList tbody tr')).toHaveCount(1);
      await page.locator('#hrSearch').fill('');
      await page.locator('#hrService').selectOption({ label: 'Probation' });
      await expect(page.locator('#hrList tbody tr')).toHaveCount(1);
      await page.locator('#hrService').selectOption({ label: 'All types' });
    });

    await test.step('new employee by hand: required fields, typed dates, next code', async () => {
      await page.locator('#hrNew').click();
      await expect(page.locator('#eCode')).toHaveValue('1013');
      await page.locator('#eName').fill('Selina Parvin');
      await page.locator('#eNameB').fill('সেলিনা পারভীন');
      expect((await save()).Message).toContain('Department is required');
      await page.locator('#eDept').selectOption({ label: 'Accounts' });
      await page.locator('#eDesig').selectOption({ label: 'Cashier' });
      await page.locator('#eService').selectOption({ label: 'Probation' });
      await page.locator('#eJoin').fill('01/02/2026');
      await page.locator('#eJoin').press('Tab');
      await page.locator('#eBirth').fill('31/01/1995');
      await page.locator('#eBirth').press('Tab');
      await shot(page, 'e3-new');
      expect((await save()).Success).toBe(true);
      await expect(page).toHaveURL(/code=1013/);
      await expect(page.locator('#eBirth')).toHaveValue('31/01/1995');
      expect(sql('select birth_date, join_date from hrcufms.hr_employee where emp_code = 1013')).toBe('1995-01-31|2026-02-01');
    });

    await test.step('photo', async () => {
      const png = await page.screenshot({ clip: { x: 0, y: 0, width: 200, height: 240 } });
      await page.locator('#hrPhoto').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: png });
      await expect(page.locator('.hr-photo img')).toBeVisible();
      await page.reload();
      await expect(page.locator('.hr-photo img')).toBeVisible();
    });

    await test.step('education, nominee and member link', async () => {
      await page.getByRole('tab', { name: 'Education' }).click();
      await page.locator('#hrAddEdu').click();
      await page.getByLabel('Degree, row 1').fill('BBA');
      await page.getByLabel('Passing year, row 1').fill('2017');
      await page.getByRole('tab', { name: 'Nominee' }).click();
      await page.locator('#hrAddNom').click();
      await page.getByLabel('Nominee name, row 1').fill('Habib Rahman');
      await page.getByLabel('Relation, row 1').fill('Father');
      await page.getByLabel('Share, row 1').fill('60');
      await page.locator('#hrAddNom').click();
      await expect(page.getByLabel('Share, row 2')).toHaveValue('40');
      await page.getByLabel('Nominee name, row 2').fill('Rehana Begum');
      await page.getByLabel('Relation, row 2').fill('Mother');
      await shot(page, 'e4-nominee');

      await page.getByRole('tab', { name: 'Personal and job' }).click();
      const [type, no] = sql(`select m.memtype, m.memno from cscufms.member m join cscufms.account a using (branchno, memtype, memno)
        join cscufms.acctype t on t.acctypecode = a.acctype where t.acctypeclass = 1 and a.acctype <> 111 and a.accstatus = 1 and m.branchno = 101 order by 2 limit 1`).split('|');
      await page.locator('#eMemType').selectOption(await page.locator('#eMemType option', { hasText: new RegExp(`^\\s*${type}\\s*$`) }).getAttribute('value'));
      await page.locator('#eMemNo').fill('999999');
      await page.locator('#eMemNo').press('Tab');
      await expect(page.getByText('does not exist in your branch')).toBeVisible();
      await page.locator('#eMemNo').fill(no);
      await page.locator('#eMemNo').press('Tab');
      await expect(page.locator('#hrMember')).toBeVisible();
      await page.locator('#eAcc').selectOption({ index: 1 });
      expect((await save()).Success).toBe(true);
      await page.reload();
      await expect(page.locator('#eAcc')).not.toHaveValue(/null/);
      expect(sql('select mem_no, acc_no is not null from hrcufms.hr_employee where emp_code = 1013')).toBe(`${no}|t`);
      expect(sql('select string_agg(share::text, $$,$$ order by line_no) from hrcufms.hr_employee_nominee')).toBe('60.00,40.00');
    });

    await test.step('a new designation goes to the history; leaving takes the employee off the working list', async () => {
      await page.locator('#eDesig').selectOption({ label: 'Senior Cashier' });
      await expect(page.locator('#hrChange')).toBeVisible();
      await page.locator('#eFrom').fill('01/06/2026');
      await page.locator('#eFrom').press('Tab');
      expect((await save()).Success).toBe(true);
      await expect(page.locator('#hrHistory')).toContainText('Cashier, Accounts to Senior Cashier, Accounts');
      await expect(page.locator('#hrHistory')).toContainText('01/06/2026');
      await shot(page, 'e5-profile');

      await page.locator('#eStatus').selectOption({ label: 'Left' });
      await page.locator('#eFrom').fill('31/12/2026');
      await page.locator('#eFrom').press('Tab');
      expect((await save()).Success).toBe(true);
      await expect(page.getByText('Left on 31/12/2026')).toBeVisible();
      await page.locator('#hrBack').click();
      await expect(page.locator('#hrList tbody tr')).toHaveCount(12);
      await page.locator('#hrStatus').selectOption({ label: 'Left' });
      await expect(page.locator('#hrList tbody tr')).toHaveCount(1);
    });

    await test.step('HR home counts them; small laptop does not scroll sideways', async () => {
      await page.setViewportSize({ width: 1024, height: 768 });
      await page.goto('/hr/hr-home');
      await expect(page.locator('.hr-tile__no').first()).toHaveText('12');
      for (const url of ['/hr/employees', '/hr/employees?code=1003']) {
        await page.goto(url);
        await expect(page.locator('#hrList, #eName').first()).toBeVisible();
        await shot(page, `e6-small-${url.includes('code') ? 'profile' : 'list'}`);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      }
      await page.setViewportSize({ width: 1440, height: 900 });
    });

    expect(problems).toEqual([]);
  });
});
