import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { SuretyReleaseTransactionService } from '../../services/surety-release-transaction.service';

@Component({
  selector: 'app-surety-refund-transaction',
  templateUrl: './surety-refund-transaction.component.html',
  styleUrls: ['./surety-refund-transaction.component.css']
})
export class SuretyRefundTransactionComponent implements OnInit {

  suretyRefundForm: FormGroup;
  loanMemberName: any;
  suretyMemberName: any;

  constructor(
    private spinner: NgxSpinnerService,
    private modalService: NgbModal,
    private toaster: ToastrService,
    private router: Router,
    private suretyReleaseService: SuretyReleaseTransactionService,
    public datepipe: DatePipe,
  ) { }

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm(){
    this.suretyRefundForm = new FormGroup({
      SuretyMemberNo: new FormControl(""),
      LoanMemberNo: new FormControl(""),
      LoanApplicationNo: new FormControl(""),
      OutstandingBalance: new FormControl(""),
      SuretyReleaseAmount: new FormControl(""),
      CorrespondingAccNo: new FormControl(""),
      InterestAmount: new FormControl(""),
      CorrespondingBalance: new FormControl(""),
      TotalTransactionAmt: new FormControl(""),
      InputVoucherNo: new FormControl(""),
      SuretyMemType: new FormControl(""),
      LoanMemType: new FormControl(""),
    });
  }

  loanMemberNoChange(){
    if(this.suretyRefundForm.value.LoanMemberNo=='') return;
    else{
      this.spinner.show();
      this.suretyReleaseService.memberNoChngData(this.suretyRefundForm.value.LoanMemberNo).pipe(first()).subscribe((x:any)=>{
        console.log(x);
        if(x.MemberName==null){
          this.toaster.error('No such member.');
          this.suretyRefundForm.controls['LoanMemberNo'].setValue('');
        }
        else{
          this.loanMemberName = x.MemberName;
          this.suretyRefundForm.controls['LoanMemType'].setValue(x.MemType);
        }
        this.spinner.hide();
      })
    }
  }

  suretyMemberNoChange(){
    if(this.suretyRefundForm.value.SuretyMemberNo=='') return;
    else{
      this.spinner.show();
      this.suretyReleaseService.memberNoChngData(this.suretyRefundForm.value.SuretyMemberNo).pipe(first()).subscribe((x:any)=>{
        console.log(x);
        if(x.MemberName==null){
          this.toaster.error('No such member.');
          this.suretyRefundForm.controls['SuretyMemberNo'].setValue('');
        }
        else{
          this.suretyMemberName = x.MemberName;
          this.suretyRefundForm.controls['SuretyMemType'].setValue(x.MemType);
        }
        this.spinner.hide();
      })
    }
  }

  submitBtnClick(){
    if(this.suretyRefundForm.value.SuretyMemberNo==''){
      this.toaster.error("Enter surety member no.");
    }
    else if(this.suretyRefundForm.value.LoanMemberNo==''){
      this.toaster.error("Enter loan member no.");
    }
    else{
      this.spinner.show();
      this.suretyReleaseService.loanSuretyRefundData(this.suretyRefundForm.value.SuretyMemberNo, this.suretyRefundForm.value.LoanMemberNo).pipe(first()).subscribe((x:any)=>{
        console.log(x);

        this.spinner.hide();
      })
    }
  }


}
