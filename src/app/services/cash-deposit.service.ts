
import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { CashDepositInputHelpViewModel, CashDepositViewModel, ICashDepositDetails } from '../modules/accounting/models/cash-deposit.model';

@Injectable({
    providedIn: 'root'
  })
  export class CashDepositService {
    readonly apiAction=environment.baseUrl+"Accounting/CashDeposit/";
    
    constructor(private httpClient: HttpClient) { }
  
    public GetInputHelp() {
      return this.httpClient.get<CashDepositInputHelpViewModel>(this.apiAction+"GetInputHelpData");
    }
    
    
    public GetDetailsByMember(data:CashDepositViewModel): Observable<ICashDepositDetails> {
      return this.httpClient.post<ICashDepositDetails>(this.apiAction+"GetDetailsByMember", data).pipe(retry(1));
    }
    
  }
  