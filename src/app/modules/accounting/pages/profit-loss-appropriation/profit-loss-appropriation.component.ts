import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { ProfitLossGridModel } from '../../models/accounting-input-budget.model';
import { BudgetParameterService } from '../../services/accounting module/budget-parameter.service';

@Component({
  selector: 'app-profit-loss-appropriation',
  templateUrl: './profit-loss-appropriation.component.html',
  styleUrls: ['./profit-loss-appropriation.component.css']
})
export class ProfitLossAppropriationComponent implements OnInit {

  ProfitLossAppropriationForm: FormGroup;
  showPost:boolean = false;
  dataList:ProfitLossGridModel[] = [];
  constructor(
    private budgetParameterService: BudgetParameterService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.showPost = false;
    this.initializeForm(); 
  }
  initializeForm(){
    this.ProfitLossAppropriationForm = new FormGroup({
      Date: new FormControl(""),
      VchNo:new FormControl(""),
      CashCode: new FormControl(""),
    });
    this.inputLoadData();
  }
  inputLoadData(){
    this.spinner.show();
    this.budgetParameterService.GetProfitLossLoadData().pipe(first()).subscribe((x: any) => {
      this.ProfitLossAppropriationForm.controls['Date'].setValue(x.Date);
      this.ProfitLossAppropriationForm.controls['CashCode'].setValue(x.CashCode);
      this.dataList = x.ProfitLossGridView;
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    })
  }
  exitPage(){
    this.router.navigate(['accounting/']);
  }
  processClick(){
    let sendData = {
      CashCode: this.ProfitLossAppropriationForm.value.CashCode,
      Date: this.ProfitLossAppropriationForm.value.Date,
    }
    this.budgetParameterService.CheckProfitLossProcessData(sendData).pipe(first()).subscribe((x: any) => {
      if(x==1){
        this.showPost = true;
      }
      else{
        this.toastr.error("Not Possible", "Error");
      }
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    })
  }
  postData(){
    if(this.ProfitLossAppropriationForm.value.VchNo!=''){
      if(confirm("Are you you want to submit information?")){
        this.budgetParameterService.ProfitLossInsertData(this.ProfitLossAppropriationForm.value).pipe(first()).subscribe((x:any)=>{
          if(x.Success){
            this.toastr.success("Data Submitted Successfully.!", "Success");
            this.ngOnInit();
          }
          else{
            this.toastr.error(x.Message, "Error");
          }
        })
      }
    }
    else{
      this.toastr.error("Please Enter Voucher No", "Error");
    }
    
  }
}
