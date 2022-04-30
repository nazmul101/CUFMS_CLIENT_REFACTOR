import { FormControl, FormGroup } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { first } from 'rxjs/operators';
import { AccountingService } from '../../services/accounting.service';

@Component({
  selector: 'app-open-chart-of-account',
  templateUrl: './open-chart-of-account.component.html',
  styleUrls: ['./open-chart-of-account.component.css'],
})
export class OpenChartOfAccountComponent implements OnInit {
  OpenChartofAccountForm: FormGroup;
  dataList = [];
  mainHeadList = [];
  subHeadList = [];
  showHeader: boolean = false;
  showMainHeader: boolean = false;
  showSubHeader: boolean = false;
  overDaft: boolean = false;
  mainHead = 0;
  subHead = 0;
  details = 0;
  constructor(
    private spinner: NgxSpinnerService,
    private accountingService: AccountingService
  ) {}

  ngOnInit(): void {
    this.initializeFrom();
    this.getHeaderDropdown();
    this.OpenChartofAccountForm.controls['header'].disable();
    this.OpenChartofAccountForm.controls['mainHeader'].disable();
    this.OpenChartofAccountForm.controls['subHeader'].disable();
  }

  initializeFrom() {
    this.OpenChartofAccountForm = new FormGroup({
      rbtMethod1: new FormControl(''),
      rbtMethod2: new FormControl(''),
      rbtMethod3: new FormControl(''),
      header: new FormControl('0'),
      mainHeader: new FormControl('0'),
      subHeader: new FormControl('0'),
      newMainHead: new FormControl(''),
      desc: new FormControl(''),
      descBeng: new FormControl(''),
      newMainSubHead: new FormControl(''),
      newdetails: new FormControl(''),
      TrnMode: new FormControl('0'),
      Msic: new FormControl(''),
    });
  }

  clickMain(e) {
    console.log(e.target.value);
    if (e.target.value == 1) {
      this.showHeader = true;
      this.showSubHeader = false;
      this.showMainHeader = false;
      this.OpenChartofAccountForm.controls['header'].enable();
      this.OpenChartofAccountForm.controls['mainHeader'].disable();
      this.OpenChartofAccountForm.controls['subHeader'].disable();
      this.mainHead = 1;
      this.subHead = 0;
      this.details = 0;
    }
  }

  clickSub(e) {
    console.log(e.target.value);
    if (e.target.value == 2) {
      this.showMainHeader = true;
      this.showHeader = false;
      this.showSubHeader = false;
      this.OpenChartofAccountForm.controls['header'].enable();
      this.OpenChartofAccountForm.controls['mainHeader'].enable();
      this.OpenChartofAccountForm.controls['subHeader'].disable();
      this.mainHead = 0;
      this.subHead = 1;
      this.details = 0;
    }
  }

  clickdts(e) {
    console.log(e.target.value);
    if (e.target.value == 3) {
      this.showSubHeader = true;
      this.showMainHeader = false;
      this.showHeader = false;
      this.OpenChartofAccountForm.controls['header'].enable();
      this.OpenChartofAccountForm.controls['mainHeader'].enable();
      this.OpenChartofAccountForm.controls['subHeader'].enable();
      this.mainHead = 0;
      this.subHead = 0;
      this.details = 1;
    }
  }

  // Get Header Drop down

  getHeaderDropdown = () => {
    this.spinner.show();
    this.accountingService
      .GetHeaderInfo()
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.dataList = x;
          console.log('This is header dropdown', this.dataList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };

  selectChangeHandler() {
    this.getMainHeaderDropdown();
  }

  // Get Main Header Dropdown Info
  getMainHeaderDropdown = () => {
    var fValue = this.OpenChartofAccountForm.value;
    var GlAccNo = fValue.header;
    this.accountingService
      .GetMainHeaderInfo(GlAccNo)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.mainHeadList = x;
          console.log('This is Mainheader dropdown', this.mainHeadList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  selectHeaderChangeHandler() {
    this.getSubHeaderDropdown();
  }
  // Get Main Header Dropdown Info
  getSubHeaderDropdown = () => {
    var fValue = this.OpenChartofAccountForm.value;
    let data = {
      GlAccNo: fValue.header,
      MainHead: fValue.mainHeader,
    };
    this.accountingService
      .GetSubHeaderInfo(data)
      .pipe(first())
      .subscribe(
        (x: any) => {
          this.spinner.hide();
          this.subHeadList = x;
          console.log('This is Subheader dropdown', this.subHeadList);
        },
        (err) => {
          this.spinner.hide();
        }
      );
  };
  patchValue(e){
    this.OpenChartofAccountForm.controls['newdetails'].setValue(e.target.value)
    if(e.target.value ==10106000 ){
      this.overDaft = true;
    }else{
      this.overDaft = false;
    }
  }

  submit=()=>{
    let Data = {
      mainHead: this.mainHead,
      subHead: this.subHead,
      details: this.details,
      header: this.OpenChartofAccountForm.value.header,
      main_header: this.OpenChartofAccountForm.value.mainHeader,
      sub_header: this.OpenChartofAccountForm.value.subHeader,
      newMainHead: this.OpenChartofAccountForm.value.newMainHead,
      newMainSubHead: this.OpenChartofAccountForm.value.newMainSubHead,
      newdetails: this.OpenChartofAccountForm.value.newdetails,
      description: this.OpenChartofAccountForm.value.desc,
      descriptionB: this.OpenChartofAccountForm.value.descBeng,
      TrnMode: this.OpenChartofAccountForm.value.TrnMode,
      OverDaft: this.OpenChartofAccountForm.value.OverDaft,
      Msic: this.OpenChartofAccountForm.value.Msic
    }
    console.log("This is data", Data);
  }
}
