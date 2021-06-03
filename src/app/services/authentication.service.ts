import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { retry, catchError } from 'rxjs/operators';

import { createUrl } from '../utility/common'

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {

  private headers: any = { headers : {
    "Content-Type": "application/json"
  } };
  constructor(private httpClient: HttpClient) { }

  //authentications
  LoginService(data): Observable<any> {
    return this.httpClient.post<any>(createUrl("Account/login"), data).pipe(retry(1));
  }
}
