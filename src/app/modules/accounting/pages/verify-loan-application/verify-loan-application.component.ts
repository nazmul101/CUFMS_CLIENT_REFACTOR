import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { first, takeUntil } from 'rxjs/operators';
import { ReportCommonModel, ReportKeyValue } from 'src/app/Models/report-common.model';
import { HouseKeepingService } from 'src/app/modules/house-keeping/house-keeping.service';
import { MemberVerifyCode, MemberRejectedCode } from 'src/app/modules/Models/HoseKeepingModel';
import { ReportCommonService } from 'src/app/services/report-common.service';
import { environment } from 'src/environments/environment';
import { SelectedLoanGetModel } from '../../models/verify-loan-application.model';
import { VerifyMemberApplicationService } from '../../services/verify-member-application.service';
import { VerifyNewLoanApplicationService } from '../../services/verify-new-loan-application.service';

@Component({
  selector: 'app-verify-loan-application',
  templateUrl: './verify-loan-application.component.html',
  styleUrls: ['./verify-loan-application.component.css']
})
export class VerifyLoanApplicationComponent implements OnInit {


  memberVerifyForm: FormGroup;
  dataList: MemberVerifyCode[] = [];
  RdataList: MemberRejectedCode[] = [];
  applicationList = [];
  displayVerifyData: boolean = false;
  displayRejectData: boolean = false;
  ApplicationNoVerify: any;
  ApplicationNoReject: any;

  BranchCodeDropDown: any[]=[];
  BranchNoVisible: boolean = false;
  CashCode: number;
  IDName: string;
  ProcDate: string;
  RejectCodeDropDown: any[]=[];
  UnitNoVisible: boolean = false;
  UserLevel: number;
  UserPermission: number;
  VerifyCodeDropDown:any[] = [];
  VerifyDataList: any[] = [];
  UserLoanAccountData: any[] = [];
  SelectedLoanData: SelectedLoanGetModel = new SelectedLoanGetModel();
  private destroy$: Subject<void> = new Subject<void>();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  constructor(
    private verifyMemberApplicationService: VerifyMemberApplicationService,
    private verifyLoanApplicationService: VerifyNewLoanApplicationService, 
    private spinner: NgxSpinnerService, 
    private toastr: ToastrService,
    private aService: ReportCommonService,
    private sanitizer: DomSanitizer
    ) { }

  ngOnInit(): void {
    this.getLoanApplicationData();
    this.initializeForm();
    this.displayRejectData = false;
    this.displayVerifyData = false;
  }
  private initializeForm() {
    this.memberVerifyForm = new FormGroup({
      selectedVerifyCode: new FormControl("0"),
      selectedRejectCode: new FormControl("0"),
      stepOfLoan: new FormControl(""),
      previousPerformence: new FormControl(""),
      totalDeposit: new FormControl(""),
      verifyAmount: new FormControl(""),
      noOfInstallment: new FormControl(""),
      installmentAmount: new FormControl(""),
      lastInstallmentAmount: new FormControl(""),
      description: new FormControl(""),
      applicationNo: new FormControl(""),
      accountType: new FormControl(""),
    });
  }

  // Get Member Application information 

