import { Injectable } from '@angular/core';
import { createUrl } from 'src/app/utility/common';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class AccountingService {
  constructor(private httpClient: HttpClient) {}

  public getPostOfficeInfo() {
    return this.httpClient.get(createUrl(`Accounting/PostOfficeCode/GetAll`));
  }
  public insert(body) {
    return this.httpClient.post(
      createUrl(`Accounting/PostOfficeCode/Insert`),
      body
    );
  }
}
