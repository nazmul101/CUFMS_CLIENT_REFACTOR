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
  
  constructor(private applicationService: LoanApplicationService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService) {
  }

  ngOnInit(): void {
    this.initializeForm();
    this.spinner.show();
    this.applicationService.getInputHelp().pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.inputHelpData = data;
      this.loanApplicationForm.controls['ApplicationDate'].setValue(data.ApplicationDate);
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
    new LoanApplicationEventService(this.loanApplicationForm,this.inputHelpData).setAccountType(value);
  }

  public onLoanPurposeChange(value:number):void{
    new LoanApplicationEventService(this.loanApplicationForm,this.inputHelpData).setLoanPurpose(value);
  }


  public onCreate():void{

  }

}
