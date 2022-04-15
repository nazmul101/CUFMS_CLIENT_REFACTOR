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
import { DepositDefaulterReportService } from 'src/app/services/deposit-defaulter-report.service';
import { DepositDefaulterReportPageLoadModel } from '../../../models/deposit-defaulter-report.model';
import { LoanDefaulterReportService } from 'src/app/services/loan-defaulter-report.service';
import { LoanDefaulterReportPageLoadModel } from '../../../models/loan-defaulter-report.model';

@Component({
  selector: 'app-loan-defaulter-report',
  templateUrl: './loan-defaulter-report.component.html',
  styleUrls: ['./loan-defaulter-report.component.css']
})
export class LoanDefaulterReportComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel:LoanDefaulterReportPageLoadModel=new LoanDefaulterReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  isCollectorDisable:boolean=true;
  isGroupDisable:boolean=true;
  chbForGenderDisable:boolean=true;
  LoanDefaultForm: FormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    private loanDefaulterReportService:LoanDefaulterReportService
  ) {
    this.reportModel.ReportName = 'Your Report Name';
    this.reportModel.Values = [];
   }

  ngOnInit(): void {
    this.initializeForm();
  }
  private initializeForm() {
   
    this.LoanDefaultForm = new FormGroup({
      
      AccNameInput:new FormControl(''),
      AccountDdl:new FormControl('0'),
      CollectorChb:new FormControl('0'),
      CollectorCodeInput:new FormControl(''),
      CollectorCodeDdl:new FormControl('0'),
      GroupChb:new FormControl('0'),
      MemberNoInput:new FormControl(''),
      AllMemberNoChb:new FormControl('0'),
      SurityMemberChb:new FormControl(''),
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
    this.loanDefaulterReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>
    {
     this.pageLoadModel=data;
     console.log("All Data:",this.pageLoadModel)
    });


    this.LoanDefaultForm.get('CollectorCodeDdl').disable();
    this.LoanDefaultForm.get('AllGroupDdl').disable();


  }

  public MemNumberInput()
  {
    let MemNo=this.LoanDefaultForm.value.MemberNoInput;
    console.log("MemberNumber:",MemNo);
    this.loanDefaulterReportService.GetMemberName(MemNo).pipe(first()).subscribe((data:any)=>
    {

    });
    
  }




  public CollectorChbChange()
  {
    if(this.isCollectorDisable==true)
    {
      this.isCollectorDisable=false;
      this.LoanDefaultForm.get('CollectorCodeDdl').enable();
    }
    else{
     this.isCollectorDisable=true;
     this.LoanDefaultForm.get('CollectorCodeDdl').disable();
     this.LoanDefaultForm.controls['CollectorCodeInput'].setValue('');
     this.LoanDefaultForm.controls['CollectorCodeDdl'].setValue('0');
    }
 
  }
  public GroupDDlChb()
  {
   if(this.isGroupDisable==true)
   {
     this.isGroupDisable=false;
     this.LoanDefaultForm.get('AllGroupDdl').enable();
   }
   else{
    this.isGroupDisable=true;
    this.LoanDefaultForm.get('AllGroupDdl').disable();
    this.LoanDefaultForm.controls['GroupNameInput'].setValue('');
    this.LoanDefaultForm.controls['AllGroupDdl'].setValue('0');
   }
  }
  public AccInput()
  {
    this.LoanDefaultForm.controls['AccountDdl'].setValue(this.LoanDefaultForm.value.AccNameInput)
 
  }

  public AccDDLChange()
  {
   this.LoanDefaultForm.controls['AccNameInput'].setValue(this.LoanDefaultForm.value.AccountDdl)
  }
 
  public GroupInputChange()
  {
   this.LoanDefaultForm.controls['AllGroupDdl'].setValue(this.LoanDefaultForm.value.GroupNameInput)
  }
  public GroupDDLOptChange()
  {
   this.LoanDefaultForm.controls['GroupNameInput'].setValue(this.LoanDefaultForm.value.AllGroupDdl)
  }
  public CollectorCodeChange()
  {
    this.LoanDefaultForm.controls['CollectorCodeDdl'].setValue(this.LoanDefaultForm.value.CollectorCodeInput)
  }
  public CollectorCodeDDLChange()
  {
    this.LoanDefaultForm.controls['CollectorCodeInput'].setValue(this.LoanDefaultForm.value.CollectorCodeDdl)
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
    var fValue = this.LoanDefaultForm.value;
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
