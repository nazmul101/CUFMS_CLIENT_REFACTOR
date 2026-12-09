import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoanApplicationService } from 'src/app/services/loan-application.service';
import { LoanApplicationCreateModel } from '../../models/loan-application.model';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Router } from '@angular/router';
import { EditLoanAccountService } from 'src/app/services/edit-loan-account.service';
import { EditLoanAccFullUpdateModel } from '../../models/edit-loan-account.model';
import { DatePipe } from '@angular/common';


@Component({
    selector: 'app-edit-loan-account',
    templateUrl: './edit-loan-account.component.html',
    styleUrls: ['./edit-loan-account.component.css', '../_loan-maintenance.css', './_edit-loan.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class EditLoanAccountComponent implements OnInit {
  showOtherComponent:boolean = false;
  loanApplicationForm:UntypedFormGroup;
  totalGuaranty:number = 0;
  newLoanApplication: LoanApplicationCreateModel;
  private destroy$: Subject<void> = new Subject<void>();
  constructor(
    private fb: UntypedFormBuilder,
    private toaster: ToastrService,
    private spinner: NgxSpinnerService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private applicationService: LoanApplicationService,
    private editAccountService: EditLoanAccountService,
    private router: Router,
    public datepipe: DatePipe,
  ) { }


  ngAfterViewChecked(): void {
    this.changeDetectorRef.detectChanges();
  }

  ngOnInit(): void {
      this.initializeForm();
  }

  private initializeForm() {
    this.loanApplicationForm = this.fb.group({
      editLoanAccountForm: this.fb.group({
          MemberNo: new UntypedFormControl(''),
          AccountType: new UntypedFormControl('0'),
          WeeklyDay: new UntypedFormControl('0'),
          AccountNo:new UntypedFormControl('0'),
          Status: new UntypedFormControl(''),
          OpenDate: new UntypedFormControl(''),
          LedgerBalance:new UntypedFormControl(''),
          SanctionDate:new UntypedFormControl(''),
          LoanGraceMonth:new UntypedFormControl(''),
          DisbursementDate: new UntypedFormControl(''),
          SanctionAmount:new UntypedFormControl(''),
          LoanExpiryDate: new UntypedFormControl(''),
          DisburesementAmount: new UntypedFormControl(''),
          LastTransactionDate: new UntypedFormControl(''),
          NoOfInstallment: new UntypedFormControl(''),
          InterestRate: new UntypedFormControl(''),
          InstallmentAmount:new UntypedFormControl(''),
          LoanCalMethod: new UntypedFormControl('0'),
          LastInstallmentAmount:new UntypedFormControl(''),
          FirstInstallmentDate: new UntypedFormControl(''),
          SecondInstallmentDate: new UntypedFormControl(''),
          CurrentEffectingDate: new UntypedFormControl(''),
          NextEffectingDate: new UntypedFormControl(''),
          ODIntPostDate:new UntypedFormControl(''),
          DueODInterestAmt: new UntypedFormControl(''),
          ODPeriod: new UntypedFormControl(''),
          LoanSuretyMemberNo: new UntypedFormControl(''),
          CurrPrincipalDue: new UntypedFormControl(''),
          CurrInterestDue: new UntypedFormControl(''),
          CorrAccountNo: new UntypedFormControl(''),
          AutoTrfCorrAC: new UntypedFormControl(false),
          OldAccountNo: new UntypedFormControl(''),
          SMSService: new UntypedFormControl('0'),
          RebatePaid:new UntypedFormControl('1'),
          MemberType: new UntypedFormControl(''),
          LoanFirstInstlDt: new UntypedFormControl(''),
          LoanSecondInstlDt: new UntypedFormControl(''),
          AccCorrType: new UntypedFormControl(''),
          ProcDate: new UntypedFormControl(''),
          EffectDate: new UntypedFormControl(''),
          PaidPrincAmt: new UntypedFormControl(''),
          PaidIntAmt: new UntypedFormControl(''),
          ID: new UntypedFormControl(''),
          LoanAppNo: new UntypedFormControl(''),
          AtyClass: new UntypedFormControl(''),
          LoanSuretyMemberType: new UntypedFormControl(''),
        }),
      shareGuarantorInfo: this.fb.group({
        DataShareList: [],
        TotalShareGuarantorAmount: new UntypedFormControl(''),
      }),
      depositGuarantorInfo: this.fb.group({
        DataDepositList:[],
        TotalDepositGuarantorAmount: new UntypedFormControl(''),
      }),
      propertyGuarantorInfo: this.fb.group({
        DataPropertyList:[],
        TotalPropertyGuarantorAmount: new UntypedFormControl(''),
      })
    });
  }


  public onCreate():void{

    var fv=this.loanApplicationForm.value.editLoanAccountForm;
    console.log('this is fv value',fv);
    if(fv.MemberNo==""||fv.AccountType==0||fv.AccountNo==0){
      alert("Please fillup all the required filed.");
    }
    else{
      this.spinner.show();
      var data = new EditLoanAccFullUpdateModel();
      data = this.editAccountService.UpdateDataSet(fv);
      console.log(data);
      this.editAccountService.UpdateData(data).pipe(takeUntil(this.destroy$)).subscribe((x:any)=>{
        this.spinner.hide();
        if(x==1){
          alert("Data Updated Successfully.");
          location.reload();
        }
        else{
          alert("Data did not updated.");
        }
        this.spinner.hide();
      });
    }
    
    // this.newLoanApplication = this.newLoanApplicationService.setNewLoanApplication(fv);    
    // console.log(this.newLoanApplication);
    // if(confirm("Are you you want to submit information?")){
    //   this.applicationService.Insert(this.newLoanApplication).pipe(takeUntil(this.destroy$)).subscribe(data=>{
    //     if(data.Success){
    //       this.toaster.success(data.Message + data.LastApplicationNo, "Success");
    //       this.ngOnInit();
    //     }
    //     else{
    //       this.toaster.error(data.Message, "Error");
    //     }
    //   });
    // }
    
  }

  parentFunction(data){
    this.showOtherComponent = true;
    if(data.singleValue==0){
      this.loanApplicationForm.value.shareGuarantorInfo.DataShareList = data.Data;
      this.loanApplicationForm.value.TotalShareGuarantorAmount = (data.Data.Length!=undefined && data.Data.Length!=0)?data.Data[0].ShareAmount:0;
    }
    else{
      this.totalGuaranty+=Number(data.Data);
      //this.loanApplicationForm.controls['TotalGaurantyAmount'].setValue(this.totalGuaranty);
    }
  }

  exitPage(){
    this.router.navigate(['accounting/']);
  }

}


