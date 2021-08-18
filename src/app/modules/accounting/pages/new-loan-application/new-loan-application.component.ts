import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LoanApplicationService } from 'src/app/services/loan-application.service';
import { LoanApplicationInputHelp } from '../../models/loan-application.model';
import { LoanApplicationEventService } from '../../services/loan-application-event-service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-new-loan-application',
  templateUrl: './new-loan-application.component.html',
  styleUrls: ['./new-loan-application.component.css']
})
export class NewLoanApplicationComponent implements OnInit , OnDestroy{
  module:string = "1";
  private destroy$: Subject<void> = new Subject<void>();
  public inputHelpData:LoanApplicationInputHelp=new LoanApplicationInputHelp();
  loanApplicationForm: FormGroup;
  private loanAppEventService: LoanApplicationEventService;
  
  constructor(private applicationService: LoanApplicationService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService) {
  }

  ngOnInit(): void {
    this.initializeForm();
    this.setDefaultOptions();
  }

  private setDefaultOptions():void{
    this.spinner.show();
    this.applicationService.getInputHelp().pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.inputHelpData = data;
      this.loanApplicationForm.controls['ApplicationDate'].setValue(data.ApplicationDate);
      this.loanAppEventService=new LoanApplicationEventService(this.loanApplicationForm,this.inputHelpData);
      this.spinner.hide();
    });
  }
   
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeForm() {
    this.loanApplicationForm = new FormGroup({
      ApplicationDate: new FormControl(''),
      MemType: new FormControl('0'),
      LoanAccountTypeCode:new FormControl(''),
      LoanAccountType: new FormControl('0'),
      LoanMemberNo: new FormControl(''),
      LoanApplicationAmount: new FormControl(''),
      LoanInterestRate: new FormControl(''),
      LoanCategoryCode: new FormControl(''),
      LoanCategory: new FormControl('0'),
      LoanExpDate: new FormControl(''),
      LoanPurposeCode:new FormControl(''),
      LoanPurpose: new FormControl('0'),
      LoanInterestCalMethodCode:new FormControl(''),
      LoanInterestCalMethod: new FormControl('0'),
      LoanSuretyMemNo: new FormControl(''),
      AccPeriod: new FormControl(''),
      StepsOfLoan: new FormControl(''),
      LoanPerformance: new FormControl(''),
      TotalDepAmount: new FormControl(''),

      LoanNoInstallment: new FormControl(''),
      LoanInstallmentAmount: new FormControl(''),
      LoanLastInstallmentAmount: new FormControl(''),
      LoanFirstInstallmentdate: new FormControl(''),
      LoanGracePeriod:new FormControl('')
    });
  }

  public onAccountTypeChange(value:number):void{
    this.loanAppEventService.setAccountType(value);
  }

  public onLoanPurposeChange(value:number):void{
    this.loanAppEventService.setLoanPurpose(value);
  }

  public onLoanCalMethodChange(value:number):void{
    this.loanAppEventService.setLoanCalMethod(value);
  }

  public onCreate():void{

  }

}
