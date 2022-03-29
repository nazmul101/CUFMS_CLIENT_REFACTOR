import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountTypeClassModel } from './../../../../Models/HoseKeepingModel';
import { AccountingService } from './../../../services/accounting.service';

@Component({
  selector: 'app-account-to-account-balance-transfer',
  templateUrl: './account-to-account-balance-transfer.component.html',
  styleUrls: ['./account-to-account-balance-transfer.component.css']
})
export class AccountToAccountBalanceTransferComponent implements OnInit {
  AccountBalanceTransfer: FormGroup;
  accTypeList = [];
  FromAccType: string = '';
  ToAccType: string = '';
  GLDebitCode: string = '';
  ProcessDate: string = '';
  constructor(
    private AccountingService: AccountingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.initializeForm()
    this.getAccountTypeList()
    this.GetParameterValue()
  }

  private initializeForm() {
    this.AccountBalanceTransfer = new FormGroup({
      FromAccountTypeId: new FormControl(''),
      SelectedFromAccountType: new FormControl('0'),
      ToAccountTypeId: new FormControl(''),
      SelectedToAccountType: new FormControl('0'),
      FromLastOpenDate: new FormControl(''),
      ToLastOpenDate: new FormControl(''),
      TransferAmount: new FormControl(''),
      GLDebitCode: new FormControl(''),
      GLCreditCode: new FormControl(''),
      VoucherNo: new FormControl(''),
      Description: new FormControl(''),
    });
  }
  getAccountTypeList = () => {
    this.spinner.show();
    this.AccountingService.getAccountTypeForBalanceTransfer().pipe(first()).subscribe((x: AccountTypeClassModel[]) => {
      this.spinner.hide();
      this.accTypeList = x;
    }, err => {
      this.spinner.hide();
    });
  }

  GetParameterValue = () => {
    this.spinner.show();
    this.AccountingService.GetParameterValue().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.ProcessDate = x.ProcessDate;
      console.log('this.ProcessDate', this.ProcessDate)
    }, err => {
      this.spinner.hide();
    });
  }

  selectFromAccountTypeChangeHandler = (e)=>{
    this.FromAccType = e.target.value
    if(this.FromAccType == this.ToAccType){
      this.toastr.warning("Invalid Account Type!", "Warning");
        this.initializeForm();
        return;
    }
    
    this.spinner.show();
    this.AccountingService.GetGLDebitCode(+this.FromAccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      if (x.GLCode == null) {
        this.toastr.warning("Account Not In File!", "Warning");
        // this.initializeForm();
        return;
      } else {
        this.GLDebitCode = x.GLCode
        this.AccountBalanceTransfer.patchValue({
          FromAccountTypeId: this.FromAccType,
          GLDebitCode: this.GLDebitCode,
        });
        console.log('x',x.GLDebitCode)
      }
    }, err => {
      this.spinner.hide();
    });
  }
  selectToAccountTypeChangeHandler = (e)=>{
    this.ToAccType = e.target.value
    if(this.FromAccType == this.ToAccType){
      this.toastr.warning("Invalid Account Type!", "Warning");
        this.initializeForm();
        return;
    }
    
    this.spinner.show();
    this.AccountingService.GetGLDebitCode(+this.ToAccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      if (x.GLCode == null) {
        this.toastr.warning("Account Not In File!", "Warning");
        // this.initializeForm();
        return;
      } else {
        this.GLDebitCode = x.GLCode
        this.AccountBalanceTransfer.patchValue({
          ToAccountTypeId: this.ToAccType,
          GLCreditCode: this.GLDebitCode,
        });
        console.log('x',x.GLDebitCode)
      }
    }, err => {
      this.spinner.hide();
    });
  }

  ProcessHandler = () =>{
    if (!this.FromAccType || !this.ToAccType) {
      this.toastr.warning("Please Select Account Type!", "Warning");
      return;
    }
    this.spinner.show();
    let FormData = this.AccountBalanceTransfer.value;
    let ProcerssData = {
      FromAccountTypeId: FormData.FromAccountTypeId,
      ToAccountTypeId: FormData.ToAccountTypeId,
      FromLastOpenDate: FormData.FromLastOpenDate,
      ToLastOpenDate: FormData.ToLastOpenDate,
      TransferAmount: FormData.TransferAmount,
      ProcessDate: this.ProcessDate,
    }

    this.AccountingService.ProcessAccountBalanceTransfer(ProcerssData).pipe(first()).subscribe((x: any) => {
      this.initializeForm();
      console.log('x',x)
      this.toastr.success("Process Done !", "Success");
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    });
  }
  
  PostHandler = () =>{
    let FormData = this.AccountBalanceTransfer.value;
    if (!this.FromAccType || !this.ToAccType) {
      this.toastr.warning("Please Select Account Type!", "Warning");
      return;
    }
    this.spinner.show();
    let ProcerssData = {
      VchNo: FormData.VoucherNo,
      Description: FormData.Description,
      GLDebitCode: FormData.GLDebitCode,
      GLCreditCode: FormData.GLCreditCode
    }

    this.AccountingService.PostAccountBalanceTransfer(ProcerssData).pipe(first()).subscribe((x: any) => {
      this.initializeForm();
      console.log('x',x)
      this.toastr.success("Transaction Succesfully done !", "Success");
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    });
  }

  ReverseHandler = () =>{
    let FormData = this.AccountBalanceTransfer.value;
    if (!FormData.VoucherNo) {
      this.toastr.warning("Please Insert Member No!", "Warning");
      return;
    }
    this.spinner.show();
    
    let ReverseData = {
      VchNo: FormData.VoucherNo,
    }

    this.AccountingService.ReverseAccountBalanceTransfer(ReverseData).pipe(first()).subscribe((x: any) => {
      this.initializeForm();
      console.log('x',x)
      this.toastr.success("Transaction Reversed !", "Success");
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    });
  }
}
