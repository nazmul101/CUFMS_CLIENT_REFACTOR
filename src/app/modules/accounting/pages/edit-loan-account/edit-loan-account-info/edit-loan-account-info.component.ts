import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormGroup, FormGroupDirective } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { first, takeUntil } from 'rxjs/operators';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { LoanApplicationService } from 'src/app/services/loan-application.service';
import { LoanAccountTypeViewModel, LoanApplicationInputHelp, LoanMemberViewModel, ShareGuarantorDetailsModel } from '../../../models/loan-application.model';
import { LoanApplicationEventService } from '../../../services/loan-application-event-service';
import { EditLoanAccountService } from 'src/app/services/edit-loan-account.service';
import { IdDescription } from 'src/app/interfaces/id-description';
import { AccNoDataModel, AccTypeDataDropDown, AccTypeDataModel, EditLoanAccLoadModel, MemberNoDataModel } from '../../../models/edit-loan-account.model';


@Component({
  selector: 'app-edit-loan-account-info',
  templateUrl: './edit-loan-account-info.component.html',
  styleUrls: ['./edit-loan-account-info.component.css']
})
export class EditLoanAccountInfoComponent implements OnInit {
  @Output() callParentFunction:EventEmitter<any> = new EventEmitter<any>();
  @Output() parentFunctionShare:EventEmitter<any> = new EventEmitter<any>();
  @Input() formGroupName: string;
  public inputHelpData:LoanApplicationInputHelp=new LoanApplicationInputHelp();
  editLoanAccountForm: FormGroup;
  private loanAppEventService: LoanApplicationEventService;
  private destroy$: Subject<void> = new Subject<void>();
  public hideShowModel={ShowCorrAccNo:false,ShowInstallment:false,ShowLoanGraceMonth:false,ShowPeriod:true};
  public accountTypeDetails:LoanAccountTypeViewModel=new LoanAccountTypeViewModel();
  public memberDetails: LoanMemberViewModel=new LoanMemberViewModel();
  public shareDataList:ShareGuarantorDetailsModel[] = [];
  public shareGuaranteeMonth: number;
  public shareGuranteeNo:number;
  public shareAmountNow:number = 0;
  
  EditLoanAccLoadData:EditLoanAccLoadModel = new EditLoanAccLoadModel();
  LoanCalculationEnum: IdDescription[] = [];
  YesNoEnum: IdDescription[] = [];
  AccTypeDataDropDown: AccTypeDataDropDown[] = [];
  MemberNoData: MemberNoDataModel = new MemberNoDataModel();
  AccNoDropdown:number[]=[];
  AccNoData: AccNoDataModel = new AccNoDataModel();
  AccTypeData: AccTypeDataModel = new AccTypeDataModel();

  constructor(
    private rootFormGroup: FormGroupDirective,
    private applicationService: LoanApplicationService,
    private editAccountService: EditLoanAccountService,
    private spinner: NgxSpinnerService,
    private modalService: NgbModal,
    private toaster: ToastrService
  ) { }

  ngOnInit(): void {
    this.editLoanAccountForm = this.rootFormGroup.control.get(this.formGroupName) as FormGroup;
    this.pageLoadData();
    //this.setDefaultOptions();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  pageLoadData(){
    this.spinner.show();
    this.editAccountService.editLoanAccLoadData().pipe(first()).subscribe((x:any)=>{
      this.spinner.hide();
      console.log(x);
      this.LoanCalculationEnum = x.LoanCalculationEnum;
      this.YesNoEnum = x.YesNoEnum;
      this.EditLoanAccLoadData.OpenDate = x.OpenDate;
      this.EditLoanAccLoadData.ProcDate = x.ProcDate;
      this.editLoanAccountForm.controls['OpenDate'].setValue(x.OpenDate);
    });
  }
  onMemberNoChange(){
    console.log(this.editLoanAccountForm.value.MemberNo);
    this.spinner.show();
    this.editAccountService.editLoanAccMemNoChangeData(this.editLoanAccountForm.value.MemberNo).pipe(first()).subscribe((x:any)=>{
      this.spinner.hide();
      console.log(x);
      this.AccTypeDataDropDown = x.AccTypeData;
      this.MemberNoData = this.editAccountService.setMemberNoData(x);
    })
  }

