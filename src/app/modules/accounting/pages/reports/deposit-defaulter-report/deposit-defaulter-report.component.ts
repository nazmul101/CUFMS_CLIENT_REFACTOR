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
import { DepositDefaulterReportService } from 'src/app/services/deposit-defaulter-report.service';
import { DepositDefaulterReportPageLoadModel } from '../../../models/deposit-defaulter-report.model';

@Component({
  selector: 'app-deposit-defaulter-report',
  templateUrl: './deposit-defaulter-report.component.html',
  styleUrls: ['./deposit-defaulter-report.component.css']
})
export class DepositDefaulterReportComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel:DepositDefaulterReportPageLoadModel=new DepositDefaulterReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  isCollectorDisable:boolean=true;
  isGroupDisable:boolean=true;
  chbForGenderDisable:boolean=true;
  DepositDefaultForm: FormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    private depositDefaulterReportService:DepositDefaulterReportService
  ) { 
    this.reportModel.ReportName = 'Your Report Name';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
  }
  private initializeForm() {
   
    this.DepositDefaultForm = new FormGroup({
      
      AccNameInput:new FormControl(''),
      AccountDdl:new FormControl('0'),
      CollectorChb:new FormControl('0'),
      CollectorCodeInput:new FormControl(''),
      CollectorCodeDdl:new FormControl('0'),
      GroupChb:new FormControl('0'),
      GroupNameInput:new FormControl(''),
      AllGroupDdl:new FormControl('0'),
      LoanInfoRb:new FormControl('0'),
      DefaulterInputFrom:new FormControl(''),
      IssueFromDate:new FormControl(''),
      IssueToDate:new FormControl(''),
      AccountTypeInput:new FormControl(''),


    });

  
    this.getInputHelpData();
  }
  public getInputHelpData()
  {
    this.depositDefaulterReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>
    {
     this.pageLoadModel=data;
    });


    this.DepositDefaultForm.get('CollectorCodeDdl').disable();
    this.DepositDefaultForm.get('AllGroupDdl').disable();


  }




  public CollectorChbChange()
  {
    if(this.isCollectorDisable==true)
    {
      this.isCollectorDisable=false;
      this.DepositDefaultForm.get('CollectorCodeDdl').enable();
    }
    else{
     this.isCollectorDisable=true;
     this.DepositDefaultForm.get('CollectorCodeDdl').disable();
     this.DepositDefaultForm.controls['CollectorCodeInput'].setValue('');
     this.DepositDefaultForm.controls['CollectorCodeDdl'].setValue('0');
    }
 
  }
  public GroupDDlChb()
  {
   if(this.isGroupDisable==true)
   {
     this.isGroupDisable=false;
     this.DepositDefaultForm.get('AllGroupDdl').enable();
   }
   else{
    this.isGroupDisable=true;
    this.DepositDefaultForm.get('AllGroupDdl').disable();
    this.DepositDefaultForm.controls['GroupNameInput'].setValue('');
    this.DepositDefaultForm.controls['AllGroupDdl'].setValue('0');
   }
  }
  public CollectorOptChange()
  {
    this.DepositDefaultForm.controls['CollectorCodeInput'].setValue(this.DepositDefaultForm.value.CollectorCodeDdl)
 
  }

  public CollectorInputChange()
  {
   this.DepositDefaultForm.controls['CollectorCodeDdl'].setValue(this.DepositDefaultForm.value.CollectorCodeInput)
  }
 
  public GroupInputChange()
  {
   this.DepositDefaultForm.controls['AllGroupDdl'].setValue(this.DepositDefaultForm.value.GroupNameInput)
  }
  public GroupDDLOptChange()
  {
   this.DepositDefaultForm.controls['GroupNameInput'].setValue(this.DepositDefaultForm.value.AllGroupDdl)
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
    var fValue = this.DepositDefaultForm.value;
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
