import { HttpClient, HttpErrorResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { retry } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { MemberBasicInfo } from '../Models/Common.model';
import { TransferFromModel, TransferToModel } from '../modules/accounting/models/special-account-balance-transfer.model';


@Injectable({
    providedIn: 'root'
  })
  export class ApplicationCommonService {
    readonly apiAction=environment.baseUrl+"CommonApplication/";
    
    constructor(private httpClient: HttpClient) { }
  
    public getMemberDetails(memNo:number): Observable<MemberBasicInfo> {
      return this.httpClient.get<MemberBasicInfo>(this.apiAction+"GetMemberDetails?memNo="+memNo);
    }
   
    public GetFromMemberDetails(data:TransferFromModel): Observable<TransferFromModel> {
      return this.httpClient.post<TransferFromModel>(this.apiAction+"GetFromMemberDetails",data).pipe(retry(1));
    }

    public GetToMemberDetails(data:TransferToModel): Observable<TransferToModel> {
      return this.httpClient.post<TransferToModel>(this.apiAction+"GetToMemberDetails",data).pipe(retry(1));
    }

  }
  