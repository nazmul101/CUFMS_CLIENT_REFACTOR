import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { AccountTransactionTransferService } from 'src/app/services/account-transaction-transfer.service';
import { ApplicationCommonService } from 'src/app/services/application-common.service';
import { EditLoanAccountService } from 'src/app/services/edit-loan-account.service';

@Component({
  selector: 'app-account-transaction-transfer',
  templateUrl: './account-transaction-transfer.component.html',
  styleUrls: ['./account-transaction-transfer.component.css']
})
export class AccountTransactionTransferComponent implements OnInit {

  accountTransferTrnForm: FormGroup;
  processDate: string;
  fromMemNoName: string;
  fromAccNoName: string;

  constructor(
    private spinner: NgxSpinnerService,
    private toaster: ToastrService,
    private appCommonService: ApplicationCommonService,
    public datepipe: DatePipe,
    private transferService: AccountTransactionTransferService,
  ) { }

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm(){
    this.accountTransferTrnForm = new FormGroup({
      TransactionDate: new FormControl(""),
      VoucherNo: new FormControl(""),
      MemberNoFrom: new FormControl(""),
      AccountTypeFrom: new FormControl(""),
      AccountNoFrom: new FormControl(""),
      MemberNoTo: new FormControl(""),
      AccountTypeTo: new FormControl(""),
      AccountNoTo: new FormControl(""),
    });

    this.appCommonService.getApplicationCommonData().pipe(first()).subscribe((x:any)=>{
      console.log(x);
      this.accountTransferTrnForm.controls['TransactionDate'].setValue(x.ProcessDate);
      this.processDate = x.ProcessDate;
    });
  }

  transactionDateChange(){
    if(this.accountTransferTrnForm.value.TransactionDate.toString()=='') return;
    this.spinner.show();
    console.log(this.accountTransferTrnForm.value.TransactionDate);
    this.accountTransferTrnForm.value.TransactionDate = this.datepipe.transform(this.accountTransferTrnForm.value.TransactionDate , 'dd/MM/yyyy');
    console.log(this.accountTransferTrnForm.value.TransactionDate);
    this.transferService.TranDateChange(this.accountTransferTrnForm.value.TransactionDate).pipe(first()).subscribe((x:any)=>{
      if(!x.Success){
        this.accountTransferTrnForm.controls['TransactionDate'].setValue(this.processDate);
        this.toaster.error(x.Message);
      }
    });
    this.spinner.hide();
  }

  fromMemNoChange(){
    if(this.accountTransferTrnForm.value.MemberNoFrom=='') return;
    this.spinner.show();
    this.appCommonService.getMemberDetails(this.accountTransferTrnForm.value.MemberNoFrom).pipe(first()).subscribe((x:any)=>{
      console.log(x);
      this.fromMemNoName = x.MemberName;
    })
    this.spinner.hide();
  }
}
