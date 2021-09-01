import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { createUrl } from '../utility/common';
//import { CoaReportInputHelp } from '../Models/coa-report.model';

@Injectable({
  providedIn: 'root',
})
export class LoanInfoReportService {
  readonly apiAction = environment.baseUrl + 'Reports/LoanInfoReport/';

  constructor(private httpClient: HttpClient) {}

  //   getInputHelp(): Observable<CoaReportInputHelp> {
  //     return this.httpClient.get<CoaReportInputHelp>(this.apiAction+"GetInputHelpData");
  //   }

  public GetMemberDetails(cdata: any, mdata: any) {
    return this.httpClient.get(
      createUrl(
        `Reports/LoanInfoReport/GetMemberDetails?IsOldMem=${cdata}&MemNo=${mdata}`
      )
    );
  }
}
