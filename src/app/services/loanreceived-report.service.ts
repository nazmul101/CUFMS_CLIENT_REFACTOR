import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { LoanReceivedReportInputHelp } from '../Models/loanreceived-report.model';
import { createUrl } from '../utility/common';

@Injectable({
  providedIn: 'root',
})
export class LoanReceivedReportService {
  readonly apiAction = environment.baseUrl + 'Reports/LoanReceived/';

  constructor(private httpClient: HttpClient) {}

  getInputHelp(): Observable<LoanReceivedReportInputHelp> {
    return this.httpClient.get<LoanReceivedReportInputHelp>(
      this.apiAction + 'GetInputHelpData'
    );
  }
}
