import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AccNoDataModel, MemberNoDataModel } from '../modules/accounting/models/edit-loan-account.model';
import { createUrl } from '../utility/common';

@Injectable({
  providedIn: 'root'
})
export class EditLoanAccountService {

  constructor(
    private httpClient: HttpClient,
  ) { }


  public setMemberNoData(x:any){
    var data = new MemberNoDataModel();
    data.CtrlBranchNo = x.CtrlBranchNo;
    data.MemName = x.MemName;
    data.MemType = x.MemType;
    return data;
  }

  public setLoanAccTypeChangeData(x:any){
    var data = new AccNoDataModel();
    data.AccDepRoundingBy = x.AccDepRoundingBy;
    data.AtyClass = x.AtyClass;
    data.CalculationPeriod = x.CalculationPeriod;
    data.DepositMode = x.DepositMode;
    data.DisbAmtVisible = x.DisbAmtVisible;
    data.DisbDateVisible = x.DisbDateVisible;
    data.DueIntVisible = x.DueIntVisible;
    data.DuePrincVisible = x.DuePrincVisible;
    data.FirstInstlDtVisible = x.FirstInstlDtVisible;
    data.InstlAmountVisible = x.InstlAmountVisible;
    data.LastInstlAmtVisible = x.LastInstlAmtVisible;
    data.NoInstlVisible = x.NoInstlVisible;
    data.ODIDueIntAmtVisible = x.ODIDueIntAmtVisible;
    data.ODIntDateVisible = x.ODIntDateVisible;
    data.PeriodVisible = x.PeriodVisible;
    data.PrmCorrType = x.PrmCorrType;
    data.SecondInstlDtVisible = x.SecondInstlDtVisible;
    data.WeeklyDay = x.WeeklyDay;
    return data;
  }
  
  public editLoanAccLoadData(){
    return this.httpClient.get(createUrl(`Accounting/EditLoanAccountMaintenance/LoadData`));
  }

  public editLoanAccMemNoChangeData(data:any){
    return this.httpClient.get(createUrl(`Accounting/EditLoanAccountMaintenance/MemberNoChange?MemberNo=`+data));
  }

  public editLoanAccTypeChangeData(data:any){
    return this.httpClient.post(createUrl(`Accounting/EditLoanAccountMaintenance/AccTypeChange`),data);
  }

  public editLoanAccNoChangeData(data:any){
    return this.httpClient.post(createUrl(`Accounting/EditLoanAccountMaintenance/AccNoChange`),data);
  }
}
