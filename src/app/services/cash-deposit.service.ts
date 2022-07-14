
import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { ApiResponse } from '../interfaces/api-response';
import { CashDepositInputHelp, CashDepositViewModel, ICashDepositAccountDetails, ICashDepositTransactionModel, IGLCodeChangeResponse, CashDepositCommonoModel, OldMemberViewModel } from '../modules/accounting/models/cash-deposit.model';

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

    public GetDetailsByOldMemberNo(data:OldMemberViewModel): Observable<OldMemberViewModel> {
      return this.httpClient.post<OldMemberViewModel>(this.apiAction+"GetNewMemberByOldMember",data).pipe(retry(1));
    }

    public GetDetailsByMember(memNo:number, module:number): Observable<CashDepositViewModel> {
      return this.httpClient.get<CashDepositViewModel>(this.apiAction+"GetDetailsByMember?memNo="+memNo+`&moduleNo=`+module).pipe(retry(1));
    }

    public GetAccountDetails(accountNo:number): Observable<ICashDepositAccountDetails> {
      return this.httpClient.get<ICashDepositAccountDetails>(this.apiAction+"GetAccountDetails?accountNo="+accountNo).pipe(retry(1));
    }

    public SelectAccountFromHelp(data:CashDepositViewModel): Observable<CashDepositCommonoModel> {
      return this.httpClient.post<CashDepositCommonoModel>(this.apiAction+"SelectAccountFromHelp",data).pipe(retry(1));
    }

    public GLCodeChange(data:CashDepositViewModel): Observable<IGLCodeChangeResponse> {
      return this.httpClient.post<IGLCodeChangeResponse>(this.apiAction+"GLCodeChange",data).pipe(retry(1));
    }

    public InvalidGLCodeChange(data:number): Observable<IGLCodeChangeResponse> {
      return this.httpClient.get<IGLCodeChangeResponse>(this.apiAction+"InvalidGLCodeChange?id="+data).pipe(retry(1));
    }

    public onAmountChange(data:CashDepositViewModel): Observable<IGLCodeChangeResponse> {
      return this.httpClient.post<IGLCodeChangeResponse>(this.apiAction+"onAmountChange",data).pipe(retry(1));
    }

    public SubmitDeposit(data:CashDepositViewModel): Observable<ApiResponse> {
      return this.httpClient.post<ApiResponse>(this.apiAction+"SubmitDeposit",data).pipe(retry(1));
    }

     public CheckVchNo(data:CashDepositViewModel): Observable<ApiResponse> {
      return this.httpClient.post<ApiResponse>(this.apiAction+"CheckVch",data).pipe(retry(1));
    }
    public InsertVch(data:CashDepositViewModel): Observable<ApiResponse> {
      return this.httpClient.post<ApiResponse>(this.apiAction+"InserVch",data).pipe(retry(1));
    }

    public DeleteTran(id:Number): Observable<IGLCodeChangeResponse> {
      return this.httpClient.get<IGLCodeChangeResponse>(this.apiAction+"DeleteTran?id="+id).pipe(retry(1));
    }
  }
