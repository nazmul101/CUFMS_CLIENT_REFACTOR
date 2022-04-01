import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { IdDescription } from 'src/app/interfaces/id-description';
import { BudgetInputLoadModel } from '../../models/accounting-input-budget.model';
import { LoanPaymentScheduleService } from '../../services/loan-payment-schedule.service';

@Component({
  selector: 'app-loan-payment-schedule',
  templateUrl: './loan-payment-schedule.component.html',
  styleUrls: ['./loan-payment-schedule.component.css']
})
export class LoanPaymentScheduleComponent implements OnInit {
  loanCalMethodList: IdDescription[] = [];
  paymentList: IdDescription[] = [];
  paymentSubList: IdDescription[] = [];
  LoanScheduleForm: FormGroup;
  submitBtn: boolean = false;
  updateBtn: boolean = false;
  dataList:any[]=[];
  constructor(
    private loanPaymentScheduleService: LoanPaymentScheduleService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private router: Router,
    public datepipe: DatePipe,
  ) { }

  ngOnInit(): void {
    this.initializeForm();
  }
  initializeForm(){
    this.LoanScheduleForm = new FormGroup({
      LoanAmount: new FormControl(''),
      NoOfInstallment: new FormControl(''),
      InterestRate: new FormControl(''),
      PaymentType: new FormControl('0'),
      PaymentTypeDesc: new FormControl(''),
      PaymentSubType: new FormControl('0'),
      FirstInstallmentDate: new FormControl(''),
      SecondInstallmentDate: new FormControl(''),
      LoanCalculationMethod: new FormControl('0'),
      InstallmentAmount: new FormControl(''),
      LastInstallmentAmount: new FormControl(''),
      HolWeekDayName1: new FormControl(''),
      HolWeekDayName2: new FormControl(''),
      TotalInterestAmount: new FormControl(''),
      NetPayableAmount: new FormControl(''),
    });
    this.inputLoadData();
  }
  inputLoadData(){
    this.spinner.show();
    this.loanPaymentScheduleService.pageLoadData().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.loanCalMethodList = x.LoanCalculationMethodDropDown;
      this.paymentList = x.PaymentTypeDropdown;
      this.paymentSubList = x.PaymentTypeSubDropDown;
      this.LoanScheduleForm.controls['HolWeekDayName1'].setValue(x.HolWeekDayName1);
      this.LoanScheduleForm.controls['HolWeekDayName2'].setValue(x.HolWeekDayName2);
      this.LoanScheduleForm.controls['FirstInstallmentDate'].setValue(x.FirstInstallmentDate);
      this.LoanScheduleForm.controls['SecondInstallmentDate'].setValue(x.SecondInstallmentDate);
    }, err => {
      this.spinner.hide();
    })
  }

  exitPage(){
    this.router.navigate(['accounting/']);
  }

  installmentAmountChange(){
    if(this.LoanScheduleForm.value.LoanAmount==''){
      this.toastr.warning('Please input some Loan Amount.');
      this.LoanScheduleForm.controls['InstallmentAmount'].setValue('');
    }
    else{
      this.loanPaymentScheduleService.installmentAmountChange(this.LoanScheduleForm.value.InstallmentAmount, this.LoanScheduleForm.value.LoanAmount).pipe(first()).subscribe((x: any) => {
        this.spinner.hide();
        console.log(x);
        this.LoanScheduleForm.controls['NoOfInstallment'].setValue(x.NoOfInstallment);
        this.LoanScheduleForm.controls['LastInstallmentAmount'].setValue(x.LastInstallmentAmount);
      }, err => {
        this.spinner.hide();
      })
    }
  }
  noOfInstallmentChange(){
    if(this.LoanScheduleForm.value.LoanAmount==''){
      this.toastr.warning('Please input some Loan Amount.');
      this.LoanScheduleForm.controls['NoOfInstallment'].setValue('');
    }
    else{
      this.loanPaymentScheduleService.noOfInstallmentChange(this.LoanScheduleForm.value.LoanAmount, this.LoanScheduleForm.value.NoOfInstallment).pipe(first()).subscribe((x: any) => {
        this.spinner.hide();
        console.log(x);
        this.LoanScheduleForm.controls['InstallmentAmount'].setValue(x.InstallmentAmount);
        this.LoanScheduleForm.controls['LastInstallmentAmount'].setValue(x.LastInstallmentAmount);
      }, err => {
        this.spinner.hide();
      })
    }
  }

  calculateSchedule(){
    if(this.LoanScheduleForm.value.LoanAmount==''){
      this.toastr.warning('Please input some Loan Amount.');
    }
    else if(this.LoanScheduleForm.value.NoOfInstallment==''){
      this.toastr.warning('Please input No of Installment.');
    }
    else if(this.LoanScheduleForm.value.InterestRate==''){
      this.toastr.warning('Please input Interest Rate.');
    }
    else if(this.LoanScheduleForm.value.PaymentType=='0'){
      this.toastr.warning('Please select Payment Type.');
    }
    else if(this.LoanScheduleForm.value.PaymentType=='2' && this.LoanScheduleForm.value.PaymentSubType=='0'){
      this.toastr.warning('Please select payment for Weekly Type.');
    }
    else{
      let selectedCode = this.paymentList.find(x=> x.Id == this.LoanScheduleForm.value.PaymentType);
      this.LoanScheduleForm.controls['PaymentTypeDesc'].setValue(selectedCode.Description);
      var data = this.LoanScheduleForm.value;
      if(data.FirstInstallmentDate.length>10) data.FirstInstallmentDate = this.firstInstallmentDateChange();
      this.loanPaymentScheduleService.loanScheduleCalculate(data).pipe(first()).subscribe((x: any) => {
        this.spinner.hide();
        this.LoanScheduleForm.controls['TotalInterestAmount'].setValue(x.TotalIntAmt);
        this.LoanScheduleForm.controls['NetPayableAmount'].setValue(x.NetPayable);
        this.dataList = x.DataList;
      }, err => {
        this.spinner.hide();
      })
    }
  }
  firstInstallmentDateChange(){
    var fv = this.LoanScheduleForm.value;
    var value = this.datepipe.transform(fv.FirstInstallmentDate, 'dd-MM-yyyy');
    return this.loanPaymentScheduleService.convertDateToString(value);
  }
}
