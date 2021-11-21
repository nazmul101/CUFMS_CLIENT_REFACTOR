import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from './../../services/accounting.service';

@Component({
  selector: 'app-auto-instruction-deposit-process',
  templateUrl: './auto-instruction-deposit-process.component.html',
  styleUrls: ['./auto-instruction-deposit-process.component.css']
})
export class AutoInstructionDepositProcessComponent implements OnInit {
  AutoInstructionDepositProcessForm: FormGroup;
  accTypeList = [];
  accInfoList = [];
  InstructionDepositList = [];
  AccType: string = '';
  AccTypeClass: string = '';
  constructor(
    private AccountingService: AccountingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.initializeForm()
    this.getAccountTypeList()
  }

  private initializeForm() {
    this.AutoInstructionDepositProcessForm = new FormGroup({
      SelectedAccountType: new FormControl('0'),
      VoucherNo: new FormControl('')
    });
  }

  getAccountTypeList = () => {
    this.spinner.show();
    this.AccountingService.getAccountTypeForAutoInstruction().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.accTypeList = x;
    }, err => {
      this.spinner.hide();
    });
  }

  selectAccountTypeChangeHandler = (e) => {
    this.spinner.show();
    this.AccType = e.target.value
    this.AccountingService.GetAccountInfoForAutoRenewal(+this.AccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log('GetAccountInfoForAutoRenewal=====',x );
      console.log('AccTypeClass====',x.AccTypeClass );
      this.AccTypeClass = x.AccTypeClass
      this.accInfoList = x;
    }, err => {
      this.spinner.hide();
    });
  }

  CalculateInstructionDepositList = ()=>{
    if(!this.AccType){
      this.toastr.warning("Account Type Not Found!", "Warning");
      return;
    }
    this.spinner.show();
    let FormData = {
      AccType: this.AccType,
    }
    this.AccountingService.UpdateAccountStatus(FormData).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.toastr.success("Calculation Done!", "Success");
      this.InstructionDepositList = [];
    }, err => {
      this.spinner.hide();
    });
  }

  VerifyCalculateInstructionDepositList = ()=>{
    this.spinner.show();
    this.AccountingService.GetInstructionDepositList(+this.AccTypeClass, +this.AccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log('GetInstructionDepositList=====',x );
      this.InstructionDepositList = x;
    }, err => {
      this.spinner.hide();
    });
  }

  PostDepositList = () =>{
    // if(!this.MemNo){
    //   this.toastr.warning("Member Id Not Found!", "Warning");
    // }
    
    let FormData = this.AutoInstructionDepositProcessForm.value;
    let StatusFormData = {
      ClassType: +this.AccTypeClass,
      VchNo: FormData.VoucherNo,
      AccType: +this.AccType,
    }
    if(!StatusFormData.VchNo){
      this.toastr.warning("Required Voucher No.!", "Warning");
      return;
    }
    console.log('update Info====', StatusFormData);
    this.spinner.show();
    this.AccountingService.PostDeposit(StatusFormData).pipe(first()).subscribe((x: any) => {
      this.initializeForm();
      this.spinner.hide();
      this.toastr.success("Auto Deposit Posting Sucessfully Done !", "Success");
      console.log('update res===', x);
    }, err => {
      this.spinner.hide();
    });
  }

  DeleteInstructionDepositAccount = (Id) =>{
    this.spinner.show();
    this.AccountingService.DeleteInstructionAccount(+Id).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log('Delete Response=====',x );
      this.InstructionDepositList = this.InstructionDepositList?.filter(item=> item.Id !== Id)
      console.log('this.InstructionDepositList=====',this.InstructionDepositList);
    }, err => {
      this.spinner.hide();
    });
  }
  UpdateItem = (item:any) =>{
    let UpdateFormData = {
      Id: item.Id,
      AccTransDepAmt: item.AccTransDepAmt,
      AccTransPenaltyAmt: item.AccTransPenaltyAmt,
      AccNetTransAmt: item.AccNetTransAmt,
      AccCorrAccBalance: item.AccCorrAccBalance,
      ProcFlag: item.ProcFlag == true ? 1 : 0,
      ClassType: +this.AccTypeClass
    }
    console.log('StatusFormData====',UpdateFormData)

    this.spinner.show();
    this.AccountingService.UpdateDeposit(UpdateFormData).pipe(first()).subscribe((x: any) => {
      // this.initializeForm();
      this.spinner.hide();
      this.toastr.success("Updated Sucessfully !", "Success");
      console.log('update res===', x);
    }, err => {
      this.spinner.hide();
    });
  }

}
