import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { ParameterMaintenanceCustomerServiceDataTypeModel } from '../../Models/HoseKeepingModel';
import { HouseKeepingService } from '../house-keeping.service';

@Component({
  selector: 'app-parameter-maintenance-rebate-calculation',
  templateUrl: './parameter-maintenance-rebate-calculation.component.html',
  styleUrls: ['./parameter-maintenance-rebate-calculation.component.css']
})
export class ParameterMaintenanceRebateCalculationComponent implements OnInit {
  dataList:ParameterMaintenanceCustomerServiceDataTypeModel[] =[];
  targetDataList:ParameterMaintenanceCustomerServiceDataTypeModel[] =[];
  RebateCalculationForm: FormGroup;
  constructor(
    private houseKeepingService: HouseKeepingService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.initializeForm();
  }
  initializeForm(){
    this.RebateCalculationForm = new FormGroup({
      AccType: new FormControl("0"),
      InterestRate: new FormControl(""),
      TAPrincipalPercent: new FormControl(""),
      TANoOfTimes: new FormControl(""),
      RebateFullMonthFlagTimes: new FormControl(""),
      TargetAccType: new FormControl("0"),
      RebateGlDrCode: new FormControl(""),
      RebateGlDrDesc: new FormControl("0"),
      RebateCalType: new FormControl(""),
      UptoMthCal: new FormControl(""),
      RestMthCalType: new FormControl(""),
      rbCalculationFor: new FormControl(""),
      rbRescheduleFlag: new FormControl(""),
      rbTAYesNo: new FormControl(""),
      rbRebateFullMonthFlag: new FormControl("1"),
      rbMultipleDepositFlag: new FormControl("3"),
      rbTwoLoanFlag: new FormControl("1"),
      rbRebateExpireDateFlag: new FormControl("1"),
    });
    this.inputLoadData();
  }
  inputLoadData(){
    this.spinner.show();
    this.houseKeepingService.RebateCalculationLoadData().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log(x);
    }, err => {
      this.spinner.hide();
    })
  }
  submitData(){
    // if(this.DividendCalculationForm.value.AccType==0){
    //   this.toastr.error("Please Select Account Type!", "Error");
    // }
    // else{
    //   if(confirm("Are you you want to submit information?")){
       
    //   }
    // }
  }
  exitPage(){
    this.router.navigate(['housekeeping/']);
  }

  selectChangeHandler(data:any){
    this.RebateCalculationForm.controls['AccType'].setValue(data.target.value);
    
  }
}
