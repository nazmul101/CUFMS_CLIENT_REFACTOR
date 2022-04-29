import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
<<<<<<< HEAD
import { AccountingService } from './../../services/accounting.service';
import { Router } from '@angular/router';
import { ReportCommonModel, ReportKeyValue } from 'src/app/Models/report-common.model';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { DatePipe } from '@angular/common';
import { LoanReceivedReportService } from 'src/app/services/loanreceived-report.service';
import { ReportCommonService } from 'src/app/services/report-common.service';
import { Subject } from 'rxjs';
import { environment } from 'src/environments/environment';
=======
import { AutoAnniversaryService } from 'src/app/services/auto-anniversary.service';
import { Subject } from 'rxjs';
>>>>>>> c14314fb23f8250eeedf9d35eeeea43581275ba8

@Component({
  selector: 'app-auto-anniversary-processing',
  templateUrl: './auto-anniversary-processing.component.html',
  styleUrls: ['./auto-anniversary-processing.component.css'],
})
export class AutoAnniversaryProcessingComponent implements OnInit {
  private destroy$: Subject<void> = new Subject<void>();
  AutoAnniversaryProcessForm: FormGroup;
  private reportModel: ReportCommonModel = new ReportCommonModel();
  private destroy$: Subject<void> = new Subject<void>();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  accTypeList = [];
<<<<<<< HEAD
  CalculateBtnShow:boolean=false;
  PrintBtnShow:boolean=false;
  AccountNo:any;
  AccountName:any;
=======
  accInfoList: any = {};
>>>>>>> c14314fb23f8250eeedf9d35eeeea43581275ba8
  constructor(
    private autoAnniversaryService: AutoAnniversaryService,
    private spinner: NgxSpinnerService,
<<<<<<< HEAD
    private toastr: ToastrService,
    private router: Router,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    public datepipe: DatePipe,

  ) {
    this.reportModel.ReportName = 'CCULB_rptAutoAnniversary03';
    this.reportModel.Values = [];

   }
=======
    private toaster: ToastrService
  ) {}
>>>>>>> c14314fb23f8250eeedf9d35eeeea43581275ba8

  ngOnInit(): void {
    this.initializeForm();
    this.getAccountTypeList();
  }

  private initializeForm() {
    this.AutoAnniversaryProcessForm = new FormGroup({
      SelectedAccountType: new FormControl('0'),
    });
    this.CalculateBtnShow=false;
    this.PrintBtnShow=false;
  }

  getAccountTypeList = () => {
    this.spinner.show();
    this.autoAnniversaryService
      .getAccountTypeForAutoAnniversary()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        this.accTypeList = data;
        this.spinner.hide();
      });
  };

  selectAccountTypeChangeHandler = (e) => {
    this.spinner.show();
    this.autoAnniversaryService
      .getAccountDetails(+e.target.value)
      .pipe(takeUntil(this.destroy$))
      .subscribe((x) => {
        this.spinner.hide();
        this.accInfoList = x;
      });
  };

<<<<<<< HEAD
    if(this.AutoAnniversaryProcessForm.controls['SelectedAccountType'].value==0)
    {
      this.CalculateBtnShow=false;
      this.PrintBtnShow=false;

    }
    else{
      this.CalculateBtnShow=true;
      this.PrintBtnShow=true;
    }

    this.AccountNo=this.AutoAnniversaryProcessForm.controls['SelectedAccountType'].value;
    let selectedCode=this.accTypeList.find(x=>x.Id==this.AutoAnniversaryProcessForm.value.SelectedAccountType)
    this.AccountName=selectedCode.Description;
    console.log("AccNO:",this.AccountNo)
    console.log("AccName:",this.AccountName)


  }


  
  public getReportToken = () => {
    if(this.AutoAnniversaryProcessForm.controls['SelectedAccountType'].value==0)
    {
      this.toastr.warning("Please Select Account Type!")
      return;
    }
        this.spinner.show();
        this.setParameter();
        this.displayIFrame = true;
        console.log(this.reportModel);
        this.aService
          .getReportToken(this.reportModel)
          .pipe(takeUntil(this.destroy$))
          .subscribe(
            (x) => {
              this.setIframe(x);
              this.spinner.hide();
            },
            (err) => {
              this.spinner.hide();
            }
          );
        
      };
      private setParameter(): void {
        var fValue = this.AutoAnniversaryProcessForm.value;
        this.reportModel.Values = [];
        let number = fValue.SelectedAccountType;
        let firstDigit = String(number)[0];
        if (firstDigit == '3') {
          this.reportModel.ReportName = 'CCULB_rptAutoAnniversary03';
        } else if (firstDigit == '4') {
          this.reportModel.ReportName = 'CCULB_rptAutoAnniversary04';
        }
      
        
        this.reportModel.Values.push(
          new ReportKeyValue('AccNo', fValue.SelectedAccountType)
        );
            this.reportModel.Values.push(
          new ReportKeyValue('AccName', this.AccountName)
        );
    


    
    
        console.log(this.reportModel.Values);
      }
      
      private setIframe = (x: any) => {
    
        var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;
    
       window.open(iFramePath,"_blank");
      };

  exitPage(){
    this.router.navigate(['accounting/']);
  }


=======
  Calculate() {
    this.spinner.show();
    this.autoAnniversaryService
      .Calculate(+this.accInfoList.AccType, +this.accInfoList.AccTypeCode)
      .pipe(takeUntil(this.destroy$))
      .subscribe((x) => {
        this.spinner.hide();
        if (!x.Success) {
          this.toaster.error(x.Message);
          return;
        }
      });
  }
  Post() {
    let data = {};
    this.spinner.show();
    this.autoAnniversaryService
      .Post(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((x) => {
        this.spinner.hide();
        if (!x.Success) {
          this.toaster.error(x.Message);
          return;
        }
      });
  }
  Reverse() {
    let data = {};
    this.spinner.show();
    this.autoAnniversaryService
      .Reverse(data)
      .pipe(takeUntil(this.destroy$))
      .subscribe((x) => {
        this.spinner.hide();
        if (!x.Success) {
          this.toaster.error(x.Message);
          return;
        }
      });
  }
>>>>>>> c14314fb23f8250eeedf9d35eeeea43581275ba8
}
