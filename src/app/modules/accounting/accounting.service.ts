import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';

import { createUrl } from '../../utility/common'
@Injectable({
  providedIn: 'root'
})
export class AccountingService {

  constructor(private httpClient: HttpClient) { }

  public getReportToken(rName:string) {
    return this.httpClient.get(createUrl(`ReportToken/GetReportDetails?name=${rName}`));
  }

}
