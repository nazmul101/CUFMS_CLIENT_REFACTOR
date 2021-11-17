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
  accInfoList = [];
  AccType: string = '';
  AccPaidDescription: string = '';
  AccPayableDescription: string = '';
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
    this.AccountingService.GetAccountInfoForAutoRenewal(+this.AccType).pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log('GetAccountInfoForAutoRenewal=====',x );
      // console.log('========',x.AccTypeClass );
      this.accInfoList = x;

      if(x.AccTypeDescription == 'Long Term Savings Deposit'){
        this.AccPaidDescription = 'Interest Payable on L.T.S.D'
      }else if(x.AccTypeDescription == '3 Month Savings Scheme'){
        this.AccPaidDescription = 'Interest Paid on 3Month FDR'
      }else if(x.AccTypeDescription == '1 Month Benefit Scheme'){
        this.AccPaidDescription = 'Interest Paid on MMS (Monthly)'
      }else if(x.AccTypeDescription == 'Double Deposit Scheme'){
        this.AccPaidDescription = 'Int.Paid On Double Deposit Scheme'
        this.AccPayableDescription = 'Int.Payable On Double Deposit Scheme'
      }else if(x.AccTypeDescription == 'Triple Benefit Scheme'){
        this.AccPaidDescription = 'Int.Paid On Triple Benefit Scheme'
        this.AccPayableDescription = 'Int.Payable On Triple Benefit Scheme'
      }

      this.AutoProvisionProcessForm.patchValue({
        AccountType: x.AccTypeCode,
        DebitCode: x.AccExpenseGLCode,
        ProvisionCode: x.AccProvisionGLCode,
      });
    }, err => {
      this.spinner.hide();
    });
  }

}
