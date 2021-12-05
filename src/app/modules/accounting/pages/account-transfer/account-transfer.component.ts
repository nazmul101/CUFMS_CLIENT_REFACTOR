import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountTypeClassModel } from './../../../Models/HoseKeepingModel';
import { AccountingService } from './../../services/accounting.service';

@Component({
  selector: 'app-account-transfer',
  templateUrl: './account-transfer.component.html',
  styleUrls: ['./account-transfer.component.css']
})
export class AccountTransferComponent implements OnInit {
  AccountTransferForm: FormGroup;
  updateButtonText: string = 'Update';
  MemNo: string = '';
  MemType: string = '';
  AccType: string = '';
  AccountNo: string = '';
  Id: string = '';
  MemInfoList = [];
  accTypeList = [];
  accStatusList = [];
  constructor(
    private AccountingService: AccountingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.initializeForm()
  }

  private initializeForm() {
    this.AccountTransferForm = new FormGroup({
      MemNo: new FormControl(''),
      AccountType: new FormControl(''),
      SelectedAccountType: new FormControl('0'),
      AccountNo: new FormControl(''),
      LedgerBalance: new FormControl(''),
      NewMemNo: new FormControl(''),
    });
  }

  changeMemberNoHandler = (e) => {
    this.spinner.show();
    this.AccountingService.getMemberInfo(+e.target.value).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log('============', x)
      this.MemInfoList = x
      this.MemType = x.MemType
      this.MemNo = x.MemberNo

      this.spinner.show();
      this.AccountingService.GetAccountTypeForAccountTransfer(+this.MemType,+this.MemNo).pipe(first()).subscribe((x: any) => {
        this.spinner.hide();
        console.log('============', x)
        this.accTypeList = x;
      }, err => {
        this.spinner.hide();
      });
    }, err => {
      this.spinner.hide();
    });
  }
  changeAccountTypeHandler = (e) => {

  }
  selectAccountTypeChangeHandler = (e) => {
    this.AccType = e.target.value
    this.spinner.show();
    this.AccountingService.GetAccountNumber(+this.MemType, +this.MemNo, +this.AccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      if (x.AccountNo == null) {
        this.toastr.warning("Account Not In File!", "Warning");
        // this.initializeForm();
        return;
      } else {
        this.AccountNo = x.AccountNo
        this.AccountingService.GetAccountInfo(Number(this.AccountNo)).pipe(first()).subscribe((x: any) => {
          this.spinner.hide();
          this.Id = x.Id
          let status = this.accStatusList.find((i) => i.Id == x.AccStatus)
          this.AccountTransferForm.patchValue({
            AccountType: this.AccType,
            AccountNo: this.AccountNo,
            LedgerBalance: x.AccBalance,
          });
        }, err => {
          this.spinner.hide();
        });
        console.log('x',x.AccountNo)
      }
    }, err => {
      this.spinner.hide();
    });
  }

}
