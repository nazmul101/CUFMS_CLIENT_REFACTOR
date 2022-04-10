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
import { InoperativeOperativeReportService } from 'src/app/services/inoperative-operative-report.service';
import { InoperativeOperativeReportPageLoadModel } from '../../../models/inoperative-operative-report.model';

@Component({
  selector: 'app-inoperative-operative-account-report',
  templateUrl: './inoperative-operative-account-report.component.html',
  styleUrls: ['./inoperative-operative-account-report.component.css']
})
export class InoperativeOperativeAccountReportComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel:InoperativeOperativeReportPageLoadModel=new InoperativeOperativeReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  isCollectorDisable:boolean=true;
  isGroupDisable:boolean=true;
  chbForGenderDisable:boolean=true;
  InoperativeOperativeForm: FormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    private inoperativeOperativeReportService:InoperativeOperativeReportService
  ) { 
    this.reportModel.ReportName = 'Your Report Name';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
  }
  private initializeForm() {
   
    this.InoperativeOperativeForm = new FormGroup({
      
      InoperativeRb:new FormControl('0'),
      AccNameInput:new FormControl(''),
      AccountDdl:new FormControl('0'),
      CollectorChb:new FormControl('0'),
      CollectorCodeInput:new FormControl(''),
      CollectorCodeDdl:new FormControl('0'),
      GroupChb:new FormControl('0'),

      GroupNameInput:new FormControl(''),
      AllGroupDdl:new FormControl('0'),
      IssueFromDate:new FormControl(''),
      IssueToDate:new FormControl(''),
      OldAcWiseChb:new FormControl(''),

    });

  
    this.getInputHelpData();
  }
  public getInputHelpData()
  {
    this.inoperativeOperativeReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>
    {
     this.pageLoadModel=data;
     this.InoperativeOperativeForm.controls['IssueFromDate'].setValue(this.pageLoadModel.FromDate);
     this.InoperativeOperativeForm.controls['IssueToDate'].setValue(this.pageLoadModel.ToDate);
    });


    this.InoperativeOperativeForm.get('CollectorCodeDdl').disable();
    this.InoperativeOperativeForm.get('AllGroupDdl').disable();


  }




  public CollectorChbChange()
  {
    if(this.isCollectorDisable==true)
    {
      this.isCollectorDisable=false;
      this.InoperativeOperativeForm.get('CollectorCodeDdl').enable();
    }
    else{
     this.isCollectorDisable=true;
     this.InoperativeOperativeForm.get('CollectorCodeDdl').disable();
     this.InoperativeOperativeForm.controls['CollectorCodeInput'].setValue('');
     this.InoperativeOperativeForm.controls['CollectorCodeDdl'].setValue('0');
    }
 
  }
  public GroupDDlChb()
  {
   if(this.isGroupDisable==true)
   {
     this.isGroupDisable=false;
     this.InoperativeOperativeForm.get('AllGroupDdl').enable();
   }
   else{
    this.isGroupDisable=true;
    this.InoperativeOperativeForm.get('AllGroupDdl').disable();
    this.InoperativeOperativeForm.controls['GroupNameInput'].setValue('');
    this.InoperativeOperativeForm.controls['AllGroupDdl'].setValue('0');
   }
  }
  public AccInput()
  {
    this.InoperativeOperativeForm.controls['AccountDdl'].setValue(this.InoperativeOperativeForm.value.AccNameInput)
 
  }

  public AccDDLChange()
  {
   this.InoperativeOperativeForm.controls['AccNameInput'].setValue(this.InoperativeOperativeForm.value.AccountDdl)
  }
 
  public GroupInputChange()
  {
   this.InoperativeOperativeForm.controls['AllGroupDdl'].setValue(this.InoperativeOperativeForm.value.GroupNameInput)
  }
  public GroupDDLOptChange()
  {
   this.InoperativeOperativeForm.controls['GroupNameInput'].setValue(this.InoperativeOperativeForm.value.AllGroupDdl)
  }
  public CollectorCodeChange()
  {
    this.InoperativeOperativeForm.controls['CollectorCodeDdl'].setValue(this.InoperativeOperativeForm.value.CollectorCodeInput)
  }
  public CollectorCodeDDLChange()
  {
    this.InoperativeOperativeForm.controls['CollectorCodeInput'].setValue(this.InoperativeOperativeForm.value.CollectorCodeDdl)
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
    var fValue = this.InoperativeOperativeForm.value;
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
