import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { BudgetParameterService } from '../../services/accounting module/budget-parameter.service';

@Component({
  selector: 'app-gl-verify-daily-transaction',
  templateUrl: './gl-verify-daily-transaction.component.html',
  styleUrls: ['./gl-verify-daily-transaction.component.css']
})
export class GlVerifyDailyTransactionComponent implements OnInit {
  GLVerifyDailyTrnForm: FormGroup;
  dataList:[];
  showOther: boolean = true;
  constructor(
    private budgetParameterService: BudgetParameterService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.showOther = true;
    this.initializeForm();
    this.onSearch();
  }

  initializeForm(){
    this.GLVerifyDailyTrnForm = new FormGroup({
      VoucherNo: new FormControl(""),
    });
  }
  onSearch(){
    this.spinner.show();
    this.budgetParameterService.GetDailyReverseGlTrnLoadData().pipe(first()).subscribe((x: any) => {
      this.dataList = x;
      if(this.dataList.length>0){
        this.showOther = false;
      }
      this.spinner.hide();
    }, err => {
      this.spinner.hide();
    })
  }
  exitPage(){
    this.router.navigate(['accounting/']);
  }
  onSelect(item:any){
    this.budgetParameterService.GetVerifyGLDailySelectVchData(item).pipe(first()).subscribe((x: any) => {
      if(x.Success){

      }
      else{
        this.toastr.error(x.Message, "Error");
      }
    }, err => {
    })
  }
}