  private setDefaultOptions():void{
    this.spinner.show();
    this.applicationService.GetInputHelp().pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.inputHelpData = data;
      console.log("input help", data);
      this.editLoanAccountForm.controls['ApplicationDate'].setValue(data.ApplicationDate);
      this.loanAppEventService=new LoanApplicationEventService(this.editLoanAccountForm,this.inputHelpData);
      this.spinner.hide();
    });
  }

  onAccountTypeChange(event:any){
    console.log(event.target.value);
    let selectedCode = this.AccTypeDataDropDown.find(x=>x.AccType==event.target.value);
    if(selectedCode){
      this.editLoanAccountForm.controls['AccountType'].setValue(event.target.value);
      let data = {
        MemType:this.MemberNoData.MemType,
        MemNo:this.editLoanAccountForm.value.MemberNo,
        AccType:this.editLoanAccountForm.value.AccountType, 
      }
      this.spinner.show();
      this.editAccountService.editLoanAccTypeChangeData(data).pipe(first()).subscribe((x:any)=>{
        this.spinner.hide();
        console.log(x);
        this.AccNoDropdown = x.AccountNo;
        this.AccNoData = this.editAccountService.setLoanAccTypeChangeData(x);
      });
    }
    else{
      this.toaster.error("Not Allowed Open an Account","Error");
    }
  }

  onAccountNoChange(event:any){
    console.log(event.target.value);
    let data = {
      AccountNo: event.target.value,
      AccType: this.editLoanAccountForm.value.AccountType,
      MemberNo: this.editLoanAccountForm.value.MemberNo,
    }
    this.editAccountService.editLoanAccNoChangeData(data).pipe(first()).subscribe((x:any)=>{
      console.log(x);
      this.AccTypeData = this.editAccountService.setAccTypeData(x);
      this.setFormData();
    });
  }
  setFormData(){
    this.editLoanAccountForm.controls['Status'].setValue(this.AccTypeData.Stat);
    this.editLoanAccountForm.controls['LedgerBalance'].setValue(this.AccTypeData.Balance);
    this.editLoanAccountForm.controls['SanctionDate'].setValue(this.AccTypeData.SancDate);
    this.editLoanAccountForm.controls['DisbursementDate'].setValue(this.AccTypeData.DisbDate);
    this.editLoanAccountForm.controls['SanctionAmount'].setValue(this.AccTypeData.SancAmount);
    this.editLoanAccountForm.controls['LoanExpiryDate'].setValue(this.AccTypeData.LoanExpiryDate);
    this.editLoanAccountForm.controls['LoanGraceMonth'].setValue(this.AccTypeData.LoanGrace);
    this.editLoanAccountForm.controls['DisburesementAmount'].setValue(this.AccTypeData.DisbAmount);
    this.editLoanAccountForm.controls['LastTransactionDate'].setValue(this.AccTypeData.LastTrnDate);
    this.editLoanAccountForm.controls['NoOfInstallment'].setValue(this.AccTypeData.NoInstl);
    this.editLoanAccountForm.controls['InterestRate'].setValue(this.AccTypeData.IntRate);
    this.editLoanAccountForm.controls['InstallmentAmount'].setValue(this.AccTypeData.InstlAmount);
    this.editLoanAccountForm.controls['LoanCalMethod'].setValue(this.AccTypeData.LoanCalMethod);
    this.editLoanAccountForm.controls['LastInstallmentAmount'].setValue(this.AccTypeData.LastInstlAmount);
    this.editLoanAccountForm.controls['FirstInstallmentDate'].setValue(this.AccTypeData.FirstInstlDt);
    this.editLoanAccountForm.controls['SecondInstallmentDate'].setValue(this.AccTypeData.SecondInstlDt);
    this.editLoanAccountForm.controls['CurrentEffectingDate'].setValue(this.AccTypeData.EffectDate);
    this.editLoanAccountForm.controls['NextEffectingDate'].setValue(this.AccTypeData.NextEffectDate);
    this.editLoanAccountForm.controls['ODIntPostDate'].setValue(this.AccTypeData.ODIntDate);
    this.editLoanAccountForm.controls['DueODInterestAmt'].setValue(this.AccTypeData.ODIDueIntAmt);
    this.editLoanAccountForm.controls['ODPeriod'].setValue(this.AccTypeData.Period);
    this.editLoanAccountForm.controls['LoanSuretyMemberNo'].setValue(this.AccTypeData.SuretyMemNo);
    this.editLoanAccountForm.controls['CurrPrincipalDue'].setValue(this.AccTypeData.DuePrinc);
    this.editLoanAccountForm.controls['CurrInterestDue'].setValue(this.AccTypeData.DueInt);
    this.editLoanAccountForm.controls['CorrAccountNo'].setValue(this.AccTypeData.CorrAccNo);
    this.editLoanAccountForm.controls['AutoTrfCorrAC'].setValue(this.AccTypeData.AutoTrf);
    this.editLoanAccountForm.controls['OldAccountNo'].setValue(this.AccTypeData.OldAccNo);
    this.editLoanAccountForm.controls['SMSService'].setValue(this.AccTypeData.SMSService);
    this.editLoanAccountForm.controls['RepatePaid'].setValue(this.AccTypeData.RebatePaid);
    this.AccNoData.FirstInstlDtVisible = this.AccTypeData.FirstInstlDtVisible;
    this.AccNoData.SecondInstlDtVisible = this.AccTypeData.SecondInstlDtVisible;
  }
  // public onAccountTypeChange(value:number):void{
  //   this.spinner.show();
  //   this.loanAppEventService.setAccountType(value);
  //   this.applicationService.GetLoanAccountTypeDetails(value).pipe(takeUntil(this.destroy$)).subscribe(data => {
  //     this.spinner.hide();
  //     this.accountTypeDetails=data;
  //     console.log("loan acc type details", data);
  //     var accountTypeTitle = this.inputHelpData.AccountTypeList.filter(item=> item.Id==value);
  //     localStorage.setItem('accountTypeTitle',JSON.stringify(accountTypeTitle[0].Description));
  //     this.applicationService.setShareData(data);
  //     if(!data.Success){
  //       this.toaster.warning(data.Message);
  //       return;
  //     }
  //     this.hideShowModel.ShowCorrAccNo=data.ShowCorrAccNo;
  //     this.hideShowModel.ShowInstallment=data.ShowInstallment;
  //     this.hideShowModel.ShowLoanGraceMonth=data.ShowLoanGraceMonth;
  //     this.hideShowModel.ShowPeriod=data.ShowPeriod;
  //     this.shareGuaranteeMonth = data.ShareGuaranteeMonth;
  //     this.shareGuranteeNo = data.ShareGuaranteeNo;
  //     this.loanAppEventService.setAccountTypeDetails(data);
  //     this.memberDetails=new LoanMemberViewModel();
  //   });
  // }

  public onLoanPurposeChange(value:number):void{
    this.loanAppEventService.setLoanPurpose(value);
  }

  public onLoanCalMethodChange(value:number):void{
    this.loanAppEventService.setLoanCalMethod(value);
  }

  // public onMemberNoChange():void{
  //   var fValue=this.loanInfoForm.value;
  //   if(fValue.LoanAccountTypeCode.length<=0){
  //     this.toaster.warning('Please Select Loan A/C Type!');
  //     this.loanInfoForm.controls['LoanMemberNo'].setValue('');
  //     return;
  //   }

  //   this.spinner.show();
  //   this.applicationService.GetLoanMemberDetails(fValue.LoanMemberNo,fValue.LoanAccountTypeCode,this.shareGuranteeNo,this.shareGuaranteeMonth).pipe(takeUntil(this.destroy$)).subscribe(data => {
  //     if(data.ShareGuarantorData!=null){
  //       this.applicationService.changeLoanMemberNo(data.ShareGuarantorData);
  //       this.applicationService.changeTotalShare(Number(data.ShareGuarantorData[0].ShareAmount));
  //       this.shareDataList.push(data.ShareGuarantorData);
  //       if(this.shareAmountNow!=0){
  //         let sendData = {
  //           singleValue:1,
  //           Data:this.shareAmountNow * -1,
  //         }
  //         this.callParentFunction.emit(sendData);
  //       }
  //       this.shareAmountNow = Number(data.ShareGuarantorData[0].ShareAmount);
  //       let sendData = {
  //         singleValue:0,
  //         Data:data.ShareGuarantorData,
  //       }
  //       this.callParentFunction.emit(sendData);
  //     }
  //     else{
  //       this.toaster.warning(data.ShareGuarantorData.Message);
  //     }
  //     this.loanAppEventService.setLoanMemberDetails(data);
  //     this.memberDetails=data;
  //     this.hideShowModel.ShowCorrAccNo=data.ShowCorrAccNo;
  //     if(!data.Success){
  //       this.toaster.warning(data.Message);
  //     }
  //     this.spinner.hide();
  //   });

  // }

