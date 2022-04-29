import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
import { AccountingService } from './../../services/accounting.service';
import { Router } from '@angular/router';
import { ReportCommonModel, ReportKeyValue } from 'src/app/Models/report-common.model';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { DatePipe } from '@angular/common';
import { LoanReceivedReportService } from 'src/app/services/loanreceived-report.service';
import { ReportCommonService } from 'src/app/services/report-common.service';
import { Subject } from 'rxjs';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-auto-anniversary-processing',
  templateUrl: './auto-anniversary-processing.component.html',
  styleUrls: ['./auto-anniversary-processing.component.css']
})
export class AutoAnniversaryProcessingComponent implements OnInit {
  AutoAnniversaryProcessForm: FormGroup;
  private reportModel: ReportCommonModel = new ReportCommonModel();
  private destroy$: Subject<void> = new Subject<void>();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  accTypeList = [];
  CalculateBtnShow:boolean=false;
  PrintBtnShow:boolean=false;
  AccountNo:any;
  AccountName:any;
  constructor(
    private AccountingService: AccountingService,
    private spinner: NgxSpinnerService,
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

  ngOnInit(): void {
    this.initializeForm()
    this.getAccountTypeList()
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
    this.AccountingService.getAccountTypeForAutoAnniversary().pipe(first()).subscribe((x: any) => {
      this.spinner.hide();
      this.accTypeList = x;
    }, err => {
      this.spinner.hide();
    });
  }

  selectAccountTypeChangeHandler = (e) => {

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


}
