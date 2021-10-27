import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountTypeClassModel } from './../../../Models/HoseKeepingModel';
import { AccountingService } from './../../services/accounting.service';

@Component({
  selector: 'app-account-status-change',
  templateUrl: './account-status-change.component.html',
  styleUrls: ['./account-status-change.component.css']
})
export class AccountStatusChangeComponent implements OnInit {
  AccountStatusChangeForm: FormGroup;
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
    this.initializeForm();
    this.getAccountTypeList();
    this.getAccountStatusList();
  }

  private initializeForm() {
    this.AccountStatusChangeForm = new FormGroup({
      MemberNo: new FormControl(''),
      AccountTypeId: new FormControl(''),
      SelectedAccountType: new FormControl('0'),
      AccountNo: new FormControl(''),
      CurrentStatus: new FormControl(''),
      Since: new FormControl(''),
      CurrentReference: new FormControl(''),
      Balance: new FormControl(''),
      TotalLienAmount: new FormControl(''),
      SelectedChangeStatus: new FormControl('0'),
      StatusDate: new FormControl(''),
      Reference: new FormControl(''),
    });
  }

  getAccountTypeList = () => {
    this.spinner.show();
    this.AccountingService.getAccountTypeListInfo().pipe(first()).subscribe((x: AccountTypeClassModel[]) => {
      this.spinner.hide();
      this.accTypeList = x;
    }, err => {
      this.spinner.hide();
    });
  }
  getAccountStatusList = () => {
    this.spinner.show();
    this.AccountingService.getAccountStatusListInfo().pipe(first()).subscribe((x: AccountTypeClassModel[]) => {
      this.spinner.hide();
      this.accStatusList = x;
    }, err => {
      this.spinner.hide();
    });
  }
  changeMemberInfoHandler = (e) => {
    this.MemNo = e.target.value;
    this.spinner.show();
    this.AccountingService.GetMemberInformation(Number(this.MemNo)).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.MemInfoList = x;
      this.MemType = x.MemType;
    }, err => {
      this.spinner.hide();
    });
  }
  selectAccountTypeChangeHandler = (e) => {
    if (!this.MemNo) {
      this.toastr.warning("Please Insert Member No!", "Warning");
      return;
    }
    this.AccType = e.target.value
    this.AccountingService.GetAccountNumber(Number(this.MemType), Number(this.MemNo), Number(this.AccType)).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      if (x.AccountNo == null) {
        this.toastr.warning("Account Not In File!", "Warning");
        this.initializeForm();
        return;
      } else {
        this.AccountNo = x.AccountNo
        this.AccountingService.GetAccountInfo(Number(this.AccountNo)).pipe(first()).subscribe((x: any) => {
          this.spinner.hide();
          this.Id = x.Id
          let status = this.accStatusList.find((i) => i.Id == x.AccStatus)
          this.AccountStatusChangeForm.patchValue({
            AccountTypeId: this.AccType,
            AccountNo: this.AccountNo,
            Balance: x.AccBalance,
            TotalLienAmount: x.AccLienAmt,
            CurrentReference: x.AccStatusNote,
            CurrentStatus: status.Description,
            Since: new Date(x.AccStatusDate).toLocaleDateString(),
            SelectedChangeStatus: '0',
            StatusDate: '',
            Reference: '',
          });
        }, err => {
          this.spinner.hide();
        });
      }
    }, err => {
      this.spinner.hide();
    });
  }

  UpdateAccountStatus = () => {
    if(!this.MemNo){
      this.toastr.warning("Member Id Not Found!", "Warning");
      return;
    }
    this.spinner.show();
    let FormData = this.AccountStatusChangeForm.value;
    let StatusFormData = {
      Id: this.Id,
      AccStatus: FormData.SelectedChangeStatus,
      AccStatusDate: FormData.StatusDate,
      AccStatusNote: FormData.Reference,
      AccLienAmt: FormData.TotalLienAmount,
    }
    this.AccountingService.UpdateAccountStatus(StatusFormData).pipe(first()).subscribe((x: any) => {
      this.initializeForm();
      this.MemInfoList = [];
      this.spinner.hide();
      this.toastr.success("Status Updated !", "Success");
    }, err => {
      this.spinner.hide();
    });
  }
}
