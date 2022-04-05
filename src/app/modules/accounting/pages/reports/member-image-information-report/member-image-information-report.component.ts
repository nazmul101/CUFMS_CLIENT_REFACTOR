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

@Component({
  selector: 'app-member-image-information-report',
  templateUrl: './member-image-information-report.component.html',
  styleUrls: ['./member-image-information-report.component.css']
})
export class MemberImageInformationReportComponent implements OnInit {
  public inputHelpData: LoanReceivedReportInputHelp = new LoanReceivedReportInputHelp();
  UserData: UserInfo;
  public accTypeClassData: AccClassDetails = new AccClassDetails();
  private destroy$: Subject<void> = new Subject<void>();
  public pageLoadModel:MemberImageInfoReportPageLoadModel=new MemberImageInfoReportPageLoadModel();
  private reportModel: ReportCommonModel = new ReportCommonModel();
  iFrameUrl: SafeResourceUrl;
  displayIFrame = false;
  MemberImageInfoForm: FormGroup;
  chbIsZeroStatus:boolean=true;
  IsAllMemberTypeDisabled:boolean=true;
  IsAllCollectorTypeDisabled:boolean=true;
  IsAllGroupDisabled:boolean=true;

  constructor(

    private spinner: NgxSpinnerService,
    private sanitizer: DomSanitizer,
    private loanReceivedReportService: LoanReceivedReportService,
    private aService: ReportCommonService,
    private toastr: ToastrService,
    public datepipe: DatePipe,
    private router: Router,
    // private loanInfoReportService: LoanInfoReportService,
     private memberImageInfoReportService:MemberImageInfoReportService
  ) {
    this.reportModel.ReportName = 'CSVoterIDList';
    this.reportModel.Values = [];
   }

  ngOnInit(): void {
    this.IsAllMemberTypeDisabled=true;
    this.IsAllCollectorTypeDisabled=true;
    this.IsAllGroupDisabled=true;
    this.initializeForm();
  }
  private initializeForm() {
   
    this.MemberImageInfoForm = new FormGroup({
      ImageTypeRb:new FormControl('0'),
      ImageTypeRb2:new FormControl('0'),
      AllMemberType:new FormControl('0'),
      AllCollectorType:new FormControl('0'),
      AllGroupType:new FormControl('0'),
      IsAllMemberTypeChecked: new FormControl('0'),
      IsAllCollectorTypeChecked:new FormControl('0'),
      IsAllGroupChecked:new FormControl('0'),


    });

  
    this.getInputHelpData();
  }
  public getInputHelpData()
  {
    this.IsAllMemberTypeDisabled=true;
    this.IsAllCollectorTypeDisabled=true;
    this.IsAllGroupDisabled=true;
     this.memberImageInfoReportService.GetInputHelpData().pipe(first()).subscribe((data:any)=>
     {
       this.pageLoadModel=data;

     });
     this.MemberImageInfoForm.get('AllMemberType').disable();
     this.MemberImageInfoForm.get('AllCollectorType').disable();
     this.MemberImageInfoForm.get('AllGroupType').disable();
  }



 public CheckAllMemberType()
  {
    if(this.IsAllMemberTypeDisabled==true)
    {
      this.IsAllMemberTypeDisabled=false;
      this.MemberImageInfoForm.get('AllMemberType').enable();

    }
    else
    {
       this.IsAllMemberTypeDisabled=true;
       this.MemberImageInfoForm.get('AllMemberType').disable();
    }

  }


  public CheckAllCollectorType()
  {
    if(this.IsAllCollectorTypeDisabled==true)
    {
      this.IsAllCollectorTypeDisabled=false;
      this.MemberImageInfoForm.get('AllCollectorType').enable();

    }
    else
    {
       this.IsAllCollectorTypeDisabled=true;
       this.MemberImageInfoForm.get('AllCollectorType').disable();
    }

  }


  public CheckAllGroupType()
  {
    if(this.IsAllCollectorTypeDisabled==true)
    {
      this.IsAllCollectorTypeDisabled=false;
      this.MemberImageInfoForm.get('AllGroupType').enable();

    }
    else
    {
       this.IsAllCollectorTypeDisabled=true;
       this.MemberImageInfoForm.get('AllGroupType').disable();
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
    // }
  };
  private setParameter(): void {
    var fValue = this.MemberImageInfoForm.value;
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
