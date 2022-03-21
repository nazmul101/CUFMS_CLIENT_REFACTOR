import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { createUrl } from 'src/app/utility/common';

@Injectable({
  providedIn: 'root'
})
export class MobileSmsService {

  constructor(private httpClient: HttpClient) { }

  public SMSMemberBalanceLedgerPageLoad(){
    return this.httpClient.get(createUrl(`Accounting/SMSMemberBalanceLedgerBalance/PageLoad`));
  }
}
