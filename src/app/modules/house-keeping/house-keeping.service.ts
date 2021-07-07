import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';

import { createUrl } from '../../utility/common';
@Injectable({
  providedIn: 'root',
})
export class HouseKeepingService {
  private headers: any = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  constructor(private httpClient: HttpClient) {}

  public createHeader() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    };
    console.log(token, this.headers);
  }

  public getReportToken(data) {
    return this.httpClient.get(
      createUrl(`ReportToken/GetReportDetails?name=${data}`),
      this.createHeader()
    );
  }

  // Get data from API
  // public getAccTypes(data) {
  //   return this.httpClient.get(
  //     createUrl(`InputHelp/${data}/GetAccountTypes`),
  //     this.createHeader()
  //   );
  // }

  public getAccTypes(url) {
    return this.httpClient.get(
      createUrl(`InputHelp/${url}`),
      this.createHeader()
    );
  }

  public getDataList(data) {
    return this.httpClient.get(
      createUrl(`HouseKeeping/${data}/getall`),
      this.createHeader()
    );
  }

  public insert(data, body) {
    return this.httpClient.post(
      createUrl(`HouseKeeping/${data}/Insert`),
      body,
      this.createHeader()
    );
  }

  public update(data, body) {
    return this.httpClient.post(
      createUrl(`/HouseKeeping/${data}/Update`),
      body,
      this.createHeader()
    );
  }

  public getMenuList(moduleId) {
    return this.httpClient.get(
      createUrl(`SystemControl/Menu/GetUserMenuList?module=${moduleId}`),
      this.createHeader()
    );
  }

  public getUserInfo(data) {
    return this.httpClient.get(
      createUrl(`Account/${data}`),
      this.createHeader()
    );
  }
}
