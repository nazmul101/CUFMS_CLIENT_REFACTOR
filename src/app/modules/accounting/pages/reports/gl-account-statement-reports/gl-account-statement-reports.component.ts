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
import { JournalReportService } from 'src/app/services/journal-report.service';
import {
  LoanReceivedReportInputHelp,
  AccClassDetails,
} from 'src/app/Models/loanreceived-report.model';
import { JournalReportInputHelp } from 'src/app/Models/journal-report.model';
import { ToastrService } from 'ngx-toastr';
import { DatePipe } from '@angular/common';
import { IdDescription } from 'src/app/interfaces/id-description';
import { LoanInfoReportService } from 'src/app/services/loan-info-report.service';
import { MemberDetailsCode } from 'src/app/interfaces/loan-info-report';
import { UserModule, UserInfo } from 'src/app/Models/Common.model';
import { CashCollectionAccPageLoadModel, CashCollectionMemberNoChngModel } from '../../../models/cash-collection-report-by-acc.model';
import { CashCollectionReportByAccService } from 'src/app/services/cash-collection-report-by-acc.service';
import { GLAccountStatementPageLoadModel } from '../../../models/gl-account-statement-report.model';
import { GLAccountStatementService } from 'src/app/services/gl-account-statement-report.service';

@Component({
  selector: 'app-gl-account-statement-reports',
  templateUrl: './gl-account-statement-reports.component.html',
  styleUrls: ['./gl-account-statement-reports.component.css']
})
export class GlAccountStatementReportsComponent implements OnInit,OnDestroy {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  public inputHelpData2: JournalReportInputHelp = new JournalReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  public MemberDetailsList: MemberDetailsCode = new MemberDetailsCode();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  allUnitDropdown: any;
  chbIsAllUnitCodeStatus: any;
  headerCodeValue:any;
  mainHeadCodeValue:any;
  subHeadCodeValue:any;
  detailsCodeValue:any;
  glCodeValue:any;
  accountCode:any;
  fDate:any;
  tDate:any;
  nFlag:any;
  mainHeadCode:any[]=[];
  subHeadCode:any[]=[];
  detailsCode:any[]=[];
  showGLAccount:boolean=false;
  showMainHeadCode:boolean=false;
  showSubHeadCode:boolean=false;
  showDetailsCode:boolean=false;

  IsAllUnitCodeDisabled: any;

  GLAccountStatementReportForm: FormGroup;

  GetInputHelpData: GLAccountStatementPageLoadModel = new GLAccountStatementPageLoadModel();

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    //private loanInfoReportService: LoanInfoReportService,
    private glAccountStatementService:GLAccountStatementService,
  ) { 
    this.reportModel.ReportName = 'CashCollectionReportByAcType';
    this.reportModel.Values = [];
  }
  ngOnInit(): void {
    this.initializeForm();
    this.showGLAccount=true;
    
    //this.setDefaultOptions();
    //this.setDefaultOptions2();
  }
  private initializeForm() {

    this.chbIsAllUnitCodeStatus = true;
    this.IsAllUnitCodeDisabled = true;
    this.GLAccountStatementReportForm = new FormGroup({
      IsAllUnitCode: new FormControl('true'),
      AllUnitCode:new FormControl('0'),
      GLAccountCode:new FormControl(''),
      GLAccount:new FormControl('0'),
      GLMainCode:new FormControl('0'),
      GLSubHeadCode:new FormControl('0'),
      GLDetailsCode:new FormControl('0'),
      IssueFromDate: new FormControl(''),
      IssueToDate: new FormControl(''),
      rbReportName: new FormControl('1'),

     
    });
    this.getInputHelpData();

  }
  public getInputHelpData()
{
  this.glAccountStatementService.GetInputHelpData().pipe(first()).subscribe((data:any)=>{
    console.log("GetInputHelpData:",data);
    // this.IdsNo=data.IdsNo;
    // this.IdsName=data.IdsName;
    // console.log("IdsName:",this.IdsName);
    this.GetInputHelpData = data;
    this.GLAccountStatementReportForm.controls['IssueFromDate'].setValue(this.GetInputHelpData.FromDate);
    this.GLAccountStatementReportForm.controls['IssueToDate'].setValue(this.GetInputHelpData.ToDate);
  })

}
checkIsAllUnitCode(e) {
  console.log(e);
  if (e) {
    this.chbIsAllUnitCodeStatus = true;
    this.IsAllUnitCodeDisabled = true;
    this.GLAccountStatementReportForm.controls['AllUnitCode'].setValue('0');
   
  } else {
    this.chbIsAllUnitCodeStatus = false;
    this.GLAccountStatementReportForm.get('AllUnitCode').enable();
  }
}

