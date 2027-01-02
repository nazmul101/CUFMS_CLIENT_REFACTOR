import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { createUrl } from 'src/app/utility/common';
import { GlAccountItem, HrHome, HrSetup } from './hr.models';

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

  saveSetup(setup: HrSetup): Observable<{ Success: boolean; Message: string }> {
    return this.httpClient.post<{ Success: boolean; Message: string }>(createUrl('HumanResource/Setup'), setup);
  }
}
