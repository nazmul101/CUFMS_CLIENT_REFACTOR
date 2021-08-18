import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import {
  FieldsSetupMainInputHelp,
  FieldsSetupMainViewModel,
} from 'src/app/interfaces/fields-setup-maintenance';
import { ApiResponse } from '../interfaces/api-response';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FieldsSetupMainService {
  readonly apiAction =
    environment.baseUrl + 'HouseKeeping/FieldsSetupMaintenance/';

  constructor(private httpClient: HttpClient) {}

  public getAll() {
    return this.httpClient.get<FieldsSetupMainInputHelp>(
      this.apiAction + 'GetAll'
    );
  }

  insert(data: any): Observable<ApiResponse> {
    return this.httpClient
      .post<ApiResponse>(this.apiAction + 'Insert', data)
      .pipe(retry(1));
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
