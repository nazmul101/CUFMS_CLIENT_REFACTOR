import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { BudgetParameterService } from '../../services/accounting module/budget-parameter.service';

@Component({
  selector: 'app-daily-reverse-gl-transaction',
  templateUrl: './daily-reverse-gl-transaction.component.html',
  styleUrls: ['./daily-reverse-gl-transaction.component.css']
})
export class DailyReverseGlTransactionComponent implements OnInit {

  DailyReverseGlTrnForm: FormGroup;
  showOk: boolean = false;
  showDelete: boolean = false;
  searchBtnDis: boolean = true;
  DataList:any[]=[];
  constructor(
    private budgetParameterService: BudgetParameterService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.showOk = false;
    this.showDelete = false;
    this.searchBtnDis = true;
    this.DataList=[];
  }
  initializeForm(){
    this.DailyReverseGlTrnForm = new FormGroup({
      VoucherNo: new FormControl(""),
      ModuleNo: new FormControl(""),
      UserLevel: new FormControl(""),
    });
    this.inputLoadData();
  }
  inputLoadData(){
    this.spinner.show();
    this.budgetParameterService.GetDailyReverseGlTrnLoadData().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.showOk = x.ShowOk;
      this.DailyReverseGlTrnForm.controls['ModuleNo'].setValue(x.ModuleNo);
      this.DailyReverseGlTrnForm.controls['UserLevel'].setValue(x.UserLevel);
    }, err => {
      this.spinner.hide();
    })
    if(this.showOk==true){
      this.DailyReverseGlTrnForm.controls['VoucherNo'].disable();
      this.searchBtnDis = false;
    }
  }
  exitPage(){
    this.router.navigate(['accounting/']);
  }
  onSearch(){
    if(this.DailyReverseGlTrnForm.value.VoucherNo==""){
      this.toastr.error("Please input the voucher no.", "Error");
    }
    else{
      console.log(this.DailyReverseGlTrnForm.value);
      this.budgetParameterService.FindDailyReverseGlTrnData(this.DailyReverseGlTrnForm.value).pipe(first()).subscribe((x: any) => {
        this.spinner.hide();
        console.log(x);
        if(x.Success==false){
          this.toastr.error(x.Message, "Error");
          this.DailyReverseGlTrnForm.controls['VoucherNo'].setValue('');
        }
        else{
          for(var i=0;i<x.GridViewData.length;i++)
          {
            this.DataList.push(x.GridViewData[i]);
          }
          this.showDelete = true;
        }
      }, err => {
        this.spinner.hide();
      })
    }
  }
  onDelete(){
    if(confirm("Are you you want to Delete information?")){
      this.budgetParameterService.DeleteDailyReverseGlTrnData(this.DailyReverseGlTrnForm.value.VoucherNo).pipe(first()).subscribe((x: any) => {
        this.spinner.hide();
        if(x.Success==false){
          this.toastr.error(x.Message, "Error");
        }
        else{
          this.toastr.success(x.Message, "Success");
          this.ngOnInit();
        }
      }, err => {
        this.spinner.hide();
      })
    }
  }
}
