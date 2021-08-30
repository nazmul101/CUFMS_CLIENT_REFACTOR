
import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import { MemberCreateResponse } from '../interfaces/api-response';
import { environment } from 'src/environments/environment';
import { LoanAccountTypeViewModel, LoanApplicationInputHelp, LoanApplicationModel, LoanMemberViewModel } from '../modules/accounting/models/loan-application.model';



@Injectable({
    providedIn: 'root'
  })
  export class LoanApplicationService {
    readonly apiAction=environment.baseUrl+"Accounting/LoanApplication/";
    
    constructor(private httpClient: HttpClient) { }
  
    public getInputHelp() {
      return this.httpClient.get<LoanApplicationInputHelp>(this.apiAction+"GetInputHelpData");
    }
    
    Insert(data:LoanApplicationModel): Observable<MemberCreateResponse> {
      return this.httpClient.post<MemberCreateResponse>(this.apiAction+"Insert", data).pipe(retry(1));
    }
  
    Update(data:LoanApplicationModel): Observable<MemberCreateResponse> {
      return this.httpClient.post<MemberCreateResponse>(this.apiAction+"Update", data).pipe(retry(1));
    }
  
    public getLoanMemberDetails(memNo:number,accTypeId:number) {
      return this.httpClient.get<LoanMemberViewModel>(this.apiAction+"GetLoanMemberDetails?memNo="+memNo+"&accTypeId="+accTypeId);
    }

    public getLoanAccountTypeDetails(accTypeId:number) {
      return this.httpClient.get<LoanAccountTypeViewModel>(this.apiAction+"GetLoanAccountTypeDetails?accTypeId="+accTypeId);
    }
    
  }
  