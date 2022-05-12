import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { createUrl } from '../utility/common';

@Injectable({
  providedIn: 'root',
})
export class DepositDefaulterReportService {
  constructor(private httpClient: HttpClient) {}

  public GetInputHelpData() {
    return this.httpClient.get(
      createUrl(`Reports/DepositDefaulterReport/GetInputHelpData`)
    );
  }

  public GetGrid1Info(rdata: any, fdata: any, tdata: any) {
    return this.httpClient.get(
      createUrl(
        `Reports/DepositDefaulterReport/GetGrid1Info?ReportOpt=${rdata}&fDate=${fdata}&tDate=${tdata}`
      )
    );
  }
}
