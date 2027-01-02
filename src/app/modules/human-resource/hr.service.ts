import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { createUrl } from 'src/app/utility/common';
import {
  GlAccountItem,
  HrBasic,
  HrAnswer,
  HrEmployee,
  HrEmployeeLookups,
  HrEmployeeRow,
  HrEmployeeSalary,
  HrHome,
  HrImportResult,
  HrMember,
  HrPayroll,
  HrPayrollAction,
  HrSalaryAnswer,
  HrSalaryException,
  HrSalaryItem,
  HrSalaryStructure,
  HrSetup,
} from './hr.models';

@Injectable({ providedIn: 'root' })
export class HrService {
  constructor(private httpClient: HttpClient) {}

  home(): Observable<HrHome> {
    return this.httpClient.get<HrHome>(createUrl('HumanResource/Home'));
  }

  setup(): Observable<HrSetup> {
    return this.httpClient.get<HrSetup>(createUrl('HumanResource/Setup'));
  }

  glAccounts(): Observable<GlAccountItem[]> {
    return this.httpClient.get<GlAccountItem[]>(createUrl('HumanResource/Setup/GlAccounts'));
  }

  saveSetup(setup: HrSetup): Observable<HrAnswer> {
    return this.httpClient.post<HrAnswer>(createUrl('HumanResource/Setup'), setup);
  }

  employees(): Observable<HrEmployeeRow[]> {
    return this.httpClient.get<HrEmployeeRow[]>(createUrl('HumanResource/Employees'));
  }

  employeeLookups(): Observable<HrEmployeeLookups> {
    return this.httpClient.get<HrEmployeeLookups>(createUrl('HumanResource/Employees/Lookups'));
  }

  employee(code: number): Observable<HrEmployee> {
    return this.httpClient.get<HrEmployee>(createUrl(`HumanResource/Employees/${code}`));
  }

  saveEmployee(employee: HrEmployee): Observable<HrAnswer> {
    return this.httpClient.post<HrAnswer>(createUrl('HumanResource/Employees'), employee);
  }

  member(memType: number, memNo: number): Observable<HrMember | null> {
    return this.httpClient.get<HrMember | null>(createUrl(`HumanResource/Employees/Member?memType=${memType}&memNo=${memNo}`));
  }

  photo(code: number): Observable<Blob> {
    return this.httpClient.get(createUrl(`HumanResource/Employees/${code}/Photo`), { responseType: 'blob' });
  }

  savePhoto(code: number, file: File): Observable<HrAnswer> {
    return this.httpClient.post<HrAnswer>(createUrl(`HumanResource/Employees/${code}/Photo`), this.form(file));
  }

  deletePhoto(code: number): Observable<HrAnswer> {
    return this.httpClient.delete<HrAnswer>(createUrl(`HumanResource/Employees/${code}/Photo`));
  }

  importForm(): Observable<Blob> {
    return this.httpClient.get(createUrl('HumanResource/Employees/ImportForm'), { responseType: 'blob' });
  }

  importEmployees(file: File, checkOnly: boolean): Observable<HrImportResult> {
    return this.httpClient.post<HrImportResult>(createUrl(`HumanResource/Employees/Import?checkOnly=${checkOnly}`), this.form(file));
  }

  salaryStructure(): Observable<HrSalaryStructure> {
    return this.httpClient.get<HrSalaryStructure>(createUrl('HumanResource/SalaryStructure'));
  }

  saveSalaryStructure(s: HrSalaryStructure): Observable<HrAnswer> {
    const { Version, Items, Scales } = s;
    return this.httpClient.post<HrAnswer>(createUrl('HumanResource/SalaryStructure'), { Version, Items, Scales });
  }

  trySalary(values: { Items: HrSalaryItem[]; ServiceType: number; DesignationCode: number; Basic: number; AbsentDays: number }): Observable<HrSalaryAnswer> {
    return this.httpClient.post<HrSalaryAnswer>(createUrl('HumanResource/SalaryStructure/Try'), values);
  }

  employeeSalary(code: number): Observable<HrEmployeeSalary> {
    return this.httpClient.get<HrEmployeeSalary>(createUrl(`HumanResource/Employees/${code}/Salary`));
  }

  saveEmployeeSalary(code: number, values: { Version: number; Basic: HrBasic | null; Exceptions: HrSalaryException[] }, checkOnly: boolean): Observable<HrSalaryAnswer> {
    return this.httpClient.post<HrSalaryAnswer>(createUrl(`HumanResource/Employees/${code}/Salary?checkOnly=${checkOnly}`), values);
  }

  deleteBasic(code: number, fromDate: string): Observable<HrAnswer> {
    return this.httpClient.delete<HrAnswer>(createUrl(`HumanResource/Employees/${code}/Salary/${fromDate}`));
  }

  payroll(month: string | null): Observable<HrPayroll> {
    return this.httpClient.get<HrPayroll>(createUrl('HumanResource/Payroll' + (month ? `?month=${month}` : '')));
  }

  payrollAction(action: 'Calculate' | 'Send' | 'Approve' | 'SendBack' | 'Remove', values: HrPayrollAction): Observable<HrAnswer> {
    return this.httpClient.post<HrAnswer>(createUrl(`HumanResource/Payroll/${action}`), values);
  }

  private form(file: File): FormData {
    const data = new FormData();
    data.append('file', file, file.name);
    return data;
  }
}