private getCreateModel():any{
  var fValue=this.editLoanAccountForm.value;
  fValue.AccountClassId=this.accountTypeDetails.AccTypeClass;
  fValue.MemType=this.memberDetails.MemType;
  fValue.DepositMode=this.accountTypeDetails.AccDepositMode;
  fValue.GraceFlag=this.accountTypeDetails.GraceFlag;
  return fValue;
}

  public onLoanAmountEvent():void{
    this.spinner.show();
    this.applicationService.CalculateInstallmentDetails(this.getCreateModel()).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.loanAppEventService.setLoanDetails(data);
      console.log("calculate installment details", data);
      if(!data.Success){
        this.toaster.warning(data.Message);
      }
      this.spinner.hide();
    });
  }

  public onLoanNoEvent():void{
    this.spinner.show();
    this.applicationService.CalculateByNoOfLoan(this.getCreateModel()).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.loanAppEventService.setDetailsByInstallmentNo(data);
      console.log("calculate by no of loan", data);
      if(!data.Success){
        this.toaster.warning(data.Message);
      }
      this.spinner.hide();
    });
  }

  public onSuretyMemberNo():void{
    this.applicationService.GetMemberByMemNo(this.editLoanAccountForm.value.LoanSuretyMemNo).pipe(takeUntil(this.destroy$)).subscribe(data => {
      this.loanAppEventService.setSuretyMemberName(data);
      console.log("get member by mem no", data);
    });
  }


}
