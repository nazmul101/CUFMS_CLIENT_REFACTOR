import { Component, ComponentFactoryResolver, OnDestroy, OnInit } from '@angular/core';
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
import { FormGroup, FormControl } from '@angular/forms';
import { LoanReceivedReportService } from 'src/app/services/loanreceived-report.service';
import {
  LoanReceivedReportInputHelp,
  AccClassDetails,
} from 'src/app/Models/loanreceived-report.model';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { UserModule, UserInfo } from 'src/app/Models/Common.model';
import { Router } from '@angular/router';
import { CSBlankSheetReportService } from 'src/app/services/cs-blank-sheet-report.service';
import { CSBlankSheetReportPageLoadModel } from '../../../models/cs-blank-sheet-report.model';
import { FinalAccountsReportService } from 'src/app/services/final-accounts-report.service';

@Component({
  selector: 'app-blank-collection-sheet',
  templateUrl: './blank-collection-sheet.component.html',
  styleUrls: ['./blank-collection-sheet.component.css']
})
export class BlankCollectionSheetComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel:CSBlankSheetReportPageLoadModel=new CSBlankSheetReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  RbButtonshow:boolean=false;
  BlankCollectionForm: FormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    // private loanInfoReportService: LoanInfoReportService,
    private csBlankSheetReportService:CSBlankSheetReportService,
  ) 
  {
    this.reportModel.ReportName = '';
    this.reportModel.Values = [];
   }

  ngOnInit(): void {
    this.initializeForm();
  }
  private initializeForm() {
  this.BlankCollectionForm = new FormGroup({
      
    AllAccDdl:new FormControl('0'),
    GroupTypeInput:new FormControl(''),
    GroupDdl:new FormControl('0'),
    CustomerServiceRb:new FormControl('0'),


  });


  this.getInputHelpData();
}

public getInputHelpData()
{
  this.csBlankSheetReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>
  {
    console.log("AllData:",data);
    this.pageLoadModel=data;
  });

}
public GroupDDlChange()
{
  this.BlankCollectionForm.controls['GroupTypeInput'].setValue(this.BlankCollectionForm.value.GroupDdl)

}
public GroupInputCode()
{
  this.BlankCollectionForm.controls['GroupDdl'].setValue(this.BlankCollectionForm.value.GroupTypeInput);

}
public rb1Checked()
{
    this.RbButtonshow=false;
}
public rb2Checked()
{
    this.RbButtonshow=true;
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
  var fValue = this.BlankCollectionForm.value;
  this.reportModel.Values = [];

if(fValue.AllAccDdl==121)
{
  this.reportModel.ReportName = 'rptMCSWeeklySavingsCollectionSheet'
}
else if(fValue.AllAccDdl==214)
{
   this.reportModel.ReportName = 'rptMCSHPSMonthlyCollectionSheet'

}
else if(fValue.AllAccDdl==120)
{
   this.reportModel.ReportName = 'rptMCSDailySavingsCollectionSheet';
   this.reportModel.Values.push(
    
    new ReportKeyValue('rbValue', fValue.CustomerServiceRb),

  );

}
else if(fValue.AllAccDdl==751)
{
   this.reportModel.ReportName = 'rptDailyLoanCollectionSheet'

}
else if(fValue.AllAccDdl==757 || fValue.AllAccDdl==758 ||fValue.AllAccDdl==759)
{
   this.reportModel.ReportName = 'rptWeeklyLoanCollectionSheet'

}

  
  
  this.reportModel.Values.push(
    
    new ReportKeyValue('AccValue', fValue.AllAccDdl),
    new ReportKeyValue('GroupValue', fValue.GroupDdl)
  );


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


  exitPage(){
    this.router.navigate(['accounting/']);
  }

}
