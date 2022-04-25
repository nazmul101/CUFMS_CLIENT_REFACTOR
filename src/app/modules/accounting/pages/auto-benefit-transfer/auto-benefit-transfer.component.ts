import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
import { AccountingService } from './../../services/accounting.service';
import { AutoBenefitService } from 'src/app/services/auto-benefit-transfer.service';
import { Subject } from 'rxjs';
import { IdDescription } from 'src/app/interfaces/id-description';

@Component({
  selector: 'app-auto-benefit-transfer',
  templateUrl: './auto-benefit-transfer.component.html',
  styleUrls: ['./auto-benefit-transfer.component.css'],
})
export class AutoBenefitTransferComponent implements OnInit {
  private destroy$: Subject<void> = new Subject<void>();
  AutoBenefitTransferForm: FormGroup;
  accTypeList = [];
  accInfoList:any = [];
  AccType: string = '';
  AccShortDescription: string = '';
  TotalBenefit: number = 0.0;
  constructor(
    private AccountingService: AccountingService,
    private autoBenefitService: AutoBenefitService,
    private spinner: NgxSpinnerService,
    private toaster: ToastrService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.getAccountTypeList();
  }

  private initializeForm() {
    this.AutoBenefitTransferForm = new FormGroup({
      SelectedAccountType: new FormControl('0'),
      GLDebitCodeType: new FormControl(''),
      GLDebitCode: new FormControl(''),
      VoucherNo: new FormControl(''),
    });
  }

  validate(flag: number) {
    if (flag == 1) {
      if (!this.AutoBenefitTransferForm.get('SelectedAccountType').value) {
        this.toaster.warning('Please select account type');
        return false;
      }
      if (!this.AutoBenefitTransferForm.get('GLDebitCode').value) {
        this.toaster.warning('Please select account type');
        return false;
      }
      if (!this.AutoBenefitTransferForm.get('VoucherNo').value) {
        this.toaster.warning('Please select account type');
        return false;
      }
    }

    return true;
  }

  getAccountTypeList = () => {
    this.spinner.show();
    this.autoBenefitService
      .getAccountTypeForAutoBenefit()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.accTypeList = data;
        this.spinner.hide();
      });
  };
  selectAccountTypeChangeHandler = (e) => {
    if (e.target.value == 0) {
      this.initializeForm();
      this.accInfoList = [];
      return;
    }
    this.spinner.show();
    this.autoBenefitService
      .getAccountDetailAndControl(+e.target.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((x) => {
        this.spinner.hide();
        this.accInfoList = x;
        if (x.AccTypeDescription == '3 Month Savings Scheme') {
          this.AccShortDescription = 'Interest Paid on 3Month FDR';
        } else if (x.AccTypeDescription == '1 Month Benefit Scheme') {
          this.AccShortDescription = 'Interest Paid on MMS (Monthly)';
        }

        this.AutoBenefitTransferForm.patchValue({
          GLDebitCodeType: x.AccProvisionMode == 0 ? 'Expense' : 'Provision',
          GLDebitCode:
            x.AccType == 522 || x.AccType == 545
              ? x.AccExpenseGLCode
              : x.AccProvisionGLCode,
        });
      });
  };
  Calculate(){
    this.spinner.show();
    this.autoBenefitService
    .Calculate(+this.accInfoList.AccType)
    .pipe(takeUntil(this.destroy$))
    .subscribe((x) => {
      this.spinner.hide();
      this.accInfoList.MemberList = x.MemberList
      this.accInfoList.MemberList.map((ele:any)=>{ if(ele.RecordMark == 1) this.TotalBenefit += ele.CalBenefit })
      this.accInfoList.ShowPostBtn = true;
      this.accInfoList.ShowVoucherNo = true;
      this.accInfoList.ShowReverseBtn = x.ShowReverseBtn
    });
  }
  checkHandler(item){
    item.RecordMark = item?.RecordMark == 1 ? 0 : 1
    this.spinner.show();
    this.autoBenefitService
    .UpdateRecordMark(+item.RecordMark,+item.Id)
    .pipe(takeUntil(this.destroy$))
    .subscribe((x) => {
      this.spinner.hide();
      item.RecordMark == 1 ? this.TotalBenefit += item.CalBenefit : this.TotalBenefit -= item.CalBenefit;
    });
  }
}


