import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from './../../services/accounting.service';


@Component({
  selector: 'app-auto-provision-process',
  templateUrl: './auto-provision-process.component.html',
  styleUrls: ['./auto-provision-process.component.css']
})
export class AutoProvisionProcessComponent implements OnInit {
  AutoProvisionProcessForm: FormGroup;
  accTypeList = [];
  accInfoList:any = [];
  ProvisionList = [];
  AccType: string = '';
  AccPaidDescription: string = '';
  AccPayableDescription: string = '';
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
    this.AutoProvisionProcessForm = new FormGroup({
      AccountType: new FormControl(''),
      VoucherNo: new FormControl(''),
      SelectedAccountType: new FormControl('0'),
      DebitCode: new FormControl(''),
      ProvisionCode: new FormControl(''),
    });
  }

  getAccountTypeList = () => {
    this.spinner.show();
    this.AccountingService.getAccountTypeForAutoProvision().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.accTypeList = x;
    }, err => {
      this.spinner.hide();
    });
  }

  changeAccountTypeHandler = (e) => {

  }

  selectAccountTypeChangeHandler = (e) => {
    this.AccType = e.target.value
    this.AccountingService.getAccountInfoAndFieldControlForProvision(+this.AccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log('GetAccountInfoForAutoRenewal=====',x );
      if(!x.Success){
        this.toastr.warning(x.Message);
        return;
      }
      this.accInfoList = x;
      this.AccTypeClass = x.AccTypeClass
      this.AutoProvisionProcessForm.patchValue({
        AccountType: x.AccTypeCode,
        DebitCode: x.AccExpenseGLCode,
        ProvisionCode: x.AccProvisionGLCode,
      });
    }, err => {
      this.spinner.hide();
    });
  }
  CalculateAndProvisionListHandler = ()=>{
    var fValue = this.AutoProvisionProcessForm.value;
    let FormData = {
      AccType: fValue.AccountType,
      ClassType: this.AccTypeClass,
      ProvCrCode: fValue.ProvisionCode,
      ProvDrCode: fValue.DebitCode
    }
    this.spinner.show();
    this.AccountingService.calculateAndGetProvisionList(FormData).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.ProvisionList = x;
      console.log('========',x)
    }, err => {
      this.spinner.hide();
    });
  }

  PostProvision = () =>{
    let FormData = this.AutoProvisionProcessForm.value;
    let StatusFormData = {
      ClassType: +this.AccTypeClass,
      VchNo: FormData.VoucherNo,
      AccType: +this.AccType,
      ProvCrCode: FormData.ProvisionCode,
      ProvDrCode: FormData.DebitCode
    }
    this.spinner.show();
    this.AccountingService.PostProvision(StatusFormData).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      if (!x.Success) {
        this.toastr.warning(x.Message);
        return;
      }
      this.accInfoList = x;
      this.ProvisionList = []
      this.toastr.success(x.Message);
    }, err => {
      this.spinner.hide();
    });
  }
  ReverseProvision = () =>{
    let FormData = this.AutoProvisionProcessForm.value;
    let StatusFormData = {
      ClassType: +this.AccTypeClass,
      VchNo: FormData.VoucherNo,
      AccType: +this.AccType,
    }
    this.spinner.show();
    this.AccountingService.ReverseProvision(StatusFormData).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      if (!x.Success) {
        this.toastr.warning(x.Message);
        return;
      }
      this.accInfoList = x;
      this.toastr.success(x.Message);
    }, err => {
      this.spinner.hide();
    });
  }

}
