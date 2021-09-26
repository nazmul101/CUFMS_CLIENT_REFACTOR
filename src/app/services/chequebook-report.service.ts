import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import {
  ChequeBookReportInputHelp,
  ChequeBookReportAccTypeDetails,
} from '../Models/chequebook-report.model';
import { createUrl } from '../utility/common';

@Injectable({
  providedIn: 'root',
})
export class ChequeBookReportService {
  readonly apiAction = environment.baseUrl + 'Reports/ChequeBookReport/';

  constructor(private httpClient: HttpClient) {}

  getInputHelp(): Observable<ChequeBookReportInputHelp> {
    return this.httpClient.get<ChequeBookReportInputHelp>(
      this.apiAction + 'GetInputHelpData'
    );
  }
  getAccountTypeDetails(data: any): Observable<ChequeBookReportAccTypeDetails> {
    return this.httpClient.get<ChequeBookReportAccTypeDetails>(
      // this.apiAction +
      //   'GetAccountTypeDetails' +
      //   '?' +
      //   'accTypeCode=' +
      //   '${data}'
      createUrl(
        `Reports/ChequeBookReport/GetAccountTypeDetails?accTypeCode=${data}`
      )
    );
  }
}
