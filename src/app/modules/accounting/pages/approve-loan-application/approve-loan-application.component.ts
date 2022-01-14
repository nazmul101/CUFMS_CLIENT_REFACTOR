import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { MemberRejectedCode, MemberVerifyCode } from 'src/app/modules/Models/HoseKeepingModel';
import { ApproveSelectedLoanGetModel } from '../../models/approve-loan-application.model';
import { ApproveLoanApplicationService } from '../../services/approve-loan-application.service';
import { VerifyMemberApplicationService } from '../../services/verify-member-application.service';
import { VerifyNewLoanApplicationService } from '../../services/verify-new-loan-application.service';

@Component({
  selector: 'app-approve-loan-application',
  templateUrl: './approve-loan-application.component.html',
  styleUrls: ['./approve-loan-application.component.css']
})
export class ApproveLoanApplicationComponent implements OnInit {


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
  SelectedLoanData: ApproveSelectedLoanGetModel = new ApproveSelectedLoanGetModel();
  constructor(
    private verifyMemberApplicationService: VerifyMemberApplicationService,
    private verifyLoanApplicationService: VerifyNewLoanApplicationService,
    private approveLoanApplicationService: ApproveLoanApplicationService,
    private spinner: NgxSpinnerService, 
    private toastr: ToastrService,
    public datepipe: DatePipe,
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
      firstInstallmentDate: new FormControl(""),
      secondInstallmentDate: new FormControl(""),
      memberType: new FormControl(""),
      memberNo: new FormControl(""),
    });
  }

  firstInstallmentDateChange(){
    var fv = this.memberVerifyForm.value;
    var value = this.datepipe.transform(fv.FirstInstallmentDate, 'dd-MM-yyyy');
    fv.FirstInstallmentDate = this.approveLoanApplicationService.convertDateToString(value);
  }

  // Get Member Application information 

  getLoanApplicationData = () => {
    this.spinner.show();
    this.approveLoanApplicationService.getLoanApplicationInfo().pipe(first()).subscribe((x: any) => {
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
    this.approveLoanApplicationService.getSelectDataInfo(event).pipe(first()).subscribe((x:any)=>{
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
      this.memberVerifyForm.controls['firstInstallmentDate'].setValue(x.FirstInstallmentDate);
      this.memberVerifyForm.controls['secondInstallmentDate'].setValue(x.SecondInstallmentDate);
      this.memberVerifyForm.controls['memberType'].setValue(event.MemType);
      this.memberVerifyForm.controls['memberNo'].setValue(event.MemNo);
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
    else if(this.memberVerifyForm.value.description==""){
      this.toastr.warning('Please enter verify description.');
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
        AtyClass: this.SelectedLoanData.AtyClass,
        StepNoLoan : this.memberVerifyForm.value.stepOfLoan,
        PrevLoanRecord: this.SelectedLoanData.PreviousPerformence,
        FirstInstlDate: this.SelectedLoanData.FirstInstallmentDate,
        SecondInstlDate: this.SelectedLoanData.SecondInstallmentDate,
        AccountType: this.memberVerifyForm.value.accountType,
        MemberType: this.memberVerifyForm.value.memberType,
        MemberNo: this.memberVerifyForm.value.memberNo,
        TotalDeposit: this.memberVerifyForm.value.totalDeposit,
        ProcDate: this.ProcDate
      }
      this.spinner.show();
      this.approveLoanApplicationService.ApproveLoanApplication(data).pipe(first()).subscribe((x:any)=>{
        if(x==0){
          this.toastr.error('Application didn\'t verified..!');
        }
        else{
          this.toastr.success('Application approved successfully..!');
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
    else if(this.memberVerifyForm.value.description==""){
      this.toastr.warning('Please enter rejcet description.');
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
}
