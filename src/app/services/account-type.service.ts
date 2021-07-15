import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { createUrl } from '../utility/common';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import { AccountTypeDisplayModel, AccountTypeGLDetailsModel, AccountTypeInputHelp, AccountTypeViewModel } from '../interfaces/account-type';
import { ApiResponse } from '../interfaces/api-response';

@Injectable({
  providedIn: 'root'
})
export class AccountTypeService {

  constructor(private httpClient: HttpClient) { }

  public getInputHelp() {
    return this.httpClient.get<AccountTypeInputHelp>(createUrl(`SystemControl/AccountTypeMaintenance/GetInputHelp`));
  }
  
  public GetDetails(id: number): Observable<AccountTypeViewModel> {
    return this.httpClient.get<AccountTypeViewModel>(createUrl(`SystemControl/AccountTypeMaintenance/GetDetails?id=`+id)).pipe(
        catchError(this.handleError)
      );;
  }

  public getGLDetails(glCode: number,type:number): Observable<AccountTypeGLDetailsModel> {
    return this.httpClient.get<AccountTypeGLDetailsModel>(createUrl(`SystemControl/AccountTypeMaintenance/GetGLDetails?glCode=`+glCode+'&type='+type)).pipe(
        catchError(this.handleError)
      );;
  }

  public getViewDisplayList() {
    return this.httpClient.get<AccountTypeDisplayModel[]>(createUrl(`SystemControl/AccountTypeMaintenance/GetViewDisplayList`));
  }

  update(data:any): Observable<ApiResponse> {
    return this.httpClient.post<ApiResponse>(createUrl("SystemControl/AccountTypeMaintenance/Update"), data).pipe(retry(1));
  }

  public updateMiscellaneousAcc() {
    return this.httpClient.get<ApiResponse>(createUrl(`SystemControl/AccountTypeMaintenance/UpdateMisellaneousAcc`));
  }


  private handleError(err: HttpErrorResponse) {
    let errorMessage = '';
    if (err.error instanceof ErrorEvent) {
      errorMessage = `An error occurred: ${err.error.message}`;
    } else {
      errorMessage = `Server returned code: ${err.status}, error message is: ${err.message}`;
    }
    console.error(errorMessage);
    return throwError(errorMessage);
  }
}
