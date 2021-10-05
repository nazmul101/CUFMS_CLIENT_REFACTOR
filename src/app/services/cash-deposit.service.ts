
import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { CashDepositInputHelp, CashDepositViewModel } from '../modules/accounting/models/cash-deposit.model';

@Injectable({
    providedIn: 'root'
  })
  export class CashDepositService {
    readonly apiAction=environment.baseUrl+"Accounting/CashDeposit/";
    
    constructor(private httpClient: HttpClient) { }
  
    public GetInputHelp() {
      return this.httpClient.get<CashDepositInputHelp>(this.apiAction+"GetInputHelpData");
    }
    
    
    public GetDetailsByMember(memNo:number): Observable<CashDepositViewModel> {
      return this.httpClient.get<CashDepositViewModel>(this.apiAction+"GetDetailsByMember?memNo="+memNo).pipe(retry(1));
    }
    
  }
  