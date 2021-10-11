
import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { CashDepositInputHelp, CashDepositViewModel, ICashDepositAccountDetails, ICashDepositTransactionModel } from '../modules/accounting/models/cash-deposit.model';

@Injectable({
    providedIn: 'root'
  })
  export class CashDepositService {
    readonly apiAction=environment.baseUrl+"Accounting/CashDeposit/";
    
    constructor(private httpClient: HttpClient) { }
  
    public GetInputHelp() {
      return this.httpClient.get<CashDepositInputHelp>(this.apiAction+"GetInputHelpData");
    }
    
    public GetDepositTransactions() {
      return this.httpClient.get<ICashDepositTransactionModel>(this.apiAction+"GetDepositTransactions");
    }
    
    public GetDetailsByMember(memNo:number): Observable<CashDepositViewModel> {
      return this.httpClient.get<CashDepositViewModel>(this.apiAction+"GetDetailsByMember?memNo="+memNo).pipe(retry(1));
    }

    public GetAccountDetails(accountNo:string): Observable<ICashDepositAccountDetails> {
      return this.httpClient.get<ICashDepositAccountDetails>(this.apiAction+"GetAccountDetails?accountNo="+accountNo).pipe(retry(1));
    }

    public SelectAccountFromHelp(data:ICashDepositTransactionModel): Observable<ICashDepositAccountDetails []> {
      return this.httpClient.post<ICashDepositAccountDetails []>(this.apiAction+"SelectAccountFromHelp",data).pipe(retry(1));
    }
    
  }
  