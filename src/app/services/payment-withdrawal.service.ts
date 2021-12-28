
import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { ApiResponse } from '../interfaces/api-response';
import { IAccountDetails, IWithdrawCreate, VoucherChangeViewModel, WithdrawalInputHelpViewModel, WithdrawalViewModel } from '../modules/accounting/models/payment-withdrawal.model';

@Injectable({
    providedIn: 'root'
  })
  export class PaymentWithdrawalService {
    readonly apiAction=environment.baseUrl+"Accounting/PaymentWithdrawal/";
    
    constructor(private httpClient: HttpClient) { }
  
    public GetInputHelp() {
      return this.httpClient.get<WithdrawalInputHelpViewModel>(this.apiAction+"GetInputHelpData");
    }
    
    
    public GetDetailsByMember(data:WithdrawalViewModel): Observable<IAccountDetails> {
      return this.httpClient.post<IAccountDetails>(this.apiAction+"GetDetailsByMember", data).pipe(retry(1));
    }
    
    public Submit(data:IWithdrawCreate): Observable<ApiResponse> {
      return this.httpClient.post<ApiResponse>(this.apiAction+"Submit",data).pipe(retry(1));
    }
    
    public onVoucherNoChange(data:WithdrawalViewModel): Observable<VoucherChangeViewModel> {
      return this.httpClient.post<VoucherChangeViewModel>(this.apiAction+"OnVoucherChange",data).pipe(retry(1));
    }

  }
  