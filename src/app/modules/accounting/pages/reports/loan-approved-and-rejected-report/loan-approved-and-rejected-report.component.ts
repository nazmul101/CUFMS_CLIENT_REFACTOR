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
import { LoanRecoveryReportPageLoadModel } from '../../../models/loan-recovery-report.model';
import { LoanApproveAndRejectReportService } from 'src/app/services/loan-approve-and-reject-report.service';
import { LoanApproveAndRejectReportPageLoadModel } from '../../../models/loan-approve-and-reject-report.model';

@Component({
  selector: 'app-loan-approved-and-rejected-report',
  templateUrl: './loan-approved-and-rejected-report.component.html',
  styleUrls: ['./loan-approved-and-rejected-report.component.css']
})
export class LoanApprovedAndRejectedReportComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel:LoanApproveAndRejectReportPageLoadModel=new LoanApproveAndRejectReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  isCollectorDisable:boolean=true;
  isGroupDisable:boolean=true;
  LoanApprovedRejectForm: FormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    // private loanInfoReportService: LoanInfoReportService,
    private loanApproveAndRejectReportService:LoanApproveAndRejectReportService,
  ) { 
    this.reportModel.ReportName = 'Your Report Name';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm()
  }
  private initializeForm() {
    this.LoanApprovedRejectForm = new FormGroup({
        
      CollectorChb:new FormControl('0'),
      CollectorCodeInput:new FormControl(''),
      CollectorCodeDdl:new FormControl('0'),
      GroupChb:new FormControl('0'),
      GroupNameInput:new FormControl(''),
      AllGroupDdl:new FormControl('0'),
      IssueFromDate:new FormControl(''),
      IssueToDate:new FormControl(''),
      LoanInfoeRb:new FormControl('0'),

  
    });
    this.LoanApprovedRejectForm.get('CollectorCodeDdl').disable();
    this.LoanApprovedRejectForm.get('AllGroupDdl').disable();
  
  
    this.getInputHelpData();
  }
  
  public getInputHelpData()
  {
this.loanApproveAndRejectReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>
{
  this.pageLoadModel=data;
  this.LoanApprovedRejectForm.controls['IssueFromDate'].setValue(this.pageLoadModel.FromDate);
  this.LoanApprovedRejectForm.controls['IssueToDate'].setValue(this.pageLoadModel.ToDate);
})
  }

  public CollectorDDlChb()
  {
    if(this.isCollectorDisable==true)
    {
      this.isCollectorDisable=false;
      this.LoanApprovedRejectForm.get('CollectorCodeDdl').enable();
    }
    else{
     this.isCollectorDisable=true;
     this.LoanApprovedRejectForm.get('CollectorCodeDdl').disable();
     this.LoanApprovedRejectForm.controls['CollectorCodeInput'].setValue('');
     this.LoanApprovedRejectForm.controls['CollectorCodeDdl'].setValue('0');
    }
 
  }
  public GroupDDlChb()
  {
   if(this.isGroupDisable==true)
   {
     this.isGroupDisable=false;
     this.LoanApprovedRejectForm.get('AllGroupDdl').enable();
   }
   else{
    this.isGroupDisable=true;
    this.LoanApprovedRejectForm.get('AllGroupDdl').disable();
    this.LoanApprovedRejectForm.controls['GroupNameInput'].setValue('');
    this.LoanApprovedRejectForm.controls['AllGroupDdl'].setValue('0');
   }
  }
  public CollectorOptChange()
  {
    this.LoanApprovedRejectForm.controls['CollectorCodeInput'].setValue(this.LoanApprovedRejectForm.value.CollectorCodeDdl)
 
  }

  public CollectorInputChange()
  {
   this.LoanApprovedRejectForm.controls['CollectorCodeDdl'].setValue(this.LoanApprovedRejectForm.value.CollectorCodeInput)
  }
 
  public GroupInputChange()
  {
   this.LoanApprovedRejectForm.controls['AllGroupDdl'].setValue(this.LoanApprovedRejectForm.value.GroupNameInput)
  }
  public GroupDDLOptChange()
  {
   this.LoanApprovedRejectForm.controls['GroupNameInput'].setValue(this.LoanApprovedRejectForm.value.AllGroupDdl)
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
    var fValue = this.LoanApprovedRejectForm.value;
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
