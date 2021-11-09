
import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { ApiResponse } from '../interfaces/api-response';
import { AccountOpenInputHelp, IAccountOpenViewModel } from '../modules/accounting/models/account-open.model';

@Injectable({
    providedIn: 'root'
  })
  export class AccountOpenService {
    readonly apiAction=environment.baseUrl+"Accounting/AccountOpenMaintenance/";
    
    constructor(private httpClient: HttpClient) { }
  
    public GetInputHelp() {
      return this.httpClient.get<AccountOpenInputHelp>(this.apiAction+"GetInputHelpData");
    }

    public OnAccountTypeChange(accTypeId:number) {
      return this.httpClient.get<IAccountOpenViewModel>(this.apiAction+"OnAccountTypeChange?accTypeId="+accTypeId);
    }
    
  }
  