  getLoanApplicationData = () => {
    this.spinner.show();
    this.verifyLoanApplicationService.getLoanApplicationInfo().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log(x);
      this.BranchCodeDropDown = x.BranchCodeDropDown;
      this.BranchNoVisible = x.BranchNoVisible;
      this.CashCode = x.CashCode;
      this.IDName = x.IDName;
      this.ProcDate = x.ProcDate;
      this.RejectCodeDropDown = x.RejectCodeDropDown;
      this.UnitNoVisible = x.UnitNoVisible;
      this.UserLevel = x.UserLevel;
      this.UserPermission = x.UserPermission;
      this.VerifyCodeDropDown = x.VerifyCodeDropDown;
      this.VerifyDataList = x.VerifyDataList;
    }, err => {
      this.spinner.hide();
    })
  }



  // Show Verify Application Screen 
  displayVerifyOption(event: any) {
    console.log(event);
    this.initializeForm();
    this.spinner.show();
    this.verifyLoanApplicationService.getSelectDataInfo(event).pipe(first()).subscribe((x:any)=>{
      console.log(x);
      this.SelectedLoanData = x;
      this.memberVerifyForm.controls['stepOfLoan'].setValue(x.StepOfLoan);
      this.memberVerifyForm.controls['previousPerformence'].setValue(x.PreviousPerformence);
      this.memberVerifyForm.controls['totalDeposit'].setValue(x.TotalDeposit);
      this.memberVerifyForm.controls['verifyAmount'].setValue(x.SacnAmount);
      this.memberVerifyForm.controls['noOfInstallment'].setValue(x.NoOfInstallment);
      this.memberVerifyForm.controls['installmentAmount'].setValue(x.InstallmentAmount);
      this.memberVerifyForm.controls['lastInstallmentAmount'].setValue(x.LastInstallmentAmount);
      this.memberVerifyForm.controls['applicationNo'].setValue(event.LoanApplicationNo);
      this.memberVerifyForm.controls['accountType'].setValue(event.AccType);
      this.spinner.hide();
      this.UserLoanAccountData = x.UserLoanAccountData;
    })
    this.displayVerifyData = true;
    this.displayRejectData = false;
  }

  // Close Verify Application Screen 
  closeVerifyOption() {
    this.displayVerifyData = false;
  }
  // Member Verify data pass 
  verifyInfo() {
    if(this.memberVerifyForm.value.selectedVerifyCode==0){
      this.toastr.warning('Please select verify type.!');
    }
    else{
      let data = {
        ApplicationNo: this.memberVerifyForm.value.applicationNo,
        SancAmount: this.memberVerifyForm.value.verifyAmount,
        NoteNo: this.memberVerifyForm.value.selectedVerifyCode,
        NoteDesc: this.memberVerifyForm.value.description,
        NoOfInstallment: this.memberVerifyForm.value.noOfInstallment,
        InstallmentAmount: this.memberVerifyForm.value.installmentAmount,
        LastInstallmentAmount: this.memberVerifyForm.value.lastInstallmentAmount,
      }
      this.spinner.show();
      this.verifyLoanApplicationService.VerifyLoanApplication(data).pipe(first()).subscribe((x:any)=>{
        if(x==0){
          this.toastr.error('Application didn\'t verified..!');
        }
        else{
          this.toastr.success('Application verified successfully..!');
          this.displayVerifyData = false;
          this.ngOnInit();
        }
        this.spinner.hide();
      })
    }
  }

  // Member Verify API Calling 
  verifyMemberApplication(data) {
    this.spinner.show();
    this.verifyMemberApplicationService.verifyMember(data).pipe(first()).subscribe((x: any[]) => {
      this.initializeForm();
      this.spinner.hide();
      this.toastr.success("Verifiyed Application No " + this.ApplicationNoVerify, "Success");
    }, err => {
      this.spinner.hide();
    });
  }



  // Show Reject Application Screen 
  displayRejectOption(event: any) {
    this.initializeForm();
    this.displayRejectData = true;
    this.displayVerifyData = false;
    this.memberVerifyForm.controls['applicationNo'].setValue(event.LoanApplicationNo);
  }
  // Close Reject Application Screen 
  closeRejectOption() {
    this.displayRejectData = false;
  }

  // Member Reject data pass 
  rejectInfo() {
    if(this.memberVerifyForm.value.selectedRejectCode==0){
      this.toastr.warning('Please select reject type.!');
    }
    else{
      let data = {
        NoteNo: this.memberVerifyForm.value.selectedRejectCode,
        NoteDesc: this.memberVerifyForm.value.description,
        ApplicationNo: this.memberVerifyForm.value.applicationNo,
      }
      this.spinner.show();
      this.verifyLoanApplicationService.RejectLoanApplication(data).pipe(first()).subscribe((x:any)=>{
        if(x==0){
          this.toastr.error('Application didn\'t rejected..!');
        }
        else{
          this.toastr.success('Application rejected successfully..!');
          this.ngOnInit();
        }
        this.spinner.hide();
      })
    }
  }


  verifyAmountChange(){
    if(this.memberVerifyForm.value.verifyAmount==""){
      this.toastr.warning('Please enter a valid verify Amount.');
      this.memberVerifyForm.controls['verifyAmount'].setValue(this.SelectedLoanData.SacnAmount);
    }
    else if(this.memberVerifyForm.value.verifyAmount>this.SelectedLoanData.SacnAmount){
      this.toastr.warning('Invalid Sanction Amount.');
      this.memberVerifyForm.controls['verifyAmount'].setValue(this.SelectedLoanData.SacnAmount);
    }
    else{
      let data = {
        SancAmount: this.memberVerifyForm.value.verifyAmount,
        AccountType: this.memberVerifyForm.value.accountType,
        NoOfInstallment: this.memberVerifyForm.value.noOfInstallment
      }
      this.spinner.show();
      this.verifyLoanApplicationService.SancAmountChangeData(data).pipe(first()).subscribe((x:any)=>{
        this.memberVerifyForm.controls['installmentAmount'].setValue(x.InstallmentAmount);
        this.memberVerifyForm.controls['lastInstallmentAmount'].setValue(x.LastInstallmentAmount);
        this.spinner.hide();
      })
    }
  }

  noOfInstallmentChange(){
    if(this.memberVerifyForm.value.noOfInstallment==""){
      this.toastr.warning('Please enter a valid No of Installment.');
      this.memberVerifyForm.controls['verifyAmount'].setValue(this.SelectedLoanData.SacnAmount);
    }
    else{
      let data = {
        SancAmount: this.memberVerifyForm.value.verifyAmount,
        AccountType: this.memberVerifyForm.value.accountType,
        NoOfInstallment: this.memberVerifyForm.value.noOfInstallment
      }
      this.spinner.show();
      this.verifyLoanApplicationService.SancAmountChangeData(data).pipe(first()).subscribe((x:any)=>{
        this.memberVerifyForm.controls['installmentAmount'].setValue(x.InstallmentAmount);
        this.memberVerifyForm.controls['lastInstallmentAmount'].setValue(x.LastInstallmentAmount);
        this.spinner.hide();
      })
    }
  }

  installmentAmountChange(){
    var check = Number(this.memberVerifyForm.value.verifyAmount) - (Number(this.memberVerifyForm.value.installmentAmount)*(Number(this.memberVerifyForm.value.noOfInstallment)-1));
    if(check<0){
      this.toastr.error('Invalid Installment Amount.!');
      this.memberVerifyForm.controls['installmentAmount'].setValue(this.SelectedLoanData.InstallmentAmount);
    }else{
      this.memberVerifyForm.controls['lastInstallmentAmount'].setValue(check);
    }
  }
  private setParameter(event: any): void {
    this.reportModel.ReportName = 'ApproveLoanApplication';

    //var fValue = this.LoanReturnScheduleForm.value;
    this.reportModel.Values = [];
    this.reportModel.Values.push(
      new ReportKeyValue('LoanApplicationDate', event.LoanApplicationDate)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('LoanApplicationNo', event.LoanApplicationNo)
    );
    this.reportModel.Values.push(new ReportKeyValue('AccType', event.AccType));
    this.reportModel.Values.push(
      new ReportKeyValue('AccTypeDescription', event.AccTypeDescription)
    );
    this.reportModel.Values.push(new ReportKeyValue('InputBy', event.InputBy));
    this.reportModel.Values.push(
      new ReportKeyValue('LoanApplicationAmt', event.LoanApplicationAmt)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('LoanIntRate', event.LoanIntRate)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('LoanTotGuarantorAmt', event.LoanTotGuarantorAmt)
    );
    this.reportModel.Values.push(new ReportKeyValue('MemNo', event.MemNo));
    this.reportModel.Values.push(new ReportKeyValue('MemType', event.MemType));
  }

  public getReportToken = (event: any) => {
    console.log(event);
    // let mNo = this.PrevTransTransferListForm.controls['MemNo'].value;
    // console.log(mNo);
    // if (mNo === '') {
    //   this.toastr.error('Please Input Member!', 'Error');
    // } else {
    this.spinner.show();
    this.setParameter(event);
    //this.spinner.show();
    this.displayIFrame = true;
    console.log(this.reportModel);
    this.aService
      .getReportToken(this.reportModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (x) => {
          this.setIframe(x);
          this.spinner.hide();
        },
        (err) => {
          this.spinner.hide();
        }
      );
    // }
  };
  private setIframe = (x: any) => {
    var frame = document.querySelector('iframe');
    frame.contentWindow.postMessage('message', '*');

    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(iFramePath);
  };

}
