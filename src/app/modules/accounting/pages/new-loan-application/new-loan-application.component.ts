import { Component, OnInit,AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-new-loan-application',
  templateUrl: './new-loan-application.component.html',
  styleUrls: ['./new-loan-application.component.css']
})
export class NewLoanApplicationComponent implements OnInit, AfterViewChecked {
  module:string = "1";
  loanApplicationForm:FormGroup;

  constructor(private fb: FormBuilder,
    private readonly changeDetectorRef: ChangeDetectorRef) {
  }

  ngAfterViewChecked(): void {
    this.changeDetectorRef.detectChanges();
  }

  ngOnInit(): void {
      this.initializeForm();
  }

  private initializeForm() {
    this.loanApplicationForm = this.fb.group({
      loanInfo: this.fb.group({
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
        }),
      shareGuarantorInfo: this.fb.group({
        MemberNo: new FormControl(''),
        MemberName: new FormControl('')
      }),
      depositGuarantorInfo: this.fb.group({
        MemberNo: new FormControl(''),
        MemberName: new FormControl('')
      }),
      propertyGuarantorInfo: this.fb.group({
        MemberNo: new FormControl(''),
        MemberName: new FormControl('')
      })
    });
  }


  public onCreate():void{
    var fv=this.loanApplicationForm.value;
    console.log(fv);
  }

}
