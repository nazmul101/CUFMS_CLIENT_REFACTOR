import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import { ApiResponse } from 'src/app/interfaces/api-response';
import { IdDescription } from 'src/app/interfaces/id-description';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class YearClosingProcessService {
  readonly apiAction=environment.baseUrl+"Accounting/";
  
  constructor(private httpClient: HttpClient) { }

  
  public GetStandardAccountTypes(): Observable<IdDescription[]> {
    return this.httpClient.get<IdDescription[]>(environment.baseUrl+`StandardIntProcess/GetAccountTypes`).pipe(
        catchError(this.handleError)
      );;
  }


  //public Update(data:ITransactionControlItem[]): Observable<ApiResponse> {
  //  return this.httpClient.post<ApiResponse>(this.apiAction+"TransControlSetup/Update",data).pipe(retry(1));
  //}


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
