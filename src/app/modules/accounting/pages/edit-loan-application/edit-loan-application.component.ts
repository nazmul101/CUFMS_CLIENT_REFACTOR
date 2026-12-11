import { openReturnScheduleModal } from '../new-loan-application/loan-return-schedule/open-return-schedule';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, UntypedFormControl, Validators } from '@angular/forms';
import { ActivatedRoute, ActivatedRouteSnapshot, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { first, takeUntil } from 'rxjs/operators';
import { EditLoanAccountService } from 'src/app/services/edit-loan-account.service';
import { LoanApplicationService } from 'src/app/services/loan-application.service';
import { EditLoanAccFullUpdateModel } from '../../models/edit-loan-account.model';
import { LoanApplicationCreateModel } from '../../models/loan-application.model';
import { EditLoanApplicationService } from '../../services/edit-loan-application.service';

@Component({
    selector: 'app-edit-loan-application',
    templateUrl: './edit-loan-application.component.html',
    styleUrls: ['./edit-loan-application.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class EditLoanApplicationComponent implements OnInit {
  module:string = "1";
  showOtherComponent:boolean = false;
  loanApplicationForm:UntypedFormGroup;
  totalGuaranty:number = 0;
  newLoanApplication: LoanApplicationCreateModel;
  private destroy$: Subject<void> = new Subject<void>();
  constructor(
    private modalService: NgbModal,
    private fb: UntypedFormBuilder,
    private toaster: ToastrService,
    private spinner: NgxSpinnerService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private editLoanApplication: EditLoanApplicationService,
    private applicationService: LoanApplicationService,
    private editAccountService: EditLoanAccountService,
    private route: ActivatedRoute,
    private router: Router,
    public datepipe: DatePipe,
  ) { }


  ngAfterViewChecked(): void {
    this.changeDetectorRef.detectChanges();
  }

  getResolvedUrl(route: ActivatedRouteSnapshot): string {
    let url = route.pathFromRoot.map((v) => v.url.map((segment) => segment.toString()).join('/')).join('/');
    const queryParam = route.queryParamMap;
    if (queryParam.keys.length > 0) {
      url += '?' + queryParam.keys.map(key => queryParam.getAll(key).map(value => key + '=' + value).join('&')).join('&');
    }
    return url;
  }
  getModuleName(urlData:any){
    console.log(urlData)
    var result = '';
    for(var i=1;i<urlData.length;i++){
      if(urlData[i]=='/') return result;
      result+=urlData[i];
    }
  }
  ngOnInit(): void {
      this.initializeForm();
      var urlData = this.getResolvedUrl(this.route.snapshot);
      urlData = this.getModuleName(urlData);
      console.log(urlData)
      if(urlData=='booth') this.module = '3'
      else if(urlData=='accounting') this.module = '1';
  }

  private initializeForm() {
    this.loanApplicationForm = this.fb.group({
      TotalGaurantyAmount : new UntypedFormControl(''),
      loanInfo: this.fb.group({
                ApplicationID: new UntypedFormControl(''),
                ApplicationNo: new UntypedFormControl(''),
                ApplicationDate: new UntypedFormControl(''),
                MemType: new UntypedFormControl('0'),
                LoanAccountTypeCode:new UntypedFormControl('', [Validators.required]),
                LoanAccountType: new UntypedFormControl('0'),
                LoanAccCorrType: new UntypedFormControl(null), //as a hidden for correct account type get
                CorrAccountNo:new UntypedFormControl(''),
                CorrAccountTitle:new UntypedFormControl(''),
                IsAutoTrfCorrAccount:new UntypedFormControl(false),
                OldMemberCheckBox: new UntypedFormControl(false),
                LoanMemberNo: new UntypedFormControl('',[Validators.required]),
                LoanMemberName:new UntypedFormControl('', [Validators.required]),
                LoanApplicationAmount: new UntypedFormControl('', [Validators.required]),
                LoanInterestRate: new UntypedFormControl(''),
                LoanCategoryCode: new UntypedFormControl('1'),
                LoanCategory: new UntypedFormControl('1'),
                LoanExpDate: new UntypedFormControl(''),
                LoanPurposeCode:new UntypedFormControl(''),
                LoanPurpose: new UntypedFormControl('0'),
                LoanInterestCalMethodCode:new UntypedFormControl('1'),
                LoanInterestCalMethod: new UntypedFormControl('1'),
                LoanSuretyMemNo: new UntypedFormControl(''),
                LoanSuretyMemName:new UntypedFormControl(''),
                AccPeriod: new UntypedFormControl(''),
                StepsOfLoan: new UntypedFormControl(''),
                LoanPerformance: new UntypedFormControl(''),
                TotalDepAmount: new UntypedFormControl(''),
                InputBy: new UntypedFormControl('0'),
                ApproveBy: new UntypedFormControl('0'),
                InputByDate: new UntypedFormControl(''),
                ApproveByDate: new UntypedFormControl(''),
                WeeklyDay: new UntypedFormControl(''),

                LoanNoInstallment: new UntypedFormControl(''),
                LoanInstallmentAmount: new UntypedFormControl(''),
                LoanLastInstallmentAmount: new UntypedFormControl(''),
                LoanFirstInstallmentdate: new UntypedFormControl(''),
                LoanGracePeriod:new UntypedFormControl(''),
                AccTypeMode: new UntypedFormControl(''),
                LoanSecondInstallmentdate: new UntypedFormControl(''),
                LoanSuretyMemType: new UntypedFormControl(''),
                DepositMode: new UntypedFormControl(''),
                LoanCalculationMethod: new UntypedFormControl(''),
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

    var fv=this.loanApplicationForm.value.loanInfo;
    console.log('this is fv value',fv);
    if(fv.MemberNo==""||fv.AccountType==0||fv.AccountNo==0){
      alert("Please fillup all the required filed.");
    }
    else if(this.loanApplicationForm.value.TotalGaurantyAmount==0){
      alert("Please add Guarantor Info.");
    }
    else{
      this.spinner.show();
      var data = this.updateDataSet(fv);
      console.log(data);
      this.editLoanApplication.editLoanAppUpdate(data).pipe(first()).subscribe((x:any)=>{
        this.spinner.hide();
        if(x==1){
          alert('Data Updated Successfully.');
          location.reload();
        }
        else{
          alert('Something went wrong.');
        }
      })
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
      this.totalGuaranty+=Number(data.Data);
      this.loanApplicationForm.controls['TotalGaurantyAmount'].setValue(this.totalGuaranty);
    }
    else{
      this.totalGuaranty+=Number(data.Data);
      this.loanApplicationForm.controls['TotalGaurantyAmount'].setValue(this.totalGuaranty);
    }
  }

  exitPage(){
    this.router.navigate(['accounting/']);
  }

  onReturnSchedule(){
    let checkData = this.loanApplicationForm.value;
    console.log(checkData)
    if(checkData.loanInfo.LoanAccountTypeCode!=''){
      if(checkData.loanInfo.LoanAccountTypeCode=='670'){
        alert('Return Schedule is not possible on Credit Celling Loan Type.');
      }
      else{
        if(checkData.loanInfo.LoanApplicationAmount==''){
          alert('Please Input Loan Application Amount');
        }
        else if(checkData.loanInfo.LoanNoInstallment==''){
          alert('Please Input No of Insatallment.');
        }
        else if(checkData.loanInfo.LoanInterestRate==''){
          alert('Please Input Interest Rate.')
        }
        else{
          localStorage.setItem('returnScheduleData',JSON.stringify(this.loanApplicationForm.value.loanInfo));
          openReturnScheduleModal(this.modalService);
        }
      }
    }
    else{
      alert('Please Select Loan A/C Type');
    }

  }

  updateDataSet(x:any){
    let data = {
      ApplicationID: x.ApplicationID,
      LoanApplicationNo: x.ApplicationNo,
      ApplicationDate: x.ApplicationDate,
      MemType: x.MemType,
      LoanAccountType: x.LoanAccountType,
      LoanAccCorrType: x.LoanAccCorrType,
      CorrAccountNo: x.CorrAccountNo,
      CorrAccountTitle:x.CorrAccountTitle,
      LoanMemberNo:x.LoanMemberNo,
      LoanMemberName:x.LoanMemberName,
      LoanApplicationAmount:x.LoanApplicationAmount,
      LoanInterestRate:x.LoanInterestRate,
      LoanCategoryCode:x.LoanCategoryCode,
      LoanExpDate:x.LoanExpDate,
      LoanPurposeCode:x.LoanPurposeCode,
      LoanSuretyMemNo:x.LoanSuretyMemNo,
      LoanSuretyMemName:x.LoanSuretyMemName,
      AccPeriod:x.AccPeriod,
      LoanNoInstallment:x.LoanNoInstallment,
      LoanInstallmentAmount:x.LoanInstallmentAmount,
      LoanLastInstallmentAmount:x.LoanLastInstallmentAmount,
      LoanFirstInstallmentdate:x.LoanFirstInstallmentdate,
      LoanGracePeriod:x.LoanGracePeriod,
      LoanSecondInstallmentdate:x.LoanSecondInstallmentdate,
      LoanSuretyMemType:x.LoanSuretyMemType,
      DepositMode:x.DepositMode,
      LoanCalculationMethod:x.LoanCalculationMethod,
      InputBy:x.InputBy,
      ApproveBy:x.ApproveBy,
      InputByDate:x.InputByDate,
      ApproveByDate:x.ApproveByDate,
      LoanTotGurarantorAmount: this.loanApplicationForm.value.TotalGaurantyAmount,
      AutoTrfFlag:x.IsAutoTrfCorrAccount,
      WeeklyDay: x.WeeklyDay,

    }
    return data;
  }

}
