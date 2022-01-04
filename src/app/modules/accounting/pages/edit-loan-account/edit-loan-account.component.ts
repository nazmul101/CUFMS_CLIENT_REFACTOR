import { Component, OnInit,AfterViewChecked, ChangeDetectorRef, Directive } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoanApplicationService } from 'src/app/services/loan-application.service';
import { LoanApplicationCreateModel, ShareGuarantorDetailsModel } from '../../models/loan-application.model';
import { NewLoanApplicationService } from '../../services/loan-application.service';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-edit-loan-account',
  templateUrl: './edit-loan-account.component.html',
  styleUrls: ['./edit-loan-account.component.css']
})
export class EditLoanAccountComponent implements OnInit {
  loanApplicationForm:FormGroup;
  totalGuaranty:number = 0;
  newLoanApplication: LoanApplicationCreateModel;
  private destroy$: Subject<void> = new Subject<void>();
  constructor(
    private fb: FormBuilder,
    private toaster: ToastrService,
    private spinner: NgxSpinnerService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private applicationService: LoanApplicationService,
    private newLoanApplicationService: NewLoanApplicationService,
    private router: Router
  ) { }


  ngAfterViewChecked(): void {
    this.changeDetectorRef.detectChanges();
  }

  ngOnInit(): void {
      this.initializeForm();
  }

  private initializeForm() {
    this.loanApplicationForm = this.fb.group({
      TotalGaurantyAmount : new FormControl(''),
      editLoanAccountForm: this.fb.group({
          MemberNo: new FormControl(''),
          AccountType: new FormControl('0'),
          WeeklyDay: new FormControl('0'),
          AccountNo:new FormControl('0'),
          Status: new FormControl(''),
          OpenDate: new FormControl(''),
          LedgerBalance:new FormControl(''),
          SanctionDate:new FormControl(''),
          LoanGraceMonth:new FormControl(''),
          DisbursementDate: new FormControl(''),
          SanctionAmount:new FormControl(''),
          LoanExpiryDate: new FormControl(''),
          DisburesementAmount: new FormControl(''),
          LastTransactionDate: new FormControl(''),
          NoOfInstallment: new FormControl(''),
          InterestRate: new FormControl(''),
          InstallmentAmount:new FormControl(''),
          LoanCalMethod: new FormControl('0'),
          LastInstallmentAmount:new FormControl(''),
          FirstInstallmentDate: new FormControl(''),
          SecondInstallmentDate: new FormControl(''),
          CurrentEffectingDate: new FormControl(''),
          NextEffectingDate: new FormControl(''),
          ODIntPostDate:new FormControl(''),
          DueODInterestAmt: new FormControl(''),
          ODPeriod: new FormControl(''),
          LoanSuretyMemberNo: new FormControl(''),
          CurrPrincipalDue: new FormControl(''),
          CurrInterestDue: new FormControl(''),
          CorrAccountNo: new FormControl(''),
          AutoTrfCorrAC: new FormControl('1'),
          OldAccountNo: new FormControl(''),
          SMSService: new FormControl('0'),
          RepatePaid:new FormControl('0'),
        }),
      shareGuarantorInfo: this.fb.group({
        DataShareList: [],
        TotalShareGuarantorAmount: new FormControl(''),
      }),
      depositGuarantorInfo: this.fb.group({
        DataDepositList:[],
        TotalDepositGuarantorAmount: new FormControl(''),
      }),
      propertyGuarantorInfo: this.fb.group({
        DataPropertyList:[],
        TotalPropertyGuarantorAmount: new FormControl(''),
      })
    });
  }


  public onCreate():void{
    if (this.loanApplicationForm.invalid){
      this.toaster.warning('Please fill all the required field!');
      return;
    }
    var fv=this.loanApplicationForm.value;
    console.log('this is fv value',fv);
    this.newLoanApplication = this.newLoanApplicationService.setNewLoanApplication(fv);    
    console.log(this.newLoanApplication);
    if(confirm("Are you you want to submit information?")){
      this.applicationService.Insert(this.newLoanApplication).pipe(takeUntil(this.destroy$)).subscribe(data=>{
        if(data.Success){
          this.toaster.success(data.Message + data.LastApplicationNo, "Success");
          this.ngOnInit();
        }
        else{
          this.toaster.error(data.Message, "Error");
        }
      });
    }
    
  }

  parentFunction(data){
    if(data.singleValue==0){
      this.totalGuaranty+=Number(data.Data[0].ShareAmount);
      this.loanApplicationForm.controls['TotalGaurantyAmount'].setValue(this.totalGuaranty);
      this.loanApplicationForm.value.shareGuarantorInfo.DataShareList = data.Data;
      this.loanApplicationForm.value.TotalShareGuarantorAmount = data.Data[0].ShareAmount;
    }
    else{
      this.totalGuaranty+=Number(data.Data);
      this.loanApplicationForm.controls['TotalGaurantyAmount'].setValue(this.totalGuaranty);
    }
  }

  onReturnSchedule(){
    let checkData = this.loanApplicationForm.value;
    if(checkData.loanInfo.LoanAccountTypeCode!=''){
      if(checkData.loanInfo.LoanAccountTypeCode=='670'){
        this.toaster.warning('Return Schedule is not possible on Credit Celling Loan Type.');
      }
      else{
        if(checkData.loanInfo.LoanApplicationAmount==''){
          this.toaster.warning('Please Input Loan Application Amount');
        }
        else if(checkData.loanInfo.LoanNoInstallment==''){
          this.toaster.warning('Please Input No of Insatallment.');
        }
        else if(checkData.loanInfo.LoanInterestRate==''){
          this.toaster.warning('Please Input Interest Rate.')
        }
        else{
          localStorage.setItem('returnScheduleData',JSON.stringify(this.loanApplicationForm.value));
          const url: string = String(this.router.createUrlTree(['accounting/loan-return-schedule']));
          window.open(url,'_blank');
        }
      }
    }
    else{
      this.toaster.warning('Please Select Loan A/C Type');
    }
    
  }

}


