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

@Component({
  selector: 'app-member-admission-form',
  templateUrl: './member-admission-form.component.html',
  styleUrls: ['./member-admission-form.component.css']
})
export class MemberAdmissionFormComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel:MemberAdmissionFormReportPageLoadModel=new MemberAdmissionFormReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  MemberAdmissionForm: FormGroup;

  constructor(
    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    // private loanInfoReportService: LoanInfoReportService,
     private memberAdmissionInfoReportService:MemberAdmissionInfoReportService
  ) {
    this.reportModel.ReportName = 'Your Report Name';
    this.reportModel.Values = [];
   }

  ngOnInit(): void {
    this.initializeForm();
  }
  private initializeForm() {
   
    this.MemberAdmissionForm = new FormGroup({
      AllMemberFrom:new FormControl('0'),
      AllMemberTo:new FormControl('0'),
      MemberFrom: new FormControl(''),
      MemberTo:new FormControl(''),
      

      
    });

  
    this.getInputHelpData();
  }
  public getInputHelpData()
  {
   this.memberAdmissionInfoReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>
   {
   this.pageLoadModel=data;
   console.log("All Data:",this.pageLoadModel)

   });
  }

 public MemberFromChange()
  {
    console.log(this.MemberAdmissionForm.value.AllMemberFrom);
  this.MemberAdmissionForm.controls['MemberFrom'].setValue(this.MemberAdmissionForm.value.AllMemberFrom);
 
  }
  public MemberFromCode()
  {
    this.MemberAdmissionForm.controls['AllMemberFrom'].setValue(this.MemberAdmissionForm.value.MemberFrom);
  }



  public MemberToChange()
  {
    console.log(this.MemberAdmissionForm.value.AllMemberFrom);
  this.MemberAdmissionForm.controls['MemberTo'].setValue(this.MemberAdmissionForm.value.AllMemberTo);
 
  }
  public MemberToCode()
  {
    this.MemberAdmissionForm.controls['AllMemberTo'].setValue(this.MemberAdmissionForm.value.MemberTo);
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
    var fValue = this.MemberAdmissionForm.value;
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
