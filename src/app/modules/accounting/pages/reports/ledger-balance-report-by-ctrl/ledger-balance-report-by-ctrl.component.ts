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
import { AccountOpenCloseReportPageLoadModel } from '../../../models/account-open-close-report.model';
import { LedgerBalanceReportReportService } from 'src/app/services/ledger-balance-report.service';
import { LedgerBalanceReportPageLoadModel } from '../../../models/ledger-balance-report.model';

@Component({
  selector: 'app-ledger-balance-report-by-ctrl',
  templateUrl: './ledger-balance-report-by-ctrl.component.html',
  styleUrls: ['./ledger-balance-report-by-ctrl.component.css']
})
export class LedgerBalanceReportByCtrlComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel:LedgerBalanceReportPageLoadModel=new LedgerBalanceReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  chbForGroupDisable:boolean=true;
  LedgerBalanceReportForm: FormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    private ledgerBalanceReportReportService:LedgerBalanceReportReportService
  ) {
    this.reportModel.ReportName = 'Your Report Name';
    this.reportModel.Values = [];
   }

  ngOnInit(): void {
    this.initializeForm();
  }
  private initializeForm() {
   
    this.LedgerBalanceReportForm = new FormGroup({
      
      GroupChb:new FormControl('0'),
      AllReportHeadDdl:new FormControl('0'),
      AllGroupDdl:new FormControl('0'),
      AllCollectorCodeInput:new FormControl(''),
      AllGroupCodeInput:new FormControl(''),
      IssueFromDate:new FormControl(''),
      ReportHeadInput:new FormControl(''),
 
    });

  
    this.getInputHelpData();
  }
  public getInputHelpData()
  {
    this.ledgerBalanceReportReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>
    {
     this.pageLoadModel=data;
     this.LedgerBalanceReportForm.controls['IssueFromDate'].setValue(this.pageLoadModel.FromDate);

    });


    this.LedgerBalanceReportForm.get('AllGroupDdl').disable();


  }

  


  public GroupDdlChange()
  {
    console.log(this.LedgerBalanceReportForm.value.AllAccDdl);
    this.LedgerBalanceReportForm.controls['AllGroupCodeInput'].setValue(this.LedgerBalanceReportForm.value.AllGroupDdl);

  }
  public GroupCodeChange()
  {
    this.LedgerBalanceReportForm.controls['AllGroupDdl'].setValue(this.LedgerBalanceReportForm.value.AllGroupCodeInput);
  }

  public ChbForGroupCode()
{
  if(this.chbForGroupDisable==true)
  {
    this.chbForGroupDisable=false;
    this.LedgerBalanceReportForm.get('AllGroupDdl').enable();
  }
  else
  {
    this.chbForGroupDisable=true;
    this.LedgerBalanceReportForm.get('AllGroupDdl').disable();
    this.LedgerBalanceReportForm.controls['AllGroupCodeInput'].setValue('');
    this.LedgerBalanceReportForm.controls['AllGroupDdl'].setValue('0');
  }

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
    var fValue = this.LedgerBalanceReportForm.value;
    this.reportModel.Values = [];
  
    // this.reportModel.Values.push(
    //   new ReportKeyValue('fDate1', this.fromDate1)
    // );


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
