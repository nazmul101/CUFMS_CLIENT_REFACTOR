import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { createUrl } from '../utility/common';


import {UserModule}  from "../Models/Common.model"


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


  // Get data from API
  public getDataList() {
    return this.httpClient.get<UserModule[]>(createUrl(`SystemControl/Module/GetUserModules`));
  }
}
