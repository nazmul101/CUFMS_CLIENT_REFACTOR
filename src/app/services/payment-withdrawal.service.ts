
import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { IAccountDetails, WithdrawalViewModel } from '../modules/accounting/models/payment-withdrawal.model';

@Injectable({
    providedIn: 'root'
  })
  export class PaymentWithdrawalService {
    readonly apiAction=environment.baseUrl+"Accounting/PaymentWithdrawal/";
    
    constructor(private httpClient: HttpClient) { }
  
    public GetInputHelp() {
      return this.httpClient.get<WithdrawalViewModel>(this.apiAction+"GetInputHelpData");
    }
    
    
    public GetDetailsByMember(data:WithdrawalViewModel): Observable<IAccountDetails> {
      return this.httpClient.post<IAccountDetails>(this.apiAction+"GetDetailsByMember", data).pipe(retry(1));
    }
    
  }
  