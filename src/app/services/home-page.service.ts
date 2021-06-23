import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { createUrl } from '../utility/common';

@Injectable({
  providedIn: 'root'
})
export class HomePageService {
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

  // Get data from API
  public getDataList() {
    return this.httpClient.get(createUrl(`SystemControl/Module/GetUserModules`), this.createHeader());
  }
}
