import { Component, OnInit,AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-new-loan-application',
  templateUrl: './new-loan-application.component.html',
  styleUrls: ['./new-loan-application.component.css']
})
export class NewLoanApplicationComponent implements OnInit, AfterViewChecked {
  module:string = "1";
  loanApplicationForm:FormGroup;

  constructor(private fb: FormBuilder,
    private toaster: ToastrService,
    private spinner: NgxSpinnerService,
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
                LoanAccountTypeCode:new FormControl('', [Validators.required]),
                LoanAccountType: new FormControl('0'),
                LoanAccCorrType: new FormControl(null), //as a hidden for correct account type get
                CorrAccountNo:new FormControl(''),
                CorrAccountTitle:new FormControl(''),
                IsAutoTrfCorrAccount:new FormControl(false),
                LoanMemberNo: new FormControl('',[Validators.required]),
                LoanMemberName:new FormControl('', [Validators.required]),
                LoanApplicationAmount: new FormControl('', [Validators.required]),
                LoanInterestRate: new FormControl(''),
                LoanCategoryCode: new FormControl('1'),
                LoanCategory: new FormControl('1'),
                LoanExpDate: new FormControl(''),
                LoanPurposeCode:new FormControl(''),
                LoanPurpose: new FormControl('0'),
                LoanInterestCalMethodCode:new FormControl('1'),
                LoanInterestCalMethod: new FormControl('1'),
                LoanSuretyMemNo: new FormControl(''),
                LoanSuretyMemName:new FormControl(''),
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
    if (this.loanApplicationForm.invalid){
      this.toaster.warning('Please fill all the required field!');
      return;
    }
    var fv=this.loanApplicationForm.value;
    console.log(fv);
  }

}
