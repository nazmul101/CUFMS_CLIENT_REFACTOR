import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs/operators';
import { YearEndService } from '../../services/year-end.service';

@Component({
  selector: 'app-ye-profit-loss-appropriation-transaction',
  templateUrl: './ye-profit-loss-appropriation-transaction.component.html',
  styleUrls: ['./ye-profit-loss-appropriation-transaction.component.css']
})
export class YeProfitLossAppropriationTransactionComponent implements OnInit {
  DataList:any[]=[];
  YEProLossAppTrnForm: FormGroup;
  pageLoadMessage: string;
  constructor(
    private yearEndService: YearEndService,
    private spinner: NgxSpinnerService,
    private toastr: ToastrService,
    private router: Router,
  ) { }


  ngOnInit(): void {
    this.initializeForm();
    this.DataList = [];
  }

  initializeForm(){
    this.YEProLossAppTrnForm = new FormGroup({
      PrmYearEndDate: new FormControl(""),
    });
    this.inputLoadData();
  }
  inputLoadData(){
    this.spinner.show();
    this.yearEndService.YEProfLossAppTrnLoad().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      if(x.Success){
        this.YEProLossAppTrnForm.controls['PrmYearEndDate'].setValue(x.PrmYearEndDate);
        console.log(x);
      }
      else{
        this.pageLoadMessage = x.Message;
      }
    }, err => {
      this.spinner.hide();
    })
  }
  exitPage(){
    this.router.navigate(['accounting/']);
  }

  processBtnClick(){
    this.yearEndService.GLYEProfLossApproProcessData(this.YEProLossAppTrnForm.value.PrmYearEndDate).pipe(first()).subscribe((x:any)=>{
      if(x.Success){
        this.toastr.success(x.Message);
        this.ngOnInit();
      }
      else{
        this.toastr.error()
      }
    })
  }

}
