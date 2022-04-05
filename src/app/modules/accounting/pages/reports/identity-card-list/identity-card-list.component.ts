import { Component, OnDestroy, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { first, takeUntil } from 'rxjs/operators';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
import { environment } from 'src/environments/environment';
import { Subject } from 'rxjs';
import { ReportCommonService } from 'src/app/services/report-common.service';
import {
  ReportCommonModel,
  ReportKeyValue,
} from 'src/app/Models/report-common.model';
import { ReportEnum } from 'src/app/enums/report-enum';
import { FormGroup, FormControl } from '@angular/forms';
import { LoanReceivedReportService } from 'src/app/services/loanreceived-report.service';
import { LoanReceivedReportInputHelp } from 'src/app/Models/loanreceived-report.model';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { IdDescription } from 'src/app/interfaces/id-description';
import { GLBudgetReportService } from 'src/app/services/gl-budget-report.service';
import { GLBudgetReportPageLoadModel } from '../../../models/gl-budget-report.model';

@Component({
  selector: 'app-identity-card-list',
  templateUrl: './identity-card-list.component.html',
  styleUrls: ['./identity-card-list.component.css']
})
export class IdentityCardListComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  private destroy$: Subject<void> = new Subject<void>();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  GetInputHelpData: GLBudgetReportPageLoadModel = new GLBudgetReportPageLoadModel();

  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;

  IdentityCardReportForm: FormGroup;
  InputRowOne:boolean=false;
  InputRowTwo:boolean=false;
  FromToMember:boolean=false;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    public gLBudgetReportService:GLBudgetReportService
  ) {
    this.reportModel.ReportName = 'CSIdentityCardList';
    this.reportModel.Values = [];
   }


  // ngOnDestroy(): void {
  //   throw new Error('Method not implemented.');
  // }

  ngOnInit(): void {
    this.initializeForm();

  }
  private initializeForm() {

    this.IdentityCardReportForm = new FormGroup({
      MonthControl:new FormControl('0'),
      YearControl:new FormControl(''),
      rbReportName:new FormControl('1'),
      QrCode1:new FormControl(''),
      QrCode2:new FormControl(''),
      QrCode3:new FormControl(''),
      QrCode4:new FormControl(''),
      QrCode5:new FormControl(''),
      QrCode6:new FormControl(''),
      QrCode7:new FormControl(''),
      QrCode8:new FormControl(''),
      fromMemberNo:new FormControl(''),
      toMemberNo:new FormControl(''),


    });
     this.getInputHelpData();

  }
  

  public getInputHelpData()
  {
    // this.gLBudgetReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>{
    //   console.log("GetInputHelpData:",data);
    //   this.GetInputHelpData = data;
    //   let monthDate = Number(this.GetInputHelpData.ProcessDate[3]+''+this.GetInputHelpData.ProcessDate[4]);
    //   console.log(monthDate);
    //   this.IdentityCardReportForm.controls['MonthControl'].setValue(monthDate);
    //   console.log("Total Data:",this.GetInputHelpData)
    //   this.IdentityCardReportForm.controls['YearControl'].setValue(this.GetInputHelpData.Year);
    // })
  
  }

  public rangeMethod()
  {
    this.FromToMember=true;
  }

  
  public getReportToken = () => {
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
    var fValue = this.IdentityCardReportForm.value;
    this.reportModel.Values = [];

    this.reportModel.ReportName = 'CSIdentityCardList';
  //     else if (fValue.rbReportName === '2')
  //   {
  //     this.reportModel.ReportName='GLBudgetIncomeExp4th';
  //   }

  //   this.reportModel.Values.push(
  //   new ReportKeyValue('rbReportName', fValue.rbReportName)
  //   );
  //   this.reportModel.Values.push(
  //     new ReportKeyValue('FromDate', this.GetInputHelpData.FromDate)
  //   );
  //   this.reportModel.Values.push(
  //     new ReportKeyValue('ToDate', this.GetInputHelpData.ToDate)
  //   );



      if(fValue.rbReportName==='3')
      {
        this.reportModel.Values.push(new ReportKeyValue('FromMember',this.IdentityCardReportForm.controls['fromMemberNo'].value)),
        this.reportModel.Values.push(new ReportKeyValue('ToMember',this.IdentityCardReportForm.controls['toMemberNo'].value))

      }
  //     else if(fValue.rbReportName==='2')
  //     {
  //   this.reportModel.Values.push(new ReportKeyValue('commonName1','IncomeAssets and Expenditure')),
  //   this.reportModel.Values.push(new ReportKeyValue('commonNameDesc','Total Expenditure'))
  //     }

    console.log(this.reportModel.Values);
  }
  
    private setIframe=(x:any)=>{
      var frame = document.querySelector('iframe');
      frame.contentWindow.postMessage("message", '*');
  
      var iFramePath =environment.reportUrl + 'id=' + x.id +'&token=' + x.token;
  
      this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
        iFramePath
      );
   }



}

