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
  accInfoList:any = [];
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
    this.AccountingService.getAccountInfoAndFieldControl(+this.AccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.AccTypeClass = x.AccTypeClass
      this.accInfoList = x;
      console.log('this.accInfoList ',this.accInfoList )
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
    this.AccountingService.CalculateInstructionDepositList(FormData).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.InstructionDepositList = [];
    }, err => {
      this.spinner.hide();
    });
  }

  VerifyCalculateInstructionDepositList = ()=>{
    this.spinner.show();
    this.AccountingService.GetInstructionDepositList(+this.AccTypeClass, +this.AccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.InstructionDepositList = x;
    }, err => {
      this.spinner.hide();
    });
  }

  PostDepositList = () =>{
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
    this.spinner.show();
    this.AccountingService.PostDeposit(StatusFormData).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      if (!x.Success) {
        this.toastr.warning(x.Message);
        return;
      }
      this.InstructionDepositList = [];
      this.accInfoList = x;
      this.toastr.success(x.Message);
    }, err => {
      this.spinner.hide();
    });
  }

  ReverseDepositList = () =>{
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
    this.spinner.show();
    this.AccountingService.ReverseDeposit(StatusFormData).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      if (!x.Success) {
        this.toastr.warning(x.Message);
        return;
      }
      this.accInfoList = x;
      this.AutoInstructionDepositProcessForm.controls['VoucherNo'].setValue('');
      this.toastr.success(x.Message);
    }, err => {
      this.spinner.hide();
    });
  }

  DeleteInstructionDepositAccount = (Id) =>{
    this.spinner.show();
    this.AccountingService.DeleteInstructionAccount(+Id).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.InstructionDepositList = this.InstructionDepositList?.filter(item=> item.Id !== Id)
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
    this.spinner.show();
    this.AccountingService.UpdateDeposit(UpdateFormData).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.toastr.success("Updated Sucessfully !", "Success");
    }, err => {
      this.spinner.hide();
    });
  }

}
