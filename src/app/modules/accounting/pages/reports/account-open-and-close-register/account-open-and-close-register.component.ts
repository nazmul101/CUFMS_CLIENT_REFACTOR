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
import { Location } from '@angular/common'
import { VoterIdListReportService } from 'src/app/services/voter-id-list.service';
import { VoterIdListPageLoadModel } from '../../../models/voter-id-list.model';
import { PaymentAndReceiveReportPageLoadModel } from '../../../models/payment-and-receive.model';
import { ReceivedAndPaymentReportService } from 'src/app/services/receive-and-payment-report.service';
import { Router } from '@angular/router';
import { MemberImageInfoReportService } from 'src/app/services/member-image-info-report.service';
import { MemberImageInfoReportPageLoadModel } from '../../../models/member-image-info-report.model';
import { TouchSequence } from 'selenium-webdriver';
import { ThisReceiver } from '@angular/compiler';
import { MemberAdmissionInfoReportService } from 'src/app/services/member-admission-form.service';
import { MemberAdmissionFormReportPageLoadModel } from '../../../models/member-admission-info-report.model';
import { AccountOpenCloseReportService } from 'src/app/services/account-open-close-report.service';
import { AccountOpenCloseReportPageLoadModel } from '../../../models/account-open-close-report.model';

@Component({
  selector: 'app-account-open-and-close-register',
  templateUrl: './account-open-and-close-register.component.html',
  styleUrls: ['./account-open-and-close-register.component.css']
})
export class AccountOpenAndCloseRegisterComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel:AccountOpenCloseReportPageLoadModel=new AccountOpenCloseReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  chbForCollectorDisable:boolean=true;
  chbForGroupDisable:boolean=true;
  chbForGenderDisable:boolean=true;
  AccountOpenCloseForm: FormGroup;

  constructor(

    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    // private loanInfoReportService: LoanInfoReportService,
    private accountOpenCloseReportService:AccountOpenCloseReportService
  ) { 
    this.reportModel.ReportName = 'Your Report Name';
    this.reportModel.Values = [];
  }

  ngOnInit(): void {
    this.initializeForm();
  }
  private initializeForm() {
   
    this.AccountOpenCloseForm = new FormGroup({
      
      CollectorChb:new FormControl('0'),
      GroupChb:new FormControl('0'),
      GenderChb:new FormControl('0'),
      AllAccDdl:new FormControl('0'),
      AllGenderDdl:new FormControl('0'),
      AllGroupDdl:new FormControl('0'),
      AllCollectorDdl:new FormControl('0'),
      AllCollectorCodeInput:new FormControl(''),
      AllGroupCodeInput:new FormControl(''),
      InfoModeRb:new FormControl('0'),
      IssueFromDate:new FormControl(''),
      IssueToDate:new FormControl(''),
      AccountTypeInput:new FormControl(''),




 
    });

  
    this.getInputHelpData();
  }
  public getInputHelpData()
  {
    this.accountOpenCloseReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>
    {
     this.pageLoadModel=data;
     this.AccountOpenCloseForm.controls['IssueFromDate'].setValue(this.pageLoadModel.FromDate);
     this.AccountOpenCloseForm.controls['IssueToDate'].setValue(this.pageLoadModel.ToDate);
    });

    this.AccountOpenCloseForm.get('AllCollectorDdl').disable();
    this.AccountOpenCloseForm.get('AllGroupDdl').disable();
    this.AccountOpenCloseForm.get('AllGenderDdl').disable();

  }

  public AccountChange()
  {
    console.log(this.AccountOpenCloseForm.value.AllAccDdl);
    this.AccountOpenCloseForm.controls['AccountTypeInput'].setValue(this.AccountOpenCloseForm.value.AllAccDdl);

  }
  public AccountCodeChange()
  {
    this.AccountOpenCloseForm.controls['AllAccDdl'].setValue(this.AccountOpenCloseForm.value.AccountTypeInput);
  }



  public CollectorDdlChange()
  {
    console.log(this.AccountOpenCloseForm.value.AllAccDdl);
    this.AccountOpenCloseForm.controls['AllCollectorCodeInput'].setValue(this.AccountOpenCloseForm.value.AllCollectorDdl);

  }
  public CollectorCodeChange()
  {
    this.AccountOpenCloseForm.controls['AllCollectorDdl'].setValue(this.AccountOpenCloseForm.value.AllCollectorCodeInput);
  }


  public GroupDdlChange()
  {
    console.log(this.AccountOpenCloseForm.value.AllAccDdl);
    this.AccountOpenCloseForm.controls['AllGroupCodeInput'].setValue(this.AccountOpenCloseForm.value.AllGroupDdl);

  }
  public GroupCodeChange()
  {
    this.AccountOpenCloseForm.controls['AllGroupDdl'].setValue(this.AccountOpenCloseForm.value.AllGroupCodeInput);
  }

public ChbForCollector()
{
   if(this.chbForCollectorDisable==true)
   {
     this.chbForCollectorDisable=false;
     this.AccountOpenCloseForm.get('AllCollectorDdl').enable();
   }
    else
    {
      this.chbForCollectorDisable=true;
      this.AccountOpenCloseForm.get('AllCollectorDdl').disable();
      this.AccountOpenCloseForm.controls['AllCollectorCodeInput'].setValue('');
      this.AccountOpenCloseForm.controls['AllCollectorDdl'].setValue('0');
    }
}
public ChbForGroupCode()
{
  if(this.chbForGroupDisable==true)
  {
    this.chbForGroupDisable=false;
    this.AccountOpenCloseForm.get('AllGroupDdl').enable();
  }
  else
  {
    this.chbForGroupDisable=true;
    this.AccountOpenCloseForm.get('AllGroupDdl').disable();
    this.AccountOpenCloseForm.controls['AllGroupCodeInput'].setValue('');
    this.AccountOpenCloseForm.controls['AllGroupDdl'].setValue('0');
  }

}

public ChbForGender()
{
  if(this.chbForGenderDisable==true)
  {
    this.chbForGenderDisable=false;
    this.AccountOpenCloseForm.get('AllGenderDdl').enable();
  }
  else{
    this.chbForGenderDisable=true;
    this.AccountOpenCloseForm.get('AllGenderDdl').disable();
    this.AccountOpenCloseForm.controls['AllGenderDdl'].setValue('0');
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
    var fValue = this.AccountOpenCloseForm.value;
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
