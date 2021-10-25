import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountTypeClassModel } from './../../../Models/HoseKeepingModel';
import { AccountingService } from './../../services/accounting.service'

@Component({
  selector: 'app-account-status-change',
  templateUrl: './account-status-change.component.html',
  styleUrls: ['./account-status-change.component.css']
})
export class AccountStatusChangeComponent implements OnInit {
  AccountStatusChangeForm: FormGroup;
  updateButtonText: string = 'Update';
  MemNo: string = '';
  MemInfoList = [];
  accTypeList = [];
  accStatusList = [];
  constructor(
    private AccountingService: AccountingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.initializeStatusForm();
    this.getAccountTypeList();
    this.getAccountStatusList();
  }

  private initializeStatusForm() {
    this.AccountStatusChangeForm = new FormGroup({
      MemberNo: new FormControl(''),
      AccountTypeId: new FormControl(''),
      AccountType: new FormControl('0'),
      AccountNo: new FormControl(''),
      CurrentStatus: new FormControl(''),
      Since: new FormControl(''),
      CurrentReference: new FormControl(''),
      Balance: new FormControl(''),
      TotalLienAmount: new FormControl(''),
      ChangeStatus: new FormControl('0'),
      Reference: new FormControl(''),
    });
  }

  getAccountTypeList = () => {
    this.spinner.show();
    this.AccountingService.getAccountTypeListInfo().pipe(first()).subscribe((x: AccountTypeClassModel[])=>{
      this.spinner.hide();
      console.log('accTypeList',x);
      this.accTypeList = x;
    },err => {
      this.spinner.hide();
    });
  }
  getAccountStatusList = () => {
    this.spinner.show();
    this.AccountingService.getAccountStatusListInfo().pipe(first()).subscribe((x: AccountTypeClassModel[])=>{
      this.spinner.hide();
      console.log('accStatusList',x);
      this.accStatusList = x;
    },err => {
      this.spinner.hide();
    });
  }
  changeMemberInfoHandler = (e) =>{
    this.MemNo = e.target.value;
    this.spinner.show();
    this.AccountingService.GetMemberInformation(Number(this.MemNo)).pipe(first()).subscribe((x: AccountTypeClassModel[])=>{
      this.spinner.hide();
      console.log('MemInfoList',x);
      this.MemInfoList = x;
    },err => {
      this.spinner.hide();
    });
  }
}
