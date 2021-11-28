import { Component, OnInit } from '@angular/core';
import { LoanApplicationCreateModel,ReturnScheduleHelpDataModel,ReturnScheduleViewModel } from '../../../models/loan-application.model'; 
import { LoanApplicationService } from 'src/app/services/loan-application.service';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-loan-return-schedule',
  templateUrl: './loan-return-schedule.component.html',
  styleUrls: ['./loan-return-schedule.component.css']
})
export class LoanReturnScheduleComponent implements OnInit {
  module:string = "1";
  loanData:any;
  loanDataForHelp:ReturnScheduleHelpDataModel = new ReturnScheduleHelpDataModel();
  private destroy$: Subject<void> = new Subject<void>();
  dataList:ReturnScheduleViewModel[]=[];
  constructor(
    private loanApplicationService:LoanApplicationService,
    public datepipe: DatePipe,
    ) { }

  ngOnInit(): void {
    this.loanData = JSON.parse(localStorage.getItem('returnScheduleData'));
    this.inputHelpData();
  }
  inputHelpData(){  
    console.log(this.loanData);
    var x = new LoanApplicationCreateModel();
    var accountTypeTitle = JSON.parse(localStorage.getItem('accountTypeTitle'));
    x = this.loanData.loanInfo;
    this.loanDataForHelp.LoanApplicationAmount = x.LoanApplicationAmount;
    this.loanDataForHelp.LoanGracePeriod = x.LoanGracePeriod;
    this.loanDataForHelp.LoanInstallmentAmount = x.LoanInstallmentAmount;
    this.loanDataForHelp.LoanInterestRate = x.LoanInterestRate;
    this.loanDataForHelp.LoanLastInstallmentAmount = x.LoanLastInstallmentAmount;
    this.loanDataForHelp.LoanNoInstallment = x.LoanNoInstallment;
    this.loanDataForHelp.DepositMode = x.DepositMode;
    this.loanDataForHelp.WeeklyDay = 0;
    this.loanDataForHelp.LoanFirstInstallmentDate = x.LoanFirstInstallmentdate.toString();
    this.loanDataForHelp.LoanSecondInstallmentDate = x.LoanSecondInstallmentdate.toString();
    this.loanDataForHelp.LoanMemberNo = x.LoanMemberNo;
    this.loanDataForHelp.LoanMemberName = x.LoanMemberName;
    this.loanDataForHelp.LoanApplicationDate = x.ApplicationDate;
    this.loanDataForHelp.LoanCalMethod = x.LoanInterestCalMethod;
    this.loanDataForHelp.LoanAccountTypeTitle = accountTypeTitle;
    console.log(this.loanDataForHelp);
    this.loanApplicationService.ReturnScheduleData(this.loanDataForHelp).pipe(takeUntil(this.destroy$)).subscribe(data=>{
      this.dataList = data;
      for(var i=0;i<this.dataList.length;i++){
        let dateString = this.dataList[i].LoanMthDate;
        let momentVariable = this.datepipe.transform(dateString, 'dd-MM-yyyy');;
        this.dataList[i].LoanMthDate = momentVariable;
      }
      console.log(this.dataList);
    });
  }
  closeThisPage(){
    window.close();
  }
}
