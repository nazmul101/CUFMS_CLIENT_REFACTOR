import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { createUrl } from 'src/app/utility/common';
import {
  GlAccountItem,
  HrAnswer,
  HrEmployee,
  HrEmployeeLookups,
  HrEmployeeRow,
  HrHome,
  HrImportResult,
  HrMember,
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

  private form(file: File): FormData {
    const data = new FormData();
    data.append('file', file, file.name);
    return data;
  }
}
