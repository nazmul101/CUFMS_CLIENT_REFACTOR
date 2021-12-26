import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from './../../services/accounting.service';

@Component({
  selector: 'app-auto-renewal-process',
  templateUrl: './auto-renewal-process.component.html',
  styleUrls: ['./auto-renewal-process.component.css']
})
export class AutoRenewalProcessComponent implements OnInit {
  AutoRenewalProcessForm: FormGroup;
  accTypeList = [];
  accInfoListTypeThree = [];
  accInfoList = [];
  TotalInterest: number = 0.0;
  AccType: string = '';
  AccShortDescription: string = '';
  AccTypeClass: string = '';
  VoucherNo: string = '';
  GlCode: string = '';
  showCorresButton: boolean = false;
  showVoucherField: boolean = false;
  constructor(
    private AccountingService: AccountingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.getAccountTypeList();
  }

  private initializeForm() {
    this.AutoRenewalProcessForm = new FormGroup({
      AccountType: new FormControl(''),
      SelectedAccountType: new FormControl('0'),
      GLDebitCodeType: new FormControl(''),
      GLDebitCode: new FormControl(''),
      VoucherNo: new FormControl(''),
    });
  }

  getAccountTypeList = () => {
    this.spinner.show();
    this.AccountingService.getAccountTypeForAutoRenewal().pipe(first()).subscribe((x: any) => {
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
    this.accInfoList = [] // empty the list onChange
    this.accInfoListTypeThree = [] // empty the list onChange
    this.AccountingService.GetAccountInfoForAutoRenewal(+this.AccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log('GetAccountInfoForAutoRenewal=====', x);
      console.log('========', x.AccTypeClass);
      //this.accInfoList = x;
      this.AccTypeClass = x.AccTypeClass;
      if (x.AccTypeDescription == 'Long Term Savings Deposit') {
        this.AccShortDescription = 'Interest Payable on L.T.S.D'
      } else if (x.AccTypeDescription == '3 Month Savings Scheme') {
        this.AccShortDescription = 'Interest Paid on 3Month FDR'
      } else if (x.AccTypeDescription == '1 Month Benefit Scheme') {
        this.AccShortDescription = 'Interest Paid on MMS (Monthly)'
      } else if (x.AccTypeDescription == 'Double Deposit Scheme') {
        this.AccShortDescription = 'Int.Payable On Double Deposit Scheme'
      } else if (x.AccTypeDescription == 'Triple Benefit Scheme') {
        this.AccShortDescription = 'Int.Payable On Triple Benefit Scheme'
      }

      if (x.AccTypeClass == 3) {
        this.showCorresButton = true
        this.showVoucherField = true
      } else if (x.AccTypeClass == 4) {
        this.showCorresButton = false
        this.showVoucherField = false
      } else if (x.AccTypeClass == 5) {
        this.showCorresButton = false
        this.showVoucherField = true
      }
      x.AccProvisionMode == 0 ? this.GlCode = x.AccExpenseGLCode : x.AccProvisionGLCode;
      this.AutoRenewalProcessForm.patchValue({
        AccountType: x.AccTypeCode,
        GLDebitCodeType: x.AccProvisionMode == 0 ? 'Expense' : 'Provision',
        GLDebitCode: (x.AccTypeCode == 522 || x.AccTypeCode == 545) ? x.AccExpenseGLCode : x.AccProvisionGLCode,
      });
    }, err => {
      this.spinner.hide();
    });
  }

  CalculateHandler = () => {
    this.spinner.show();
    this.AccountingService.getAutoRenewalList(+this.AccTypeClass, +this.AccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      if (+this.AccTypeClass == 3) {
        this.accInfoListTypeThree = x;
        this.accInfoList = [];
      } else {
        this.accInfoList = x;
        this.accInfoListTypeThree = [];
      }

    }, err => {
      this.spinner.hide();
    });
  }

  checkHandler = (item) => {
    item.RecordMark ? item.RecordMark = false : item.RecordMark = true
    item.RecordMark ? this.TotalInterest += item.CalInterest : this.TotalInterest -= item.CalInterest;
    this.spinner.show();
    this.AccountingService.UpdateRenewal(+this.AccTypeClass, +item.Id, item.RecordMark ? 1 : 0).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    });
  }

  AllMarkHandler = () => {
    let data = [];
    if (+this.AccTypeClass == 3) {
      this.accInfoListTypeThree.map((module: any) => {
        module['RecordMark'] = true;
        data.push(module);
      });
      this.accInfoListTypeThree = data;
    } else {
      let data = [];
      this.accInfoList.map((module: any) => {
        module['RecordMark'] = true;
        data.push(module);
      });
      this.accInfoList = data;
    }

    this.spinner.show();
    this.AccountingService.BulkUpdateRenewal(data, +this.AccTypeClass).pipe(first())
    .subscribe(
      (x: any) => {
        this.spinner.hide();
      },
      (err) => {
        this.spinner.hide();
      }
    );
  }
  AllUnMarkHandler = () => {
    let data = [];
    if (+this.AccTypeClass == 3) {
      this.accInfoListTypeThree.map((module: any) => {
        module['RecordMark'] = false;
        data.push(module);
      });
      this.accInfoListTypeThree = data;
    } else {
      let data = [];
      this.accInfoList.map((module: any) => {
        module['RecordMark'] = false;
        data.push(module);
      });
      this.accInfoList = data;
    }
    this.spinner.show();
    this.AccountingService.BulkUpdateRenewal(data, +this.AccTypeClass).pipe(first())
    .subscribe(
      (x: any) => {
        this.spinner.hide();
      },
      (err) => {
        this.spinner.hide();
      }
    );
  }

  PostHandler = () => {
    this.VoucherNo = this.AutoRenewalProcessForm.value.VoucherNo
    if (!this.VoucherNo) {
      this.toastr.warning("Please Insert Voucher No!", "Warning");
      return;
    }
    this.spinner.show();
    this.AccountingService.Post(+this.AccTypeClass, +this.VoucherNo, +this.AccType, +this.GlCode).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log('post update', x)
      if (x.Success) {
        this.toastr.success(x.Message);
        location.reload();
      }
      else {
        this.toastr.warning(x.Message);
      }
    }, err => {
      this.spinner.hide();
    });
  }

}