onChangeGlAccount() {
  //this.GLAccountStatementReportForm.controls['GLAccountCode'].setValue( this.GLAccountStatementReportForm.value.GLAccount);
  this.headerCodeValue=this.GLAccountStatementReportForm.value.GLAccount;
  console.log("headerCodeValue:",this.headerCodeValue);
  this.glAccountStatementService.MainHeadCode(this.GLAccountStatementReportForm.value.GLAccount).pipe(first()).subscribe((data:any)=>{
   this.mainHeadCode=data.MainHeadCodeDropDown;
   console.log("mainHeadCode:",this.mainHeadCode)
   this.showMainHeadCode=true;
   this.showGLAccount=false;
   this.GLAccountStatementReportForm.controls['GLMainCode'].setValue(0);
  });

}
onChangeMainHeadCode() {
  //this.GLAccountStatementReportForm.controls['GLAccountCode'].setValue( this.GLAccountStatementReportForm.value.GLAccount);
  this.mainHeadCodeValue=this.GLAccountStatementReportForm.value.GLMainCode;
  console.log("MainCodeValue:",this.mainHeadCodeValue);
  this.glAccountStatementService.SubHeadCode(this.GLAccountStatementReportForm.value.GLMainCode).pipe(first()).subscribe((data:any)=>{
   this.subHeadCode=data.SubHeadCodeDropDown;
   console.log("SubHeadCode:",this.subHeadCode)
   this.showSubHeadCode=true;
   this.showMainHeadCode=false;
   this.showGLAccount=false;
   this.GLAccountStatementReportForm.controls['GLSubHeadCode'].setValue(0);
 });

}

onChangeSubHeadCode() {
  //this.GLAccountStatementReportForm.controls['GLAccountCode'].setValue( this.GLAccountStatementReportForm.value.GLAccount);
  this.subHeadCodeValue=this.GLAccountStatementReportForm.value.GLSubHeadCode;
  console.log("SubHeadCodeValue:",this.subHeadCodeValue);
  this.glAccountStatementService.SelectDetailsCode(this.GLAccountStatementReportForm.value.GLSubHeadCode).pipe(first()).subscribe((data:any)=>{
   this.detailsCode=data.SelectDetailsDropDown;
   console.log("DetailsCode:",this.detailsCode)
   this.showDetailsCode=true;
   this.showMainHeadCode=false;
   this.showGLAccount=false;
   this.showSubHeadCode=false;
   this.GLAccountStatementReportForm.controls['GLDetailsCode'].setValue(0);
 });

}

onChangeDetailsCode()
{
  this.detailsCodeValue=this.GLAccountStatementReportForm.controls['GLAccountCode'].setValue(this.GLAccountStatementReportForm.value.GLDetailsCode);
  this.accountCode=this.GLAccountStatementReportForm.value.GLDetailsCode;
  console.log("DetailsCodeValue", this.accountCode)
}

OnChangeGLCode()
{
  this.glCodeValue=this.GLAccountStatementReportForm.controls['GLDetailsCode'].setValue(this.GLAccountStatementReportForm.value.GLAccountCode);
}

backButtonPress()
{
   
}


  

  //90
  // private setDefaultOptions(): void {
  //   this.spinner.show();
  //   this.loanReceivedReportService
  //     .getInputHelp()
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe((data) => {
  //       this.inputHelpData = data;
  //       console.log(this.inputHelpData);
  //       this.GLAccountStatementReportForm.controls['IssueFromDate'].setValue(
  //         data.ApplicationDate
  //       );
  //       this.GLAccountStatementReportForm.controls['IssueToDate'].setValue(
  //         data.ApplicationDate
  //       );
  //       this.spinner.hide();
  //     });
  // }

  // //ts91
  // private setDefaultOptions2(): void {
  //   this.spinner.show();
  //   this.journalReportService
  //     .getInputHelp()
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe((data) => {
  //       this.inputHelpData2 = data;
  //       console.log(this.inputHelpData2);

  //       this.spinner.hide();
  //     });
  // }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setParameter(): void {
    var fValue = this.GLAccountStatementReportForm.value;
    this.reportModel.Values = [];

    // report Name
    if (fValue.rbReportName === '1') {
      this.reportModel.ReportName = 'MCSProductCashCollectionListByCollector';}
    else if(fValue.rbReportName=='2')
    {
      this.reportModel.ReportName='MCSProductCashCollectionListByID';
    }
    else if(fValue.rbReportName=='3')
    {
      this.reportModel.ReportName='MCSProductCashCollectionListByMember';
    }
    else
    {
      this.reportModel.ReportName = 'CSTransactionDetailList';
    }



    this.reportModel.Values.push(
      new ReportKeyValue('rbReportName', fValue.rbReportName)
    );

    this.reportModel.Values.push(
      new ReportKeyValue('IssueFromDate', fValue.IssueFromDate)
    );
    this.reportModel.Values.push(
      new ReportKeyValue('IssueToDate', fValue.IssueToDate)
    );
    

    this.reportModel.Values.push(new ReportKeyValue('accountCode', fValue.GLDetailsCode));
    this.reportModel.Values.push(new ReportKeyValue('Group', fValue.Group));
    this.reportModel.Values.push(new ReportKeyValue('MemNo', fValue.MemNo));
    this.reportModel.Values.push(new ReportKeyValue('HeaderCodeValue', this.headerCodeValue));

   
  }
//okk
  // public getReportToken = () => {

  //   this.spinner.show();
  //   this.setParameter();
  //   //this.spinner.show();
  //   this.displayIFrame = true;
  //   console.log(this.reportModel);
  //   this.aService
  //     .getReportToken(this.reportModel)
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe(
  //       (x) => {
  //         this.setIframe(x);
  //         this.spinner.hide();
  //       },
  //       (err) => {
  //         this.spinner.hide();
  //       }
  //     );
  //   // }
  // };

  private setIframe = (x: any) => {
    var frame = document.querySelector('iframe');
    frame.contentWindow.postMessage('message', '*');

    var iFramePath = environment.reportUrl + 'id=' + x.id + '&token=' + x.token;

    this.iFrameUrl = this.sanitizer.bypassSecurityTrustResourceUrl(iFramePath);
  };
}

