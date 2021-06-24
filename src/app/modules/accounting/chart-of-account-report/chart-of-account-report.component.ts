import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from '../accounting.service';

@Component({
  selector: 'app-chart-of-account-report',
  templateUrl: './chart-of-account-report.component.html',
  styleUrls: ['./chart-of-account-report.component.css']
})
export class ChartOfAccountReportComponent implements OnInit {
  module:string = "1"
  constructor(private spinner: NgxSpinnerService,private aService:AccountingService) { }

  ngOnInit(): void {
    this.getReportToken();
  }

 private getReportToken = () => {
    this.spinner.show();
    this.aService.getReportToken('ChartOfAccount').pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      console.log(x);
    }, err => {
      this.spinner.hide();
    })
  }

}