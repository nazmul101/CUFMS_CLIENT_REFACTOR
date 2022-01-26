import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { createUrl } from 'src/app/utility/common';
import { MemberAutoAccountOpeningModel } from '../models/member-application.model';

@Injectable({
  providedIn: 'root'
})
export class ApproveMemberApplicationService {
  memberInformation = [];
  nomineeAccNo:string;

  constructor(private httpClient: HttpClient) { }

  public setMemberInformation(data: any) {
    this.memberInformation = data;
    console.log("this is line 16 in service", this.memberInformation)
  }
  public getInformation() {
    return this.memberInformation;
  }

  public getMemberApproveApplicationInfo() {
    return this.httpClient.get(createUrl(`Accounting/MemberApplicationApprove/GetMemberApproveApplicationDetails`));
  }

  public approveMember(body) {
    return this.httpClient.post(createUrl(`Accounting/MemberApplicationApprove/MemberApplicationApprove`), body);
  }

  public rejectMember(body) {
    return this.httpClient.post(createUrl(`Accounting/MemberApplicationApprove/MemberApplicationReject`), body);
  }

  public getApprovedMemberApplication() {
    return this.httpClient.get(createUrl(`Accounting/MemberApplicationApprove/ApprovedMemberApplication`));
  }

  public getAccTypeMemApplication() {
    return this.httpClient.get(createUrl(`Accounting/MemberApplicationApprove/AcctypeMemApplication`));
  }

  public getAccTypeNonMemApplication() {
    return this.httpClient.get(createUrl(`Accounting/MemberApplicationApprove/AcctypeNonMemApplication`));
  }

  public getIntCalculationDes() {
    return this.httpClient.get(createUrl(`Accounting/MemberApplicationApprove/IntCalculationDes`));
  }

  public getSmsServiceDes() {
    return this.httpClient.get(createUrl(`Accounting/MemberApplicationApprove/SmsService`));
  }
  public postMemInfo(body) {
    return this.httpClient.post(createUrl(`Accounting/MemberApplicationApprove/MemberAccType`), body);
  }

  public saveAccData (body:any){
    console.log("Coming here");
    return this.httpClient.post(createUrl(`Accounting/MemberApplicationApprove/SaveAccInfoData`), body);
  }

  public nomineeAdd (body){
    console.log("Coming here");
    return this.httpClient.post(createUrl(`Accounting/MemberApplicationApprove/NomineeAdd`), body);
  }

  public nomineeAddTemp (body){
    console.log("Coming here");
    return this.httpClient.post(createUrl(`Accounting/MemberApplicationApprove/TempNomineeAdd`), body);
  }

  public getNomineeInfo() {
    return this.httpClient.get(createUrl(`Accounting/MemberApplicationApprove/GetNomineeList`));
  }

  public updateNomineeInfo(body){
    return this.httpClient.post(createUrl(`Accounting/MemberApplicationApprove/NomineeUpdate`), body);
  }
}
