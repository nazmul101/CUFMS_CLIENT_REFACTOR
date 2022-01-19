import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { IdDescription } from 'src/app/interfaces/id-description';
import { RejectLoanApplicationService } from '../../services/reject-loan-application.service';

@Component({
  selector: 'app-loan-application-reject',
  templateUrl: './loan-application-reject.component.html',
  styleUrls: ['./loan-application-reject.component.css']
})
export class LoanApplicationRejectComponent implements OnInit {
  editLoanAccountForm: FormGroup;
  LoanCalculationEnum: IdDescription[] = [];
  YesNoEnum: IdDescription[] = [];
  RejectDropDown:IdDescription[] = [];

  constructor(
    private fb: FormBuilder,
    private spinner: NgxSpinnerService,
    private modalService: NgbModal,
    private toaster: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    private rejectLoanAccService: RejectLoanApplicationService,
  ) { }

  ngOnInit(): void {
    this.pageLoadData();
    this.initializeForm();
  }

  pageLoadData(){
    this.rejectLoanAccService.pageLoadData().pipe(first()).subscribe((x:any)=>{
      console.log(x);
      this.LoanCalculationEnum = x.LoanCalculationEnum;
      this.YesNoEnum = x.RebatePaidEnum;
      this.RejectDropDown = x.RejectDropDown
    })
  }

  initializeForm(){
    this.editLoanAccountForm =  this.fb.group({
      ApplicationNo: new FormControl(''),
      MemberNo: new FormControl(''),
      AccountType: new FormControl('0'),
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
      ODPeriod: new FormControl(''),
      LoanSuretyMemberNo: new FormControl(''),
      CorrAccountNo: new FormControl(''),
      AutoTrfCorrAC: new FormControl(false),
      OldAccountNo: new FormControl(''),
      SMSService: new FormControl('0'),
      RebatePaid:new FormControl('1'),
      selectedRejectCode: new FormControl(''),
      description: new FormControl(''),
    })
  }

  applicationNoChange(){
    this.rejectLoanAccService.applicationNoChange(this.editLoanAccountForm.value.ApplicationNo).pipe(first()).subscribe((x:any)=>{
      console.log(x);
    })
  }

  exitPage(){
    this.router.navigate(['accounting/']);
  }
 
}
