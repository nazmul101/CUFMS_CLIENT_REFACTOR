import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';

import { createUrl } from '../../utility/common'
@Injectable({
  providedIn: 'root'
})
export class HouseKeepingService {
  private headers: any = {
    headers: {
      "Content-Type": "application/json"
    }
  };
  constructor(private httpClient: HttpClient) { }

  public createHeader() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      }
    }
    console.log(token, this.headers);
  }

  public getReportToken(data) {
    return this.httpClient.get(createUrl(`ReportToken/GetReportDetails?name=${data}`), this.createHeader());
  }

  public getReportData(data) {
    return this.httpClient.get(createUrl(`/HouseKeeping/${data}/getall`), this.createHeader());
  }
}
