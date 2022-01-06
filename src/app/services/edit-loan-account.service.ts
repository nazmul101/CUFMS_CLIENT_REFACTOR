import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AccNoDataModel, AccTypeDataModel, MemberNoDataModel } from '../modules/accounting/models/edit-loan-account.model';
import { createUrl } from '../utility/common';

@Injectable({
  providedIn: 'root'
})
export class EditLoanAccountService {
  public loanApplicationNo: number;
  constructor(
    private httpClient: HttpClient,
  ) { }

  public setLoanApplicationNo(data:number){
    this.loanApplicationNo = data;
  }

  public getLoanApplicationNo(){
    return this.loanApplicationNo;
  }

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
  
  public setAccTypeData(x:any){
    var data = new AccTypeDataModel();
    data.AccCorrType = x.AccCorrType;
    data.AutoTrf = x.AutoTrf;
    data.Balance = x.Balance;
    data.CalculationPeriod = x.CalculationPeriod;
    data.Cls = x.Cls;
    data.CorrAccNo = x.CorrAccNo;
    data.CorrAccNoVisible = x.CorrAccNoVisible;
    data.CorrAccTitle = x.CorrAccTitle;
    data.CtrlAccStatus = x.CtrlAccStatus;
    data.CtrlBranchNo = x.CtrlBranchNo;
    data.CtrlMsgFlag = x.CtrlMsgFlag;
    data.DepositMode = x.DepositMode;
    data.DisbAmount = x.DisbAmount;
    data.DisbDate = x.DisbDate;
    data.DueInt = x.DueInt;
    data.DuePrinc = x.DuePrinc;
    data.EffectDate = x.EffectDate;
    data.FirstInstlDt = x.FirstInstlDt;
    data.FirstInstlDtVisible = x.FirstInstlDtVisible;
    data.GraceFlag = x.GraceFlag;
    data.ID = x.ID;
    data.InstlAmount = x.InstlAmount;
    data.IntRate = x.IntRate;
    data.LastInstlAmount = x.LastInstlAmount;
    data.LastTrnDate = x.LastTrnDate;
    data.LoanAppNo = x.LoanAppNo;
    data.LoanCalMethod = x.LoanCalMethod;
    data.LoanExpiryDate = x.LoanExpiryDate;
    data.LoanFirstInstlDt = x.LoanFirstInstlDt;
    data.LoanGrace = x.LoanGrace;
    data.LoanGraceVisible = x.LoanGraceVisible;
    data.LoanSecondInstlDt = x.LoanSecondInstlDt;
    data.MemName = x.MemName;
    data.MemType = x.MemType;
    data.NextEffectDate = x.NextEffectDate;
    data.NoInstl = x.NoInstl;
    data.ODIDueIntAmt = x.ODIDueIntAmt;
    data.ODIntDate = x.ODIntDate;
    data.OldAccNo = x.OldAccNo;
    data.OpenDate = x.OpenDate;
    data.PaidIntAmt = x.PaidIntAmt;
    data.PaidPrincAmt = x.PaidPrincAmt;
    data.Period = x.Period;
    data.PrmCorrType = x.PrmCorrType;
    data.RebatePaid = x.RebatePaid;
    data.SMSService = x.SMSService;
    data.SancAmount = x.SancAmount;
    data.SancDate = x.SancDate;
    data.SecondInstlDt = x.SecondInstlDt;
    data.SecondInstlDtText = x.SecondInstlDtText;
    data.SecondInstlDtVisible = x.SecondInstlDtVisible;
    data.Stat = x.Stat;
    data.SuretyMemName = x.SuretyMemName;
    data.SuretyMemNo = x.SuretyMemNo;
    data.SuretyMemType = x.SuretyMemType;
    data.WeeklyDay = x.WeeklyDay;
    data.WeeklyDayVisible = x.WeeklyDayVisible;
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
  public editLoanAccShareMemberData(data:any){
    return this.httpClient.get(createUrl(`Accounting/EditLoanAccountMaintenance/GetShareMemberData?MemberNo=`+data));
  }
  public editLoanAccAddAndGetShareDataToTemp(data:any){
    return this.httpClient.post(createUrl(`Accounting/EditLoanAccountMaintenance/AddAndGetShareDataToTemp`),data);
  }
  public editLoanRemoveAndGetShareDataToTemp(data:any, data2:any){
    return this.httpClient.get(createUrl(`Accounting/EditLoanAccountMaintenance/RemoveAndGetShareDataToTemp?ShareDataId=`+data+`&LoanApplicationNo=`+data2));
  }
  public editLoanAccAddAndGetDepositDataToTemp(data:any){
    return this.httpClient.post(createUrl(`Accounting/EditLoanAccountMaintenance/AddAndGetDepositDataToTemp`),data);
  }
  public editLoanRemoveAndGetDepositDataToTemp(data:any){
    return this.httpClient.post(createUrl(`Accounting/EditLoanAccountMaintenance/RemoveAndGetDepositDataToTemp`),data);
  }
  public AddAndGetPropertyDataToTemp(data:any){
    return this.httpClient.post(createUrl(`Accounting/EditLoanAccountMaintenance/AddAndGetPropertyDataToTemp`),data);
  }
  public RemoveAndGetPropertyDataToTemp(data:any, data2:any){
    return this.httpClient.get(createUrl(`Accounting/EditLoanAccountMaintenance/RemoveAndGetPropertyDataToTemp?propertyId=`+data+`&loanApplicationNo=`+data2));
  }

}
