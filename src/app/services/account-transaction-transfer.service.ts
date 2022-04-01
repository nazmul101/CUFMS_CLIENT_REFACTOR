
import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { createUrl } from '../utility/common';

@Injectable({
  providedIn: 'root'
})

export class AccountTransactionTransferService {

  constructor(private httpClient: HttpClient) { }

  public TranDateChange(data:any){
    return this.httpClient.get(createUrl(`Accounting/AccountTransactionTransfer/TranDateChange?tranDate=`+data));
  }

  public FromMemAccTypeInfo(data:any){
    return this.httpClient.post(createUrl(`Accounting/AccountTransactionTransfer/FromMemAccTypeInfo`),data);
  }
  // public CSDailyTrnReverseData(data:any){
  //   return this.httpClient.post(createUrl(`Accounting/CSDailyReverseTransaction/ReverseData`),data);
  // }
}
