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
import { CashCollectionAccPageLoadModel, CashCollectionMemberNoChngModel } from '../../../models/cash-collection-report-by-acc.model';
import { Router } from '@angular/router';
import { AccountOpenCloseReportService } from 'src/app/services/account-open-close-report.service';
import { AccountOpenCloseReportPageLoadModel } from '../../../models/account-open-close-report.model';
import { GeneralLedgerReportService } from 'src/app/services/general-ledger-report.service';
import { GeneralLedgerReportPageLoadModel } from '../../../models/general-ledger-report.model';
import { MutualAidServiceReportService } from 'src/app/services/mutual-aid-service-report.service';
import { MutualAidServiceReportPageLoadModel } from '../../../models/mutual-aid-service-report.model';
import { isBuffer } from 'util';

@Component({
  selector: 'app-mutual-aid-service-report',
  templateUrl: './mutual-aid-service-report.component.html',
  styleUrls: ['./mutual-aid-service-report.component.css']
})
export class MutualAidServiceReportComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel:MutualAidServiceReportPageLoadModel=new MutualAidServiceReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  LoanAccShow:boolean=false;
  chbForCollectorDisable:boolean=true;
  chbForGroupDisable:boolean=true;
  chbForGenderDisable:boolean=true;
  MutualAidServiceForm: FormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    private mutualAidServiceReportService:MutualAidServiceReportService
  ) {
    this.reportModel.ReportName = 'Your Report Name';
    this.reportModel.Values = [];
   }

  ngOnInit(): void {
    this.initializeForm();
  }
  private initializeForm() {
   
    this.MutualAidServiceForm = new FormGroup({
      
      IssueFromDate:new FormControl(''),
      IssueFromDate1:new FormControl(''),
      IssueToDate1:new FormControl(''),
      AccountServiceRb:new FormControl('0'),

    });

  
    this.getInputHelpData();
  }
  public getInputHelpData()
  {
    this.mutualAidServiceReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>
    {
     this.pageLoadModel=data;
     this.MutualAidServiceForm.controls['IssueFromDate'].setValue(this.pageLoadModel.FromDate);
     this.MutualAidServiceForm.controls['IssueFromDate1'].setValue(this.pageLoadModel.FromDate);
     this.MutualAidServiceForm.controls['IssueToDate1'].setValue(this.pageLoadModel.FromDate);
    });



  }


  LoanRbSelect()
  {

      this.LoanAccShow=true;
      this.MutualAidServiceForm.controls['IssueFromDate1'].setValue(this.pageLoadModel.FromDate);
      this.MutualAidServiceForm.controls['IssueToDate1'].setValue(this.pageLoadModel.FromDate);

  }
  AccRbSelect()
  {
    this.LoanAccShow=false;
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
    var fValue = this.MutualAidServiceForm.value;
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
