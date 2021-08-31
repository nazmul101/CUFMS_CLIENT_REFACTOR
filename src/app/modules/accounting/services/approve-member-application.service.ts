import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { createUrl } from 'src/app/utility/common';

@Injectable({
  providedIn: 'root'
})
export class ApproveMemberApplicationService {

  constructor(private httpClient: HttpClient) { }

  public getMemberApproveApplicationInfo() {
    return this.httpClient.get(createUrl(`Accounting/MemberApplicationApprove/GetMemberApproveApplicationDetails`));
  }

  public approveMember(body) {
    return this.httpClient.post(createUrl(`Accounting/MemberApplicationApprove/MemberApplicationApprove`), body);
  }

  public rejectMember(body) {
    return this.httpClient.post(createUrl(`Accounting/MemberApplicationApprove/MemberApplicationReject`), body);
  }
}
