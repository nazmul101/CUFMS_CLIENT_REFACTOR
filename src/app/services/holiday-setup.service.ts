import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry, catchError, tap, map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { IdDescription } from '../interfaces/id-description';

@Injectable({
  providedIn: 'root'
})
export class HolidaySetupService {
  readonly apiAction=environment.baseUrl+"HouseKeeping/HolidaySetup/";
  
  constructor(private httpClient: HttpClient) { }

  
  public GetHolidayTypes(): Observable<IdDescription[]> {
    return this.httpClient.get<IdDescription[]>(this.apiAction+`HolidayTypeSetup/GetHolidayTypes`).pipe(
        catchError(this.handleError)
      );;
  }

  public GetNationalHolidayTypes(): Observable<IdDescription[]> {
    return this.httpClient.get<IdDescription[]>(this.apiAction+`NationalHolidaySetup/GetNationalHolidayTypes`).pipe(
        catchError(this.handleError)
      );;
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
