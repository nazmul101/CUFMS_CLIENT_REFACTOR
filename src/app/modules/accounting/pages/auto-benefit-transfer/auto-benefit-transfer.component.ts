import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from './../../services/accounting.service';

@Component({
  selector: 'app-auto-benefit-transfer',
  templateUrl: './auto-benefit-transfer.component.html',
  styleUrls: ['./auto-benefit-transfer.component.css']
})
export class AutoBenefitTransferComponent implements OnInit {
  AutoBenefitTransferForm: FormGroup;
  accTypeList = [];
  accInfoList = [];
  AccType: string = '';
  AccShortDescription: string = '';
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
    this.AutoBenefitTransferForm = new FormGroup({
      SelectedAccountType: new FormControl('0'),
      GLDebitCodeType: new FormControl(''),
      GLDebitCode: new FormControl(''),
    });
  }

  getAccountTypeList = () => {
    this.spinner.show();
    this.AccountingService.getAccountTypeForAutoBenefit().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.accTypeList = x;
    }, err => {
      this.spinner.hide();
    });
  }
  selectAccountTypeChangeHandler = (e) => {
    if(e.target.value == 0){
      this.initializeForm()
      this.accInfoList = [];
      return;
    }
    this.AccType = e.target.value
    this.AccountingService.GetAccountInfoForAutoRenewal(+this.AccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.accInfoList = x;
      if(x.AccTypeDescription == '3 Month Savings Scheme'){
        this.AccShortDescription = 'Interest Paid on 3Month FDR'
      }else if(x.AccTypeDescription == '1 Month Benefit Scheme'){
        this.AccShortDescription = 'Interest Paid on MMS (Monthly)'
      }

      this.AutoBenefitTransferForm.patchValue({
        GLDebitCodeType: x.AccProvisionMode == 0 ? 'Expense' : 'Provision',
        GLDebitCode: (x.AccTypeCode == 522 || x.AccTypeCode == 545) ? x.AccExpenseGLCode : x.AccProvisionGLCode,
      });
    }, err => {
      this.spinner.hide();
    });
  }

}
