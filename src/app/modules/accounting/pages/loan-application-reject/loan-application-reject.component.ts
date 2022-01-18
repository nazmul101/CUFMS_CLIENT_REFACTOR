import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-loan-application-reject',
  templateUrl: './loan-application-reject.component.html',
  styleUrls: ['./loan-application-reject.component.css']
})
export class LoanApplicationRejectComponent implements OnInit {
  editLoanAccountForm: FormGroup;



  constructor(
    private fb: FormBuilder,
    private spinner: NgxSpinnerService,
    private modalService: NgbModal,
    private toaster: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.pageLoadData();
    this.initializeForm();
  }

  initializeForm(){
    this.editLoanAccountForm =  this.fb.group({
      MemberNo: new FormControl(''),
      AccountType: new FormControl('0'),
      WeeklyDay: new FormControl('0'),
      AccountNo:new FormControl('0'),
      Status: new FormControl(''),
      OpenDate: new FormControl(''),
      LedgerBalance:new FormControl(''),
      SanctionDate:new FormControl(''),
      LoanGraceMonth:new FormControl(''),
      DisbursementDate: new FormControl(''),
      SanctionAmount:new FormControl(''),
      LoanExpiryDate: new FormControl(''),
      DisburesementAmount: new FormControl(''),
      LastTransactionDate: new FormControl(''),
      NoOfInstallment: new FormControl(''),
      InterestRate: new FormControl(''),
      InstallmentAmount:new FormControl(''),
      LoanCalMethod: new FormControl('0'),
      LastInstallmentAmount:new FormControl(''),
      FirstInstallmentDate: new FormControl(''),
      SecondInstallmentDate: new FormControl(''),
      CurrentEffectingDate: new FormControl(''),
      NextEffectingDate: new FormControl(''),
      ODIntPostDate:new FormControl(''),
      DueODInterestAmt: new FormControl(''),
      ODPeriod: new FormControl(''),
      LoanSuretyMemberNo: new FormControl(''),
      CurrPrincipalDue: new FormControl(''),
      CurrInterestDue: new FormControl(''),
      CorrAccountNo: new FormControl(''),
      AutoTrfCorrAC: new FormControl(false),
      OldAccountNo: new FormControl(''),
      SMSService: new FormControl('0'),
      RebatePaid:new FormControl('1'),
      MemberType: new FormControl(''),
      LoanFirstInstlDt: new FormControl(''),
      LoanSecondInstlDt: new FormControl(''),
      AccCorrType: new FormControl(''),
      ProcDate: new FormControl(''),
      EffectDate: new FormControl(''),
      PaidPrincAmt: new FormControl(''),
      PaidIntAmt: new FormControl(''),
      ID: new FormControl(''),
      LoanAppNo: new FormControl(''),
      AtyClass: new FormControl(''),
      LoanSuretyMemberType: new FormControl(''),
    })
  }

  pageLoadData(){
  }

  exitPage(){
    this.router.navigate(['accounting/']);
  }
 
}
